import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Trash2 } from 'lucide-react';
import { formatINR, getDiscountedUnitPrice } from '../utils/commerce';
import type { WishlistItemData } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface WishlistItemProps {
  item: WishlistItemData;
  onMoveToCart: (item: WishlistItemData) => void;
  onRemove: (productId: number) => void;
}

export const WishlistItem: React.FC<WishlistItemProps> = ({
  item,
  onMoveToCart,
  onRemove,
}) => {
  const finalPrice = getDiscountedUnitPrice(item.price, item.discountPercent);
  const outOfStock = item.stock <= 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden flex flex-col">
      <Link
        to={`/product/${item.productId}`}
        className="aspect-[4/3] bg-slate-50 dark:bg-slate-900 overflow-hidden"
      >
        <ProductVisual imageUrl={item.imageUrl} alt={item.name} />
      </Link>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{item.brand}</p>
          <Link
            to={`/product/${item.productId}`}
            className="text-base font-semibold text-[#101C35] dark:text-white hover:text-[#2563EB] dark:hover:text-[#42C8FF] line-clamp-2 mt-0.5"
          >
            {item.name}
          </Link>
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-current" />
            <span className="font-semibold tabular-nums">{item.rating.toFixed(1)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-[#101C35] dark:text-white tabular-nums">
              {formatINR(finalPrice)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onMoveToCart(item)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Out of stock' : 'Move to Cart'}
          </button>
          <button
            type="button"
            onClick={() => onRemove(item.productId)}
            aria-label={`Remove ${item.name} from wishlist`}
            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-rose-600 hover:border-rose-300 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
