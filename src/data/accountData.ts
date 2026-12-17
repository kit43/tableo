import { FamilyCoupon, FamilyProfile, PastOrder, WeeklyOrder } from '../types';

export const DEFAULT_FAMILY_PROFILE: FamilyProfile = {
  household: '2 adultes, 2 enfants scolarisés',
  lunchConstraints: 'Sans arachides et sans noix (boîtes à lunch)',
  substitutionPreference: 'Remplacer par un équivalent avec mon accord par SMS',
  address: '123 Rue Principale, Ottawa (Ontario)',
  deliveryInstructions: 'Laisser sous le porche couvert, code porte 1234',
};

export const WEEKLY_ORDER: WeeklyOrder = {
  number: 'TAB-104',
  slot: 'Vendredi 14h–18h',
  badge: 'EN COURS',
  steps: [
    {
      label: 'Commande soumise',
      note: 'Votre panier est bien enregistré.',
      state: 'done',
    },
    {
      label: 'Disponibilité vérifiée chez nos partenaires producteurs',
      note: 'TABLÉO a validé la disponibilité et la fraîcheur.',
      state: 'done',
    },
    {
      label: 'Commande confirmée (0 substitution cette semaine)',
      note: 'Contenu final, prix et créneau validés avec vous.',
      state: 'active',
    },
    {
      label: 'En route vers votre foyer',
      note: 'Livraison prévue vendredi entre 14h et 18h.',
      state: 'todo',
    },
  ],
  items: [
    { productId: 1, quantity: 1, format: 'Format Famille Active (4-5 personnes)' },
    { productId: 2, quantity: 1 },
    { productId: 11, quantity: 1 },
  ],
};

export const PAST_ORDERS: PastOrder[] = [
  {
    id: 'TAB-103',
    label: 'Panier de la semaine dernière',
    date: 'Vendredi 5 décembre',
    items: [
      { productId: 1, quantity: 1, format: 'Format Famille Active (4-5 personnes)' },
      { productId: 2, quantity: 1 },
      { productId: 11, quantity: 1 },
    ],
  },
  {
    id: 'TAB-102',
    label: "Panier d'il y a 2 semaines",
    date: 'Vendredi 28 novembre',
    items: [
      { productId: 1, quantity: 1, format: 'Format Famille Active (4-5 personnes)' },
      { productId: 4, quantity: 1 },
      { productId: 5, quantity: 1 },
    ],
  },
];

export const FAMILY_COUPONS: FamilyCoupon[] = [
  {
    code: 'TOURNEE10',
    label: 'Coup de pouce de 10,00 $ sur votre prochain panier',
    expires: "Valable jusqu'au 31 décembre",
  },
  {
    code: 'COUPDEPOUCE',
    label: '10,00 $ offerts pour votre réassort de la semaine',
    expires: 'Valable une fois par famille',
  },
];

export const deriveFamilyName = (identifier: string) => {
  const localPart = identifier.includes('@')
    ? identifier.split('@')[0]
    : identifier.replace(/\D/g, '').slice(-4);

  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();

  const candidate = cleaned.split(/\s+/).filter(Boolean).pop();

  if (!candidate) return 'Tremblay';

  return candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase();
};
