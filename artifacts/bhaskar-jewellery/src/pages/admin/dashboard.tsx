import { AdminLayout } from "./layout";
import { useGetAdminDashboard, getGetAdminDashboardQueryKey, useGetRates, useUpdatePreOrderStatus } from "@workspace/api-client-react";
import { Link } from "wouter";
import { 
  Package, 
  ShoppingBag, 
  Users, 
  Store, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Loader2, 
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminDashboard({
    query: { 
      queryKey: getGetAdminDashboardQueryKey(),
      refetchInterval: 8000 
    }
  });
  const { data: rates } = useGetRates();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateStatus = useUpdatePreOrderStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "Status Updated", description: "Pre-order status updated." });
        queryClient.invalidateQueries();
      }
    }
  });

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-xs">Pending</span>;
      case "confirmed":
        return <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-xs">Confirmed</span>;
      case "ready_for_collection":
        return <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-xs flex items-center gap-1 font-semibold"><Sparkles className="w-3 h-3" /> Ready</span>;
      case "collected":
        return <span className="bg-neutral-500/15 text-neutral-700 dark:text-neutral-300 px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-xs">Collected</span>;
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              Executive Showroom Overview
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Master administration portal for products, showroom pre-orders, live rates, sellers, and customer accounts.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/admin/products"
              className="bg-primary text-primary-foreground font-semibold px-4 py-2 text-xs uppercase tracking-wider transition-colors rounded-xs flex items-center gap-1.5"
            >
              <Package className="w-3.5 h-3.5" /> Manage Catalogue
            </Link>
            <Link
              href="/admin/rates"
              className="bg-background border border-border text-foreground font-semibold px-4 py-2 text-xs uppercase tracking-wider hover:bg-accent transition-colors rounded-xs flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5 text-primary" /> Live Rates
            </Link>
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <Link href="/admin/products" className="bg-background border border-border p-4 rounded-xs hover:border-primary/50 transition-colors shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Products</span>
              <Package className="w-4 h-4 text-primary" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.totalProducts ?? 0}</div>
            <span className="text-[9px] text-muted-foreground">Catalog items</span>
          </Link>

          <Link href="/admin/pre-orders" className="bg-background border border-border p-4 rounded-xs hover:border-primary/50 transition-colors shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Pre-Orders</span>
              <Calendar className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.activePreOrders ?? 0}</div>
            <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold">{stats?.pendingPreOrders ?? 0} pending pickup</span>
          </Link>

          <Link href="/admin/pre-orders?status=collected" className="bg-background border border-border p-4 rounded-xs hover:border-primary/50 transition-colors shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Collected</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.collectedPreOrders ?? 0}</div>
            <span className="text-[9px] text-muted-foreground">Completed in store</span>
          </Link>

          <Link href="/admin/sellers" className="bg-background border border-border p-4 rounded-xs hover:border-primary/50 transition-colors shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Sellers</span>
              <Store className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.totalSellers ?? 0}</div>
            <span className="text-[9px] text-muted-foreground">Counter managers</span>
          </Link>

          <Link href="/admin/users" className="bg-background border border-border p-4 rounded-xs hover:border-primary/50 transition-colors shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Customers</span>
              <Users className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.totalCustomers ?? 0}</div>
            <span className="text-[9px] text-muted-foreground">Registered patrons</span>
          </Link>

          <div className="bg-background border border-border p-4 rounded-xs shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Online Orders</span>
              <ShoppingBag className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">{stats?.totalOrders ?? 0}</div>
            <span className="text-[9px] text-muted-foreground">Direct checkouts</span>
          </div>
        </div>

        {/* Live Rates Banner */}
        <div className="bg-neutral-900 text-white p-5 rounded-xs border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Master Rates Control
            </span>
            <div className="flex flex-wrap items-center gap-6 mt-2 text-xs">
              <div>Gold 22K (916): <strong className="text-amber-300 font-serif text-sm">₹{rates ? rates.goldRate22k.toLocaleString("en-IN") : "7,250"}</strong>/g</div>
              <div>Gold 24K: <strong className="text-white font-serif text-sm">₹{rates ? rates.goldRate24k.toLocaleString("en-IN") : "7,910"}</strong>/g</div>
              <div>Silver: <strong className="text-white font-serif text-sm">₹{rates ? rates.silverRate1g.toLocaleString("en-IN") : "95"}</strong>/g</div>
              <div className="text-neutral-400">
                Seller Rate Edit: <strong className={rates?.sellerRateEditAllowed ? "text-emerald-400" : "text-amber-400"}>{rates?.sellerRateEditAllowed ? "Allowed" : "Admin Locked"}</strong>
              </div>
            </div>
          </div>
          <Link
            href="/admin/rates"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-4 py-2 text-xs uppercase tracking-wider rounded-xs shrink-0"
          >
            Configure Rates & Permissions
          </Link>
        </div>

        {/* Recent Pre-Orders Table */}
        <div className="bg-background border border-border rounded-xs overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-base text-foreground">
                Recent Showroom Pre-Order Bookings
              </h3>
              <p className="text-[11px] text-muted-foreground">Showing latest physical showroom pickups booked by patrons.</p>
            </div>
            <Link href="/admin/pre-orders" className="text-xs text-primary hover:underline flex items-center gap-1">
              All Pre-Orders <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.recentPreOrders && stats.recentPreOrders.length > 0 ? (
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
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {stats.recentPreOrders.map((order: any) => (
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
              No recent pre-orders booked yet.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
