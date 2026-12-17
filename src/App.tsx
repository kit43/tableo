import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  PageId,
  ProductItem,
  CartItem,
  ArticleItem,
  CustomerReview,
  AccountOrderItem,
  FamilyProfile,
  FamilySession,
} from './types';
import { PRODUCTS, ARTICLES, CUSTOMER_REVIEWS, FAQ_LIST } from './data/mockData';
import { DEFAULT_FAMILY_PROFILE, deriveFamilyName } from './data/accountData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WriteReviewModal } from './components/WriteReviewModal';
import { useToast } from './components/ToastProvider';
import { getCartCount, getCartLineId, getCartSubtotal } from './utils/cart';
import { useScrollReveal } from './hooks/useScrollReveal';
import { getAuthSession, signOutAuth } from './lib/auth-client';
import { loadArticles, loadProducts } from './lib/public-api';
import {
  translateText,
  useEnglishDomTranslation,
} from './i18n/useEnglishDomTranslation';
import {
  articleSlug,
  DEFAULT_LANG,
  Lang,
  parsePath,
  pathFor,
  productSlug,
  RoutePage,
  switchLanguagePath,
} from './app/routes';

// Pages
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { RecipesPage } from './pages/RecipesPage';
import { MissionPage } from './pages/MissionPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { ArticlePage } from './pages/ArticlePage';

const AdminApp = lazy(() =>
  import('./admin/AdminApp').then((module) => ({ default: module.AdminApp }))
);

const CART_STORAGE_KEY = 'tableo.cart.v1';
const REVIEWS_STORAGE_KEY = 'tableo.reviews.v1';
const SESSION_STORAGE_KEY = 'tableo.session.v1';
const PROFILE_STORAGE_KEY = 'tableo.family-profile.v1';
const LANGUAGE_STORAGE_KEY = 'tableo.lang';

const PAGE_TITLES: Record<Lang, Record<RoutePage, string>> = {
  fr: {
    home: 'TABLÉO – Épicerie en ligne pour familles en Ontario',
    product_detail: 'Produit essentiel – TABLÉO',
    recipes: 'Recettes & lunchs – TABLÉO',
    article: 'Recette de famille – TABLÉO',
    mission: 'Notre mission – TABLÉO',
    contact: "Contact & aide – TABLÉO",
    checkout: 'Validation de commande – TABLÉO',
    account: 'Espace Famille – TABLÉO',
  },
  en: {
    home: 'TABLÉO – Online grocery for Ontario families',
    product_detail: 'Essential product – TABLÉO',
    recipes: 'Recipes & lunch ideas – TABLÉO',
    article: 'Family recipe – TABLÉO',
    mission: 'Our mission – TABLÉO',
    contact: 'Contact & help – TABLÉO',
    checkout: 'Checkout – TABLÉO',
    account: 'Family Space – TABLÉO',
  },
};
const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is CartItem =>
          Boolean(
            item &&
              typeof item === 'object' &&
              'product' in item &&
              'quantity' in item &&
              typeof item.quantity === 'number' &&
              item.product &&
              typeof item.product === 'object' &&
              'price' in item.product &&
              typeof item.product.price === 'number' &&
              'id' in item.product &&
              typeof item.product.id === 'number'
          )
      )
      .map((item) => ({
        ...item,
        lineId: getCartLineId(item.product.id, item.selectedFormat, item.frequency),
        unitPrice:
          typeof item.unitPrice === 'number' ? item.unitPrice : item.product.price,
        quantity: Math.max(1, Math.floor(item.quantity)),
      }));
  } catch {
    return [];
  }
};

const loadReviews = (): CustomerReview[] => {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return CUSTOMER_REVIEWS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return CUSTOMER_REVIEWS;
    return parsed.filter(
      (review): review is CustomerReview =>
        Boolean(
          review &&
            typeof review === 'object' &&
            'author' in review &&
            typeof review.author === 'string' &&
            'comment' in review &&
            typeof review.comment === 'string' &&
            'rating' in review &&
            typeof review.rating === 'number'
        )
    );
  } catch {
    return CUSTOMER_REVIEWS;
  }
};

