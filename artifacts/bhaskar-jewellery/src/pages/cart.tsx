import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { Trash2, Minus, Plus, ShoppingBag, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";

export default function Cart() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const [isOrdering, setIsOrdering] = useState(false);
  const [shippingName, setShippingName] = useState(user?.name || "");
  const [shippingPhone, setShippingPhone] = useState(user?.phone || "");
  const [shippingAddress, setShippingAddress] = useState("");

  const { data: cart, isLoading } = useGetCart({
    query: { queryKey: getGetCartQueryKey() },
  });

  const updateItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
    },
  });

  const removeItem = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Item removed" });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });

  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: () => {
        toast({ title: "Order placed!", description: "Your order has been placed successfully." });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setIsOrdering(false);
        setShippingAddress("");
      },
      onError: () => {
        toast({ title: "Failed to place order", variant: "destructive" });
        setIsOrdering(false);
      },
    },
  });

  const subtotal = cart?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) || 0;
  const shipping = subtotal > 50000 ? 0 : 299;
  const total = subtotal + shipping;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <div className="w-20 h-20 border border-border rounded-full flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-serif mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground text-sm">Discover our stunning collection and add pieces you love.</p>
        </div>
        <Link href="/gold" className="bg-primary text-primary-foreground px-8 py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors">
          Start Shopping
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = () => {
    if (!isAuthenticated) {
      toast({ title: "Please sign in", description: "Sign in to place your order.", variant: "destructive" });
      return;
    }
    if (!shippingName.trim() || !shippingPhone.trim() || !shippingAddress.trim()) {
      toast({ title: "Details required", description: "Please fill name, phone, and delivery address.", variant: "destructive" });
      return;
    }
    createOrder.mutate({ 
      data: { 
        shippingName: shippingName.trim(),
        shippingPhone: shippingPhone.trim(),
        shippingAddress: shippingAddress.trim() 
      } 
    });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="mb-10">
        <span className="text-xs tracking-[0.4em] uppercase text-primary">Shopping</span>
        <h1 className="text-3xl md:text-4xl font-serif mt-1">Your Cart</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex gap-4 p-4 border border-border bg-card"
              >
                <Link href={`/product/${item.product.id}`} className="flex-shrink-0 w-24 h-28 bg-muted/20 overflow-hidden">
                  <img
                    src={item.product.images?.[0] || "/images/gold-ring.png"}
                    alt={item.product.name}
                    className="w-full h-full object-contain p-2"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.product.id}`}>
                    <span className="text-xs text-muted-foreground tracking-wider uppercase">{item.product.category}</span>
                    <h3 className="font-serif text-base mt-0.5 truncate">{item.product.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{item.product.weightGrams}g · {item.product.purity}</p>
                  </Link>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-border">
                      <button
                        onClick={() => updateItem.mutate({ id: item.id, data: { quantity: Math.max(1, item.quantity - 1) } })}
                        className="px-3 py-1 hover:bg-accent transition-colors"
                        disabled={updateItem.isPending}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-4 py-1 text-sm border-x border-border min-w-[40px] text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateItem.mutate({ id: item.id, data: { quantity: item.quantity + 1 } })}
                        className="px-3 py-1 hover:bg-accent transition-colors"
                        disabled={updateItem.isPending}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-medium text-sm">₹{(item.product.price * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <button
                  onClick={() => removeItem.mutate({ id: item.id })}
                  disabled={removeItem.isPending}
                  className="text-muted-foreground hover:text-destructive transition-colors p-2 self-start"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="border border-border p-6 space-y-4 bg-card">
            <h2 className="font-serif text-xl mb-4">Order Summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shipping === 0 ? <span className="text-green-500">Free</span> : `₹${shipping}`}</span>
            </div>
            {shipping === 0 && (
              <p className="text-xs text-green-500">Free shipping on orders above ₹50,000</p>
            )}
            <div className="border-t border-border pt-4 flex justify-between font-medium">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {isOrdering ? (
            <div className="border border-border p-6 space-y-4 bg-card">
              <h3 className="font-serif text-base">Delivery Contact & Address</h3>
              <input
                type="text"
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
                placeholder="Full Recipient Name"
                className="w-full bg-transparent border border-border px-3 py-2 text-xs focus:outline-none focus:border-primary"
              />
              <input
                type="tel"
                value={shippingPhone}
                onChange={(e) => setShippingPhone(e.target.value)}
                placeholder="Phone Number (+91...)"
                className="w-full bg-transparent border border-border px-3 py-2 text-xs focus:outline-none focus:border-primary font-mono"
              />
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Enter complete shipping address..."
                rows={3}
                className="w-full bg-transparent border border-border px-3 py-2 text-xs focus:outline-none focus:border-primary resize-none"
              />
              <div className="flex gap-3">
                <button
                  onClick={handlePlaceOrder}
                  disabled={createOrder.isPending}
                  className="flex-1 bg-primary text-primary-foreground py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {createOrder.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirm Order
                </button>
                <button
                  onClick={() => setIsOrdering(false)}
                  className="px-4 py-3 border border-border text-sm hover:bg-accent transition-colors"
                >
                  Back
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsOrdering(true)}
              className="w-full bg-primary text-primary-foreground py-4 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <p className="text-xs text-muted-foreground text-center">
            Secure checkout · Cash on Delivery available
          </p>
        </div>
      </div>
    </div>
  );
}
