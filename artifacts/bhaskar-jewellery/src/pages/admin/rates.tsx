import { useState, useEffect } from "react";
import { AdminLayout } from "./layout";
import { useGetRates, useUpdateRates, useUpdateRatePermissions } from "@workspace/api-client-react";
import { TrendingUp, Save, Loader2, Sparkles, ShieldCheck, Lock, Unlock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminRates() {
  const { data: rates, isLoading } = useGetRates();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [gold22k, setGold22k] = useState("7250");
  const [gold24k, setGold24k] = useState("7910");
  const [silver1g, setSilver1g] = useState("95");
  const [silver10g, setSilver10g] = useState("950");
  const [silver1kg, setSilver1kg] = useState("95000");
  const [sellerRateEditAllowed, setSellerRateEditAllowed] = useState(true);

  useEffect(() => {
    if (rates) {
      setGold22k(String(rates.goldRate22k));
      setGold24k(String(rates.goldRate24k));
      setSilver1g(String(rates.silverRate1g));
      setSilver10g(String(rates.silverRate10g));
      setSilver1kg(String(rates.silverRate1kg));
      setSellerRateEditAllowed(rates.sellerRateEditAllowed);
    }
  }, [rates]);

  const updateRates = useUpdateRates({
    mutation: {
      onSuccess: () => {
        toast({ title: "Rates Updated", description: "Showroom rates have been saved and applied storewide." });
        queryClient.invalidateQueries();
      },
      onError: (err: any) => {
        toast({ title: "Failed to update", description: err?.message || "Error saving rates.", variant: "destructive" });
      }
    }
  });

  const updatePermissions = useUpdateRatePermissions({
    mutation: {
      onSuccess: (data) => {
        toast({ 
          title: "Permissions Updated", 
          description: data.sellerRateEditAllowed ? "Sellers can now update rates." : "Seller rate editing is locked." 
        });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    updateRates.mutate({
      data: {
        goldRate22k: parseFloat(gold22k) || 7250,
        goldRate24k: parseFloat(gold24k) || 7910,
        silverRate1g: parseFloat(silver1g) || 95,
        silverRate10g: parseFloat(silver10g) || 950,
        silverRate1kg: parseFloat(silver1kg) || 95000,
      }
    });
  };

  const handleToggleSellerPermission = (allowed: boolean) => {
    setSellerRateEditAllowed(allowed);
    updatePermissions.mutate({
      data: { sellerRateEditAllowed: allowed }
    });
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Master Gold & Silver Rates Control
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Centrally manage showroom precious metal rates, dynamic catalogue price calculations, and seller rate edit access.
          </p>
        </div>

        {/* Seller Permissions Card */}
        <div className="bg-background border border-border p-5 rounded-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              {sellerRateEditAllowed ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5 text-amber-500" />}
            </div>
            <div>
              <h3 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                Seller Rate Edit Permission
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {sellerRateEditAllowed 
                  ? "Sellers are permitted to update today's live rates from their seller portals." 
                  : "Rate editing is locked strictly to Head Administrator."}
              </p>
            </div>
          </div>

          <Switch 
            checked={sellerRateEditAllowed}
            onCheckedChange={handleToggleSellerPermission}
            disabled={updatePermissions.isPending}
          />
        </div>

        {/* Rates Form */}
        <form onSubmit={handleSaveRates} className="bg-background border border-border p-6 rounded-xs space-y-6 shadow-xs">
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> Gold Showroom Rates (per gram)
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="g22k" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Gold 22K (916 Hallmarked) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="g22k"
                    type="number"
                    value={gold22k}
                    onChange={(e) => setGold22k(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="g24k" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Gold 24K (Pure 999) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="g24k"
                    type="number"
                    value={gold24k}
                    onChange={(e) => setGold24k(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-neutral-400" /> Silver Showroom Rates (92.5 / 999)
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="s1g" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 1 Gram *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s1g"
                    type="number"
                    value={silver1g}
                    onChange={(e) => setSilver1g(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="s10g" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 10 Grams *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s10g"
                    type="number"
                    value={silver10g}
                    onChange={(e) => setSilver10g(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="s1kg" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 1 Kilogram (Bar) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s1kg"
                    type="number"
                    value={silver1kg}
                    onChange={(e) => setSilver1kg(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={updateRates.isPending}
              className="bg-primary text-primary-foreground font-bold px-8 py-2.5 text-xs uppercase tracking-wider rounded-xs flex items-center gap-2 transition-colors hover:bg-primary/90"
            >
              {updateRates.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save & Publish Showroom Rates</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
