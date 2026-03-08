import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Upload, Loader2, Crown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { usePremium } from "@/hooks/usePremium";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip data:image/...;base64, prefix
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const CameraPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const { canScan, scansRemaining, isPremium, FREE_DAILY_SCANS } = usePremium();

  const handleFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);

    try {
      const base64 = await fileToBase64(file);

      const { data, error } = await supabase.functions.invoke("analyze-food", {
        body: { imageBase64: base64 },
      });

      if (error) {
        console.error("Edge function error:", error);
        toast.error("বিশ্লেষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
        setAnalyzing(false);
        return;
      }

      if (data?.error) {
        toast.error(data.error);
        setAnalyzing(false);
        return;
      }

      navigate("/result", {
        state: {
          photoUrl: preview,
          photoFile: file,
          analysis: data,
        },
      });
    } catch (err) {
      console.error("Analysis error:", err);
      toast.error("বিশ্লেষণে সমস্যা হয়েছে");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-2xl font-bold">খাবার স্ক্যান করুন</h1>
      <p className="text-sm text-muted-foreground text-center">
        খাবারের ছবি তুলুন বা আপলোড করুন, AI ক্যালোরি বিশ্লেষণ করবে
      </p>

      {/* Scan limit indicator */}
      {!isPremium && (
        <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm">
          <Camera className="h-4 w-4 text-muted-foreground" />
          <span>আজকের স্ক্যান: <strong>{FREE_DAILY_SCANS - scansRemaining}/{FREE_DAILY_SCANS}</strong></span>
          {!canScan && (
            <span className="text-destructive font-medium ml-1">লিমিট শেষ</span>
          )}
        </div>
      )}

      {/* Scan limit reached overlay */}
      {!canScan && (
        <Card className="w-full border-primary/30 bg-primary/5">
          <CardContent className="flex flex-col items-center gap-3 py-6">
            <Lock className="h-8 w-8 text-primary" />
            <p className="text-sm text-center font-medium">আজকের ফ্রি স্ক্যান শেষ!</p>
            <p className="text-xs text-muted-foreground text-center">আনলিমিটেড স্ক্যানের জন্য প্রিমিয়াম আপগ্রেড করুন</p>
            <Button className="gap-2" onClick={() => navigate("/paywall")}>
              <Crown className="h-4 w-4" /> প্রিমিয়াম আপগ্রেড
            </Button>
          </CardContent>
        </Card>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {preview ? (
        <Card className="w-full overflow-hidden">
          <CardContent className="p-0">
            <img src={preview} alt="Food preview" className="w-full aspect-square object-cover" />
          </CardContent>
        </Card>
      ) : (
        canScan ? (
        <div
          className="flex aspect-square w-full max-w-xs cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 transition-colors hover:border-primary/50"
          onClick={handleCapture}
        >
          <Camera className="h-12 w-12 text-primary/50" />
          <p className="mt-3 text-sm text-muted-foreground">ট্যাপ করে ছবি তুলুন</p>
        </div>
        ) : null
      )}

      {canScan && <div className="flex w-full gap-3">
        {!preview ? (
          <>
            <Button variant="outline" className="flex-1 gap-2" onClick={handleCapture} disabled={!canScan}>
              <Camera className="h-4 w-4" /> ক্যামেরা
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={() => fileInputRef.current?.click()} disabled={!canScan}>
              <Upload className="h-4 w-4" /> আপলোড
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="flex-1" onClick={() => { setPreview(null); setFile(null); }}>
              আবার তুলুন
            </Button>
            <Button className="flex-1 gap-2" onClick={handleAnalyze} disabled={analyzing}>
              {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {analyzing ? "বিশ্লেষণ হচ্ছে..." : "বিশ্লেষণ করুন"}
            </Button>
          </>
        )}
      </div>}
    </div>
  );
};

export default CameraPage;
