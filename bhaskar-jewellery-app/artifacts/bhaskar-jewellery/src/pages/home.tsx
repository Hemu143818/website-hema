import { motion } from "framer-motion";
import { Link } from "wouter";
import { useGetFeaturedProducts, useGetNewArrivals, useListReviews } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function Home() {
  const { data: featuredProducts } = useGetFeaturedProducts();
  const { data: newArrivals } = useGetNewArrivals();
  const { data: reviews } = useListReviews({ featured: true });

  const categories = [
    { name: "Gold Chains", image: "/images/gold-necklace.png", link: "/gold?category=Chains" },
    { name: "Diamond Rings", image: "/images/gold-ring.png", link: "/gold?category=Rings" },
    { name: "Silver Bangles", image: "/images/silver-bangles.png", link: "/silver?category=Bangles" },
    { name: "Bridal Sets", image: "/images/gold-necklace.png", link: "/gold?category=Bridal Sets" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-background/90 z-10" />
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/gold-necklace.png')", filter: "blur(8px) brightness(0.3)" }}
        />
        
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-sm tracking-[0.4em] uppercase text-primary mb-6"
          >
            The Atelier of Luxury
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-serif font-bold text-foreground mb-8 leading-tight"
          >
            Timeless Elegance,<br/>Crafted for You.
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-6"
          >
            <Link 
              href="/gold" 
              className="bg-primary text-primary-foreground px-8 py-4 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors"
            >
              Explore Gold
            </Link>
            <Link 
              href="/silver" 
              className="bg-transparent border border-primary text-primary px-8 py-4 text-sm tracking-wider uppercase hover:bg-primary/10 transition-colors"
            >
              Discover Silver
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center mb-16">
            <span className="text-primary tracking-widest uppercase text-xs mb-2">Curated</span>
            <h2 className="text-3xl md:text-4xl font-serif">Featured Collections</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link href={category.link} className="group relative block aspect-[3/4] overflow-hidden bg-muted">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors z-10" />
                  <img 
                    src={category.image} 
                    alt={category.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 mix-blend-screen dark:mix-blend-normal"
                  />
                  <div className="absolute bottom-8 left-8 z-20">
                    <h3 className="text-white text-xl font-serif mb-2">{category.name}</h3>
                    <span className="text-white/80 text-sm tracking-wider uppercase flex items-center gap-2 group-hover:text-primary transition-colors">
                      Shop Now <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals && Array.isArray(newArrivals) && newArrivals.length > 0 && (
        <section className="py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-primary tracking-widest uppercase text-xs mb-2 block">Latest</span>
                <h2 className="text-3xl md:text-4xl font-serif">New Arrivals</h2>
              </div>
              <Link href="/gold" className="text-sm tracking-wider uppercase hover:text-primary transition-colors flex items-center gap-2 hidden md:flex">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.slice(0, 4).map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promotional Banner */}
      <section className="py-32 relative overflow-hidden bg-primary/10">
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-2xl">
            <span className="text-primary tracking-widest uppercase text-xs mb-4 block">Exclusive Offer</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-6 leading-tight">The Bridal Trousseau<br/>Collection</h2>
            <p className="text-muted-foreground mb-8 text-lg">Experience the grandeur of traditional craftsmanship blended with contemporary design. Flat 20% off on making charges.</p>
            <Link 
              href="/gold?category=Bridal Sets" 
              className="inline-block bg-foreground text-background px-8 py-4 text-sm tracking-wider uppercase hover:bg-foreground/90 transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts && Array.isArray(featuredProducts) && featuredProducts.length > 0 && (
        <section className="py-24 bg-card">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center mb-16 text-center">
              <span className="text-primary tracking-widest uppercase text-xs mb-2">Signature Pieces</span>
              <h2 className="text-3xl md:text-4xl font-serif">Bhaskar Classics</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews && Array.isArray(reviews) && reviews.length > 0 && (
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center mb-16">
              <span className="text-primary tracking-widest uppercase text-xs mb-2">Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-serif">Words from our Patrons</h2>
            </div>

            <Carousel className="w-full max-w-4xl mx-auto">
              <CarouselContent>
                {Array.isArray(reviews) && reviews.map((review) => (
                  <CarouselItem key={review.id}>
                    <div className="flex flex-col items-center text-center p-8">
                      <div className="flex gap-1 mb-6 text-primary">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-5 h-5 ${i < review.rating ? "fill-current" : ""}`} />
                        ))}
                      </div>
                      <p className="text-xl md:text-2xl font-serif italic mb-8">"{review.comment}"</p>
                      <span className="text-sm tracking-wider uppercase font-medium">{review.reviewerName}</span>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex justify-center gap-4 mt-8">
                <CarouselPrevious className="static translate-y-0 bg-transparent border-border hover:bg-accent" />
                <CarouselNext className="static translate-y-0 bg-transparent border-border hover:bg-accent" />
              </div>
            </Carousel>
          </div>
        </section>
      )}
    </div>
  );
}
