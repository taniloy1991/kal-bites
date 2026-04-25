import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Utensils, ChefHat, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { addMealLog } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { type MealType, mealTypeLabels } from "@/lib/meal-store";

const CustomFoodsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [form, setForm] = useState({
    name: "",
    serving: "১ পরিবেশন",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    is_recipe: false,
    ingredients: "",
  });

  const { data: foods = [] } = useQuery({
    queryKey: ["custom-foods", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from("custom_foods").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const handleSave = async () => {
    if (!user) return;
    if (!form.name.trim() || !form.calories) {
      toast.error("নাম ও ক্যালোরি দিন");
      return;
    }
    const { error } = await supabase.from("custom_foods").insert({
      user_id: user.id,
      name: form.name.trim(),
      serving: form.serving || "১ পরিবেশন",
      calories: parseInt(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
      is_recipe: form.is_recipe,
      ingredients: form.is_recipe ? form.ingredients : null,
    });
    if (error) {
      toast.error("সেভ করতে সমস্যা হয়েছে");
      return;
    }
    toast.success("যোগ করা হয়েছে!");
    setOpen(false);
    setForm({ name: "", serving: "১ পরিবেশন", calories: "", protein: "", carbs: "", fat: "", is_recipe: false, ingredients: "" });
    qc.invalidateQueries({ queryKey: ["custom-foods"] });
  };

  const handleDelete = async (id: string) => {
    await supabase.from("custom_foods").delete().eq("id", id);
    toast.success("মুছে ফেলা হয়েছে");
    qc.invalidateQueries({ queryKey: ["custom-foods"] });
  };

  const handleLog = async (food: typeof foods[number]) => {
    if (!user) return;
    try {
      await addMealLog({
        user_id: user.id,
        name: food.name,
        calories: food.calories,
        protein: Number(food.protein),
        carbs: Number(food.carbs),
        fat: Number(food.fat),
        meal_type: mealType,
        log_date: new Date().toISOString().split("T")[0],
      });
      toast.success(`${food.name} যোগ করা হয়েছে!`);
    } catch {
      toast.error("যোগ করতে সমস্যা");
    }
  };

  return (
    <div className="space-y-4 px-4 pt-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">আমার খাবার ও রেসিপি</h1>
        <Button size="icon" variant="ghost" onClick={() => navigate(-1)}><X className="h-5 w-5" /></Button>
      </div>
      <p className="text-sm text-muted-foreground">নিজস্ব খাবার বা রেসিপি যোগ করুন, পরে এক ক্লিকে লগ করুন।</p>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(Object.entries(mealTypeLabels) as [MealType, string][]).map(([key, label]) => (
          <Button key={key} size="sm" variant={mealType === key ? "default" : "outline"} className="text-xs shrink-0" onClick={() => setMealType(key)}>{label}</Button>
        ))}
      </div>

      <Button className="w-full gap-2" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> নতুন খাবার/রেসিপি যোগ করুন
      </Button>

      {foods.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">এখনো কোনো কাস্টম খাবার যোগ করা হয়নি।</p>
      ) : (
        <div className="space-y-2">
          {foods.map((f) => (
            <Card key={f.id}>
              <CardContent className="flex items-center justify-between p-3 gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {f.is_recipe ? <ChefHat className="h-3.5 w-3.5 text-primary shrink-0" /> : <Utensils className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                    <p className="font-medium text-sm truncate">{f.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{f.serving} • {f.calories} ক্যাল • প্রোটিন {f.protein}g</p>
                </div>
                <Button size="sm" variant="ghost" className="shrink-0 text-primary" onClick={() => handleLog(f)}>+ লগ</Button>
                <Button size="icon" variant="ghost" className="shrink-0 h-8 w-8 text-destructive" onClick={() => handleDelete(f.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>নতুন খাবার যোগ করুন</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-muted p-3">
              <Label className="text-sm">এটি একটি রেসিপি?</Label>
              <Switch checked={form.is_recipe} onCheckedChange={(v) => setForm({ ...form, is_recipe: v })} />
            </div>
            <div>
              <Label className="text-xs">নাম *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="যেমন: মায়ের রান্না বিরিয়ানি" />
            </div>
            <div>
              <Label className="text-xs">পরিবেশন</Label>
              <Input value={form.serving} onChange={(e) => setForm({ ...form, serving: e.target.value })} placeholder="১ প্লেট, ১ কাপ..." />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">ক্যালোরি *</Label>
                <Input type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">প্রোটিন (g)</Label>
                <Input type="number" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">কার্বস (g)</Label>
                <Input type="number" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">ফ্যাট (g)</Label>
                <Input type="number" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
              </div>
            </div>
            {form.is_recipe && (
              <div>
                <Label className="text-xs">উপকরণ</Label>
                <Textarea value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} rows={3} placeholder="চাল ২ কাপ, মুরগি ৫০০g..." />
              </div>
            )}
            <Button className="w-full" onClick={handleSave}>সেভ করুন</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomFoodsPage;
