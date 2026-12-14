import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <p className="font-mono text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF]">404</p>
      <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The product or page you requested could not be found. Return to the marketplace to keep
        browsing.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
        >
          Go Home
        </Link>
        <Link
          to="/shop"
          className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
};
