import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, getTodaySummary, type Profile, type MealLog } from "@/lib/api";
import { mealTypeLabels, type MealType } from "@/lib/meal-store";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [summary, setSummary] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, meals: [] as MealLog[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getProfile(user.id), getTodaySummary(user.id)]).then(([p, s]) => {
      if (p && p.name === "") {
        navigate("/onboarding");
        return;
      }
      setProfile(p);
      setSummary(s);
      setLoading(false);
    });
  }, [user]);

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

  return (
    <div className="space-y-4 px-4 pt-6">
      <div>
        <h1 className="text-2xl font-bold">স্বাগতম{profile?.name ? `, ${profile.name}` : ""} 👋</h1>
        <p className="text-sm text-muted-foreground">আজকের পুষ্টি সারসংক্ষেপ</p>
      </div>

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

      <div className="grid grid-cols-2 gap-3 pb-4">
        <Button variant="outline" className="gap-2" onClick={() => navigate("/search")}><Plus className="h-4 w-4" /> ম্যানুয়াল যোগ</Button>
        <Button className="gap-2" onClick={() => navigate("/camera")}><Camera className="h-4 w-4" /> স্ক্যান করুন</Button>
      </div>
    </div>
  );
};

export default Dashboard;
