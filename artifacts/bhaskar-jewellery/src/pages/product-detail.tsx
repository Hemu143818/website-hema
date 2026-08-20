import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useParams, useLocation } from "wouter";
import { 
  useGetProduct, 
  useAddToCart, 
  useAddToWishlist, 
  useListReviews, 
  useGetRates,
  useCreatePreOrder,
  useStartConversation,
  getGetCartQueryKey, 
  getGetWishlistQueryKey 
} from "@workspace/api-client-react";
import { 
  ShoppingBag, 
  Heart, 
  ChevronRight, 
  Star, 
  Minus, 
  Plus, 
  Loader2, 
  MessageSquare, 
  Sparkles, 
  Calendar, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  // Pre-Order Modal State
  const [isPreOrderOpen, setIsPreOrderOpen] = useState(false);
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");

  // Default collection date to 3 days in future
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 3);
  const [collectionDate, setCollectionDate] = useState(defaultDate.toISOString().split("T")[0]);

  // Pre-order success state
  const [preOrderSuccessData, setPreOrderSuccessData] = useState<any>(null);

  const { data: product, isLoading } = useGetProduct(Number(id));
  const { data: rates } = useGetRates();
  const { data: reviews } = useListReviews({ productId: Number(id) });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to Cart", description: `${product?.name} has been added to your shopping cart.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to Wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      },
    },
  });

  const createPreOrder = useCreatePreOrder({
    mutation: {
      onSuccess: (data) => {
        setPreOrderSuccessData(data);
        toast({ title: "Pre-Order Booked!", description: `Your Pre-Order ID is ${data.preOrderNumber}.` });
      },
      onError: (err: any) => {
        toast({ 
          title: "Booking Failed", 
          description: err?.message || "Could not complete pre-order. Please check collection date.", 
          variant: "destructive" 
        });
      }
    }
  });

  const startChat = useStartConversation({
    mutation: {
      onSuccess: (data) => {
        setLocation(`/messages?conversation=${data.id}`);
      },
      onError: () => {
        setLocation("/messages");
      }
    }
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
        <h2 className="text-2xl font-serif font-bold">Jewellery Item Not Found</h2>
        <p className="text-sm text-muted-foreground">The piece you are looking for might have been sold or retired.</p>
        <Link href="/gold" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-6 py-2.5 mt-2">
          Explore Showroom Catalog
        </Link>
      </div>
    );
  }

  const images = (product.images as string[]) || [];
  const mainImage = images[selectedImage] || `/images/${product.metal}-ring.png`;

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
    : null;

  // Rate calculation
  const metalRate = product.metal === "gold" 
    ? (rates?.goldRate22k || 7250) 
    : (rates?.silverRate1g || 95);
  const baseMetalValue = Math.round(metalRate * product.weightGrams);

  const handlePreOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone || !collectionDate) {
      toast({ title: "Incomplete details", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }

    createPreOrder.mutate({
      data: {
        productId: product.id,
        customerName,
        customerEmail,
        customerPhone,
        collectionDate,
        quantity,
        notes: notes.trim() || undefined,
      }
    });
  };

  const handleChatWithSeller = () => {
    if (!isAuthenticated) {
      toast({ title: "Please Sign In", description: "Sign in to chat directly with our showroom sellers." });
      setLocation("/login");
      return;
    }

    startChat.mutate({
      data: {
        productId: product.id,
        initialMessage: `Hello! I have a question regarding ${product.name} (Weight: ${product.weightGrams}g, ₹${product.price.toLocaleString("en-IN")}). Is it ready for showroom inspection?`,
      }
    });
  };

  // Get minimum collection date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().split("T")[0];

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8 tracking-wider uppercase">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/${product.metal}`} className="hover:text-primary transition-colors capitalize">{product.metal} Jewellery</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground font-semibold truncate max-w-[240px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
        {/* Left: Product Images */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <motion.div
            key={selectedImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square bg-card border border-border overflow-hidden flex items-center justify-center p-8 relative rounded-xs"
          >
            {product.purity && (
              <span className="absolute top-4 left-4 bg-black/80 text-amber-300 text-xs font-semibold px-3 py-1 uppercase tracking-wider backdrop-blur-xs">
                {product.purity}
              </span>
            )}
            <img src={mainImage} alt={product.name} className="w-full h-full object-contain" />
          </motion.div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 border bg-card p-2 shrink-0 transition-all rounded-xs ${
                    selectedImage === idx ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/50"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Showroom Pre-Order Form */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs tracking-[0.25em] uppercase text-primary font-bold">{product.category}</span>
              {product.isNewArrival && (
                <span className="text-[10px] tracking-wider uppercase bg-primary text-primary-foreground font-semibold px-2 py-0.5">
                  New Arrival
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-3 leading-tight">
              {product.name}
            </h1>

            {avgRating && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? "text-amber-500 fill-amber-500" : "text-muted"}`} />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground font-medium">({reviews?.length} patron reviews)</span>
              </div>
            )}

            {/* Price Box */}
            <div className="p-4 bg-card border border-border/80 rounded-xs mb-6">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-serif font-bold text-foreground">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Includes 3% GST & BIS Hallmarking
                </span>
              </div>

              {/* Transparent Price Calculation Box */}
              <div className="mt-3 pt-3 border-t border-border/60 text-xs text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>Live Metal Value ({product.weightGrams}g @ ₹{metalRate}/g):</span>
                  <span className="font-mono text-foreground font-medium">₹{baseMetalValue.toLocaleString("en-IN")}</span>
                </div>
                {product.makingCharges != null && product.makingCharges > 0 && (
                  <div className="flex justify-between">
                    <span>Artisan Making Charges:</span>
                    <span className="font-mono text-foreground font-medium">₹{product.makingCharges.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {product.wastagePercent != null && product.wastagePercent > 0 && (
                  <div className="flex justify-between">
                    <span>Wastage Allowance ({product.wastagePercent}%):</span>
                    <span className="font-mono text-foreground font-medium">Included</span>
                  </div>
                )}
              </div>
            </div>

            {/* Attributes Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6 p-3 bg-neutral-50 dark:bg-neutral-900 border border-border text-center rounded-xs">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Purity</span>
                <span className="text-xs font-bold text-foreground mt-0.5 block">{product.purity || "22K Hallmarked"}</span>
              </div>
              <div className="border-x border-border">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Net Weight</span>
                <span className="text-xs font-bold text-foreground mt-0.5 block font-mono">{product.weightGrams} Grams</span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Showroom Stock</span>
                <span className="text-xs font-bold text-foreground mt-0.5 block">
                  {product.available && product.stockCount > 0 ? `${product.stockCount} Available` : "Out of Stock"}
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground mb-6">
              {product.description || "Authentic showroom handcrafted jewellery certified with official 916 hallmarking. Available for inspection and collection at our showroom."}
            </p>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quantity:</span>
              <div className="flex items-center border border-border bg-card">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-1.5 hover:bg-accent transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 py-1.5 text-xs font-mono font-bold min-w-[36px] text-center border-x border-border">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(q => Math.min(product.stockCount || 10, q + 1))}
                  className="px-3 py-1.5 hover:bg-accent transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              {/* Pre-Order for Showroom Pickup Button */}
              <button
                onClick={() => setIsPreOrderOpen(true)}
                disabled={!product.available}
                className="flex-1 bg-amber-400 text-neutral-950 font-bold py-3.5 px-6 text-xs uppercase tracking-wider hover:bg-amber-300 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Calendar className="w-4 h-4" />
                <span>Pre-Order for Showroom Pickup</span>
              </button>

              {/* Add to Cart Button */}
              <button
                onClick={() => {
                  const sessionId = localStorage.getItem("bj_session_id") || undefined;
                  addToCart.mutate({ data: { productId: product.id, quantity, sessionId } });
                }}
                disabled={!product.available || addToCart.isPending}
                className="bg-card border border-border text-foreground font-semibold py-3.5 px-5 text-xs uppercase tracking-wider hover:bg-accent hover:border-primary transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {addToCart.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4 text-primary" />}
                <span>Add to Cart</span>
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => addToWishlist.mutate({ data: { productId: product.id } })}
                className="p-3.5 border border-border bg-card hover:text-red-500 transition-colors flex items-center justify-center"
                title="Save to Wishlist"
              >
                <Heart className="w-4 h-4" />
              </button>
            </div>

            {/* Chat with Seller Button */}
            <div className="p-3.5 bg-neutral-900 text-white rounded-xs flex items-center justify-between gap-4 mb-6 border border-neutral-800">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold block">Have questions regarding weight or customization?</span>
                  <span className="text-neutral-400 text-[11px]">Chat directly with our showroom jewellery experts</span>
                </div>
              </div>
              <button
                onClick={handleChatWithSeller}
                disabled={startChat.isPending}
                className="bg-amber-400 text-neutral-950 text-xs font-bold px-4 py-2 uppercase tracking-wider hover:bg-amber-300 transition-colors shrink-0 flex items-center gap-1.5"
              >
                {startChat.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                <span>Chat with Seller</span>
              </button>
            </div>
          </div>

          {/* Showroom Trust Badges */}
          <div className="border-t border-border pt-4 text-[11px] text-muted-foreground space-y-2">
            <p className="flex items-center gap-2 text-foreground font-medium">
              <ShieldCheck className="w-4 h-4 text-primary" />
              100% Certified BIS Hallmarked 916 Gold & 925 Sterling Silver
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Physical inspection & collection at Bhaskar Jewellery Showroom
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Pre-order holds the current metal rate regardless of future price hikes
            </p>
          </div>
        </div>
      </div>

      {/* Pre-Order Booking Dialog */}
      <Dialog open={isPreOrderOpen} onOpenChange={setIsPreOrderOpen}>
        <DialogContent className="sm:max-w-lg bg-card border border-border p-6">
          {!preOrderSuccessData ? (
            <form onSubmit={handlePreOrderSubmit}>
              <DialogHeader className="mb-4">
                <DialogTitle className="font-serif text-xl font-bold flex items-center gap-2 text-foreground">
                  <Sparkles className="w-5 h-5 text-amber-500" /> Showroom Pre-Order Booking
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Reserve <strong className="text-foreground">{product.name}</strong> ({product.weightGrams}g) for physical showroom collection.
                </DialogDescription>
              </DialogHeader>

              {/* Crucial Showroom Notice */}
              <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xs mb-5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">
                  <strong>Please Note:</strong> This is a pre-order for <u>physical collection from our jewellery showroom</u> on your selected date. We do not provide courier delivery for pre-orders.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <Label htmlFor="collectionDate" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Select Showroom Collection Date *
                  </Label>
                  <Input 
                    id="collectionDate"
                    type="date"
                    min={minDateStr}
                    value={collectionDate}
                    onChange={(e) => setCollectionDate(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                  <span className="text-[10px] text-muted-foreground block mt-1">
                    You can visit between 10:00 AM to 8:30 PM on this date.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="cName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                      Your Full Name *
                    </Label>
                    <Input 
                      id="cName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      required
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cPhone" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                      Phone Number *
                    </Label>
                    <Input 
                      id="cPhone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      required
                      className="text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="cEmail" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Email Address *
                  </Label>
                  <Input 
                    id="cEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="text-xs"
                  />
                </div>

                <div>
                  <Label htmlFor="cNotes" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Special Customization / Notes (Optional)
                  </Label>
                  <Textarea 
                    id="cNotes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Ring size 16, engraving initials, bangle diameter 2.4..."
                    rows={2}
                    className="text-xs"
                  />
                </div>

                {/* Pre-Order Summary Box */}
                <div className="bg-neutral-100 dark:bg-neutral-900 p-3 rounded-xs border border-border text-xs space-y-1">
                  <div className="flex justify-between">
                    <span>Item:</span>
                    <strong className="text-foreground">{product.name} (Qty: {quantity})</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Locked Metal Price:</span>
                    <strong className="text-foreground font-mono">₹{(product.price * quantity).toLocaleString("en-IN")}</strong>
                  </div>
                  <div className="flex justify-between text-primary">
                    <span>Advance Payment Required Online:</span>
                    <strong>₹0 (Pay at Showroom on Collection)</strong>
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreOrderOpen(false)}
                  className="px-4 py-2 border border-border text-xs uppercase tracking-wider font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createPreOrder.isPending}
                  className="bg-amber-400 text-neutral-950 font-bold px-6 py-2 text-xs uppercase tracking-wider hover:bg-amber-300 transition-colors flex items-center gap-2"
                >
                  {createPreOrder.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Confirm Showroom Pre-Order</span>
                </button>
              </DialogFooter>
            </form>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-bold text-foreground">Pre-Order Booked Successfully!</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Your piece has been reserved at our showroom counter. Please present this Pre-Order ID during collection.
              </p>

              <div className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-xs text-center my-4">
                <span className="text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-300 font-bold block mb-1">
                  Unique Pre-Order Tracking ID
                </span>
                <span className="text-2xl font-mono font-bold text-foreground tracking-wider block">
                  {preOrderSuccessData.preOrderNumber}
                </span>
                <div className="text-xs text-muted-foreground mt-2">
                  Collection Date: <strong className="text-foreground">{preOrderSuccessData.collectionDate}</strong>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <Link
                  href="/my-pre-orders"
                  className="bg-primary text-primary-foreground font-semibold px-6 py-2.5 text-xs uppercase tracking-wider"
                >
                  View My Pre-Orders
                </Link>
                <button
                  onClick={() => {
                    setPreOrderSuccessData(null);
                    setIsPreOrderOpen(false);
                  }}
                  className="border border-border px-5 py-2.5 text-xs uppercase tracking-wider font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
