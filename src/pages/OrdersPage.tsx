import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authFetch } from '../lib/firebase';
import type { OrderData } from '../types/store';
import { OrderCard } from '../components/OrderCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

export const OrdersPage: React.FC = () => {
  const { user, authLoading, signIn } = useStore();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/orders');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load orders.');
      setOrders(data.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  if (authLoading) return <LoadingSpinner label="Checking session..." />;

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-[#2563EB]">
          <Package className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
          Sign In to Track Your Orders
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          View order receipts, live shipment milestones, and manage eligible cancellations.
        </p>
        <button
          type="button"
          onClick={signIn}
          className="px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            My Orders
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Order history and delivery tracking
          </p>
        </div>
        <Link
          to="/shop"
          className="text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline"
        >
          Shop More Products
        </Link>
      </div>

      {error && <ErrorMessage message={error} onRetry={loadOrders} />}
      {loading ? (
        <LoadingSpinner label="Fetching your orders..." />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-12 text-center space-y-4">
          <p className="font-display text-xl font-bold text-[#101C35] dark:text-white">
            No orders placed yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Once you complete checkout, your order confirmations and shipment status will appear
            here.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};
