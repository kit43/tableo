import { and, asc, eq, gte, isNull, lte, or } from 'drizzle-orm';
import { createHmac } from 'node:crypto';
import { Hono, type MiddlewareHandler } from 'hono';
import { cors } from 'hono/cors';
import { getDb } from '../db/client';
import { getAuth } from './auth';
import {
  announcementTranslations,
  announcements,
  articleTranslations,
  articles,
  families,
  familyPreferences,
  incidents,
  media,
  orders,
  productTranslations,
  products,
  zones,
} from '../db/schema';
import {
  AdminAnnouncementPayload,
  AdminIncidentPayload,
  AdminMediaPayload,
  AdminProductPayload,
  Locale,
} from './types';

const app = new Hono();

const allowedOrigins = (
  process.env.SITE_ORIGINS ??
  'http://localhost:5173,http://localhost:4173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  '/api/*',
  cors({
    origin: (origin) =>
      allowedOrigins.includes(origin) ? origin : allowedOrigins[0] ?? '*',
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'X-CSRF-Token',
      'X-Better-Auth-CSRF-Token',
      'X-API-Key',
      'X-Client-Version',
    ],
    credentials: true,
  })
);

const readLocale = (value: string | undefined): Locale =>
  value === 'en' ? 'en' : 'fr';

const today = () => new Date().toISOString().slice(0, 10);

const requireAdmin: MiddlewareHandler = async (c, next) => {
  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session || (session.user as { role?: string }).role !== 'admin') {
    return c.json({ error: 'forbidden' }, 403);
  }
  await next();
};

app.use('/api/admin/announcements', requireAdmin);
app.use('/api/admin/announcements/*', requireAdmin);
app.use('/api/admin/products', requireAdmin);
app.use('/api/admin/products/*', requireAdmin);
app.use('/api/admin/orders', requireAdmin);
app.use('/api/admin/orders/*', requireAdmin);
app.use('/api/admin/families', requireAdmin);
app.use('/api/admin/families/*', requireAdmin);
app.use('/api/admin/incidents', requireAdmin);
app.use('/api/admin/incidents/*', requireAdmin);
app.use('/api/admin/upload-token', requireAdmin);
app.use('/api/admin/media', requireAdmin);

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    service: 'tableo-api',
    phase: 'read-only',
    env: {
      database: Boolean(process.env.DATABASE_URL),
      authSecret: Boolean(process.env.BETTER_AUTH_SECRET),
      authUrl: Boolean(process.env.BETTER_AUTH_URL),
      siteOrigins: Boolean(process.env.SITE_ORIGINS),
      uploadSecret: Boolean(process.env.UPLOAD_SECRET),
      uploadEndpoint: Boolean(process.env.UPLOAD_PUBLIC_ENDPOINT),
    },
    timestamp: new Date().toISOString(),
  })
);

app.on(['GET', 'POST'], '/api/auth/*', (c) => getAuth().handler(c.req.raw));

app.get('/api/me', async (c) => {
  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
  });
  return c.json({
    user: session?.user ?? null,
    session: session?.session ?? null,
  });
});

app.get('/api/admin/session', async (c) => {
  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session || (session.user as { role?: string }).role !== 'admin') {
    return c.json({ error: 'forbidden' }, 403);
  }
  return c.json({
    user: session.user,
    session: session.session,
  });
});

app.get('/api/admin/announcements', async (c) => {
  const db = getDb();
  const baseRows = await db
    .select()
    .from(announcements)
    .orderBy(asc(announcements.sortOrder));
  const translationRows = await db.select().from(announcementTranslations);

  const items = baseRows.map((row) => {
    const fr = translationRows.find(
      (translation) =>
        translation.announcementId === row.id && translation.locale === 'fr'
    );
    const en = translationRows.find(
      (translation) =>
        translation.announcementId === row.id && translation.locale === 'en'
    );

    return {
      id: row.id,
      active: row.active,
      audience: row.audience,
      tone: row.tone,
      order: row.sortOrder,
      startAt: row.startAt ?? '',
      endAt: row.endAt ?? '',
      message: {
        fr: fr?.message ?? '',
        en: en?.message ?? '',
      },
      link:
        fr?.linkHref || fr?.linkLabel || en?.linkHref || en?.linkLabel
          ? {
              label: {
                fr: fr?.linkLabel ?? '',
                en: en?.linkLabel ?? '',
              },
              href: {
                fr: fr?.linkHref ?? '',
                en: en?.linkHref ?? '',
              },
            }
          : undefined,
    };
  });

  return c.json({ items });
});

app.post('/api/admin/announcements', async (c) => {
  const body = (await c.req
    .json()
    .catch(() => null)) as AdminAnnouncementPayload | null;
  if (
    !body ||
    typeof body.id !== 'string' ||
    !body.id.trim() ||
    !body.message?.fr?.trim() ||
    !body.message?.en?.trim()
  ) {
    return c.json({ error: 'invalid_payload' }, 400);
  }

  const audience =
    body.audience === 'fr' || body.audience === 'en' ? body.audience : 'all';
  const tone =
    body.tone === 'promo' || body.tone === 'alert' ? body.tone : 'info';
  const order = Number.isFinite(body.order) ? Number(body.order) : 1;
  const hasLink = Boolean(
    body.link?.label?.fr?.trim() ||
      body.link?.label?.en?.trim() ||
      body.link?.href?.fr?.trim() ||
      body.link?.href?.en?.trim()
  );

  const db = getDb();
  await db
    .insert(announcements)
    .values({
      id: body.id.trim(),
      active: Boolean(body.active),
      audience,
      tone,
      sortOrder: order,
      startAt: body.startAt || null,
      endAt: body.endAt || null,
    })
    .onConflictDoUpdate({
      target: announcements.id,
      set: {
        active: Boolean(body.active),
        audience,
        tone,
        sortOrder: order,
        startAt: body.startAt || null,
        endAt: body.endAt || null,
      },
    });

  for (const locale of ['fr', 'en'] as const) {
    await db
      .insert(announcementTranslations)
      .values({
        announcementId: body.id.trim(),
        locale,
        message: body.message[locale].trim(),
        linkLabel: hasLink ? body.link?.label?.[locale]?.trim() || '' : '',
        linkHref: hasLink ? body.link?.href?.[locale]?.trim() || '' : '',
      })
      .onConflictDoUpdate({
        target: [
          announcementTranslations.announcementId,
          announcementTranslations.locale,
        ],
        set: {
          message: body.message[locale].trim(),
          linkLabel: hasLink ? body.link?.label?.[locale]?.trim() || '' : '',
          linkHref: hasLink ? body.link?.href?.[locale]?.trim() || '' : '',
        },
      });
  }

  return c.json({ ok: true });
});

app.delete('/api/admin/announcements/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb();
  await db.delete(announcements).where(eq(announcements.id, id));
  return c.json({ ok: true });
});

app.get('/api/admin/products', async (c) => {
  const db = getDb();
  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: productTranslations.name,
      format: productTranslations.format,
      image: products.imageUrl,
      background: products.background,
      badge: products.badge,
      availabilityStatus: products.availabilityStatus,
      priceCents: products.priceCents,
      purchaseCostCents: products.purchaseCostCents,
      active: products.active,
      sortOrder: products.sortOrder,
    })
    .from(products)
    .innerJoin(
      productTranslations,
      and(
        eq(productTranslations.productId, products.id),
        eq(productTranslations.locale, 'fr')
      )
    )
    .orderBy(asc(products.sortOrder), asc(products.id));

  return c.json({
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      format: row.format,
      image: row.image,
      background: row.background,
      badge: row.badge,
      availabilityStatus: row.availabilityStatus,
      price: row.priceCents / 100,
      purchaseCost: row.purchaseCostCents / 100,
      active: row.active,
    })),
  });
});

app.post('/api/admin/products', async (c) => {
  const body = (await c.req
    .json()
    .catch(() => null)) as AdminProductPayload | null;

  if (
    !body ||
    typeof body.name !== 'string' ||
    !body.name.trim() ||
    !Number.isFinite(body.price) ||
    body.price < 0
  ) {
    return c.json({ error: 'invalid_payload' }, 400);
  }

  const db = getDb();
  const priceCents = Math.round(Number(body.price) * 100);
  const purchaseCostCents = Math.round(
    Number(body.purchaseCost || 0) * 100
  );
  const requestedId = Number(body.id);
  const existing =
    Number.isFinite(requestedId) && requestedId > 0
      ? (
          await db
            .select()
            .from(products)
            .where(eq(products.id, requestedId))
            .limit(1)
        )[0]
      : undefined;

  let productId: number;
  let slug: string;

  if (existing) {
    productId = existing.id;
    slug = existing.slug;
    await db
      .update(products)
      .set({
        imageUrl: body.image || existing.imageUrl,
        background: body.background || existing.background,
        badge: body.badge ?? existing.badge,
        availabilityStatus:
          body.availabilityStatus ?? existing.availabilityStatus,
        priceCents,
        purchaseCostCents,
        active: Boolean(body.active),
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId));
  } else {
    const baseSlug = slugify(body.name) || `produit-${Date.now()}`;
    const slugExists = (
      await db
        .select({ id: products.id })
        .from(products)
        .where(eq(products.slug, baseSlug))
        .limit(1)
    )[0];
    slug = slugExists ? `${baseSlug}-${Date.now()}` : baseSlug;

    const [created] = await db
      .insert(products)
      .values({
        slug,
        imageUrl: body.image || 'logo_tableo.png',
        background: body.background || '#F3E8D3',
        badge: body.badge ?? '',
        availabilityStatus: body.availabilityStatus ?? 'Dispo Partenaire',
        priceCents,
        purchaseCostCents,
        active: Boolean(body.active),
        sortOrder: 999,
      })
      .returning();

    if (!created) return c.json({ error: 'creation_failed' }, 500);
    productId = created.id;
  }

  const format = body.format?.trim() || '';
  const existingFr = (
    await db
      .select()
      .from(productTranslations)
      .where(
        and(
          eq(productTranslations.productId, productId),
          eq(productTranslations.locale, 'fr')
        )
      )
      .limit(1)
  )[0];

  await db
    .insert(productTranslations)
    .values({
      productId,
      locale: 'fr',
      name: body.name.trim(),
      description: existingFr?.description ?? '',
      format,
      unit: existingFr?.unit ?? '',
      producer: existingFr?.producer ?? '',
      features: existingFr?.features ?? [],
    })
    .onConflictDoUpdate({
      target: [productTranslations.productId, productTranslations.locale],
      set: {
        name: body.name.trim(),
        format,
      },
    });

  const existingEn = (
    await db
      .select({ id: productTranslations.productId })
      .from(productTranslations)
      .where(
        and(
          eq(productTranslations.productId, productId),
          eq(productTranslations.locale, 'en')
        )
      )
      .limit(1)
  )[0];

  if (!existingEn) {
    await db.insert(productTranslations).values({
      productId,
      locale: 'en',
      name: body.name.trim(),
      description: '',
      format,
      unit: '',
      producer: '',
      features: [],
    });
  }

  return c.json({ ok: true, id: productId, slug });
});

app.delete('/api/admin/products/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isFinite(id)) return c.json({ error: 'invalid_id' }, 400);
  const db = getDb();
  await db.delete(products).where(eq(products.id, id));
  return c.json({ ok: true });
});

const stepByOrderStatus: Record<string, number> = {
  received: 1,
  checking: 2,
  confirmed: 3,
  out_for_delivery: 4,
  delivered: 4,
  cancelled: 1,
};

const statusByOrderStep = {
  1: 'received',
  2: 'checking',
  3: 'confirmed',
  4: 'out_for_delivery',
} as const;

app.get('/api/admin/orders', async (c) => {
  const db = getDb();
  const rows = await db
    .select({
      id: orders.id,
      number: orders.number,
      familyName: families.familyName,
      postalCode: orders.postalCode,
      itemCount: orders.itemCount,
      totalCents: orders.totalCents,
      deliverySlot: orders.deliverySlot,
      status: orders.status,
      substitutionPolicy: orders.substitutionPolicy,
      substitutionProduct: orders.substitutionProduct,
      substitutionAlternative: orders.substitutionAlternative,
    })
    .from(orders)
    .leftJoin(families, eq(orders.familyId, families.id))
    .orderBy(asc(orders.createdAt));

  return c.json({
    items: rows.map((row) => ({
      id: row.id,
      number: row.number,
      familyName: row.familyName ?? 'Famille invitée',
      postalCode: row.postalCode,
      itemCount: row.itemCount,
      total: row.totalCents / 100,
      deliverySlot: row.deliverySlot,
      step: stepByOrderStatus[row.status] ?? 1,
      substitutionPolicy: row.substitutionPolicy,
      substitution: row.substitutionProduct
        ? {
            product: row.substitutionProduct,
            alternative: row.substitutionAlternative,
          }
        : undefined,
    })),
  });
});

app.post('/api/admin/orders/:id/step', async (c) => {
  const id = Number(c.req.param('id'));
  const body = (await c.req.json().catch(() => null)) as {
    step?: number;
  } | null;
  const step = Number(body?.step);

  if (!Number.isFinite(id) || !statusByOrderStep[step as 1 | 2 | 3 | 4]) {
    return c.json({ error: 'invalid_payload' }, 400);
  }

  const db = getDb();
  await db
    .update(orders)
    .set({
      status: statusByOrderStep[step as 1 | 2 | 3 | 4],
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));

  return c.json({ ok: true });
});

app.get('/api/admin/families', async (c) => {
  const db = getDb();
  const rows = await db
    .select({
      id: families.id,
      name: families.familyName,
      status: families.status,
      ordersCount: families.ordersCount,
      averageBasketCents: families.averageBasketCents,
      lastOrder: families.lastOrder,
      household: familyPreferences.household,
      constraints: familyPreferences.lunchConstraints,
      substitution: familyPreferences.substitutionPreference,
      address: familyPreferences.address,
    })
    .from(families)
    .leftJoin(
      familyPreferences,
      eq(familyPreferences.familyId, families.id)
    )
    .orderBy(asc(families.familyName));

  return c.json({
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      household: row.household ?? '',
      constraints: row.constraints ?? '',
      orders: row.ordersCount,
      averageBasket: row.averageBasketCents / 100,
      substitution: row.substitution ?? '',
      status: row.status,
      lastOrder: row.lastOrder,
    })),
  });
});

app.get('/api/admin/incidents', async (c) => {
  const db = getDb();
  const rows = await db
    .select({
      id: incidents.id,
      date: incidents.createdAt,
      familyName: families.familyName,
      orderNumber: incidents.orderNumber,
      productName: incidents.productName,
      partnerName: incidents.partnerName,
      motive: incidents.motive,
      action: incidents.action,
      resolution: incidents.resolution,
      status: incidents.status,
    })
    .from(incidents)
    .leftJoin(families, eq(incidents.familyId, families.id))
    .orderBy(asc(incidents.createdAt));

  return c.json({
    items: rows.map((row) => ({
      id: row.id,
      date: row.date.toISOString().slice(0, 10),
      family: row.familyName ?? 'Famille invitée',
      order: row.orderNumber,
      product: row.productName,
      partner: row.partnerName,
      motive: row.motive,
      action: row.action,
      resolution: row.resolution,
      status: row.status,
    })),
  });
});

app.post('/api/admin/incidents', async (c) => {
  const body = (await c.req
    .json()
    .catch(() => null)) as AdminIncidentPayload | null;

  if (!body?.motive?.trim()) {
    return c.json({ error: 'invalid_payload' }, 400);
  }

  const db = getDb();
  await db.insert(incidents).values({
    familyId:
      Number.isFinite(Number(body.familyId)) && Number(body.familyId) > 0
        ? Number(body.familyId)
        : null,
    orderNumber: body.orderNumber?.trim() || '',
    productName: body.productName?.trim() || '',
    partnerName: body.partnerName?.trim() || '',
    motive: body.motive.trim(),
    action: body.action?.trim() || '',
    resolution: body.resolution?.trim() || 'En cours',
    status: 'open',
  });

  return c.json({ ok: true });
});

app.get('/api/announcements', async (c) => {
  const locale = readLocale(c.req.query('lang'));
  const db = getDb();

  const rows = await db
    .select({
      id: announcements.id,
      tone: announcements.tone,
      audience: announcements.audience,
      order: announcements.sortOrder,
      message: announcementTranslations.message,
      linkLabel: announcementTranslations.linkLabel,
      linkHref: announcementTranslations.linkHref,
    })
    .from(announcements)
    .innerJoin(
      announcementTranslations,
      and(
        eq(announcementTranslations.announcementId, announcements.id),
        eq(announcementTranslations.locale, locale)
      )
    )
    .where(
      and(
        eq(announcements.active, true),
        or(eq(announcements.audience, 'all'), eq(announcements.audience, locale)),
        or(isNull(announcements.startAt), lte(announcements.startAt, today())),
        or(isNull(announcements.endAt), gte(announcements.endAt, today()))
      )
    )
    .orderBy(asc(announcements.sortOrder));

  return c.json({
    items: rows.map((row) => ({
      id: row.id,
      tone: row.tone,
      audience: row.audience,
      order: row.order,
      message: row.message,
      link:
        row.linkHref && row.linkLabel
          ? { label: row.linkLabel, href: row.linkHref }
          : undefined,
    })),
  });
});

app.get('/api/products', async (c) => {
  const locale = readLocale(c.req.query('lang'));
  const db = getDb();

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      image: products.imageUrl,
      background: products.background,
      badge: products.badge,
      availabilityStatus: products.availabilityStatus,
      priceCents: products.priceCents,
      mode: products.mode,
      stockQuantity: products.stockQuantity,
      sortOrder: products.sortOrder,
      name: productTranslations.name,
      description: productTranslations.description,
      format: productTranslations.format,
      unit: productTranslations.unit,
      producer: productTranslations.producer,
      features: productTranslations.features,
    })
    .from(products)
    .innerJoin(
      productTranslations,
      and(
        eq(productTranslations.productId, products.id),
        eq(productTranslations.locale, locale)
      )
    )
    .where(eq(products.active, true))
    .orderBy(asc(products.sortOrder), asc(products.id));

  return c.json({
    items: rows.map((row) => ({
      ...row,
      price: row.priceCents / 100,
    })),
  });
});

app.get('/api/products/:slug', async (c) => {
  const locale = readLocale(c.req.query('lang'));
  const slug = c.req.param('slug');
  const db = getDb();

  const [row] = await db
    .select({
      id: products.id,
      slug: products.slug,
      image: products.imageUrl,
      background: products.background,
      badge: products.badge,
      availabilityStatus: products.availabilityStatus,
      priceCents: products.priceCents,
      mode: products.mode,
      stockQuantity: products.stockQuantity,
      name: productTranslations.name,
      description: productTranslations.description,
      format: productTranslations.format,
      unit: productTranslations.unit,
      producer: productTranslations.producer,
      features: productTranslations.features,
    })
    .from(products)
    .innerJoin(
      productTranslations,
      and(
        eq(productTranslations.productId, products.id),
        eq(productTranslations.locale, locale)
      )
    )
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);

  if (!row) return c.json({ error: 'not_found' }, 404);
  return c.json({ item: { ...row, price: row.priceCents / 100 } });
});

app.get('/api/articles', async (c) => {
  const locale = readLocale(c.req.query('lang'));
  const db = getDb();

  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      categoryColor: articles.categoryColor,
      imageUrl: articles.imageUrl,
      prepTime: articles.prepTime,
      servings: articles.servings,
      title: articleTranslations.title,
      category: articleTranslations.category,
      summary: articleTranslations.summary,
      content: articleTranslations.content,
      tips: articleTranslations.tips,
    })
    .from(articles)
    .innerJoin(
      articleTranslations,
      and(
        eq(articleTranslations.articleId, articles.id),
        eq(articleTranslations.locale, locale)
      )
    )
    .where(eq(articles.status, 'published'))
    .orderBy(asc(articles.publishedAt), asc(articles.id));

  return c.json({ items: rows });
});

app.get('/api/articles/:slug', async (c) => {
  const locale = readLocale(c.req.query('lang'));
  const slug = c.req.param('slug');
  const db = getDb();

  const [row] = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      categoryColor: articles.categoryColor,
      imageUrl: articles.imageUrl,
      prepTime: articles.prepTime,
      servings: articles.servings,
      title: articleTranslations.title,
      category: articleTranslations.category,
      summary: articleTranslations.summary,
      content: articleTranslations.content,
      tips: articleTranslations.tips,
    })
    .from(articles)
    .innerJoin(
      articleTranslations,
      and(
        eq(articleTranslations.articleId, articles.id),
        eq(articleTranslations.locale, locale)
      )
    )
    .where(and(eq(articles.slug, slug), eq(articles.status, 'published')))
    .limit(1);

  if (!row) return c.json({ error: 'not_found' }, 404);
  return c.json({ item: row });
});

app.get('/api/zones', async (c) => {
  const db = getDb();
  const rows = await db
    .select()
    .from(zones)
    .where(eq(zones.active, true))
    .orderBy(asc(zones.postalPrefix));

  return c.json({
    items: rows.map((zone) => ({
      ...zone,
      minimum: zone.minimumCents / 100,
      fee: zone.feeCents / 100,
    })),
  });
});

app.post('/api/admin/upload-token', (c) => {
  const secret = process.env.UPLOAD_SECRET;
  const endpoint = process.env.UPLOAD_PUBLIC_ENDPOINT;

  if (!secret || !endpoint) {
    return c.json({ error: 'upload_not_configured' }, 500);
  }

  const expiry = Math.floor(Date.now() / 1000) + 600;
  const signature = createHmac('sha256', secret)
    .update(String(expiry))
    .digest('hex');

  return c.json({
    token: `${expiry}.${signature}`,
    endpoint,
    expiresAt: new Date(expiry * 1000).toISOString(),
  });
});

app.post('/api/admin/media', async (c) => {
  const body = (await c.req
    .json()
    .catch(() => null)) as AdminMediaPayload | null;

  if (
    !body ||
    !body.url?.trim() ||
    !body.path?.trim() ||
    !body.mime?.trim() ||
    !Number.isFinite(body.width) ||
    !Number.isFinite(body.height) ||
    !Number.isFinite(body.bytes)
  ) {
    return c.json({ error: 'invalid_payload' }, 400);
  }

  const db = getDb();
  const [row] = await db
    .insert(media)
    .values({
      url: body.url.trim(),
      path: body.path.trim(),
      mime: body.mime.trim(),
      width: Math.round(body.width),
      height: Math.round(body.height),
      bytes: Math.round(body.bytes),
      altFr: body.altFr?.trim() || '',
      altEn: body.altEn?.trim() || '',
    })
    .onConflictDoUpdate({
      target: media.path,
      set: {
        url: body.url.trim(),
        mime: body.mime.trim(),
        width: Math.round(body.width),
        height: Math.round(body.height),
        bytes: Math.round(body.bytes),
        altFr: body.altFr?.trim() || '',
        altEn: body.altEn?.trim() || '',
      },
    })
    .returning({ id: media.id, url: media.url });

  return c.json({ ok: true, media: row });
});

app.onError((error, c) => {
  console.error('[tableo-api]', error);
  return c.json({ error: 'internal_error' }, 500);
});

export { app };
