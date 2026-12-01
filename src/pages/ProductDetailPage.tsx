import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Download,
  FileText,
  Layers,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  downloadFreeProduct,
  getCategoryName,
  getProductAccessAction,
  initiateNestugeCheckout,
  resolveProductImage,
} from '../lib/storefront';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, categories } = useStore();

  const product = products.find((p) => p.slug === slug && p.published);
  const [imgError, setImgError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [downloadNotice, setDownloadNotice] = useState('');

  if (!product) {
    return (
      <div className="pt-32 pb-24 min-h-[75vh] bg-[#F3F1EA] px-5">
        <div className="max-w-lg mx-auto rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-10 text-center">
          <h1 className="font-serif-editorial font-medium text-2xl text-[#23242B]">
            Product not found
          </h1>
          <p className="text-sm text-[#6B6A64] mt-2">
            This resource may have been unpublished or moved.
          </p>
          <Link
            to="/books"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#23242B] text-[#FAF9F5] text-sm font-semibold"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = getCategoryName(categories, product.category);
  const access = getProductAccessAction(product);

  const related = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.published &&
        p.accessType !== 'unavailable'
    )
    .sort((a, b) =>
      a.category === product.category
        ? -1
        : b.category === product.category
        ? 1
        : 0
    )
    .slice(0, 3);

  const handlePrimaryAction = async () => {
    if (busy || !access.canTransact) return;
    setActionError('');
    setDownloadNotice('');
    setBusy(true);
    try {
      if (access.mode === 'free') {
        await downloadFreeProduct(product);
        setDownloadNotice('Your download has started.');
      } else if (access.mode === 'paid') {
        await initiateNestugeCheckout(product);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not complete request.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-[#F3F1EA]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        {/* Minimal Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs text-[#6B6A64]">
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 hover:text-[#23242B] font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Catalog
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/books?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#23242B]"
          >
            {categoryName}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#23242B] font-medium truncate">
            {product.title}
          </span>
        </div>

        {/* Main Split Module: Cover Left, Contiguous Access/Purchase Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Large Product Cover & Description */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-3">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE6DA]">
                {!imgError && product.image ? (
                  <img
                    src={resolveProductImage(product.image)}
                    alt={product.imageAlt || product.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F3F1EA] to-[#EAE6DA]">
                    <Layers className="w-10 h-10 text-[#E56B5D] mb-2" />
                    <span className="font-serif-editorial font-medium text-base text-[#23242B]">
                      {product.title}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {product.benefits.length > 0 && (
              <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-6 space-y-3">
                <h2 className="font-serif-editorial font-medium text-xl text-[#23242B]">
                  Key Benefits
                </h2>
                <ul className="space-y-2.5 text-sm text-[#6B6A64]">
                  {product.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#E56B5D] shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Contiguous Purchase / Access Module */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] p-6 md:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E56B5D] mb-2">
                {categoryName}
              </p>
              <h1 className="font-serif-editorial font-medium text-3xl md:text-4xl tracking-tight text-[#23242B]">
                {product.title}
              </h1>
              {product.subtitle && (
                <p className="text-base text-[#6B6A64] mt-2 leading-relaxed">
                  {product.subtitle}
                </p>
              )}
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#E5E2D8]">
              <span
                className={`font-mono-tabular font-bold text-3xl ${
                  access.mode === 'free' ? 'text-[#E56B5D]' : 'text-[#23242B]'
                }`}
              >
                {access.mode === 'free' ? 'FREE' : access.priceLabel}
              </span>
              {product.compareAtPrice && access.mode === 'paid' && (
                <span className="font-mono-tabular text-base text-[#6B6A64] line-through">
                  ${product.compareAtPrice}
                </span>
              )}
              <span className="text-xs text-[#6B6A64]">{access.helperText}</span>
            </div>

            <p className="text-sm text-[#6B6A64] leading-relaxed whitespace-pre-line">
              {product.fullDesc || product.shortDesc}
            </p>

            {/* Access / Purchase Button */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={busy || !access.canTransact}
                onClick={() => void handlePrimaryAction()}
                className={`w-full py-4 px-6 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 btn-tactile ${
                  access.canTransact
                    ? 'bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] cursor-pointer'
                    : 'bg-[#EAE6DA] text-[#6B6A64] cursor-not-allowed'
                }`}
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : access.mode === 'free' ? (
                  <Download className="w-4 h-4" />
                ) : access.mode === 'paid' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : null}
                <span>
                  {busy
                    ? access.mode === 'free'
                      ? 'Preparing Download...'
                      : 'Redirecting to Checkout...'
                    : access.label}
                </span>
              </button>

              {downloadNotice && (
                <p className="text-xs font-medium text-[#23242B] bg-[#F3F1EA] border border-[#E5E2D8] rounded-xl px-4 py-2.5">
                  {downloadNotice}
                </p>
              )}
              {actionError && (
                <p className="text-xs font-medium text-[#E56B5D] bg-[#E56B5D]/10 border border-[#E56B5D]/30 rounded-xl px-4 py-2.5">
                  {actionError}
                </p>
              )}

              <div className="flex items-center gap-2 text-xs text-[#6B6A64]">
                <ShieldCheck className="w-4 h-4 text-[#E56B5D] shrink-0" />
                <span>
                  {access.mode === 'paid'
                    ? 'Paid orders are processed securely via Nestuge.'
                    : access.mode === 'free'
                    ? 'Free digital resource — instant direct download.'
                    : 'Currently unavailable for new orders.'}
                </span>
              </div>

              {product.deliveryReference && (
                <p className="text-xs text-[#6B6A64] bg-[#F3F1EA] rounded-xl px-3.5 py-2.5 border border-[#E5E2D8]">
                  Delivery note: {product.deliveryReference}
                </p>
              )}
            </div>

            {/* What's Included */}
            {product.whatsIncluded.length > 0 && (
              <div className="pt-5 border-t border-[#E5E2D8]">
                <h2 className="font-serif-editorial font-medium text-lg text-[#23242B] mb-3">
                  What&apos;s Included
                </h2>
                <ul className="space-y-2">
                  {product.whatsIncluded.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#6B6A64]"
                    >
                      <Check className="w-4 h-4 text-[#E56B5D] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* File Formats */}
            <div className="pt-5 border-t border-[#E5E2D8] flex flex-wrap items-start justify-between gap-4 text-xs">
              <div className="space-y-1">
                <h3 className="font-semibold text-[#23242B] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#E56B5D]" />
                  File Formats
                </h3>
                <p className="text-[#6B6A64]">
                  {product.fileFormats.length > 0
                    ? product.fileFormats.join(' · ')
                    : product.productType}
                </p>
              </div>
              {product.hasUploadedFile && product.deliverableFileName && (
                <div className="text-right">
                  <span className="font-semibold text-[#23242B] block">
                    Attached Package
                  </span>
                  <span className="font-mono-tabular text-[#6B6A64]">
                    {product.deliverableFileName}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-serif-editorial font-medium text-2xl md:text-3xl text-[#23242B] mb-8">
              Related resources
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
