import { Check, Crown, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Paywall = () => {
  const navigate = useNavigate();

  const freeFeatures = [
    "দৈনিক ৩টি AI স্ক্যান",
    "খাবার লগিং",
    "বাংলাদেশি খাবার ডেটাবেস",
    "দৈনিক ক্যালোরি লক্ষ্য",
  ];

  const premiumFeatures = [
    "আনলিমিটেড AI স্ক্যান",
    "বিস্তারিত পুষ্টি বিশ্লেষণ",
    "সাপ্তাহিক ও মাসিক রিপোর্ট",
    "ওজন ট্র্যাকিং ও ট্রেন্ড",
    "বিজ্ঞাপন মুক্ত",
    "প্রায়োরিটি সাপোর্ট",
  ];

  return (
    <div className="space-y-4 px-4 pt-6 pb-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> ফিরে যান
      </button>

      <div className="text-center">
        <Crown className="mx-auto h-10 w-10 text-warning" />
        <h1 className="mt-2 text-2xl font-bold">KalBites প্রিমিয়াম</h1>
        <p className="text-sm text-muted-foreground">সম্পূর্ণ পুষ্টি ট্র্যাকিং অভিজ্ঞতা</p>
      </div>

      {/* Free Plan */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">ফ্রি</CardTitle>
          <p className="text-2xl font-bold">৳০ <span className="text-sm font-normal text-muted-foreground">/ মাস</span></p>
        </CardHeader>
        <CardContent className="space-y-2">
          {freeFeatures.map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-primary" /> {f}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Premium Plan */}
      <Card className="border-primary/30 bg-primary/5 ring-2 ring-primary/20">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">প্রিমিয়াম</CardTitle>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">জনপ্রিয়</span>
          </div>
          <p className="text-2xl font-bold">৳১৯৯ <span className="text-sm font-normal text-muted-foreground">/ মাস</span></p>
        </CardHeader>
        <CardContent className="space-y-2">
          {premiumFeatures.map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-primary" /> {f}
            </div>
          ))}
          <Button className="mt-4 w-full" size="lg">
            প্রিমিয়াম শুরু করুন
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Paywall;
