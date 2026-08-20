import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAddToCart, useAddToWishlist } from "@workspace/api-client-react";
import { Heart, ShoppingBag, Sparkles, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to Cart", description: `${product.name} added to your cart.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to Wishlist", description: `${product.name} saved.` });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sessionId = localStorage.getItem("bj_session_id") || undefined;
    addToCart.mutate({ data: { productId: product.id, quantity: 1, sessionId } });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToWishlist.mutate({ data: { productId: product.id } });
  };

  const defaultImage = product.images?.[0] || `/images/${product.metal}-ring.png`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative flex flex-col bg-card hover:shadow-md transition-all duration-300 rounded-xs overflow-hidden border border-border/70 hover:border-primary/50"
    >
      <Link href={`/product/${product.id}`} className="relative aspect-square overflow-hidden bg-neutral-50 dark:bg-neutral-900/50 p-4 flex items-center justify-center">
        {/* Purity & New Tag */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {product.isNewArrival && (
            <span className="text-[9px] tracking-wider uppercase bg-primary text-primary-foreground font-semibold px-2 py-0.5 shadow-xs">
              New Arrival
            </span>
          )}
          {product.purity && (
            <span className="text-[9px] tracking-wider uppercase bg-black/75 text-amber-300 font-semibold px-2 py-0.5 backdrop-blur-xs">
              {product.purity}
            </span>
          )}
        </div>

        <img 
          src={defaultImage} 
          alt={product.name}
          className="w-full h-full object-contain object-center group-hover:scale-106 transition-transform duration-500"
        />
        
        {/* Quick action buttons */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex justify-center items-center gap-2">
          <button 
            onClick={handleAddToCart}
            disabled={!product.available || addToCart.isPending}
            className="flex items-center gap-1.5 bg-white text-neutral-900 text-xs font-semibold px-3.5 py-1.5 shadow-sm hover:bg-amber-400 transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
          <button 
            onClick={handleAddToWishlist}
            disabled={addToWishlist.isPending}
            className="bg-white/90 text-neutral-900 p-1.5 hover:text-red-600 transition-colors"
            title="Add to Wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
      </Link>
      
      <div className="p-4 flex flex-col justify-between flex-1 bg-card">
        <div>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground uppercase tracking-wider mb-1">
            <span>{product.category}</span>
            <span className="font-medium text-foreground/80">{product.weightGrams}g</span>
          </div>

          <Link href={`/product/${product.id}`} className="block">
            <h3 className="font-serif text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-1 mb-1.5">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="pt-2 border-t border-border/40 mt-2 flex items-center justify-between">
          <div>
            <div className="text-base font-serif font-bold text-foreground">
              ₹{product.price.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-muted-foreground">
              Includes hallmarking
            </div>
          </div>

          <Link 
            href={`/product/${product.id}`}
            className="text-[11px] tracking-wider uppercase font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-amber-500" /> Pre-Order
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