const loadSession = (): FamilySession | null => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'identifier' in parsed &&
      typeof parsed.identifier === 'string' &&
      'familyName' in parsed &&
      typeof parsed.familyName === 'string'
    ) {
      return {
        identifier: parsed.identifier,
        familyName: parsed.familyName,
        connectedAt:
          'connectedAt' in parsed && typeof parsed.connectedAt === 'string'
            ? parsed.connectedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
};

const loadFamilyProfile = (): FamilyProfile => {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_FAMILY_PROFILE;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_FAMILY_PROFILE;

    return {
      household:
        'household' in parsed && typeof parsed.household === 'string'
          ? parsed.household
          : DEFAULT_FAMILY_PROFILE.household,
      lunchConstraints:
        'lunchConstraints' in parsed && typeof parsed.lunchConstraints === 'string'
          ? parsed.lunchConstraints
          : DEFAULT_FAMILY_PROFILE.lunchConstraints,
      substitutionPreference:
        'substitutionPreference' in parsed &&
        typeof parsed.substitutionPreference === 'string'
          ? parsed.substitutionPreference
          : DEFAULT_FAMILY_PROFILE.substitutionPreference,
      address:
        'address' in parsed && typeof parsed.address === 'string'
          ? parsed.address
          : DEFAULT_FAMILY_PROFILE.address,
      deliveryInstructions:
        'deliveryInstructions' in parsed &&
        typeof parsed.deliveryInstructions === 'string'
          ? parsed.deliveryInstructions
          : DEFAULT_FAMILY_PROFILE.deliveryInstructions,
    };
  } catch {
    return DEFAULT_FAMILY_PROFILE;
  }
};

