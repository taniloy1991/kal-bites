import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Target, Activity, Ruler, Weight, Crown, LogOut, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, type Profile } from "@/lib/api";

const activityLabels: Record<string, string> = {
  sedentary: "নিষ্ক্রিয়", light: "হালকা", moderate: "মাঝারি", active: "সক্রিয়", very_active: "অতি সক্রিয়",
};
const goalLabels: Record<string, string> = {
  lose: "ওজন কমানো", gain: "ওজন বাড়ানো", maintain: "ওজন ধরে রাখা",
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) getProfile(user.id).then(setProfile);
  }, [user]);

  if (!profile) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  const infoItems = [
    { icon: User, label: "নাম", value: profile.name },
    { icon: Target, label: "লক্ষ্য", value: goalLabels[profile.goal] },
    { icon: Weight, label: "ওজন", value: `${profile.weight_kg} কেজি` },
    { icon: Ruler, label: "উচ্চতা", value: `${profile.height_cm} সেমি` },
    { icon: Activity, label: "কার্যকলাপ", value: activityLabels[profile.activity_level] },
  ];

  return (
    <div className="space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">প্রোফাইল</h1>
      <Card>
        <CardContent className="flex flex-col items-center py-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl">
            {profile.gender === "male" ? "👨" : "👩"}
          </div>
          <p className="mt-2 text-lg font-bold">{profile.name}</p>
          <p className="text-sm text-muted-foreground">
            দৈনিক লক্ষ্য: <span className="font-bold text-primary">{profile.daily_calorie_target} ক্যাল</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
          <div className="mt-3 flex items-center gap-2">
            {profile.subscription_status === "premium" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                <Crown className="h-3 w-3" /> প্রিমিয়াম সদস্য
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                ফ্রি প্ল্যান
              </span>
            )}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">তথ্য</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {infoItems.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <item.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <span className="ml-auto text-sm font-medium">{item.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/edit-profile")}>
        <Pencil className="h-4 w-4" /> প্রোফাইল সম্পাদনা
      </Button>
      {profile.subscription_status !== "premium" && (
        <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/paywall")}><Crown className="h-4 w-4" /> প্রিমিয়াম আপগ্রেড</Button>
      )}
      <Button variant="ghost" className="w-full gap-2 text-destructive" onClick={async () => { await signOut(); navigate("/login"); }}>
        <LogOut className="h-4 w-4" /> লগ আউট
      </Button>
    </div>
  );
};

export default ProfilePage;
