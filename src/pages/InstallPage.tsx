import { usePWAInstall } from "@/hooks/usePWAInstall";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle2, Smartphone } from "lucide-react";

const InstallPage = () => {
  const { canInstall, isInstalled, install } = usePWAInstall();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="mb-6 rounded-2xl bg-primary/10 p-6">
        <Smartphone className="h-16 w-16 text-primary" />
      </div>

      <h1 className="mb-2 text-2xl font-bold text-foreground">
        KalBites ইনস্টল করুন
      </h1>
      <p className="mb-8 max-w-sm text-muted-foreground">
        আপনার ফোনের হোম স্ক্রিনে যোগ করুন — অফলাইনে কাজ করবে, নেটিভ অ্যাপের মতো অনুভূতি পাবেন।
      </p>

      {isInstalled ? (
        <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-6 py-3 text-primary">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-medium">ইতিমধ্যে ইনস্টল করা হয়েছে!</span>
        </div>
      ) : canInstall ? (
        <Button size="lg" onClick={install} className="gap-2 rounded-xl px-8">
          <Download className="h-5 w-5" />
          এখনই ইনস্টল করুন
        </Button>
      ) : (
        <div className="max-w-sm space-y-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">ম্যানুয়ালি ইনস্টল করুন:</p>
          <div className="rounded-xl border border-border bg-card p-4 text-left space-y-2">
            <p><strong>iPhone:</strong> Safari-এ Share → "Add to Home Screen"</p>
            <p><strong>Android:</strong> Chrome মেনু → "Install app" বা "Add to Home Screen"</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstallPage;
