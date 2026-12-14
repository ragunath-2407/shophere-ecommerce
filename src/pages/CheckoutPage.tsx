import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authFetch } from '../lib/firebase';
import {
  formatINR,
  getDiscountedUnitPrice,
  validateShippingInput,
  type ShippingInput,
} from '../utils/commerce';
import { CheckoutForm, type PaymentMethodOption } from '../components/CheckoutForm';
import { LoadingSpinner } from '../components/LoadingSpinner';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    profile,
    authLoading,
    signIn,
    cartItems,
    cartTotals,
    clearLocalCart,
    refreshCatalog,
    showToast,
  } = useStore();

  const [shipping, setShipping] = useState<ShippingInput>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodOption>('cod');
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => setRazorpayConfigured(Boolean(d.razorpayConfigured)))
      .catch(() => setRazorpayConfigured(false));
  }, []);

  useEffect(() => {
    if (profile) {
      setShipping((prev) => ({
        customerName: prev.customerName || profile.fullName || '',
        customerEmail: prev.customerEmail || profile.email || '',
        customerPhone: prev.customerPhone || profile.phone || '',
        shippingAddress: prev.shippingAddress || profile.address || '',
        city: prev.city || profile.city || '',
        state: prev.state || profile.state || '',
        postalCode: prev.postalCode || profile.postalCode || '',
      }));
    }
  }, [profile]);

  const handleFieldChange = (field: keyof ShippingInput, value: string) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signIn();
      return;
    }

    const validation = validateShippingInput(shipping);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      showToast('Please review the highlighted delivery fields.', 'error');
      return;
    }

    const orderItemsPayload = cartItems.map((c) => ({
      productId: c.productId,
      quantity: c.quantity,
    }));

    setPlacingOrder(true);
    try {
      if (paymentMethod === 'cod') {
        const res = await authFetch('/api/orders', {
          method: 'POST',
          body: JSON.stringify({
            ...shipping,
            paymentMethod: 'cod',
            items: orderItemsPayload,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not place order.');
        clearLocalCart();
        refreshCatalog();
        navigate('/order-success', { state: { order: data.order } });
        return;
      }

      // Razorpay Test Mode Checkout
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout script. Check network access.');
      }

      const initRes = await authFetch('/api/payments/razorpay/order', {
        method: 'POST',
        body: JSON.stringify({ items: orderItemsPayload }),
      });
      const initData = await initRes.json();
      if (!initRes.ok) {
        throw new Error(initData.error || 'Could not initialize Razorpay Test order.');
      }

      const rzp = new window.Razorpay({
        key: initData.keyId,
        amount: initData.amount,
        currency: initData.currency,
        name: 'SHOPHERE',
        description: 'SHOPHERE Marketplace Order (Test Mode)',
        order_id: initData.razorpayOrderId,
        prefill: {
          name: shipping.customerName,
          email: shipping.customerEmail,
          contact: shipping.customerPhone,
        },
        theme: { color: '#2563EB' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await authFetch('/api/orders', {
              method: 'POST',
              body: JSON.stringify({
                ...shipping,
                paymentMethod,
                items: orderItemsPayload,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const orderData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(orderData.error || 'Payment verification failed.');
            }
            clearLocalCart();
            refreshCatalog();
            navigate('/order-success', { state: { order: orderData.order } });
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Verification failed', 'error');
            setPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
            showToast('Payment checkout dismissed.', 'info');
          },
        },
      });

      rzp.open();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Order failed.', 'error');
      setPlacingOrder(false);
    }
  };

  if (authLoading) return <LoadingSpinner label="Preparing secure checkout..." />;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
          No Items to Checkout
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add items to your shopping cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex px-6 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
        >
          Shop Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            Checkout
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Complete delivery address and select a verified payment option.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Lock className="w-4 h-4 text-emerald-600" />
          Server-side total &amp; signature verification
        </div>
      </div>

      {!user && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#101C35] dark:text-white">
              Sign in required to place and track your order
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Your cart items are preserved and will sync directly to your order receipt.
            </p>
          </div>
          <button
            type="button"
            onClick={signIn}
            className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            Sign In with Google
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <CheckoutForm
            values={shipping}
            errors={errors}
            paymentMethod={paymentMethod}
            razorpayConfigured={razorpayConfigured}
            onChangeField={handleFieldChange}
            onChangePaymentMethod={setPaymentMethod}
          />
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-[#101C35] dark:text-white">
            Order Summary
          </h2>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.productId} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#101C35] dark:text-white truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">Qty {item.quantity}</p>
                </div>
                <span className="font-mono font-semibold tabular-nums shrink-0">
                  {formatINR(getDiscountedUnitPrice(item.price, item.discountPercent) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <dl className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatINR(cartTotals.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <dt>Discount</dt>
              <dd className="font-mono tabular-nums">-{formatINR(cartTotals.discountTotal)}</dd>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <dt>Delivery</dt>
              <dd className="font-mono tabular-nums">
                {cartTotals.deliveryCharge === 0 ? 'Free' : formatINR(cartTotals.deliveryCharge)}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-[#101C35] dark:text-white">
              <dt>Final Payable</dt>
              <dd className="font-mono tabular-nums">{formatINR(cartTotals.finalTotal)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={placingOrder}
            className="w-full h-12 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            {placingOrder
              ? 'Processing Order...'
              : paymentMethod === 'cod'
                ? 'Confirm COD Order'
                : 'Pay via Razorpay Test Mode'}
          </button>
        </aside>
      </form>
    </div>
  );
};
