import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { user, signIn, authLoading } = useStore();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/profile', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleGoogleAuth = async () => {
    setSubmitting(true);
    try {
      await signIn();
      navigate('/profile');
    } catch {
      // toast handled in StoreContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-8 space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101C35] dark:text-white pt-2">
            {mode === 'login' ? 'Sign in to SHOPHERE' : 'Create your SHOPHERE account'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Access your saved cart, wishlist, delivery addresses, and real-time order tracking.
          </p>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleAuth}
          className="w-full h-12 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors"
        >
          <span>{submitting ? 'Connecting...' : 'Continue with Google'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            Protected by Firebase Authentication. Passwords and tokens are verified securely;
            cart and wishlist items merge automatically upon sign-in.
          </p>
        </div>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          {mode === 'login' ? (
            <p>
              New to SHOPHERE?{' '}
              <Link to="/register" className="font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline">
                Create an account
              </Link>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
