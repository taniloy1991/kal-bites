import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Plus, Droplets, RotateCcw, Minus, ImageIcon } from "lucide-react";
import WeeklyChallenges from "@/components/WeeklyChallenges";
import StreakWidget from "@/components/StreakWidget";
import CalorieDeficitCard from "@/components/CalorieDeficitCard";
import MacroInsightCard from "@/components/MacroInsightCard";
import FrequentMealsCard from "@/components/FrequentMealsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, getTodaySummary, getTodayWaterLog, upsertWaterLog, getRecentUniqueMeals, addMealLog, type Profile, type MealLog } from "@/lib/api";
import { mealTypeLabels, type MealType } from "@/lib/meal-store";
import { toast } from "sonner";

const WATER_GOAL = 8;

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [summary, setSummary] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, meals: [] as MealLog[] });
  const [loading, setLoading] = useState(true);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [recentMeals, setRecentMeals] = useState<MealLog[]>([]);
  const [readdMeal, setReaddMeal] = useState<MealLog | null>(null);
  const [readdType, setReaddType] = useState<MealType>("lunch");
  const [readdLoading, setReaddLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getProfile(user.id),
      getTodaySummary(user.id),
      getTodayWaterLog(user.id),
      getRecentUniqueMeals(user.id),
    ]).then(([p, s, w, r]) => {
      if (p && p.name === "") {
        navigate("/onboarding");
        return;
      }
      setProfile(p);
      setSummary(s);
      setWaterGlasses(w?.glasses || 0);
      // Filter out meals already in today's log
      const todayNames = new Set(s.meals.map((m) => m.name));
      setRecentMeals(r.filter((m) => !todayNames.has(m.name)));
      setLoading(false);
    });
  }, [user]);

  const handleWater = async (delta: number) => {
    if (!user) return;
    const next = Math.max(0, waterGlasses + delta);
    setWaterGlasses(next);
    try {
      await upsertWaterLog(user.id, next);
    } catch {
      toast.error("ওয়াটার লগ আপডেট হয়নি");
    }
  };

  const handleReaddConfirm = async () => {
    if (!user || !readdMeal) return;
    setReaddLoading(true);
    try {
      await addMealLog({
        user_id: user.id,
        name: readdMeal.name,
        calories: readdMeal.calories,
        protein: readdMeal.protein,
        carbs: readdMeal.carbs,
        fat: readdMeal.fat,
        meal_type: readdType,
      });
      toast.success(`${readdMeal.name} যোগ হয়েছে!`);
      setReaddMeal(null);
      // Refresh summary
      const s = await getTodaySummary(user.id);
      setSummary(s);
      const todayNames = new Set(s.meals.map((m) => m.name));
      setRecentMeals((prev) => prev.filter((m) => !todayNames.has(m.name)));
    } catch {
      toast.error("যোগ করতে সমস্যা হয়েছে");
    }
    setReaddLoading(false);
  };

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  const target = profile?.daily_calorie_target || 2000;
  const percent = Math.min(100, Math.round((summary.calories / target) * 100));

  const macroTargets = {
    protein: Math.round((target * 0.3) / 4),
    carbs: Math.round((target * 0.45) / 4),
    fat: Math.round((target * 0.25) / 9),
  };

  const grouped = summary.meals.reduce<Record<string, MealLog[]>>((acc, m) => {
    (acc[m.meal_type] ??= []).push(m);
    return acc;
  }, {});

  const waterPercent = Math.min(100, Math.round((waterGlasses / WATER_GOAL) * 100));

  return (
    <div className="space-y-4 px-4 pt-6">
      <div>
        <h1 className="text-2xl font-bold">স্বাগতম{profile?.name ? `, ${profile.name}` : ""} 👋</h1>
        <p className="text-sm text-muted-foreground">আজকের পুষ্টি সারসংক্ষেপ</p>
      </div>

      {/* Calorie Ring */}
      <Card>
        <CardContent className="flex flex-col items-center py-6">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg className="absolute inset-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${percent * 2.64} 264`} transform="rotate(-90 50 50)" className="transition-all duration-700" />
            </svg>
            <div className="text-center">
              <p className="text-3xl font-bold">{summary.calories}</p>
              <p className="text-xs text-muted-foreground">/ {target} ক্যাল</p>
            </div>
          </div>
          <p className="mt-2 text-sm font-medium text-primary">{percent}% সম্পন্ন</p>
        </CardContent>
      </Card>

      {/* Streak & XP */}
      <StreakWidget />

      {/* Calorie Deficit / Surplus + Exercise */}
      <CalorieDeficitCard />

      {/* Macros */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "প্রোটিন", value: summary.protein, target: macroTargets.protein, color: "bg-blue-500" },
          { label: "কার্বস", value: summary.carbs, target: macroTargets.carbs, color: "bg-amber-500" },
          { label: "ফ্যাট", value: summary.fat, target: macroTargets.fat, color: "bg-rose-400" },
        ].map((macro) => (
          <Card key={macro.label}>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground">{macro.label}</p>
              <p className="text-lg font-bold">{Math.round(macro.value)}g</p>
              <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div className={`h-full rounded-full ${macro.color} transition-all`} style={{ width: `${Math.min(100, (macro.value / macro.target) * 100)}%` }} />
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">/ {macro.target}g</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Macro / Protein Insight */}
      <MacroInsightCard />

      {/* Water Tracker */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Droplets className="h-4 w-4 text-blue-500" /> পানি পান</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleWater(-1)} disabled={waterGlasses <= 0}><Minus className="h-4 w-4" /></Button>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-500">{waterGlasses}</p>
                <p className="text-[10px] text-muted-foreground">/ {WATER_GOAL} গ্লাস</p>
              </div>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleWater(1)}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="h-16 w-16">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${waterPercent * 2.64} 264`} transform="rotate(-90 50 50)" className="transition-all duration-500" />
              </svg>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Challenges */}
      <WeeklyChallenges />

      {/* Today's Meals */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-lg">আজকের খাবার</CardTitle></CardHeader>
        <CardContent>
          {summary.meals.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">এখনো কোনো খাবার যোগ করা হয়নি</p>
          ) : (
            <div className="space-y-3">
              {(Object.entries(grouped) as [string, MealLog[]][]).map(([type, meals]) => (
                <div key={type}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{mealTypeLabels[type as MealType] || type}</p>
                  {meals.map((m) => (
                    <div key={m.id} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                      <span className="text-sm">{m.name}</span>
                      <span className="text-sm font-medium text-primary">{m.calories} ক্যাল</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Frequent Meals - Memory */}
      <FrequentMealsCard onAdded={async () => {
        if (!user) return;
        const s = await getTodaySummary(user.id);
        setSummary(s);
      }} />

      {/* Recent Meals - Quick Re-add */}
      {recentMeals.length > 0 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><RotateCcw className="h-4 w-4" /> সাম্প্রতিক খাবার</CardTitle></CardHeader>
          <CardContent className="space-y-1">
            {recentMeals.slice(0, 5).map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.calories} ক্যাল</p>
                </div>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => { setReaddMeal(m); setReaddType("lunch"); }}>
                  <Plus className="h-3 w-3" /> যোগ
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-3 pb-4">
        <Button variant="outline" className="gap-2" onClick={() => navigate("/search")}><Plus className="h-4 w-4" /> ম্যানুয়াল</Button>
        <Button className="gap-2" onClick={() => navigate("/camera")}><Camera className="h-4 w-4" /> স্ক্যান</Button>
        <Button variant="outline" className="gap-2" onClick={() => navigate("/gallery")}><ImageIcon className="h-4 w-4" /> গ্যালারি</Button>
      </div>

      {/* Re-add Dialog */}
      <Dialog open={!!readdMeal} onOpenChange={(open) => !open && setReaddMeal(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>খাবার আবার যোগ করুন</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm"><strong>{readdMeal?.name}</strong> — {readdMeal?.calories} ক্যাল</p>
            <div>
              <label className="text-sm font-medium text-muted-foreground">মিলের ধরন</label>
              <Select value={readdType} onValueChange={(v) => setReaddType(v as MealType)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(mealTypeLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handleReaddConfirm} disabled={readdLoading}>
              {readdLoading ? "যোগ হচ্ছে..." : "যোগ করুন"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
