import { Lang } from '../app/routes';

export type AnnouncementAudience = 'all' | 'fr' | 'en';
export type AnnouncementTone = 'info' | 'promo' | 'alert';

export interface BilingualText {
  fr: string;
  en: string;
}

export interface AnnouncementLink {
  label: BilingualText;
  href: BilingualText;
}

export interface Announcement {
  id: string;
  message: BilingualText;
  link?: AnnouncementLink;
  audience: AnnouncementAudience;
  active: boolean;
  startAt: string;
  endAt: string;
  order: number;
  tone: AnnouncementTone;
}

export const ANNOUNCEMENTS_STORAGE_KEY = 'tableo.announcements.v1';
export const ANNOUNCEMENTS_UPDATED_EVENT = 'tableo:announcements-updated';

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'weekly-cycle',
    message: {
      fr: "Commandes de la semaine ouvertes jusqu'à mercredi 20h • Livraison planifiée en Ontario",
      en: 'Orders open until Wednesday 8 PM • Scheduled delivery in Ontario',
    },
    audience: 'all',
    active: true,
    startAt: '',
    endAt: '',
    order: 1,
    tone: 'info',
  },
  {
    id: 'selection',
    message: {
      fr: 'Découvrez notre Sélection Essentielle du Quotidien',
      en: 'Discover our Essential Everyday Selection',
    },
    link: {
      label: { fr: 'Voir la sélection', en: 'View the selection' },
      href: { fr: '/fr', en: '/en' },
    },
    audience: 'all',
    active: true,
    startAt: '',
    endAt: '',
    order: 2,
    tone: 'promo',
  },
  {
    id: 'lunchbox-ideas',
    message: {
      fr: "Nouveau : 5 boîtes à lunch sans arachides pour la semaine d'école",
      en: 'New: 5 peanut-free lunchbox ideas for the school week',
    },
    link: {
      label: { fr: 'Lire la recette', en: 'Read the recipe' },
      href: {
        fr: '/fr/recettes/5-boites-a-lunch-variees-et-sans-arachides-pour-la-semaine-d-ecole',
        en: '/en/recipes/5-boites-a-lunch-variees-et-sans-arachides-pour-la-semaine-d-ecole',
      },
    },
    audience: 'all',
    active: true,
    startAt: '',
    endAt: '',
    order: 3,
    tone: 'alert',
  },
];

export const loadAnnouncements = (): Announcement[] => {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
    if (!raw) return DEFAULT_ANNOUNCEMENTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_ANNOUNCEMENTS;
    }
    return parsed.filter(
      (item): item is Announcement =>
        Boolean(
          item &&
            typeof item === 'object' &&
            'id' in item &&
            typeof item.id === 'string' &&
            'message' in item &&
            item.message &&
            typeof item.message === 'object' &&
            'fr' in item.message &&
            typeof item.message.fr === 'string'
        )
    );
  } catch {
    return DEFAULT_ANNOUNCEMENTS;
  }
};

export const saveAnnouncements = (announcements: Announcement[]) => {
  try {
    localStorage.setItem(
      ANNOUNCEMENTS_STORAGE_KEY,
      JSON.stringify(announcements)
    );
  } catch {
    // stockage local indisponible
  }
  window.dispatchEvent(new CustomEvent(ANNOUNCEMENTS_UPDATED_EVENT));
};

export const getActiveAnnouncements = (
  lang: Lang,
  announcements: Announcement[] = loadAnnouncements()
): Announcement[] => {
  const now = Date.now();

  return announcements
    .filter((announcement) => {
      if (!announcement.active) return false;
      if (announcement.audience !== 'all' && announcement.audience !== lang) {
        return false;
      }
      if (announcement.startAt) {
        const start = new Date(`${announcement.startAt}T00:00:00`).getTime();
        if (Number.isFinite(start) && now < start) return false;
      }
      if (announcement.endAt) {
        const end = new Date(`${announcement.endAt}T23:59:59`).getTime();
        if (Number.isFinite(end) && now > end) return false;
      }
      return Boolean(
        announcement.message?.[lang]?.trim() ||
          announcement.message?.fr?.trim() ||
          announcement.message?.en?.trim()
      );
    })
    .sort((a, b) => a.order - b.order);
};
