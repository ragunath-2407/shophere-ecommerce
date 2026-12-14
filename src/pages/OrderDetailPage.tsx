import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authFetch } from '../lib/firebase';
import { canCustomerCancelOrder, formatINR } from '../utils/commerce';
import type { OrderData } from '../types/store';
import { getOrderStatusStyle } from '../components/OrderCard';
import { ProductVisual } from '../components/ProductVisual';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

const TRACKING_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, authLoading, signIn, refreshCatalog, showToast } = useStore();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!user || !id) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch(`/api/orders/${encodeURIComponent(id!)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Unable to load order.');
        if (!cancelled) setOrder(data.order);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load order.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, id]);

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await authFetch(`/api/orders/${order.id}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to cancel order.');
      setOrder(data.order);
      refreshCatalog();
      showToast(`Order ${order.orderNumber} cancelled.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cancellation failed', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading) return <LoadingSpinner label="Verifying session..." />;
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign In to View Order Details</h1>
        <button
          type="button"
          onClick={signIn}
          className="px-6 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (loading) return <LoadingSpinner label="Loading order receipt..." />;
  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <ErrorMessage message={error || 'Order not found.'} />
        <Link to="/orders" className="text-sm font-semibold text-[#2563EB] hover:underline">
          &larr; Back to My Orders
        </Link>
      </div>
    );
  }

  const activeStepIdx = TRACKING_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#101C35] dark:hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Orders
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
            Order <span className="font-mono">{order.orderNumber}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}{' '}
            · Status:{' '}
            <span className={`font-semibold ${getOrderStatusStyle(order.status)}`}>
              {order.status}
            </span>
          </p>
        </div>

        {canCustomerCancelOrder(order.status) && (
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancelOrder}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Tracking Timeline */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6">
        <h2 className="text-sm font-semibold text-[#101C35] dark:text-white mb-5">
          Order Tracking
        </h2>
        {order.status === 'Cancelled' ? (
          <div className="flex items-center gap-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400">
            <XCircle className="w-5 h-5" />
            This order was cancelled and inventory has been restored.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = activeStepIdx >= idx || (order.status === 'Pending' && idx === 0);
              return (
                <div
                  key={step}
                  className={`rounded-lg border p-3.5 ${
                    reached
                      ? 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/20'
                      : 'border-slate-200 dark:border-slate-800 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        reached ? 'text-[#2563EB] dark:text-[#42C8FF]' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-sm font-semibold text-[#101C35] dark:text-white">
                      {step}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Items & Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#101C35] dark:text-white">
            Items ({order.items.length})
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {order.items.map((item, idx) => (
              <div key={item.id || idx} className="py-3 flex items-center gap-3.5">
                <div className="w-16 h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                  <ProductVisual imageUrl={item.productImage} alt={item.productName} />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.productId}`}
                    className="text-sm font-semibold text-[#101C35] dark:text-white hover:underline truncate block"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-slate-500 tabular-nums">Qty {item.quantity}</p>
                </div>
                <span className="text-sm font-mono font-semibold tabular-nums">
                  {formatINR(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-2 text-sm">
            <h2 className="font-semibold text-[#101C35] dark:text-white mb-2">
              Delivery Address
            </h2>
            <p className="font-medium">{order.customerName}</p>
            <p className="text-slate-600 dark:text-slate-300">{order.shippingAddress}</p>
            <p className="text-slate-600 dark:text-slate-300">
              {order.city}, {order.state} — {order.postalCode}
            </p>
            <p className="text-slate-500 pt-1">Phone: {order.customerPhone}</p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-2.5 text-sm">
            <h2 className="font-semibold text-[#101C35] dark:text-white mb-2">
              Payment Summary
            </h2>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <span>Discounts</span>
              <span className="font-mono tabular-nums">-{formatINR(order.discountTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Delivery</span>
              <span className="font-mono tabular-nums">
                {order.deliveryCharge === 0 ? 'Free' : formatINR(order.deliveryCharge)}
              </span>
            </div>
            <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-base">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
