import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus, Trophy, Users, Crown, Medal, Award, X, Check } from "lucide-react";
import { toast } from "sonner";

interface FriendData {
  id: string;
  friendId: string;
  friendName: string;
  status: string;
  streak: number;
  weekCalories: number;
  daysLogged: number;
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [myStats, setMyStats] = useState({ streak: 0, daysLogged: 0, weekCalories: 0 });
  const [friendEmail, setFriendEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<{ id: string; name: string; friendshipId: string }[]>([]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);

    // Get my stats (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 6);
    const startDate = weekAgo.toISOString().split("T")[0];

    const { data: myMeals } = await supabase
      .from("meal_logs")
      .select("log_date, calories")
      .eq("user_id", user.id)
      .gte("log_date", startDate);

    const myDays = new Set((myMeals || []).map((m) => m.log_date));
    const myTotalCal = (myMeals || []).reduce((s, m) => s + m.calories, 0);
    setMyStats({ streak: myDays.size, daysLogged: myDays.size, weekCalories: myTotalCal });

    // Get friendships
    const { data: friendships } = await supabase
      .from("friendships" as any)
      .select("*")
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);

    const accepted = (friendships || []).filter((f: any) => f.status === "accepted");
    const pending = (friendships || []).filter(
      (f: any) => f.status === "pending" && f.friend_id === user.id
    );

    // Get pending request names
    const pendingIds = pending.map((p: any) => p.user_id);
    if (pendingIds.length > 0) {
      const { data: pendingProfiles } = await supabase
        .from("profiles")
        .select("user_id, name")
        .in("user_id", pendingIds);
      setPendingRequests(
        pending.map((p: any) => ({
          id: p.user_id,
          name: (pendingProfiles || []).find((pp) => pp.user_id === p.user_id)?.name || "অজানা",
          friendshipId: p.id,
        }))
      );
    }

    // Get friend profiles and stats
    const friendIds = accepted.map((f: any) => (f.user_id === user.id ? f.friend_id : f.user_id));
    if (friendIds.length === 0) {
      setFriends([]);
      setLoading(false);
      return;
    }

    const { data: friendProfiles } = await supabase
      .from("profiles")
      .select("user_id, name")
      .in("user_id", friendIds);

    // Get friend meal stats
    const friendDataArr: FriendData[] = [];
    for (const fId of friendIds) {
      const { data: fMeals } = await supabase
        .from("meal_logs")
        .select("log_date, calories")
        .eq("user_id", fId)
        .gte("log_date", startDate);

      const fDays = new Set((fMeals || []).map((m: any) => m.log_date));
      const fTotalCal = (fMeals || []).reduce((s: number, m: any) => s + m.calories, 0);
      const friendship = accepted.find(
        (f: any) => f.user_id === fId || f.friend_id === fId
      );

      friendDataArr.push({
        id: fId,
        friendId: fId,
        friendName: (friendProfiles || []).find((p) => p.user_id === fId)?.name || "অজানা",
        status: "accepted",
        streak: fDays.size,
        weekCalories: fTotalCal,
        daysLogged: fDays.size,
      });
    }

    setFriends(friendDataArr);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleAddFriend = async () => {
    if (!user || !friendEmail.trim()) return;
    setAdding(true);
    try {
      // Find user by email - look up profile
      const { data: targetUser } = await supabase
        .from("profiles")
        .select("user_id")
        .neq("user_id", user.id)
        .limit(10);

      // We need to find by email through auth, but we can't access auth.users
      // So we'll use the profiles table with a simple approach
      // For now, let's search by name as emails aren't in profiles
      toast.error("ইমেইল দিয়ে বন্ধু খোঁজার জন্য ইমেইল প্রোফাইলে থাকতে হবে। নাম দিয়ে চেষ্টা করুন।");
    } catch {
      toast.error("বন্ধু যোগ করতে সমস্যা");
    }
    setAdding(false);
  };

