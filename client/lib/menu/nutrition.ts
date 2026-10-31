export const NUTRIENTS = [
  { key: "protein", label: "Protein" },
  { key: "carbs", label: "Carbs" },
  { key: "fat", label: "Fat" },
  { key: "fiber", label: "Fiber" },
  { key: "sugar", label: "Sugar" },
] as const;

export type NutrientKey = (typeof NUTRIENTS)[number]["key"];
export const NUTRIENT_KEYS = NUTRIENTS.map((n) => n.key) as NutrientKey[];

export type Nutrition = Partial<Record<NutrientKey, number>>;

export const MAX_GRAMS = 1000;

export type NutritionLabel = "high-protein" | "light" | "low-carb";

export const NUTRITION_LABELS: Record<NutritionLabel, string> = {
  "high-protein": "High protein",
  light: "Light",
  "low-carb": "Low carb",
};

export type NutritionSettings = {
  enabled: boolean;
  showFacts: boolean;
  labels: {
    highProtein: {
      enabled: boolean;
      minGrams: number;
      minShare: number;
    };
    light: { enabled: boolean; maxCalories: number };
    lowCarb: { enabled: boolean; maxCarbs: number };
  };
};

export const DEFAULT_NUTRITION: NutritionSettings = {
  enabled: true,
  showFacts: true,
  labels: {
    highProtein: { enabled: true, minGrams: 20, minShare: 0.3 },
    light: { enabled: true, maxCalories: 500 },
    lowCarb: { enabled: true, maxCarbs: 20 },
  },
};

const SHARE_MIN_GRAMS = 10;

export type NutritionInput = {
  calories?: number;
  nutrition?: Nutrition;
};

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export function nutritionSettings(
  config?: DeepPartial<NutritionSettings>,
): NutritionSettings {
  const l = config?.labels;
  return {
    enabled: config?.enabled ?? DEFAULT_NUTRITION.enabled,
    showFacts: config?.showFacts ?? DEFAULT_NUTRITION.showFacts,
    labels: {
      highProtein: {
        ...DEFAULT_NUTRITION.labels.highProtein,
        ...l?.highProtein,
      },
      light: { ...DEFAULT_NUTRITION.labels.light, ...l?.light },
      lowCarb: { ...DEFAULT_NUTRITION.labels.lowCarb, ...l?.lowCarb },
    },
  };
}

const num = (n: number | undefined | null): n is number =>
  typeof n === "number" && Number.isFinite(n);

export function caloriesFromMacros(nutrition?: Nutrition): number | undefined {
  const { protein, carbs, fat } = nutrition ?? {};
  if (!num(protein) || !num(carbs) || !num(fat)) return undefined;
  return Math.round(protein * 4 + carbs * 4 + fat * 9);
}

export const energyOf = (dish: NutritionInput) =>
  num(dish.calories) ? dish.calories : caloriesFromMacros(dish.nutrition);

export function nutritionLabels(
  dish: NutritionInput,
  settings: NutritionSettings,
): NutritionLabel[] {
  if (!settings.enabled) return [];
  const { highProtein, light, lowCarb } = settings.labels;
  const n = dish.nutrition ?? {};
  const kcal = energyOf(dish);
  const labels: NutritionLabel[] = [];

  if (highProtein.enabled && num(n.protein) && n.protein > 0) {
    const share = kcal ? (n.protein * 4) / kcal : 0;
    if (
      n.protein >= highProtein.minGrams ||
      (n.protein >= SHARE_MIN_GRAMS && share >= highProtein.minShare)
    )
      labels.push("high-protein");
  }
  if (light.enabled && num(kcal) && kcal > 0 && kcal <= light.maxCalories)
    labels.push("light");
  if (lowCarb.enabled && num(n.carbs) && n.carbs <= lowCarb.maxCarbs)
    labels.push("low-carb");

  return labels;
}

export function compactNutrition(
  nutrition?: Partial<Record<NutrientKey, number | null | undefined>>,
): Nutrition | undefined {
  if (!nutrition) return undefined;
  const out: Nutrition = {};
  for (const key of NUTRIENT_KEYS) {
    const value = nutrition[key];
    if (num(value)) out[key] = value;
  }
  return Object.keys(out).length ? out : undefined;
}

export function caloriesMismatch(dish: NutritionInput): number | undefined {
  const estimate = caloriesFromMacros(dish.nutrition);
  if (!num(dish.calories) || estimate === undefined) return undefined;
  const gap = Math.abs(estimate - dish.calories);
  return gap > 60 && gap / Math.max(estimate, dish.calories) > 0.25
    ? estimate
    : undefined;
}

export const grams = (n: number) =>
  `${Number.isInteger(n) ? n : n.toFixed(1)} g`;
