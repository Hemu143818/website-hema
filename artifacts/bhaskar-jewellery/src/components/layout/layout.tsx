import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User as UserIcon, Menu, X, MessageSquare, ShieldCheck, Store, Sparkles, ChevronDown, LogOut, Clock, MapPin, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart, getGetCartQueryKey, useGetRates, useListConversations, getListConversationsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { isAuthenticated, isAdmin, isSeller, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Ensure unique session id
  useEffect(() => {
    if (!localStorage.getItem("bj_session_id")) {
      localStorage.setItem("bj_session_id", "bj_sess_" + Math.random().toString(36).substring(2, 12));
    }
  }, []);

  const { data: rates } = useGetRates();
  const { data: cart } = useGetCart({
    query: {
      queryKey: getGetCartQueryKey(),
    }
  });

  const { data: conversations } = useListConversations({
    query: {
      queryKey: getListConversationsQueryKey(),
      enabled: isAuthenticated,
      refetchInterval: 10000,
    }
  });

  const cartItemsCount = cart?.reduce((acc: number, item: any) => acc + item.quantity, 0) || 0;
  const unreadMessagesCount = conversations?.reduce((acc: number, c: any) => acc + (c.unreadCount || 0), 0) || 0;

  const NavLinks = () => (
    <>
      <Link href="/" className={cn("text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:text-primary", location === "/" ? "text-primary font-semibold" : "text-foreground/80")}>
        Home
      </Link>
      <Link href="/gold" className={cn("text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:text-primary", location.startsWith("/gold") ? "text-primary font-semibold" : "text-foreground/80")}>
        Gold Jewellery
      </Link>
      <Link href="/silver" className={cn("text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:text-primary", location.startsWith("/silver") ? "text-primary font-semibold" : "text-foreground/80")}>
        Silver Jewellery
      </Link>
      <Link href="/my-pre-orders" className={cn("text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:text-primary flex items-center gap-1", location === "/my-pre-orders" ? "text-primary font-semibold" : "text-foreground/80")}>
        <Sparkles className="w-3 h-3 text-amber-500" /> Pre-Orders
      </Link>
      <Link href="/contact" className={cn("text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:text-primary", location === "/contact" ? "text-primary font-semibold" : "text-foreground/80")}>
        Showroom
      </Link>
      {isSeller && (
        <Link href="/seller" className="text-xs font-semibold tracking-[0.15em] uppercase text-amber-600 dark:text-amber-400 hover:text-amber-500 transition-colors flex items-center gap-1">
          <Store className="w-3.5 h-3.5" /> Seller Portal
        </Link>
      )}
      {isAdmin && (
        <Link href="/admin" className="text-xs font-semibold tracking-[0.15em] uppercase text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Admin Portal
        </Link>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20">
      {/* Live Metal Rates Ticker Bar */}
      <div className="bg-neutral-900 text-neutral-200 border-b border-neutral-800 text-[11px] py-1.5 px-4">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold tracking-wider uppercase text-[10px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Showroom Rates
            </span>
            <span className="text-neutral-400">|</span>
            <span>
              Gold 22K (916): <strong className="text-white">₹{rates ? rates.goldRate22k.toLocaleString("en-IN") : "7,250"}</strong>/g
            </span>
            <span>
              Gold 24K: <strong className="text-white">₹{rates ? rates.goldRate24k.toLocaleString("en-IN") : "7,910"}</strong>/g
            </span>
            <span>
              Silver: <strong className="text-white">₹{rates ? rates.silverRate1g.toLocaleString("en-IN") : "95"}</strong>/g
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-neutral-400 text-[10px] tracking-wider">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-400" /> Showroom Hours: 10:00 AM - 8:30 PM</span>
            <span>•</span>
            <span className="text-amber-300">Showroom Collection Available for All Online Pre-Orders</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className={cn(
        "sticky top-0 w-full z-50 transition-all duration-200 border-b bg-background/95 backdrop-blur-md",
        scrolled ? "border-border/80 shadow-xs py-3.5" : "border-border/40 py-4"
      )}>
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          
          <div className="flex items-center gap-6">
            <button 
              className="md:hidden p-1 text-foreground hover:text-primary" 
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <nav className="hidden md:flex items-center gap-7">
              <NavLinks />
            </nav>
          </div>

          <Link href="/" className="flex flex-col items-center group">
            <span className="font-serif text-2xl md:text-3xl font-bold tracking-[0.18em] text-primary transition-transform group-hover:scale-102">
              BHASKAR
            </span>
            <span className="text-[9px] tracking-[0.35em] uppercase text-muted-foreground -mt-1 font-medium">
              Jewellery Showroom
            </span>
          </Link>

          <div className="flex items-center gap-3.5 md:gap-5">
            <Link href="/wishlist" className="p-2 text-foreground/80 hover:text-primary transition-colors" title="Wishlist">
              <Heart className="w-5 h-5" />
            </Link>

            <Link href="/messages" className="p-2 text-foreground/80 hover:text-primary transition-colors relative" title="Messages">
              <MessageSquare className="w-5 h-5" />
              {unreadMessagesCount > 0 && (
                <span className="absolute top-1 right-1 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {unreadMessagesCount}
                </span>
              )}
            </Link>

            <Link href="/cart" className="p-2 text-foreground/80 hover:text-primary transition-colors relative" title="Shopping Cart">
              <ShoppingBag className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-1 bg-primary text-primary-foreground text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* User Account Menu */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1.5 p-1.5 rounded-full border border-border/70 hover:border-primary/60 transition-colors focus:outline-hidden">
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold font-serif uppercase">
                    {user?.name?.charAt(0) || "U"}
                  </div>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm bg-primary/10 text-primary w-fit">
                        Role: {user?.role}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {isAdmin && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer font-medium text-primary">
                          <ShieldCheck className="w-4 h-4 mr-2" /> Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/admin/products" className="cursor-pointer">
                          Products Management
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/admin/pre-orders" className="cursor-pointer">
                          Pre-Orders Manager
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/admin/rates" className="cursor-pointer">
                          Gold & Silver Rates
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {isSeller && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/seller" className="cursor-pointer font-medium text-amber-600 dark:text-amber-400">
                          <Store className="w-4 h-4 mr-2" /> Seller Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/seller/products" className="cursor-pointer">
                          My Jewellery Products
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/seller/pre-orders" className="cursor-pointer">
                          Showroom Pre-Orders
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/seller/rates" className="cursor-pointer">
                          Update Today's Rates
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  <DropdownMenuItem asChild>
                    <Link href="/my-pre-orders" className="cursor-pointer">
                      <Sparkles className="w-4 h-4 mr-2 text-amber-500" /> My Pre-Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages" className="cursor-pointer">
                      <MessageSquare className="w-4 h-4 mr-2" /> Messages & Chat
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/cart" className="cursor-pointer">
                      <ShoppingBag className="w-4 h-4 mr-2" /> My Cart
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link 
                href="/login" 
                className="text-xs uppercase tracking-wider font-semibold border border-primary/40 px-3.5 py-1.5 rounded-none hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-1.5"
              >
                <UserIcon className="w-3.5 h-3.5" /> Sign In
              </Link>
            )}
          </div>

        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-4/5 max-w-sm bg-card z-50 p-6 shadow-2xl border-r border-border md:hidden flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex justify-between items-center pb-6 mb-6 border-b border-border/60">
                  <div className="flex flex-col">
                    <span className="font-serif text-xl font-bold tracking-wider text-primary">BHASKAR</span>
                    <span className="text-[9px] tracking-widest uppercase text-muted-foreground">Showroom</span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1">
                    <X className="w-6 h-6 text-foreground" />
                  </button>
                </div>

                <nav className="flex flex-col gap-5">
                  <div onClick={() => setIsMobileMenuOpen(false)}>
                    <NavLinks />
                  </div>
                </nav>
              </div>

              <div className="pt-6 border-t border-border text-xs text-muted-foreground space-y-2">
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-primary" /> +91 79936 54636</p>
                <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-primary" /> Main Showroom Bazaar, Hyderabad</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Page Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Luxury Showroom Footer */}
      <footer className="bg-card border-t border-border/70 mt-20">
        <div className="container mx-auto px-4 md:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-[0.15em] text-primary">BHASKAR</span>
                <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground font-medium">Jewellery Showroom</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A legacy of master craftsmanship and hallmarked purity. Offering transparent gold and silver rates, custom bridal orders, and seamless in-showroom collections.
              </p>
              <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                ✓ 100% BIS Hallmarked 22K/24K Gold & 925 Silver
              </div>
            </div>
            
            <div>
              <h4 className="font-serif font-semibold mb-4 tracking-wider text-sm uppercase text-foreground">Showroom Collections</h4>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li><Link href="/gold" className="hover:text-primary transition-colors">Gold Necklaces & Sets</Link></li>
                <li><Link href="/gold?category=Chains" className="hover:text-primary transition-colors">Traditional Kasu & Gold Chains</Link></li>
                <li><Link href="/gold?category=Bangles" className="hover:text-primary transition-colors">Heritage Gold Bangles & Kadas</Link></li>
                <li><Link href="/silver" className="hover:text-primary transition-colors">92.5 Sterling Silver Collection</Link></li>
                <li><Link href="/my-pre-orders" className="hover:text-primary transition-colors">Showroom Pre-Order Bookings</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif font-semibold mb-4 tracking-wider text-sm uppercase text-foreground">Pre-Order & Policies</h4>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li><Link href="/my-pre-orders" className="hover:text-primary transition-colors">How Showroom Pre-Order Works</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">Showroom Pickup Guidelines</Link></li>
                <li><span className="text-foreground/70">Certificate & Purity Guarantee</span></li>
                <li><span className="text-foreground/70">Lifetime Cleaning & Maintenance</span></li>
                <li><span className="text-foreground/70">Transparent Weight & Making Formula</span></li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif font-semibold mb-4 tracking-wider text-sm uppercase text-foreground">Showroom Information</h4>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>Bhaskar Jewellery Showroom, Main Market Street, Hyderabad, India</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  <span>+91 79936 54636</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary shrink-0" />
                  <span>Open All 7 Days: 10:00 AM – 8:30 PM</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border/50 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Bhaskar Jewellery. All rights reserved. BIS Hallmarked Showroom.</p>
            <div className="flex gap-4">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Hallmark Verification</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
