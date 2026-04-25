import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Loader2, ScanLine, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface OFFProduct {
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    "energy-kcal_serving"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
  serving_size?: string;
  image_front_small_url?: string;
}

const BarcodeScannerPage = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const [scanning, setScanning] = useState(true);
  const [lookingUp, setLookingUp] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    (async () => {
      try {
        const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
          if (result && scanning) {
            const text = result.getText();
            setScanning(false);
            setCode(text);
            controlsRef.current?.stop();
            lookupBarcode(text);
          }
        });
        controlsRef.current = controls;
      } catch (e) {
        console.error("Camera error:", e);
        toast.error("ক্যামেরা চালু করা যায়নি। অনুমতি দিন।");
      }
    })();

    return () => {
      controlsRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lookupBarcode = async (barcode: string) => {
    setLookingUp(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      const data = await res.json();
      if (data.status !== 1 || !data.product) {
        toast.error("এই বারকোডের পণ্য পাওয়া যায়নি");
        setLookingUp(false);
        return;
      }
      const p: OFFProduct = data.product;
      const n = p.nutriments || {};
      const cal = Math.round(n["energy-kcal_serving"] ?? n["energy-kcal_100g"] ?? 0);
      const analysis = {
        name: p.product_name || p.product_name_en || "প্যাকেজড খাবার",
        name_en: p.product_name_en || p.product_name || "",
        calories: cal,
        protein: Math.round(Number(n.proteins_100g ?? 0)),
        carbs: Math.round(Number(n.carbohydrates_100g ?? 0)),
        fat: Math.round(Number(n.fat_100g ?? 0)),
        items: [],
      };
      navigate("/result", { state: { analysis, photoUrl: p.image_front_small_url } });
    } catch (e) {
      console.error(e);
      toast.error("পণ্য খুঁজতে সমস্যা হয়েছে");
      setLookingUp(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center gap-4 px-4 pt-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-2xl font-bold">বারকোড স্ক্যান</h1>
        <Button size="icon" variant="ghost" onClick={() => navigate(-1)}><X className="h-5 w-5" /></Button>
      </div>
      <p className="text-sm text-muted-foreground text-center">
        প্যাকেজড খাবারের বারকোড ক্যামেরার সামনে ধরুন
      </p>

      <Card className="w-full overflow-hidden">
        <CardContent className="relative p-0 aspect-square bg-black">
          <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-32 w-64 rounded-lg border-2 border-primary/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]" />
          </div>
          {!scanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white gap-2">
              <ScanLine className="h-10 w-10 text-primary" />
              <p className="text-sm">কোড: {code}</p>
              {lookingUp && <Loader2 className="h-5 w-5 animate-spin" />}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        ডাটা: OpenFoodFacts (বিশ্বব্যাপী খাবার ডাটাবেস)
      </p>
    </div>
  );
};

export default BarcodeScannerPage;
