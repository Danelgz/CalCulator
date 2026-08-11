export type Sex = "female" | "male" | "other";
export type ActivityLevel = "low" | "moderate" | "high";
export type GoalType = "lose" | "maintain" | "gain";

export type DailyGoals = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type PlanInputs = {
  name: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: GoalType;
};

export type UserPlan = PlanInputs & DailyGoals;

const activityFactors: Record<ActivityLevel, number> = {
  low: 1.2,
  moderate: 1.45,
  high: 1.65,
};

const goalAdjustments: Record<GoalType, number> = {
  lose: -350,
  maintain: 0,
  gain: 250,
};

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

export function calculatePlan(inputs: PlanInputs): UserPlan {
  const sexAdjustment = inputs.sex === "male" ? 5 : inputs.sex === "female" ? -161 : -78;
  const basalMetabolicRate = 10 * inputs.weightKg + 6.25 * inputs.heightCm - 5 * inputs.age + sexAdjustment;
  const calories = Math.max(1200, roundTo(basalMetabolicRate * activityFactors[inputs.activity] + goalAdjustments[inputs.goal], 50));
  const protein = Math.max(1, Math.round(inputs.weightKg * 1.6));
  const fats = Math.max(1, Math.round((calories * 0.25) / 9));
  const carbs = Math.max(1, Math.round((calories - protein * 4 - fats * 9) / 4));

  return { ...inputs, calories, protein, carbs, fats };
}
