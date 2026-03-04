// Local onboarding state (will move to DB later with Cloud)

export type HealthGoal = "lose" | "gain" | "maintain";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Gender = "male" | "female";

export interface UserProfile {
  name: string;
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: HealthGoal;
  dailyCalorieTarget: number;
}

const STORAGE_KEY = "kalbites_profile";
const ONBOARDED_KEY = "kalbites_onboarded";

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  localStorage.setItem(ONBOARDED_KEY, "true");
}

export function getProfile(): UserProfile | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function isOnboarded(): boolean {
  return localStorage.getItem(ONBOARDED_KEY) === "true";
}

// Mifflin-St Jeor formula
export function calculateDailyCalories(profile: Omit<UserProfile, "dailyCalorieTarget">): number {
  let bmr: number;
  if (profile.gender === "male") {
    bmr = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + 5;
  } else {
    bmr = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age - 161;
  }

  const multipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };

  const tdee = bmr * multipliers[profile.activityLevel];

  switch (profile.goal) {
    case "lose": return Math.round(tdee - 500);
    case "gain": return Math.round(tdee + 400);
    case "maintain": return Math.round(tdee);
  }
}
