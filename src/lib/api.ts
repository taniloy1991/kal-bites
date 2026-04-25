import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type MealLog = Tables<"meal_logs">;
export type FoodItem = Tables<"food_items">;
export type DailySummary = Tables<"daily_summaries">;

// ---- Profiles ----

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();
  return data;
}

export async function updateProfile(userId: string, updates: Partial<Omit<Profile, "id" | "user_id" | "created_at" | "updated_at">>) {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("user_id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function isProfileComplete(userId: string): Promise<boolean> {
  const profile = await getProfile(userId);
  return !!profile && profile.name !== "" && profile.daily_calorie_target > 0;
}

// ---- Meal Logs ----

export async function addMealLog(entry: TablesInsert<"meal_logs">) {
  const { data, error } = await supabase
    .from("meal_logs")
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  
  // Update streak & check badges
  try {
    const { updateStreakOnLog } = await import("@/lib/gamification");
    const result = await updateStreakOnLog(entry.user_id);
    if (result.newBadges.length > 0) {
      const { toast } = await import("sonner");
      for (const badge of result.newBadges) {
        toast.success(`${badge.icon} নতুন ব্যাজ: ${badge.name}!`, { description: `+${badge.xpReward} XP` });
      }
    }
  } catch {}
  
  return data;
}

export async function getTodayMealLogs(userId: string): Promise<MealLog[]> {
  const today = new Date().toISOString().split("T")[0];
  const { data } = await supabase
    .from("meal_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", today)
    .order("created_at", { ascending: true });
  return data || [];
}

export async function getMealLogsByDate(userId: string, date: string): Promise<MealLog[]> {
  const { data } = await supabase
    .from("meal_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", date)
    .order("created_at", { ascending: true });
  return data || [];
}

export async function deleteMealLog(id: string) {
  const { error } = await supabase.from("meal_logs").delete().eq("id", id);
  if (error) throw error;
}

export async function getWeeklyMealData(userId: string) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const startDate = weekAgo.toISOString().split("T")[0];

  const { data } = await supabase
    .from("meal_logs")
    .select("log_date, calories")
    .eq("user_id", userId)
    .gte("log_date", startDate)
    .order("log_date", { ascending: true });

  const result: { date: string; calories: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayMeals = (data || []).filter((m) => m.log_date === dateStr);
    result.push({
      date: dateStr,
      calories: dayMeals.reduce((s, m) => s + m.calories, 0),
    });
  }
  return result;
}

export async function getMonthlyMealData(userId: string) {
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 29);
  const startDate = monthAgo.toISOString().split("T")[0];

  const { data } = await supabase
    .from("meal_logs")
    .select("log_date, calories, protein, carbs, fat, name, meal_type")
    .eq("user_id", userId)
    .gte("log_date", startDate)
    .order("log_date", { ascending: true });

  return data || [];
}

// ---- Food Items ----

const mealTypeCategoryMap: Record<string, string[]> = {
  breakfast: ["সকালের নাস্তা", "ডিম", "পানীয়", "ফল"],
  lunch: ["ভাত ও রুটি", "মাছ", "মাংস", "ডাল ও সবজি", "ভর্তা"],
  dinner: ["রাতের খাবার", "ভাত ও রুটি", "মাছ", "মাংস", "ডাল ও সবজি"],
  snack: ["স্নেক্স", "নাস্তা", "মিষ্টি", "পানীয়"],
};

export async function searchFoodItems(query: string, mealType?: string): Promise<FoodItem[]> {
  if (!query && mealType && mealTypeCategoryMap[mealType]) {
    const categories = mealTypeCategoryMap[mealType];
    const { data } = await supabase
      .from("food_items")
      .select("*")
      .in("category", categories)
      .limit(50);
    return data || [];
  }
  if (!query) {
    const { data } = await supabase.from("food_items").select("*").limit(20);
    return data || [];
  }
  const { data } = await supabase
    .from("food_items")
    .select("*")
    .or(`name.ilike.%${query}%,name_en.ilike.%${query}%,category.ilike.%${query}%`);
  return data || [];
}

// ---- Today Summary Helper ----

export async function getTodaySummary(userId: string) {
  const meals = await getTodayMealLogs(userId);
  return {
    calories: meals.reduce((s, m) => s + m.calories, 0),
    protein: meals.reduce((s, m) => s + Number(m.protein), 0),
    carbs: meals.reduce((s, m) => s + Number(m.carbs), 0),
    fat: meals.reduce((s, m) => s + Number(m.fat), 0),
    meals,
  };
}

// ---- Water Logs ----

export async function getTodayWaterLog(userId: string) {
  const today = new Date().toISOString().split("T")[0];
  const { data } = await supabase
    .from("water_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", today)
    .maybeSingle();
  return data;
}

export async function upsertWaterLog(userId: string, glasses: number) {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("water_logs")
    .upsert({ user_id: userId, log_date: today, glasses }, { onConflict: "user_id,log_date" })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Recent Meals (for Quick Re-add) ----

export async function getRecentUniqueMeals(userId: string, days = 3): Promise<MealLog[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const { data } = await supabase
    .from("meal_logs")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", startDate.toISOString().split("T")[0])
    .order("created_at", { ascending: false });
  
  // Deduplicate by name
  const seen = new Set<string>();
  const unique: MealLog[] = [];
  for (const m of data || []) {
    if (!seen.has(m.name)) {
      seen.add(m.name);
      unique.push(m);
    }
  }
  return unique.slice(0, 10);
}

// ---- Frequent Meals (memory) ----

export async function getFrequentMeals(userId: string, days = 30, limit = 8): Promise<Array<MealLog & { freq: number }>> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const { data } = await supabase
    .from("meal_logs")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", startDate.toISOString().split("T")[0])
    .order("created_at", { ascending: false });

  const counts = new Map<string, { meal: MealLog; freq: number }>();
  for (const m of data || []) {
    const key = m.name.trim().toLowerCase();
    const existing = counts.get(key);
    if (existing) existing.freq++;
    else counts.set(key, { meal: m, freq: 1 });
  }
  return Array.from(counts.values())
    .sort((a, b) => b.freq - a.freq)
    .slice(0, limit)
    .map((x) => ({ ...x.meal, freq: x.freq }));
}

// ---- Exercise Logs ----

export type ExerciseLog = Tables<"exercise_logs">;

export async function addExerciseLog(entry: TablesInsert<"exercise_logs">) {
  const { data, error } = await supabase.from("exercise_logs").insert(entry).select().single();
  if (error) throw error;
  return data;
}

export async function getTodayExerciseLogs(userId: string): Promise<ExerciseLog[]> {
  const today = new Date().toISOString().split("T")[0];
  const { data } = await supabase
    .from("exercise_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", today)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function deleteExerciseLog(id: string) {
  const { error } = await supabase.from("exercise_logs").delete().eq("id", id);
  if (error) throw error;
}

export async function getTodayCaloriesBurned(userId: string): Promise<number> {
  const logs = await getTodayExerciseLogs(userId);
  return logs.reduce((s, l) => s + l.calories_burned, 0);
}
