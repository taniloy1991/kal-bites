import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, Crown, Search, UserCheck, UserX, CheckCircle, XCircle, Clock, ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ─── Types ───
interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  subscription_status: string;
  daily_calorie_target: number;
  created_at: string;
}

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

interface FoodItem {
  id: string;
  name: string;
  name_en: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
}

// ─── Users Tab ───
const UsersTab = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select("id, user_id, name, subscription_status, daily_calorie_target, created_at")
      .order("created_at", { ascending: false });
    if (data) setUsers(data);
    setLoading(false);
  };

  const filtered = search.trim()
    ? users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()))
    : users;

  const toggleSub = async (p: UserProfile) => {
    const newStatus = p.subscription_status === "premium" ? "free" : "premium";
    setProcessing(p.user_id);
    const { error } = await supabase.from("profiles").update({ subscription_status: newStatus }).eq("user_id", p.user_id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); }
    else { toast({ title: newStatus === "premium" ? "✅ প্রিমিয়াম দেওয়া হয়েছে" : "❌ ফ্রি করা হয়েছে" }); fetchUsers(); }
    setProcessing(null);
  };

  if (loading) return <div className="flex justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">মোট {users.length} জন | প্রিমিয়াম: {users.filter(u => u.subscription_status === "premium").length}</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="নাম দিয়ে সার্চ..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>নাম</TableHead>
            <TableHead>স্ট্যাটাস</TableHead>
            <TableHead>অ্যাকশন</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium text-sm">{p.name || "—"}</TableCell>
                <TableCell>
                  {p.subscription_status === "premium"
                    ? <Badge className="bg-amber-600 text-white text-xs"><Crown className="h-3 w-3 mr-1" />প্রো</Badge>
                    : <Badge variant="secondary" className="text-xs">ফ্রি</Badge>}
                </TableCell>
                <TableCell>
                  <Button size="sm" className="h-7 text-xs gap-1" variant={p.subscription_status === "premium" ? "destructive" : "default"} disabled={processing === p.user_id} onClick={() => toggleSub(p)}>
                    {p.subscription_status === "premium" ? <><UserX className="h-3 w-3" />ফ্রি</> : <><UserCheck className="h-3 w-3" />প্রো</>}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// ─── Payments Tab ───
