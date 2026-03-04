import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { foodDatabase, searchFood, getFoodCategories, type FoodItem } from "@/lib/food-database";
import { addMeal, type MealType, mealTypeLabels } from "@/lib/meal-store";
import { toast } from "sonner";

const FoodSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [mealType, setMealType] = useState<MealType>("lunch");

  const results = query.length > 0 ? searchFood(query) : foodDatabase.slice(0, 20);
  const categories = getFoodCategories();

  const handleAdd = (food: FoodItem) => {
    addMeal({
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      mealType,
      date: new Date().toISOString().split("T")[0],
    });
    toast.success(`${food.name} যোগ করা হয়েছে!`);
  };

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">খাবার খুঁজুন</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ভাত, ডাল, মাছ..."
          className="pl-10"
        />
      </div>

      {/* Meal type selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(Object.entries(mealTypeLabels) as [MealType, string][]).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={mealType === key ? "default" : "outline"}
            className="text-xs shrink-0"
            onClick={() => setMealType(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Results */}
      <div className="space-y-2 pb-4">
        {results.map((food) => (
          <Card key={food.id} className="cursor-pointer hover:border-primary/30 transition-colors">
            <CardContent className="flex items-center justify-between p-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{food.name}</p>
                <p className="text-xs text-muted-foreground">{food.serving} • {food.calories} ক্যাল</p>
              </div>
              <Button size="sm" variant="ghost" className="shrink-0 text-primary" onClick={() => handleAdd(food)}>
                + যোগ
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default FoodSearch;
