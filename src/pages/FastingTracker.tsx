import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Timer, Play, Square, History, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const FASTING_PLANS = [
  { id: "16:8", label: "16:8", fastHours: 16, eatHours: 8, desc: "১৬ ঘণ্টা ফাস্টিং, ৮ ঘণ্টা খাওয়া" },
  { id: "18:6", label: "18:6", fastHours: 18, eatHours: 6, desc: "১৮ ঘণ্টা ফাস্টিং, ৬ ঘণ্টা খাওয়া" },
  { id: "20:4", label: "20:4", fastHours: 20, eatHours: 4, desc: "২০ ঘণ্টা ফাস্টিং, ৪ ঘণ্টা খাওয়া" },
  { id: "14:10", label: "14:10", fastHours: 14, eatHours: 10, desc: "১৪ ঘণ্টা ফাস্টিং, ১০ ঘণ্টা খাওয়া (শিক্ষানবিশ)" },
];

interface ActiveFast {
  id: string;
  plan: string;
  started_at: string;
  target_hours: number;
}

const FastingTracker = () => {
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState("16:8");
  const [activeFast, setActiveFast] = useState<ActiveFast | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user) return;
    // Check for active fast
    const { data: active } = await supabase
      .from("fasting_logs" as any)
      .select("*")
      .eq("user_id", user.id)
      .is("ended_at", null)
      .order("started_at", { ascending: false })
      .limit(1);

    if (active && active.length > 0) {
      setActiveFast(active[0] as any);
    } else {
      setActiveFast(null);
    }

    // Get history
    const { data: hist } = await supabase
      .from("fasting_logs" as any)
      .select("*")
      .eq("user_id", user.id)
      .not("ended_at", "is", null)
      .order("created_at", { ascending: false })
      .limit(10);
    setHistory(hist || []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Timer tick
  useEffect(() => {
    if (!activeFast) return;
    const update = () => {
      const start = new Date(activeFast.started_at).getTime();
      setElapsed(Math.floor((Date.now() - start) / 1000));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [activeFast]);

  const startFast = async () => {
    if (!user) return;
    const plan = FASTING_PLANS.find((p) => p.id === selectedPlan)!;
    const { error } = await supabase
      .from("fasting_logs" as any)
      .insert({
        user_id: user.id,
        plan: selectedPlan,
        target_hours: plan.fastHours,
        started_at: new Date().toISOString(),
      } as any);
    if (error) {
      toast.error("ফাস্টিং শুরু করতে সমস্যা");
      return;
    }
    toast.success("ফাস্টিং শুরু হয়েছে! 🕐");
    loadData();
  };

  const endFast = async () => {
    if (!user || !activeFast) return;
    const targetSec = activeFast.target_hours * 3600;
    const completed = elapsed >= targetSec;

    await supabase
      .from("fasting_logs" as any)
      .update({
        ended_at: new Date().toISOString(),
        completed,
      } as any)
      .eq("id", activeFast.id);

    toast.success(completed ? "অভিনন্দন! ফাস্টিং সফল! 🎉" : "ফাস্টিং শেষ হয়েছে");
    setActiveFast(null);
    loadData();
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatDuration = (startStr: string, endStr: string) => {
    const dur = (new Date(endStr).getTime() - new Date(startStr).getTime()) / 1000;
    const h = Math.floor(dur / 3600);
    const m = Math.floor((dur % 3600) / 60);
    return `${h}ঘ ${m}মি`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const targetSec = activeFast ? activeFast.target_hours * 3600 : 0;
  const progress = activeFast ? Math.min(100, (elapsed / targetSec) * 100) : 0;
  const remaining = activeFast ? Math.max(0, targetSec - elapsed) : 0;

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Timer className="h-6 w-6 text-primary" /> ফাস্টিং ট্র্যাকার
        </h1>
        <p className="text-sm text-muted-foreground">ইন্টারমিটেন্ট ফাস্টিং টাইমার</p>
      </div>

      {activeFast ? (
        /* Active Fast */
        <Card>
          <CardContent className="py-6">
            <div className="flex flex-col items-center">
              {/* Circular progress */}
              <div className="relative flex h-48 w-48 items-center justify-center">
                <svg className="absolute inset-0" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                  <circle
                    cx="50" cy="50" r="42" fill="none"
                    stroke={progress >= 100 ? "hsl(var(--success, 152 60% 38%))" : "hsl(var(--primary))"}
                    strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={`${progress * 2.64} 264`}
                    transform="rotate(-90 50 50)"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="text-center">
                  <p className="text-3xl font-bold font-mono">{formatTime(elapsed)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {progress >= 100 ? "🎉 লক্ষ্য অর্জিত!" : `বাকি ${formatTime(remaining)}`}
                  </p>
                </div>
              </div>

              <div className="mt-4 text-center">
                <p className="text-sm font-medium">{activeFast.plan} প্ল্যান</p>
                <p className="text-xs text-muted-foreground">
                  শুরু: {new Date(activeFast.started_at).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>

              <Button
                variant={progress >= 100 ? "default" : "destructive"}
                className="mt-4 gap-2"
                onClick={endFast}
              >
                <Square className="h-4 w-4" /> ফাস্টিং শেষ করো
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Start New Fast */
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">নতুন ফাস্টিং শুরু করো</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">প্ল্যান বেছে নাও</label>
              <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FASTING_PLANS.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.label} — {plan.desc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {FASTING_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selectedPlan === plan.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <p className="text-lg font-bold">{plan.label}</p>
                  <p className="text-[10px] text-muted-foreground">{plan.desc}</p>
                </button>
              ))}
            </div>

            <Button className="w-full gap-2" size="lg" onClick={startFast}>
              <Play className="h-4 w-4" /> ফাস্টিং শুরু করো
            </Button>
          </CardContent>
        </Card>
      )}

      {/* History */}
      {history.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4" /> ফাস্টিং ইতিহাস
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {history.map((log: any) => (
              <div key={log.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="flex items-center gap-2">
                  {log.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <Square className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{log.plan}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(log.started_at).toLocaleDateString("bn-BD")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatDuration(log.started_at, log.ended_at)}</p>
                  <p className="text-[10px] text-muted-foreground">/ {log.target_hours}ঘ</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FastingTracker;
