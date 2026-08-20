import { useState } from "react";
import { SellerLayout } from "./layout";
import { useGetSellerInventory, useUpdateProduct } from "@workspace/api-client-react";
import { Boxes, Save, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function SellerInventory() {
  const { data: inventory, isLoading } = useGetSellerInventory();
  const [stockUpdates, setStockUpdates] = useState<Record<number, number>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Stock Saved", description: "Inventory count updated in showroom DB." });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleStockChange = (productId: number, newStock: number) => {
    setStockUpdates(prev => ({ ...prev, [productId]: Math.max(0, newStock) }));
  };

  const handleSaveStock = (productId: number) => {
    const newStock = stockUpdates[productId];
    if (newStock === undefined) return;

    updateProduct.mutate({
      id: productId,
      data: {
        stockCount: newStock,
        available: newStock > 0,
      }
    });
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Counter Inventory Control
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Quickly adjust in-stock quantities for your showroom display pieces.
          </p>
        </div>

        <div className="bg-card border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : inventory && inventory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Piece Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Weight & Purity</th>
                    <th className="p-3.5">Showroom Price</th>
                    <th className="p-3.5">Current Stock</th>
                    <th className="p-3.5">Adjust Quantity</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {inventory.map((item: any) => {
                    const currentVal = stockUpdates[item.id] !== undefined ? stockUpdates[item.id] : item.stockCount;
                    const hasChanged = stockUpdates[item.id] !== undefined && stockUpdates[item.id] !== item.stockCount;

                    return (
                      <tr key={item.id} className="hover:bg-accent/30 transition-colors">
                        <td className="p-3.5 font-semibold text-foreground">
                          {item.name}
                        </td>
                        <td className="p-3.5 text-muted-foreground">
                          {item.category} ({item.metal})
                        </td>
                        <td className="p-3.5 font-mono">
                          {item.weightGrams}g • {item.purity || "22K"}
                        </td>
                        <td className="p-3.5 font-serif font-bold">
                          ₹{item.price.toLocaleString("en-IN")}
                        </td>
                        <td className="p-3.5">
                          <span className={`font-mono font-bold ${item.stockCount > 0 ? "text-emerald-600" : "text-destructive"}`}>
                            {item.stockCount} in stock
                          </span>
                        </td>
                        <td className="p-3.5">
                          <Input
                            type="number"
                            min="0"
                            value={currentVal}
                            onChange={(e) => handleStockChange(item.id, parseInt(e.target.value, 10) || 0)}
                            className="w-24 h-8 text-xs font-mono font-bold"
                          />
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => handleSaveStock(item.id)}
                            disabled={!hasChanged || updateProduct.isPending}
                            className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-xs flex items-center gap-1 ml-auto transition-colors ${
                              hasChanged 
                                ? "bg-amber-500 hover:bg-amber-400 text-neutral-950" 
                                : "border border-border text-muted-foreground opacity-50 cursor-not-allowed"
                            }`}
                          >
                            <Save className="w-3.5 h-3.5" /> Save
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-muted-foreground">
              No inventory items found.
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
