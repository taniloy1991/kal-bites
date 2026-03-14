import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Target, Activity, Ruler, Weight, Crown, LogOut, Pencil, Bell, Globe, Shield, Moon, Sun, Trophy, Utensils, Timer, ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { getProfile, type Profile } from "@/lib/api";
import { getReminderSettings, saveReminderSettings, requestNotificationPermission, type ReminderSettings } from "@/lib/reminders";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function calculateBMI(weightKg: number, heightCm: number) {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [reminders, setReminders] = useState<ReminderSettings>(getReminderSettings());
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProfile(user.id).then(setProfile);
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      if (data) setIsAdmin(true);
    });
  }, [user]);

  const handleReminderToggle = async (enabled: boolean) => {
    if (enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        toast.error("নোটিফিকেশন অনুমতি প্রয়োজন");
        return;
      }
    }
    const updated = { ...reminders, enabled };
    setReminders(updated);
    saveReminderSettings(updated);
    toast.success(enabled ? "রিমাইন্ডার চালু হয়েছে" : "রিমাইন্ডার বন্ধ হয়েছে");
  };

  const handleTimeChange = (meal: "breakfast" | "lunch" | "dinner", time: string) => {
    const updated = { ...reminders, [meal]: time };
    setReminders(updated);
    saveReminderSettings(updated);
  };

  if (!profile) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  const bmi = calculateBMI(Number(profile.weight_kg), Number(profile.height_cm));
  const bmiRounded = Math.round(bmi * 10) / 10;
  const getBmiLabel = () => {
    if (bmi < 18.5) return t("bmi_underweight");
    if (bmi < 23) return t("bmi_normal");
    if (bmi < 27.5) return t("bmi_overweight");
    return t("bmi_obese");
  };
  const getBmiColor = () => {
    if (bmi < 18.5) return "text-blue-500";
    if (bmi < 23) return "text-green-500";
    if (bmi < 27.5) return "text-amber-500";
    return "text-red-500";
  };

  const activityLabels: Record<string, string> = {
    sedentary: t("act_sedentary"), light: t("act_light"), moderate: t("act_moderate"),
    active: t("act_active"), very_active: t("act_very_active"),
  };
  const goalLabels: Record<string, string> = {
    lose: t("goal_lose"), gain: t("goal_gain"), maintain: t("goal_maintain"),
  };

  const infoItems = [
    { icon: User, label: t("name"), value: profile.name },
    { icon: Target, label: t("goal"), value: goalLabels[profile.goal] },
    { icon: Weight, label: t("weight"), value: `${profile.weight_kg} ${t("kg")}` },
    { icon: Ruler, label: t("height"), value: `${profile.height_cm} ${t("cm")}` },
    { icon: Activity, label: t("activity"), value: activityLabels[profile.activity_level] },
  ];

  return (
    <div className="space-y-4 px-4 pt-6 pb-4">
      <h1 className="text-2xl font-bold">{t("profile")}</h1>
      <Card>
        <CardContent className="flex flex-col items-center py-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl">
            {profile.gender === "male" ? "👨" : "👩"}
          </div>
          <p className="mt-2 text-lg font-bold">{profile.name}</p>
          <p className="text-sm text-muted-foreground">
            {t("daily_target")}: <span className="font-bold text-primary">{profile.daily_calorie_target} {t("cal")}</span>
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className={`text-sm font-bold ${getBmiColor()}`}>BMI: {bmiRounded}</span>
            <span className="text-xs text-muted-foreground">({getBmiLabel()})</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
          <div className="mt-3 flex items-center gap-2">
            {profile.subscription_status === "premium" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                <Crown className="h-3 w-3" /> {t("premium_member")}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {t("free_plan")}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">{t("info")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {infoItems.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <item.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <span className="ml-auto text-sm font-medium">{item.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Theme & Language */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base">{theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} থিম ও ভাষা</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">ডার্ক মোড</span>
            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
          </div>
          <div className="flex gap-2">
            <Button variant={lang === "bn" ? "default" : "outline"} size="sm" className="flex-1" onClick={() => setLang("bn")}>বাংলা</Button>
            <Button variant={lang === "en" ? "default" : "outline"} size="sm" className="flex-1" onClick={() => setLang("en")}>English</Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links to New Features */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">আরও ফিচার</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="gap-2 justify-start" onClick={() => navigate("/leaderboard")}><Trophy className="h-4 w-4 text-amber-500" /> লিডারবোর্ড</Button>
          <Button variant="outline" size="sm" className="gap-2 justify-start" onClick={() => navigate("/meal-planner")}><Utensils className="h-4 w-4 text-primary" /> মিল প্ল্যান</Button>
          <Button variant="outline" size="sm" className="gap-2 justify-start" onClick={() => navigate("/fasting")}><Timer className="h-4 w-4 text-primary" /> ফাস্টিং</Button>
          <Button variant="outline" size="sm" className="gap-2 justify-start" onClick={() => navigate("/gallery")}><ImageIcon className="h-4 w-4 text-primary" /> গ্যালারি</Button>
          <Button variant="outline" size="sm" className="gap-2 justify-start" onClick={() => navigate("/achievements")}><Trophy className="h-4 w-4 text-amber-500" /> অর্জন</Button>
        </CardContent>
      </Card>

      {/* Reminder Settings */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Bell className="h-4 w-4" /> {t("reminders")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">{t("enable_reminders")}</span>
            <Switch checked={reminders.enabled} onCheckedChange={handleReminderToggle} />
          </div>
          {reminders.enabled && (
            <div className="space-y-2 pt-2 border-t border-border">
              {(["breakfast", "lunch", "dinner"] as const).map((meal) => (
                <div key={meal} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t(meal)}</span>
                  <Input type="time" value={reminders[meal]} onChange={(e) => handleTimeChange(meal, e.target.value)} className="w-28 h-8 text-sm" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {isAdmin && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Shield className="h-4 w-4 text-primary" /> Admin Panel</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate("/admin/users")}>👥 ইউজার ম্যানেজমেন্ট</Button>
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate("/admin/food-items")}>🍛 Food Items Management</Button>
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate("/admin/payments")}>💰 Payment Verification</Button>
          </CardContent>
        </Card>
      )}

      <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/edit-profile")}>
        <Pencil className="h-4 w-4" /> {t("edit_profile")}
      </Button>
      {profile.subscription_status !== "premium" && (
        <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/paywall")}><Crown className="h-4 w-4" /> {t("premium_upgrade")}</Button>
      )}
      <Button variant="ghost" className="w-full gap-2 text-destructive" onClick={async () => { await signOut(); navigate("/login"); }}>
        <LogOut className="h-4 w-4" /> {t("logout")}
      </Button>
    </div>
  );
};

export default ProfilePage;
