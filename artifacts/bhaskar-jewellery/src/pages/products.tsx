import { useState, useEffect } from "react";
import { useListProducts, ListProductsMetal } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search, X, Sparkles, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";

export default function Products({ metal: initialMetal }: { metal?: "gold" | "silver" | "all" }) {
  const [location] = useLocation();
  const [metal, setMetal] = useState<"gold" | "silver" | "all">(initialMetal || "all");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedPurity, setSelectedPurity] = useState<string | undefined>(undefined);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 600000]);
  const [weightRange, setWeightRange] = useState<[number, number]>([0, 150]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Sync with prop if it changes
  useEffect(() => {
    if (initialMetal) {
      setMetal(initialMetal);
    }
  }, [initialMetal]);

  // Check URL query parameters (e.g. ?category=Chains)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const cat = searchParams.get("category");
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [location]);

  const { data, isLoading } = useListProducts({
    metal: metal === "all" ? undefined : (metal as ListProductsMetal),
    category: selectedCategory,
    purity: selectedPurity,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 600000 ? priceRange[1] : undefined,
    minWeight: weightRange[0] > 0 ? weightRange[0] : undefined,
    maxWeight: weightRange[1] < 150 ? weightRange[1] : undefined,
    search: search.trim() || undefined,
    sortBy,
    limit: 60,
  });

  const categories = [
    "Bridal Sets", "Necklaces", "Chains", "Rings", "Bangles", "Earrings", "Bracelets", "Silver Jewellery"
  ];

  const purities = metal === "silver" 
    ? ["92.5 Sterling Silver", "999 Fine Silver"]
    : ["22K (916 Hallmarked)", "24K (Pure Gold)", "18K Diamond Setting", "92.5 Sterling Silver"];

  const resetFilters = () => {
    setSelectedCategory(undefined);
    setSelectedPurity(undefined);
    setSearch("");
    setPriceRange([0, 600000]);
    setWeightRange([0, 150]);
    setSortBy("newest");
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 mb-8 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Showroom Catalog
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold capitalize text-foreground">
            {metal === "all" ? "Fine Jewellery Collection" : `${metal} Jewellery Collection`}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Browse our offline showroom designs, view transparent gram prices, and pre-order for in-store pickup.
          </p>
        </div>

        {/* Metal Switcher */}
        <div className="flex items-center gap-2 bg-card border border-border p-1 rounded-xs">
          <button
            onClick={() => setMetal("all")}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              metal === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Pieces
          </button>
          <button
            onClick={() => setMetal("gold")}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              metal === "gold" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Gold 22K/24K
          </button>
          <button
            onClick={() => setMetal("silver")}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              metal === "silver" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Silver 925
          </button>
        </div>
      </div>

      {/* Search and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 bg-card p-4 border border-border rounded-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search necklaces, kasu mala, rings..."
            className="pl-9 text-xs h-9"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <button 
            onClick={() => setIsFilterOpen(true)}
            className="md:hidden flex items-center gap-2 text-xs border border-border px-3.5 py-2 rounded-xs bg-background font-semibold"
          >
            <Filter className="w-3.5 h-3.5 text-primary" /> Filters
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-9 text-xs">
                <SelectValue placeholder="Sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest Arrivals</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="weight_asc">Weight: Low to High</SelectItem>
                <SelectItem value="weight_desc">Weight: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Layout with Sidebar & Products Grid */}
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filter Sidebar */}
        <aside className={`
          fixed md:static inset-0 z-50 md:z-auto w-full md:w-64 bg-card md:bg-transparent
          p-6 md:p-0 md:block transition-all duration-300 overflow-y-auto
          ${isFilterOpen ? "block" : "hidden md:block"}
        `}>
          <div className="flex justify-between items-center md:hidden pb-4 mb-6 border-b border-border">
            <h3 className="font-serif font-bold text-lg">Filter Jewellery</h3>
            <button onClick={() => setIsFilterOpen(false)}><X className="w-5 h-5" /></button>
          </div>

          <div className="space-y-8 bg-card md:border md:border-border p-0 md:p-5 rounded-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">Filters</span>
              <button onClick={resetFilters} className="text-[11px] text-primary hover:underline flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Categories</h4>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat} className="flex items-center space-x-2.5">
                    <Checkbox 
                      id={`cat-${cat}`}
                      checked={selectedCategory === cat}
                      onCheckedChange={() => setSelectedCategory(selectedCategory === cat ? undefined : cat)}
                    />
                    <label htmlFor={`cat-${cat}`} className="text-xs text-foreground cursor-pointer select-none">
                      {cat}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Purity Filter */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Purity / Hallmark</h4>
              <div className="space-y-2">
                {purities.map((pur) => (
                  <div key={pur} className="flex items-center space-x-2.5">
                    <Checkbox 
                      id={`purity-${pur}`}
                      checked={selectedPurity === pur}
                      onCheckedChange={() => setSelectedPurity(selectedPurity === pur ? undefined : pur)}
                    />
                    <label htmlFor={`purity-${pur}`} className="text-xs text-foreground cursor-pointer select-none">
                      {pur}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price Range</h4>
                <span className="text-[11px] text-primary font-bold font-serif">₹{priceRange[1].toLocaleString("en-IN")}</span>
              </div>
              <Slider 
                value={[priceRange[1]]}
                min={1000}
                max={600000}
                step={5000}
                onValueChange={([val]) => setPriceRange([0, val])}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
                <span>₹1,000</span>
                <span>₹6,00,000+</span>
              </div>
            </div>

            {/* Weight Range */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Weight in Grams</h4>
                <span className="text-[11px] text-primary font-bold font-serif">{weightRange[1]}g</span>
              </div>
              <Slider 
                value={[weightRange[1]]}
                min={1}
                max={150}
                step={1}
                onValueChange={([val]) => setWeightRange([0, val])}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
                <span>1 gram</span>
                <span>150+ grams</span>
              </div>
            </div>

            <button
              onClick={() => setIsFilterOpen(false)}
              className="w-full bg-primary text-primary-foreground font-semibold py-2.5 text-xs uppercase tracking-wider md:hidden"
            >
              Apply Filters
            </button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="text-xs text-muted-foreground mb-4">
            Showing <strong className="text-foreground">{data?.products.length || 0}</strong> pieces
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-card animate-pulse border border-border/60 rounded-xs" />
              ))}
            </div>
          ) : data?.products.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border p-8 rounded-xs">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-3 opacity-60" />
              <h3 className="text-xl font-serif font-bold text-foreground mb-2">No matching jewellery items</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6">
                Try widening your price or weight filters, or search for other classic ornaments like bridal sets, necklaces, or bangles.
              </p>
              <button 
                onClick={resetFilters}
                className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-6 py-2.5"
              >
                Clear All Filters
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
      </div>
    </div>
  );
}
