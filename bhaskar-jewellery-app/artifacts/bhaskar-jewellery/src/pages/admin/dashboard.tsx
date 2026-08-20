import { motion } from "framer-motion";
import { Link } from "wouter";
import { useGetAdminDashboard } from "@workspace/api-client-react";
import { Package, ShoppingBag, Users, Star, TrendingUp, ArrowRight, Loader2, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function AdminDashboard() {
  const { isAdmin } = useAuth();
  const { data: stats, isLoading } = useGetAdminDashboard({ query: { enabled: isAdmin } });

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-serif mb-2">Access Denied</h2>
        <p className="text-muted-foreground text-sm">You don't have permission to view this page.</p>
        <Link href="/" className="mt-6 text-primary hover:underline text-sm">Go Home</Link>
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

  const cards = [
    { label: "Total Products", value: stats?.totalProducts ?? 0, icon: Package, color: "text-blue-500", href: "/admin/products" },
    { label: "Total Orders", value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: "text-green-500", href: "/admin/orders" },
    { label: "Total Customers", value: stats?.totalUsers ?? 0, icon: Users, color: "text-purple-500", href: "/admin/users" },
    { label: "Avg. Rating", value: stats?.averageRating ? `${Number(stats.averageRating).toFixed(1)}/5` : "N/A", icon: Star, color: "text-yellow-500", href: "/admin/reviews" },
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <span className="text-xs tracking-[0.4em] uppercase text-primary">Admin</span>
          <h1 className="text-3xl md:text-4xl font-serif mt-1">Dashboard</h1>
        </div>
        <Link href="/admin/products" className="flex items-center gap-2 text-sm border border-border px-4 py-2 hover:border-primary hover:text-primary transition-colors">
          Manage Products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {cards.map(({ label, value, icon: Icon, color, href }, idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link href={href} className="block p-6 border border-border bg-card hover:border-primary/50 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <Icon className={`w-6 h-6 ${color}`} />
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-3xl font-light font-serif mb-1">{value}</p>
              <p className="text-xs text-muted-foreground tracking-wider uppercase">{label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Revenue */}
      {stats?.totalRevenue != null && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-6 border border-primary/30 bg-primary/5"
          >
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <p className="text-xs tracking-widest uppercase text-primary">Total Revenue</p>
            </div>
            <p className="text-4xl font-serif font-light">₹{Number(stats.totalRevenue).toLocaleString("en-IN")}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="p-6 border border-border bg-card"
          >
            <p className="text-xs tracking-widest uppercase text-muted-foreground mb-4">Quick Actions</p>
            <div className="flex flex-col gap-3">
              <Link href="/admin/products" className="text-sm flex items-center gap-2 hover:text-primary transition-colors">
                <Package className="w-4 h-4" /> Add / Edit Products
              </Link>
              <Link href="/admin/orders" className="text-sm flex items-center gap-2 hover:text-primary transition-colors">
                <ShoppingBag className="w-4 h-4" /> Manage Orders
              </Link>
              <Link href="/admin/reviews" className="text-sm flex items-center gap-2 hover:text-primary transition-colors">
                <Star className="w-4 h-4" /> Manage Reviews
              </Link>
            </div>
          </motion.div>
        </div>
      )}

      {/* Recent Orders */}
      {stats?.recentOrders && stats.recentOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-serif mb-6">Recent Orders</h2>
          <div className="border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  {["Order #", "Customer", "Total", "Status", "Date"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs tracking-wider uppercase text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order: any) => (
                  <tr key={order.id} className="border-t border-border hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 font-medium">#{order.id}</td>
                    <td className="px-4 py-3 text-muted-foreground">{order.user?.name || "Guest"}</td>
                    <td className="px-4 py-3">₹{Number(order.totalAmount).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full capitalize">{order.status}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
