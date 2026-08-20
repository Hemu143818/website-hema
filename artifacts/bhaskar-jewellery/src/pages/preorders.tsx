import { useState } from "react";
import { useGetMyPreOrders, getGetMyPreOrdersQueryKey, useGetRates } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Sparkles, Calendar, MapPin, Clock, ShieldCheck, CheckCircle2, AlertCircle, FileText, ChevronRight, Loader2, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function MyPreOrders() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data: preOrders, isLoading } = useGetMyPreOrders({
    query: {
      queryKey: getGetMyPreOrdersQueryKey(),
      enabled: isAuthenticated,
      refetchInterval: 10000,
    }
  });
  const { data: rates } = useGetRates();
  const [selectedPreOrder, setSelectedPreOrder] = useState<any>(null);

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-20 text-center max-w-lg">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">Sign In to View Pre-Orders</h1>
        <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
          Please log in to your account to view your showroom pickup bookings, collection dates, and pre-order slips.
        </p>
        <Link href="/login" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-8 py-3.5 inline-block">
          Sign In / Register
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-xs">Pending Confirmation</span>;
      case "confirmed":
        return <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-xs">Showroom Confirmed</span>;
      case "ready_for_collection":
        return <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-xs flex items-center gap-1"><Sparkles className="w-3 h-3" /> Ready For Pickup</span>;
      case "collected":
        return <span className="bg-neutral-500/15 text-neutral-700 dark:text-neutral-300 border border-neutral-500/30 px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-xs">Collected At Showroom</span>;
      case "cancelled":
        return <span className="bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30 px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-xs">Cancelled</span>;
      default:
        return <span className="bg-muted text-muted-foreground px-2 py-0.5 text-xs">{status}</span>;
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 max-w-5xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-6 mb-8 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Showroom Collection Desk
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
            My Showroom Pre-Orders
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            View your booked jewellery items, scheduled showroom pickup dates, and verification passes.
          </p>
        </div>

        <Link 
          href="/gold"
          className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-5 py-2.5 rounded-xs"
        >
          Book New Pre-Order
        </Link>
      </div>

      {/* Showroom Reminder Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xs mb-8 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-0.5">Showroom Collection Instructions:</strong>
          <span>
            Please present your <strong>Pre-Order ID</strong> at our main showroom counter on your selected collection date. Our jewellery master will inspect the hallmarked piece with you before handover.
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-card border border-border animate-pulse rounded-xs" />
          ))}
        </div>
      ) : preOrders && preOrders.length > 0 ? (
        <div className="space-y-4">
          {preOrders.map((order: any) => (
            <div 
              key={order.id}
              className="bg-card border border-border hover:border-primary/40 transition-all p-5 rounded-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4 flex-1">
                <div className="w-20 h-20 bg-muted/40 border border-border p-2 shrink-0 rounded-xs flex items-center justify-center">
                  <img 
                    src={order.productImage || `/images/${order.metal}-ring.png`} 
                    alt={order.productName} 
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-primary">
                      {order.preOrderNumber}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">
                    {order.productName}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span>Qty: <strong>{order.quantity}</strong></span>
                    <span>•</span>
                    <span>Weight: <strong>{order.weightGrams}g</strong></span>
                    <span>•</span>
                    <span>Purity: <strong>{order.purity || "22K 916"}</strong></span>
                  </div>
                </div>
              </div>

              {/* Date & Amount */}
              <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-border/50">
                <div className="text-left md:text-right">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Showroom Pickup Date</span>
                  <span className="text-xs font-bold text-foreground flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-primary" /> {order.collectionDate}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Locked Price</span>
                  <span className="text-base font-serif font-bold text-foreground">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedPreOrder(order)}
                  className="border border-border bg-background hover:bg-primary hover:text-primary-foreground text-xs uppercase tracking-wider font-semibold px-4 py-2 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Showroom Slip</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card border border-border p-8 rounded-xs">
          <Calendar className="w-12 h-12 text-primary mx-auto mb-3 opacity-50" />
          <h3 className="text-xl font-serif font-bold text-foreground mb-2">No Showroom Pre-Orders Yet</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-6">
            You haven't reserved any jewellery items for showroom collection. Browse our 22K Gold and 925 Silver collection to book a piece today.
          </p>
          <Link href="/gold" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-6 py-2.5 inline-block">
            Explore Gold Jewellery
          </Link>
        </div>
      )}

      {/* Showroom Pre-Order Collection Slip Modal */}
      <Dialog open={!!selectedPreOrder} onOpenChange={(open) => !open && setSelectedPreOrder(null)}>
        <DialogContent className="sm:max-w-md bg-card border border-border p-6">
          {selectedPreOrder && (
            <div>
              <DialogHeader className="text-center pb-4 border-b border-border">
                <div className="flex flex-col items-center">
                  <span className="font-serif text-2xl font-bold tracking-widest text-primary">BHASKAR</span>
                  <span className="text-[9px] tracking-[0.3em] uppercase text-muted-foreground">Showroom Pre-Order Collection Slip</span>
                </div>
              </DialogHeader>

              <div className="py-4 space-y-4 text-xs">
                {/* Tracking Pass Header */}
                <div className="bg-neutral-100 dark:bg-neutral-900 border border-border p-3.5 rounded-xs text-center">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-0.5">Showroom Pre-Order ID</span>
                  <span className="text-xl font-mono font-bold text-foreground tracking-wider block">
                    {selectedPreOrder.preOrderNumber}
                  </span>
                  <div className="mt-2">
                    {getStatusBadge(selectedPreOrder.status)}
                  </div>
                </div>

                {/* Details Table */}
                <div className="space-y-2 border-b border-border pb-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Customer Name:</span>
                    <strong className="text-foreground">{selectedPreOrder.customerName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Contact Phone:</span>
                    <strong className="text-foreground font-mono">{selectedPreOrder.customerPhone}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scheduled Collection Date:</span>
                    <strong className="text-primary font-medium">{selectedPreOrder.collectionDate}</strong>
                  </div>
                </div>

                <div className="space-y-2 border-b border-border pb-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jewellery Item:</span>
                    <strong className="text-foreground">{selectedPreOrder.productName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Specifications:</span>
                    <span>{selectedPreOrder.weightGrams}g ({selectedPreOrder.purity || "22K Hallmarked"})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity:</span>
                    <span>{selectedPreOrder.quantity} Piece(s)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-foreground">Total Showroom Amount:</span>
                    <strong className="font-serif font-bold text-foreground font-mono">₹{selectedPreOrder.totalAmount.toLocaleString("en-IN")}</strong>
                  </div>
                </div>

                {/* Showroom Address */}
                <div className="bg-neutral-50 dark:bg-neutral-900/50 p-3 rounded-xs text-[11px] text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> Bhaskar Jewellery Showroom Counter
                  </p>
                  <p>Main Market Street, Hyderabad, India</p>
                  <p>Collection Hours: 10:00 AM – 8:30 PM (All 7 Days)</p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedPreOrder(null)}
                  className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-5 py-2"
                >
                  Close Slip
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
