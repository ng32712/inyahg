export type DefaultCategoryId =
  | 'business-entrepreneurship'
  | 'ai-technology'
  | 'programming-design'
  | 'education-productivity';

export type CategoryId = string;

export type ProductAccessType = 'free' | 'paid' | 'unavailable';

export type CheckoutProvider = 'nestuge' | 'craftedlabs';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortDesc: string;
  cardBg: string;
  image: string;
  imageAlt: string;
  sortOrder?: number;
}

export interface ProductFAQ {
  q: string;
  a: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  productType: string;
  shortDesc: string;
  fullDesc: string;
  price: number;
  compareAtPrice?: number;
  priceNote?: string;
  accessType: ProductAccessType;
  checkoutProvider: CheckoutProvider;
  checkoutUrl?: string;
  hasCheckoutUrl?: boolean;
  deliveryReference?: string;
  published: boolean;
  isDemoProduct: boolean;
  featured: boolean;
  createdAt: string;
  cardBg: string;
  image: string;
  imageAlt: string;
  gallery: { src: string; alt: string; caption: string }[];
  whatsIncluded: string[];
  whoItIsFor: string[];
  benefits: string[];
  fileFormats: string[];
  compatibility: string[];
  faqs: ProductFAQ[];
  deliverableSummary: string;
  hasUploadedFile?: boolean;
  deliverableFileName?: string;
  deliverableFileSize?: number;
}

export interface FreeResource {
  id: string;
  title: string;
  category: CategoryId;
  format: string;
  shortDesc: string;
  cardBg: string;
  image: string;
  imageAlt: string;
  fileName: string;
  fileContent: string;
}

export interface BlogArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  body: string[];
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface DiscountCode {
  code: string;
  percentOff: number;
  active: boolean;
  description: string;
}

export type PaymentMethodId = 'demo-card' | 'demo-momo' | 'demo-mor';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerEmail: string;
  userId?: string;
  items: {
    productId: string;
    title: string;
    productType: string;
    unitPrice: number;
    qty: number;
  }[];
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  total: number;
  currency: 'USD';
  paymentMethod: PaymentMethodId;
  paymentProviderName: string;
  checkoutProvider?: string;
  externalReference?: string;
  paymentVerified?: boolean;
  status: string;
  downloadCount: number;
  lastDownloadedAt?: string;
  receiptToken?: string;
}

export interface NewsletterSubscriber {
  id: string;
  firstName?: string;
  email: string;
  consentGiven: boolean;
  source: 'newsletter' | 'free-resource';
  resourceName?: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface StorefrontSettings {
  storeName: string;
  tagline: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroCtaText: string;
  announcementText: string;
  spotlightProductId: string;
  heroImage?: string;
  storyTitle: string;
  storyBody: string;
  storyImage?: string;
  updatedAt: string;
}
