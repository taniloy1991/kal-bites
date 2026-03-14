import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ShieldCheck, Crown, Search, UserCheck, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  subscription_status: string;
  daily_calorie_target: number;
  created_at: string;
}

const AdminUsers = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filtered, setFiltered] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      setIsAdmin(!!data);
    });
  }, [user]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchUsers();
  }, [isAdmin]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(users);
    } else {
      const q = search.toLowerCase();
      setFiltered(users.filter(u => u.name.toLowerCase().includes(q) || u.user_id.includes(q)));
    }
  }, [search, users]);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, user_id, name, subscription_status, daily_calorie_target, created_at")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setUsers(data);
      setFiltered(data);
    }
    setLoading(false);
  };

  const toggleSubscription = async (profile: UserProfile) => {
    const newStatus = profile.subscription_status === "premium" ? "free" : "premium";
    setProcessing(profile.user_id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ subscription_status: newStatus })
        .eq("user_id", profile.user_id);

      if (error) throw error;

      toast({
        title: newStatus === "premium" ? "✅ প্রিমিয়াম একটিভ করা হয়েছে" : "❌ প্রিমিয়াম সরানো হয়েছে",
        description: profile.name || profile.user_id,
      });
      fetchUsers();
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

  return (
    <div className="mx-auto min-h-screen max-w-4xl bg-background p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <ShieldCheck className="h-6 w-6 text-primary" />
            ইউজার ম্যানেজমেন্ট
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            মোট {users.length} জন ইউজার | প্রিমিয়াম: {users.filter(u => u.subscription_status === "premium").length}
          </p>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="নাম দিয়ে সার্চ করুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">কোনো ইউজার পাওয়া যায়নি</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>নাম</TableHead>
                    <TableHead>ক্যালোরি টার্গেট</TableHead>
                    <TableHead>স্ট্যাটাস</TableHead>
                    <TableHead>যোগদান</TableHead>
                    <TableHead>অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name || "—"}</TableCell>
                      <TableCell>{p.daily_calorie_target} cal</TableCell>
                      <TableCell>
                        {p.subscription_status === "premium" ? (
                          <Badge className="bg-amber-600 text-white gap-1">
                            <Crown className="h-3 w-3" /> প্রিমিয়াম
                          </Badge>
                        ) : (
                          <Badge variant="secondary">ফ্রি</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        {new Date(p.created_at).toLocaleDateString("bn-BD")}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          className="h-8 gap-1"
                          variant={p.subscription_status === "premium" ? "destructive" : "default"}
                          disabled={processing === p.user_id}
                          onClick={() => toggleSubscription(p)}
                        >
                          {p.subscription_status === "premium" ? (
                            <><UserX className="h-3 w-3" /> ফ্রি করুন</>
                          ) : (
                            <><UserCheck className="h-3 w-3" /> প্রো দিন</>
                          )}
                        </Button>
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

export default AdminUsers;
