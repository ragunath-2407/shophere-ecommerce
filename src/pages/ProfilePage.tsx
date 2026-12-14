import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Package, Save, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authFetch } from '../lib/firebase';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ProfilePage: React.FC = () => {
  const { user, profile, authLoading, signIn, signOut, refreshProfile, showToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
      setCity(profile.city || '');
      setStateVal(profile.state || '');
      setPostalCode(profile.postalCode || '');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          phone,
          address,
          city,
          state: stateVal,
          postalCode,
        }),
      });
      if (!res.ok) throw new Error('Failed to save profile.');
      await refreshProfile();
      showToast('Profile and default shipping address saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) return <LoadingSpinner label="Loading your profile..." />;

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
          Sign In to View Your Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage your delivery address, view past orders, and sync your wishlist.
        </p>
        <button
          type="button"
          onClick={signIn}
          className="px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            My Account
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {profile?.email || user.email} · {profile?.role === 'admin' ? 'Administrator' : 'Customer'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#101C35] dark:bg-[#2563EB] text-white text-xs font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Console
            </Link>
          )}
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Package className="w-4 h-4" />
            My Orders
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-display text-xl font-bold text-[#101C35] dark:text-white">
          Default Delivery Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-address" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Street Address
            </label>
            <input
              id="prof-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-city" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-state" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              State
            </label>
            <input
              id="prof-state"
              type="text"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-postal" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Postal Code
            </label>
            <input
              id="prof-postal"
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 h-11 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};
