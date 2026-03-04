import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, updateProfile, type Profile } from "@/lib/api";
import { calculateDailyCalories, type HealthGoal, type ActivityLevel, type Gender } from "@/lib/onboarding-store";
import { toast } from "sonner";

const activityOptions: { value: ActivityLevel; label: string }[] = [
  { value: "sedentary", label: "নিষ্ক্রিয় (ব্যায়াম নেই)" },
  { value: "light", label: "হালকা (সপ্তাহে ১-৩ দিন)" },
  { value: "moderate", label: "মাঝারি (সপ্তাহে ৩-৫ দিন)" },
  { value: "active", label: "সক্রিয় (সপ্তাহে ৬-৭ দিন)" },
  { value: "very_active", label: "অতি সক্রিয় (দিনে ২ বার)" },
];

const goalOptions: { value: HealthGoal; label: string }[] = [
  { value: "lose", label: "ওজন কমানো" },
  { value: "maintain", label: "ওজন ধরে রাখা" },
  { value: "gain", label: "ওজন বাড়ানো" },
];

const EditProfile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    gender: "male" as Gender,
    age: 25,
    weight_kg: 70,
    height_cm: 170,
    activity_level: "moderate" as ActivityLevel,
    goal: "maintain" as HealthGoal,
  });

  useEffect(() => {
    if (!user) return;
    getProfile(user.id).then((p) => {
      if (p) {
        setForm({
          name: p.name,
          gender: p.gender as Gender,
          age: p.age,
          weight_kg: Number(p.weight_kg),
          height_cm: Number(p.height_cm),
          activity_level: p.activity_level as ActivityLevel,
          goal: p.goal as HealthGoal,
        });
      }
      setLoading(false);
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const dailyCalorieTarget = calculateDailyCalories({
      name: form.name,
      gender: form.gender,
      age: form.age,
      weightKg: form.weight_kg,
      heightCm: form.height_cm,
      activityLevel: form.activity_level,
      goal: form.goal,
    });
    try {
      await updateProfile(user.id, {
        name: form.name,
        gender: form.gender,
        age: form.age,
        weight_kg: form.weight_kg,
        height_cm: form.height_cm,
        activity_level: form.activity_level,
        goal: form.goal,
        daily_calorie_target: dailyCalorieTarget,
      });
      toast.success("প্রোফাইল আপডেট হয়েছে!");
      navigate("/profile");
    } catch {
      toast.error("আপডেট করতে সমস্যা হয়েছে");
    }
    setSaving(false);
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  const calculatedCalories = calculateDailyCalories({
    name: form.name, gender: form.gender, age: form.age,
    weightKg: form.weight_kg, heightCm: form.height_cm,
    activityLevel: form.activity_level, goal: form.goal,
  });

  return (
    <div className="space-y-4 px-4 pt-6 pb-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-bold">প্রোফাইল সম্পাদনা</h1>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">ব্যক্তিগত তথ্য</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">নাম</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-muted-foreground">লিঙ্গ</label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as Gender })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">পুরুষ</SelectItem>
                  <SelectItem value="female">মহিলা</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">বয়স</label>
              <Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-muted-foreground">ওজন (কেজি)</label>
              <Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">উচ্চতা (সেমি)</label>
              <Input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: Number(e.target.value) })} className="mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">লক্ষ্য ও কার্যকলাপ</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">লক্ষ্য</label>
            <Select value={form.goal} onValueChange={(v) => setForm({ ...form, goal: v as HealthGoal })}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {goalOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">কার্যকলাপ স্তর</label>
            <Select value={form.activity_level} onValueChange={(v) => setForm({ ...form, activity_level: v as ActivityLevel })}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {activityOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-lg bg-primary/5 p-3 text-center">
            <p className="text-xs text-muted-foreground">নতুন দৈনিক ক্যালোরি লক্ষ্য</p>
            <p className="text-2xl font-bold text-primary">{calculatedCalories} ক্যাল</p>
          </div>
        </CardContent>
      </Card>

      <Button className="w-full gap-2" onClick={handleSave} disabled={saving}>
        <Save className="h-4 w-4" /> {saving ? "সেভ হচ্ছে..." : "সেভ করুন"}
      </Button>
    </div>
  );
};

export default EditProfile;
