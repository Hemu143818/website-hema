import { useState, useEffect } from "react";
import { SellerLayout } from "./layout";
import { useCreateProduct, useUpdateProduct, useGetProduct, getGetProductQueryKey, useGetRates } from "@workspace/api-client-react";
import { useParams, useLocation, Link } from "wouter";
import { ArrowLeft, Upload, Loader2, Sparkles, Image as ImageIcon, Calculator } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function SellerProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: rates } = useGetRates();

  const [name, setName] = useState("");
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [category, setCategory] = useState("Necklaces");
  const [purity, setPurity] = useState("22K (916 Hallmarked)");
  const [weightGrams, setWeightGrams] = useState("10.5");
  const [makingCharges, setMakingCharges] = useState("3500");
  const [wastagePercent, setWastagePercent] = useState("3.5");
  const [price, setPrice] = useState("79625");
  const [stockCount, setStockCount] = useState("5");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [available, setAvailable] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const { data: existingProduct, isLoading: isFetching } = useGetProduct(
    Number(id),
    {
      query: {
        queryKey: getGetProductQueryKey(Number(id)),
        enabled: isEdit,
      }
    }
  );

  useEffect(() => {
    if (existingProduct) {
      setName(existingProduct.name);
      setMetal(existingProduct.metal as any);
      setCategory(existingProduct.category);
      setPurity(existingProduct.purity || "22K (916 Hallmarked)");
      setWeightGrams(String(existingProduct.weightGrams));
      setMakingCharges(String(existingProduct.makingCharges || 0));
      setWastagePercent(String(existingProduct.wastagePercent || 0));
      setPrice(String(existingProduct.price));
      setStockCount(String(existingProduct.stockCount));
      setDescription(existingProduct.description || "");
      setImageUrl(existingProduct.images?.[0] || "");
      setIsFeatured(existingProduct.isFeatured);
      setIsNewArrival(existingProduct.isNewArrival);
      setAvailable(existingProduct.available);
    }
  }, [existingProduct]);

  // Recalculate price when weight, rate or making charges change
  const calculateShowroomPrice = () => {
    const w = parseFloat(weightGrams) || 0;
    const m = parseFloat(makingCharges) || 0;
    const rate = metal === "gold" ? (rates?.goldRate22k || 7250) : (rates?.silverRate1g || 95);
    const calculated = Math.round(w * rate + m);
    setPrice(String(calculated));
  };

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product Created", description: "Your new jewellery item is now live in the catalog." });
        queryClient.invalidateQueries();
        setLocation("/seller/products");
      },
      onError: (err: any) => {
        toast({ title: "Failed to create", description: err?.message || "Please check inputs.", variant: "destructive" });
      }
    }
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product Updated", description: "Jewellery item details have been saved." });
        queryClient.invalidateQueries();
        setLocation("/seller/products");
      },
      onError: (err: any) => {
        toast({ title: "Failed to update", description: err?.message || "Please check inputs.", variant: "destructive" });
      }
    }
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const res = await fetch("/api/upload/image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("bj_token")}`
          },
          body: JSON.stringify({
            image: base64Data,
            filename: file.name,
          })
        });
        const data = await res.json();
        if (data.imageUrl) {
          setImageUrl(data.imageUrl);
          toast({ title: "Photo Uploaded", description: "Image attached successfully." });
        } else {
          setImageUrl(base64Data);
        }
      } catch (err) {
        // Fallback to base64
        setImageUrl(reader.result as string);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const productPayload = {
      name: name.trim(),
      metal,
      category,
      purity,
      weightGrams: parseFloat(weightGrams) || 1,
      makingCharges: parseFloat(makingCharges) || 0,
      wastagePercent: parseFloat(wastagePercent) || 0,
      price: parseFloat(price) || 0,
      stockCount: parseInt(stockCount, 10) || 0,
      description: description.trim() || undefined,
      images: imageUrl ? [imageUrl] : undefined,
      isFeatured,
      isNewArrival,
      available,
    };

    if (isEdit) {
      updateProduct.mutate({ id: Number(id), data: productPayload });
    } else {
      createProduct.mutate({ data: productPayload });
    }
  };

  const isSaving = createProduct.isPending || updateProduct.isPending;

  if (isFetching) {
    return (
      <SellerLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      </SellerLayout>
    );
  }

  return (
    <SellerLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-border">
          <Link href="/seller/products" className="p-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">
              {isEdit ? `Edit Jewellery Piece #${id}` : "Add New Showroom Item"}
            </h1>
            <p className="text-xs text-muted-foreground">
              Provide accurate weight in grams and purity for live hallmarked pricing.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column: Image Upload & Preview */}
            <div className="space-y-4">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Product Photograph *
              </Label>
              <div className="aspect-square bg-card border-2 border-dashed border-border flex flex-col items-center justify-center p-4 rounded-xs relative overflow-hidden group">
                {imageUrl ? (
                  <>
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                      <Label htmlFor="imageUpload" className="cursor-pointer bg-white text-neutral-900 px-3 py-1.5 text-xs font-semibold rounded-xs">
                        Change Photo
                      </Label>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <ImageIcon className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" />
                    <span className="text-xs text-muted-foreground block mb-2">Upload high-res item photo</span>
                    <Label htmlFor="imageUpload" className="cursor-pointer bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold rounded-xs inline-flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" /> Select File
                    </Label>
                  </div>
                )}
                <input
                  id="imageUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {isUploading && (
                <div className="text-xs text-amber-600 flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading image...
                </div>
              )}

              <div>
                <Label htmlFor="imgUrl" className="text-[11px] text-muted-foreground block mb-1">
                  Or Direct Image URL / Path:
                </Label>
                <Input 
                  id="imgUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/gold-necklace.png"
                  className="text-xs font-mono"
                />
              </div>
            </div>

            {/* Right 2 Columns: Core Product Specifications */}
            <div className="md:col-span-2 space-y-4 bg-card border border-border p-5 rounded-xs">
              <div>
                <Label htmlFor="pName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Jewellery Item Name *
                </Label>
                <Input
                  id="pName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 22K Traditional Kasu Mala Bridal Necklace"
                  required
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Metal Type *
                  </Label>
                  <Select value={metal} onValueChange={(val: any) => setMetal(val)}>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Select metal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gold">22K / 24K Gold</SelectItem>
                      <SelectItem value="silver">92.5 Sterling Silver</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Category *
                  </Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bridal Sets">Bridal Sets</SelectItem>
                      <SelectItem value="Necklaces">Necklaces</SelectItem>
                      <SelectItem value="Chains">Chains</SelectItem>
                      <SelectItem value="Bangles">Bangles & Kadas</SelectItem>
                      <SelectItem value="Rings">Rings</SelectItem>
                      <SelectItem value="Earrings">Earrings</SelectItem>
                      <SelectItem value="Bracelets">Bracelets</SelectItem>
                      <SelectItem value="Silver Jewellery">Silver Jewellery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Purity / Hallmark Stamp *
                  </Label>
                  <Select value={purity} onValueChange={setPurity}>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Purity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="22K (916 Hallmarked)">22K (916 Hallmarked)</SelectItem>
                      <SelectItem value="24K (Pure Gold)">24K (Pure Gold)</SelectItem>
                      <SelectItem value="18K (Diamond Setting)">18K (Diamond Setting)</SelectItem>
                      <SelectItem value="92.5 Sterling Silver">92.5 Sterling Silver</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="pWeight" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Net Weight (Grams) *
                  </Label>
                  <Input
                    id="pWeight"
                    type="number"
                    step="0.01"
                    value={weightGrams}
                    onChange={(e) => setWeightGrams(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              {/* Pricing & Formula Box */}
              <div className="p-4 bg-neutral-50 dark:bg-neutral-900 border border-border rounded-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1">
                    <Calculator className="w-3.5 h-3.5 text-primary" /> Pricing & Making Charges
                  </span>
                  <button
                    type="button"
                    onClick={calculateShowroomPrice}
                    className="text-[11px] text-primary hover:underline font-medium"
                  >
                    Auto-Calculate from Live Rate
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="pMaking" className="text-[10px] text-muted-foreground block mb-1">
                      Making Charges (₹)
                    </Label>
                    <Input
                      id="pMaking"
                      type="number"
                      value={makingCharges}
                      onChange={(e) => setMakingCharges(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pWastage" className="text-[10px] text-muted-foreground block mb-1">
                      Wastage (%)
                    </Label>
                    <Input
                      id="pWastage"
                      type="number"
                      step="0.1"
                      value={wastagePercent}
                      onChange={(e) => setWastagePercent(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pPrice" className="text-[10px] font-bold text-primary block mb-1">
                      Final Showroom Price (₹) *
                    </Label>
                    <Input
                      id="pPrice"
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                      className="text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pStock" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    Stock Quantity *
                  </Label>
                  <Input
                    id="pStock"
                    type="number"
                    value={stockCount}
                    onChange={(e) => setStockCount(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>

                <div className="flex flex-col justify-center space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pAvail" className="text-xs font-medium cursor-pointer">Available in Showroom</Label>
                    <Switch id="pAvail" checked={available} onCheckedChange={setAvailable} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pNew" className="text-xs font-medium cursor-pointer">Mark as New Arrival</Label>
                    <Switch id="pNew" checked={isNewArrival} onCheckedChange={setIsNewArrival} />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="pDesc" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Item Description & Hallmark Details
                </Label>
                <Textarea
                  id="pDesc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Certified 916 hallmarked bridal piece crafted with antique finish and ruby accents..."
                  rows={3}
                  className="text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link
              href="/seller/products"
              className="px-5 py-2.5 border border-border text-xs uppercase tracking-wider font-semibold rounded-xs hover:bg-accent transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-8 py-2.5 text-xs uppercase tracking-wider transition-colors rounded-xs flex items-center gap-2"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isEdit ? "Save Changes" : "Create Jewellery Piece"}</span>
            </button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
}
