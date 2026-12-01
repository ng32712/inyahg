import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Layers, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  getFeaturedProducts,
  getProductAccessAction,
  getRecentlyAddedProducts,
  resolveProductImage,
} from '../lib/storefront';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const {
    products,
    categories,
    storefrontSettings,
    catalogLoading,
    catalogError,
  } = useStore();
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [spotlightImgErr, setSpotlightImgErr] = useState(false);

  const spotlightProduct = useMemo(
    () =>
      products.find(
        (p) => p.id === storefrontSettings.spotlightProductId && p.published
      ) ||
      products.find((p) => p.published) ||
      products[0],
    [products, storefrontSettings.spotlightProductId]
  );

  const featuredProducts = useMemo(
    () => getFeaturedProducts(products, 3),
    [products]
  );

  const recentlyAdded = useMemo(() => {
    const featuredIds = new Set(featuredProducts.map((p) => p.id));
    return getRecentlyAddedProducts(products, 6, featuredIds);
  }, [products, featuredProducts]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/books?q=${encodeURIComponent(q)}` : '/books');
  };

  const spotlightAccess = spotlightProduct
    ? getProductAccessAction(spotlightProduct)
    : null;

  return (
    <div className="pt-16 bg-[#F3F1EA] text-[#23242B]">
      {/* 1. CLEAN HERO */}
      <section className="py-14 md:py-20 border-b border-[#E5E2D8]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#E56B5D]">
              {storefrontSettings.heroEyebrow || 'CraftedLabs Storefront'}
            </p>
            <h1 className="font-serif-editorial font-medium text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[1.05] tracking-tight text-[#23242B] [text-wrap:balance]">
              {storefrontSettings.heroHeadline ||
                'Your next great idea starts here.'}
            </h1>
            <p className="text-base md:text-lg text-[#6B6A64] leading-relaxed max-w-[52ch]">
              {storefrontSettings.heroSubtitle ||
                'Discover practical digital resources, creative tools, guides, and ideas designed to help you learn, build, and grow.'}
            </p>

            {/* Quick Search + Primary CTA */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-xl pt-1"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B6A64] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search guides, templates, AI prompts..."
                  aria-label="Search digital products"
                  className="w-full pl-11 pr-4 py-3.5 rounded-full bg-[#FAF9F5] border border-[#E5E2D8] text-sm text-[#23242B] placeholder:text-[#6B6A64] focus:outline-none focus:border-[#23242B]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] text-sm font-semibold whitespace-nowrap btn-tactile cursor-pointer"
              >
                <span>{storefrontSettings.heroCtaText || 'Explore Resources'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Spotlight Card */}
          <div className="lg:col-span-5">
            {spotlightProduct && spotlightAccess && (
              <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-4 shadow-sm">
                <Link
                  to={`/product/${spotlightProduct.slug}`}
                  className="block aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE6DA]"
                >
                  {!spotlightImgErr &&
                  (storefrontSettings.heroImage || spotlightProduct.image) ? (
                    <img
                      src={resolveProductImage(
                        storefrontSettings.heroImage || spotlightProduct.image
                      )}
                      alt={spotlightProduct.imageAlt || spotlightProduct.title}
                      referrerPolicy="no-referrer"
                      onError={() => setSpotlightImgErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EAE6DA]">
                      <Layers className="w-8 h-8 text-[#E56B5D] mb-2" />
                      <span className="font-serif-editorial text-sm font-medium text-[#23242B]">
                        {spotlightProduct.title}
                      </span>
                    </div>
                  )}
                </Link>
                <div className="mt-4 px-1 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E56B5D]">
                      Spotlight Resource
                    </p>
                    <Link
                      to={`/product/${spotlightProduct.slug}`}
                      className="font-serif-editorial font-semibold text-lg text-[#23242B] hover:text-[#E56B5D] truncate block"
                    >
                      {spotlightProduct.title}
                    </Link>
                    <p className="text-xs text-[#6B6A64] truncate">
                      {spotlightProduct.shortDesc}
                    </p>
                  </div>
                  <Link
                    to={`/product/${spotlightProduct.slug}`}
                    className="px-4 py-2 rounded-full bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] font-mono-tabular text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    {spotlightAccess.priceLabel}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {catalogError && (
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 pt-6">
          <div className="rounded-xl bg-[#FAF9F5] border border-[#E56B5D]/40 px-4 py-3 text-xs text-[#23242B]">
            {catalogError} Showing cached catalog items.
          </div>
        </div>
      )}

      {/* 2. FEATURED PRODUCTS */}
      <section className="py-16 md:py-20 bg-[#FAF9F5] border-b border-[#E5E2D8]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E56B5D] mb-1.5">
                Featured
              </p>
              <h2 className="font-serif-editorial font-medium text-3xl md:text-4xl tracking-tight text-[#23242B]">
                Featured resources
              </h2>
            </div>
            <Link
              to="/books"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#23242B] hover:text-[#E56B5D] whitespace-nowrap"
            >
              View full catalog
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {catalogLoading && featuredProducts.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-2xl bg-[#F3F1EA] border border-[#E5E2D8] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. CATEGORIES */}
      <section
        id="categories"
        className="py-16 md:py-20 bg-[#F3F1EA] border-b border-[#E5E2D8]"
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E56B5D] mb-1.5">
                Categories
              </p>
              <h2 className="font-serif-editorial font-medium text-3xl md:text-4xl tracking-tight text-[#23242B]">
                Browse by discipline
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/books?category=${encodeURIComponent(cat.id)}`}
                className="group rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCBC0]"
              >
                <div>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE6DA] mb-4 border border-[#E5E2D8]">
                    <img
                      src={resolveProductImage(cat.image)}
                      alt={cat.imageAlt || cat.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="font-serif-editorial font-semibold text-lg text-[#23242B] leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-[#6B6A64] mt-1.5 leading-relaxed line-clamp-2">
                    {cat.shortDesc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E56B5D]">
                  Explore
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. RECENTLY ADDED */}
      <section className="py-16 md:py-20 bg-[#FAF9F5]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E56B5D] mb-1.5">
                Recently Added
              </p>
              <h2 className="font-serif-editorial font-medium text-3xl md:text-4xl tracking-tight text-[#23242B]">
                Latest tools &amp; guides
              </h2>
            </div>
            <Link
              to="/books"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] text-xs font-semibold whitespace-nowrap btn-tactile"
            >
              Browse All Resources
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentlyAdded.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
