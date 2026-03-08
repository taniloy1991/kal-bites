import { supabase } from "@/integrations/supabase/client";

// Badge definitions
export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: (stats: { streak: number; totalLogs: number; xp: number }) => boolean;
}

export const BADGES: BadgeDef[] = [
  { id: "first_log", name: "প্রথম পদক্ষেপ", description: "প্রথমবার খাবার লগ করেছেন", icon: "🌱", xpReward: 10, condition: (s) => s.totalLogs >= 1 },
  { id: "streak_3", name: "৩ দিনের যোদ্ধা", description: "৩ দিন ধারাবাহিক লগ", icon: "🔥", xpReward: 30, condition: (s) => s.streak >= 3 },
  { id: "streak_7", name: "৭ দিন ধারাবাহিক!", description: "এক সপ্তাহ ধারাবাহিক লগ", icon: "⭐", xpReward: 70, condition: (s) => s.streak >= 7 },
  { id: "streak_14", name: "২ সপ্তাহের চ্যাম্পিয়ন", description: "১৪ দিন ধারাবাহিক লগ", icon: "🏆", xpReward: 150, condition: (s) => s.streak >= 14 },
  { id: "streak_30", name: "মাসিক মাস্টার", description: "৩০ দিন ধারাবাহিক লগ", icon: "👑", xpReward: 300, condition: (s) => s.streak >= 30 },
  { id: "logs_10", name: "১০ মিল লগার", description: "১০টি খাবার লগ করেছেন", icon: "🍽️", xpReward: 20, condition: (s) => s.totalLogs >= 10 },
  { id: "logs_50", name: "৫০ মিল মাস্টার", description: "৫০টি খাবার লগ করেছেন", icon: "🎯", xpReward: 50, condition: (s) => s.totalLogs >= 50 },
  { id: "logs_100", name: "সেঞ্চুরি ক্লাব", description: "১০০টি খাবার লগ করেছেন", icon: "💯", xpReward: 100, condition: (s) => s.totalLogs >= 100 },
  { id: "xp_500", name: "XP হান্টার", description: "৫০০ XP অর্জন", icon: "⚡", xpReward: 50, condition: (s) => s.xp >= 500 },
  { id: "xp_1000", name: "XP লিজেন্ড", description: "১০০০ XP অর্জন", icon: "🌟", xpReward: 100, condition: (s) => s.xp >= 1000 },
];

export function getLevel(xp: number): { level: number; currentXp: number; nextLevelXp: number } {
  // Each level needs level*100 XP
  let level = 1;
  let remaining = xp;
  while (remaining >= level * 100) {
    remaining -= level * 100;
    level++;
  }
  return { level, currentXp: remaining, nextLevelXp: level * 100 };
}

export interface UserStreak {
  current_streak: number;
  longest_streak: number;
  xp: number;
  last_log_date: string | null;
}

export async function getUserStreak(userId: string): Promise<UserStreak> {
  const { data } = await supabase
    .from("user_streaks" as any)
    .select("*")
    .eq("user_id", userId)
    .single();
  if (data) return data as any;
  return { current_streak: 0, longest_streak: 0, xp: 0, last_log_date: null };
}

export async function getUserBadges(userId: string): Promise<string[]> {
  const { data } = await supabase
    .from("user_badges" as any)
    .select("badge_id")
    .eq("user_id", userId);
  return (data || []).map((d: any) => d.badge_id);
}

export async function getTotalMealLogCount(userId: string): Promise<number> {
  const { count } = await supabase
    .from("meal_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  return count || 0;
}

export async function updateStreakOnLog(userId: string): Promise<{ newBadges: BadgeDef[]; streak: UserStreak }> {
  const today = new Date().toISOString().split("T")[0];
  const existing = await getUserStreak(userId);

  let newStreak = existing.current_streak;
  let longestStreak = existing.longest_streak;
  let xp = existing.xp;

  if (existing.last_log_date === today) {
    // Already logged today, just return
    return { newBadges: [], streak: existing };
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (existing.last_log_date === yesterdayStr) {
    newStreak = existing.current_streak + 1;
  } else {
    newStreak = 1;
  }

  longestStreak = Math.max(longestStreak, newStreak);
  xp += 10; // Base XP for logging

  // Streak bonus XP
  if (newStreak >= 7) xp += 5;
  if (newStreak >= 14) xp += 5;
  if (newStreak >= 30) xp += 10;

  const streakData = { current_streak: newStreak, longest_streak: longestStreak, xp, last_log_date: today, updated_at: new Date().toISOString() };

  if (existing.last_log_date === null) {
    await supabase.from("user_streaks" as any).insert({ user_id: userId, ...streakData });
  } else {
    await supabase.from("user_streaks" as any).update(streakData).eq("user_id", userId);
  }

  // Check for new badges
  const earnedBadgeIds = await getUserBadges(userId);
  const totalLogs = await getTotalMealLogCount(userId);
  const stats = { streak: newStreak, totalLogs, xp };
  const newBadges: BadgeDef[] = [];

  for (const badge of BADGES) {
    if (!earnedBadgeIds.includes(badge.id) && badge.condition(stats)) {
      await supabase.from("user_badges" as any).insert({ user_id: userId, badge_id: badge.id });
      xp += badge.xpReward;
      newBadges.push(badge);
    }
  }

  // Update XP if badges earned
  if (newBadges.length > 0) {
    await supabase.from("user_streaks" as any).update({ xp }).eq("user_id", userId);
  }

  return { newBadges, streak: { ...streakData, xp } };
}
