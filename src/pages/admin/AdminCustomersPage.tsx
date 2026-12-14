import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { authFetch } from '../../lib/firebase';
import { formatINR } from '../../utils/commerce';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';

interface AdminCustomerRow {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  city: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export const AdminCustomersPage: React.FC = () => {
  const { showToast } = useStore();
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/customers');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load customers.');
      setCustomers(data.customers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const toggleActive = async (cust: AdminCustomerRow) => {
    try {
      const res = await authFetch(`/api/admin/customers/${cust.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !cust.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to update account.');
      setCustomers((prev) =>
        prev.map((c) => (c.id === cust.id ? { ...c, isActive: data.customer.isActive } : c)),
      );
      showToast(
        `${cust.email} ${data.customer.isActive ? 'activated' : 'deactivated'}.`,
        'info',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading customer directory..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadCustomers} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
          Customer Directory
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {customers.length} registered accounts
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold text-right">Orders</th>
                <th className="px-5 py-3 font-semibold text-right">Total Spent</th>
                <th className="px-5 py-3 font-semibold text-right">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#101C35] dark:text-white">
                      {c.fullName || c.email.split('@')[0]}
                    </p>
                    <p className="text-xs text-slate-400">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 capitalize">{c.role}</td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums">{c.orderCount}</td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                    {formatINR(c.totalSpent)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        c.isActive
                          ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600'
                          : 'border-emerald-300 text-emerald-700'
                      }`}
                    >
                      {c.isActive ? 'Active (Disable)' : 'Disabled (Restore)'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
