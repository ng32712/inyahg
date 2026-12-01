import { CATEGORIES } from '../data/catalog';
import { safeMediaUrl } from './sanitize';
import type { CategoryInfo, Product } from '../types/store';

export type AccessFilter = 'all' | 'free' | 'paid';
export type StoreSortOption = 'recent' | 'featured' | 'price-asc' | 'price-desc';

export interface ProductFilterOptions {
  category?: string;
  search?: string;
  accessFilter?: AccessFilter;
  sortBy?: StoreSortOption;
}

export interface ProductAccessAction {
  mode: 'free' | 'paid' | 'paid-missing' | 'unavailable';
  label: string;
  priceLabel: string;
  canTransact: boolean;
  helperText: string;
}

/**
 * Resolves a product cover image with safe URL validation and deterministic fallback.
 */
export function resolveProductImage(image?: string): string {
  return safeMediaUrl(image || '');
}

/**
 * Resolves the human-readable category name from dynamic categories with static fallback.
 */
export function getCategoryName(
  categories: CategoryInfo[],
  categoryId: string
): string {
  const fromDynamic = categories.find((c) => c.id === categoryId)?.name;
  if (fromDynamic) return fromDynamic;
  const fromStatic = CATEGORIES.find((c) => c.id === categoryId)?.name;
  return fromStatic ?? 'Digital Resource';
}

/**
 * Filters and sorts published storefront products cleanly.
 */
export function filterStoreProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const q = (options.search || '').trim().toLowerCase();
  const category = options.category || 'all';
  const accessFilter = options.accessFilter || 'all';
  const sortBy = options.sortBy || 'recent';

  const filtered = products.filter((p) => {
    if (!p.published) return false;
    if (category !== 'all' && p.category !== category) return false;
    if (accessFilter === 'free' && p.accessType !== 'free') return false;
    if (accessFilter === 'paid' && p.accessType !== 'paid') return false;

    if (q) {
      const haystack = [
        p.title,
        p.subtitle,
        p.shortDesc,
        p.productType,
        p.category,
        ...p.fileFormats,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'featured') {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/**
 * Selects featured storefront products.
 */
export function getFeaturedProducts(products: Product[], limit = 3): Product[] {
  const active = products.filter(
    (p) => p.published && p.accessType !== 'unavailable'
  );
  const featured = active.filter((p) => p.featured);
  return (featured.length > 0 ? featured : active).slice(0, limit);
}

/**
 * Selects recently added storefront products.
 */
export function getRecentlyAddedProducts(
  products: Product[],
  limit = 6,
  excludeIds: Set<string> = new Set()
): Product[] {
  const active = products
    .filter((p) => p.published && p.accessType !== 'unavailable')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const nonDuplicate = active.filter((p) => !excludeIds.has(p.id));
  return (nonDuplicate.length >= limit ? nonDuplicate : active).slice(0, limit);
}

/**
 * Determines clear free-versus-paid access state for any product.
 */
export function getProductAccessAction(product: Product): ProductAccessAction {
  if (!product.published || product.accessType === 'unavailable') {
    return {
      mode: 'unavailable',
      label: 'Unavailable',
      priceLabel: 'Unavailable',
      canTransact: false,
      helperText: 'This product is currently unavailable.',
    };
  }

  if (product.accessType === 'free' || product.price === 0) {
    return {
      mode: 'free',
      label: 'Get Free Access',
      priceLabel: 'FREE',
      canTransact: true,
      helperText: 'Direct digital download from CraftedLabs — no checkout needed.',
    };
  }

  const hasValidCheckout =
    Boolean(product.hasCheckoutUrl) || Boolean(product.checkoutUrl?.trim());
  if (!hasValidCheckout) {
    return {
      mode: 'paid-missing',
      label: 'Checkout Unavailable',
      priceLabel: `$${product.price.toFixed(2).replace(/\.00$/, '')}`,
      canTransact: false,
      helperText:
        'External checkout link is being updated. Please check back shortly.',
    };
  }

  return {
    mode: 'paid',
    label: 'Buy Now',
    priceLabel: `$${product.price.toFixed(2).replace(/\.00$/, '')}`,
    canTransact: true,
    helperText: 'Secure checkout and delivery via Nestuge.',
  };
}

/**
 * Triggers direct download for a FREE product through `/api/free-download/:id`.
 */
export async function downloadFreeProduct(product: Product): Promise<void> {
  if (!product.published || product.accessType !== 'free') {
    throw new Error('This resource is not available for free download.');
  }

  const res = await fetch(
    `/api/free-download/${encodeURIComponent(product.id)}`
  );
  if (!res.ok) {
    const errData = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(
      errData.error || 'Could not download this resource. Please try again.'
    );
  }

  const blob = await res.blob();
  const disposition = res.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename =
    match?.[1] ||
    product.deliverableFileName ||
    `${product.slug}-craftedlabs.md`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Validates product status and redirects customer to the exact per-product Nestuge checkout URL.
 * Never claims payment succeeded; Nestuge owns external payment and fulfillment.
 */
export async function initiateNestugeCheckout(product: Product): Promise<void> {
  if (!product.published) {
    throw new Error('This product is not published yet.');
  }
  if (product.accessType === 'unavailable') {
    throw new Error('This product is currently unavailable.');
  }
  if (product.accessType !== 'paid') {
    throw new Error('Free products can be downloaded directly without checkout.');
  }

  const res = await fetch(
    `/api/products/${encodeURIComponent(product.id)}/checkout`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }
  );

  const data = (await res.json().catch(() => ({}))) as {
    redirectUrl?: string;
    error?: string;
  };

  if (!res.ok || !data.redirectUrl) {
    throw new Error(
      data.error ||
        'Nestuge checkout link is missing for this product. Please try again later.'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(data.redirectUrl);
  } catch {
    throw new Error('Received an invalid checkout link.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Checkout redirect must use HTTPS.');
  }

  window.location.assign(parsed.toString());
}
