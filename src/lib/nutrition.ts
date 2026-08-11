export type NutritionTotals = {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
};

export type NutritionItem = NutritionTotals & {
  name: string;
  amount: string;
  grams: number;
  confidence: number;
};

export type FoodAnalysis = {
  mealName: string;
  category: string;
  confidence: number;
  total: NutritionTotals;
  items: NutritionItem[];
  healthScore: number;
  notes: string[];
  assumptions: string[];
};

export const demoAnalysis: FoodAnalysis = {
  mealName: "Pancakes with blueberries & syrup",
  category: "Breakfast",
  confidence: 0.92,
  total: { calories: 615, proteinGrams: 11, carbsGrams: 93, fatGrams: 21 },
  items: [
    { name: "Pancakes", amount: "3 medium pieces", grams: 180, calories: 495, proteinGrams: 9, carbsGrams: 75, fatGrams: 15, confidence: 0.94 },
    { name: "Blueberries", amount: "8 berries", grams: 35, calories: 20, proteinGrams: 0, carbsGrams: 5, fatGrams: 0, confidence: 0.9 },
    { name: "Maple syrup", amount: "1 tbsp", grams: 20, calories: 100, proteinGrams: 2, carbsGrams: 13, fatGrams: 6, confidence: 0.85 },
  ],
  healthScore: 7,
  notes: ["Good source of energy for breakfast."],
  assumptions: ["Portion sizes are estimated from the image."],
};

export function scaleAnalysis(analysis: FoodAnalysis, servings: number): FoodAnalysis {
  const factor = Math.max(1, servings);
  const scaleTotals = (totals: NutritionTotals): NutritionTotals => ({
    calories: Math.round(totals.calories * factor),
    proteinGrams: Math.round(totals.proteinGrams * factor),
    carbsGrams: Math.round(totals.carbsGrams * factor),
    fatGrams: Math.round(totals.fatGrams * factor),
  });

  return {
    ...analysis,
    total: scaleTotals(analysis.total),
    items: analysis.items.map((item) => ({ ...item, ...scaleTotals(item), grams: Math.round(item.grams * factor) })),
  };
}
