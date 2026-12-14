import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountedUnitPrice } from '../utils/commerce';
import type { Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, isInWishlist, toggleWishlist } = useStore();
  const saved = isInWishlist(product.id);
  const finalPrice = getDiscountedUnitPrice(product.price, product.discountPercent);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
      <div className="relative aspect-[4/3] bg-slate-50 dark:bg-slate-900 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ProductVisual
            imageUrl={product.imageUrl}
            alt={product.name}
            categorySlug={product.categorySlug}
            className="group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
            saved
              ? 'bg-[#101C35] text-[#F59E0B] border-[#101C35]'
              : 'bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-[#2563EB]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium truncate">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.categoryName}</span>
          </div>

          <Link to={`/product/${product.id}`} className="block mt-1">
            <h3 className="text-base font-semibold text-[#101C35] dark:text-white leading-snug line-clamp-2 group-hover:text-[#2563EB] dark:group-hover:text-[#42C8FF] transition-colors">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-600 dark:text-slate-300">
            <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-current shrink-0" />
            <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 tabular-nums">({product.reviewCount})</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span
              className={
                outOfStock
                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                  : 'text-emerald-700 dark:text-emerald-400 font-medium'
              }
            >
              {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold font-mono tabular-nums text-[#101C35] dark:text-white">
                {formatINR(finalPrice)}
              </span>
              {product.discountPercent > 0 && (
                <span className="text-xs font-mono tabular-nums text-slate-400 line-through">
                  {formatINR(product.price)}
                </span>
              )}
            </div>
            {product.discountPercent > 0 && (
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Save {product.discountPercent}%
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
};
