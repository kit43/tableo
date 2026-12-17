export type Locale = 'fr' | 'en';

export interface AdminAnnouncementPayload {
  id: string;
  message: { fr: string; en: string };
  link?: {
    label: { fr: string; en: string };
    href: { fr: string; en: string };
  };
  audience?: string;
  active?: boolean;
  startAt?: string;
  endAt?: string;
  order?: number;
  tone?: string;
}

export interface AdminProductPayload {
  id?: number;
  name: string;
  image: string;
  background: string;
  badge?: string;
  availabilityStatus?: string;
  format?: string;
  price: number;
  purchaseCost: number;
  active: boolean;
}

export interface AdminIncidentPayload {
  familyId?: number;
  orderNumber?: string;
  productName?: string;
  partnerName?: string;
  motive: string;
  action?: string;
  resolution?: string;
}

export interface AdminMediaPayload {
  url: string;
  path: string;
  mime: string;
  width: number;
  height: number;
  bytes: number;
  altFr?: string;
  altEn?: string;
}
