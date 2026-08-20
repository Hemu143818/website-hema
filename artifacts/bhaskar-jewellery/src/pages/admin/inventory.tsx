import { useState } from "react";
import { AdminLayout } from "./layout";
import { useGetAdminInventory, useUpdateAdminInventoryStock } from "@workspace/api-client-react";
import { Boxes, Save, Loader2, Search, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminInventory() {
  const [search, setSearch] = useState("");
  const { data: inventory, isLoading } = useGetAdminInventory();
  const [stockUpdates, setStockUpdates] = useState<Record<number, number>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateStock = useUpdateAdminInventoryStock({
    mutation: {
      onSuccess: () => {
        toast({ title: "Inventory Saved", description: "Stock count updated in central showroom database." });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleStockChange = (productId: number, val: number) => {
    setStockUpdates(prev => ({ ...prev, [productId]: Math.max(0, val) }));
  };

  const handleSave = (productId: number) => {
    const newStock = stockUpdates[productId];
    if (newStock === undefined) return;

    updateStock.mutate({
      productId,
      data: {
        stockCount: newStock,
        available: newStock > 0,
      }
    });
  };

  const filteredItems = inventory?.filter((item: any) => {
    return !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      (item.sellerName && item.sellerName.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Global Showroom Inventory Control
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Master overview and real-time stock adjuster across all showroom counters and categories.
          </p>
        </div>

        {/* Search */}
        <div className="bg-background border border-border p-3 rounded-xs flex items-center justify-between gap-4 shadow-xs">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by piece, counter or category..."
              className="pl-9 text-xs h-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Catalogue Items: <strong className="text-foreground">{inventory?.length || 0}</strong>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-background border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredItems && filteredItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Piece Name</th>
                    <th className="p-3.5">Showroom Counter / Seller</th>
                    <th className="p-3.5">Metal & Category</th>
                    <th className="p-3.5">Weight</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Direct Adjust</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredItems.map((item: any) => {
                    const currentVal = stockUpdates[item.id] !== undefined ? stockUpdates[item.id] : item.stockCount;
                    const hasChanged = stockUpdates[item.id] !== undefined && stockUpdates[item.id] !== item.stockCount;

                    return (
                      <tr key={item.id} className="hover:bg-accent/30 transition-colors">
                        <td className="p-3.5 font-semibold text-foreground">
                          {item.name}
                          <span className="text-[10px] text-muted-foreground block font-mono">ID: #{item.id}</span>
                        </td>
                        <td className="p-3.5">
                          <span className="flex items-center gap-1.5 text-foreground font-medium">
                            <Store className="w-3.5 h-3.5 text-amber-500" />
                            {item.sellerName || "Head Showroom Counter"}
                          </span>
                        </td>
                        <td className="p-3.5 text-muted-foreground">
                          <span className="capitalize font-medium text-foreground">{item.metal}</span> • {item.category}
                        </td>
                        <td className="p-3.5 font-mono">
                          {item.weightGrams}g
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
                            onClick={() => handleSave(item.id)}
                            disabled={!hasChanged || updateStock.isPending}
                            className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-xs flex items-center gap-1 ml-auto transition-colors ${
                              hasChanged 
                                ? "bg-primary text-primary-foreground hover:bg-primary/90" 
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
    </AdminLayout>
  );
}
