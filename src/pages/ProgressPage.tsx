import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { getWeeklyMealData, getProfile, type Profile } from "@/lib/api";

const ProgressPage = () => {
  const { user } = useAuth();
  const [weekly, setWeekly] = useState<{ date: string; calories: number }[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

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

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">অগ্রগতি</h1>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">সাপ্তাহিক ক্যালোরি</CardTitle></CardHeader>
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
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-primary">{avgCalories}</p><p className="text-xs text-muted-foreground">দৈনিক গড় ক্যালোরি</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-primary">{target}</p><p className="text-xs text-muted-foreground">দৈনিক লক্ষ্য</p></CardContent></Card>
      </div>
      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">{avgCalories <= target ? "👍 আপনি আপনার লক্ষ্যের মধ্যে আছেন!" : "⚠️ গড় ক্যালোরি লক্ষ্যের চেয়ে বেশি"}</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgressPage;
