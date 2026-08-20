import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "wouter";
import { useGetProduct, useAddToCart, useAddToWishlist, useListReviews, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { ShoppingBag, Heart, ChevronRight, Star, Minus, Plus, Loader2, Share2, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading } = useGetProduct(Number(id));
  const { data: reviews } = useListReviews({ productId: Number(id) });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${product?.name} has been added to your cart.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      },
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <h2 className="text-2xl font-serif">Product not found</h2>
        <Link href="/gold" className="text-primary hover:underline underline-offset-4 text-sm">
          Browse our collection
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const mainImage = images[selectedImage] || "/images/gold-ring.png";

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : null;

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-10 tracking-wider uppercase">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/${product.metal}`} className="hover:text-primary transition-colors capitalize">{product.metal}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
        {/* Images */}
        <div className="flex flex-col gap-4">
          <motion.div
            key={selectedImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square bg-card border border-border overflow-hidden flex items-center justify-center p-8"
          >
            <img src={mainImage} alt={product.name} className="w-full h-full object-contain" />
          </motion.div>

          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 border p-2 flex-shrink-0 transition-colors ${
                    selectedImage === idx ? "border-primary" : "border-border hover:border-primary/50"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="space-y-1 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-xs tracking-[0.3em] uppercase text-primary">{product.category}</span>
              {product.isNewArrival && (
                <span className="text-[10px] tracking-wider uppercase bg-primary text-primary-foreground px-2 py-0.5">New</span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-serif">{product.name}</h1>

            {avgRating && (
              <div className="flex items-center gap-2 pt-1">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? "text-primary fill-primary" : "text-muted-foreground"}`} />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">({reviews?.length} reviews)</span>
              </div>
            )}
          </div>

          <div className="text-3xl font-light mb-8 font-serif">
            ₹{product.price.toLocaleString("en-IN")}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8 p-4 border border-border/50 bg-card">
            <div className="text-center">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Purity</p>
              <p className="font-medium text-sm">{product.purity}</p>
            </div>
            <div className="text-center border-x border-border/50">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Weight</p>
              <p className="font-medium text-sm">{product.weightGrams}g</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Metal</p>
              <p className="font-medium text-sm capitalize">{product.metal}</p>
            </div>
          </div>

          <p className="text-muted-foreground text-sm leading-relaxed mb-8">{product.description}</p>

          {/* Quantity + Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-border">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-accent transition-colors">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-6 py-3 text-sm border-x border-border min-w-[60px] text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-3 hover:bg-accent transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-muted-foreground">{product.stockCount} in stock</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  const sessionId = localStorage.getItem("bj_session_id") || undefined;
                  addToCart.mutate({ data: { productId: product.id, quantity, sessionId } });
                }}
                disabled={!product.available || addToCart.isPending}
                className="flex-1 bg-primary text-primary-foreground py-4 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {addToCart.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
                {product.available ? "Add to Cart" : "Out of Stock"}
              </button>
              <button
                onClick={() => addToWishlist.mutate({ data: { productId: product.id } })}
                disabled={addToWishlist.isPending}
                className="border border-border p-4 hover:border-primary hover:text-primary transition-colors"
              >
                <Heart className="w-5 h-5" />
              </button>
              <a
                href={`https://wa.me/917993654636?text=Hi! I'm interested in ${encodeURIComponent(product.name)} (₹${product.price.toLocaleString("en-IN")}). Could you provide more details?`}
                target="_blank"
                rel="noreferrer"
                className="border border-[#25D366] text-[#25D366] p-4 hover:bg-[#25D366] hover:text-white transition-colors flex items-center gap-2 sm:px-6 text-sm tracking-wide"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="hidden sm:inline">Enquire on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="mt-8 space-y-2 text-xs text-muted-foreground">
            <p>✓ BIS Hallmarked & Certified</p>
            <p>✓ Free shipping on orders above ₹50,000</p>
            <p>✓ 30-day easy returns & exchange</p>
            <p>✓ Lifetime cleaning & maintenance</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews && reviews.length > 0 && (
        <div className="mt-20 pt-12 border-t border-border">
          <h2 className="text-2xl font-serif mb-8">Customer Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, idx) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-6 border border-border bg-card"
              >
                <div className="flex gap-0.5 mb-3">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className={`w-4 h-4 ${s <= review.rating ? "text-primary fill-primary" : "text-muted"}`} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic mb-4">"{review.comment}"</p>
                <p className="text-xs font-medium tracking-wider uppercase">{review.reviewerName}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
