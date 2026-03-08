import { useEffect, useState } from "react";
import { Flame, Star, Zap, Trophy, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getUserStreak, getUserBadges, getLevel, BADGES, type UserStreak } from "@/lib/gamification";

const Achievements = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [streak, setStreak] = useState<UserStreak | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getUserStreak(user.id), getUserBadges(user.id)]).then(([s, b]) => {
      setStreak(s);
      setEarnedBadges(b);
      setLoading(false);
    });
  }, [user]);

  if (loading || !streak) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const { level, currentXp, nextLevelXp } = getLevel(streak.xp);
  const xpPercent = Math.round((currentXp / nextLevelXp) * 100);

  return (
    <div className="space-y-4 px-4 pt-6 pb-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">অর্জন ও স্ট্রিক</h1>
      </div>

      {/* Streak & Level Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardContent className="py-6">
          <div className="flex items-center justify-around text-center">
            <div>
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
                <Flame className="h-8 w-8 text-orange-500" />
              </div>
              <p className="mt-2 text-2xl font-bold">{streak.current_streak}</p>
              <p className="text-xs text-muted-foreground">বর্তমান স্ট্রিক</p>
            </div>
            <div>
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                <Star className="h-8 w-8 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-bold">{level}</p>
              <p className="text-xs text-muted-foreground">লেভেল</p>
            </div>
            <div>
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary/10">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-bold">{streak.xp}</p>
              <p className="text-xs text-muted-foreground">মোট XP</p>
            </div>
          </div>

          <div className="mt-6 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>লেভেল {level}</span>
              <span>লেভেল {level + 1}</span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              {currentXp}/{nextLevelXp} XP
            </p>
          </div>

          <div className="mt-4 flex justify-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>সর্বোচ্চ স্ট্রিক: <strong>{streak.longest_streak}</strong></span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trophy className="h-5 w-5 text-amber-500" /> ব্যাজ সংগ্রহ
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {earnedBadges.length}/{BADGES.length} অর্জিত
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {BADGES.map((badge) => {
              const earned = earnedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3 text-center transition-all ${
                    earned
                      ? "border-primary/30 bg-primary/5"
                      : "border-border bg-muted/30 opacity-50"
                  }`}
                >
                  <div className="text-3xl">{badge.icon}</div>
                  <p className="mt-1 text-sm font-semibold">{badge.name}</p>
                  <p className="text-[10px] text-muted-foreground">{badge.description}</p>
                  {earned ? (
                    <Badge variant="default" className="mt-2 text-[10px]">অর্জিত ✓</Badge>
                  ) : (
                    <Badge variant="outline" className="mt-2 text-[10px]">+{badge.xpReward} XP</Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* How XP Works */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">XP কিভাবে পাবেন?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>প্রতিদিন খাবার লগ</span>
            <span className="font-medium text-primary">+10 XP</span>
          </div>
          <div className="flex justify-between">
            <span>৭+ দিন স্ট্রিক বোনাস</span>
            <span className="font-medium text-primary">+5 XP/দিন</span>
          </div>
          <div className="flex justify-between">
            <span>১৪+ দিন স্ট্রিক বোনাস</span>
            <span className="font-medium text-primary">+10 XP/দিন</span>
          </div>
          <div className="flex justify-between">
            <span>৩০+ দিন স্ট্রিক বোনাস</span>
            <span className="font-medium text-primary">+20 XP/দিন</span>
          </div>
          <div className="flex justify-between">
            <span>ব্যাজ অর্জন</span>
            <span className="font-medium text-primary">+10-300 XP</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Achievements;
