import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  ShieldCheck, 
  Package, 
  Layers, 
  Calendar, 
  TrendingUp, 
  Users, 
  Store, 
  Boxes, 
  MessageSquare, 
  ArrowLeft, 
  ShieldAlert 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">Admin Access Required</h1>
        <p className="text-xs text-muted-foreground mb-6">
          You must be logged in as the Head Administrator (hemanthy770@gmail.com) to access the showroom control panel.
        </p>
        <Link href="/login" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-6 py-2.5">
          Sign In to Admin Account
        </Link>
      </div>
    );
  }

  const navItems = [
    { label: "Overview", href: "/admin", icon: ShieldCheck },
    { label: "Products Management", href: "/admin/products", icon: Package },
    { label: "Showroom Categories", href: "/admin/categories", icon: Layers },
    { label: "Showroom Pre-Orders", href: "/admin/pre-orders", icon: Calendar },
    { label: "Live Metal Rates", href: "/admin/rates", icon: TrendingUp },
    { label: "Seller Accounts", href: "/admin/sellers", icon: Store },
    { label: "Customer Accounts", href: "/admin/users", icon: Users },
    { label: "Global Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Showroom Messages", href: "/messages", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-neutral-900 text-white p-5 shrink-0 flex flex-col justify-between border-r border-neutral-800">
        <div>
          <div className="pb-4 mb-6 border-b border-neutral-800">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> Administration
            </div>
            <h2 className="font-serif text-lg font-bold text-white truncate">
              Bhaskar Showroom
            </h2>
            <span className="text-[10px] text-neutral-400 block truncate">
              {user?.email} (Master Admin)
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
                      ? "bg-primary text-primary-foreground font-bold"
                      : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-neutral-800">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-neutral-400 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto bg-card">
        {children}
      </main>
    </div>
  );
}
