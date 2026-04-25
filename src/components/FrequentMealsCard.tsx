import { useEffect, useState } from "react";
import { Star, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getFrequentMeals, addMealLog, type MealLog } from "@/lib/api";
import { toast } from "sonner";

interface Props { onAdded?: () => void }

const FrequentMealsCard = ({ onAdded }: Props) => {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Array<MealLog & { freq: number }>>([]);

  useEffect(() => {
    if (!user) return;
    getFrequentMeals(user.id).then(setMeals);
  }, [user]);

  const handleAdd = async (m: MealLog) => {
    if (!user) return;
    try {
      await addMealLog({
        user_id: user.id,
        name: m.name,
        calories: m.calories,
        protein: Number(m.protein),
        carbs: Number(m.carbs),
        fat: Number(m.fat),
        meal_type: m.meal_type,
        log_date: new Date().toISOString().split("T")[0],
      });
      toast.success(`${m.name} যোগ হয়েছে!`);
      onAdded?.();
    } catch {
      toast.error("যোগ করতে সমস্যা");
    }
  };

  if (meals.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Star className="h-4 w-4 text-amber-500" /> প্রিয় খাবার (ঘন ঘন)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {meals.slice(0, 5).map((m) => (
          <div key={m.id} className="flex items-center justify-between border-b border-border last:border-0 py-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{m.name}</p>
              <p className="text-xs text-muted-foreground">{m.calories} ক্যাল • {m.freq} বার লগ করেছেন</p>
            </div>
            <Button size="sm" variant="outline" className="gap-1 text-xs shrink-0" onClick={() => handleAdd(m)}>
              <Plus className="h-3 w-3" /> যোগ
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default FrequentMealsCard;
