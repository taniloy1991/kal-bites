import { useNavigate } from "react-router-dom";
import { Crown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePremium } from "@/hooks/usePremium";

interface PremiumGateProps {
  children: React.ReactNode;
  feature: string;
}

const PremiumGate = ({ children, feature }: PremiumGateProps) => {
  const { isPremium, loading } = usePremium();
  const navigate = useNavigate();

  if (loading) return null;

  if (isPremium) return <>{children}</>;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <Lock className="h-10 w-10 text-primary" />
      </div>
      <h2 className="text-xl font-bold">প্রিমিয়াম ফিচার</h2>
      <p className="text-sm text-muted-foreground max-w-xs">
        <strong>{feature}</strong> ব্যবহার করতে প্রিমিয়াম সাবস্ক্রিপশন প্রয়োজন।
      </p>
      <Button className="gap-2" onClick={() => navigate("/paywall")}>
        <Crown className="h-4 w-4" /> প্রিমিয়াম আপগ্রেড করুন
      </Button>
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        ফিরে যান
      </Button>
    </div>
  );
};

export default PremiumGate;
