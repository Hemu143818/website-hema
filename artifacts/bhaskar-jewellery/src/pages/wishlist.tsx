import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useGetWishlist, useRemoveFromWishlist, useAddToCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { Heart, ShoppingBag, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Wishlist() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wishlist, isLoading } = useGetWishlist({
    query: { queryKey: getGetWishlistQueryKey() },
  });

  const removeItem = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      },
    },
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: "Item added to your cart." });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <div className="w-20 h-20 border border-border rounded-full flex items-center justify-center">
          <Heart className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-serif mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground text-sm">Save your favourite pieces to revisit them later.</p>
        </div>
        <Link href="/gold" className="bg-primary text-primary-foreground px-8 py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors">
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="mb-10">
        <span className="text-xs tracking-[0.4em] uppercase text-primary">Saved</span>
        <h1 className="text-3xl md:text-4xl font-serif mt-1">Your Wishlist</h1>
        <p className="text-muted-foreground text-sm mt-1">{wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {wishlist.map((item, idx) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.05 }}
              className="group relative flex flex-col bg-card border border-transparent hover:border-border/50 transition-colors overflow-hidden"
            >
              <Link href={`/product/${item.product.id}`} className="relative aspect-[4/5] bg-muted/20 p-4 flex items-center justify-center overflow-hidden">
                <img
                  src={item.product.images?.[0] || "/images/gold-ring.png"}
                  alt={item.product.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    removeItem.mutate({ productId: item.product.id });
                  }}
                  disabled={removeItem.isPending}
                  className="absolute top-3 right-3 bg-background/80 backdrop-blur p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Link>

              <div className="p-4 flex flex-col gap-1">
                <span className="text-xs text-muted-foreground tracking-wider uppercase">{item.product.category}</span>
                <Link href={`/product/${item.product.id}`}>
                  <h3 className="font-serif text-base hover:text-primary transition-colors">{item.product.name}</h3>
                </Link>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-medium">₹{item.product.price.toLocaleString("en-IN")}</span>
                  <span className="text-xs text-muted-foreground">{item.product.weightGrams}g</span>
                </div>
                <button
                  onClick={() => {
                    const sessionId = localStorage.getItem("bj_session_id") || undefined;
                    addToCart.mutate({ data: { productId: item.product.id, quantity: 1, sessionId } });
                  }}
                  disabled={!item.product.available || addToCart.isPending}
                  className="mt-3 flex items-center justify-center gap-2 border border-border py-2.5 text-xs tracking-wider uppercase hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {item.product.available ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
