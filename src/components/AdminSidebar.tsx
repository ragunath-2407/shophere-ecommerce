import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#2563EB] text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-4 space-y-6">
      <div className="flex items-center justify-between lg:block">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            SHOPHERE Console
          </p>
          <p className="text-base font-display font-bold text-[#101C35] dark:text-white mt-0.5">
            Store Administration
          </p>
        </div>
        <Link
          to="/"
          className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#42C8FF]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Storefront
        </Link>
      </div>

      <nav aria-label="Admin navigation" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
        <NavLink to="/admin" end className={linkClass}>
          <BarChart3 className="w-4 h-4 shrink-0" />
          Overview
        </NavLink>
        <NavLink to="/admin/products" className={linkClass}>
          <Package className="w-4 h-4 shrink-0" />
          Products &amp; Categories
        </NavLink>
        <NavLink to="/admin/orders" className={linkClass}>
          <ShoppingCart className="w-4 h-4 shrink-0" />
          Orders
        </NavLink>
        <NavLink to="/admin/customers" className={linkClass}>
          <Users className="w-4 h-4 shrink-0" />
          Customers
        </NavLink>
      </nav>

      <div className="hidden lg:block pt-4 border-t border-slate-100 dark:border-slate-800">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#101C35] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Storefront
        </Link>
      </div>
    </aside>
  );
};
