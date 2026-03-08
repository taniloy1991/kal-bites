import { useEffect, useState } from "react";
import { Trophy, Plus, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import {
  WEEKLY_CHALLENGES,
  getJoinedChallenges,
  joinChallenge,
  leaveChallenge,
  getChallengeProgress,
  type ChallengeProgress,
} from "@/lib/challenges";
import { toast } from "sonner";

const WeeklyChallenges = () => {
  const { user } = useAuth();
  const [joined, setJoined] = useState<string[]>([]);
  const [progress, setProgress] = useState<ChallengeProgress[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) return;
    const ids = await getJoinedChallenges(user.id);
    setJoined(ids);
    if (ids.length > 0) {
      const prog = await getChallengeProgress(user.id, ids);
      setProgress(prog);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleJoin = async (challengeId: string) => {
    if (!user) return;
    try {
      await joinChallenge(user.id, challengeId);
      toast.success("চ্যালেঞ্জে যোগ দিয়েছো! 🎯");
      loadData();
    } catch {
      toast.error("যোগ দিতে সমস্যা হয়েছে");
    }
  };

  const handleLeave = async (challengeId: string) => {
    if (!user) return;
    try {
      await leaveChallenge(user.id, challengeId);
      setJoined((prev) => prev.filter((id) => id !== challengeId));
      setProgress((prev) => prev.filter((p) => p.challengeId !== challengeId));
    } catch {
      toast.error("বাদ দিতে সমস্যা হয়েছে");
    }
  };

  if (loading) return null;

  const joinedChallenges = WEEKLY_CHALLENGES.filter((c) => joined.includes(c.id));
  const availableChallenges = WEEKLY_CHALLENGES.filter((c) => !joined.includes(c.id));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4 text-amber-500" /> সাপ্তাহিক চ্যালেঞ্জ
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Active challenges with progress */}
        {joinedChallenges.map((challenge) => {
          const prog = progress.find((p) => p.challengeId === challenge.id);
          const percent = prog ? Math.round((prog.completed / prog.total) * 100) : 0;
          const isComplete = percent >= 100;

          return (
            <div
              key={challenge.id}
              className={`rounded-lg border p-3 transition-colors ${
                isComplete ? "border-green-500/30 bg-green-500/5" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{challenge.icon}</span>
                    <p className="text-sm font-medium truncate">{challenge.title}</p>
                    {isComplete && <Check className="h-4 w-4 text-green-500 shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{challenge.description}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-muted-foreground shrink-0"
                  onClick={() => handleLeave(challenge.id)}
                >
                  বাদ
                </Button>
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">
                    {prog?.completed || 0}/{prog?.total || 7} {challenge.unit}
                  </span>
                  <span className="text-xs font-medium text-primary">{percent}%</span>
                </div>
                <Progress value={percent} className="h-2" />
              </div>
            </div>
          );
        })}

        {/* Available challenges */}
        {availableChallenges.map((challenge) => (
          <div
            key={challenge.id}
            className="flex items-center justify-between rounded-lg border border-dashed border-border p-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg">{challenge.icon}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{challenge.title}</p>
                <p className="text-xs text-muted-foreground truncate">{challenge.description}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="gap-1 text-xs shrink-0"
              onClick={() => handleJoin(challenge.id)}
            >
              <Plus className="h-3 w-3" /> যোগ দাও
            </Button>
          </div>
        ))}

        {joinedChallenges.length === 0 && availableChallenges.length > 0 && (
          <p className="text-xs text-center text-muted-foreground pt-1">
            একটি চ্যালেঞ্জে যোগ দিয়ে শুরু করো! 💪
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default WeeklyChallenges;