export function App() {
  const notify = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const route = parsePath(location.pathname);
  const lang = route.lang;
  const currentPage: PageId = route.isAdmin ? 'admin' : route.page;

  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS);
  const [articles, setArticles] = useState<ArticleItem[]>(ARTICLES);
  const [session, setSession] = useState<FamilySession | null>(loadSession);
  const [familyProfile, setFamilyProfile] =
    useState<FamilyProfile>(loadFamilyProfile);
  const [writeReviewOpen, setWriteReviewOpen] = useState(false);
  const [reviews, setReviews] = useState<CustomerReview[]>(loadReviews);

  const currentProduct =
    (route.page === 'product_detail' && route.slug
      ? products.find(
          (product) =>
            (product.slug ?? productSlug(product.name)) === route.slug
        )
      : null) || products[0] || PRODUCTS[0];

  const currentArticle =
    route.page === 'article' && route.slug
      ? articles.find(
          (article) =>
            (article.slug ?? articleSlug(article.title)) === route.slug
        ) ?? null
      : null;

  useEffect(() => {
    let active = true;
    Promise.all([loadProducts(lang), loadArticles(lang)])
      .then(([nextProducts, nextArticles]) => {
        if (!active) return;
        if (nextProducts.length > 0) setProducts(nextProducts);
        if (nextArticles.length > 0) setArticles(nextArticles);
      })
      .catch(() => {
        // Les données de démonstration restent disponibles hors ligne.
      });
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    let active = true;
    getAuthSession().then((user) => {
      if (!active) return;
      if (user) {
        setSession({
          identifier: user.email,
          familyName: user.name || deriveFamilyName(user.email),
          connectedAt: new Date().toISOString(),
        });
      } else {
        setSession(null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Le stockage local peut être indisponible (navigation privée, quota).
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Le stockage local peut être indisponible (navigation privée, quota).
    }
  }, [reviews]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Le stockage local peut être indisponible (navigation privée, quota).
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(familyProfile));
    } catch {
      // Le stockage local peut être indisponible (navigation privée, quota).
    }
  }, [familyProfile]);

  useEffect(() => {
    if (location.pathname === '/' || location.pathname === '') {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      const target: Lang = stored === 'en' ? 'en' : DEFAULT_LANG;
      navigate(`/${target}`, { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    document.documentElement.lang = lang === 'fr' ? 'fr-CA' : 'en-CA';
    const articleTitle =
      route.page === 'article' && currentArticle
        ? lang === 'en'
          ? translateText(currentArticle.title) ?? currentArticle.title
          : currentArticle.title
        : null;
    const productTitle =
      route.page === 'product_detail'
        ? lang === 'en'
          ? translateText(currentProduct.name) ?? currentProduct.name
          : currentProduct.name
        : null;

    document.title = route.isAdmin
      ? 'TABLÉO Admin – Poste de pilotage'
      : articleTitle
        ? `${articleTitle} – TABLÉO`
        : productTitle
          ? `${productTitle} – TABLÉO`
          : PAGE_TITLES[lang][route.page];
  }, [lang, route.isAdmin, route.page, currentArticle, currentProduct]);

  useEffect(() => {
    if (route.isAdmin || window.location.protocol === 'file:') return;

    const origin = window.location.origin;
    const paths = {
      fr: pathFor(route.page, 'fr', route.slug),
      en: pathFor(route.page, 'en', route.slug),
    };

    document
      .querySelectorAll('link[data-i18n-alternate]')
      .forEach((link) => link.remove());

    const alternates = [
      { hreflang: 'fr-CA', href: `${origin}${paths.fr}` },
      { hreflang: 'en-CA', href: `${origin}${paths.en}` },
      { hreflang: 'x-default', href: `${origin}${paths.fr}` },
    ];

    alternates.forEach((alternate) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = alternate.hreflang;
      link.href = alternate.href;
      link.dataset.i18nAlternate = 'true';
      document.head.appendChild(link);
    });

    let canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${origin}${window.location.pathname}`;
  }, [route.page, route.slug, route.isAdmin, lang]);

  // Cart operations
  const handleAddToCart = (
    product: ProductItem,
    quantity = 1,
    format?: string,
    unitPrice?: number,
    frequency: CartItem['frequency'] = 'one_time'
  ) => {
    const resolvedFormat = format || product.format;
    const lineId = getCartLineId(product.id, resolvedFormat, frequency);

    setCart((prev) => {
      const existing = prev.find((item) => item.lineId === lineId);
      if (existing) {
        return prev.map((item) =>
          item.lineId === lineId
            ? {
                ...item,
                quantity: item.quantity + quantity,
                unitPrice: unitPrice ?? item.unitPrice,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          lineId,
          product,
          quantity,
          unitPrice: unitPrice ?? product.price,
          selectedFormat: resolvedFormat,
          frequency,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (lineId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(lineId);
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.lineId === lineId ? { ...item, quantity: newQty } : item
        )
      );
    }
  };

  const handleRemoveItem = (lineId: string) => {
    setCart((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Select a product to view in detail
  const handleSelectProduct = (productId: number) => {
    const product = products.find((item) => item.id === productId) ?? products[0];
    if (!product) return;
    navigate(
      pathFor('product_detail', lang, product.slug ?? productSlug(product.name))
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: PageId) => {
    if (page === 'admin') {
      navigate('/admin');
    } else {
      const target =
        page === 'product_detail'
          ? pathFor(
              'product_detail',
              lang,
              currentProduct.slug ?? productSlug(currentProduct.name)
            )
          : pathFor(
              page === 'article' ? 'recipes' : (page as RoutePage),
              lang
            );
      navigate(target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLanguageChange = (target: Lang) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
    navigate(switchLanguagePath(location.pathname, target));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open article page
  const handleOpenArticle = (article: ArticleItem) => {
    navigate(
      pathFor('article', lang, article.slug ?? articleSlug(article.title))
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add review
  const handleAddReview = (newReviewData: Omit<CustomerReview, 'id' | 'date'>) => {
    const newRev: CustomerReview = {
      ...newReviewData,
      id: Date.now(),
      date: "À l'instant",
    };
    setReviews((prev) => [newRev, ...prev]);
    notify('Merci ! Votre retour a été publié dans la démo.', 'success');
  };

  // Espace Famille
  const handleLogin = (identifier: string, familyNameOverride?: string) => {
    const familyName = familyNameOverride?.trim() || deriveFamilyName(identifier);
    setSession({
      identifier,
      familyName,
      connectedAt: new Date().toISOString(),
    });
    notify(`Bienvenue dans votre Espace Famille, famille ${familyName} !`, 'success');
  };

  const handleLogout = () => {
    void signOutAuth();
    setSession(null);
    notify('Vous êtes déconnecté de votre Espace Famille.', 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (profile: FamilyProfile) => {
    setFamilyProfile(profile);
  };

  const handleOrderPlaced = (details: {
    email: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    postalCode: string;
  }) => {
    if (!session && details.email.trim()) {
      const familyName =
        details.lastName.trim() || deriveFamilyName(details.email.trim());
      setSession({
        identifier: details.email.trim(),
        familyName,
        connectedAt: new Date().toISOString(),
      });
      notify(
        `Espace Famille créé automatiquement pour la famille ${familyName}.`,
        'success'
      );
    }

    if (details.address.trim()) {
      setFamilyProfile((current) => ({
        ...current,
        address: `${details.address.trim()}, ${details.city.trim()} (Ontario) ${details.postalCode.trim()}`,
      }));
    }
  };

  const handleReorder = (items: AccountOrderItem[]) => {
    items.forEach((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (product) {
        handleAddToCart(product, item.quantity, item.format);
      }
    });
    notify(
      'Votre ancien panier est de retour dans le chariot. Ajustez-le avant de commander.',
      'success'
    );
  };

  const handleAccountOpen = () => {
    handleNavigate('account');
  };

  const cartCount = getCartCount(cart);
  const cartTotal = getCartSubtotal(cart);

  const pageKey = route.isAdmin
    ? 'admin'
    : `${lang}-${route.page}-${route.slug ?? ''}`;

  const languagePaths: Record<Lang, string> = {
    fr: switchLanguagePath(location.pathname, 'fr'),
    en: switchLanguagePath(location.pathname, 'en'),
  };

  useScrollReveal(pageKey, currentPage !== 'admin');
  useEnglishDomTranslation(lang === 'en' && currentPage !== 'admin', pageKey);

  if (currentPage === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F9F8F6] font-sans-custom">
            <div className="text-center">
              <p className="font-serif-custom text-2xl tracking-widest text-[#2F5D50]">
                TABLÉO ADMIN
              </p>
              <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A9E7E]">
                Chargement du poste de pilotage…
              </p>
            </div>
          </div>
        }
      >
        <AdminApp onExit={() => handleNavigate('home')} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222] font-sans-custom selection:bg-[#F9E3A0] selection:text-[#2F5D50]">
      {/* Global Header */}
      <Header
        currentPage={currentPage}
        setCurrentPage={handleNavigate}
        cartCount={cartCount}
        cartTotal={cartTotal}
        openCart={() => setCartOpen(true)}
        openAccount={handleAccountOpen}
        isFamilyConnected={Boolean(session)}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        languagePaths={languagePaths}
      />

      {/* Main Pages Content */}
      <main className="flex-1">
        <div key={pageKey} className="animate-page-in">
        {currentPage === 'home' && (
          <HomePage
            products={products}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentPage === 'product_detail' && (
          <ProductDetailPage
            product={currentProduct}
            reviews={reviews}
            faqList={FAQ_LIST}
            onAddToCart={handleAddToCart}
            onNavigateToShop={() => handleNavigate('home')}
            onNavigateToContact={() => handleNavigate('contact')}
            onOpenWriteReview={() => setWriteReviewOpen(true)}
          />
        )}

        {currentPage === 'recipes' && (
          <RecipesPage
            articles={articles}
            onOpenArticle={handleOpenArticle}
          />
        )}

        {currentPage === 'article' && currentArticle && (
          <ArticlePage
            article={currentArticle}
            onBack={() => handleNavigate('recipes')}
            onAddProductsToCart={() => {
              if (products[0]) handleAddToCart(products[0], 1);
              if (products[1]) handleAddToCart(products[1], 1);
            }}
          />
        )}

        {currentPage === 'article' && !currentArticle && (
          <RecipesPage
            articles={articles}
            onOpenArticle={handleOpenArticle}
          />
        )}

        {currentPage === 'mission' && (
          <MissionPage
            onNavigateToShop={() => handleNavigate('home')}
            onNavigateToRecipes={() => handleNavigate('recipes')}
            onNavigateToContact={() => handleNavigate('contact')}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage onNavigateToShop={() => handleNavigate('home')} />
        )}

        {currentPage === 'account' && (
          <AccountPage
            session={session}
            profile={familyProfile}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onUpdateProfile={handleUpdateProfile}
            onReorder={handleReorder}
            onNavigateToShop={() => handleNavigate('home')}
            onNavigateToContact={() => handleNavigate('contact')}
            onOpenWriteReview={() => setWriteReviewOpen(true)}
          />
        )}

        {currentPage === 'checkout' && (
          <CheckoutPage
            cart={cart}
            onOpenAccount={handleAccountOpen}
            onNavigateToShop={() => handleNavigate('home')}
            onClearCart={handleClearCart}
            onOrderPlaced={handleOrderPlaced}
          />
        )}
        </div>
      </main>

      {/* Global Footer */}
      <Footer
        setCurrentPage={handleNavigate}
        onSelectProduct={handleSelectProduct}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        languagePaths={languagePaths}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />

      {/* Write Customer Review Modal */}
      <WriteReviewModal
        isOpen={writeReviewOpen}
        onClose={() => setWriteReviewOpen(false)}
        onSubmitReview={handleAddReview}
      />
    </div>
  );
}

export default App;
