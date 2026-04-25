import { useEffect, useState } from "react";
import { Flame, TrendingDown, TrendingUp, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, getTodaySummary, getTodayCaloriesBurned } from "@/lib/api";
import { buildDeficitInsight, type DeficitInsight } from "@/lib/nutrition-calc";

const CalorieDeficitCard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [insight, setInsight] = useState<DeficitInsight | null>(null);
  const [goal, setGoal] = useState<string>("maintain");

  useEffect(() => {
    if (!user) return;
    Promise.all([getProfile(user.id), getTodaySummary(user.id), getTodayCaloriesBurned(user.id)]).then(
      ([p, s, burned]) => {
        if (!p) return;
        setGoal(p.goal);
        setInsight(
          buildDeficitInsight(
            {
              weight_kg: Number(p.weight_kg),
              height_cm: Number(p.height_cm),
              age: p.age,
              gender: p.gender,
              activity_level: p.activity_level,
              goal: p.goal,
            },
            s.calories,
            burned,
            p.daily_calorie_target,
          ),
        );
      },
    );
  }, [user]);

  if (!insight) return null;

  const isDeficit = insight.deficitToday > 0;
  const goalLabel = goal === "lose" ? "ওজন কমানো" : goal === "gain" ? "পেশী বাড়ানো" : "মেইনটেন";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-500" /> ক্যালোরি ব্যালান্স
          </span>
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => navigate("/exercise")}>
            <Activity className="h-3 w-3" /> ব্যায়াম
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-muted p-2">
            <p className="text-muted-foreground">গৃহীত</p>
            <p className="text-base font-bold">{insight.consumedToday}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-muted-foreground">বার্ন</p>
            <p className="text-base font-bold text-orange-500">−{insight.burnedToday}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-muted-foreground">TDEE</p>
            <p className="text-base font-bold">{insight.tdee}</p>
          </div>
        </div>

        <div className={`flex items-center justify-between rounded-lg p-3 ${isDeficit ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
          <div className="flex items-center gap-2">
            {isDeficit ? (
              <TrendingDown className="h-5 w-5 text-emerald-500" />
            ) : (
              <TrendingUp className="h-5 w-5 text-amber-500" />
            )}
            <div>
              <p className="text-xs text-muted-foreground">আজকের {isDeficit ? "ডেফিসিট" : "সারপ্লাস"}</p>
              <p className="text-lg font-bold">{Math.abs(insight.deficitToday)} ক্যাল</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground">সাপ্তাহিক প্রজেকশন</p>
            <p className={`text-sm font-bold ${insight.estimatedWeeklyKgChange < 0 ? "text-emerald-500" : "text-amber-500"}`}>
              {insight.estimatedWeeklyKgChange > 0 ? "+" : ""}
              {insight.estimatedWeeklyKgChange.toFixed(2)} kg
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          🎯 লক্ষ্য: <strong>{goalLabel}</strong> — {insight.recommendation}
        </p>
      </CardContent>
    </Card>
  );
};

export default CalorieDeficitCard;
