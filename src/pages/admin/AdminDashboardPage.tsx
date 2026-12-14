import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authFetch } from '../../lib/firebase';
import { formatINR } from '../../utils/commerce';
import type { AdminStats } from '../../types/store';
import { getOrderStatusStyle } from '../../components/OrderCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/stats');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load dashboard stats.');
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading store overview..." />;
  if (error || !stats) return <ErrorMessage message={error || 'No data available'} onRetry={fetchStats} />;

  const kpis = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue) },
    { label: 'Total Orders', value: String(stats.totalOrders) },
    { label: 'Pending Fulfillment', value: String(stats.pendingOrders) },
    { label: 'Catalog Products', value: String(stats.totalProducts) },
    { label: 'Registered Customers', value: String(stats.totalCustomers) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
            Marketplace Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live database metrics across catalog, orders, and customers.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-semibold"
        >
          Manage Catalog
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#101C35] dark:text-white mt-2">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#101C35] dark:text-white">
            Recent Orders
          </h2>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline"
          >
            View all orders
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No customer orders yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-semibold">Order</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                    <td className="px-6 py-3.5 font-mono font-semibold">{o.orderNumber}</td>
                    <td className="px-6 py-3.5">{o.customerName}</td>
                    <td className="px-6 py-3.5 text-xs uppercase text-slate-500">
                      {o.paymentMethod === 'cod' ? 'COD' : 'Razorpay'}
                    </td>
                    <td className={`px-6 py-3.5 font-semibold ${getOrderStatusStyle(o.status)}`}>
                      {o.status}
                    </td>
                    <td className="px-6 py-3.5 font-mono font-semibold tabular-nums text-right">
                      {formatINR(o.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
