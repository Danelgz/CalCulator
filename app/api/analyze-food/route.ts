import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/serverAuth";
import { reserveAiRequest } from "@/lib/serverAiQuota";
import type { FoodAnalysis } from "@/lib/nutrition";

export const runtime = "nodejs";

const analysisSchema = {
  type: "object",
  properties: {
    mealName: { type: "string" },
    category: { type: "string" },
    confidence: { type: "number" },
    total: {
      type: "object",
      properties: {
        calories: { type: "number" },
        proteinGrams: { type: "number" },
        carbsGrams: { type: "number" },
        fatGrams: { type: "number" },
      },
      required: ["calories", "proteinGrams", "carbsGrams", "fatGrams"],
    },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          amount: { type: "string" },
          grams: { type: "number" },
          calories: { type: "number" },
          proteinGrams: { type: "number" },
          carbsGrams: { type: "number" },
          fatGrams: { type: "number" },
          confidence: { type: "number" },
        },
        required: ["name", "amount", "grams", "calories", "proteinGrams", "carbsGrams", "fatGrams", "confidence"],
      },
    },
    healthScore: { type: "number" },
    notes: { type: "array", items: { type: "string" } },
    assumptions: { type: "array", items: { type: "string" } },
  },
  required: ["mealName", "category", "confidence", "total", "items", "healthScore", "notes", "assumptions"],
} as const;

function parseImageDataUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const match = value.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([a-z0-9+/=]+)$/i);
  return match ? { mimeType: match[1], data: match[2] } : null;
}

function numberOrZero(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

function normalizeAnalysis(value: unknown): FoodAnalysis {
  const input = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const total = (input.total && typeof input.total === "object" ? input.total : {}) as Record<string, unknown>;
  const rawItems = Array.isArray(input.items) ? input.items : [];

  return {
    mealName: typeof input.mealName === "string" && input.mealName.trim() ? input.mealName.trim() : "Meal detected",
    category: typeof input.category === "string" && input.category.trim() ? input.category.trim() : "Meal",
    confidence: Math.min(1, numberOrZero(input.confidence)),
    total: {
      calories: Math.round(numberOrZero(total.calories)),
      proteinGrams: Math.round(numberOrZero(total.proteinGrams)),
      carbsGrams: Math.round(numberOrZero(total.carbsGrams)),
      fatGrams: Math.round(numberOrZero(total.fatGrams)),
    },
    items: rawItems.slice(0, 12).map((item) => {
      const current = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
      return {
        name: typeof current.name === "string" ? current.name : "Food item",
        amount: typeof current.amount === "string" ? current.amount : "Estimated portion",
        grams: Math.round(numberOrZero(current.grams)),
        calories: Math.round(numberOrZero(current.calories)),
        proteinGrams: Math.round(numberOrZero(current.proteinGrams)),
        carbsGrams: Math.round(numberOrZero(current.carbsGrams)),
        fatGrams: Math.round(numberOrZero(current.fatGrams)),
        confidence: Math.min(1, numberOrZero(current.confidence)),
      };
    }),
    healthScore: Math.min(10, Math.max(0, Math.round(numberOrZero(input.healthScore)))),
    notes: Array.isArray(input.notes) ? input.notes.filter((note): note is string => typeof note === "string").slice(0, 5) : [],
    assumptions: Array.isArray(input.assumptions) ? input.assumptions.filter((note): note is string => typeof note === "string").slice(0, 5) : [],
  };
}

export async function POST(request: Request) {
  const user = await requireUser(request);
  if (user instanceof NextResponse) return user;

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "Falta configurar GEMINI_API_KEY en Vercel." }, { status: 503 });
  }

  let body: { imageDataUrl?: unknown; mode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "La petición no contiene un JSON válido." }, { status: 400 });
  }

  const image = parseImageDataUrl(body.imageDataUrl);
  if (!image || image.data.length > 12_000_000) {
    return NextResponse.json({ error: "Sube una imagen JPG, PNG o WEBP de menos de 9 MB." }, { status: 400 });
  }

  const mode = body.mode === "label" ? "nutrition label" : "food photo";
  const throttled = await reserveAiRequest(user.uid);
  if (throttled) return throttled;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_FOOD_MODEL ?? "gemini-3.1-flash-lite",
      contents: [
        { inlineData: { mimeType: image.mimeType, data: image.data } },
        { text: `Analyze this ${mode}. Identify separate foods and estimate portions. If this is a label, read the serving values shown. Return all text in Spanish. Calories and macros must describe the whole visible portion. Never present the result as medical advice; include uncertainty in assumptions.` },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    return NextResponse.json(normalizeAnalysis(JSON.parse(response.text ?? "{}")));
  } catch (error) {
    console.error("Gemini food analysis failed", error);
    return NextResponse.json({ error: "No hemos podido analizar la imagen. Prueba con más luz y vuelve a intentarlo." }, { status: 502 });
  }
}
