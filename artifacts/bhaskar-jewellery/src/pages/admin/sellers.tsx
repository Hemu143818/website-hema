import { useState } from "react";
import { AdminLayout } from "./layout";
import { useListAdminSellers, getListAdminSellersQueryKey, useCreateAdminSeller, useUpdateAdminSeller } from "@workspace/api-client-react";
import { Store, Plus, Search, CheckCircle2, XCircle, Loader2, Phone, Mail, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminSellers() {
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // New Seller Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [shopName, setShopName] = useState("");

  const { data: sellers, isLoading } = useListAdminSellers({
    query: { 
      queryKey: getListAdminSellersQueryKey(),
      refetchInterval: 10000 
    }
  });

  const createSeller = useCreateAdminSeller({
    mutation: {
      onSuccess: () => {
        toast({ title: "Seller Created", description: "New showroom counter account has been registered." });
        queryClient.invalidateQueries();
        setIsAddOpen(false);
        setName("");
        setEmail("");
        setPassword("");
        setPhone("");
        setShopName("");
      },
      onError: (err: any) => {
        toast({ title: "Creation Failed", description: err?.message || "Email may already exist.", variant: "destructive" });
      }
    }
  });

  const updateSeller = useUpdateAdminSeller({
    mutation: {
      onSuccess: () => {
        toast({ title: "Updated", description: "Seller account status updated." });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSeller.mutate({
      data: {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        shopName: shopName.trim() || undefined,
      }
    });
  };

  const handleToggleStatus = (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    updateSeller.mutate({
      id,
      data: { status: newStatus as any }
    });
  };

  const filteredSellers = sellers?.filter((s: any) => {
    return !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.shopName && s.shopName.toLowerCase().includes(search.toLowerCase())) ||
      (s.phone && s.phone.includes(search));
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              Showroom Counter Sellers
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage authorised showroom sellers, counter representatives, and account credentials.
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-primary text-primary-foreground font-semibold px-4 py-2 text-xs uppercase tracking-wider rounded-xs flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Create Seller Account
          </button>
        </div>

        {/* Toolbar */}
        <div className="bg-background border border-border p-3 rounded-xs flex items-center justify-between gap-4 shadow-xs">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, counter..."
              className="pl-9 text-xs h-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Registered Sellers: <strong className="text-foreground">{sellers?.length || 0}</strong>
          </div>
        </div>

        {/* Sellers Table */}
        <div className="bg-background border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredSellers && filteredSellers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Counter / Shop Name</th>
                    <th className="p-3.5">Seller Name</th>
                    <th className="p-3.5">Contact Details</th>
                    <th className="p-3.5">Registered Date</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Access Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredSellers.map((seller: any) => (
                    <tr key={seller.id} className="hover:bg-accent/30 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
                            <Store className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-foreground block">
                              {seller.shopName || `${seller.name}'s Showroom Counter`}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: #{seller.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 font-medium text-foreground">
                        {seller.name}
                      </td>
                      <td className="p-3.5">
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {seller.email}
                        </div>
                        {seller.phone && (
                          <div className="text-muted-foreground font-mono flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" /> {seller.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-muted-foreground">
                        {new Date(seller.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs ${
                          seller.status === "active"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-red-500/15 text-red-700 dark:text-red-300"
                        }`}>
                          {seller.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleToggleStatus(seller.id, seller.status)}
                          disabled={updateSeller.isPending}
                          className={`px-3 py-1 text-[10px] uppercase font-bold rounded-xs transition-colors ${
                            seller.status === "active"
                              ? "border border-border text-muted-foreground hover:text-destructive"
                              : "bg-emerald-600 hover:bg-emerald-500 text-white"
                          }`}
                        >
                          {seller.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-muted-foreground">
              No seller accounts found.
            </div>
          )}
        </div>
      </div>

      {/* Create Seller Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md bg-card border border-border p-6">
          <form onSubmit={handleCreateSubmit}>
            <DialogHeader className="mb-4">
              <DialogTitle className="font-serif text-xl font-bold flex items-center gap-2 text-foreground">
                <Store className="w-5 h-5 text-amber-500" /> Register Showroom Counter Seller
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Create a login account for showroom counter staff with access to inventory, live rates, and pre-orders.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              <div>
                <Label htmlFor="sName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Seller / Representative Name *
                </Label>
                <Input
                  id="sName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hemanth Kumar"
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <Label htmlFor="sShop" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Showroom Counter / Shop Name
                </Label>
                <Input
                  id="sShop"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Gold Bridal Counter #1"
                  className="text-xs"
                />
              </div>

              <div>
                <Label htmlFor="sEmail" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Login Email Address *
                </Label>
                <Input
                  id="sEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seller@bhaskarjewellery.com"
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <Label htmlFor="sPass" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Account Password *
                </Label>
                <Input
                  id="sPass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="text-xs font-mono"
                />
              </div>

              <div>
                <Label htmlFor="sPhone" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Phone Number
                </Label>
                <Input
                  id="sPhone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <DialogFooter className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 border border-border text-xs uppercase tracking-wider font-semibold rounded-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createSeller.isPending}
                className="bg-primary text-primary-foreground font-bold px-6 py-2 text-xs uppercase tracking-wider rounded-xs flex items-center gap-1.5"
              >
                {createSeller.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Create Seller</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
