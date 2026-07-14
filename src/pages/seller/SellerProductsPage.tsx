import React, { useState, useEffect } from 'react';
import { Plus, Package, Pencil, Trash2, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { getMyShop, getMyShopProducts, createProduct, updateProduct, deleteProduct } from '@/lib/api';
import type { Product, Shop } from '@/types/types';
import { MediaUpload } from '@/components/ui/media-upload';

const schema = z.object({
  name: z.string().min(2, 'Product name required'),
  description: z.string().optional(),
  bulk_price: z.coerce.number().min(0).optional(),
  discount_price: z.coerce.number().min(0).optional(),
  is_available: z.boolean(),
  tags: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function SellerProductsPage() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);

  const [aiLoading, setAiLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', is_available: true },
  });

  useEffect(() => {
    getMyShop().then(s => {
      setShop(s);
      if (s) getMyShopProducts(s.id).then(p => { setProducts(p); setLoading(false); });
      else setLoading(false);
    });
  }, []);

  function openAdd() {
    setEditingProduct(null);
    setImages([]);
    form.reset({ name: '', description: '', is_available: true });
    setDialogOpen(true);
  }

  function openEdit(product: Product) {
    setEditingProduct(product);
    setImages(product.images ?? []);
    form.reset({
      name: product.name,
      description: product.description ?? '',
      bulk_price: product.bulk_price ?? undefined,
      discount_price: product.discount_price ?? undefined,
      is_available: product.is_available,
      tags: product.tags?.join(', ') ?? '',
    });
    setDialogOpen(true);
  }

  async function handleImageUpload(url: string) {
    if (images.length < 5) setImages(prev => [...prev, url]);
  }

  async function handleAIDescribe() {
    const name = form.getValues('name');
    if (!name) { toast.error('Enter product name first'); return; }
    setAiLoading(true);
    // Simple AI placeholder — in production call an AI edge function
    await new Promise(r => setTimeout(r, 1200));
    const description = `${name} — high-quality product available in Zambia. Perfect for everyday use. Contact the seller for more details and bulk pricing.`;
    form.setValue('description', description);
    setAiLoading(false);
    toast.success('AI description generated!');
  }

  async function onSubmit(values: FormValues) {
    if (!shop) return;
    const payload = {
      ...values,
      shop_id: shop.id,
      images,
      tags: values.tags ? values.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      currency: 'ZMW',
    };
    if (editingProduct) {
      await updateProduct(editingProduct.id, payload);
      toast.success('Product updated');
    } else {
      await createProduct(payload);
      toast.success('Product created');
    }
    const updated = await getMyShopProducts(shop.id);
    setProducts(updated);
    setDialogOpen(false);
  }

  async function handleDelete(id: string) {
    await deleteProduct(id);
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleteId(null);
    toast.success('Product removed');
  }

  const isFree = shop?.tier === 'free';
  const productLimit = isFree ? 3 : Infinity;
  const activeCount = products.filter(p => p.status === 'active').length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Products ({products.length})
          </CardTitle>
          <Button
            size="sm"
            onClick={openAdd}
            disabled={isFree && activeCount >= 3}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Product
          </Button>
        </CardHeader>
        <CardContent>
          {isFree && (
            <div className="mb-4 bg-muted rounded-lg p-3 text-sm text-muted-foreground flex items-center justify-between">
              <span>Free plan: {activeCount}/3 products used</span>
              {activeCount >= 3 && <Badge className="verified-badge-green text-xs">Upgrade to add more</Badge>}
            </div>
          )}
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />)}</div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium mb-2">No products yet</p>
              <Button size="sm" onClick={openAdd} className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" />Add First Product</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">Product</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">Price</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">Status</th>
                    <th className="text-left py-3 font-medium text-muted-foreground whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded overflow-hidden bg-muted shrink-0">
                            {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-4 h-4 m-2 text-muted-foreground" />}
                          </div>
                          <span className="truncate max-w-[120px]">{p.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">{p.bulk_price ? `K${p.bulk_price.toLocaleString()}` : '–'}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge className={p.is_available ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'} variant="secondary">
                          {p.is_available ? 'Available' : 'Hidden'}
                        </Badge>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(p.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl><Input {...field} placeholder="e.g., Samsung Galaxy A54" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between mb-1">
                    <FormLabel>Description</FormLabel>
                    <Button type="button" variant="ghost" size="sm" onClick={handleAIDescribe} disabled={aiLoading} className="text-primary h-6 px-2 text-xs">
                      {aiLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                      AI Generate
                    </Button>
                  </div>
                  <FormControl><Textarea {...field} rows={3} placeholder="Describe your product..." /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="bulk_price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bulk Price (K)</FormLabel>
                    <FormControl><Input {...field} type="number" placeholder="0.00" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="discount_price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount Price (K)</FormLabel>
                    <FormControl><Input {...field} type="number" placeholder="0.00" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="tags" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags (comma separated)</FormLabel>
                  <FormControl><Input {...field} placeholder="phone, android, samsung" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Images */}
              <div>
                <Label>Product Images <span className="text-muted-foreground text-xs">(max 5)</span></Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <span className="text-white text-lg font-bold">×</span>
                      </button>
                    </div>
                  ))}
                  {images.length < 5 && (
                    <div className="w-16 h-16">
                      <MediaUpload
                        bucket="product-assets"
                        pathPrefix={`products/${shop?.id ?? 'shop'}/`}
                        value=""
                        onChange={handleImageUpload}
                        variant="square"
                        accept="image/*"
                        label="Add"
                      />
                    </div>
                  )}
                </div>
              </div>

              <FormField control={form.control} name="is_available" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="font-normal cursor-pointer">Product is available</FormLabel>
                </FormItem>
              )} />

              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" className="flex-1 border-border" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {editingProduct ? 'Save Changes' : 'Add Product'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Product?</AlertDialogTitle>
            <AlertDialogDescription>This product will be removed from your shop and will no longer be visible to customers.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)} className="bg-destructive text-destructive-foreground">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
