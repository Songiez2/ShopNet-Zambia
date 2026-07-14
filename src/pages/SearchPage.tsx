import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/components/common/ProductCard';
import { ShopCard } from '@/components/common/ShopCard';
import { getProducts, getShops, getCategories } from '@/lib/api';
import type { Product, Shop, Category } from '@/types/types';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(q);
  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => { getCategories().then(setCategories); }, []);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    Promise.all([
      getProducts({ search: q, categoryId: selectedCat !== 'all' ? selectedCat : undefined }),
      getShops({ search: q }),
    ]).then(([p, s]) => {
      setProducts(p.data);
      setShops(s.data);
      setLoading(false);
    });
  }, [q, selectedCat]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) setSearchParams({ q: query.trim() });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search input */}
      <form onSubmit={handleSearch} className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search products, shops, services..."
          className="pl-12 pr-12 h-12 text-base border-border"
          autoFocus
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} className="absolute right-14 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        )}
        <Button type="submit" size="sm" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground h-8">
          Search
        </Button>
      </form>

      {/* Suggestions if no query */}
      {!q && (
        <div>
          <h2 className="text-lg font-bold mb-4">Popular Searches</h2>
          <div className="flex flex-wrap gap-2">
            {['Hotels in Livingstone', 'Phones', 'Cars', 'Restaurants near me', 'Hardware', 'Fashion', 'Electronics', 'Supermarket'].map(s => (
              <Badge
                key={s}
                variant="secondary"
                className="cursor-pointer px-4 py-2 text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => { setQuery(s); setSearchParams({ q: s }); }}
              >
                {s}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {q && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-muted-foreground text-sm">Results for <strong className="text-foreground">"{q}"</strong></p>
            {/* Category filter */}
            <Select value={selectedCat} onValueChange={setSelectedCat}>
              <SelectTrigger className="w-44 h-9">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="products">Products {!loading && `(${products.length})`}</TabsTrigger>
              <TabsTrigger value="shops">Shops {!loading && `(${shops.length})`}</TabsTrigger>
            </TabsList>

            <TabsContent value="products">
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium mb-2">No products found</p>
                  <p className="text-sm">Try different keywords or browse categories</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="shops">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
                </div>
              ) : shops.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {shops.map(s => <ShopCard key={s.id} shop={s} />)}
                </div>
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium mb-2">No shops found</p>
                  <p className="text-sm">Try different search terms</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
