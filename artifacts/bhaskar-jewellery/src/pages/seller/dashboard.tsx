import { SellerLayout } from "./layout";
import { 
  useGetSellerDashboard, 
  getGetSellerDashboardQueryKey, 
  useListSellerPreOrders, 
  getListSellerPreOrdersQueryKey, 
  useGetRates, 
  useUpdatePreOrderStatus 
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  Package, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Plus, 
  AlertCircle,
  Loader2,
  ChevronRight,
  Boxes
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function SellerDashboard() {
  const { data: dashboard, isLoading: isDashboardLoading } = useGetSellerDashboard({
    query: {
      queryKey: getGetSellerDashboardQueryKey(),
      refetchInterval: 10000,
    }
  });

  const { data: preOrders, isLoading: isOrdersLoading } = useListSellerPreOrders({
    query: {
      queryKey: getListSellerPreOrdersQueryKey(),
      refetchInterval: 8000,
    }
  });

  const { data: rates } = useGetRates();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateStatus = useUpdatePreOrderStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "Status Updated", description: "Pre-order status updated successfully." });
        queryClient.invalidateQueries();
      }
    }
  });

  if (isDashboardLoading || isOrdersLoading) {
    return (
      <SellerLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      </SellerLayout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs">Pending</span>;
      case "confirmed":
        return <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs">Confirmed</span>;
      case "ready_for_collection":
        return <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs font-semibold">Ready for Pickup</span>;
      case "collected":
        return <span className="bg-neutral-500/15 text-neutral-700 dark:text-neutral-300 px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs">Collected</span>;
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  const recentPreOrders = preOrders?.slice(0, 5) || [];

  return (
    <SellerLayout>
      <div className="space-y-8">
        {/* Header and Quick Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              Seller Counter Dashboard
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage your counter inventory, inspect showroom pre-orders, and monitor live rates.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/seller/products/new"
              className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-4 py-2 text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 rounded-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Item
            </Link>
            <Link
              href="/seller/rates"
              className="bg-card border border-border text-foreground font-semibold px-4 py-2 text-xs uppercase tracking-wider hover:bg-accent transition-colors flex items-center gap-1.5 rounded-xs"
            >
              <TrendingUp className="w-3.5 h-3.5 text-primary" /> Update Rates
            </Link>
          </div>
        </div>

        {/* KPI Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border p-5 rounded-xs shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">My Products</span>
              <Package className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">
              {dashboard?.myProducts ?? 0}
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
              {dashboard?.availableProducts ?? 0} active in stock
            </span>
          </div>

          <div className="bg-card border border-border p-5 rounded-xs shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Pending Pre-Orders</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-amber-600 dark:text-amber-400">
              {dashboard?.pendingPreOrders ?? 0}
            </div>
            <span className="text-[10px] text-muted-foreground">
              Awaiting showroom confirmation
            </span>
          </div>

          <div className="bg-card border border-border p-5 rounded-xs shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Ready for Collection</span>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">
              {dashboard?.readyForCollection ?? 0}
            </div>
            <span className="text-[10px] text-muted-foreground">
              Prepared for customer pickup
            </span>
          </div>

          <div className="bg-card border border-border p-5 rounded-xs shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Completed Pre-Orders</span>
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">
              {dashboard?.collectedPreOrders ?? 0}
            </div>
            <span className="text-[10px] text-muted-foreground">
              Collected at counter
            </span>
          </div>
        </div>

        {/* Live Rates Card */}
        <div className="bg-neutral-900 text-white p-5 rounded-xs border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live Showroom Rates Applied
            </span>
            <div className="flex flex-wrap items-center gap-6 mt-2 text-xs">
              <div>Gold 22K (916): <strong className="text-amber-300 font-serif text-sm">₹{rates ? rates.goldRate22k.toLocaleString("en-IN") : "7,250"}</strong>/g</div>
              <div>Gold 24K: <strong className="text-white font-serif text-sm">₹{rates ? rates.goldRate24k.toLocaleString("en-IN") : "7,910"}</strong>/g</div>
              <div>Silver: <strong className="text-white font-serif text-sm">₹{rates ? rates.silverRate1g.toLocaleString("en-IN") : "95"}</strong>/g</div>
            </div>
          </div>
          <Link
            href="/seller/rates"
            className="bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold px-4 py-2 text-xs uppercase tracking-wider rounded-xs shrink-0"
          >
            Adjust Rates
          </Link>
        </div>

        {/* Recent Pre-Orders Table */}
        <div className="bg-card border border-border rounded-xs overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-serif font-bold text-base text-foreground">
              Recent Showroom Pre-Orders
            </h3>
            <Link href="/seller/pre-orders" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All Pre-Orders <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentPreOrders && recentPreOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Pre-Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Jewellery Piece</th>
                    <th className="p-3.5">Collection Date</th>
                    <th className="p-3.5">Total Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {recentPreOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-accent/30 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-primary">
                        {order.preOrderNumber}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-foreground">{order.customerName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{order.customerPhone}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-foreground">{order.productName}</div>
                        <div className="text-[10px] text-muted-foreground">{order.weightGrams}g ({order.purity || "22K"})</div>
                      </td>
                      <td className="p-3.5 font-medium text-foreground">
                        {order.collectionDate}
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
                            onClick={() => updateStatus.mutate({ id: order.id, data: { status: "confirmed" } })}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-blue-600 text-white text-[10px] uppercase font-bold rounded-xs hover:bg-blue-500"
                          >
                            Confirm
                          </button>
                        )}
                        {order.status === "confirmed" && (
                          <button
                            onClick={() => updateStatus.mutate({ id: order.id, data: { status: "ready_for_collection" } })}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] uppercase font-bold rounded-xs hover:bg-emerald-500"
                          >
                            Ready
                          </button>
                        )}
                        {order.status === "ready_for_collection" && (
                          <button
                            onClick={() => updateStatus.mutate({ id: order.id, data: { status: "collected" } })}
                            disabled={updateStatus.isPending}
                            className="px-2.5 py-1 bg-neutral-800 text-white text-[10px] uppercase font-bold rounded-xs hover:bg-neutral-700"
                          >
                            Collected
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No recent pre-orders for this counter.
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
