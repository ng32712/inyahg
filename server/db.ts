import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  SEED_BLOG_ARTICLES,
  SEED_DISCOUNT_CODES,
  SEED_PRODUCTS,
} from './seedData.ts';

function resolveBaseRuntimeDir(): string {
  if (
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NOW_REGION
  ) {
    return path.join(os.tmpdir(), 'craftedlabs');
  }
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    return process.cwd();
  } catch {
    return path.join(os.tmpdir(), 'craftedlabs');
  }
}

const BASE_RUNTIME_DIR = resolveBaseRuntimeDir();

export const DATA_DIR = path.resolve(BASE_RUNTIME_DIR, 'data');
export const STORAGE_DIR = path.resolve(BASE_RUNTIME_DIR, 'storage');
export const PRIVATE_FILES_DIR = path.resolve(STORAGE_DIR, 'private_files');
export const PUBLIC_UPLOADS_DIR = path.resolve(STORAGE_DIR, 'public_uploads');

for (const dir of [DATA_DIR, STORAGE_DIR, PRIVATE_FILES_DIR, PUBLIC_UPLOADS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

export const db = new DatabaseSync(path.join(DATA_DIR, 'craftedlabs.db'));
try {
  db.exec('PRAGMA journal_mode = WAL;');
} catch {
  // Some serverless /tmp filesystems prefer default journal mode
}
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    short_desc TEXT NOT NULL,
    card_bg TEXT NOT NULL DEFAULT '#FAF9F5',
    image TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL,
    product_type TEXT NOT NULL,
    short_desc TEXT NOT NULL,
    full_desc TEXT NOT NULL,
    price REAL NOT NULL,
    compare_at_price REAL,
    price_note TEXT,
    access_type TEXT NOT NULL DEFAULT 'free',
    checkout_provider TEXT NOT NULL DEFAULT 'nestuge',
    checkout_url TEXT,
    delivery_reference TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    is_demo_product INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    card_bg TEXT NOT NULL DEFAULT '#FFFDF7',
    image TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    gallery_json TEXT NOT NULL,
    whats_included_json TEXT NOT NULL,
    who_it_is_for_json TEXT NOT NULL,
    benefits_json TEXT NOT NULL,
    file_formats_json TEXT NOT NULL,
    compatibility_json TEXT NOT NULL,
    faqs_json TEXT NOT NULL,
    deliverable_summary TEXT NOT NULL,
    deliverable_file_key TEXT,
    deliverable_file_name TEXT,
    deliverable_file_size INTEGER,
    deliverable_mime_type TEXT
  );

  CREATE TABLE IF NOT EXISTS blog_articles (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    published_at TEXT NOT NULL,
    read_time TEXT NOT NULL,
    image TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    body_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS discount_codes (
    code TEXT PRIMARY KEY,
    percent_off REAL NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    description TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    user_id TEXT,
    items_json TEXT NOT NULL,
    subtotal REAL NOT NULL,
    discount_code TEXT,
    discount_amount REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    payment_method TEXT NOT NULL,
    payment_provider_name TEXT NOT NULL,
    checkout_provider TEXT,
    external_reference TEXT,
    payment_verified INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    download_count INTEGER NOT NULL DEFAULT 0,
    last_downloaded_at TEXT,
    receipt_token TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subscribers (
    id TEXT PRIMARY KEY,
    first_name TEXT,
    email TEXT NOT NULL,
    consent_given INTEGER NOT NULL,
    source TEXT NOT NULL,
    resource_name TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    claimed_uid TEXT,
    claimed_email TEXT,
    password_hash TEXT,
    password_salt TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    store_name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    hero_eyebrow TEXT NOT NULL,
    hero_headline TEXT NOT NULL,
    hero_subtitle TEXT NOT NULL,
    hero_cta_text TEXT NOT NULL,
    announcement_text TEXT NOT NULL,
    spotlight_product_id TEXT NOT NULL,
    story_title TEXT NOT NULL,
    story_body TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function ensureColumnExists(
  table: string,
  column: string,
  columnDefSql: string
) {
  const cols = db
    .prepare(`PRAGMA table_info(${table})`)
    .all() as unknown as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${columnDefSql};`);
  }
}

function runNonDestructiveMigrations() {
  ensureColumnExists('products', 'access_type', `TEXT NOT NULL DEFAULT 'free'`);
  ensureColumnExists('products', 'checkout_provider', `TEXT NOT NULL DEFAULT 'nestuge'`);
  ensureColumnExists('products', 'checkout_url', `TEXT`);
  ensureColumnExists('products', 'delivery_reference', `TEXT`);
  ensureColumnExists('products', 'published', `INTEGER NOT NULL DEFAULT 1`);

  ensureColumnExists('orders', 'checkout_provider', `TEXT`);
  ensureColumnExists('orders', 'external_reference', `TEXT`);
  ensureColumnExists('orders', 'payment_verified', `INTEGER NOT NULL DEFAULT 0`);

  ensureColumnExists('store_settings', 'hero_image', `TEXT`);
  ensureColumnExists('store_settings', 'story_image', `TEXT`);

  // Synchronize any pre-existing zero-priced rows smoothly to 'free' access_type
  db.exec(`
    UPDATE products
    SET access_type = 'free'
    WHERE price = 0 AND (access_type IS NULL OR access_type = '');
  `);
}

runNonDestructiveMigrations();

const DEFAULT_CATEGORIES = [
  {
    id: 'business-entrepreneurship',
    name: 'Business & Entrepreneurship',
    shortDesc:
      'Client trackers, invoice templates, and lean financial spreadsheets for solo operators.',
    cardBg: '#F3F1EA',
    image: '/assets/images/cat_business_entrepreneurship_1795209165628.jpg',
    imageAlt:
      'Business planning sheets, invoice template, and sage notebook on cream desk',
    sortOrder: 1,
  },
  {
    id: 'ai-technology',
    name: 'AI & Technology',
    shortDesc:
      'Structured prompt libraries, workflow SOPs, and practical automation blueprints.',
    cardBg: '#FAF9F5',
    image: '/assets/images/cat_ai_technology_1795209165972.jpg',
    imageAlt: 'Laptop displaying an organized AI prompt library and workflow grid',
    sortOrder: 2,
  },
  {
    id: 'programming-design',
    name: 'Programming & Design',
    shortDesc:
      'Editorial landing templates, component grid specs, and clean frontend starter kits.',
    cardBg: '#EFECE2',
    image: '/assets/images/cat_programming_design_1795209165908.jpg',
    imageAlt:
      'Desktop monitor showing minimalist website layout grid and sketchbook',
    sortOrder: 3,
  },
  {
    id: 'education-productivity',
    name: 'Education & Productivity',
    shortDesc:
      'Focused study planners, weekly execution ledgers, and printable learning boards.',
    cardBg: '#FFFDF9',
    image: '/assets/images/cat_education_productivity_1795209165162.jpg',
    imageAlt: 'Tablet showing weekly planner surrounded by study index cards',
    sortOrder: 4,
  },
];

function seedInitialData() {
  const catCount = (
    db.prepare('SELECT COUNT(*) AS count FROM categories').get() as {
      count: number;
    }
  ).count;

  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, name, short_desc, card_bg, image, image_alt, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of DEFAULT_CATEGORIES) {
      insertCat.run(
        c.id,
        c.name,
        c.shortDesc,
        c.cardBg,
        c.image,
        c.imageAlt,
        c.sortOrder
      );
    }
  }

  const countRow = db
    .prepare('SELECT COUNT(*) AS count FROM products')
    .get() as { count: number };

  if (countRow.count === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, slug, title, subtitle, category, product_type, short_desc, full_desc,
        price, compare_at_price, price_note, access_type, checkout_provider,
        checkout_url, published, is_demo_product, featured, created_at,
        card_bg, image, image_alt, gallery_json, whats_included_json, who_it_is_for_json,
        benefits_json, file_formats_json, compatibility_json, faqs_json, deliverable_summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of SEED_PRODUCTS) {
      const accessType = p.price > 0 ? 'paid' : 'free';
      insertProd.run(
        p.id,
        p.slug,
        p.title,
        p.subtitle,
        p.category,
        p.productType,
        p.shortDesc,
        p.fullDesc,
        p.price,
        p.compareAtPrice ?? null,
        p.priceNote ?? null,
        accessType,
        accessType === 'paid' ? 'nestuge' : 'craftedlabs',
        null,
        1,
        p.isDemoProduct ? 1 : 0,
        p.featured ? 1 : 0,
        p.createdAt,
        p.cardBg,
        p.image,
        p.imageAlt,
        JSON.stringify(p.gallery),
        JSON.stringify(p.whatsIncluded),
        JSON.stringify(p.whoItIsFor),
        JSON.stringify(p.benefits),
        JSON.stringify(p.fileFormats),
        JSON.stringify(p.compatibility),
        JSON.stringify(p.faqs),
        p.deliverableSummary
      );
    }
  }

  const blogCount = db
    .prepare('SELECT COUNT(*) AS count FROM blog_articles')
    .get() as { count: number };

  if (blogCount.count === 0) {
    const insertBlog = db.prepare(`
      INSERT INTO blog_articles (
        id, slug, category, title, excerpt, published_at, read_time, image, image_alt, body_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of SEED_BLOG_ARTICLES) {
      insertBlog.run(
        a.id,
        a.slug,
        a.category,
        a.title,
        a.excerpt,
        a.publishedAt,
        a.readTime,
        a.image,
        a.imageAlt,
        JSON.stringify(a.body)
      );
    }
  }

  const couponCount = db
    .prepare('SELECT COUNT(*) AS count FROM discount_codes')
    .get() as { count: number };

  if (couponCount.count === 0) {
    const insertCoupon = db.prepare(`
      INSERT INTO discount_codes (code, percent_off, active, description)
      VALUES (?, ?, ?, ?)
    `);
    for (const c of SEED_DISCOUNT_CODES) {
      insertCoupon.run(c.code, c.percentOff, c.active ? 1 : 0, c.description);
    }
  }

  const settingsCount = db
    .prepare('SELECT COUNT(*) AS count FROM store_settings')
    .get() as { count: number };

  if (settingsCount.count === 0) {
    db.prepare(`
      INSERT INTO store_settings (
        id, store_name, tagline, hero_eyebrow, hero_headline, hero_subtitle,
        hero_cta_text, announcement_text, spotlight_product_id, story_title, story_body, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'CraftedLabs',
      'Digital tools. Smarter work. Better results.',
      'CraftedLabs Storefront',
      'Your next great idea starts here.',
      'Discover practical digital resources, creative tools, guides, and ideas designed to help you learn, build, and grow.',
      'Explore Resources',
      'CRAFTEDLABS DIGITAL STUDIO · FREE RESOURCES & NESTUGE CHECKOUT · BUILT FOR REAL-WORLD USE',
      'prod-solobiz-os',
      'Good ideas deserve better tools.',
      'Too many digital tools trade clarity for complexity. CraftedLabs focuses on simplicity, practical everyday value, and thoughtful editorial structure—so you spend less time wrestling software and more time shipping meaningful work.',
      new Date().toISOString()
    );
  } else {
    // Refresh legacy placeholder hero headline if untouched from prior version
    const currentSettings = db
      .prepare('SELECT hero_headline, announcement_text FROM store_settings WHERE id = 1')
      .get() as { hero_headline: string; announcement_text: string } | undefined;
    if (
      currentSettings &&
      currentSettings.hero_headline === 'Make better things, work smarter.'
    ) {
      db.prepare(`
        UPDATE store_settings
        SET hero_eyebrow = 'CraftedLabs Storefront',
            hero_headline = 'Your next great idea starts here.',
            hero_subtitle = 'Discover practical digital resources, creative tools, guides, and ideas designed to help you learn, build, and grow.',
            hero_cta_text = 'Explore Resources',
            announcement_text = 'CRAFTEDLABS DIGITAL STUDIO · FREE RESOURCES & NESTUGE CHECKOUT · BUILT FOR REAL-WORLD USE',
            updated_at = ?
        WHERE id = 1
      `).run(new Date().toISOString());
    }
  }
}

seedInitialData();

export interface DbCategoryRow {
  id: string;
  name: string;
  short_desc: string;
  card_bg: string;
  image: string;
  image_alt: string;
  sort_order: number;
}

export function getCategories() {
  const rows = db
    .prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC')
    .all() as unknown as DbCategoryRow[];

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    shortDesc: c.short_desc,
    cardBg: c.card_bg,
    image: c.image,
    imageAlt: c.image_alt,
    sortOrder: Number(c.sort_order),
  }));
}

export interface DbStorefrontSettingsRow {
  store_name: string;
  tagline: string;
  hero_eyebrow: string;
  hero_headline: string;
  hero_subtitle: string;
  hero_cta_text: string;
  announcement_text: string;
  spotlight_product_id: string;
  hero_image: string | null;
  story_title: string;
  story_body: string;
  story_image: string | null;
  updated_at: string;
}

export function getStorefrontSettings() {
  const row = db
    .prepare('SELECT * FROM store_settings WHERE id = 1')
    .get() as unknown as DbStorefrontSettingsRow;

  return {
    storeName: row.store_name,
    tagline: row.tagline,
    heroEyebrow: row.hero_eyebrow,
    heroHeadline: row.hero_headline,
    heroSubtitle: row.hero_subtitle,
    heroCtaText: row.hero_cta_text,
    announcementText: row.announcement_text,
    spotlightProductId: row.spotlight_product_id,
    heroImage: row.hero_image ?? undefined,
    storyTitle: row.story_title,
    storyBody: row.story_body,
    storyImage: row.story_image ?? undefined,
    updatedAt: row.updated_at,
  };
}

export interface DbProductRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  product_type: string;
  short_desc: string;
  full_desc: string;
  price: number;
  compare_at_price: number | null;
  price_note: string | null;
  access_type: string;
  checkout_provider: string;
  checkout_url: string | null;
  delivery_reference: string | null;
  published: number;
  is_demo_product: number;
  featured: number;
  created_at: string;
  card_bg: string;
  image: string;
  image_alt: string;
  gallery_json: string;
  whats_included_json: string;
  who_it_is_for_json: string;
  benefits_json: string;
  file_formats_json: string;
  compatibility_json: string;
  faqs_json: string;
  deliverable_summary: string;
  deliverable_file_key: string | null;
  deliverable_file_name: string | null;
  deliverable_file_size: number | null;
  deliverable_mime_type: string | null;
}

export function mapProductRow(
  row: DbProductRow,
  options?: { includeAdminFields?: boolean }
) {
  const rawAccess = row.access_type;
  const accessType =
    rawAccess === 'paid' || rawAccess === 'unavailable' ? rawAccess : 'free';
  const checkoutProvider =
    row.checkout_provider === 'nestuge' ? 'nestuge' : 'craftedlabs';

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    productType: row.product_type,
    shortDesc: row.short_desc,
    fullDesc: row.full_desc,
    price: Number(row.price),
    compareAtPrice:
      row.compare_at_price !== null ? Number(row.compare_at_price) : undefined,
    priceNote: row.price_note ?? undefined,
    accessType,
    checkoutProvider,
    hasCheckoutUrl: Boolean(row.checkout_url && row.checkout_url.trim()),
    ...(options?.includeAdminFields
      ? {
          checkoutUrl: row.checkout_url ?? undefined,
          deliveryReference: row.delivery_reference ?? undefined,
        }
      : {
          deliveryReference: row.delivery_reference ?? undefined,
        }),
    published: row.published !== 0,
    isDemoProduct: row.is_demo_product === 1,
    featured: row.featured === 1,
    createdAt: row.created_at,
    cardBg: row.card_bg,
    image: row.image,
    imageAlt: row.image_alt,
    gallery: JSON.parse(row.gallery_json) as {
      src: string;
      alt: string;
      caption: string;
    }[],
    whatsIncluded: JSON.parse(row.whats_included_json) as string[],
    whoItIsFor: JSON.parse(row.who_it_is_for_json) as string[],
    benefits: JSON.parse(row.benefits_json) as string[],
    fileFormats: JSON.parse(row.file_formats_json) as string[],
    compatibility: JSON.parse(row.compatibility_json) as string[],
    faqs: JSON.parse(row.faqs_json) as { q: string; a: string }[],
    deliverableSummary: row.deliverable_summary,
    hasUploadedFile: Boolean(row.deliverable_file_key),
    deliverableFileName: row.deliverable_file_name ?? undefined,
    deliverableFileSize:
      row.deliverable_file_size !== null
        ? Number(row.deliverable_file_size)
        : undefined,
  };
}
