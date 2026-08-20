import { useState } from "react";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { ListProductsMetal } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Filter, SlidersHorizontal, X } from "lucide-react";

export default function Products({ metal }: { metal: "gold" | "silver" }) {
  const [searchParams, setSearchParams] = useState<{
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minWeight?: number;
    maxWeight?: number;
  }>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data, isLoading } = useListProducts({
    metal: metal as ListProductsMetal,
    ...searchParams,
    limit: 50,
  });

  const categories = [
    "Chains", "Rings", "Earrings", "Bangles", "Necklaces", "Bridal Sets"
  ];

  const handleCategoryChange = (category: string) => {
    setSearchParams(prev => ({
      ...prev,
      category: prev.category === category ? undefined : category
    }));
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 flex flex-col md:flex-row gap-8">
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex justify-between items-center mb-4">
        <h1 className="text-3xl font-serif capitalize">{metal} Jewellery</h1>
        <button 
          onClick={() => setIsFilterOpen(true)}
          className="flex items-center gap-2 text-sm border px-4 py-2"
        >
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      {/* Sidebar Filters */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-screen md:h-[calc(100vh-100px)] w-[300px] md:w-64 
        bg-background md:bg-transparent z-50 md:z-0
        border-r md:border-none p-6 md:p-0
        transition-transform duration-300
        ${isFilterOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        overflow-y-auto
      `}>
        <div className="flex justify-between items-center md:hidden mb-8">
          <h2 className="font-serif text-xl">Filters</h2>
          <button onClick={() => setIsFilterOpen(false)}><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-10">
          <div>
            <h3 className="text-sm tracking-widest uppercase mb-4 text-muted-foreground">Categories</h3>
            <div className="space-y-3">
              {categories.map(cat => (
                <div key={cat} className="flex items-center space-x-3">
                  <Checkbox 
                    id={`cat-${cat}`} 
                    checked={searchParams.category === cat}
                    onCheckedChange={() => handleCategoryChange(cat)}
                  />
                  <label htmlFor={`cat-${cat}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    {cat}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm tracking-widest uppercase mb-4 text-muted-foreground">Price Range</h3>
            <Slider 
              defaultValue={[0, 500000]} 
              max={1000000} 
              step={10000}
              onValueChange={([min, max]) => setSearchParams(prev => ({ ...prev, minPrice: min, maxPrice: max }))}
            />
            <div className="flex justify-between text-xs mt-2 text-muted-foreground">
              <span>₹{searchParams.minPrice || 0}</span>
              <span>₹{searchParams.maxPrice || 500000}+</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm tracking-widest uppercase mb-4 text-muted-foreground">Weight (Grams)</h3>
            <Slider 
              defaultValue={[0, 200]} 
              max={500} 
              step={5}
              onValueChange={([min, max]) => setSearchParams(prev => ({ ...prev, minWeight: min, maxWeight: max }))}
            />
            <div className="flex justify-between text-xs mt-2 text-muted-foreground">
              <span>{searchParams.minWeight || 0}g</span>
              <span>{searchParams.maxWeight || 200}g+</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <div className="hidden md:flex justify-between items-end mb-8 border-b pb-4">
          <h1 className="text-4xl font-serif capitalize">{metal} Jewellery</h1>
          <div className="text-sm text-muted-foreground">
            Showing {data?.products.length || 0} results
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-sm" />
            ))}
          </div>
        ) : data?.products.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-serif mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your filters to find what you're looking for.</p>
            <button 
              onClick={() => setSearchParams({})}
              className="mt-6 text-sm uppercase tracking-wider text-primary border-b border-primary pb-1"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
      
      {/* Mobile Overlay */}
      {isFilterOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsFilterOpen(false)}
        />
      )}
    </div>
  );
}
