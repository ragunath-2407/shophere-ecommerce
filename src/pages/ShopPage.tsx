import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { filterAndSortProducts } from '../utils/commerce';
import { ProductFilters, type FilterState } from '../components/ProductFilters';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

interface ShopPageProps {
  dealsMode?: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  brands: [],
  minPrice: '',
  maxPrice: '',
  minRating: 0,
  inStockOnly: false,
  sort: 'popularity',
};

export const ShopPage: React.FC<ShopPageProps> = ({ dealsMode = false }) => {
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products, catalogLoading, catalogError, refreshCatalog } = useStore();

  const searchQuery = searchParams.get('q') ?? '';
  const presetFilter = searchParams.get('filter') ?? '';

  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    category: routeCategory || 'all',
  });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: routeCategory || 'all',
    }));
  }, [routeCategory]);

  const availableBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const minP = filters.minPrice ? Number(filters.minPrice) : undefined;
    const maxP = filters.maxPrice ? Number(filters.maxPrice) : undefined;
    return filterAndSortProducts(products, {
      search: searchQuery,
      category: filters.category,
      brands: filters.brands,
      minPrice: Number.isFinite(minP) ? minP : undefined,
      maxPrice: Number.isFinite(maxP) ? maxP : undefined,
      minRating: filters.minRating || undefined,
      inStockOnly: filters.inStockOnly,
      dealsOnly: dealsMode,
      newArrivalsOnly: presetFilter === 'new',
      bestSellersOnly: presetFilter === 'bestsellers',
      sort: filters.sort,
    });
  }, [products, searchQuery, filters, dealsMode, presetFilter]);

  const activeCategoryName = useMemo(() => {
    if (dealsMode) return 'Exclusive Deals';
    if (presetFilter === 'new') return 'New Arrivals';
    if (presetFilter === 'bestsellers') return 'Best Sellers';
    if (filters.category !== 'all') {
      return categories.find((c) => c.slug === filters.category)?.name ?? 'Category';
    }
    return 'All Products';
  }, [dealsMode, presetFilter, filters.category, categories]);

  const clearAll = () => {
    setFilters({ ...DEFAULT_FILTERS });
    if (searchQuery || presetFilter) {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
            {activeCategoryName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {searchQuery
              ? `Showing ${filteredProducts.length} results for "${searchQuery}"`
              : `${filteredProducts.length} curated items available`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101C35] text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <label htmlFor="sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-select"
            value={filters.sort}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                sort: e.target.value as FilterState['sort'],
              }))
            }
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101C35] text-sm font-medium text-[#101C35] dark:text-white"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Sort: Newest</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>
        </div>
      </div>

      {catalogError && <ErrorMessage message={catalogError} onRetry={refreshCatalog} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-3 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
          <ProductFilters
            categories={categories}
            availableBrands={availableBrands}
            state={filters}
            onChange={setFilters}
            onClear={clearAll}
          />
        </div>

        <div className="lg:col-span-9">
          {catalogLoading ? (
            <ProductGridSkeleton count={6} />
          ) : (
            <ProductGrid products={filteredProducts} onResetFilters={clearAll} />
          )}
        </div>
      </div>
    </div>
  );
};
