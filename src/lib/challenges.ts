import { supabase } from "@/integrations/supabase/client";

export interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: "calorie_limit" | "water_goal" | "log_streak" | "protein_target";
  target: number;
  unit: string;
}

export const WEEKLY_CHALLENGES: Challenge[] = [
  {
    id: "cal_under_2000",
    title: "ক্যালোরি চ্যালেঞ্জ",
    description: "এই সপ্তাহে প্রতিদিন ২০০০ ক্যাল এর নিচে থাকো",
    icon: "🔥",
    type: "calorie_limit",
    target: 2000,
    unit: "দিন",
  },
  {
    id: "water_8_glasses",
    title: "পানি পান চ্যালেঞ্জ",
    description: "প্রতিদিন ৮ গ্লাস পানি পান করো",
    icon: "💧",
    type: "water_goal",
    target: 8,
    unit: "দিন",
  },
  {
    id: "log_streak_7",
    title: "৭ দিন স্ট্রিক",
    description: "টানা ৭ দিন খাবার লগ করো",
    icon: "📝",
    type: "log_streak",
    target: 7,
    unit: "দিন",
  },
  {
    id: "protein_hero",
    title: "প্রোটিন হিরো",
    description: "প্রতিদিন কমপক্ষে ৫০g প্রোটিন খাও",
    icon: "💪",
    type: "protein_target",
    target: 50,
    unit: "দিন",
  },
];

function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
  const monday = new Date(now);
  monday.setDate(diff);
  return monday.toISOString().split("T")[0];
}

function getWeekDates(): string[] {
  const weekStart = getWeekStart();
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

export async function getJoinedChallenges(userId: string): Promise<string[]> {
  const weekStart = getWeekStart();
  const { data } = await supabase
    .from("user_challenges" as any)
    .select("challenge_id")
    .eq("user_id", userId)
    .eq("week_start", weekStart);
  return (data || []).map((d: any) => d.challenge_id);
}

export async function joinChallenge(userId: string, challengeId: string) {
  const weekStart = getWeekStart();
  const { error } = await supabase
    .from("user_challenges" as any)
    .insert({ user_id: userId, challenge_id: challengeId, week_start: weekStart } as any);
  if (error) throw error;
}

export async function leaveChallenge(userId: string, challengeId: string) {
  const weekStart = getWeekStart();
  const { error } = await supabase
    .from("user_challenges" as any)
    .delete()
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .eq("week_start", weekStart);
  if (error) throw error;
}

export interface ChallengeProgress {
  challengeId: string;
  completed: number; // days completed
  total: number; // 7
}

export async function getChallengeProgress(userId: string, challengeIds: string[]): Promise<ChallengeProgress[]> {
  if (challengeIds.length === 0) return [];

  const weekDates = getWeekDates();
  const today = new Date().toISOString().split("T")[0];
  const activeDates = weekDates.filter(d => d <= today);

  // Fetch week's meal logs
  const { data: mealLogs } = await supabase
    .from("meal_logs")
    .select("log_date, calories, protein")
    .eq("user_id", userId)
    .gte("log_date", weekDates[0])
    .lte("log_date", weekDates[6]);

  // Fetch week's water logs
  const { data: waterLogs } = await supabase
    .from("water_logs")
    .select("log_date, glasses")
    .eq("user_id", userId)
    .gte("log_date", weekDates[0])
    .lte("log_date", weekDates[6]);

  const meals = mealLogs || [];
  const waters = waterLogs || [];

  return challengeIds.map(cid => {
    const challenge = WEEKLY_CHALLENGES.find(c => c.id === cid);
    if (!challenge) return { challengeId: cid, completed: 0, total: 7 };

    let completed = 0;

    for (const date of activeDates) {
      const dayMeals = meals.filter(m => m.log_date === date);

      switch (challenge.type) {
        case "calorie_limit": {
          const totalCal = dayMeals.reduce((s, m) => s + m.calories, 0);
          if (dayMeals.length > 0 && totalCal <= challenge.target) completed++;
          break;
        }
        case "water_goal": {
          const dayWater = waters.find(w => w.log_date === date);
          if (dayWater && dayWater.glasses >= challenge.target) completed++;
          break;
        }
        case "log_streak": {
          if (dayMeals.length > 0) completed++;
          break;
        }
        case "protein_target": {
          const totalProtein = dayMeals.reduce((s, m) => s + Number(m.protein), 0);
          if (dayMeals.length > 0 && totalProtein >= challenge.target) completed++;
          break;
        }
      }
    }

    return { challengeId: cid, completed, total: 7 };
  });
}
