import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Check, Minus, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { addMealLog } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { type MealType, mealTypeLabels } from "@/lib/meal-store";
import { toast } from "sonner";

interface FoodAnalysis {
  name: string;
  name_en: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  items?: { name: string; calories: number }[];
}

const ResultPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [servings, setServings] = useState(1);
  const [mealType, setMealType] = useState<MealType>("lunch");

  const analysis = location.state?.analysis as FoodAnalysis | undefined;

  // Fallback if navigated directly
  const result = analysis || {
    name: "অজানা খাবার",
    name_en: "Unknown food",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    items: [],
  };

  const scaled = {
    calories: Math.round(result.calories * servings),
    protein: Math.round(result.protein * servings),
    carbs: Math.round(result.carbs * servings),
    fat: Math.round(result.fat * servings),
  };

  const [saving, setSaving] = useState(false);

  const uploadPhoto = async (): Promise<string | null> => {
    const photoFile = location.state?.photoFile as File | undefined;
    if (!photoFile || !user) return null;
    const ext = photoFile.name.split(".").pop() || "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("food-photos").upload(path, photoFile, { upsert: false });
    if (error) {
      console.error("Photo upload error:", error);
      return null;
    }
    const { data: urlData } = supabase.storage.from("food-photos").getPublicUrl(path);
    return urlData.publicUrl;
  };

  const handleAdd = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const photoUrl = await uploadPhoto();
      await addMealLog({
        user_id: user.id,
        name: result.name,
        calories: scaled.calories,
        protein: scaled.protein,
        carbs: scaled.carbs,
        fat: scaled.fat,
        meal_type: mealType,
        log_date: new Date().toISOString().split("T")[0],
        photo_url: photoUrl,
      });
      toast.success("খাবার যোগ করা হয়েছে!");
      navigate("/dashboard");
    } catch {
      toast.error("যোগ করতে সমস্যা হয়েছে");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">বিশ্লেষণ ফলাফল</h1>

      {location.state?.photoUrl && (
        <img src={location.state.photoUrl} alt="Food" className="w-full rounded-xl aspect-video object-cover" />
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">{result.name}</CardTitle>
          {result.name_en && (
            <p className="text-sm text-muted-foreground">{result.name_en}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Nutrition */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: "ক্যালোরি", value: scaled.calories, unit: "" },
              { label: "প্রোটিন", value: scaled.protein, unit: "g" },
              { label: "কার্বস", value: scaled.carbs, unit: "g" },
              { label: "ফ্যাট", value: scaled.fat, unit: "g" },
            ].map((n) => (
              <div key={n.label} className="rounded-lg bg-muted p-2">
                <p className="text-lg font-bold text-primary">{n.value}{n.unit}</p>
                <p className="text-[10px] text-muted-foreground">{n.label}</p>
              </div>
            ))}
          </div>

          {/* Individual items */}
          {result.items && result.items.length > 1 && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs font-semibold text-muted-foreground mb-2">চিহ্নিত খাবার:</p>
              {result.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm py-0.5">
                  <span>{item.name}</span>
                  <span className="text-muted-foreground">{item.calories} ক্যাল</span>
                </div>
              ))}
            </div>
          )}

          {/* Servings */}
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <span className="text-sm font-medium">পরিমাণ</span>
            <div className="flex items-center gap-3">
              <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setServings(Math.max(0.5, servings - 0.5))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-bold">{servings}</span>
              <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setServings(servings + 0.5)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Meal Type */}
          <div>
            <p className="mb-2 text-sm font-medium">কোন বেলার খাবার?</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.entries(mealTypeLabels) as [MealType, string][]).map(([key, label]) => (
                <Button key={key} size="sm" variant={mealType === key ? "default" : "outline"} className="text-xs" onClick={() => setMealType(key)}>
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Button className="w-full gap-2" size="lg" onClick={handleAdd} disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        {saving ? "সেভ হচ্ছে..." : "খাবার যোগ করুন"}
      </Button>
    </div>
  );
};

export default ResultPage;
