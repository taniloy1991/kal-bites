import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Info } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, getTodaySummary } from "@/lib/api";
import { macroTargetsForGoal } from "@/lib/nutrition-calc";

const MacroInsightCard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<{
    protein: number; carbs: number; fat: number;
    targets: { protein: number; carbs: number; fat: number; proteinPerKg: number };
    goal: string; weight: number;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getProfile(user.id), getTodaySummary(user.id)]).then(([p, s]) => {
      if (!p) return;
      const targets = macroTargetsForGoal(p.daily_calorie_target, p.goal, Number(p.weight_kg));
      setData({
        protein: Math.round(s.protein),
        carbs: Math.round(s.carbs),
        fat: Math.round(s.fat),
        targets,
        goal: p.goal,
        weight: Number(p.weight_kg),
      });
    });
  }, [user]);

  if (!data) return null;

  const proteinPct = Math.min(100, (data.protein / data.targets.protein) * 100);
  const proteinDeficit = Math.max(0, data.targets.protein - data.protein);

  let insight = "";
  if (data.goal === "gain") {
    if (proteinDeficit > 30) insight = `পেশী বৃদ্ধির জন্য আরও ${proteinDeficit}g প্রোটিন দরকার। ডিম, মুরগি, ডাল যোগ করুন।`;
    else if (proteinPct >= 100) insight = "চমৎকার! পেশী বৃদ্ধির জন্য পর্যাপ্ত প্রোটিন। 💪";
    else insight = `${proteinDeficit}g প্রোটিন বাকি — পেশী বৃদ্ধির জন্য পূরণ করুন।`;
  } else if (data.goal === "lose") {
    if (proteinDeficit > 20) insight = `ওজন কমানোর সময় পেশী রক্ষায় ${proteinDeficit}g প্রোটিন প্রয়োজন।`;
    else insight = "প্রোটিন লক্ষ্য পূরণ — পেশী রক্ষায় সাহায্য করবে।";
  } else {
    insight = proteinPct >= 100 ? "ভালো প্রোটিন ব্যালান্স।" : `${proteinDeficit}g প্রোটিন বাকি।`;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Dumbbell className="h-4 w-4 text-blue-500" /> প্রোটিন ও ম্যাক্রো ইনসাইট
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">প্রোটিন</span>
            <span className="text-sm">
              <strong className="text-blue-500">{data.protein}g</strong>
              <span className="text-muted-foreground"> / {data.targets.protein}g</span>
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${proteinPct}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            লক্ষ্য: {data.targets.proteinPerKg}g/kg ({data.goal === "gain" ? "পেশী বৃদ্ধি" : data.goal === "lose" ? "ওজন কমানো" : "মেইনটেন"})
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-muted p-2">
            <p className="text-muted-foreground">কার্বস</p>
            <p className="font-bold">{data.carbs}g <span className="text-muted-foreground font-normal">/ {data.targets.carbs}g</span></p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-muted-foreground">ফ্যাট</p>
            <p className="font-bold">{data.fat}g <span className="text-muted-foreground font-normal">/ {data.targets.fat}g</span></p>
          </div>
        </div>

        <div className="flex gap-2 rounded-lg bg-primary/5 p-3">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs">{insight}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default MacroInsightCard;
