export type Lang = 'fr' | 'en';

export type RoutePage =
  | 'home'
  | 'product_detail'
  | 'recipes'
  | 'article'
  | 'mission'
  | 'contact'
  | 'checkout'
  | 'account';

export interface ParsedRoute {
  lang: Lang;
  page: RoutePage;
  slug?: string;
  isAdmin: boolean;
}

export const DEFAULT_LANG: Lang = 'fr';

export const isLang = (value: string | undefined): value is Lang =>
  value === 'fr' || value === 'en';

const SEGMENTS = {
  fr: {
    mission: 'a-propos',
    contact: 'contact',
    recipes: 'recettes',
    products: 'produits',
    checkout: 'commande',
    account: 'compte',
  },
  en: {
    mission: 'about',
    contact: 'contact',
    recipes: 'recipes',
    products: 'products',
    checkout: 'checkout',
    account: 'account',
  },
} as const;

const REVERSE_SEGMENTS: Record<Lang, Record<string, RoutePage>> = {
  fr: {
    'a-propos': 'mission',
    contact: 'contact',
    recettes: 'recipes',
    produits: 'product_detail',
    commande: 'checkout',
    compte: 'account',
  },
  en: {
    about: 'mission',
    contact: 'contact',
    recipes: 'recipes',
    products: 'product_detail',
    checkout: 'checkout',
    account: 'account',
  },
};

export const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

export const articleSlug = (title: string) => slugify(title);
export const productSlug = (name: string) => slugify(name);

export const pathFor = (
  page: RoutePage,
  lang: Lang,
  slug?: string
): string => {
  const segments = SEGMENTS[lang];
  switch (page) {
    case 'home':
      return `/${lang}`;
    case 'mission':
      return `/${lang}/${segments.mission}`;
    case 'contact':
      return `/${lang}/${segments.contact}`;
    case 'recipes':
      return `/${lang}/${segments.recipes}`;
    case 'article':
      return slug
        ? `/${lang}/${segments.recipes}/${slug}`
        : `/${lang}/${segments.recipes}`;
    case 'product_detail':
      return slug
        ? `/${lang}/${segments.products}/${slug}`
        : `/${lang}/${segments.products}`;
    case 'checkout':
      return `/${lang}/${segments.checkout}`;
    case 'account':
      return `/${lang}/${segments.account}`;
    default:
      return `/${lang}`;
  }
};

export const parsePath = (pathname: string): ParsedRoute => {
  const parts = pathname.split('/').filter(Boolean);

  if (parts[0] === 'admin') {
    return { lang: DEFAULT_LANG, page: 'home', isAdmin: true };
  }

  let lang: Lang = DEFAULT_LANG;
  if (isLang(parts[0])) {
    lang = parts[0];
    parts.shift();
  }

  if (parts.length === 0) {
    return { lang, page: 'home', isAdmin: false };
  }

  const [first, second] = parts;
  const segments = SEGMENTS[lang];

  if (first === segments.recipes) {
    return {
      lang,
      page: second ? 'article' : 'recipes',
      slug: second,
      isAdmin: false,
    };
  }

  if (first === segments.products) {
    return {
      lang,
      page: 'product_detail',
      slug: second,
      isAdmin: false,
    };
  }

  const page = REVERSE_SEGMENTS[lang][first];
  return { lang, page: page ?? 'home', isAdmin: false };
};

export const switchLanguagePath = (pathname: string, target: Lang): string => {
  const route = parsePath(pathname);
  if (route.isAdmin) return '/admin';
  return pathFor(route.page, target, route.slug);
};
