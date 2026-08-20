import { motion } from "framer-motion";
import { Link } from "wouter";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Package, ChevronRight, Loader2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const statusColors: Record<string, string> = {
  pending: "text-yellow-500 bg-yellow-500/10",
  confirmed: "text-blue-500 bg-blue-500/10",
  processing: "text-purple-500 bg-purple-500/10",
  shipped: "text-cyan-500 bg-cyan-500/10",
  delivered: "text-green-500 bg-green-500/10",
  cancelled: "text-red-500 bg-red-500/10",
};

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { data: orders, isLoading } = useListOrders({
    query: {
      queryKey: getListOrdersQueryKey(),
      enabled: isAuthenticated,
    }
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <div className="w-20 h-20 border border-border rounded-full flex items-center justify-center">
          <Package className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-serif mb-2">Sign in to view orders</h2>
          <p className="text-muted-foreground text-sm">Track your order history and manage returns.</p>
        </div>
        <Link href="/login" className="bg-primary text-primary-foreground px-8 py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors">
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <div className="w-20 h-20 border border-border rounded-full flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-serif mb-2">No orders yet</h2>
          <p className="text-muted-foreground text-sm">Place your first order and it will appear here.</p>
        </div>
        <Link href="/gold" className="bg-primary text-primary-foreground px-8 py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="mb-10">
        <span className="text-xs tracking-[0.4em] uppercase text-primary">Account</span>
        <h1 className="text-3xl md:text-4xl font-serif mt-1">Your Orders</h1>
        <p className="text-muted-foreground text-sm mt-1">{orders.length} {orders.length === 1 ? "order" : "orders"} placed</p>
      </div>

      <div className="space-y-4">
        {orders.map((order, idx) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="border border-border bg-card p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-sm">Order #{order.id}</span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium uppercase tracking-wider ${statusColors[order.status] || "text-muted-foreground bg-muted"}`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">₹{order.totalAmount.toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground uppercase">{order.status}</p>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border-t border-border/50 pt-4 space-y-3">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-muted/20 flex-shrink-0 overflow-hidden">
                      <img
                        src={item.product?.images?.[0] || "/images/gold-ring.png"}
                        alt={item.product?.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product?.name || "Product"}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ₹{item.price?.toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {order.shippingAddress && (
              <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/50">
                <span className="font-medium text-foreground/60">Ship to:</span> {order.shippingAddress}
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
