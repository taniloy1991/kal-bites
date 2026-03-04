import { createContext, useContext, useState, type ReactNode } from "react";

export type Language = "bn" | "en";

// Translation keys
const translations = {
  bn: {
    // Nav
    nav_home: "হোম",
    nav_search: "খুঁজুন",
    nav_scan: "স্ক্যান",
    nav_log: "তালিকা",
    nav_progress: "অগ্রগতি",
    // Dashboard
    welcome: "স্বাগতম",
    today_summary: "আজকের পুষ্টি সারসংক্ষেপ",
    calories: "ক্যালোরি",
    cal: "ক্যাল",
    complete: "সম্পন্ন",
    protein: "প্রোটিন",
    carbs: "কার্বস",
    fat: "ফ্যাট",
    water: "পানি পান",
    glasses: "গ্লাস",
    today_meals: "আজকের খাবার",
    no_meals_yet: "এখনো কোনো খাবার যোগ করা হয়নি",
    recent_meals: "সাম্প্রতিক খাবার",
    add: "যোগ",
    manual_add: "ম্যানুয়াল যোগ",
    scan: "স্ক্যান করুন",
    readd_title: "খাবার আবার যোগ করুন",
    meal_type: "মিলের ধরন",
    adding: "যোগ হচ্ছে...",
    add_btn: "যোগ করুন",
    // Food Log
    food_list: "খাদ্য তালিকা",
    food_deleted: "খাবার মুছে ফেলা হয়েছে",
    delete_error: "মুছতে সমস্যা হয়েছে",
    no_food_today: "আজ এখনো কোনো খাবার যোগ হয়নি",
    add_error: "যোগ করতে সমস্যা হয়েছে",
    // Profile
    profile: "প্রোফাইল",
    daily_target: "দৈনিক লক্ষ্য",
    premium_member: "প্রিমিয়াম সদস্য",
    free_plan: "ফ্রি প্ল্যান",
    info: "তথ্য",
    name: "নাম",
    goal: "লক্ষ্য",
    weight: "ওজন",
    height: "উচ্চতা",
    activity: "কার্যকলাপ",
    edit_profile: "প্রোফাইল সম্পাদনা",
    premium_upgrade: "প্রিমিয়াম আপগ্রেড",
    logout: "লগ আউট",
    bmi: "BMI",
    bmi_underweight: "কম ওজন",
    bmi_normal: "স্বাভাবিক",
    bmi_overweight: "অতিরিক্ত ওজন",
    bmi_obese: "স্থূলকায়",
    // Progress
    progress: "অগ্রগতি",
    weekly_calories: "সাপ্তাহিক ক্যালোরি",
    daily_avg: "দৈনিক গড় ক্যালোরি",
    daily_goal: "দৈনিক লক্ষ্য",
    on_track: "👍 আপনি আপনার লক্ষ্যের মধ্যে আছেন!",
    over_target: "⚠️ গড় ক্যালোরি লক্ষ্যের চেয়ে বেশি",
    health_tips: "স্বাস্থ্য টিপস",
    loading_tips: "টিপস লোড হচ্ছে...",
    export_csv: "CSV ডাউনলোড",
    export_weekly: "সাপ্তাহিক",
    export_monthly: "মাসিক",
    // Settings
    language: "ভাষা",
    reminders: "রিমাইন্ডার",
    enable_reminders: "মিল রিমাইন্ডার চালু করুন",
    reminder_settings: "রিমাইন্ডার সেটিংস",
    // Meal types
    breakfast: "সকালের নাস্তা",
    lunch: "দুপুরের খাবার",
    dinner: "রাতের খাবার",
    snack: "হালকা নাস্তা",
    // Goals
    goal_lose: "ওজন কমানো",
    goal_gain: "ওজন বাড়ানো",
    goal_maintain: "ওজন ধরে রাখা",
    // Activity
    act_sedentary: "নিষ্ক্রিয়",
    act_light: "হালকা",
    act_moderate: "মাঝারি",
    act_active: "সক্রিয়",
    act_very_active: "অতি সক্রিয়",
    // Auth
    login: "লগইন করুন",
    signup: "সাইন আপ করুন",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    logging_in: "লগইন হচ্ছে...",
    login_btn: "লগইন",
    no_account: "অ্যাকাউন্ট নেই?",
    forgot_password: "পাসওয়ার্ড ভুলে গেছেন?",
    kg: "কেজি",
    cm: "সেমি",
  },
  en: {
    nav_home: "Home",
    nav_search: "Search",
    nav_scan: "Scan",
    nav_log: "Log",
    nav_progress: "Progress",
    welcome: "Welcome",
    today_summary: "Today's Nutrition Summary",
    calories: "Calories",
    cal: "cal",
    complete: "complete",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
    water: "Water Intake",
    glasses: "glasses",
    today_meals: "Today's Meals",
    no_meals_yet: "No meals added yet",
    recent_meals: "Recent Meals",
    add: "Add",
    manual_add: "Manual Add",
    scan: "Scan Food",
    readd_title: "Re-add Meal",
    meal_type: "Meal Type",
    adding: "Adding...",
    add_btn: "Add",
    food_list: "Food Log",
    food_deleted: "Food deleted",
    delete_error: "Failed to delete",
    no_food_today: "No food logged today",
    add_error: "Failed to add",
    profile: "Profile",
    daily_target: "Daily Target",
    premium_member: "Premium Member",
    free_plan: "Free Plan",
    info: "Information",
    name: "Name",
    goal: "Goal",
    weight: "Weight",
    height: "Height",
    activity: "Activity",
    edit_profile: "Edit Profile",
    premium_upgrade: "Upgrade to Premium",
    logout: "Log Out",
    bmi: "BMI",
    bmi_underweight: "Underweight",
    bmi_normal: "Normal",
    bmi_overweight: "Overweight",
    bmi_obese: "Obese",
    progress: "Progress",
    weekly_calories: "Weekly Calories",
    daily_avg: "Daily Average",
    daily_goal: "Daily Goal",
    on_track: "👍 You're on track!",
    over_target: "⚠️ Average exceeds target",
    health_tips: "Health Tips",
    loading_tips: "Loading tips...",
    export_csv: "Download CSV",
    export_weekly: "Weekly",
    export_monthly: "Monthly",
    language: "Language",
    reminders: "Reminders",
    enable_reminders: "Enable Meal Reminders",
    reminder_settings: "Reminder Settings",
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack",
    goal_lose: "Lose Weight",
    goal_gain: "Gain Weight",
    goal_maintain: "Maintain Weight",
    act_sedentary: "Sedentary",
    act_light: "Light",
    act_moderate: "Moderate",
    act_active: "Active",
    act_very_active: "Very Active",
    login: "Login",
    signup: "Sign Up",
    email: "Email",
    password: "Password",
    logging_in: "Logging in...",
    login_btn: "Login",
    no_account: "Don't have an account?",
    forgot_password: "Forgot password?",
    kg: "kg",
    cm: "cm",
  },
} as const;

export type TranslationKey = keyof typeof translations.bn;

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem("kalbites_lang") as Language) || "bn";
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("kalbites_lang", newLang);
  };

  const t = (key: TranslationKey): string => {
    return translations[lang][key] || translations.bn[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
