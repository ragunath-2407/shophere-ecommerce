import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Navbar } from '../components/Navbar';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, authLoading, signIn } = useStore();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
        <Navbar />
        <LoadingSpinner label="Verifying administrator credentials..." />
      </div>
    );
  }

  if (!user || profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220] text-[#101C35] dark:text-slate-100">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold">Administrator Access Required</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {!user
              ? 'Sign in with an authorized SHOPHERE administrator account to access store management.'
              : 'Your current account has customer permissions. Only authorized administrator accounts can access this workspace.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            {!user && (
              <button
                type="button"
                onClick={signIn}
                className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
              >
                Sign In with Google
              </button>
            )}
            <Link
              to="/"
              className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1220] text-[#101C35] dark:text-slate-100">
      <Navbar />
      <div className="flex-1 flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-8 max-w-7xl">{children}</main>
      </div>
    </div>
  );
};
