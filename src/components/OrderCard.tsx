import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { formatINR } from '../utils/commerce';
import type { OrderData } from '../types/store';

export function getOrderStatusStyle(status: string): string {
  switch (status) {
    case 'Delivered':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Shipped':
      return 'text-[#2563EB] dark:text-[#42C8FF]';
    case 'Confirmed':
    case 'Processing':
      return 'text-amber-700 dark:text-amber-400';
    case 'Cancelled':
      return 'text-rose-600 dark:text-rose-400';
    default:
      return 'text-slate-600 dark:text-slate-300';
  }
}

export const OrderCard: React.FC<{ order: OrderData }> = ({ order }) => {
  const placedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Link
      to={`/orders/${order.id}`}
      className="block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 hover:border-[#2563EB] dark:hover:border-[#42C8FF] transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-sm text-[#101C35] dark:text-white">
            {order.orderNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>Placed {placedDate}</span>
          <span aria-hidden="true">·</span>
          <span className={`font-semibold ${getOrderStatusStyle(order.status)}`}>
            {order.status}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-base font-bold font-mono tabular-nums text-[#101C35] dark:text-white">
            {formatINR(order.totalAmount)}
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
        <p className="truncate">
          {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
        </p>
        <span className="text-xs text-slate-400 uppercase tracking-wide shrink-0">
          {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Test'}
        </span>
      </div>
    </Link>
  );
};
