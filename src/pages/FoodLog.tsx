import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTodayMeals, deleteMeal, mealTypeLabels, getTodaySummary, type MealType, type MealEntry } from "@/lib/meal-store";
import { toast } from "sonner";

const FoodLog = () => {
  const [, setRefresh] = useState(0);
  const summary = getTodaySummary();

  const grouped = summary.meals.reduce<Record<MealType, MealEntry[]>>((acc, m) => {
    (acc[m.mealType] ??= []).push(m);
    return acc;
  }, {} as any);

  const handleDelete = (id: string) => {
    deleteMeal(id);
    setRefresh((r) => r + 1);
    toast("খাবার মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">খাদ্য তালিকা</h1>

      {/* Summary */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex justify-around py-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary">{summary.calories}</p>
            <p className="text-xs text-muted-foreground">ক্যালোরি</p>
          </div>
          <div>
            <p className="text-lg font-bold">{summary.protein}g</p>
            <p className="text-xs text-muted-foreground">প্রোটিন</p>
          </div>
          <div>
            <p className="text-lg font-bold">{summary.carbs}g</p>
            <p className="text-xs text-muted-foreground">কার্বস</p>
          </div>
          <div>
            <p className="text-lg font-bold">{summary.fat}g</p>
            <p className="text-xs text-muted-foreground">ফ্যাট</p>
          </div>
        </CardContent>
      </Card>

      {summary.meals.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">আজ এখনো কোনো খাবার যোগ হয়নি</p>
      ) : (
        (Object.entries(grouped) as [MealType, MealEntry[]][]).map(([type, meals]) => (
          <Card key={type}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{mealTypeLabels[type]}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {meals.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {m.calories} ক্যাল • P:{m.protein}g C:{m.carbs}g F:{m.fat}g
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(m.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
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
