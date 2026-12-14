import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { CategoryCard } from '../components/CategoryCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

export const CategoriesPage: React.FC = () => {
  const { categories, products, catalogLoading, catalogError, refreshCatalog } = useStore();

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of products) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
          All Marketplace Categories
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Browse our 17 curated product departments.
        </p>
      </div>

      {catalogError && <ErrorMessage message={catalogError} onRetry={refreshCatalog} />}
      {catalogLoading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              productCount={counts.get(cat.id) ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
};
