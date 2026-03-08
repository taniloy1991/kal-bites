import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, type Profile } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Utensils, RefreshCw, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { useEffect } from "react";
import PremiumGate from "@/components/PremiumGate";

const BUDGET_OPTIONS = [
  { value: "low", label: "কম বাজেট (৫০-১০০ টাকা/দিন)" },
  { value: "medium", label: "মাঝারি বাজেট (১০০-২০০ টাকা/দিন)" },
  { value: "high", label: "ভালো বাজেট (২০০+ টাকা/দিন)" },
];

const MealPlanner = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [budget, setBudget] = useState("medium");
  const [plan, setPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) getProfile(user.id).then(setProfile);
  }, [user]);

  const generatePlan = async () => {
    if (!user || !profile) return;
    setLoading(true);
    setPlan(null);

    try {
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/meal-planner`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            profile: {
              name: profile.name,
              age: profile.age,
              gender: profile.gender,
              weight_kg: profile.weight_kg,
              height_cm: profile.height_cm,
              daily_calorie_target: profile.daily_calorie_target,
              goal: profile.goal,
              activity_level: profile.activity_level,
            },
            budget,
          }),
        }
      );

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        toast.error(err.error || "মিল প্ল্যান তৈরিতে সমস্যা");
        setLoading(false);
        return;
      }

      // Stream response
      if (!resp.body) throw new Error("No stream");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      let textBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullText += content;
              setPlan(fullText);
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch {
      toast.error("মিল প্ল্যান তৈরিতে সমস্যা");
    }
    setLoading(false);
  };

  return (
    <PremiumGate feature="মিল প্ল্যানার">
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Utensils className="h-6 w-6 text-primary" /> মিল প্ল্যানার
        </h1>
        <p className="text-sm text-muted-foreground">
          AI সাপ্তাহিক খাবারের প্ল্যান — তোমার টার্গেট ও বাজেট অনুযায়ী
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">বাজেট নির্বাচন</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={budget} onValueChange={setBudget}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BUDGET_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {profile && (
            <div className="rounded-lg bg-muted p-3 text-sm space-y-1">
              <p>ক্যালোরি টার্গেট: <strong className="text-primary">{profile.daily_calorie_target} ক্যাল</strong></p>
              <p>লক্ষ্য: <strong>{profile.goal === "lose" ? "ওজন কমানো" : profile.goal === "gain" ? "ওজন বাড়ানো" : "ওজন ধরে রাখা"}</strong></p>
            </div>
          )}

          <Button className="w-full gap-2" onClick={generatePlan} disabled={loading || !profile}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {loading ? "তৈরি হচ্ছে..." : "মিল প্ল্যান তৈরি করো"}
          </Button>
        </CardContent>
      </Card>

      {plan && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">📋 তোমার সাপ্তাহিক মিল প্ল্যান</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-primary prose-h2:text-base prose-h3:text-sm">
              <ReactMarkdown>{plan}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
    </PremiumGate>
  );
};

export default MealPlanner;
