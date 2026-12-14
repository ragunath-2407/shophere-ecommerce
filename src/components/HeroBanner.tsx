import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
      <div className="rounded-2xl overflow-hidden bg-[#101C35] text-white border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center gap-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#42C8FF]">
              SHOPHERE Flagship Collection
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-balance">
              Everything You Love. One Place.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-lg">
              Discover curated audio, smartphones, mechanical watches, home essentials, and
              everyday staples delivered quickly with transparent pricing.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center px-6 py-3 rounded-lg border border-slate-600 hover:border-slate-400 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Explore Categories
              </Link>
            </div>
          </div>

          {/* Right Editorial Photography */}
          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[420px]">
            <img
              src="/src/assets/images/hero_shophere_editorial_1797258374799.jpg"
              alt="SHOPHERE curated audio, smartwatch, and smartphone showcase"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div
              className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#101C35] to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* 4-Column Retail Promise Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {[
          {
            icon: <Truck className="w-5 h-5 text-[#2563EB] dark:text-[#42C8FF]" />,
            title: 'Free Express Delivery',
            desc: 'On all orders above ₹999',
          },
          {
            icon: <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#42C8FF]" />,
            title: 'Verified Authenticity',
            desc: 'Official brand warranty included',
          },
          {
            icon: <Wallet className="w-5 h-5 text-[#2563EB] dark:text-[#42C8FF]" />,
            title: 'Flexible Checkout',
            desc: 'Cash on Delivery & Razorpay Test',
          },
          {
            icon: <RotateCcw className="w-5 h-5 text-[#2563EB] dark:text-[#42C8FF]" />,
            title: '7-Day Easy Returns',
            desc: 'Hassle-free pickup & refunds',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-4 flex items-start gap-3"
          >
            <div className="mt-0.5 shrink-0">{item.icon}</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#101C35] dark:text-white">{item.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
