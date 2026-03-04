import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ShieldCheck, Plus, Pencil, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type FoodItem = Tables<"food_items">;

interface FoodForm {
  name: string;
  name_en: string;
  category: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const emptyForm: FoodForm = {
  name: "",
  name_en: "",
  category: "",
  serving: "",
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

const AdminFoodItems = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FoodForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  useEffect(() => {
    if (isAdmin) fetchItems();
  }, [isAdmin]);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("food_items")
      .select("*")
      .order("name", { ascending: true });
    setItems(data || []);
    setLoading(false);
  };

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.name_en.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (item: FoodItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      name_en: item.name_en,
      category: item.category,
      serving: item.serving,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.name_en || !form.category || !form.serving) {
      toast({ title: "সব ফিল্ড পূরণ করুন", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from("food_items")
          .update({
            name: form.name,
            name_en: form.name_en,
            category: form.category,
            serving: form.serving,
            calories: form.calories,
            protein: form.protein,
            carbs: form.carbs,
            fat: form.fat,
          })
          .eq("id", editingId);
        if (error) throw error;
        toast({ title: "✅ খাবার আপডেট হয়েছে" });
      } else {
        const { error } = await supabase.from("food_items").insert({
          name: form.name,
          name_en: form.name_en,
          category: form.category,
          serving: form.serving,
          calories: form.calories,
          protein: form.protein,
          carbs: form.carbs,
          fat: form.fat,
        });
        if (error) throw error;
        toast({ title: "✅ নতুন খাবার যোগ হয়েছে" });
      }
      setDialogOpen(false);
      fetchItems();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const { error } = await supabase.from("food_items").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "🗑️ খাবার মুছে ফেলা হয়েছে" });
      fetchItems();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setDeleting(null);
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

  const FormField = ({ label, name, type = "text" }: { label: string; name: keyof FoodForm; type?: string }) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input
        type={type}
        value={form[name]}
        onChange={(e) =>
          setForm((f) => ({
            ...f,
            [name]: type === "number" ? Number(e.target.value) : e.target.value,
          }))
        }
      />
    </div>
  );

  return (
    <div className="mx-auto min-h-screen max-w-4xl bg-background p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <ShieldCheck className="h-6 w-6 text-primary" />
            অ্যাডমিন - খাবার ম্যানেজমেন্ট
          </CardTitle>
          <p className="text-sm text-muted-foreground">মোট {items.length}টি খাবার</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="খাবার খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={openAdd}>
              <Plus className="mr-1 h-4 w-4" />
              যোগ করুন
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">কোনো খাবার পাওয়া যায়নি</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>নাম</TableHead>
                    <TableHead>Name (EN)</TableHead>
                    <TableHead>ক্যাটেগরি</TableHead>
                    <TableHead>সার্ভিং</TableHead>
                    <TableHead>ক্যালোরি</TableHead>
                    <TableHead>অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.name_en}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>{item.serving}</TableCell>
                      <TableCell>{item.calories}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="h-8" onClick={() => openEdit(item)}>
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-8"
                            disabled={deleting === item.id}
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "খাবার এডিট করুন" : "নতুন খাবার যোগ করুন"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="নাম (বাংলা)" name="name" />
            <FormField label="Name (English)" name="name_en" />
            <FormField label="ক্যাটেগরি" name="category" />
            <FormField label="সার্ভিং" name="serving" />
            <FormField label="ক্যালোরি" name="calories" type="number" />
            <FormField label="প্রোটিন (g)" name="protein" type="number" />
            <FormField label="কার্বস (g)" name="carbs" type="number" />
            <FormField label="ফ্যাট (g)" name="fat" type="number" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>বাতিল</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "সেভ হচ্ছে..." : editingId ? "আপডেট করুন" : "যোগ করুন"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminFoodItems;
