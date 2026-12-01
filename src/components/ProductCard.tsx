import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download, Layers, Loader2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  downloadFreeProduct,
  getCategoryName,
  getProductAccessAction,
  initiateNestugeCheckout,
  resolveProductImage,
} from '../lib/storefront';
import type { Product } from '../types/store';

export default function ProductCard({
  product,
  previewOnly = false,
}: {
  product: Product;
  previewOnly?: boolean;
}) {
  const { categories } = useStore();
  const [imgError, setImgError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const categoryName = getCategoryName(categories, product.category);
  const access = getProductAccessAction(product);

  const handlePrimaryAction = async () => {
    if (previewOnly || busy || !access.canTransact) return;
    setActionError('');
    setBusy(true);
    try {
      if (access.mode === 'free') {
        await downloadFreeProduct(product);
      } else if (access.mode === 'paid') {
        await initiateNestugeCheckout(product);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to complete request.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="group rounded-2xl bg-[#FAF9F5] border border-[#E5E2D8] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCBC0] hover:shadow-sm">
      <Link
        to={previewOnly ? '#' : `/product/${product.slug}`}
        onClick={previewOnly ? (e) => e.preventDefault() : undefined}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE6DA] block"
      >
        {!imgError && product.image ? (
          <img
            src={resolveProductImage(product.image)}
            alt={product.imageAlt || product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3F1EA] to-[#EAE6DA]">
            <Layers className="w-8 h-8 text-[#E56B5D] mb-2" />
            <span className="font-serif-editorial font-medium text-sm text-[#23242B]">
              {product.title}
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6A64] mb-1.5 truncate">
            {categoryName}
          </p>

          <Link
            to={previewOnly ? '#' : `/product/${product.slug}`}
            onClick={previewOnly ? (e) => e.preventDefault() : undefined}
            className="block"
          >
            <h3 className="font-serif-editorial font-semibold text-lg text-[#23242B] group-hover:text-[#E56B5D] transition-colors leading-snug line-clamp-2">
              {product.title}
            </h3>
          </Link>

          <p className="text-sm text-[#6B6A64] mt-1.5 leading-relaxed line-clamp-2">
            {product.shortDesc}
          </p>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-[#E5E2D8]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 min-w-0">
              <span
                className={`font-mono-tabular font-bold text-base ${
                  access.mode === 'free'
                    ? 'text-[#E56B5D]'
                    : access.mode === 'unavailable'
                    ? 'text-[#6B6A64]'
                    : 'text-[#23242B]'
                }`}
              >
                {access.priceLabel}
              </span>
              {product.compareAtPrice && access.mode === 'paid' && (
                <span className="font-mono-tabular text-xs text-[#6B6A64] line-through">
                  ${product.compareAtPrice}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!previewOnly && (
                <Link
                  to={`/product/${product.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#E5E2D8] bg-white hover:bg-[#F3F1EA] text-xs font-semibold text-[#23242B] whitespace-nowrap transition-colors"
                >
                  Details
                </Link>
              )}
              <button
                type="button"
                disabled={busy || !access.canTransact}
                onClick={() => void handlePrimaryAction()}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap btn-tactile ${
                  access.canTransact
                    ? 'bg-[#23242B] hover:bg-[#32343D] text-[#FAF9F5] cursor-pointer'
                    : 'bg-[#EAE6DA] text-[#6B6A64] cursor-not-allowed'
                }`}
              >
                {busy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : access.mode === 'free' ? (
                  <Download className="w-3.5 h-3.5" />
                ) : access.mode === 'paid' ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : null}
                <span>{busy ? 'Opening...' : access.label}</span>
              </button>
            </div>
          </div>

          {actionError && (
            <p className="text-xs text-[#E56B5D] font-medium">{actionError}</p>
          )}
        </div>
      </div>
    </article>
  );
}
