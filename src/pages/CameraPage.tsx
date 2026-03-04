import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const CameraPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = () => {
    // TODO: Connect to Lovable AI edge function
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      navigate("/result", { state: { photoUrl: preview } });
    }, 2000);
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-2xl font-bold">খাবার স্ক্যান করুন</h1>
      <p className="text-sm text-muted-foreground text-center">
        খাবারের ছবি তুলুন বা আপলোড করুন, AI ক্যালোরি বিশ্লেষণ করবে
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {preview ? (
        <Card className="w-full overflow-hidden">
          <CardContent className="p-0">
            <img src={preview} alt="Food preview" className="w-full aspect-square object-cover" />
          </CardContent>
        </Card>
      ) : (
        <div
          className="flex aspect-square w-full max-w-xs cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 transition-colors hover:border-primary/50"
          onClick={handleCapture}
        >
          <Camera className="h-12 w-12 text-primary/50" />
          <p className="mt-3 text-sm text-muted-foreground">ট্যাপ করে ছবি তুলুন</p>
        </div>
      )}

      <div className="flex w-full gap-3">
        {!preview ? (
          <>
            <Button variant="outline" className="flex-1 gap-2" onClick={handleCapture}>
              <Camera className="h-4 w-4" /> ক্যামেরা
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" /> আপলোড
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="flex-1" onClick={() => setPreview(null)}>
              আবার তুলুন
            </Button>
            <Button className="flex-1 gap-2" onClick={handleAnalyze} disabled={analyzing}>
              {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {analyzing ? "বিশ্লেষণ হচ্ছে..." : "বিশ্লেষণ করুন"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default CameraPage;