const PaymentsTab = () => {
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => { fetchPayments(); }, []);

  const fetchPayments = async () => {
    setLoading(true);
    const { data } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
    if (data) setPayments(data);
    setLoading(false);
  };

  const handleAction = async (payment: Payment, action: "approved" | "rejected") => {
    setProcessing(payment.id);
    try {
      const { error } = await supabase.from("payments").update({ status: action }).eq("id", payment.id);
      if (error) throw error;
      if (action === "approved") {
        await supabase.from("profiles").update({ subscription_status: "premium" }).eq("user_id", payment.user_id);
      }
      if (action === "rejected") {
        await supabase.from("profiles").update({ subscription_status: "free" }).eq("user_id", payment.user_id);
      }
      toast({ title: action === "approved" ? "✅ অনুমোদিত" : "❌ প্রত্যাখ্যাত", description: `TrxID: ${payment.transaction_id}` });
      fetchPayments();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally { setProcessing(null); }
  };

  if (loading) return <div className="flex justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">মোট {payments.length}টি | পেন্ডিং: {payments.filter(p => p.status === "pending").length}</p>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>TrxID</TableHead>
            <TableHead>bKash</TableHead>
            <TableHead>স্ট্যাটাস</TableHead>
            <TableHead>অ্যাকশন</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {payments.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.transaction_id}</TableCell>
                <TableCell className="font-mono text-xs">{p.bkash_number}</TableCell>
                <TableCell>
                  {p.status === "approved" ? <Badge className="bg-green-600 text-white text-xs">অনুমোদিত</Badge>
                    : p.status === "rejected" ? <Badge variant="destructive" className="text-xs">প্রত্যাখ্যাত</Badge>
                    : <Badge variant="secondary" className="text-xs"><Clock className="mr-1 h-3 w-3" />পেন্ডিং</Badge>}
                </TableCell>
                <TableCell>
                  {p.status === "pending" ? (
                    <div className="flex gap-1">
                      <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700" disabled={processing === p.id} onClick={() => handleAction(p, "approved")}>
                        <CheckCircle className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="destructive" className="h-7 text-xs" disabled={processing === p.id} onClick={() => handleAction(p, "rejected")}>
                        <XCircle className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : <span className="text-xs text-muted-foreground">সম্পন্ন</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// ─── Food Items Tab ───
const FoodItemsTab = () => {
  const { toast } = useToast();
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", name_en: "", category: "ভাত/রুটি", calories: "", protein: "0", carbs: "0", fat: "0", serving: "1 সার্ভিং" });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase.from("food_items").select("*").order("name");
    if (data) setItems(data);
    setLoading(false);
  };

  const filtered = search.trim()
    ? items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.name_en.toLowerCase().includes(search.toLowerCase()))
    : items;

  const handleAdd = async () => {
    if (!form.name || !form.calories) { toast({ title: "নাম ও ক্যালোরি আবশ্যক", variant: "destructive" }); return; }
    const { error } = await supabase.from("food_items").insert({
      name: form.name, name_en: form.name_en || form.name, category: form.category,
      calories: Number(form.calories), protein: Number(form.protein), carbs: Number(form.carbs), fat: Number(form.fat), serving: form.serving,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); }
    else { toast({ title: "✅ খাবার যোগ হয়েছে" }); setShowForm(false); setForm({ name: "", name_en: "", category: "ভাত/রুটি", calories: "", protein: "0", carbs: "0", fat: "0", serving: "1 সার্ভিং" }); fetchItems(); }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("food_items").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "🗑️ মুছে ফেলা হয়েছে" }); fetchItems(); }
  };

  if (loading) return <div className="flex justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">মোট {items.length}টি খাবার</p>
        <Button size="sm" className="h-8 gap-1" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-3 w-3" />{showForm ? "বাতিল" : "নতুন খাবার"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="space-y-2 pt-4">
            <Input placeholder="খাবারের নাম (বাংলা)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="h-9" />
            <Input placeholder="English name (optional)" value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} className="h-9" />
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="ক্যালোরি" type="number" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })} className="h-9" />
              <Input placeholder="ক্যাটাগরি" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="h-9" />
            </div>
            <Button size="sm" className="w-full" onClick={handleAdd}>যোগ করুন</Button>
          </CardContent>
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="খাবার সার্চ..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>নাম</TableHead>
            <TableHead>ক্যালোরি</TableHead>
            <TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {filtered.slice(0, 50).map(item => (
              <TableRow key={item.id}>
                <TableCell className="text-sm">{item.name}</TableCell>
                <TableCell className="text-sm">{item.calories}</TableCell>
                <TableCell>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filtered.length > 50 && <p className="text-xs text-center text-muted-foreground py-2">আরও {filtered.length - 50}টি আইটেম...</p>}
      </div>
    </div>
  );
};

// ─── Main Admin Panel ───
const AdminPanel = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      setIsAdmin(!!data);
    });
  }, [user]);

  if (authLoading || isAdmin === null) {
    return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background px-4 pt-6 pb-28">
      <div className="flex items-center gap-3 mb-4">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate("/profile")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold">অ্যাডমিন প্যানেল</h1>
        </div>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="users" className="text-xs">👥 ইউজার</TabsTrigger>
          <TabsTrigger value="payments" className="text-xs">💰 পেমেন্ট</TabsTrigger>
          <TabsTrigger value="foods" className="text-xs">🍛 খাবার</TabsTrigger>
        </TabsList>

        <TabsContent value="users"><UsersTab /></TabsContent>
        <TabsContent value="payments"><PaymentsTab /></TabsContent>
        <TabsContent value="foods"><FoodItemsTab /></TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
