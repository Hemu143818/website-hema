import { useState, useEffect } from "react";
import { SellerLayout } from "./layout";
import { useGetRates, useUpdateRates } from "@workspace/api-client-react";
import { TrendingUp, Save, Loader2, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function SellerRates() {
  const { data: rates, isLoading } = useGetRates();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [gold22k, setGold22k] = useState("7250");
  const [gold24k, setGold24k] = useState("7910");
  const [silver1g, setSilver1g] = useState("95");
  const [silver10g, setSilver10g] = useState("950");
  const [silver1kg, setSilver1kg] = useState("95000");

  useEffect(() => {
    if (rates) {
      setGold22k(String(rates.goldRate22k));
      setGold24k(String(rates.goldRate24k));
      setSilver1g(String(rates.silverRate1g));
      setSilver10g(String(rates.silverRate10g));
      setSilver1kg(String(rates.silverRate1kg));
    }
  }, [rates]);

  const updateRates = useUpdateRates({
    mutation: {
      onSuccess: () => {
        toast({ title: "Rates Updated", description: "Today's showroom metal rates are updated across the website." });
        queryClient.invalidateQueries();
      },
      onError: (err: any) => {
        toast({ 
          title: "Update Not Permitted", 
          description: err?.message || "Admin has currently locked seller rate editing.", 
          variant: "destructive" 
        });
      }
    }
  });

  const handleSave = (e: React.FormEvent) => {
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

  return (
    <SellerLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Update Today's Metal Rates
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Setting the showroom rates updates all catalogue price calculations and the live header ticker.
          </p>
        </div>

        {rates?.sellerRateEditAllowed === false && (
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xs flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
            <span>Rate modification is currently locked by the Head Administrator. Contact admin to request permissions.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="bg-card border border-border p-6 rounded-xs space-y-5 shadow-xs">
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> Gold Rates (per gram)
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="g22" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Gold 22K (916 Standard) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="g22"
                    type="number"
                    value={gold22k}
                    onChange={(e) => setGold22k(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="g24" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Gold 24K (Pure Gold) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="g24"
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
              <Sparkles className="w-4 h-4 text-neutral-400" /> Silver Rates (92.5 / Fine)
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="s1" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 1 Gram *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s1"
                    type="number"
                    value={silver1g}
                    onChange={(e) => setSilver1g(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="s10" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 10 Grams *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s10"
                    type="number"
                    value={silver10g}
                    onChange={(e) => setSilver10g(e.target.value)}
                    required
                    className="pl-7 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="s1k" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Silver 1 Kilogram *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">₹</span>
                  <Input
                    id="s1k"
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
              disabled={updateRates.isPending || rates?.sellerRateEditAllowed === false}
              className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-8 py-2.5 text-xs uppercase tracking-wider rounded-xs flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              {updateRates.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save & Publish Rates</span>
            </button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
}
