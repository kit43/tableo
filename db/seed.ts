import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { getDb } from './client';
import {
  announcementTranslations,
  announcements,
  articleTranslations,
  articles,
  families,
  familyPreferences,
  incidents,
  orders,
  partners,
  productTranslations,
  products,
  zones,
} from './schema';
import { ARTICLES, PRODUCTS } from '../src/data/mockData';
import { DEFAULT_ANNOUNCEMENTS } from '../src/data/announcements';
import {
  ADMIN_PRODUCT_COSTS,
  DELIVERY_ZONES,
  FAMILIES,
  INCIDENTS,
  ORDERS,
  PARTNERS,
} from '../src/admin/data/adminData';
import { EN_TRANSLATIONS } from '../src/i18n/en';
import { articleSlug, productSlug } from '../src/app/routes';

const translate = (value: string | undefined): string =>
  value ? EN_TRANSLATIONS[value] ?? value : '';

const main = async () => {
  const db = getDb();

  let productCount = 0;
  for (const [index, product] of PRODUCTS.entries()) {
    const cost = ADMIN_PRODUCT_COSTS.find(
      (item) => item.productId === product.id
    );
    const slug = productSlug(product.name);
    const priceCents = Math.round(product.price * 100);

    const [row] = await db
      .insert(products)
      .values({
        slug,
        imageUrl: product.image,
        background: product.background,
        badge: product.badge ?? '',
        availabilityStatus: product.availability_status,
        priceCents,
        purchaseCostCents: Math.round((cost?.purchaseCost ?? 0) * 100),
        active: true,
        mode: cost?.mode ?? 'partner',
        stockQuantity: cost?.stockQuantity ?? 0,
        reorderThreshold: cost?.reorderThreshold ?? 0,
        taxStatus: cost?.taxStatus ?? 'exempt',
        sortOrder: index + 1,
      })
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          imageUrl: product.image,
          background: product.background,
          badge: product.badge ?? '',
          availabilityStatus: product.availability_status,
          priceCents,
          purchaseCostCents: Math.round((cost?.purchaseCost ?? 0) * 100),
          mode: cost?.mode ?? 'partner',
          stockQuantity: cost?.stockQuantity ?? 0,
          reorderThreshold: cost?.reorderThreshold ?? 0,
          taxStatus: cost?.taxStatus ?? 'exempt',
          sortOrder: index + 1,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) continue;

    const format = product.format ?? product.unit;
    const description = product.description ?? '';
    const producer = product.producer ?? 'Partenaires producteurs d’Ontario';

    await db
      .insert(productTranslations)
      .values({
        productId: row.id,
        locale: 'fr',
        name: product.name,
        description,
        format,
        unit: product.unit,
        producer,
        features: product.features,
      })
      .onConflictDoUpdate({
        target: [productTranslations.productId, productTranslations.locale],
        set: {
          name: product.name,
          description,
          format,
          unit: product.unit,
          producer,
          features: product.features,
        },
      });

    await db
      .insert(productTranslations)
      .values({
        productId: row.id,
        locale: 'en',
        name: translate(product.name),
        description: translate(description),
        format: translate(format),
        unit: translate(product.unit),
        producer: translate(producer),
        features: product.features.map(translate),
      })
      .onConflictDoUpdate({
        target: [productTranslations.productId, productTranslations.locale],
        set: {
          name: translate(product.name),
          description: translate(description),
          format: translate(format),
          unit: translate(product.unit),
          producer: translate(producer),
          features: product.features.map(translate),
        },
      });

    productCount++;
  }

  let articleCount = 0;
  for (const [index, article] of ARTICLES.entries()) {
    const slug = articleSlug(article.title);
    const [row] = await db
      .insert(articles)
      .values({
        slug,
        categoryColor: article.category_color,
        imageUrl: article.image_url,
        prepTime: article.prepTime ?? '',
        servings: article.servings ?? '',
        status: 'published',
        publishedAt: new Date(Date.now() - index * 86_400_000),
      })
      .onConflictDoUpdate({
        target: articles.slug,
        set: {
          categoryColor: article.category_color,
          imageUrl: article.image_url,
          prepTime: article.prepTime ?? '',
          servings: article.servings ?? '',
          status: 'published',
        },
      })
      .returning();

    if (!row) continue;

    await db
      .insert(articleTranslations)
      .values({
        articleId: row.id,
        locale: 'fr',
        title: article.title,
        category: article.category,
        summary: article.summary,
        content: article.content,
        tips: article.tips,
      })
      .onConflictDoUpdate({
        target: [articleTranslations.articleId, articleTranslations.locale],
        set: {
          title: article.title,
          category: article.category,
          summary: article.summary,
          content: article.content,
          tips: article.tips,
        },
      });

    await db
      .insert(articleTranslations)
      .values({
        articleId: row.id,
        locale: 'en',
        title: translate(article.title),
        category: translate(article.category),
        summary: translate(article.summary),
        content: article.content.map(translate),
        tips: article.tips.map(translate),
      })
      .onConflictDoUpdate({
        target: [articleTranslations.articleId, articleTranslations.locale],
        set: {
          title: translate(article.title),
          category: translate(article.category),
          summary: translate(article.summary),
          content: article.content.map(translate),
          tips: article.tips.map(translate),
        },
      });

    articleCount++;
  }

  for (const announcement of DEFAULT_ANNOUNCEMENTS) {
    await db
      .insert(announcements)
      .values({
        id: announcement.id,
        active: announcement.active,
        audience: announcement.audience,
        tone: announcement.tone,
        sortOrder: announcement.order,
        startAt: announcement.startAt || null,
        endAt: announcement.endAt || null,
      })
      .onConflictDoUpdate({
        target: announcements.id,
        set: {
          active: announcement.active,
          audience: announcement.audience,
          tone: announcement.tone,
          sortOrder: announcement.order,
          startAt: announcement.startAt || null,
          endAt: announcement.endAt || null,
        },
      });

    await db
      .insert(announcementTranslations)
      .values({
        announcementId: announcement.id,
        locale: 'fr',
        message: announcement.message.fr,
        linkLabel: announcement.link?.label.fr ?? '',
        linkHref: announcement.link?.href.fr ?? '',
      })
      .onConflictDoUpdate({
        target: [
          announcementTranslations.announcementId,
          announcementTranslations.locale,
        ],
        set: {
          message: announcement.message.fr,
          linkLabel: announcement.link?.label.fr ?? '',
          linkHref: announcement.link?.href.fr ?? '',
        },
      });

    await db
      .insert(announcementTranslations)
      .values({
        announcementId: announcement.id,
        locale: 'en',
        message: announcement.message.en,
        linkLabel: announcement.link?.label.en ?? '',
        linkHref: announcement.link?.href.en ?? '',
      })
      .onConflictDoUpdate({
        target: [
          announcementTranslations.announcementId,
          announcementTranslations.locale,
        ],
        set: {
          message: announcement.message.en,
          linkLabel: announcement.link?.label.en ?? '',
          linkHref: announcement.link?.href.en ?? '',
        },
      });
  }

  for (const partner of PARTNERS) {
    await db
      .insert(partners)
      .values({
        name: partner.name,
        reliability: partner.reliability,
        pickupTime: partner.pickup,
        active: true,
      })
      .onConflictDoNothing();
  }

  for (const zone of DELIVERY_ZONES) {
    await db
      .insert(zones)
      .values({
        postalPrefix: zone.postalCode,
        area: zone.area,
        minimumCents: Math.round(zone.minimum * 100),
        feeCents: Math.round(zone.fee * 100),
        active: zone.status === 'active',
      })
      .onConflictDoNothing();
  }

  let familyCount = 0;
  for (const family of FAMILIES) {
    const email = `${family.id}@example.ca`;
    await db
      .insert(families)
      .values({
        email,
        familyName: family.name,
        status: family.status,
        ordersCount: family.orders,
        averageBasketCents: Math.round(family.averageBasket * 100),
        lastOrder: family.lastOrder,
      })
      .onConflictDoUpdate({
        target: families.email,
        set: {
          familyName: family.name,
          status: family.status,
          ordersCount: family.orders,
          averageBasketCents: Math.round(family.averageBasket * 100),
          lastOrder: family.lastOrder,
        },
      });

    const [row] = await db
      .select({ id: families.id })
      .from(families)
      .where(eq(families.email, email))
      .limit(1);

    if (!row) continue;

    await db
      .insert(familyPreferences)
      .values({
        familyId: row.id,
        household: family.household,
        lunchConstraints: family.constraints,
        substitutionPreference: family.substitution,
        address: 'Ottawa (Ontario)',
        deliveryInstructions: '',
      })
      .onConflictDoUpdate({
        target: familyPreferences.familyId,
        set: {
          household: family.household,
          lunchConstraints: family.constraints,
          substitutionPreference: family.substitution,
        },
      });

    familyCount++;
  }

  const familyRows = await db
    .select({ id: families.id, familyName: families.familyName })
    .from(families);
  const familyByName = new Map(
    familyRows.map((row) => [row.familyName, row.id])
  );

  const orderStatusByStep = {
    1: 'received',
    2: 'checking',
    3: 'confirmed',
    4: 'out_for_delivery',
  } as const;

  for (const order of ORDERS) {
    const totalCents = Math.round(order.total * 100);
    const shippingCents = 500;
    await db
      .insert(orders)
      .values({
        number: order.id,
        familyId: familyByName.get(order.family) ?? null,
        customerEmail: '',
        status: orderStatusByStep[order.step],
        subtotalCents: Math.max(0, totalCents - shippingCents),
        shippingCents,
        totalCents,
        itemCount: order.items,
        postalCode: order.postalCode,
        substitutionProduct: order.substitution?.product ?? '',
        substitutionAlternative: order.substitution?.alternative ?? '',
        deliverySlot: order.slot,
        substitutionPolicy: order.preference,
      })
      .onConflictDoUpdate({
        target: orders.number,
        set: {
          familyId: familyByName.get(order.family) ?? null,
          status: orderStatusByStep[order.step],
          subtotalCents: Math.max(0, totalCents - shippingCents),
          shippingCents,
          totalCents,
          itemCount: order.items,
          postalCode: order.postalCode,
          substitutionProduct: order.substitution?.product ?? '',
          substitutionAlternative: order.substitution?.alternative ?? '',
          deliverySlot: order.slot,
          substitutionPolicy: order.preference,
        },
      });
  }

  const [existingIncident] = await db
    .select({ id: incidents.id })
    .from(incidents)
    .limit(1);

  if (!existingIncident) {
    for (const incident of INCIDENTS) {
      await db.insert(incidents).values({
        familyId: familyByName.get(incident.family) ?? null,
        orderNumber: incident.order,
        productName: incident.product,
        partnerName: incident.partner,
        motive: incident.motive,
        action: incident.action,
        resolution: incident.resolution,
        status: incident.status,
        createdAt: new Date(incident.date),
      });
    }
  }

  console.log(
    `Seed terminé : ${productCount} produits, ${articleCount} articles, ${DEFAULT_ANNOUNCEMENTS.length} annonces, ${PARTNERS.length} partenaires, ${DELIVERY_ZONES.length} zones.`
  );
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
