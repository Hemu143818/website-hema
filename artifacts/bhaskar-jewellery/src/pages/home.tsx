import { motion } from "framer-motion";
import { Link } from "wouter";
import { useGetFeaturedProducts, useGetNewArrivals, useListReviews, useGetRates } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, Star, ShieldCheck, Sparkles, Clock, MapPin, Award, Calendar, CheckCircle2 } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function Home() {
  const { data: rates } = useGetRates();
  const { data: featuredProducts } = useGetFeaturedProducts();
  const { data: newArrivals } = useGetNewArrivals();
  const { data: reviews } = useListReviews({ featured: true });

  const newArrivalsArray = Array.isArray(newArrivals) ? newArrivals : [];
  const featuredArray = Array.isArray(featuredProducts) ? featuredProducts : [];

  const collections = [
    { name: "Bridal Sets", metal: "22K Gold", image: "/images/gold-necklace.png", link: "/gold?category=Bridal Sets" },
    { name: "Heritage Chains", metal: "22K Gold", image: "/images/gold-necklace.png", link: "/gold?category=Chains" },
    { name: "Gold Bangles & Kadas", metal: "22K Gold", image: "/images/gold-bangles.png", link: "/gold?category=Bangles" },
    { name: "Solitaire Rings", metal: "22K Gold & Diamond", image: "/images/gold-ring.png", link: "/gold?category=Rings" },
    { name: "Sterling Silver Necklaces", metal: "92.5 Silver", image: "/images/silver-necklace.png", link: "/silver?category=Silver Jewellery" },
    { name: "Silver Bangles & Kadas", metal: "92.5 Silver", image: "/images/silver-bangles.png", link: "/silver?category=Silver Jewellery" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-neutral-950 text-white">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-30 scale-105 transition-transform duration-1000"
          style={{ backgroundImage: "url('/images/gold-necklace.png')", filter: "brightness(0.4)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-neutral-950/80 z-1" />
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center py-20">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs tracking-[0.25em] uppercase mb-6 font-medium"
          >
            <Sparkles className="w-3.5 h-3.5" /> BIS Hallmarked Jewellery Showroom
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-white mb-6 leading-[1.15] tracking-tight"
          >
            Timeless Elegance.<br/>
            <span className="text-amber-300 italic font-normal">Showroom Collection & Pre-Orders</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-neutral-300 text-sm md:text-base max-w-2xl mb-10 leading-relaxed font-light"
          >
            Reserve your favourite gold and silver ornaments online today with transparent live rates, and collect directly from our offline jewellery showroom on your chosen date.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <Link 
              href="/gold" 
              className="bg-amber-400 text-neutral-950 font-semibold px-8 py-4 text-xs tracking-[0.15em] uppercase hover:bg-amber-300 transition-all shadow-lg hover:shadow-amber-500/20 text-center"
            >
              Explore Gold Collection
            </Link>
            <Link 
              href="/my-pre-orders" 
              className="bg-transparent border border-amber-400/60 text-amber-300 font-semibold px-8 py-4 text-xs tracking-[0.15em] uppercase hover:bg-amber-400/10 transition-colors text-center flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" /> Pre-Order For Showroom Pickup
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Today's Live Metal Rates Showcase Section */}
      <section className="py-12 bg-card border-b border-border/80">
        <div className="container mx-auto px-4 md:px-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 p-6 md:p-8 rounded-xs">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-primary text-xs tracking-[0.2em] uppercase font-bold mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Today's Live Showroom Metal Rates
                </div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
                  Transparent Showroom Pricing
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  All jewellery prices are calculated transparently: (Live Rate × Weight in Grams) + Making Charges.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
                <div className="bg-background border border-border p-3.5 rounded-xs text-center shadow-xs">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Gold 22K (916)</div>
                  <div className="text-lg font-serif font-bold text-primary mt-0.5">
                    ₹{rates ? rates.goldRate22k.toLocaleString("en-IN") : "7,250"}
                  </div>
                  <div className="text-[9px] text-muted-foreground">per gram</div>
                </div>

                <div className="bg-background border border-border p-3.5 rounded-xs text-center shadow-xs">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Gold 24K (Pure)</div>
                  <div className="text-lg font-serif font-bold text-foreground mt-0.5">
                    ₹{rates ? rates.goldRate24k.toLocaleString("en-IN") : "7,910"}
                  </div>
                  <div className="text-[9px] text-muted-foreground">per gram</div>
                </div>

                <div className="bg-background border border-border p-3.5 rounded-xs text-center shadow-xs">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Silver (925)</div>
                  <div className="text-lg font-serif font-bold text-foreground mt-0.5">
                    ₹{rates ? rates.silverRate1g.toLocaleString("en-IN") : "95"}
                  </div>
                  <div className="text-[9px] text-muted-foreground">per gram</div>
                </div>

                <div className="bg-background border border-border p-3.5 rounded-xs text-center shadow-xs">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Silver (10g)</div>
                  <div className="text-lg font-serif font-bold text-foreground mt-0.5">
                    ₹{rates ? rates.silverRate10g.toLocaleString("en-IN") : "950"}
                  </div>
                  <div className="text-[9px] text-muted-foreground">per 10 grams</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showroom Pre-Order Explained Banner */}
      <section className="py-16 bg-neutral-900 text-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-amber-400 text-xs tracking-[0.3em] uppercase font-bold">Physical Showroom Pickup</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mt-2 mb-3">
              How Showroom Pre-Order Works
            </h2>
            <p className="text-neutral-400 text-xs md:text-sm leading-relaxed">
              We do not courier high-value jewellery. Reserve your selected pieces online, receive a verified Pre-Order ID, and collect directly at our showroom on your chosen date.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-neutral-800/80 border border-neutral-700/60 p-6 rounded-xs relative">
              <div className="text-3xl font-serif font-bold text-amber-400/40 mb-2">01</div>
              <h3 className="font-serif font-semibold text-lg text-white mb-2">Choose Jewellery</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Browse our online catalog of 22K Gold and 925 Sterling Silver designs with verified weights and live gram prices.
              </p>
            </div>

            <div className="bg-neutral-800/80 border border-neutral-700/60 p-6 rounded-xs relative">
              <div className="text-3xl font-serif font-bold text-amber-400/40 mb-2">02</div>
              <h3 className="font-serif font-semibold text-lg text-white mb-2">Select Collection Date</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Click Pre-Order, choose your convenient showroom visit date, and submit your contact details.
              </p>
            </div>

            <div className="bg-neutral-800/80 border border-neutral-700/60 p-6 rounded-xs relative">
              <div className="text-3xl font-serif font-bold text-amber-400/40 mb-2">03</div>
              <h3 className="font-serif font-semibold text-lg text-white mb-2">Get Unique Pre-Order ID</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Receive an instant pre-order booking confirmation ID (e.g. BJ-PRE-1001) saved in your account dashboard.
              </p>
            </div>

            <div className="bg-neutral-800/80 border border-neutral-700/60 p-6 rounded-xs relative">
              <div className="text-3xl font-serif font-bold text-amber-400/40 mb-2">04</div>
              <h3 className="font-serif font-semibold text-lg text-white mb-2">Collect At Showroom</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Visit our showroom counter on the collection date, inspect your hallmarked piece, verify your ID, and collect it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Showroom Collections */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center mb-14 text-center">
            <span className="text-primary tracking-[0.25em] uppercase text-xs font-semibold mb-2">Curated Categories</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold">Showroom Collections</h2>
            <div className="w-12 h-0.5 bg-primary/40 mt-3" />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Link href={item.link} className="group relative block aspect-[4/3] overflow-hidden bg-card border border-border hover:border-primary/60 transition-all shadow-xs hover:shadow-md">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-full h-full object-contain p-6 group-hover:scale-108 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                    <span className="text-amber-300 text-[10px] tracking-widest uppercase font-semibold">{item.metal}</span>
                    <h3 className="text-white text-xl font-serif font-bold mt-0.5 mb-2">{item.name}</h3>
                    <span className="text-white/90 text-xs tracking-wider uppercase font-semibold flex items-center gap-1.5 group-hover:text-amber-300 transition-colors">
                      View Collection <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Showroom Jewellery */}
      {featuredArray.length > 0 && (
        <section className="py-20 bg-card border-y border-border/70">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
              <div>
                <span className="text-primary tracking-[0.25em] uppercase text-xs font-semibold block mb-1">Handcrafted Masterpieces</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold">Featured Jewellery</h2>
              </div>
              <Link href="/gold" className="text-xs font-semibold tracking-widest uppercase hover:text-primary transition-colors flex items-center gap-1.5">
                Browse All Jewellery <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredArray.slice(0, 4).map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals Section */}
      {newArrivalsArray.length > 0 && (
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
              <div>
                <span className="text-primary tracking-[0.25em] uppercase text-xs font-semibold block mb-1">Latest Designs</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold">New Arrivals</h2>
              </div>
              <Link href="/silver" className="text-xs font-semibold tracking-widest uppercase hover:text-primary transition-colors flex items-center gap-1.5">
                Explore Silver <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivalsArray.slice(0, 4).map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Bhaskar Jewellery Showroom */}
      <section className="py-20 bg-card border-t border-border/80">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-primary text-xs tracking-[0.25em] uppercase font-bold">Our Showroom Promise</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mt-2">Why Shop with Bhaskar Jewellery</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-background border border-border rounded-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg mb-2">100% BIS Hallmarked</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every single gold item is stamped with the official 916 BIS Hallmark guaranteeing purity.
              </p>
            </div>

            <div className="text-center p-6 bg-background border border-border rounded-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg mb-2">Transparent Pricing</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Clear breakdown of metal weight, live gram rate, making charges, and hallmarking fees.
              </p>
            </div>

            <div className="text-center p-6 bg-background border border-border rounded-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg mb-2">Showroom Pre-Order</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Book in advance, visit our showroom counter, inspect your jewellery in person, and collect seamlessly.
              </p>
            </div>

            <div className="text-center p-6 bg-background border border-border rounded-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg mb-2">Lifetime Showroom Care</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complimentary cleaning, inspection, and maintenance whenever you visit our showroom.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews & Testimonials */}
      {reviews && reviews.length > 0 && (
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center mb-14 text-center">
              <span className="text-primary tracking-[0.25em] uppercase text-xs font-semibold mb-2">Patron Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">Trusted by Generations</h2>
            </div>

            <Carousel className="w-full max-w-3xl mx-auto">
              <CarouselContent>
                {reviews.map((review) => (
                  <CarouselItem key={review.id}>
                    <div className="flex flex-col items-center text-center p-8 bg-card border border-border/80 rounded-xs">
                      <div className="flex gap-1 mb-4 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : ""}`} />
                        ))}
                      </div>
                      <p className="text-lg md:text-xl font-serif italic mb-6 leading-relaxed text-foreground">
                        "{review.comment}"
                      </p>
                      <span className="text-xs tracking-[0.15em] uppercase font-bold text-primary">{review.reviewerName}</span>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex justify-center gap-4 mt-6">
                <CarouselPrevious className="static translate-y-0 bg-card border-border hover:bg-accent" />
                <CarouselNext className="static translate-y-0 bg-card border-border hover:bg-accent" />
              </div>
            </Carousel>
          </div>
        </section>
      )}
    </div>
  );
}
