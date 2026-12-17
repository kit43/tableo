export type AdminModuleId =
  | 'dashboard'
  | 'orders'
  | 'procurement'
  | 'catalog'
  | 'logistics'
  | 'families'
  | 'content'
  | 'data';

export interface AdminNavItem {
  id: AdminModuleId;
  label: string;
}

export interface KpiMetric {
  label: string;
  value: string;
  subtext: string;
  highlight?: boolean;
}

export type OrderStep = 1 | 2 | 3 | 4;

export interface AdminOrder {
  id: string;
  dbId?: number;
  family: string;
  postalCode: string;
  items: number;
  total: number;
  slot: string;
  step: OrderStep;
  preference: string;
  delivered?: boolean;
  substitution?: {
    product: string;
    alternative: string;
  };
}

export interface PartnerItem {
  product: string;
  quantity: number;
  unitCost: number;
}

export interface Partner {
  id: string;
  name: string;
  reliability: number;
  pickup: string;
  items: PartnerItem[];
  received: boolean;
}

export interface DeliveryZone {
  id: string;
  postalCode: string;
  area: string;
  minimum: number;
  fee: number;
  families: number;
  status: 'active' | 'waitlist';
}

export interface AdminFamily {
  id: string;
  dbId?: number;
  name: string;
  household: string;
  constraints: string;
  orders: number;
  averageBasket: number;
  substitution: string;
  status: 'Famille TABLÉO' | 'Ambassadrice DBA' | 'Nouvelle';
  lastOrder: string;
}

export interface Incident {
  id: string;
  dbId?: number;
  date: string;
  family: string;
  order: string;
  product: string;
  partner: string;
  motive: string;
  action: string;
  resolution: string;
  status: 'resolved' | 'open' | 'credit';
}

export interface AdminProductCost {
  productId: number;
  category: string;
  partner: string;
  alternatePartner: string;
  mode: 'partner' | 'hybrid';
  purchaseCost: number;
  variableCosts: number;
  deliveryCost: number;
  wasteBuffer: number;
  sellingPrice: number;
  taxStatus: 'exempt' | 'hst';
  stockQuantity: number;
  reorderThreshold: number;
  lot: string;
  expiry: string;
  storage: 'Sec' | 'Réfrigéré' | 'Surgelé';
}

export interface AdminRecipe {
  id: number;
  title: string;
  category: string;
  status: 'published' | 'draft';
  lastUpdated: string;
}
