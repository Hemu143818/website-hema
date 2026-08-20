import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Store, Package, Calendar, Sparkles, TrendingUp, Boxes, MessageSquare, ArrowLeft, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function SellerLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, isSeller, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isSeller && !isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">Access Restricted</h1>
        <p className="text-xs text-muted-foreground mb-6">
          This portal is reserved for registered Bhaskar Jewellery showroom sellers and staff.
        </p>
        <Link href="/login" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-6 py-2.5">
          Sign In to Seller Account
        </Link>
      </div>
    );
  }

  const navItems = [
    { label: "Dashboard", href: "/seller", icon: Store },
    { label: "My Products", href: "/seller/products", icon: Package },
    { label: "Showroom Pre-Orders", href: "/seller/pre-orders", icon: Calendar },
    { label: "Inventory Stock", href: "/seller/inventory", icon: Boxes },
    { label: "Today's Metal Rates", href: "/seller/rates", icon: TrendingUp },
    { label: "Customer Inquiries", href: "/messages", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Seller Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border p-5 shrink-0 flex flex-col justify-between">
        <div>
          <div className="pb-4 mb-6 border-b border-border">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Store className="w-4 h-4" /> Seller Portal
            </div>
            <h2 className="font-serif text-lg font-bold text-foreground truncate">
              {user?.shopName || user?.name || "Showroom Counter"}
            </h2>
            <span className="text-[10px] text-muted-foreground block truncate">
              {user?.email}
            </span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-xs transition-colors",
                    isActive
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-border">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Main Showroom
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
