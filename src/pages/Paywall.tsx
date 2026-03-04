import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Crown, ArrowLeft, Smartphone, Copy, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const BKASH_NUMBER = "01515637732";

const Paywall = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState<"plans" | "payment" | "confirm">("plans");
  const [bkashNumber, setBkashNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Check existing payment status
    supabase
      .from("payments")
      .select("status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (data?.[0]) setPaymentStatus(data[0].status);
      });
  }, [user]);

  const handleCopy = () => {
    navigator.clipboard.writeText(BKASH_NUMBER);
    setCopied(true);
    toast.success("নম্বর কপি হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async () => {
    if (!user || !bkashNumber || !transactionId) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("payments").insert({
        user_id: user.id,
        bkash_number: bkashNumber,
        transaction_id: transactionId,
        amount: 199,
        plan: "premium",
      });
      if (error) throw error;

      // Update profile to pending
      await supabase
        .from("profiles")
        .update({ subscription_status: "pending" })
        .eq("user_id", user.id);

      setStep("confirm");
      setPaymentStatus("pending");
    } catch {
      toast.error("জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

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

      {/* Pending status banner */}
      {paymentStatus === "pending" && step !== "confirm" && (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="flex items-center gap-3 py-3">
            <Clock className="h-5 w-5 text-warning shrink-0" />
            <p className="text-sm">আপনার পেমেন্ট যাচাই করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।</p>
          </CardContent>
        </Card>
      )}

      {paymentStatus === "approved" && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex items-center gap-3 py-3">
            <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
            <p className="text-sm font-medium">আপনি প্রিমিয়াম সদস্য! 🎉</p>
          </CardContent>
        </Card>
      )}

      {/* Step: Plans */}
      {step === "plans" && (
        <>
          <div className="text-center">
            <Crown className="mx-auto h-10 w-10 text-warning" />
            <h1 className="mt-2 text-2xl font-bold">KalBites প্রিমিয়াম</h1>
            <p className="text-sm text-muted-foreground">সম্পূর্ণ পুষ্টি ট্র্যাকিং অভিজ্ঞতা</p>
          </div>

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
              <Button
                className="mt-4 w-full gap-2"
                size="lg"
                onClick={() => setStep("payment")}
                disabled={paymentStatus === "pending" || paymentStatus === "approved"}
              >
                <Smartphone className="h-4 w-4" />
                {paymentStatus === "pending" ? "যাচাই হচ্ছে..." : paymentStatus === "approved" ? "ইতিমধ্যে সদস্য" : "bKash দিয়ে পেমেন্ট করুন"}
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {/* Step: bKash Payment Instructions */}
      {step === "payment" && (
        <>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <Smartphone className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="mt-3 text-xl font-bold">bKash দিয়ে পেমেন্ট</h1>
            <p className="text-sm text-muted-foreground mt-1">নিচের ধাপগুলো অনুসরণ করুন</p>
          </div>

          <Card>
            <CardContent className="space-y-4 pt-6">
              {/* Step 1 */}
              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">১</div>
                <div>
                  <p className="text-sm font-medium">bKash অ্যাপ খুলুন</p>
                  <p className="text-xs text-muted-foreground">"Send Money" অপশনে যান</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">২</div>
                <div className="flex-1">
                  <p className="text-sm font-medium">এই নম্বরে ৳১৯৯ পাঠান</p>
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-muted p-3">
                    <span className="text-lg font-bold tracking-wider">{BKASH_NUMBER}</span>
                    <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={handleCopy}>
                      {copied ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">পার্সোনাল নম্বর • Send Money</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">৩</div>
                <div className="flex-1">
                  <p className="text-sm font-medium">পেমেন্টের তথ্য দিন</p>
                  <div className="mt-2 space-y-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">আপনার bKash নম্বর</label>
                      <Input
                        value={bkashNumber}
                        onChange={(e) => setBkashNumber(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="mt-1"
                        type="tel"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Transaction ID (TrxID)</label>
                      <Input
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="যেমন: BIK7A2OXYZ"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setStep("plans")}>
              ফিরে যান
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={!bkashNumber || !transactionId || submitting}
            >
              {submitting ? "জমা হচ্ছে..." : "জমা দিন"}
            </Button>
          </div>
        </>
      )}

      {/* Step: Confirmation */}
      {step === "confirm" && (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold">পেমেন্ট জমা হয়েছে!</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
            আপনার Transaction ID যাচাই করা হচ্ছে। ২৪ ঘণ্টার মধ্যে প্রিমিয়াম অ্যাক্সেস সক্রিয় হবে।
          </p>
          <Card className="w-full bg-muted/50">
            <CardContent className="py-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">TrxID</span>
                <span className="font-medium">{transactionId}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-muted-foreground">পরিমাণ</span>
                <span className="font-medium">৳১৯৯</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-muted-foreground">স্ট্যাটাস</span>
                <span className="font-medium text-warning">যাচাই চলছে</span>
              </div>
            </CardContent>
          </Card>
          <Button className="w-full" onClick={() => navigate("/dashboard")}>
            ড্যাশবোর্ডে ফিরে যান
          </Button>
        </div>
      )}
    </div>
  );
};

export default Paywall;
