import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useListProducts, useCreateProduct, useUpdateProduct, useDeleteProduct,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import { Plus, Pencil, Trash2, Loader2, X, Check, Search, Image, Weight, PlusCircle, MinusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { AdminLayout } from "./layout";

type ProductForm = {
  name: string;
  description: string;
  metal: "gold" | "silver";
  category: string;
  price: number;
  weightGrams: number;
  purity: string;
  stockCount: number;
  available: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  images: string[];
};

const emptyForm: ProductForm = {
  name: "", description: "", metal: "gold", category: "Rings",
  price: 0, weightGrams: 0, purity: "22K", stockCount: 0,
  available: true, isNewArrival: false, isFeatured: false,
  images: [""],
};

const categories = ["Chains", "Rings", "Earrings", "Bangles", "Necklaces", "Bridal Sets", "Bracelets", "Pendants"];

export default function AdminProducts() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [metalFilter, setMetalFilter] = useState<"gold" | "silver" | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [activeTab, setActiveTab] = useState<"details" | "images" | "weight">("details");

  const { data, isLoading } = useListProducts({ metal: metalFilter, limit: 100 });
  const products = data?.products || [];

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created successfully" });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({ metal: metalFilter }) });
        setShowForm(false);
        setForm(emptyForm);
      },
      onError: () => toast({ title: "Failed to create product", variant: "destructive" }),
    },
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product updated successfully" });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({ metal: metalFilter }) });
        setShowForm(false);
        setEditId(null);
        setForm(emptyForm);
      },
      onError: () => toast({ title: "Failed to update product", variant: "destructive" }),
    },
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product deleted" });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({ metal: metalFilter }) });
      },
    },
  });

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-serif mb-2">Access Denied</h2>
        <p className="text-muted-foreground text-sm mb-6">Admin access required.</p>
        <Link href="/" className="text-primary hover:underline text-sm">Go Home</Link>
      </div>
    );
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setActiveTab("details");
    setShowForm(true);
  };

  const openEdit = (p: any) => {
    setEditId(p.id);
    setForm({
      name: p.name,
      description: p.description || "",
      metal: p.metal,
      category: p.category,
      price: p.price,
      weightGrams: p.weightGrams,
      purity: p.purity || "22K",
      stockCount: p.stockCount || 0,
      available: p.available,
      isNewArrival: p.isNewArrival,
      isFeatured: p.isFeatured,
      images: p.images?.length ? p.images : [""],
    });
    setActiveTab("details");
    setShowForm(true);
  };

  const handleSave = () => {
    const cleanImages = form.images.filter(url => url.trim() !== "");
    const payload = { ...form, images: cleanImages };
    if (editId) {
      updateProduct.mutate({ id: editId, data: payload as any });
    } else {
      createProduct.mutate({ data: payload as any });
    }
  };

  const setF = (key: keyof ProductForm, val: any) => setForm(f => ({ ...f, [key]: val }));

  const addImageSlot = () => setForm(f => ({ ...f, images: [...f.images, ""] }));
  const removeImageSlot = (idx: number) => setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  const updateImage = (idx: number, val: string) => setForm(f => ({
    ...f, images: f.images.map((img, i) => i === idx ? val : img)
  }));

  const inputCls = "w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors";

  const Tab = ({ id, label, icon: Icon }: { id: typeof activeTab; label: string; icon: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2.5 text-xs tracking-widest uppercase border-b-2 transition-colors ${
        activeTab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div>
          <span className="text-xs tracking-[0.4em] uppercase text-primary">Admin</span>
          <h1 className="text-3xl font-serif mt-1">Manage Products</h1>
          <p className="text-muted-foreground text-sm mt-1">Add, edit photos, weight & details of all jewellery items.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin" className="text-sm border border-border px-4 py-2 hover:border-primary hover:text-primary transition-colors">
            Dashboard
          </Link>
          <button onClick={openCreate} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 text-sm tracking-wide hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" /> Add New Item
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or category..."
            className="w-full bg-transparent border border-border pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div className="flex gap-2">
          {([undefined, "gold", "silver"] as const).map(m => (
            <button
              key={m ?? "all"}
              onClick={() => setMetalFilter(m)}
              className={`px-4 py-2 text-xs tracking-widest uppercase border transition-colors ${metalFilter === m ? "border-primary text-primary bg-primary/5" : "border-border text-muted-foreground hover:border-primary/50"}`}
            >
              {m ?? "All"}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                {["Photo & Name", "Category", "Metal", "Price (₹)", "Weight", "Stock", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs tracking-wider uppercase text-muted-foreground font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-t border-border hover:bg-accent/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-14 bg-muted/20 flex-shrink-0 overflow-hidden border border-border/50">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="w-4 h-4 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[160px]">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.purity}</p>
                        <p className="text-xs text-primary/70">{p.images?.length || 0} photo{p.images?.length !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{p.metal}</td>
                  <td className="px-4 py-3 font-medium">₹{p.price.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-muted-foreground font-medium">{p.weightGrams}g</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.stockCount ?? 0}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.available ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                      {p.available ? "Available" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        title="Edit product"
                        className="flex items-center gap-1 px-2.5 py-1.5 border border-border text-xs hover:border-primary hover:text-primary transition-colors"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${p.name}"? This cannot be undone.`)) {
                            deleteProduct.mutate({ id: p.id });
                          }
                        }}
                        title="Delete product"
                        className="p-1.5 border border-border hover:border-destructive hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-muted-foreground">
                    <Image className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="fixed inset-0 bg-black/70 z-50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 32 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-8 pb-8 px-4"
            >
              <div className="w-full max-w-2xl bg-background border border-border shadow-2xl">

                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                  <div>
                    <h2 className="text-xl font-serif">{editId ? "Edit Product" : "Add New Product"}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Fill all details, add photos and set the weight.</p>
                  </div>
                  <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-border px-6">
                  <Tab id="details" label="Details" icon={Check} />
                  <Tab id="images" label="Photos" icon={Image} />
                  <Tab id="weight" label="Weight & Stock" icon={Weight} />
                </div>

                <div className="p-6">
                  {/* ── DETAILS TAB ── */}
                  {activeTab === "details" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Product Name *</label>
                        <input value={form.name} onChange={e => setF("name", e.target.value)} className={inputCls} placeholder="e.g. Royal Gold Chain 22K" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Metal *</label>
                        <select value={form.metal} onChange={e => setF("metal", e.target.value)} className={inputCls}>
                          <option value="gold">Gold</option>
                          <option value="silver">Silver</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Category *</label>
                        <select value={form.category} onChange={e => setF("category", e.target.value)} className={inputCls}>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Price (₹) *</label>
                        <input type="number" value={form.price} onChange={e => setF("price", Number(e.target.value))} className={inputCls} min={0} placeholder="e.g. 45000" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Purity</label>
                        <input value={form.purity} onChange={e => setF("purity", e.target.value)} className={inputCls} placeholder="e.g. 22K, 24K, 92.5%" />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-xs tracking-widest uppercase text-muted-foreground">Description</label>
                        <textarea value={form.description} onChange={e => setF("description", e.target.value)} rows={3} className={`${inputCls} resize-none`} placeholder="Describe the jewellery piece..." />
                      </div>

                      <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1">
                        {([
                          { key: "available" as const, label: "Available for sale" },
                          { key: "isNewArrival" as const, label: "New Arrival badge" },
                          { key: "isFeatured" as const, label: "Show on homepage" },
                        ]).map(({ key, label }) => (
                          <label key={key} className="flex items-center gap-2.5 cursor-pointer select-none">
                            <div
                              onClick={() => setF(key, !form[key])}
                              className={`w-5 h-5 border-2 flex items-center justify-center transition-colors ${form[key] ? "bg-primary border-primary" : "border-border hover:border-primary/50"}`}
                            >
                              {form[key] && <Check className="w-3 h-3 text-primary-foreground" />}
                            </div>
                            <span className="text-sm">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── PHOTOS TAB ── */}
                  {activeTab === "images" && (
                    <div className="space-y-4">
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Paste the URL of each photo. The first photo will be shown as the main product image. You can add up to 5 photos.
                      </p>

                      <div className="space-y-3">
                        {form.images.map((url, idx) => (
                          <div key={idx} className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground w-5 flex-shrink-0">{idx + 1}.</span>
                              <input
                                value={url}
                                onChange={e => updateImage(idx, e.target.value)}
                                className="flex-1 bg-transparent border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                                placeholder={`Photo ${idx + 1} URL (e.g. https://images.unsplash.com/...)`}
                              />
                              {form.images.length > 1 && (
                                <button onClick={() => removeImageSlot(idx)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                                  <MinusCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            {url && (
                              <div className="ml-7 w-20 h-20 border border-border bg-muted/20 overflow-hidden">
                                <img src={url} alt="" className="w-full h-full object-contain p-1"
                                  onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {form.images.length < 5 && (
                        <button onClick={addImageSlot} className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mt-2">
                          <PlusCircle className="w-4 h-4" /> Add another photo
                        </button>
                      )}

                      {form.images.some(u => u.trim()) && (
                        <div className="mt-4 pt-4 border-t border-border">
                          <p className="text-xs text-muted-foreground mb-3 tracking-widest uppercase">Preview</p>
                          <div className="flex flex-wrap gap-3">
                            {form.images.filter(u => u.trim()).map((url, idx) => (
                              <div key={idx} className={`w-20 h-20 border-2 bg-muted/20 overflow-hidden ${idx === 0 ? "border-primary" : "border-border"}`}>
                                <img src={url} alt="" className="w-full h-full object-contain p-1"
                                  onError={e => { (e.target as HTMLImageElement).style.opacity = "0.3"; }} />
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-primary mt-2">Gold border = main photo shown on listing</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── WEIGHT & STOCK TAB ── */}
                  {activeTab === "weight" && (
                    <div className="space-y-6">
                      <div className="p-4 border border-primary/20 bg-primary/5">
                        <p className="text-xs text-primary tracking-wider uppercase mb-1">Weight Info</p>
                        <p className="text-xs text-muted-foreground">Enter the exact weight in grams. This is shown on the product listing and detail page.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1">
                          <label className="text-xs tracking-widest uppercase text-muted-foreground">Weight (Grams) *</label>
                          <div className="flex items-center border border-border focus-within:border-primary transition-colors">
                            <input
                              type="number"
                              value={form.weightGrams}
                              onChange={e => setF("weightGrams", Number(e.target.value))}
                              className="flex-1 bg-transparent px-3 py-3 text-sm focus:outline-none"
                              min={0}
                              step={0.1}
                              placeholder="e.g. 10.5"
                            />
                            <span className="px-3 text-sm text-muted-foreground border-l border-border py-3">g</span>
                          </div>
                          {form.weightGrams > 0 && (
                            <p className="text-xs text-primary">= {form.weightGrams}g · {(form.weightGrams / 1000).toFixed(4)} kg</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs tracking-widest uppercase text-muted-foreground">Stock Count</label>
                          <div className="flex items-center border border-border focus-within:border-primary transition-colors">
                            <input
                              type="number"
                              value={form.stockCount}
                              onChange={e => setF("stockCount", Number(e.target.value))}
                              className="flex-1 bg-transparent px-3 py-3 text-sm focus:outline-none"
                              min={0}
                              placeholder="e.g. 5"
                            />
                            <span className="px-3 text-sm text-muted-foreground border-l border-border py-3">pcs</span>
                          </div>
                        </div>
                      </div>

                      {/* Weight Summary */}
                      {form.name && (
                        <div className="p-4 border border-border bg-card mt-2">
                          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Summary</p>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Item</p>
                              <p className="font-medium truncate">{form.name}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Metal</p>
                              <p className="font-medium capitalize">{form.metal} ({form.purity})</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Weight</p>
                              <p className="font-medium text-primary">{form.weightGrams}g</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Price</p>
                              <p className="font-medium">₹{form.price.toLocaleString("en-IN")}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-border flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleSave}
                    disabled={createProduct.isPending || updateProduct.isPending || !form.name || form.price <= 0}
                    className="flex-1 bg-primary text-primary-foreground py-3 text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {(createProduct.isPending || updateProduct.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editId ? "Save Changes" : "Add Product"}
                  </button>
                  <button onClick={() => setShowForm(false)} className="sm:w-28 py-3 border border-border text-sm hover:bg-accent transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      </div>
    </AdminLayout>
  );
}
