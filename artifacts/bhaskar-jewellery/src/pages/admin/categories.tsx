import { useState } from "react";
import { AdminLayout } from "./layout";
import { useListCategories, useCreateCategory, useDeleteCategory } from "@workspace/api-client-react";
import { Layers, Plus, Trash2, Loader2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminCategories() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories, isLoading } = useListCategories();

  const createCategory = useCreateCategory({
    mutation: {
      onSuccess: () => {
        toast({ title: "Category Created", description: "New showroom category added." });
        queryClient.invalidateQueries();
        setIsAddOpen(false);
        setName("");
        setDescription("");
        setImageUrl("");
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err?.message || "Could not add category.", variant: "destructive" });
      }
    }
  });

  const deleteCategory = useDeleteCategory({
    mutation: {
      onSuccess: () => {
        toast({ title: "Category Deleted" });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createCategory.mutate({
      data: {
        name: name.trim(),
        slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        metal,
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
      }
    });
  };

  const handleDelete = (id: number, catName: string) => {
    if (confirm(`Are you sure you want to delete category "${catName}"?`)) {
      deleteCategory.mutate({ id });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              Showroom Categories
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Organize gold and silver ornaments into catalog collections.
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-primary text-primary-foreground font-semibold px-4 py-2 text-xs uppercase tracking-wider rounded-xs flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add New Category
          </button>
        </div>

        {/* Categories Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center p-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : categories && categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat: any) => (
              <div 
                key={cat.id}
                className="bg-background border border-border p-4 rounded-xs shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img 
                    src={cat.imageUrl || (cat.metal === "gold" ? "/images/gold-necklace.png" : "/images/silver-necklace.png")} 
                    alt="" 
                    className="w-12 h-12 object-contain bg-card border border-border p-1 rounded-xs"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-sm text-foreground">{cat.name}</h3>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">
                      {cat.metal} Jewellery
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(cat.id, cat.name)}
                  disabled={deleteCategory.isPending}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  title="Delete Category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-muted-foreground bg-background border border-border rounded-xs">
            No categories defined.
          </div>
        )}
      </div>

      {/* Add Category Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md bg-card border border-border p-6">
          <form onSubmit={handleCreate}>
            <DialogHeader className="mb-4">
              <DialogTitle className="font-serif text-xl font-bold flex items-center gap-2 text-foreground">
                <Layers className="w-5 h-5 text-primary" /> Add Showroom Category
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Create a new category for gold or silver ornaments.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              <div>
                <Label htmlFor="catName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Category Name *
                </Label>
                <Input
                  id="catName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kasu Malas & Chains"
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Metal Type *
                </Label>
                <Select value={metal} onValueChange={(val: any) => setMetal(val)}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select metal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gold">Gold</SelectItem>
                    <SelectItem value="silver">Silver</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="catImg" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Icon / Image URL
                </Label>
                <Input
                  id="catImg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/gold-necklace.png"
                  className="text-xs font-mono"
                />
              </div>

              <div>
                <Label htmlFor="catDesc" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Description
                </Label>
                <Input
                  id="catDesc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Collection of bridal and traditional kasu necklaces..."
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 border border-border text-xs uppercase tracking-wider font-semibold rounded-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createCategory.isPending}
                className="bg-primary text-primary-foreground font-bold px-6 py-2 text-xs uppercase tracking-wider rounded-xs flex items-center gap-1.5"
              >
                {createCategory.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Save Category</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