  const handleAddByName = async () => {
    if (!user || !friendEmail.trim()) return;
    setAdding(true);
    try {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, name")
        .ilike("name", `%${friendEmail.trim()}%`)
        .neq("user_id", user.id)
        .limit(1);

      if (!profiles || profiles.length === 0) {
        toast.error("এই নামে কোনো ইউজার পাওয়া যায়নি");
        setAdding(false);
        return;
      }

      const targetId = profiles[0].user_id;

      // Check if already friends
      const { data: existing } = await supabase
        .from("friendships" as any)
        .select("id")
        .or(`and(user_id.eq.${user.id},friend_id.eq.${targetId}),and(user_id.eq.${targetId},friend_id.eq.${user.id})`);

      if (existing && existing.length > 0) {
        toast.error("ইতিমধ্যে বন্ধু তালিকায় আছে বা রিকোয়েস্ট পাঠানো হয়েছে");
        setAdding(false);
        return;
      }

      await supabase
        .from("friendships" as any)
        .insert({ user_id: user.id, friend_id: targetId, status: "pending" } as any);

      toast.success(`${profiles[0].name}-কে বন্ধুত্বের অনুরোধ পাঠানো হয়েছে!`);
      setFriendEmail("");
    } catch {
      toast.error("বন্ধু যোগ করতে সমস্যা");
    }
    setAdding(false);
  };

  const handleAccept = async (friendshipId: string) => {
    await supabase
      .from("friendships" as any)
      .update({ status: "accepted" } as any)
      .eq("id", friendshipId);
    toast.success("বন্ধুত্বের অনুরোধ গ্রহণ করা হয়েছে!");
    loadData();
  };

  const handleReject = async (friendshipId: string) => {
    await supabase.from("friendships" as any).delete().eq("id", friendshipId);
    toast.success("অনুরোধ বাতিল করা হয়েছে");
    loadData();
  };

  // Sort by daysLogged (consistency) descending
  const leaderboard = [
    { name: "তুমি 🌟", daysLogged: myStats.daysLogged, weekCalories: myStats.weekCalories, isMe: true },
    ...friends.map((f) => ({ name: f.friendName, daysLogged: f.daysLogged, weekCalories: f.weekCalories, isMe: false })),
  ].sort((a, b) => b.daysLogged - a.daysLogged || a.weekCalories - b.weekCalories);

  const rankIcons = [Crown, Medal, Award];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="h-6 w-6 text-amber-500" /> লিডারবোর্ড
        </h1>
        <p className="text-sm text-muted-foreground">বন্ধুদের সাথে প্রতিযোগিতা — কে বেশি consistent!</p>
      </div>

      {/* Add Friend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <UserPlus className="h-4 w-4" /> বন্ধু যোগ করো
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={friendEmail}
              onChange={(e) => setFriendEmail(e.target.value)}
              placeholder="বন্ধুর নাম লিখো..."
              className="flex-1"
            />
            <Button onClick={handleAddByName} disabled={adding || !friendEmail.trim()}>
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">বন্ধুত্বের অনুরোধ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingRequests.map((req) => (
              <div key={req.friendshipId} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="text-sm font-medium">{req.name}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleAccept(req.friendshipId)}>
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleReject(req.friendshipId)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Leaderboard */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">সাপ্তাহিক র‌্যাংকিং</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {leaderboard.length <= 1 && friends.length === 0 ? (
            <div className="py-6 text-center">
              <Users className="mx-auto h-12 w-12 text-muted-foreground/30" />
              <p className="mt-2 text-sm text-muted-foreground">বন্ধু যোগ করো প্রতিযোগিতা শুরু করতে!</p>
            </div>
          ) : (
            leaderboard.map((entry, i) => {
              const RankIcon = rankIcons[i] || null;
              return (
                <div
                  key={entry.name}
                  className={`flex items-center gap-3 rounded-lg p-3 ${
                    entry.isMe ? "bg-primary/10 border border-primary/20" : "bg-muted/50"
                  }`}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-card text-sm font-bold">
                    {RankIcon ? (
                      <RankIcon className={`h-5 w-5 ${i === 0 ? "text-amber-500" : i === 1 ? "text-gray-400" : "text-amber-700"}`} />
                    ) : (
                      <span className="text-muted-foreground">#{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entry.name}</p>
                    <p className="text-xs text-muted-foreground">{entry.weekCalories} ক্যাল এই সপ্তাহে</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">{entry.daysLogged}/7</p>
                    <p className="text-[10px] text-muted-foreground">দিন লগ</p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Leaderboard;
