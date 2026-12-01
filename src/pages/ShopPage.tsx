import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  filterStoreProducts,
  type AccessFilter,
  type StoreSortOption,
} from '../lib/storefront';
import ProductCard from '../components/ProductCard';

const PAGE_SIZE = 9;

export default function ShopPage() {
  const { products, categories, storefrontSettings, catalogLoading } =
    useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const [category, setCategory] = useState<string>(initialCat);
  const [search, setSearch] = useState(initialQuery);
  const [accessFilter, setAccessFilter] = useState<AccessFilter>('all');
  const [sortBy, setSortBy] = useState<StoreSortOption>('recent');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && categories.some((c) => c.id === paramCat)) {
      setCategory(paramCat);
    } else if (!paramCat) {
      setCategory('all');
    }

    const paramQ = searchParams.get('q');
    if (paramQ !== null) {
      setSearch(paramQ);
    }
  }, [searchParams, categories]);

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    setVisibleCount(PAGE_SIZE);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', next);
    }
    setSearchParams(nextParams);
  };

  const filteredProducts = useMemo(
    () =>
      filterStoreProducts(products, {
        category,
        search,
        accessFilter,
        sortBy,
      }),
    [products, category, search, accessFilter, sortBy]
  );

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleProducts.length < filteredProducts.length;

  const resetAll = () => {
    setSearch('');
    setAccessFilter('all');
    setSortBy('recent');
    setCategory('all');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-[#F3F1EA]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="max-w-3xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E56B5D] mb-2">
            {storefrontSettings.storeName || 'CraftedLabs'} Catalog
          </p>
          <h1 className="font-serif-editorial font-medium text-4xl md:text-5xl tracking-tight text-[#23242B]">
            Digital Resources &amp; Guides
          </h1>
          <p className="text-base text-[#6B6A64] mt-3 leading-relaxed">
            Access free starter resources directly or purchase premium editions
            seamlessly through Nestuge.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 relative">
              <Search className="w-4 h-4 text-[#6B6A64] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search by title, description, or file format..."
                aria-label="Search store products"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-[#E5E2D8] text-sm text-[#23242B] focus:outline-none focus:border-[#23242B]"
              />
            </div>

            <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6A64]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#E56B5D]" />
                <span>Access:</span>
              </div>
              <select
                value={accessFilter}
                onChange={(e) => {
                  setAccessFilter(e.target.value as AccessFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by free or paid"
                className="px-3.5 py-2 rounded-full bg-white border border-[#E5E2D8] text-xs font-medium text-[#23242B] focus:outline-none focus:border-[#23242B]"
              >
                <option value="all">All (Free &amp; Paid)</option>
                <option value="free">Free Resources</option>
                <option value="paid">Paid Products</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as StoreSortOption)}
                aria-label="Sort products"
                className="px-3.5 py-2 rounded-full bg-white border border-[#E5E2D8] text-xs font-medium text-[#23242B] focus:outline-none focus:border-[#23242B]"
              >
                <option value="recent">Sort: Recently Added</option>
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Dynamic Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5E2D8]">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                category === 'all'
                  ? 'bg-[#23242B] text-[#FAF9F5]'
                  : 'bg-[#F3F1EA] text-[#6B6A64] hover:text-[#23242B]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  category === cat.id
                    ? 'bg-[#23242B] text-[#FAF9F5]'
                    : 'bg-[#F3F1EA] text-[#6B6A64] hover:text-[#23242B]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs text-[#6B6A64]">
          <span>
            Showing{' '}
            <strong className="font-mono-tabular text-[#23242B]">
              {visibleProducts.length}
            </strong>{' '}
            of{' '}
            <strong className="font-mono-tabular text-[#23242B]">
              {filteredProducts.length}
            </strong>{' '}
            resources
          </span>
        </div>

        {catalogLoading && visibleProducts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] animate-pulse"
              />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-12 text-center max-w-lg mx-auto">
            <h2 className="font-serif-editorial font-medium text-2xl text-[#23242B]">
              No matching resources found
            </h2>
            <p className="text-sm text-[#6B6A64] mt-2">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 px-6 py-3 rounded-full bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] text-sm font-semibold btn-tactile cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="px-7 py-3.5 rounded-full bg-[#FAF9F5] border border-[#E5E2D8] hover:border-[#23242B] text-sm font-semibold text-[#23242B] btn-tactile cursor-pointer"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
