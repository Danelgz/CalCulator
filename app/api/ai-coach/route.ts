import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/serverAuth";
import { reserveAiRequest } from "@/lib/serverAiQuota";

export const runtime = "nodejs";

type CoachRequest = {
  message?: unknown;
  language?: unknown;
  plan?: unknown;
  recentMeals?: unknown;
  attachmentDataUrl?: unknown;
};

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function safeContext(value: unknown) {
  try {
    return JSON.stringify(value ?? {}, (_key, currentValue) => typeof currentValue === "string" ? currentValue.slice(0, 160) : currentValue).slice(0, 5000);
  } catch {
    return "{}";
  }
}

function parseAttachment(value: unknown) {
  if (typeof value !== "string") return null;
  const match = value.match(/^data:(image\/(?:jpeg|jpg|png|webp)|audio\/(?:webm|wav|mpeg|mp4|ogg|opus))(?:;[^;,]+)*;base64,([a-z0-9+/=]+)$/i);
  return match ? { mimeType: match[1], data: match[2] } : null;
}

export async function POST(request: Request) {
  const user = await requireUser(request);
  if (user instanceof NextResponse) return user;

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "Falta configurar GEMINI_API_KEY en Vercel." }, { status: 503 });
  }

  let body: CoachRequest;
  try {
    body = await request.json() as CoachRequest;
  } catch {
    return NextResponse.json({ error: "La petición no contiene un JSON válido." }, { status: 400 });
  }

  const message = cleanText(body.message, 1800);
  const attachment = parseAttachment(body.attachmentDataUrl);
  if (!message && !attachment) return NextResponse.json({ error: "Escribe una pregunta o adjunta una foto/audio." }, { status: 400 });
  if (attachment && attachment.data.length > 10_000_000) return NextResponse.json({ error: "El archivo es demasiado grande. Prueba con uno más pequeño." }, { status: 413 });

  const language = cleanText(body.language, 20) || "es";
  const attachmentInstruction = attachment?.mimeType.startsWith("audio/") ? "The user attached an audio note. Understand or transcribe its request before answering." : attachment ? "The user attached a food image. Identify what is useful in it, estimate portions carefully, and explain uncertainty." : "";
  const prompt = `You are CalCulator AI Coach, a warm and practical nutrition assistant. Answer in the requested language: ${language}. The user wants useful, realistic food guidance and may ask you to create a one-day or multi-day diet. Use their personalized targets and recent meals when useful. If creating a diet, show meals with approximate portions, calories, protein, carbs and fats, and a daily total compared with the target. Prefer ordinary foods, flexible swaps and concise structure. Never diagnose, prescribe treatment, encourage extreme restriction, or claim that image estimates are exact. Mention uncertainty when relevant and recommend a qualified professional for medical conditions, pregnancy, eating-disorder concerns or major dietary changes. Do not say you changed their saved plan: only suggest ideas. ${attachmentInstruction}\n\nUser plan context:\n${safeContext(body.plan)}\n\nRecent meals context:\n${safeContext(body.recentMeals)}\n\nUser message:\n${message || "Please help me understand the attached file."}`;

  const throttled = await reserveAiRequest(user.uid);
  if (throttled) return throttled;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_COACH_MODEL ?? process.env.GEMINI_FOOD_MODEL ?? "gemini-3.1-flash-lite",
      contents: attachment ? [{ inlineData: { mimeType: attachment.mimeType, data: attachment.data } }, { text: prompt }] : [{ text: prompt }],
    });
    const answer = cleanText(response.text, 7000);
    if (!answer) throw new Error("Empty AI response");
    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Gemini coach failed", error);
    return NextResponse.json({ error: "No hemos podido responder ahora. Inténtalo de nuevo en unos segundos." }, { status: 502 });
  }
}
