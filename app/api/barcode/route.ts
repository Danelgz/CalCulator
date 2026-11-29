import { NextResponse } from "next/server";
import { requireUser } from "@/lib/serverAuth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await requireUser(request);
  if (user instanceof NextResponse) return user;

  let body: { barcode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Introduce un código de barras válido." }, { status: 400 });
  }

  const barcode = typeof body.barcode === "string" ? body.barcode.replace(/\D/g, "") : "";
  if (barcode.length < 8 || barcode.length > 14) {
    return NextResponse.json({ error: "El código debe tener entre 8 y 14 dígitos." }, { status: 400 });
  }

  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`, {
      headers: { "User-Agent": "CalCulator/1.0 (nutrition diary)" },
      next: { revalidate: 3600 },
    });
    const data = await response.json();
    if (!response.ok || data.status !== 1 || !data.product) {
      return NextResponse.json({ error: "No encontramos ese producto. Puedes añadirlo manualmente." }, { status: 404 });
    }

    const product = data.product as Record<string, unknown>;
    const nutrients = (product.nutriments && typeof product.nutriments === "object" ? product.nutriments : {}) as Record<string, unknown>;
    const value = (key: string) => typeof nutrients[key] === "number" && Number.isFinite(nutrients[key]) ? nutrients[key] as number : 0;
    const name = typeof product.product_name === "string" && product.product_name ? product.product_name : "Packaged food";
    return NextResponse.json({
      mealName: name,
      category: "Packaged food",
      confidence: 1,
      total: { calories: Math.round(value("energy-kcal_100g")), proteinGrams: Math.round(value("proteins_100g")), carbsGrams: Math.round(value("carbohydrates_100g")), fatGrams: Math.round(value("fat_100g")) },
      items: [{ name, amount: "Per 100 g", grams: 100, calories: Math.round(value("energy-kcal_100g")), proteinGrams: Math.round(value("proteins_100g")), carbsGrams: Math.round(value("carbohydrates_100g")), fatGrams: Math.round(value("fat_100g")), confidence: 1 }],
      healthScore: 0,
      notes: ["Valores tomados de la ficha del producto."],
      assumptions: ["Los valores corresponden a 100 g; ajusta la cantidad en el resultado."],
    });
  } catch (error) {
    console.error("Barcode lookup failed", error);
    return NextResponse.json({ error: "No se pudo consultar el producto ahora mismo." }, { status: 502 });
  }
}
