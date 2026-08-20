import { Link } from "wouter";
import { ShoppingCart, Heart, User as UserIcon, Menu, X, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const sessionId = typeof window !== "undefined" ? localStorage.getItem("bj_session_id") || undefined : undefined;
  
  // Create session id if doesn't exist
  useEffect(() => {
    if (!localStorage.getItem("bj_session_id")) {
      localStorage.setItem("bj_session_id", Math.random().toString(36).substring(2, 15));
    }
  }, []);

  const { data: cart } = useGetCart({
    query: {
      queryKey: getGetCartQueryKey(),
    }
  });

  const cartItemsCount = (Array.isArray(cart) ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0);

  const NavLinks = () => (
    <>
      <Link href="/gold" className="text-sm font-medium tracking-widest uppercase hover:text-primary transition-colors">Gold</Link>
      <Link href="/silver" className="text-sm font-medium tracking-widest uppercase hover:text-primary transition-colors">Silver</Link>
      <Link href="/contact" className="text-sm font-medium tracking-widest uppercase hover:text-primary transition-colors">Contact</Link>
      {isAdmin && <Link href="/admin" className="text-sm font-medium tracking-widest uppercase text-primary hover:text-primary/80 transition-colors">Admin</Link>}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30">
      <header className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 border-b",
        scrolled ? "bg-background/80 backdrop-blur-md border-border/50 py-3" : "bg-background border-transparent py-5"
      )}>
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          
          <div className="flex items-center gap-6">
            <button className="md:hidden" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <nav className="hidden md:flex items-center gap-8">
              <NavLinks />
            </nav>
          </div>

          <Link href="/" className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="font-serif text-2xl md:text-3xl font-bold tracking-wider text-primary">BHASKAR</span>
            <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mt-1">Jewellery</span>
          </Link>

          <div className="flex items-center gap-4 md:gap-6">
            <Link href="/wishlist" className="hover:text-primary transition-colors">
              <Heart className="w-5 h-5" />
            </Link>
            <Link href="/login" className="hover:text-primary transition-colors">
              <UserIcon className="w-5 h-5" />
            </Link>
            <Link href="/cart" className="hover:text-primary transition-colors relative">
              <ShoppingCart className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </Link>
          </div>

        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-3/4 max-w-sm bg-background z-50 p-6 shadow-2xl border-r md:hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex flex-col">
                  <span className="font-serif text-xl font-bold tracking-wider text-primary">BHASKAR</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex flex-col gap-6">
                <NavLinks />
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 pt-[80px]">
        {children}
      </main>

      <footer className="bg-card border-t mt-20">
        <div className="container mx-auto px-4 md:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-wider text-primary">BHASKAR</span>
                <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mt-1">Jewellery</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Crafting timeless elegance since 1995. Every piece is a testament to our commitment to luxury and perfection.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium mb-6 uppercase tracking-wider text-sm">Shop</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><Link href="/gold" className="hover:text-primary transition-colors">Gold Jewellery</Link></li>
                <li><Link href="/silver" className="hover:text-primary transition-colors">Silver Jewellery</Link></li>
                <li><Link href="/collections" className="hover:text-primary transition-colors">Collections</Link></li>
                <li><Link href="/new-arrivals" className="hover:text-primary transition-colors">New Arrivals</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-6 uppercase tracking-wider text-sm">Customer Care</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                <li><Link href="/shipping" className="hover:text-primary transition-colors">Shipping & Returns</Link></li>
                <li><Link href="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
                <li><Link href="/size-guide" className="hover:text-primary transition-colors">Size Guide</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-6 uppercase tracking-wider text-sm">Connect</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>+91 79936 54636</span>
                </li>
                <li><a href="#" className="hover:text-primary transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border/50 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Bhaskar Jewellery. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Button */}
      <a 
        href="https://wa.me/917993654636" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform hover:shadow-xl"
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
        </svg>
      </a>
    </div>
  );
}
