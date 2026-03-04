// Notification reminder utilities using browser Notification API

const REMINDER_KEY = "kalbites_reminders";

export interface ReminderSettings {
  enabled: boolean;
  breakfast: string; // HH:mm
  lunch: string;
  dinner: string;
}

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: false,
  breakfast: "08:00",
  lunch: "13:00",
  dinner: "20:00",
};

export function getReminderSettings(): ReminderSettings {
  const raw = localStorage.getItem(REMINDER_KEY);
  return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
}

export function saveReminderSettings(settings: ReminderSettings) {
  localStorage.setItem(REMINDER_KEY, JSON.stringify(settings));
  if (settings.enabled) {
    scheduleReminders(settings);
  } else {
    clearReminders();
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

let reminderTimeouts: number[] = [];

export function clearReminders() {
  reminderTimeouts.forEach(clearTimeout);
  reminderTimeouts = [];
}

const mealMessages: Record<string, { title: string; body: string }> = {
  breakfast: { title: "🌅 সকালের নাস্তার সময়!", body: "আপনার সকালের নাস্তা লগ করতে ভুলবেন না।" },
  lunch: { title: "🍛 দুপুরের খাবারের সময়!", body: "আপনার দুপুরের খাবার লগ করুন।" },
  dinner: { title: "🌙 রাতের খাবারের সময়!", body: "আপনার রাতের খাবার লগ করতে ভুলবেন না।" },
};

export function scheduleReminders(settings: ReminderSettings) {
  clearReminders();
  if (!settings.enabled || Notification.permission !== "granted") return;

  const now = new Date();
  const scheduleMeal = (timeStr: string, meal: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    
    // If time has passed today, schedule for tomorrow
    if (target <= now) {
      target.setDate(target.getDate() + 1);
    }

    const delay = target.getTime() - now.getTime();
    const id = window.setTimeout(() => {
      const msg = mealMessages[meal];
      if (msg) {
        new Notification(msg.title, { body: msg.body, icon: "/icons/icon-192.png" });
      }
      // Re-schedule for next day
      scheduleReminders(settings);
    }, delay);
    reminderTimeouts.push(id);
  };

  scheduleMeal(settings.breakfast, "breakfast");
  scheduleMeal(settings.lunch, "lunch");
  scheduleMeal(settings.dinner, "dinner");
}

// Initialize reminders on app start
export function initReminders() {
  const settings = getReminderSettings();
  if (settings.enabled && Notification.permission === "granted") {
    scheduleReminders(settings);
  }
}
