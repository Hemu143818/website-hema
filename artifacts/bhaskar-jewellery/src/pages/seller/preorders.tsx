import { useState } from "react";
import { SellerLayout } from "./layout";
import { useListSellerPreOrders, getListSellerPreOrdersQueryKey, useUpdatePreOrderStatus } from "@workspace/api-client-react";
import { Calendar, Search, CheckCircle2, Clock, Sparkles, XCircle, Loader2, Phone, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function SellerPreOrders() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: preOrders, isLoading } = useListSellerPreOrders({
    query: { 
      queryKey: getListSellerPreOrdersQueryKey(),
      refetchInterval: 8000 
    }
  });

  const updateStatus = useUpdatePreOrderStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "Status Updated", description: "Pre-order status updated successfully." });
        queryClient.invalidateQueries();
      },
      onError: (err: any) => {
        toast({ title: "Failed to update", description: err?.message || "Error updating status.", variant: "destructive" });
      }
    }
  });

  const handleUpdate = (id: number, status: any) => {
    updateStatus.mutate({ id, data: { status } });
  };

  const filteredOrders = preOrders?.filter((order: any) => {
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesSearch = !search || 
      order.preOrderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      order.productName.toLowerCase().includes(search.toLowerCase()) ||
      order.customerPhone.includes(search);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-1 text-[10px] uppercase font-bold rounded-xs">Pending</span>;
      case "confirmed":
        return <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2.5 py-1 text-[10px] uppercase font-bold rounded-xs">Confirmed</span>;
      case "ready_for_collection":
        return <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-[10px] uppercase font-bold rounded-xs flex items-center gap-1"><Sparkles className="w-3 h-3" /> Ready for Pickup</span>;
      case "collected":
        return <span className="bg-neutral-500/15 text-neutral-700 dark:text-neutral-300 px-2.5 py-1 text-[10px] uppercase font-bold rounded-xs">Collected</span>;
      case "cancelled":
        return <span className="bg-red-500/15 text-red-700 dark:text-red-300 px-2.5 py-1 text-[10px] uppercase font-bold rounded-xs">Cancelled</span>;
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              Showroom Pre-Order Management
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Verify customer pre-orders, prepare pieces for counter pickup, and mark items collected.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-card border border-border p-4 rounded-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Pre-Order ID, Name, Phone..."
              className="pl-9 text-xs h-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-background border border-border p-1 rounded-xs">
            {["all", "pending", "confirmed", "ready_for_collection", "collected"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors rounded-xs ${
                  statusFilter === st ? "bg-amber-500 text-neutral-950" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Pre-Orders Table */}
        <div className="bg-card border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : filteredOrders && filteredOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Pre-Order Number</th>
                    <th className="p-3.5">Customer Details</th>
                    <th className="p-3.5">Jewellery Piece</th>
                    <th className="p-3.5">Collection Date</th>
                    <th className="p-3.5">Locked Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-accent/30 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-primary block">
                          {order.preOrderNumber}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-foreground">{order.customerName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-primary" /> {order.customerPhone}
                        </div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {order.customerEmail}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          {order.productImage && (
                            <img src={order.productImage} alt="" className="w-8 h-8 object-contain bg-background border border-border p-0.5 rounded-xs shrink-0" />
                          )}
                          <div>
                            <span className="font-medium text-foreground block">{order.productName}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Qty: {order.quantity} • {order.weightGrams}g ({order.purity || "22K"})
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1 font-semibold text-foreground">
                          <Calendar className="w-3.5 h-3.5 text-primary" /> {order.collectionDate}
                        </div>
                        {order.notes && (
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 max-w-[150px] truncate" title={order.notes}>
                            Note: {order.notes}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 font-serif font-bold text-foreground">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3.5">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="p-3.5 text-right space-x-1.5">
                        {order.status === "pending" && (
                          <button
                            onClick={() => handleUpdate(order.id, "confirmed")}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] uppercase font-bold rounded-xs"
                          >
                            Confirm
                          </button>
                        )}
                        {order.status === "confirmed" && (
                          <button
                            onClick={() => handleUpdate(order.id, "ready_for_collection")}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] uppercase font-bold rounded-xs"
                          >
                            Mark Ready
                          </button>
                        )}
                        {order.status === "ready_for_collection" && (
                          <button
                            onClick={() => handleUpdate(order.id, "collected")}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] uppercase font-bold rounded-xs"
                          >
                            Mark Collected
                          </button>
                        )}
                        {order.status !== "collected" && order.status !== "cancelled" && (
                          <button
                            onClick={() => handleUpdate(order.id, "cancelled")}
                            disabled={updateStatus.isPending}
                            className="px-2 py-1 border border-border text-muted-foreground hover:text-destructive text-[10px] uppercase font-semibold rounded-xs"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-muted-foreground">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50 text-amber-500" />
              <p className="font-semibold text-foreground">No pre-orders matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
