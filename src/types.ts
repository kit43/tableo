export type PageId = 'home' | 'product_detail' | 'recipes' | 'article' | 'mission' | 'contact' | 'checkout' | 'account' | 'admin';

export interface ProductItem {
  id: number;
  slug?: string;
  name: string;
  background: string;
  image: string;
  badge?: string;
  badgeColor?: string;
  availability_status: string;
  features: string[];
  button: {
    text: string;
    background: string;
    textColor?: string;
  };
  price: number;
  unit: string;
  description?: string;
  format?: string;
  producer?: string;
}

export interface CartItem {
  lineId: string;
  product: ProductItem;
  quantity: number;
  unitPrice: number;
  selectedFormat?: string;
  frequency?: 'one_time' | 'weekly_reminder';
}

export interface ArticleItem {
  id: number;
  slug?: string;
  title: string;
  category: string;
  category_color: string;
  image_description: string;
  image_url: string;
  prepTime?: string;
  servings?: string;
  summary: string;
  content: string[];
  tips: string[];
}

export interface CustomerReview {
  id: number;
  author: string;
  location: string;
  rating: number;
  verified: boolean;
  product: string;
  comment: string;
  date: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FamilySession {
  identifier: string;
  familyName: string;
  connectedAt: string;
}

export interface FamilyProfile {
  household: string;
  lunchConstraints: string;
  substitutionPreference: string;
  address: string;
  deliveryInstructions: string;
}

export type OrderStepState = 'done' | 'active' | 'todo';

export interface WeeklyOrderStep {
  label: string;
  note: string;
  state: OrderStepState;
}

export interface AccountOrderItem {
  productId: number;
  quantity: number;
  format?: string;
}

export interface WeeklyOrder {
  number: string;
  slot: string;
  badge: string;
  steps: WeeklyOrderStep[];
  items: AccountOrderItem[];
}

export interface PastOrder {
  id: string;
  label: string;
  date: string;
  items: AccountOrderItem[];
}

export interface FamilyCoupon {
  code: string;
  label: string;
  expires: string;
}

