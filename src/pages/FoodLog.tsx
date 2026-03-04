import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getTodaySummary, deleteMealLog, type MealLog } from "@/lib/api";
import { mealTypeLabels, type MealType } from "@/lib/meal-store";
import { toast } from "sonner";

const FoodLog = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, meals: [] as MealLog[] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    const s = await getTodaySummary(user.id);
    setSummary(s);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const handleDelete = async (id: string) => {
    try {
      await deleteMealLog(id);
      toast("খাবার মুছে ফেলা হয়েছে");
      load();
    } catch {
      toast.error("মুছতে সমস্যা হয়েছে");
    }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  const grouped = summary.meals.reduce<Record<string, MealLog[]>>((acc, m) => {
    (acc[m.meal_type] ??= []).push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">খাদ্য তালিকা</h1>
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex justify-around py-4 text-center">
          <div><p className="text-2xl font-bold text-primary">{summary.calories}</p><p className="text-xs text-muted-foreground">ক্যালোরি</p></div>
          <div><p className="text-lg font-bold">{Math.round(summary.protein)}g</p><p className="text-xs text-muted-foreground">প্রোটিন</p></div>
          <div><p className="text-lg font-bold">{Math.round(summary.carbs)}g</p><p className="text-xs text-muted-foreground">কার্বস</p></div>
          <div><p className="text-lg font-bold">{Math.round(summary.fat)}g</p><p className="text-xs text-muted-foreground">ফ্যাট</p></div>
        </CardContent>
      </Card>
      {summary.meals.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">আজ এখনো কোনো খাবার যোগ হয়নি</p>
      ) : (
        (Object.entries(grouped) as [string, MealLog[]][]).map(([type, meals]) => (
          <Card key={type}>
            <CardHeader className="pb-2"><CardTitle className="text-base">{mealTypeLabels[type as MealType] || type}</CardTitle></CardHeader>
            <CardContent className="space-y-1">
              {meals.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.calories} ক্যাল • P:{Math.round(Number(m.protein))}g C:{Math.round(Number(m.carbs))}g F:{Math.round(Number(m.fat))}g</p>
                  </div>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};

export default FoodLog;
