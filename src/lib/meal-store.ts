// Local meal log store (will move to DB with Cloud)

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: MealType;
  date: string; // YYYY-MM-DD
  timestamp: number;
  photoUrl?: string;
}

const STORAGE_KEY = "kalbites_meals";

function getMeals(): MealEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveMeals(meals: MealEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
}

export function addMeal(entry: Omit<MealEntry, "id" | "timestamp">): MealEntry {
  const meal: MealEntry = {
    ...entry,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  const meals = getMeals();
  meals.push(meal);
  saveMeals(meals);
  return meal;
}

export function getTodayMeals(): MealEntry[] {
  const today = new Date().toISOString().split("T")[0];
  return getMeals().filter((m) => m.date === today);
}

export function getMealsByDate(date: string): MealEntry[] {
  return getMeals().filter((m) => m.date === date);
}

export function deleteMeal(id: string) {
  saveMeals(getMeals().filter((m) => m.id !== id));
}

export function getTodaySummary() {
  const meals = getTodayMeals();
  return {
    calories: meals.reduce((s, m) => s + m.calories, 0),
    protein: meals.reduce((s, m) => s + m.protein, 0),
    carbs: meals.reduce((s, m) => s + m.carbs, 0),
    fat: meals.reduce((s, m) => s + m.fat, 0),
    meals,
  };
}

export function getWeeklyData(): { date: string; calories: number }[] {
  const allMeals = getMeals();
  const result: { date: string; calories: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayMeals = allMeals.filter((m) => m.date === dateStr);
    result.push({
      date: dateStr,
      calories: dayMeals.reduce((s, m) => s + m.calories, 0),
    });
  }
  return result;
}

export const mealTypeLabels: Record<MealType, string> = {
  breakfast: "সকাল",
  lunch: "দুপুর",
  dinner: "রাত",
  snack: "স্ন্যাকস",
};
