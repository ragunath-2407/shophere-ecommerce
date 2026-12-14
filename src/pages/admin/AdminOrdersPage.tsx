import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { authFetch } from '../../lib/firebase';
import { ALL_ORDER_STATUSES, formatINR } from '../../utils/commerce';
import type { OrderData } from '../../types/store';
import { getOrderStatusStyle } from '../../components/OrderCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';

export const AdminOrdersPage: React.FC = () => {
  const { showToast } = useStore();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/orders');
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
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update status.');
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: data.order.status } : o)),
      );
      showToast(`Order status updated to ${status}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading customer orders..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadOrders} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
          Order Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Inspect fulfillment details and update live order stages.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-12 text-center text-sm text-slate-500">
          No customer orders have been placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm">{order.orderNumber}</span>
                    <span className={`text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {order.customerName} ({order.customerEmail}) · {order.city}, {order.state}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold tabular-nums text-base">
                    {formatINR(order.totalAmount)}
                  </span>
                  <select
                    aria-label={`Update status for ${order.orderNumber}`}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold"
                  >
                    {ALL_ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {order.items.map((item, idx) => (
                  <p key={item.id || idx}>
                    {item.productName} × {item.quantity} ({formatINR(item.lineTotal)})
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
