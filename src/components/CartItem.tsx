import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatINR, getDiscountedUnitPrice } from '../utils/commerce';
import type { CartItemData } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface CartItemProps {
  item: CartItemData;
  onUpdateQty: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQty, onRemove }) => {
  const unitPrice = getDiscountedUnitPrice(item.price, item.discountPercent);
  const lineTotal = unitPrice * item.quantity;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      <Link
        to={`/product/${item.productId}`}
        className="w-24 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0"
      >
        <ProductVisual imageUrl={item.imageUrl} alt={item.name} />
      </Link>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">{item.brand}</p>
        <Link
          to={`/product/${item.productId}`}
          className="text-base font-semibold text-[#101C35] dark:text-white hover:text-[#2563EB] dark:hover:text-[#42C8FF] transition-colors line-clamp-1"
        >
          {item.name}
        </Link>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-sm font-mono font-semibold text-[#101C35] dark:text-white tabular-nums">
            {formatINR(unitPrice)}
          </span>
          {item.discountPercent > 0 && (
            <span className="text-xs font-mono text-slate-400 line-through tabular-nums">
              {formatINR(item.price)}
            </span>
          )}
          <span className="text-xs text-slate-400">· {item.stock} available</span>
        </div>
      </div>

      <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
            aria-label={`Decrease quantity of ${item.name}`}
            className="w-9 h-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-l-lg"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-10 text-center text-sm font-mono font-semibold tabular-nums text-[#101C35] dark:text-white">
            {item.quantity}
          </span>
          <button
            type="button"
            disabled={item.quantity >= item.stock}
            onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
            aria-label={`Increase quantity of ${item.name}`}
            className="w-9 h-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40 rounded-r-lg"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-right min-w-[84px]">
          <p className="text-base font-bold font-mono tabular-nums text-[#101C35] dark:text-white">
            {formatINR(lineTotal)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.productId)}
          aria-label={`Remove ${item.name} from cart`}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
