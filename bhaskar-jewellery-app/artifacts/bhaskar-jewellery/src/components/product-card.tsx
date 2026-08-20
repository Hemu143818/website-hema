import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAddToCart, useAddToWishlist } from "@workspace/api-client-react";
import { Heart, ShoppingBag } from "lucide-react";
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
        toast({ title: "Added to cart", description: `${product.name} has been added to your cart.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to wishlist", description: `${product.name} has been saved.` });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    const sessionId = localStorage.getItem("bj_session_id") || undefined;
    addToCart.mutate({ data: { productId: product.id, quantity: 1, sessionId } });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    addToWishlist.mutate({ data: { productId: product.id } });
  };

  const defaultImage = product.images?.[0] || `/images/${product.metal}-ring.png`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative flex flex-col bg-card hover:bg-accent/5 transition-colors duration-500 rounded-sm overflow-hidden border border-transparent hover:border-border/50"
    >
      <Link href={`/product/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-muted/20 p-6 flex items-center justify-center">
        {product.isNewArrival && (
          <span className="absolute top-4 left-4 z-10 text-[10px] tracking-wider uppercase bg-primary text-primary-foreground px-2 py-1">
            New
          </span>
        )}
        <img 
          src={defaultImage} 
          alt={product.name}
          className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-700 mix-blend-multiply dark:mix-blend-normal"
        />
        
        {/* Quick actions overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex justify-center gap-2">
          <button 
            onClick={handleAddToCart}
            disabled={!product.available || addToCart.isPending}
            className="flex items-center gap-2 bg-background/90 backdrop-blur text-foreground px-4 py-2 text-sm font-medium shadow-sm hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Add to Cart</span>
          </button>
          <button 
            onClick={handleAddToWishlist}
            disabled={addToWishlist.isPending}
            className="bg-background/90 backdrop-blur text-foreground p-2 shadow-sm hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
      </Link>
      
      <Link href={`/product/${product.id}`} className="p-4 flex flex-col gap-1">
        <span className="text-xs text-muted-foreground tracking-wider uppercase">{product.category}</span>
        <h3 className="font-serif text-lg truncate">{product.name}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm font-medium tracking-wide">₹{product.price.toLocaleString('en-IN')}</span>
          <span className="text-xs text-muted-foreground">{product.weightGrams}g {product.purity}</span>
        </div>
      </Link>
    </motion.div>
  );
}
