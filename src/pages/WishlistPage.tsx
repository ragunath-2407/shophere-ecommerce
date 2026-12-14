import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WishlistItem } from '../components/WishlistItem';

export const WishlistPage: React.FC = () => {
  const { wishlistItems, products, addToCart, toggleWishlist } = useStore();

  const handleMoveToCart = async (item: (typeof wishlistItems)[number]) => {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) return;
    await addToCart(prod, 1);
    await toggleWishlist(prod);
  };

  const handleRemove = async (productId: number) => {
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      await toggleWishlist(prod);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101C35] dark:text-white">
            Saved Wishlist
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>
        <Link
          to="/shop"
          className="text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline"
        >
          Continue Shopping
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#101C35] dark:text-white">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Save favorite electronics, timepieces, and home pieces while you browse and move them
            to your cart anytime.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <WishlistItem
              key={item.productId}
              item={item}
              onMoveToCart={handleMoveToCart}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
};
