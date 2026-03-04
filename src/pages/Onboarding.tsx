import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Target, ArrowRight, Sparkles } from "lucide-react";
import {
  type HealthGoal,
  type ActivityLevel,
  type Gender,
  saveProfile,
  calculateDailyCalories,
} from "@/lib/onboarding-store";

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<HealthGoal>("maintain");
  const [gender, setGender] = useState<Gender>("male");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("moderate");
  const [name, setName] = useState("");

  const goals: { value: HealthGoal; label: string; emoji: string }[] = [
    { value: "lose", label: "ওজন কমানো", emoji: "🔥" },
    { value: "maintain", label: "ওজন ধরে রাখা", emoji: "⚖️" },
    { value: "gain", label: "ওজন বাড়ানো", emoji: "💪" },
  ];

  const activities: { value: ActivityLevel; label: string }[] = [
    { value: "sedentary", label: "নিষ্ক্রিয় (ব্যায়াম নেই)" },
    { value: "light", label: "হালকা (সপ্তাহে ১-৩ দিন)" },
    { value: "moderate", label: "মাঝারি (সপ্তাহে ৩-৫ দিন)" },
    { value: "active", label: "সক্রিয় (সপ্তাহে ৬-৭ দিন)" },
    { value: "very_active", label: "অতি সক্রিয় (দিনে ২ বার)" },
  ];

  const handleFinish = () => {
    const profileBase = {
      name,
      gender,
      age: Number(age),
      weightKg: Number(weight),
      heightCm: Number(height),
      activityLevel,
      goal,
    };
    const dailyCalorieTarget = calculateDailyCalories(profileBase);
    saveProfile({ ...profileBase, dailyCalorieTarget });
    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-10">
      {/* Step 0: Welcome */}
      {step === 0 && (
        <div className="flex flex-col items-center gap-6 text-center animate-in fade-in">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <Leaf className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">KalBites</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            খাবারের ছবি তুলুন, AI দিয়ে ক্যালোরি জানুন।
            <br />
            সহজে সুস্থ থাকুন! 🇧🇩
          </p>
          <Button size="lg" className="mt-4 w-full gap-2" onClick={() => setStep(1)}>
            শুরু করুন <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 1: Name & Gender */}
      {step === 1 && (
        <div className="w-full max-w-sm space-y-6 animate-in fade-in">
          <h2 className="text-2xl font-bold text-center">আপনার তথ্য</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">আপনার নাম</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="নাম লিখুন" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">লিঙ্গ</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(["male", "female"] as Gender[]).map((g) => (
                  <Card
                    key={g}
                    className={`cursor-pointer transition-all ${gender === g ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/30"}`}
                    onClick={() => setGender(g)}
                  >
                    <CardContent className="flex items-center justify-center p-4 text-center">
                      <span className="text-lg">{g === "male" ? "👨 পুরুষ" : "👩 মহিলা"}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <Button className="w-full" onClick={() => setStep(2)} disabled={!name}>
            পরবর্তী <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 2: Health Goal */}
      {step === 2 && (
        <div className="w-full max-w-sm space-y-6 animate-in fade-in">
          <div className="text-center">
            <Target className="mx-auto h-10 w-10 text-primary mb-2" />
            <h2 className="text-2xl font-bold">আপনার লক্ষ্য কী?</h2>
          </div>
          <div className="space-y-3">
            {goals.map((g) => (
              <Card
                key={g.value}
                className={`cursor-pointer transition-all ${goal === g.value ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/30"}`}
                onClick={() => setGoal(g.value)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <span className="text-2xl">{g.emoji}</span>
                  <span className="text-lg font-medium">{g.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
          <Button className="w-full" onClick={() => setStep(3)}>
            পরবর্তী <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 3: Body Stats */}
      {step === 3 && (
        <div className="w-full max-w-sm space-y-6 animate-in fade-in">
          <h2 className="text-2xl font-bold text-center">শারীরিক তথ্য</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">বয়স</label>
              <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="২৫" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">ওজন (কেজি)</label>
              <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="৭০" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">উচ্চতা (সেমি)</label>
              <Input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="১৭০" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">কার্যকলাপ</label>
              <div className="mt-2 space-y-2">
                {activities.map((a) => (
                  <Card
                    key={a.value}
                    className={`cursor-pointer transition-all ${activityLevel === a.value ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/30"}`}
                    onClick={() => setActivityLevel(a.value)}
                  >
                    <CardContent className="p-3 text-sm">{a.label}</CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <Button className="w-full" onClick={() => setStep(4)} disabled={!age || !weight || !height}>
            ক্যালোরি লক্ষ্য দেখুন <Sparkles className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 4: Result */}
      {step === 4 && (
        <div className="w-full max-w-sm space-y-6 text-center animate-in fade-in">
          <Sparkles className="mx-auto h-12 w-12 text-primary" />
          <h2 className="text-2xl font-bold">আপনার দৈনিক ক্যালোরি লক্ষ্য</h2>
          <div className="rounded-2xl bg-primary/10 p-8">
            <p className="text-5xl font-bold text-primary">
              {calculateDailyCalories({
                name, gender, age: Number(age), weightKg: Number(weight), heightCm: Number(height), activityLevel, goal,
              })}
            </p>
            <p className="mt-2 text-lg text-muted-foreground">ক্যালোরি / দিন</p>
          </div>
          <p className="text-sm text-muted-foreground">
            মিফলিন-সেন্ট জিওর সূত্র দিয়ে হিসাব করা হয়েছে
          </p>
          <Button size="lg" className="w-full" onClick={handleFinish}>
            ড্যাশবোর্ডে যান <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step indicators */}
      {step > 0 && (
        <div className="mt-8 flex gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`h-2 w-8 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Onboarding;
