import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/commerce';
import { CartItem } from '../components/CartItem';

export const CartPage: React.FC = () => {
  const { cartItems, cartTotals, updateCartQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-12 sm:p-16 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-[#2563EB]">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
            Your Shopping Cart is Empty
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Add curated tech, apparel, or home essentials to get started. Orders above ₹999
            qualify for free express shipping.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/shop"
              className="px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
            >
              Browse Products
            </Link>
            <Link
              to="/deals"
              className="px-6 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              View Active Deals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            {cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        <Link
          to="/shop"
          className="text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Item List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] px-4 py-3 flex items-center gap-3 text-sm">
            <Truck className="w-4 h-4 text-[#2563EB] shrink-0" />
            {cartTotals.amountToFreeDelivery === 0 ? (
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                Your order qualifies for free express delivery.
              </span>
            ) : (
              <span className="text-slate-600 dark:text-slate-300">
                Add{' '}
                <strong className="font-mono text-[#101C35] dark:text-white">
                  {formatINR(cartTotals.amountToFreeDelivery)}
                </strong>{' '}
                more to unlock free shipping.
              </span>
            )}
          </div>

          {cartItems.map((item) => (
            <CartItem
              key={item.productId}
              item={item}
              onUpdateQty={updateCartQuantity}
              onRemove={removeFromCart}
            />
          ))}
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-[#101C35] dark:text-white">
            Order Summary
          </h2>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <dt>Subtotal ({cartTotals.itemCount} items)</dt>
              <dd className="font-mono tabular-nums">{formatINR(cartTotals.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <dt>Product Discounts</dt>
              <dd className="font-mono tabular-nums">-{formatINR(cartTotals.discountTotal)}</dd>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <dt>Delivery Charges</dt>
              <dd className="font-mono tabular-nums">
                {cartTotals.deliveryCharge === 0 ? 'Free' : formatINR(cartTotals.deliveryCharge)}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-[#101C35] dark:text-white">
              <dt>Total Payable</dt>
              <dd className="font-mono tabular-nums">{formatINR(cartTotals.finalTotal)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full h-12 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
