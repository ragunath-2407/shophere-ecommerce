import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountedUnitPrice } from '../utils/commerce';
import { ProductVisual } from './ProductVisual';

interface SearchBarProps {
  className?: string;
  onNavigate?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ className = '', onNavigate }) => {
  const { products, categories } = useStore();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], categories: [] };
    return {
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q),
        )
        .slice(0, 5),
      categories: categories
        .filter((c) => c.name.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, products, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
    onNavigate?.();
  };

  const hasResults =
    suggestions.products.length > 0 || suggestions.categories.length > 0;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands..."
          aria-label="Search SHOPHERE catalog"
          className="w-full h-10 pl-9 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-[#101C35] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101C35] shadow-xl overflow-hidden">
          {!hasResults ? (
            <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              No matching products for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.categories.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Categories
                  </div>
                  {suggestions.categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/category/${cat.slug}`);
                        onNavigate?.();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-sm text-[#101C35] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}

              {suggestions.products.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Products
                  </div>
                  {suggestions.products.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/product/${prod.id}`);
                        onNavigate?.();
                      }}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-md overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                        <ProductVisual
                          imageUrl={prod.imageUrl}
                          alt={prod.name}
                          categorySlug={prod.categorySlug}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#101C35] dark:text-slate-100 truncate">
                          {prod.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {prod.brand}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#101C35] dark:text-white shrink-0">
                        {formatINR(getDiscountedUnitPrice(prod.price, prod.discountPercent))}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
