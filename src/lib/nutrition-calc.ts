// Calorie Deficit & TDEE calculator + macro target helpers

export interface UserStats {
  weight_kg: number;
  height_cm: number;
  age: number;
  gender: string; // 'male' | 'female'
  activity_level: string; // 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  goal: string; // 'lose' | 'maintain' | 'gain'
}

const ACTIVITY_MULTIPLIER: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

// Mifflin-St Jeor equation
export function calculateBMR(s: UserStats): number {
  const w = Number(s.weight_kg);
  const h = Number(s.height_cm);
  const a = Number(s.age);
  if (s.gender === "female") {
    return 10 * w + 6.25 * h - 5 * a - 161;
  }
  return 10 * w + 6.25 * h - 5 * a + 5;
}

export function calculateTDEE(s: UserStats): number {
  const mult = ACTIVITY_MULTIPLIER[s.activity_level] ?? 1.55;
  return Math.round(calculateBMR(s) * mult);
}

export interface DeficitInsight {
  tdee: number;
  bmr: number;
  targetCalories: number;
  consumedToday: number;
  burnedToday: number;
  netCalories: number; // consumed - burned
  deficitToday: number; // tdee + burned - consumed (positive = deficit)
  weeklyDeficit: number; // estimate based on today
  estimatedWeeklyKgChange: number; // negative = loss
  recommendation: string;
}

// 7700 kcal ≈ 1 kg body fat
export function buildDeficitInsight(
  s: UserStats,
  consumedToday: number,
  burnedToday: number,
  targetCalories: number,
): DeficitInsight {
  const bmr = Math.round(calculateBMR(s));
  const tdee = calculateTDEE(s);
  const netCalories = consumedToday - burnedToday;
  const deficitToday = tdee - netCalories; // positive => deficit
  const weeklyDeficit = deficitToday * 7;
  const estimatedWeeklyKgChange = -(weeklyDeficit / 7700);

  let recommendation = "";
  if (s.goal === "lose") {
    if (deficitToday < 200) recommendation = "ওজন কমাতে আরও কম খান বা বেশি ব্যায়াম করুন।";
    else if (deficitToday > 1000) recommendation = "ডেফিসিট খুব বেশি — দীর্ঘমেয়াদে স্বাস্থ্যকর নয়।";
    else recommendation = "চমৎকার! সঠিক পথে আছেন।";
  } else if (s.goal === "gain") {
    if (deficitToday > 0) recommendation = "পেশী বাড়াতে আরও খাওয়া দরকার (surplus)।";
    else if (deficitToday < -700) recommendation = "Surplus খুব বেশি, ফ্যাট জমতে পারে।";
    else recommendation = "ভালো surplus — পেশী বৃদ্ধির জন্য উপযুক্ত।";
  } else {
    if (Math.abs(deficitToday) < 200) recommendation = "Maintenance ভালোভাবে ধরে রাখছেন।";
    else recommendation = deficitToday > 0 ? "আজ কম খেয়েছেন।" : "আজ বেশি খেয়েছেন।";
  }

  return {
    tdee,
    bmr,
    targetCalories,
    consumedToday,
    burnedToday,
    netCalories,
    deficitToday,
    weeklyDeficit,
    estimatedWeeklyKgChange,
    recommendation,
  };
}

// Goal-based macro split
export function macroTargetsForGoal(targetCalories: number, goal: string, weight_kg: number) {
  let proteinPerKg = 1.6; // maintenance
  let proteinPct = 0.25;
  let carbPct = 0.5;
  let fatPct = 0.25;

  if (goal === "gain") {
    proteinPerKg = 2.0; // muscle gain
    proteinPct = 0.3;
    carbPct = 0.5;
    fatPct = 0.2;
  } else if (goal === "lose") {
    proteinPerKg = 1.8;
    proteinPct = 0.35;
    carbPct = 0.4;
    fatPct = 0.25;
  }

  // Prefer per-kg protein when available
  const proteinG = Math.round(Number(weight_kg) * proteinPerKg) || Math.round((targetCalories * proteinPct) / 4);
  const carbsG = Math.round((targetCalories * carbPct) / 4);
  const fatG = Math.round((targetCalories * fatPct) / 9);

  return { protein: proteinG, carbs: carbsG, fat: fatG, proteinPerKg };
}

// MET-based calorie burn
const MET_TABLE: Record<string, number> = {
  walking: 3.5,
  jogging: 7.0,
  running: 9.8,
  cycling: 7.5,
  swimming: 8.0,
  yoga: 2.5,
  weight_training: 5.0,
  hiit: 9.0,
  cardio: 6.0,
  sports: 7.0,
  dancing: 5.0,
  other: 4.0,
};

export const exerciseLabels: Record<string, string> = {
  walking: "🚶 হাঁটা",
  jogging: "🏃 জগিং",
  running: "🏃‍♂️ দৌড়",
  cycling: "🚴 সাইক্লিং",
  swimming: "🏊 সাঁতার",
  yoga: "🧘 যোগব্যায়াম",
  weight_training: "🏋️ ওজন উত্তোলন",
  hiit: "💥 HIIT",
  cardio: "❤️ কার্ডিও",
  sports: "⚽ খেলাধুলা",
  dancing: "💃 নাচ",
  other: "🤸 অন্যান্য",
};

export function estimateCaloriesBurned(exerciseType: string, durationMinutes: number, weightKg: number): number {
  const met = MET_TABLE[exerciseType] ?? 4.0;
  // kcal = MET × weight(kg) × duration(hours)
  return Math.round((met * Number(weightKg) * (durationMinutes / 60)));
}
