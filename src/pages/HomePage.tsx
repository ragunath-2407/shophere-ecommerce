import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HeroBanner } from '../components/HeroBanner';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

type ShowcaseTab = 'trending' | 'bestsellers' | 'new' | 'deals' | 'recommended';

const FEATURED_BRANDS = [
  { name: 'Aethel Audio', specialty: 'Acoustic Engineering' },
  { name: 'Veloce Mobile', specialty: 'Flagship 5G Devices' },
  { name: 'Krono Systems', specialty: 'Creator Workstations' },
  { name: 'Alpine Horology', specialty: 'Automatic Timepieces' },
  { name: 'Aspire Athletics', specialty: 'Distance Footwear' },
  { name: 'BaristaCraft', specialty: 'Precision Kitchen' },
];

const TESTIMONIALS = [
  {
    name: 'Meera Nair',
    role: 'Product Architect',
    organization: 'Studio Kora, Bengaluru',
    quote:
      'Ordered the Krono Creator Pro and Aethel headphones on Tuesday morning—both arrived sealed by Wednesday afternoon with transparent GST invoicing.',
  },
  {
    name: 'Kabir Malhotra',
    role: 'Industrial Designer',
    organization: 'FormLab, Mumbai',
    quote:
      'The category filtering and verified spec sheets make comparing gear effortless without sifting through duplicate third-party listings.',
  },
  {
    name: 'Divya Subramanian',
    role: 'Marathon Coach',
    organization: 'Pace Collective, Chennai',
    quote:
      'Consistent stock accuracy, fast Cash on Delivery settlement, and clear order status milestones from confirmation to doorstep handoff.',
  },
];

export const HomePage: React.FC = () => {
  const { categories, products, catalogLoading, catalogError, refreshCatalog } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('trending');

  const categoryCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of products) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const tabProducts = useMemo(() => {
    const prioritizePhotos = (list: typeof products) =>
      [...list].sort((a, b) => {
        const aPhoto = !a.imageUrl.startsWith('svg://') ? 0 : 1;
        const bPhoto = !b.imageUrl.startsWith('svg://') ? 0 : 1;
        return aPhoto - bPhoto || a.id - b.id;
      });

    switch (activeTab) {
      case 'trending':
        return prioritizePhotos(products.filter((p) => p.isTrending)).slice(0, 6);
      case 'bestsellers':
        return prioritizePhotos(products.filter((p) => p.isBestSeller)).slice(0, 6);
      case 'new':
        return prioritizePhotos(products.filter((p) => p.isNewArrival)).slice(0, 6);
      case 'deals':
        return prioritizePhotos(products.filter((p) => p.isDeal || p.discountPercent >= 15)).slice(0, 6);
      case 'recommended':
      default:
        return [...products]
          .sort((a, b) => {
            const aPhoto = !a.imageUrl.startsWith('svg://') ? 0 : 1;
            const bPhoto = !b.imageUrl.startsWith('svg://') ? 0 : 1;
            return aPhoto - bPhoto || b.rating - a.rating;
          })
          .slice(0, 6);
    }
  }, [products, activeTab]);

  const featuredCategories = categories.slice(0, 8);

  return (
    <div className="space-y-16">
      <HeroBanner />

      {/* Section 1: Curated Collections with Segmented Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white tracking-tight">
              Curated Collections
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Explore trending hardware, best sellers, new arrivals, and active member savings.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Product showcase collections"
            className="max-w-full flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto"
          >
            {(
              [
                { id: 'trending', label: 'Trending' },
                { id: 'bestsellers', label: 'Best Sellers' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'deals', label: 'Exclusive Deals' },
                { id: 'recommended', label: 'Recommended' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#101C35] text-[#101C35] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#101C35] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {catalogError && <ErrorMessage message={catalogError} onRetry={refreshCatalog} />}
        {catalogLoading ? <ProductGridSkeleton count={6} /> : <ProductGrid products={tabProducts} />}

        <div className="flex justify-end">
          <Link
            to={activeTab === 'deals' ? '/deals' : '/shop'}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline"
          >
            View full catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Section 2: Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              17 specialized departments curated for work, home, and lifestyle.
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#42C8FF] hover:underline whitespace-nowrap shrink-0"
          >
            All 17 Categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredCategories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              productCount={categoryCounts.get(cat.id) ?? 0}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Popular Brands & Verified Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#101C35] dark:text-white">
              Partner Brands
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Official warranty &amp; direct brand sourcing
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?q=${encodeURIComponent(brand.name)}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 p-4 hover:border-[#2563EB] transition-colors"
              >
                <p className="text-sm font-bold text-[#101C35] dark:text-white">{brand.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{brand.specialty}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#101C35] dark:text-white">
              Customer Stories
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Feedback from verified SHOPHERE shoppers across India.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#F59E0B]" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-semibold text-[#101C35] dark:text-white">{item.name}</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.role} · {item.organization}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
