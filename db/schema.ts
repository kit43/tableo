import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const localeEnum = pgEnum('locale', ['fr', 'en']);
export const announcementAudienceEnum = pgEnum('announcement_audience', [
  'all',
  'fr',
  'en',
]);
export const announcementToneEnum = pgEnum('announcement_tone', [
  'info',
  'promo',
  'alert',
]);
export const orderStatusEnum = pgEnum('order_status', [
  'received',
  'checking',
  'confirmed',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);
export const inventoryModeEnum = pgEnum('inventory_mode', ['partner', 'hybrid']);
export const taxStatusEnum = pgEnum('tax_status', ['exempt', 'hst']);
export const articleStatusEnum = pgEnum('article_status', ['draft', 'published']);
export const incidentStatusEnum = pgEnum('incident_status', [
  'open',
  'resolved',
  'credit',
]);

export const families = pgTable('families', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  phone: text('phone'),
  familyName: text('family_name').notNull(),
  locale: localeEnum('locale').notNull().default('fr'),
  status: text('status').notNull().default('Famille TABLÉO'),
  ordersCount: integer('orders_count').notNull().default(0),
  averageBasketCents: integer('average_basket_cents').notNull().default(0),
  lastOrder: text('last_order').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    familyId: integer('family_id')
      .notNull()
      .references(() => families.id, { onDelete: 'cascade' }),
    role: text('role').notNull().default('family'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('sessions_family_idx').on(table.familyId)]
);

export const otpCodes = pgTable(
  'otp_codes',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull(),
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('otp_email_idx').on(table.email, table.expiresAt)]
);

