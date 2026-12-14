import React from 'react';
import { Banknote, Building2, CreditCard, Info, Smartphone } from 'lucide-react';
import type { ShippingInput } from '../utils/commerce';

export type PaymentMethodOption =
  | 'cod'
  | 'razorpay_upi'
  | 'razorpay_card'
  | 'razorpay_netbanking';

interface CheckoutFormProps {
  values: ShippingInput;
  errors: Record<string, string>;
  paymentMethod: PaymentMethodOption;
  razorpayConfigured: boolean;
  onChangeField: (field: keyof ShippingInput, value: string) => void;
  onChangePaymentMethod: (method: PaymentMethodOption) => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  values,
  errors,
  paymentMethod,
  razorpayConfigured,
  onChangeField,
  onChangePaymentMethod,
}) => {
  const inputClass = (field: keyof ShippingInput) =>
    `w-full h-11 px-3.5 rounded-lg border text-sm bg-white dark:bg-slate-900 text-[#101C35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
      errors[field]
        ? 'border-rose-500 dark:border-rose-500'
        : 'border-slate-200 dark:border-slate-700'
    }`;

  const paymentOptions: Array<{
    id: PaymentMethodOption;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    requiresGateway: boolean;
  }> = [
    {
      id: 'cod',
      label: 'Cash on Delivery (COD)',
      subtitle: 'Pay in cash or UPI upon doorstep delivery.',
      icon: <Banknote className="w-5 h-5 text-emerald-600" />,
      requiresGateway: false,
    },
    {
      id: 'razorpay_upi',
      label: 'UPI (Razorpay Test Mode)',
      subtitle: 'Pay via Razorpay Sandbox UPI checkout.',
      icon: <Smartphone className="w-5 h-5 text-[#2563EB]" />,
      requiresGateway: true,
    },
    {
      id: 'razorpay_card',
      label: 'Credit / Debit Card (Razorpay Test Mode)',
      subtitle: 'Verified via Razorpay Sandbox modal — card numbers never touch our server.',
      icon: <CreditCard className="w-5 h-5 text-[#2563EB]" />,
      requiresGateway: true,
    },
    {
      id: 'razorpay_netbanking',
      label: 'Net Banking (Razorpay Test Mode)',
      subtitle: 'Sandbox Net Banking through Razorpay Checkout.',
      icon: <Building2 className="w-5 h-5 text-[#2563EB]" />,
      requiresGateway: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Shipping Address Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#101C35] dark:text-white">
          1. Delivery Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              id="chk-name"
              type="text"
              value={values.customerName}
              onChange={(e) => onChangeField('customerName', e.target.value)}
              placeholder="Aarav Mehta"
              className={inputClass('customerName')}
            />
            {errors.customerName && (
              <p className="text-xs text-rose-600 mt-1">{errors.customerName}</p>
            )}
          </div>

          <div>
            <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="chk-email"
              type="email"
              value={values.customerEmail}
              onChange={(e) => onChangeField('customerEmail', e.target.value)}
              placeholder="you@example.com"
              className={inputClass('customerEmail')}
            />
            {errors.customerEmail && (
              <p className="text-xs text-rose-600 mt-1">{errors.customerEmail}</p>
            )}
          </div>

          <div>
            <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Phone Number
            </label>
            <input
              id="chk-phone"
              type="tel"
              value={values.customerPhone}
              onChange={(e) => onChangeField('customerPhone', e.target.value)}
              placeholder="9876543210"
              className={inputClass('customerPhone')}
            />
            {errors.customerPhone && (
              <p className="text-xs text-rose-600 mt-1">{errors.customerPhone}</p>
            )}
          </div>

          <div>
            <label htmlFor="chk-postal" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Postal Code
            </label>
            <input
              id="chk-postal"
              type="text"
              value={values.postalCode}
              onChange={(e) => onChangeField('postalCode', e.target.value)}
              placeholder="560038"
              className={inputClass('postalCode')}
            />
            {errors.postalCode && (
              <p className="text-xs text-rose-600 mt-1">{errors.postalCode}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="chk-address" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Street Address &amp; Apartment
            </label>
            <input
              id="chk-address"
              type="text"
              value={values.shippingAddress}
              onChange={(e) => onChangeField('shippingAddress', e.target.value)}
              placeholder="42 MG Road, Indiranagar"
              className={inputClass('shippingAddress')}
            />
            {errors.shippingAddress && (
              <p className="text-xs text-rose-600 mt-1">{errors.shippingAddress}</p>
            )}
          </div>

          <div>
            <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              City
            </label>
            <input
              id="chk-city"
              type="text"
              value={values.city}
              onChange={(e) => onChangeField('city', e.target.value)}
              placeholder="Bengaluru"
              className={inputClass('city')}
            />
            {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="chk-state" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              State
            </label>
            <input
              id="chk-state"
              type="text"
              value={values.state}
              onChange={(e) => onChangeField('state', e.target.value)}
              placeholder="Karnataka"
              className={inputClass('state')}
            />
            {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state}</p>}
          </div>
        </div>
      </section>

      {/* Payment Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#101C35] dark:text-white">
            2. Payment Method
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Test / Sandbox Gateway Integration
          </span>
        </div>

        <div className="space-y-3">
          {paymentOptions.map((opt) => {
            const disabled = opt.requiresGateway && !razorpayConfigured;
            const selected = paymentMethod === opt.id;
            return (
              <label
                key={opt.id}
                className={`flex items-start gap-3.5 p-4 rounded-xl border transition-colors ${
                  disabled
                    ? 'opacity-65 cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60'
                    : selected
                      ? 'cursor-pointer border-[#2563EB] bg-blue-50/40 dark:bg-blue-950/20'
                      : 'cursor-pointer border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={opt.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onChangePaymentMethod(opt.id)}
                  className="mt-1 accent-[#2563EB]"
                />
                <div className="mt-0.5 shrink-0">{opt.icon}</div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#101C35] dark:text-white">
                    {opt.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {opt.subtitle}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        {!razorpayConfigured && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#F59E0B]" />
            <p>
              Razorpay Test Mode keys (<code>RAZORPAY_KEY_ID</code> and{' '}
              <code>RAZORPAY_KEY_SECRET</code>) are not configured on the server yet, so
              Card, UPI, and Net Banking test checkouts are disabled rather than simulated.
              You can place real verified orders immediately with Cash on Delivery (COD).
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
