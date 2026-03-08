import { useEffect, useState } from "react";
import { Flame, Star, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { getUserStreak, getLevel, type UserStreak } from "@/lib/gamification";
import { useNavigate } from "react-router-dom";

const StreakWidget = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [streak, setStreak] = useState<UserStreak | null>(null);

  useEffect(() => {
    if (!user) return;
    getUserStreak(user.id).then(setStreak);
  }, [user]);

  if (!streak) return null;

  const { level, currentXp, nextLevelXp } = getLevel(streak.xp);
  const xpPercent = Math.round((currentXp / nextLevelXp) * 100);

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/achievements")}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="flex flex-col items-center">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
            <Flame className="h-6 w-6 text-orange-500" />
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {streak.current_streak}
            </span>
          </div>
          <span className="mt-1 text-[10px] text-muted-foreground">স্ট্রিক</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-bold">লেভেল {level}</span>
            <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              <Zap className="h-3 w-3 text-primary" /> {streak.xp} XP
            </span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            {currentXp}/{nextLevelXp} XP — পরবর্তী লেভেল
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default StreakWidget;