export const familyPreferences = pgTable('family_preferences', {
  familyId: integer('family_id')
    .primaryKey()
    .references(() => families.id, { onDelete: 'cascade' }),
  household: text('household').notNull().default(''),
  lunchConstraints: text('lunch_constraints').notNull().default(''),
  substitutionPreference: text('substitution_preference').notNull().default(''),
  address: text('address').notNull().default(''),
  deliveryInstructions: text('delivery_instructions').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  url: text('url').notNull(),
  path: text('path').notNull().unique(),
  mime: text('mime').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  bytes: integer('bytes').notNull(),
  altFr: text('alt_fr').notNull().default(''),
  altEn: text('alt_en').notNull().default(''),
  uploadedBy: text('uploaded_by'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    imageUrl: text('image_url').notNull(),
    background: text('background').notNull().default('#F3E8D3'),
    badge: text('badge').notNull().default(''),
    availabilityStatus: text('availability_status').notNull().default(''),
    priceCents: integer('price_cents').notNull(),
    purchaseCostCents: integer('purchase_cost_cents').notNull().default(0),
    active: boolean('active').notNull().default(true),
    mode: inventoryModeEnum('mode').notNull().default('partner'),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    reorderThreshold: integer('reorder_threshold').notNull().default(0),
    taxStatus: taxStatusEnum('tax_status').notNull().default('exempt'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('products_active_idx').on(table.active, table.sortOrder),
    index('products_availability_idx').on(table.availabilityStatus),
  ]
);

export const productTranslations = pgTable(
  'product_translations',
  {
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    format: text('format').notNull().default(''),
    unit: text('unit').notNull().default(''),
    producer: text('producer').notNull().default(''),
    features: jsonb('features').$type<string[]>().notNull(),
  },
  (table) => [primaryKey({ columns: [table.productId, table.locale] })]
);

export const partners = pgTable('partners', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  reliability: integer('reliability').notNull().default(0),
  pickupTime: text('pickup_time').notNull().default(''),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const partnerAvailability = pgTable(
  'partner_availability',
  {
    id: serial('id').primaryKey(),
    partnerId: integer('partner_id')
      .notNull()
      .references(() => partners.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    weekStart: date('week_start').notNull(),
    quantity: integer('quantity').notNull().default(0),
    unitCostCents: integer('unit_cost_cents').notNull().default(0),
    status: text('status').notNull().default('available'),
  },
  (table) => [
    index('availability_week_idx').on(table.weekStart, table.status),
  ]
);

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    number: text('number').notNull().unique(),
    familyId: integer('family_id').references(() => families.id, {
      onDelete: 'set null',
    }),
    customerEmail: text('customer_email').notNull().default(''),
    status: orderStatusEnum('status').notNull().default('received'),
    subtotalCents: integer('subtotal_cents').notNull().default(0),
    shippingCents: integer('shipping_cents').notNull().default(0),
    discountCents: integer('discount_cents').notNull().default(0),
    taxCents: integer('tax_cents').notNull().default(0),
    totalCents: integer('total_cents').notNull().default(0),
    itemCount: integer('item_count').notNull().default(0),
    postalCode: text('postal_code').notNull().default(''),
    substitutionProduct: text('substitution_product').notNull().default(''),
    substitutionAlternative: text('substitution_alternative')
      .notNull()
      .default(''),
    deliverySlot: text('delivery_slot').notNull().default(''),
    substitutionPolicy: text('substitution_policy').notNull().default(''),
    paymentMethod: text('payment_method').notNull().default('card'),
    paymentStatus: text('payment_status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('orders_family_idx').on(table.familyId),
    index('orders_status_idx').on(table.status, table.createdAt),
  ]
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: integer('product_id').references(() => products.id, {
      onDelete: 'set null',
    }),
    productName: text('product_name').notNull(),
    format: text('format').notNull().default(''),
    quantity: integer('quantity').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    lineTotalCents: integer('line_total_cents').notNull(),
    snapshot: jsonb('snapshot').$type<Record<string, unknown>>().notNull(),
  },
  (table) => [index('order_items_order_idx').on(table.orderId)]
);

export const substitutions = pgTable('substitutions', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  originalProductId: integer('original_product_id').references(
    () => products.id,
    { onDelete: 'set null' }
  ),
  proposedProductId: integer('proposed_product_id').references(
    () => products.id,
    { onDelete: 'set null' }
  ),
  status: text('status').notNull().default('proposed'),
  contactChannel: text('contact_channel').notNull().default('sms'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const zones = pgTable('zones', {
  id: serial('id').primaryKey(),
  postalPrefix: text('postal_prefix').notNull().unique(),
  area: text('area').notNull(),
  minimumCents: integer('minimum_cents').notNull().default(0),
  feeCents: integer('fee_cents').notNull().default(0),
  active: boolean('active').notNull().default(true),
});

export const announcements = pgTable(
  'announcements',
  {
    id: text('id').primaryKey(),
    active: boolean('active').notNull().default(true),
    audience: announcementAudienceEnum('audience').notNull().default('all'),
    tone: announcementToneEnum('tone').notNull().default('info'),
    sortOrder: integer('sort_order').notNull().default(0),
    startAt: date('start_at'),
    endAt: date('end_at'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('announcements_active_idx').on(table.active, table.sortOrder),
  ]
);

export const announcementTranslations = pgTable(
  'announcement_translations',
  {
    announcementId: text('announcement_id')
      .notNull()
      .references(() => announcements.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    message: text('message').notNull(),
    linkLabel: text('link_label').notNull().default(''),
    linkHref: text('link_href').notNull().default(''),
  },
  (table) => [primaryKey({ columns: [table.announcementId, table.locale] })]
);

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  categoryColor: text('category_color').notNull().default('#7A9E7E'),
  imageUrl: text('image_url').notNull(),
  prepTime: text('prep_time').notNull().default(''),
  servings: text('servings').notNull().default(''),
  status: articleStatusEnum('status').notNull().default('published'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const articleTranslations = pgTable(
  'article_translations',
  {
    articleId: integer('article_id')
      .notNull()
      .references(() => articles.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    title: text('title').notNull(),
    category: text('category').notNull().default(''),
    summary: text('summary').notNull().default(''),
    content: jsonb('content').$type<string[]>().notNull(),
    tips: jsonb('tips').$type<string[]>().notNull(),
  },
  (table) => [primaryKey({ columns: [table.articleId, table.locale] })]
);

export const incidents = pgTable('incidents', {
  id: serial('id').primaryKey(),
  familyId: integer('family_id').references(() => families.id, {
    onDelete: 'set null',
  }),
  orderNumber: text('order_number').notNull().default(''),
  productName: text('product_name').notNull().default(''),
  partnerName: text('partner_name').notNull().default(''),
  motive: text('motive').notNull(),
  action: text('action').notNull().default(''),
  resolution: text('resolution').notNull().default(''),
  status: incidentStatusEnum('status').notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  labelFr: text('label_fr').notNull().default(''),
  labelEn: text('label_en').notNull().default(''),
  used: integer('used').notNull().default(0),
  limit: integer('limit').notNull().default(0),
  active: boolean('active').notNull().default(true),
  expiresAt: date('expires_at'),
});

export const stockLots = pgTable(
  'stock_lots',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    lotNumber: text('lot_number').notNull(),
    quantity: integer('quantity').notNull().default(0),
    expiryDate: date('expiry_date'),
    storage: text('storage').notNull().default('Sec'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('stock_lots_product_idx').on(table.productId)]
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actor: text('actor').notNull().default('system'),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id').notNull().default(''),
    payload: jsonb('payload').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('audit_created_idx').on(table.createdAt)]
);

/* ------------------------------------------------------------------ */
/* Better Auth                                                         */
/* Les noms de colonnes restent en camelCase pour correspondre au      */
/* schéma par défaut de Better Auth.                                   */
/* ------------------------------------------------------------------ */

export const authUsers = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: true })
    .defaultNow()
    .notNull(),
  role: text('role').notNull().default('family'),
  banned: boolean('banned').notNull().default(false),
  banReason: text('banReason'),
  banExpires: timestamp('banExpires', { withTimezone: true }),
});

export const authSessions = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expiresAt', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('createdAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updatedAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
    ipAddress: text('ipAddress'),
    userAgent: text('userAgent'),
    userId: text('userId')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    impersonatedBy: text('impersonatedBy'),
  },
  (table) => [index('auth_session_user_idx').on(table.userId)]
);

export const authAccounts = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('accountId').notNull(),
    providerId: text('providerId').notNull(),
    userId: text('userId')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    accessToken: text('accessToken'),
    refreshToken: text('refreshToken'),
    idToken: text('idToken'),
    accessTokenExpiresAt: timestamp('accessTokenExpiresAt', {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt', {
      withTimezone: true,
    }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('createdAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updatedAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('auth_account_user_idx').on(table.userId)]
);

export const authVerifications = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expiresAt', { withTimezone: true }).notNull(),
    createdAt: timestamp('createdAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updatedAt', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('auth_verification_identifier_idx').on(table.identifier)]
);

