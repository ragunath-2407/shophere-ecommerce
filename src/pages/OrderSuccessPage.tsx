import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { formatINR } from '../utils/commerce';
import type { OrderData } from '../types/store';

export const OrderSuccessPage: React.FC = () => {
  const location = useLocation();
  const order = (location.state as { order?: OrderData } | null)?.order;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-8 sm:p-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            {order ? `Order ${order.orderNumber} Confirmed` : 'Order Confirmed'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Thank you for shopping with SHOPHERE. We are preparing your shipment and have saved
            your receipt in My Orders.
          </p>
        </div>

        {order && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 p-5 text-left space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono font-semibold text-[#101C35] dark:text-white">
                {order.orderNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-medium text-[#101C35] dark:text-white">
                {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Test Verified'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Delivering To</span>
              <span className="font-medium text-[#101C35] dark:text-white text-right">
                {order.customerName}, {order.city}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-base">
              <span>Total Amount</span>
              <span className="font-mono tabular-nums">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={order ? `/orders/${order.id}` : '/orders'}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
          >
            <Package className="w-4 h-4" />
            Track Order
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
