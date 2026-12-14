import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authFetch } from '../lib/firebase';
import { formatINR, getDiscountedUnitPrice } from '../utils/commerce';
import type { Product, ProductImage, ProductReview } from '../types/store';
import { ProductVisual } from '../components/ProductVisual';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    user,
    signIn,
    addToCart,
    isInWishlist,
    toggleWishlist,
    recentlyViewed,
    recordProductView,
    showToast,
  } = useStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [gallery, setGallery] = useState<ProductImage[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) return;
      setLoading(true);
      setError(null);
      setActiveImageIdx(0);
      setQuantity(1);
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Product not found');
        if (cancelled) return;
        setProduct(data.product);
        setGallery(data.gallery);
        setReviews(data.reviews);
        setRelated(data.relatedProducts);
        recordProductView(data.product);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load product');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id, recordProductView]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!user) {
      await signIn();
      return;
    }
    if (!revTitle.trim() || !revComment.trim()) {
      showToast('Please enter both a review title and comment.', 'error');
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await authFetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to post review');
      setReviews((prev) => [data.review, ...prev]);
      setRevTitle('');
      setRevComment('');
      showToast('Review published!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit review', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product specifications..." />;
  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <ErrorMessage message={error || 'Product not found.'} />
        <Link to="/shop" className="inline-block text-sm font-semibold text-[#2563EB] hover:underline">
          &larr; Back to Shop
        </Link>
      </div>
    );
  }

  const finalPrice = getDiscountedUnitPrice(product.price, product.discountPercent);
  const outOfStock = product.stock <= 0;
  const saved = isInWishlist(product.id);
  const activeImg = gallery[activeImageIdx]?.imageUrl || product.imageUrl;
  const filteredRecent = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 3);

  const handleBuyNow = async () => {
    await addToCart(product, quantity);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-[#101C35] dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/category/${product.categorySlug}`} className="hover:text-[#101C35] dark:hover:text-white">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#101C35] dark:text-white font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden">
            <ProductVisual
              imageUrl={activeImg}
              alt={product.name}
              categorySlug={product.categorySlug}
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((g, idx) => (
                <button
                  key={g.id || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${
                    idx === activeImageIdx
                      ? 'border-[#2563EB]'
                      : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductVisual
                    imageUrl={g.imageUrl}
                    alt={g.altText || product.name}
                    categorySlug={product.categorySlug}
                    compact
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#2563EB] dark:text-[#42C8FF]">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>SKU {product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-3 text-sm">
              <div className="flex items-center gap-1 text-[#F59E0B]">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-semibold text-[#101C35] dark:text-white tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-slate-400 tabular-nums">({product.reviewCount} verified ratings)</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span
                className={
                  outOfStock
                    ? 'text-rose-600 font-semibold'
                    : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                }
              >
                {outOfStock ? 'Out of stock' : `${product.stock} units in stock`}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold font-mono tabular-nums text-[#101C35] dark:text-white">
                {formatINR(finalPrice)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="text-base font-mono line-through text-slate-400 tabular-nums">
                    {formatINR(product.price)}
                  </span>
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {product.discountPercent}% off
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inclusive of all taxes · Free delivery on orders above ₹999
            </p>

            {/* Quantity & Actions */}
            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity)}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white text-sm font-semibold transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
                className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors ${
                  saved
                    ? 'border-[#101C35] bg-[#101C35] text-[#F59E0B]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#101C35] dark:bg-slate-800 hover:bg-[#1b2d52] disabled:opacity-40 text-white text-sm font-semibold transition-colors"
            >
              <Zap className="w-4 h-4 text-[#F59E0B]" />
              Buy Now
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Overview
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Technical Specifications */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Specifications
              </h2>
              <dl className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] divide-y divide-slate-100 dark:divide-slate-800">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                    <dt className="text-slate-500 dark:text-slate-400">{key}</dt>
                    <dd className="font-medium text-[#101C35] dark:text-white text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#101C35] dark:text-white">
              Write a Customer Review
            </h2>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label htmlFor="rev-rating" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Rating
                </label>
                <select
                  id="rev-rating"
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value={5}>5 Stars — Outstanding</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Solid</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Needs Improvement</option>
                </select>
              </div>
              <div>
                <label htmlFor="rev-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Headline
                </label>
                <input
                  id="rev-title"
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Summarize your experience"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label htmlFor="rev-comment" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Review Details
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share build quality, usability, and delivery notes..."
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submittingRev}
                className="w-full h-10 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                {user ? (submittingRev ? 'Publishing...' : 'Publish Review') : 'Sign In to Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#101C35] dark:text-white">
              Verified Reviews ({reviews.length})
            </h2>
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#F59E0B]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <h3 className="text-sm font-semibold text-[#101C35] dark:text-white">
                      {rev.title}
                    </h3>
                  </div>
                  {rev.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rev.comment}
                </p>
                <p className="text-xs text-slate-400">
                  {rev.authorName} ·{' '}
                  {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
            Related Products
          </h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Recently Viewed Products */}
      {filteredRecent.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
            Recently Viewed
          </h2>
          <ProductGrid products={filteredRecent} />
        </section>
      )}
    </div>
  );
};
