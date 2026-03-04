import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, XCircle, Clock, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Payment {
  id: string;
  user_id: string;
  bkash_number: string;
  transaction_id: string;
  amount: number;
  plan: string;
  status: string;
  created_at: string;
}

const AdminPayments = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const checkAdmin = async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!data);
    };
    checkAdmin();
  }, [user]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchPayments();
  }, [isAdmin]);

  const fetchPayments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setPayments(data);
    setLoading(false);
  };

  const handleAction = async (payment: Payment, action: "approved" | "rejected") => {
    setProcessing(payment.id);
    try {
      const { error: payError } = await supabase
        .from("payments")
        .update({ status: action })
        .eq("id", payment.id);

      if (payError) throw payError;

      if (action === "approved") {
        const { error: profError } = await supabase
          .from("profiles")
          .update({ subscription_status: "premium" })
          .eq("user_id", payment.user_id);
        if (profError) throw profError;
      }

      if (action === "rejected") {
        const { error: profError } = await supabase
          .from("profiles")
          .update({ subscription_status: "free" })
          .eq("user_id", payment.user_id);
        if (profError) throw profError;
      }

      toast({
        title: action === "approved" ? "✅ পেমেন্ট অনুমোদিত" : "❌ পেমেন্ট প্রত্যাখ্যাত",
        description: `TrxID: ${payment.transaction_id}`,
      });
      fetchPayments();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(null);
    }
  };

  if (authLoading || isAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const statusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-600 text-white">অনুমোদিত</Badge>;
      case "rejected":
        return <Badge variant="destructive">প্রত্যাখ্যাত</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />পেন্ডিং</Badge>;
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl bg-background p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <ShieldCheck className="h-6 w-6 text-primary" />
            অ্যাডমিন - পেমেন্ট ম্যানেজমেন্ট
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            মোট {payments.length}টি পেমেন্ট | পেন্ডিং: {payments.filter(p => p.status === "pending").length}
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : payments.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">কোনো পেমেন্ট পাওয়া যায়নি</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>তারিখ</TableHead>
                    <TableHead>bKash নম্বর</TableHead>
                    <TableHead>TrxID</TableHead>
                    <TableHead>পরিমাণ</TableHead>
                    <TableHead>স্ট্যাটাস</TableHead>
                    <TableHead>অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-xs">
                        {new Date(p.created_at).toLocaleDateString("bn-BD")}
                      </TableCell>
                      <TableCell className="font-mono text-sm">{p.bkash_number}</TableCell>
                      <TableCell className="font-mono text-sm">{p.transaction_id}</TableCell>
                      <TableCell>৳{p.amount}</TableCell>
                      <TableCell>{statusBadge(p.status)}</TableCell>
                      <TableCell>
                        {p.status === "pending" ? (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              className="h-8 bg-green-600 hover:bg-green-700"
                              disabled={processing === p.id}
                              onClick={() => handleAction(p, "approved")}
                            >
                              <CheckCircle className="mr-1 h-3 w-3" />
                              অনুমোদন
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-8"
                              disabled={processing === p.id}
                              onClick={() => handleAction(p, "rejected")}
                            >
                              <XCircle className="mr-1 h-3 w-3" />
                              প্রত্যাখ্যান
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">সম্পন্ন</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPayments;
