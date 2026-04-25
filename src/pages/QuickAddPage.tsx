import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const QuickAddPage = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const examples = [
    "একটা কলা স্মুথি দুধ দিয়ে",
    "চিকেন বিরিয়ানি ১ প্লেট",
    "২টা পরোটা আর ডিম ভাজি",
    "এক কাপ চা চিনি দিয়ে",
  ];

  const handleAnalyze = async () => {
    if (!text.trim()) {
      toast.error("খাবারের বর্ণনা লিখুন");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-text-food", {
        body: { description: text.trim() },
      });
      if (error || data?.error) {
        toast.error(data?.error || "বিশ্লেষণে সমস্যা হয়েছে");
        setLoading(false);
        return;
      }
      navigate("/result", { state: { analysis: data } });
    } catch (e) {
      console.error(e);
      toast.error("বিশ্লেষণে সমস্যা হয়েছে");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 px-4 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">দ্রুত যোগ করুন</h1>
        <Button size="icon" variant="ghost" onClick={() => navigate(-1)}><X className="h-5 w-5" /></Button>
      </div>
      <p className="text-sm text-muted-foreground">
        খাবার/পানীয়ের বর্ণনা লিখুন, AI ক্যালোরি হিসাব করবে।
      </p>

      <Card>
        <CardContent className="p-4 space-y-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="যেমন: একটা কলা স্মুথি দুধ দিয়ে..."
            rows={3}
            maxLength={500}
          />
          <Button className="w-full gap-2" onClick={handleAnalyze} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "বিশ্লেষণ হচ্ছে..." : "AI বিশ্লেষণ করুন"}
          </Button>
        </CardContent>
      </Card>

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">উদাহরণ:</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <Button key={ex} variant="outline" size="sm" className="text-xs h-auto py-1.5" onClick={() => setText(ex)}>
              {ex}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickAddPage;
