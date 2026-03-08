import { useState, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Share2, Download, ImageIcon, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "sonner";
import type { MealLog } from "@/lib/api";
import { mealTypeLabels, type MealType } from "@/lib/meal-store";

const FoodGallery = () => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<MealLog | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { data: meals = [], isLoading } = useQuery({
    queryKey: ["food-gallery", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .not("photo_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(50);
      return (data || []) as MealLog[];
    },
    enabled: !!user,
  });

  const generateShareImage = useCallback(async (meal: MealLog): Promise<Blob | null> => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, "#1a472a");
    grad.addColorStop(1, "#2d6a4f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // Load food image
    if (meal.photo_url) {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = reject;
          img.src = meal.photo_url!;
        });
        // Draw image centered and cropped
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(60, 60, 960, 660, 24);
        ctx.clip();
        ctx.drawImage(img, sx, sy, size, size * 0.69, 60, 60, 960, 660);
        ctx.restore();
      } catch {
        // Draw placeholder
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.beginPath();
        ctx.roundRect(60, 60, 960, 660, 24);
        ctx.fill();
      }
    }

    // Bottom card area
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.roundRect(60, 750, 960, 270, 24);
    ctx.fill();

    // Food name
    ctx.fillStyle = "#1a1a1a";
    ctx.font = "bold 42px 'Noto Sans Bengali', sans-serif";
    ctx.fillText(meal.name, 100, 820, 880);

    // Meal type & date
    ctx.fillStyle = "#666";
    ctx.font = "28px 'Noto Sans Bengali', sans-serif";
    const mealLabel = mealTypeLabels[meal.meal_type as MealType] || meal.meal_type;
    ctx.fillText(`${mealLabel} • ${meal.log_date}`, 100, 865);

    // Nutrition boxes
    const nutrients = [
      { label: "ক্যালোরি", value: `${meal.calories}`, color: "#2d6a4f" },
      { label: "প্রোটিন", value: `${meal.protein}g`, color: "#3b82f6" },
      { label: "কার্বস", value: `${meal.carbs}g`, color: "#f59e0b" },
      { label: "ফ্যাট", value: `${meal.fat}g`, color: "#f43f5e" },
    ];

    nutrients.forEach((n, i) => {
      const x = 100 + i * 225;
      ctx.fillStyle = n.color + "15";
      ctx.beginPath();
      ctx.roundRect(x, 890, 200, 100, 12);
      ctx.fill();

      ctx.fillStyle = n.color;
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(n.value, x + 16, 935);

      ctx.fillStyle = "#888";
      ctx.font = "22px 'Noto Sans Bengali', sans-serif";
      ctx.fillText(n.label, x + 16, 970);
    });

    // Branding
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("KalBites 🥗", 60, 1060);

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }, []);

  const handleShare = async (meal: MealLog) => {
    const blob = await generateShareImage(meal);
    if (!blob) {
      toast.error("শেয়ার কার্ড তৈরি হয়নি");
      return;
    }

    const file = new File([blob], `kalbites-${meal.name}.png`, { type: "image/png" });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: `${meal.name} — KalBites`,
          text: `${meal.name} 🍽️ ${meal.calories} ক্যাল | প্রোটিন ${meal.protein}g | কার্বস ${meal.carbs}g | ফ্যাট ${meal.fat}g\n\nTracked with KalBites 🥗`,
          files: [file],
        });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }

    // Fallback: download
    handleDownload(meal);
  };

  const handleDownload = async (meal: MealLog) => {
    const blob = await generateShareImage(meal);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kalbites-${meal.name}.png`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("ছবি ডাউনলোড হয়েছে!");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">ফটো গ্যালারি 📸</h1>
        <p className="text-sm text-muted-foreground">তোমার খাবারের ছবি ও শেয়ার কার্ড</p>
      </div>

      {meals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ImageIcon className="h-16 w-16 text-muted-foreground/30" />
          <p className="mt-4 text-muted-foreground">এখনো কোনো ফটো নেই</p>
          <p className="text-sm text-muted-foreground">ক্যামেরা দিয়ে খাবার স্ক্যান করলে ছবি এখানে দেখা যাবে</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {meals.map((meal) => (
            <Card
              key={meal.id}
              className="overflow-hidden cursor-pointer transition-transform active:scale-[0.98]"
              onClick={() => setSelected(meal)}
            >
              <div className="aspect-square relative">
                {meal.photo_url ? (
                  <img
                    src={meal.photo_url}
                    alt={meal.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted">
                    <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-xs font-medium text-white truncate">{meal.name}</p>
                  <p className="text-[10px] text-white/70">{meal.calories} ক্যাল</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-sm p-0 overflow-hidden">
          {selected && (
            <div>
              {selected.photo_url && (
                <img
                  src={selected.photo_url}
                  alt={selected.name}
                  className="w-full aspect-[4/3] object-cover"
                />
              )}
              <div className="p-4 space-y-3" ref={cardRef}>
                <div>
                  <h2 className="text-lg font-bold">{selected.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {mealTypeLabels[selected.meal_type as MealType] || selected.meal_type} • {selected.log_date}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: "ক্যালোরি", value: selected.calories, unit: "", color: "text-primary" },
                    { label: "প্রোটিন", value: selected.protein, unit: "g", color: "text-blue-500" },
                    { label: "কার্বস", value: selected.carbs, unit: "g", color: "text-amber-500" },
                    { label: "ফ্যাট", value: selected.fat, unit: "g", color: "text-rose-400" },
                  ].map((n) => (
                    <div key={n.label} className="rounded-lg bg-muted p-2">
                      <p className={`text-lg font-bold ${n.color}`}>
                        {n.value}{n.unit}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{n.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 gap-2" onClick={() => handleShare(selected)}>
                    <Share2 className="h-4 w-4" /> শেয়ার করুন
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => handleDownload(selected)}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FoodGallery;
