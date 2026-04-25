import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, X, Flame, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { addExerciseLog, deleteExerciseLog, getTodayExerciseLogs, getProfile } from "@/lib/api";
import { estimateCaloriesBurned, exerciseLabels } from "@/lib/nutrition-calc";
import { toast } from "sonner";

const ExercisePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "walking", duration: "30", calories: "" });

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => (user ? getProfile(user.id) : null),
    enabled: !!user,
  });

  const { data: logs = [] } = useQuery({
    queryKey: ["exercise-logs", user?.id],
    queryFn: () => (user ? getTodayExerciseLogs(user.id) : []),
    enabled: !!user,
  });

  const totalBurned = logs.reduce((s, l) => s + l.calories_burned, 0);
  const totalMinutes = logs.reduce((s, l) => s + l.duration_minutes, 0);

  const autoCalories = profile
    ? estimateCaloriesBurned(form.type, parseInt(form.duration) || 0, Number(profile.weight_kg))
    : 0;

  const handleSave = async () => {
    if (!user || !profile) return;
    const dur = parseInt(form.duration) || 0;
    if (dur <= 0) {
      toast.error("সময় দিন");
      return;
    }
    const cal = parseInt(form.calories) || autoCalories;
    try {
      await addExerciseLog({
        user_id: user.id,
        name: form.name.trim() || exerciseLabels[form.type],
        exercise_type: form.type,
        duration_minutes: dur,
        calories_burned: cal,
      });
      toast.success(`${cal} ক্যালোরি বার্ন রেকর্ড হয়েছে! 🔥`);
      setOpen(false);
      setForm({ name: "", type: "walking", duration: "30", calories: "" });
      qc.invalidateQueries({ queryKey: ["exercise-logs"] });
      qc.invalidateQueries({ queryKey: ["calories-burned"] });
    } catch {
      toast.error("সেভ করতে সমস্যা হয়েছে");
    }
  };

  const handleDelete = async (id: string) => {
    await deleteExerciseLog(id);
    qc.invalidateQueries({ queryKey: ["exercise-logs"] });
    qc.invalidateQueries({ queryKey: ["calories-burned"] });
    toast.success("মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-4 px-4 pt-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">ব্যায়াম ট্র্যাকিং</h1>
        <Button size="icon" variant="ghost" onClick={() => navigate(-1)}><X className="h-5 w-5" /></Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="flex flex-col items-center p-4">
            <Flame className="h-6 w-6 text-orange-500 mb-1" />
            <p className="text-2xl font-bold text-orange-500">{totalBurned}</p>
            <p className="text-xs text-muted-foreground">আজ বার্ন (ক্যাল)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center p-4">
            <Clock className="h-6 w-6 text-primary mb-1" />
            <p className="text-2xl font-bold text-primary">{totalMinutes}</p>
            <p className="text-xs text-muted-foreground">মিনিট ব্যায়াম</p>
          </CardContent>
        </Card>
      </div>

      <Button className="w-full gap-2" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> ব্যায়াম যোগ করুন
      </Button>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">আজকের ব্যায়াম</CardTitle></CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">আজ কোনো ব্যায়াম যোগ করা হয়নি</p>
          ) : (
            <div className="space-y-2">
              {logs.map((l) => (
                <div key={l.id} className="flex items-center justify-between border-b border-border last:border-0 py-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{l.duration_minutes} মিনিট • {l.calories_burned} ক্যাল বার্ন</p>
                  </div>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(l.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        💡 ক্যালোরি বার্ন MET (Metabolic Equivalent) সূত্র দিয়ে আপনার ওজন অনুসারে গণনা করা হয়।
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>নতুন ব্যায়াম</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">ব্যায়ামের ধরন</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(exerciseLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">নাম (ঐচ্ছিক)</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="যেমন: সকালের হাঁটা" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">সময় (মিনিট)</Label>
                <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">ক্যালোরি (auto)</Label>
                <Input type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} placeholder={String(autoCalories)} />
              </div>
            </div>
            <div className="rounded-lg bg-muted p-3 text-xs">
              <p>আনুমানিক বার্ন: <strong className="text-orange-500">{autoCalories} ক্যাল</strong></p>
              <p className="text-muted-foreground mt-1">ফাঁকা রাখলে এই মান ব্যবহার হবে।</p>
            </div>
            <Button className="w-full" onClick={handleSave}>সেভ করুন</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExercisePage;
