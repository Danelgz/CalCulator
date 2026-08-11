import OpenAI from "openai";
import { NextResponse } from "next/server";
import type { FoodAnalysis } from "@/lib/nutrition";

export const runtime = "nodejs";

const analysisSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    mealName: { type: "string" },
    category: { type: "string" },
    confidence: { type: "number" },
    total: {
      type: "object",
      additionalProperties: false,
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
        additionalProperties: false,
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

function isImageDataUrl(value: unknown): value is string {
  return typeof value === "string" && /^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i.test(value);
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
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "Falta configurar OPENAI_API_KEY en Vercel." }, { status: 503 });
  }

  let body: { imageDataUrl?: unknown; mode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "La petición no contiene un JSON válido." }, { status: 400 });
  }

  if (!isImageDataUrl(body.imageDataUrl) || body.imageDataUrl.length > 12_000_000) {
    return NextResponse.json({ error: "Sube una imagen JPG, PNG o WEBP de menos de 9 MB." }, { status: 400 });
  }

  const mode = body.mode === "label" ? "nutrition label" : "food photo";
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_FOOD_MODEL ?? "gpt-5.6",
      input: [
        {
          role: "system",
          content: "You are a careful nutrition estimation assistant. Return only the requested JSON. Never present estimates as medical advice. Use grams and kcal, identify separate foods when possible, and clearly state assumptions.",
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Analyze this ${mode}. Estimate visible foods and portions. If this is a label, read the nutrition values and use the serving shown. For a meal photo, infer a reasonable portion from visual context. Return all text in Spanish. Calories and macros must describe the whole visible portion.`,
            },
            { type: "input_image", image_url: body.imageDataUrl, detail: "high" },
          ],
        },
      ],
      text: { format: { type: "json_schema", name: "food_analysis", strict: true, schema: analysisSchema } },
    });

    return NextResponse.json(normalizeAnalysis(JSON.parse(response.output_text)));
  } catch (error) {
    console.error("Food analysis failed", error);
    return NextResponse.json({ error: "No hemos podido analizar la imagen. Prueba con más luz y vuelve a intentarlo." }, { status: 502 });
  }
}
