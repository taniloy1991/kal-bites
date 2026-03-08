import { useEffect, useState } from "react";
import { Download, Sparkles, Loader2, Crown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getWeeklyMealData, getProfile, getMonthlyMealData, type Profile } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { usePremium } from "@/hooks/usePremium";
import { useNavigate } from "react-router-dom";

function calculateBMI(weightKg: number, heightCm: number) {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

const ProgressPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { isPremium } = usePremium();
  const navigate = useNavigate();
  const [weekly, setWeekly] = useState<{ date: string; calories: number }[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tips, setTips] = useState<{ emoji: string; tip: string }[]>([]);
  const [bmiCategory, setBmiCategory] = useState("");
  const [tipsLoading, setTipsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getWeeklyMealData(user.id), getProfile(user.id)]).then(([w, p]) => {
      setWeekly(w);
      setProfile(p);
    });
  }, [user]);

  const target = profile?.daily_calorie_target || 2000;
  const chartData = weekly.map((d) => ({
    day: new Date(d.date).toLocaleDateString("bn-BD", { weekday: "short" }),
    calories: d.calories,
  }));
  const avgCalories = weekly.length ? Math.round(weekly.reduce((s, d) => s + d.calories, 0) / 7) : 0;

  const bmi = profile ? calculateBMI(Number(profile.weight_kg), Number(profile.height_cm)) : 0;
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
  const getBmiPercent = () => Math.min(100, (bmi / 40) * 100);

  const loadTips = async () => {
    if (!profile || !user) return;
    setTipsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("health-tips", {
        body: {
          bmi: bmiRounded,
          goal: profile.goal,
          avgCalories,
          targetCalories: target,
          weight: profile.weight_kg,
          height: profile.height_cm,
          age: profile.age,
          gender: profile.gender,
        },
      });
      if (error) throw error;
      setTips(data.tips || []);
      setBmiCategory(data.bmi_category || getBmiLabel());
    } catch (e: any) {
      toast.error(e?.message || "টিপস লোড করতে সমস্যা হয়েছে");
    }
    setTipsLoading(false);
  };

  const exportCSV = async (period: "weekly" | "monthly") => {
    if (!user) return;
    setExporting(true);
    try {
      let data;
      if (period === "weekly") {
        data = weekly.map((d) => ({ date: d.date, calories: d.calories }));
      } else {
        const monthly = await getMonthlyMealData(user.id);
        data = monthly.map((m) => ({
          date: m.log_date,
          name: m.name,
          meal_type: m.meal_type,
          calories: m.calories,
          protein: m.protein,
          carbs: m.carbs,
          fat: m.fat,
        }));
      }

      if (data.length === 0) {
        toast.error("ডেটা নেই");
        setExporting(false);
        return;
      }

      const headers = Object.keys(data[0]).join(",");
      const rows = data.map((r) => Object.values(r).join(","));
      const csv = [headers, ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kalbites_${period}_${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV ডাউনলোড হয়েছে!");
    } catch {
      toast.error("এক্সপোর্ট করতে সমস্যা হয়েছে");
    }
    setExporting(false);
  };

  return (
    <div className="space-y-4 px-4 pt-6 pb-4">
      <h1 className="text-2xl font-bold">{t("progress")}</h1>

      {/* BMI Card */}
      {profile && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">{t("bmi")}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-3xl font-bold ${getBmiColor()}`}>{bmiRounded}</p>
                <p className="text-sm text-muted-foreground">{getBmiLabel()}</p>
              </div>
              <div className="w-32">
                <div className="h-2 rounded-full bg-gradient-to-r from-blue-400 via-green-400 via-amber-400 to-red-400 overflow-hidden relative">
                  <div className="absolute top-0 h-full w-1 bg-foreground rounded-full transition-all" style={{ left: `${getBmiPercent()}%` }} />
                </div>
                <div className="flex justify-between mt-1 text-[9px] text-muted-foreground">
                  <span>15</span><span>25</span><span>40</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Chart */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">{t("weekly_calories")}</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Bar dataKey="calories" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-primary">{avgCalories}</p><p className="text-xs text-muted-foreground">{t("daily_avg")}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-primary">{target}</p><p className="text-xs text-muted-foreground">{t("daily_goal")}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">{avgCalories <= target ? t("on_track") : t("over_target")}</p>
        </CardContent>
      </Card>

      {/* AI Health Tips - Premium */}
      {isPremium ? (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-amber-500" /> {t("health_tips")}</CardTitle>
            <Button size="sm" variant="outline" onClick={loadTips} disabled={tipsLoading}>
              {tipsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {tips.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-2">
              {tipsLoading ? t("loading_tips") : "AI থেকে ব্যক্তিগত টিপস পেতে ✨ বাটনে ক্লিক করুন"}
            </p>
          ) : (
            <div className="space-y-3">
              {bmiCategory && <p className="text-xs text-muted-foreground text-center">BMI শ্রেণী: <strong>{bmiCategory}</strong></p>}
              {tips.map((tip, i) => (
                <div key={i} className="flex gap-2 rounded-lg bg-muted/50 p-3">
                  <span className="text-lg">{tip.emoji}</span>
                  <p className="text-sm">{tip.tip}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      ) : (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col items-center gap-2 py-6">
          <Crown className="h-6 w-6 text-primary" />
          <p className="text-sm font-medium">AI হেলথ টিপস ও রিপোর্ট এক্সপোর্ট</p>
          <p className="text-xs text-muted-foreground">প্রিমিয়াম ফিচার</p>
          <Button size="sm" className="gap-2 mt-1" onClick={() => navigate("/paywall")}>
            <Crown className="h-3 w-3" /> আপগ্রেড করুন
          </Button>
        </CardContent>
      </Card>
      )}

      {/* CSV Export - Premium */}
      {isPremium && (
      <Card>
        <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Download className="h-4 w-4" /> {t("export_csv")}</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="sm" onClick={() => exportCSV("weekly")} disabled={exporting}>{t("export_weekly")}</Button>
            <Button variant="outline" size="sm" onClick={() => exportCSV("monthly")} disabled={exporting}>{t("export_monthly")}</Button>
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
};

export default ProgressPage;
