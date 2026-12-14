import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { Category } from '../types/store';

export interface FilterState {
  category: string;
  brands: string[];
  minPrice: string;
  maxPrice: string;
  minRating: number;
  inStockOnly: boolean;
  sort: 'popularity' | 'price_asc' | 'price_desc' | 'newest' | 'rating';
}

interface ProductFiltersProps {
  categories: Category[];
  availableBrands: string[];
  state: FilterState;
  onChange: (next: FilterState) => void;
  onClear: () => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  availableBrands,
  state,
  onChange,
  onClear,
}) => {
  const toggleBrand = (brand: string) => {
    const next = state.brands.includes(brand)
      ? state.brands.filter((b) => b !== brand)
      : [...state.brands, brand];
    onChange({ ...state, brands: next });
  };

  return (
    <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-[#101C35] dark:text-white">Filters</h2>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#42C8FF] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear all
        </button>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="filter-category"
          className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={state.category}
          onChange={(e) => onChange({ ...state, category: e.target.value })}
          className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-[#101C35] dark:text-white"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            aria-label="Minimum price"
            value={state.minPrice}
            onChange={(e) => onChange({ ...state, minPrice: e.target.value })}
            className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono tabular-nums text-[#101C35] dark:text-white"
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            aria-label="Maximum price"
            value={state.maxPrice}
            onChange={(e) => onChange({ ...state, maxPrice: e.target.value })}
            className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono tabular-nums text-[#101C35] dark:text-white"
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          Minimum Rating
        </p>
        <div className="space-y-1.5">
          {[4.5, 4, 3, 0].map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="minRating"
                checked={state.minRating === r}
                onChange={() => onChange({ ...state, minRating: r })}
                className="accent-[#2563EB]"
              />
              <span>{r === 0 ? 'Any rating' : `${r} stars & above`}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.inStockOnly}
            onChange={(e) => onChange({ ...state, inStockOnly: e.target.checked })}
            className="accent-[#2563EB] w-4 h-4"
          />
          <span>In stock only</span>
        </label>
      </div>

      {/* Brands */}
      {availableBrands.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">Brands</p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {availableBrands.map((brand) => (
              <label
                key={brand}
                className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={state.brands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="accent-[#2563EB] w-4 h-4"
                />
                <span className="truncate">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
