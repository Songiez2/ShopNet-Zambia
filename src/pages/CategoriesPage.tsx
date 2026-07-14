import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategories, getProducts } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/components/common/ProductCard';
import type { Category, Product } from '@/types/types';
import { CATEGORY_ICONS } from '@/lib/categoryIcons';
import { Grid3x3, ArrowRight } from 'lucide-react';

export default function CategoriesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCat, setSelectedCat] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(cats => {
      setCategories(cats);
      if (slug) {
        const found = cats.find(c => c.slug === slug);
        if (found) setSelectedCat(found);
      }
      setLoading(false);
    });
  }, [slug]);

  useEffect(() => {
    if (!selectedCat) return;
    setLoading(true);
    getProducts({ categoryId: selectedCat.id, pageSize: 24 }).then(p => {
      setProducts(p.data);
      setLoading(false);
    });
  }, [selectedCat]);

  if (selectedCat) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/categories" className="text-muted-foreground hover:text-foreground text-sm">Categories</Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-semibold text-sm">{selectedCat.name}</span>
        </div>
        <h1 className="text-2xl font-bold mb-6">{selectedCat.name}</h1>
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
            <Grid3x3 className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No products in this category yet</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Browse Categories</h1>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 20 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="bg-card rounded-xl border border-border p-4 hover:border-primary hover:shadow-hover transition-all group flex flex-col items-center text-center gap-2"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Grid3x3 className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground text-balance">{cat.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
