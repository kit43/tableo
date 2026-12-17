import { authApiBaseUrl } from './auth-client';

export interface AdminAnnouncementLink {
  label: { fr: string; en: string };
  href: { fr: string; en: string };
}

export interface AdminAnnouncement {
  id: string;
  message: { fr: string; en: string };
  link?: AdminAnnouncementLink;
  audience: 'all' | 'fr' | 'en';
  active: boolean;
  startAt: string;
  endAt: string;
  order: number;
  tone: 'info' | 'promo' | 'alert';
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${authApiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Erreur ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
};

export const loadAdminAnnouncements = async (): Promise<AdminAnnouncement[]> => {
  const data = await request<{ items: AdminAnnouncement[] }>(
    '/api/admin/announcements'
  );
  return data.items;
};

export const saveAdminAnnouncement = async (
  announcement: AdminAnnouncement
): Promise<void> => {
  await request('/api/admin/announcements', {
    method: 'POST',
    body: JSON.stringify(announcement),
  });
};

export const deleteAdminAnnouncement = async (id: string): Promise<void> => {
  await request(`/api/admin/announcements/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
};

export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  format: string;
  image: string;
  background: string;
  badge: string;
  availabilityStatus: string;
  price: number;
  purchaseCost: number;
  active: boolean;
}

export const loadAdminProducts = async (): Promise<AdminProduct[]> => {
  const data = await request<{ items: AdminProduct[] }>(
    '/api/admin/products'
  );
  return data.items;
};

export const saveAdminProduct = async (
  product: Partial<AdminProduct> & {
    name: string;
    image: string;
    background: string;
    badge: string;
    availabilityStatus: string;
    format: string;
    price: number;
    purchaseCost: number;
    active: boolean;
  }
): Promise<{ id: number; slug: string }> =>
  request<{ id: number; slug: string }>('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });

export interface AdminOrderApi {
  id: number;
  number: string;
  familyName: string;
  postalCode: string;
  itemCount: number;
  total: number;
  deliverySlot: string;
  step: number;
  substitutionPolicy: string;
  substitution?: { product: string; alternative: string };
}

export const loadAdminOrders = async (): Promise<AdminOrderApi[]> => {
  const data = await request<{ items: AdminOrderApi[] }>('/api/admin/orders');
  return data.items;
};

export const updateAdminOrderStep = async (
  id: number,
  step: number
): Promise<void> => {
  await request(`/api/admin/orders/${id}/step`, {
    method: 'POST',
    body: JSON.stringify({ step }),
  });
};

export interface AdminFamilyApi {
  id: number;
  name: string;
  household: string;
  constraints: string;
  orders: number;
  averageBasket: number;
  substitution: string;
  status: string;
  lastOrder: string;
}

export const loadAdminFamilies = async (): Promise<AdminFamilyApi[]> => {
  const data = await request<{ items: AdminFamilyApi[] }>(
    '/api/admin/families'
  );
  return data.items;
};

export interface AdminIncidentApi {
  id: number;
  date: string;
  family: string;
  order: string;
  product: string;
  partner: string;
  motive: string;
  action: string;
  resolution: string;
  status: string;
}

export const loadAdminIncidents = async (): Promise<AdminIncidentApi[]> => {
  const data = await request<{ items: AdminIncidentApi[] }>(
    '/api/admin/incidents'
  );
  return data.items;
};

export const createAdminIncident = async (incident: {
  familyId?: number;
  orderNumber?: string;
  productName?: string;
  partnerName?: string;
  motive: string;
  action?: string;
  resolution?: string;
}): Promise<void> => {
  await request('/api/admin/incidents', {
    method: 'POST',
    body: JSON.stringify(incident),
  });
};

interface UploadTokenResponse {
  token: string;
  endpoint: string;
  expiresAt: string;
}

interface UploadResponse {
  ok: boolean;
  url: string;
  path: string;
  mime: string;
  width: number;
  height: number;
  bytes: number;
}

export const uploadAdminImage = async (file: File): Promise<string> => {
  const token = await request<UploadTokenResponse>('/api/admin/upload-token', {
    method: 'POST',
    body: JSON.stringify({}),
  });

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(token.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token.token}`,
    },
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as
    | UploadResponse
    | null;

  if (!response.ok || !data?.ok || !data.url) {
    throw new Error(
      (data as { error?: string } | null)?.error ||
        'Upload o2switch indisponible.'
    );
  }

  await request('/api/admin/media', {
    method: 'POST',
    body: JSON.stringify({
      url: data.url,
      path: data.path,
      mime: data.mime,
      width: data.width,
      height: data.height,
      bytes: data.bytes,
    }),
  });

  return data.url;
};
