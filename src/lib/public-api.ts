import { authApiBaseUrl } from './auth-client';
import { ArticleItem, ProductItem } from '../types';

interface ApiProduct {
  id: number;
  slug: string;
  image: string;
  background: string;
  badge: string;
  availabilityStatus: string;
  price: number;
  name: string;
  description: string;
  format: string;
  unit: string;
  producer: string;
  features: string[];
}

interface ApiArticle {
  id: number;
  slug: string;
  categoryColor: string;
  imageUrl: string;
  prepTime: string;
  servings: string;
  title: string;
  category: string;
  summary: string;
  content?: string[];
  tips?: string[];
}

const fetchJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${authApiBaseUrl}${path}`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}`);
  }
  return (await response.json()) as T;
};

export const loadProducts = async (lang: 'fr' | 'en'): Promise<ProductItem[]> => {
  const data = await fetchJson<{ items: ApiProduct[] }>(
    `/api/products?lang=${lang}`
  );

  return data.items.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    background: product.background,
    image: product.image,
    badge: product.badge || undefined,
    badgeColor: '#D9A441',
    availability_status: product.availabilityStatus,
    features: product.features ?? [],
    button: {
      text: 'AJOUTER AU PANIER',
      background: '#2F5D50',
      textColor: '#FFFFFF',
    },
    price: product.price,
    unit: product.unit,
    description: product.description,
    format: product.format,
    producer: product.producer,
  }));
};

export const loadArticles = async (lang: 'fr' | 'en'): Promise<ArticleItem[]> => {
  const data = await fetchJson<{ items: ApiArticle[] }>(
    `/api/articles?lang=${lang}`
  );

  return data.items.map((article) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    category: article.category,
    category_color: article.categoryColor,
    image_description: article.title,
    image_url: article.imageUrl,
    prepTime: article.prepTime,
    servings: article.servings,
    summary: article.summary,
    content: article.content ?? [],
    tips: article.tips ?? [],
  }));
};
