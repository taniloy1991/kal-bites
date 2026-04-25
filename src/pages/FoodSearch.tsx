import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ScanLine, Sparkles, BookPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { searchFoodItems, addMealLog, type FoodItem } from "@/lib/api";
import { type MealType, mealTypeLabels } from "@/lib/meal-store";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

const FoodSearch = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [mealType, setMealType] = useState<MealType>("lunch");

  const { data: results = [] } = useQuery({
    queryKey: ["food-search", query, mealType],
    queryFn: () => searchFoodItems(query, mealType),
  });

  const handleAdd = async (food: FoodItem) => {
    if (!user) return;
    try {
      await addMealLog({
        user_id: user.id,
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        meal_type: mealType,
        log_date: new Date().toISOString().split("T")[0],
      });
      toast.success(`${food.name} যোগ করা হয়েছে!`);
    } catch {
      toast.error("যোগ করতে সমস্যা হয়েছে");
    }
  };

  return (
    <div className="space-y-4 px-4 pt-6 pb-24">
      <h1 className="text-2xl font-bold">খাবার খুঁজুন</h1>

      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" className="flex h-auto flex-col gap-1 py-3" onClick={() => navigate("/barcode")}>
          <ScanLine className="h-5 w-5 text-primary" />
          <span className="text-[11px]">বারকোড</span>
        </Button>
        <Button variant="outline" className="flex h-auto flex-col gap-1 py-3" onClick={() => navigate("/quick-add")}>
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-[11px]">দ্রুত AI</span>
        </Button>
        <Button variant="outline" className="flex h-auto flex-col gap-1 py-3" onClick={() => navigate("/custom-foods")}>
          <BookPlus className="h-5 w-5 text-primary" />
          <span className="text-[11px]">আমার রেসিপি</span>
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ভাত, ডাল, মাছ..." className="pl-10" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(Object.entries(mealTypeLabels) as [MealType, string][]).map(([key, label]) => (
          <Button key={key} size="sm" variant={mealType === key ? "default" : "outline"} className="text-xs shrink-0" onClick={() => setMealType(key)}>{label}</Button>
        ))}
      </div>
      <div className="space-y-2 pb-4">
        {results.map((food) => (
          <Card key={food.id} className="cursor-pointer hover:border-primary/30 transition-colors">
            <CardContent className="flex items-center justify-between p-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{food.name}</p>
                <p className="text-xs text-muted-foreground">{food.serving} • {food.calories} ক্যাল</p>
              </div>
              <Button size="sm" variant="ghost" className="shrink-0 text-primary" onClick={() => handleAdd(food)}>+ যোগ</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default FoodSearch;
