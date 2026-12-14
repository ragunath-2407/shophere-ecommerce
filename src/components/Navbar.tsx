import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Heart,
  Menu,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { SearchBar } from './SearchBar';

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    user,
    profile,
    cartTotals,
    wishlistItems,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-[#2563EB] dark:text-[#42C8FF] border-[#2563EB] dark:border-[#42C8FF]'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-[#101C35] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#101C35]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <Link to="/" aria-label="SHOPHERE Home" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Zone 2: Primary navigation + Search */}
        <div className="hidden lg:flex items-center gap-6 flex-1 max-w-2xl">
          <nav aria-label="Primary navigation" className="flex items-center gap-5">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/deals" className={navLinkClass}>
              Deals
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          </nav>
          <SearchBar className="flex-1 min-w-[200px]" />
        </div>

        {/* Zone 3: Actions & Primary Cart CTA */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistItems.length} saved)`}
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlistItems.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#F59E0B] text-[#101C35] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              aria-label="Admin Dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-10 rounded-lg text-xs font-semibold text-[#101C35] dark:text-[#42C8FF] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            to={user ? '/profile' : '/login'}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="hidden sm:inline-flex items-center gap-2 px-3 h-10 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <UserIcon className="w-4 h-4" />
            <span className="max-w-[96px] truncate">
              {user ? profile?.fullName || user.displayName?.split(' ')[0] || 'Account' : 'Sign In'}
            </span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping Cart with ${cartTotals.itemCount} items`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 h-9 sm:h-10 rounded-lg bg-[#101C35] dark:bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1a2c4f] dark:hover:bg-[#1d4ed8] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="px-1.5 py-0.5 rounded bg-white/15 text-xs font-mono tabular-nums">
              {cartTotals.itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] px-4 py-4 space-y-4">
          <SearchBar onNavigate={() => setMobileOpen(false)} />
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/shop', label: 'Shop All' },
              { to: '/categories', label: 'Categories' },
              { to: '/deals', label: 'Deals' },
              { to: '/shop?filter=new', label: 'New Arrivals' },
              { to: '/shop?filter=bestsellers', label: 'Best Sellers' },
              { to: '/orders', label: 'My Orders' },
              { to: '/wishlist', label: 'Wishlist' },
              { to: user ? '/profile' : '/login', label: user ? 'My Profile' : 'Sign In / Register' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] bg-blue-50 dark:bg-slate-800"
              >
                Admin Dashboard
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
