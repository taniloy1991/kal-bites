import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";

const FREE_DAILY_SCANS = 3;

export function usePremium() {
  const { user } = useAuth();
  const [isPremium, setIsPremium] = useState(false);
  const [todayScans, setTodayScans] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const load = async () => {
      const [profile, scansResult] = await Promise.all([
        getProfile(user.id),
        supabase
          .from("meal_logs")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("log_date", new Date().toISOString().split("T")[0])
          .not("photo_url", "is", null),
      ]);

      setIsPremium(profile?.subscription_status === "premium");
      setTodayScans(scansResult.count ?? 0);
      setLoading(false);
    };

    load();
  }, [user]);

  const canScan = isPremium || todayScans < FREE_DAILY_SCANS;
  const scansRemaining = isPremium ? Infinity : Math.max(0, FREE_DAILY_SCANS - todayScans);

  return { isPremium, canScan, scansRemaining, todayScans, loading, FREE_DAILY_SCANS };
}
