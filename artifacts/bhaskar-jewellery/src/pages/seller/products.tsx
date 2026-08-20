import { useState } from "react";
import { SellerLayout } from "./layout";
import { useListProducts, useDeleteProduct, useUpdateProduct, getListProductsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Plus, Search, Edit2, Trash2, CheckCircle2, XCircle, Loader2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";

export default function SellerProducts() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListProducts({
    sellerId: user?.id,
    search: search.trim() || undefined,
    limit: 100,
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product Deleted", description: "The jewellery item has been removed." });
        queryClient.invalidateQueries();
      }
    }
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Updated", description: "Product availability updated." });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from the showroom catalog?`)) {
      deleteProduct.mutate({ id });
    }
  };

  const handleToggleAvailable = (id: number, currentAvailable: boolean) => {
    updateProduct.mutate({
      id,
      data: { available: !currentAvailable }
    });
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              My Jewellery Items
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage your counter pieces, adjust weights, update making charges, and manage availability.
            </p>
          </div>

          <Link
            href="/seller/products/new"
            className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-4 py-2 text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 rounded-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add New Item
          </Link>
        </div>

        {/* Search Toolbar */}
        <div className="bg-card border border-border p-3 rounded-xs flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by jewellery name..."
              className="pl-9 text-xs h-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Total Pieces: <strong className="text-foreground">{data?.products.length || 0}</strong>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-card border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : data?.products && data.products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Piece</th>
                    <th className="p-3.5">Metal & Category</th>
                    <th className="p-3.5">Purity</th>
                    <th className="p-3.5">Net Weight</th>
                    <th className="p-3.5">Showroom Price</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Availability</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {data.products.map((product) => (
                    <tr key={product.id} className="hover:bg-accent/30 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img 
                            src={product.images?.[0] || `/images/${product.metal}-ring.png`} 
                            alt=""
                            className="w-10 h-10 object-contain bg-background border border-border p-1 rounded-xs shrink-0" 
                          />
                          <div>
                            <span className="font-semibold text-foreground block">{product.name}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: #{product.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="capitalize font-medium text-foreground">{product.metal}</span>
                        <span className="text-[10px] text-muted-foreground block">{product.category}</span>
                      </td>
                      <td className="p-3.5 font-medium text-foreground">
                        {product.purity || "22K 916"}
                      </td>
                      <td className="p-3.5 font-mono font-medium text-foreground">
                        {product.weightGrams}g
                      </td>
                      <td className="p-3.5 font-serif font-bold text-foreground">
                        ₹{product.price.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3.5">
                        <span className={`font-mono font-bold ${product.stockCount > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                          {product.stockCount} in stock
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => handleToggleAvailable(product.id, product.available)}
                          disabled={updateProduct.isPending}
                          className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs flex items-center gap-1 transition-colors ${
                            product.available 
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" 
                              : "bg-neutral-500/15 text-neutral-600 dark:text-neutral-400"
                          }`}
                        >
                          {product.available ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{product.available ? "Active" : "Hidden"}</span>
                        </button>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <Link
                          href={`/seller/products/edit/${product.id}`}
                          className="inline-flex p-1.5 text-muted-foreground hover:text-primary transition-colors"
                          title="Edit Piece"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deleteProduct.isPending}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete Piece"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-muted-foreground">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50 text-amber-500" />
              <p className="font-semibold text-foreground">No jewellery items registered under your counter.</p>
              <p className="mt-1">Click "Add New Item" to create your first showroom design.</p>
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
