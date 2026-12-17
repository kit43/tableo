import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Gift,
  HeartHandshake,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
} from 'lucide-react';
import { PRODUCTS } from '../data/mockData';
import {
  FAMILY_COUPONS,
  PAST_ORDERS,
  WEEKLY_ORDER,
} from '../data/accountData';
import {
  AccountOrderItem,
  FamilyProfile,
  FamilySession,
  WeeklyOrder,
} from '../types';
import { useToast } from '../components/ToastProvider';
import { authRequest, AuthUser } from '../lib/auth-client';
import { useDialogBehavior } from '../hooks/useDialogBehavior';

interface AccountPageProps {
  session: FamilySession | null;
  profile: FamilyProfile;
  onLogin: (identifier: string, familyName?: string) => void;
  onLogout: () => void;
  onUpdateProfile: (profile: FamilyProfile) => void;
  onReorder: (items: AccountOrderItem[]) => void;
  onNavigateToShop: () => void;
  onNavigateToContact: () => void;
  onOpenWriteReview: () => void;
}

const findProduct = (productId: number) =>
  PRODUCTS.find((product) => product.id === productId);

const formatPrice = (value: number) => `${value.toFixed(2)} $ CAD`;

/* ------------------------------------------------------------------ */
/* Connexion sans mot de passe                                         */
/* ------------------------------------------------------------------ */

const LoginGate: React.FC<{
  onLogin: (identifier: string, familyName?: string) => void;
}> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Entrez une adresse courriel valide.');
      return;
    }
    if (password.length < 10) {
      setError('Le mot de passe doit contenir au moins 10 caractères.');
      return;
    }
    if (mode === 'signup' && !familyName.trim()) {
      setError('Indiquez le nom de votre famille.');
      return;
    }

    setBusy(true);
    try {
      const result =
        mode === 'login'
          ? await authRequest<{ user: AuthUser }>('/sign-in/email', {
              email: cleanEmail,
              password,
            })
          : await authRequest<{ user: AuthUser }>('/sign-up/email', {
              email: cleanEmail,
              password,
              name: familyName.trim(),
            });

      if (result.error) {
        setError(
          mode === 'login'
            ? 'Courriel ou mot de passe incorrect.'
            : result.error.message ||
                'Impossible de créer le compte pour le moment.'
        );
        return;
      }

      const user = result.data?.user;
      if (user?.email) {
        onLogin(user.email, user.name);
      }
    } catch {
      setError(
        "Connexion à l'API impossible. Vérifiez votre connexion et réessayez."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#F3E8D3]/60 border-b border-[#D9BE96] py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-[#2F5D50]/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
              <KeyRound size={13} className="text-[#7A9E7E]" />
              Espace famille sécurisé
            </span>
            <h1 className="font-serif-custom text-3xl sm:text-4xl font-black text-[#2F5D50] uppercase leading-tight">
              BIENVENUE DANS VOTRE ESPACE FAMILLE
            </h1>
            <p className="text-sm text-[#222222]/85 leading-relaxed max-w-md">
              Connectez-vous avec votre courriel et votre mot de passe, ou créez
              votre compte pour retrouver votre suivi, vos préférences et vos
              réassorts.
            </p>

            <ul className="space-y-2.5 text-xs font-semibold text-[#2F5D50]">
              {[
                'Votre suivi de commande en 4 étapes claires',
                'Votre dernier panier remis en 1 clic',
                'Les préférences de votre foyer enregistrées une fois pour toutes',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCE8DC]">
                    <Check size={12} strokeWidth={3} className="text-[#2F5D50]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-[4px] border border-[#D9BE96] shadow-sm overflow-hidden">
            <div className="bg-[#2F5D50] px-5 py-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#F9E3A0]" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#F9E3A0]">
                Accès sécurisé à votre foyer
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex gap-1 rounded-full border border-[#2F5D50]/20 bg-[#F9F8F6] p-1">
                {(
                  [
                    ['login', 'Se connecter'],
                    ['signup', 'Créer un compte'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => switchMode(value)}
                    aria-current={mode === value ? 'page' : undefined}
                    className={`flex-1 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      mode === value
                        ? 'bg-[#2F5D50] text-white'
                        : 'text-[#2F5D50] hover:bg-[#F3E8D3]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="space-y-3">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="family-name"
                      className="block text-[11px] font-bold text-[#2F5D50] uppercase tracking-wide mb-1.5"
                    >
                      Nom de votre famille
                    </label>
                    <input
                      id="family-name"
                      type="text"
                      autoComplete="organization"
                      value={familyName}
                      onChange={(event) => {
                        setFamilyName(event.target.value);
                        setError('');
                      }}
                      placeholder="Ex. Famille Tremblay"
                      className="w-full rounded-[4px] border border-[#2F5D50]/30 bg-white px-3 py-2.5 text-xs font-medium text-[#222222] focus:border-[#2F5D50] focus:outline-hidden"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="family-email"
                    className="block text-[11px] font-bold text-[#2F5D50] uppercase tracking-wide mb-1.5"
                  >
                    Adresse courriel
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A9E7E]"
                    />
                    <input
                      id="family-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError('');
                      }}
                      placeholder="vous@exemple.ca"
                      className="w-full rounded-[4px] border border-[#2F5D50]/30 bg-white py-2.5 pl-9 pr-3 text-xs font-medium text-[#222222] focus:border-[#2F5D50] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="family-password"
                    className="block text-[11px] font-bold text-[#2F5D50] uppercase tracking-wide mb-1.5"
                  >
                    Mot de passe
                  </label>
                  <input
                    id="family-password"
                    type="password"
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError('');
                    }}
                    placeholder="10 caractères minimum"
                    className="w-full rounded-[4px] border border-[#2F5D50]/30 bg-white px-3 py-2.5 text-xs font-medium text-[#222222] focus:border-[#2F5D50] focus:outline-hidden"
                  />
                  {mode === 'signup' && (
                    <p className="mt-1 text-[9px] text-gray-500">
                      10 caractères minimum. Utilisez une phrase de passe unique.
                    </p>
                  )}
                </div>

                {error && (
                  <p className="text-[11px] font-bold text-[#C96E4B]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-[25px] bg-[#2F5D50] py-3 px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2F5D50]/90 disabled:cursor-wait disabled:opacity-60"
                >
                  {busy
                    ? 'CONNEXION...'
                    : mode === 'login'
                      ? 'SE CONNECTER'
                      : 'CRÉER MON COMPTE'}
                </button>

                <div className="flex items-center justify-between gap-2 text-[9px] text-gray-500">
                  <a
                    href="mailto:assistance@tableo.ca?subject=Aide%20connexion%20Espace%20Famille"
                    className="font-bold text-[#2F5D50] hover:underline"
                  >
                    Mot de passe oublié ?
                  </a>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={11} className="text-[#7A9E7E]" />
                    Connexion sécurisée
                  </span>
                </div>
              </form>

              <div className="rounded-[4px] border border-[#D9A441]/40 bg-[#F9E3A0]/35 p-3.5 flex items-start gap-2.5">
                <Sparkles size={16} className="mt-0.5 shrink-0 text-[#C96E4B]" />
                <p className="text-[11px] leading-relaxed text-[#222222]/85">
                  <strong className="text-[#2F5D50]">Pas encore de compte ?</strong>{' '}
                  Créez-le maintenant pour retrouver vos commandes, vos préférences
                  et vos réassorts en un clic.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-8">
        <p className="text-center text-[10px] font-extrabold uppercase tracking-widest text-[#7A9E7E] mb-4">
          Ce que vous retrouverez dans votre espace
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              icon: <Truck size={18} />,
              title: 'Suivi transparent',
              text: 'Chaque étape de votre commande, de la réception à la livraison.',
              background: '#F3E8D3',
            },
            {
              icon: <RefreshCw size={18} />,
              title: 'Réassort express',
              text: 'Votre panier de la semaine dernière remis en 10 secondes.',
              background: '#F9E3A0',
            },
            {
              icon: <HeartHandshake size={18} />,
              title: 'Un vrai accompagnement',
              text: 'Vos préférences, votre équipe et vos avantages famille.',
              background: '#CBE3DB',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-[4px] border border-black/5 p-4"
              style={{ backgroundColor: feature.background }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#2F5D50]">
                {feature.icon}
              </span>
              <h2 className="mt-2 font-serif-custom text-sm font-black text-[#2F5D50] uppercase">
                {feature.title}
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-[#222222]/80">
                {feature.text}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[10px] text-gray-500">
          Vos identifiants sont protégés et vos sessions sont chiffrées.
        </p>
      </section>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Tableau de bord connecté                                            */
/* ------------------------------------------------------------------ */

const StatusStepper: React.FC<{ steps: WeeklyOrder['steps'] }> = ({ steps }) => (
  <ol className="space-y-0" aria-label="Progression de la commande">
    {steps.map((step, index) => {
      const isDone = step.state === 'done';
      const isActive = step.state === 'active';
      const isLast = index === steps.length - 1;

      return (
        <li key={step.label} className="relative flex gap-3 pb-4 last:pb-0">
          {!isLast && (
            <span
              aria-hidden="true"
              className={`absolute left-[8px] top-[18px] h-[calc(100%-10px)] w-0.5 ${
                isDone ? 'bg-[#7A9E7E]' : 'bg-gray-300'
              }`}
            />
          )}
          <span
            className={`relative z-10 mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${
              isDone
                ? 'bg-[#2F5D50] text-white'
                : isActive
                  ? 'bg-[#D9A441] text-white ring-4 ring-[#D9A441]/25'
                  : 'border-2 border-gray-300 bg-white'
            }`}
            aria-hidden="true"
          >
            {isDone ? (
              <Check size={11} strokeWidth={3} />
            ) : isActive ? (
              <Clock size={10} strokeWidth={3} />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
            )}
          </span>
          <div className="min-w-0">
            <p
              className={`text-xs font-bold leading-snug ${
                isActive
                  ? 'text-[#2F5D50]'
                  : isDone
                    ? 'text-[#222222]'
                    : 'text-gray-500'
              }`}
            >
              {step.label}
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-gray-600">
              {step.note}
            </p>
          </div>
        </li>
      );
    })}
  </ol>
);

const DashboardCard: React.FC<{
  title: string;
  background: string;
  badge?: string;
  children: React.ReactNode;
}> = ({ title, background, badge, children }) => (
  <section
    className="flex flex-col rounded-[4px] border border-black/5 p-5"
    style={{ backgroundColor: background }}
  >
    <div className="mb-3 flex items-start justify-between gap-3">
      <h2 className="font-serif-custom text-sm sm:text-base font-black uppercase leading-snug tracking-wide text-[#2F5D50]">
        {title}
      </h2>
      {badge && (
        <span className="shrink-0 rounded-full border border-[#2F5D50]/15 bg-white/80 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#2F5D50]">
          {badge}
        </span>
      )}
    </div>
    <div className="flex flex-1 flex-col">{children}</div>
  </section>
);

const PreferencesModal: React.FC<{
  profile: FamilyProfile;
  onClose: () => void;
  onSave: (profile: FamilyProfile) => void;
}> = ({ profile, onClose, onSave }) => {
  const [draft, setDraft] = useState<FamilyProfile>(profile);
  useDialogBehavior(true, onClose);

  const update = (field: keyof FamilyProfile, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({
      household: draft.household.trim(),
      lunchConstraints: draft.lunchConstraints.trim(),
      substitutionPreference: draft.substitutionPreference,
      address: draft.address.trim(),
      deliveryInstructions: draft.deliveryInstructions.trim(),
    });
    onClose();
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border-t-4 border-[#2F5D50] bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="preferences-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A9E7E]">
              Accompagnement sur-mesure
            </span>
            <h2
              id="preferences-title"
              className="font-serif-custom text-xl font-black uppercase text-[#2F5D50]"
            >
              PRÉFÉRENCES & REPÈRES DU FOYER
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:text-black"
            aria-label="Fermer les préférences"
          >
            <span className="text-xl leading-none">×</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-household"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#2F5D50]"
              >
                Taille du foyer
              </label>
              <input
                id="profile-household"
                type="text"
                value={draft.household}
                onChange={(event) => update('household', event.target.value)}
                placeholder="Ex. 2 adultes, 2 enfants scolarisés"
                className="w-full rounded-[4px] border border-gray-300 px-3 py-2 text-xs focus:border-[#2F5D50] focus:outline-hidden"
              />
            </div>
            <div>
              <label
                htmlFor="profile-lunch"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#2F5D50]"
              >
                Contraintes & école
              </label>
              <input
                id="profile-lunch"
                type="text"
                value={draft.lunchConstraints}
                onChange={(event) => update('lunchConstraints', event.target.value)}
                placeholder="Ex. Sans arachides, sans porc"
                className="w-full rounded-[4px] border border-gray-300 px-3 py-2 text-xs focus:border-[#2F5D50] focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-substitution"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#2F5D50]"
            >
              Préférence de substitution par défaut
            </label>
            <select
              id="profile-substitution"
              value={draft.substitutionPreference}
              onChange={(event) => update('substitutionPreference', event.target.value)}
              className="w-full rounded-[4px] border border-gray-300 bg-white px-3 py-2 text-xs focus:border-[#2F5D50] focus:outline-hidden"
            >
              <option>Remplacer par un équivalent avec mon accord par SMS</option>
              <option>Remplacer par un équivalent avec mon accord par courriel</option>
              <option>Me rembourser automatiquement en cas de rupture</option>
              <option>Créditer mon prochain panier en cas de rupture</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#2F5D50]"
            >
              Adresse de livraison
            </label>
            <input
              id="profile-address"
              type="text"
              value={draft.address}
              onChange={(event) => update('address', event.target.value)}
              placeholder="Ex. 123 Rue Principale, Ottawa (Ontario)"
              className="w-full rounded-[4px] border border-gray-300 px-3 py-2 text-xs focus:border-[#2F5D50] focus:outline-hidden"
            />
          </div>

          <div>
            <label
              htmlFor="profile-instructions"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#2F5D50]"
            >
              Instructions pour le livreur
            </label>
            <textarea
              id="profile-instructions"
              value={draft.deliveryInstructions}
              onChange={(event) => update('deliveryInstructions', event.target.value)}
              rows={3}
              placeholder="Ex. Laisser sous le porche couvert, code porte 1234"
              className="w-full resize-none rounded-[4px] border border-gray-300 px-3 py-2 text-xs focus:border-[#2F5D50] focus:outline-hidden"
            />
          </div>

          <p className="text-[10px] italic text-gray-500">
            Ces informations restent dans votre navigateur pour cette démo.
          </p>

          <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-gray-300 px-5 py-2 text-xs font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#2F5D50] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#2F5D50]/90"
            >
              ENREGISTRER NOS PRÉFÉRENCES
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const OrderDetailModal: React.FC<{
  order: WeeklyOrder;
  onClose: () => void;
  onReorder: (items: AccountOrderItem[]) => void;
}> = ({ order, onClose, onReorder }) => {
  useDialogBehavior(true, onClose);

  const lines = order.items
    .map((item) => {
      const product = findProduct(item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
        label: item.format ? `${product.name} (${item.format})` : product.name,
        total: product.price * item.quantity,
      };
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);

  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const shipping = 5;
  const total = subtotal + shipping;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border-t-4 border-[#2F5D50] bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A9E7E]">
              Panier #{order.number} • {order.slot}
            </span>
            <h2
              id="order-detail-title"
              className="font-serif-custom text-xl font-black uppercase text-[#2F5D50]"
            >
              DÉTAIL DE MA COMMANDE
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:text-black"
            aria-label="Fermer le détail de la commande"
          >
            <span className="text-xl leading-none">×</span>
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3 rounded-[4px] border border-[#D9A441]/40 bg-[#F9E3A0]/35 p-3">
            <Truck size={20} className="shrink-0 text-[#2F5D50]" />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#2F5D50]">
                  Étape 3 sur 4 — commande confirmée
                </p>
                <span className="text-[10px] font-bold text-gray-600">75%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full w-3/4 rounded-full bg-[#2F5D50]" />
              </div>
              <p className="mt-1 text-[10px] text-gray-600">
                Livraison prévue {order.slot.toLowerCase()}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {lines.map((line) => (
              <div key={`${line.productId}-${line.format ?? ''}`} className="flex items-center gap-3">
                <img
                  src={line.product.image}
                  alt={line.product.name}
                  className="h-12 w-12 shrink-0 rounded-[3px] border border-gray-200 bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#222222]">{line.label}</p>
                  <p className="text-[10px] text-gray-500">
                    {line.quantity} × {formatPrice(line.product.price)}
                  </p>
                </div>
                <span className="text-xs font-black text-[#2F5D50]">
                  {formatPrice(line.total)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-[#2F5D50]/15 pt-3 text-xs">
            <div className="flex justify-between text-gray-700">
              <span>Sous-total</span>
              <span className="font-bold">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Livraison planifiée</span>
              <span className="font-bold">{formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-[#2F5D50]/15 pt-2 text-sm font-black text-[#2F5D50]">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-[4px] bg-[#DCE8DC] p-3 text-[11px] font-semibold text-[#2F5D50]">
            <ShieldCheck size={15} className="shrink-0" />
            0 substitution cette semaine • prix garanti sans frais caché
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-gray-300 px-5 py-2 text-xs font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50"
            >
              Fermer
            </button>
            <button
              type="button"
              onClick={() => {
                onReorder(order.items);
                onClose();
              }}
              className="rounded-full bg-[#C96E4B] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C96E4B]/90"
            >
              REMETTRE CE PANIER DANS MON CHARIOT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{
  session: FamilySession;
  profile: FamilyProfile;
  onLogout: () => void;
  onUpdateProfile: (profile: FamilyProfile) => void;
  onReorder: (items: AccountOrderItem[]) => void;
  onNavigateToShop: () => void;
  onNavigateToContact: () => void;
  onOpenWriteReview: () => void;
}> = ({
  session,
  profile,
  onLogout,
  onUpdateProfile,
  onReorder,
  onNavigateToShop,
  onNavigateToContact,
  onOpenWriteReview,
}) => {
  const notify = useToast();
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [orderDetailsOpen, setOrderDetailsOpen] = useState(false);
  const [couponsOpen, setCouponsOpen] = useState(false);

  const copyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify(`Code ${code} copié. Utilisez-le à la validation du panier.`, 'success');
    } catch {
      notify("Copie automatique indisponible : notez le code affiché.", 'error');
    }
  };

  const handleSavePreferences = (nextProfile: FamilyProfile) => {
    onUpdateProfile(nextProfile);
    notify('Les préférences de votre foyer ont été enregistrées.', 'success');
  };

  const familyNameLabel =
    session.familyName.trim().toLowerCase() === 'famille' ||
    session.familyName.trim().length === 0
      ? ''
      : ` ${session.familyName.toUpperCase()}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-8">
      {/* Bannière d'accueil */}
      <div className="relative overflow-hidden rounded-[4px] border border-[#7A9E7E]/30 bg-[#DCE8DC] p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/25"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-[#7A9E7E]/15"
        />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
              <Star size={11} className="fill-[#D9A441] text-[#D9A441]" />
              Statut : Famille Fondatrice TABLÉO (Ontario)
            </span>
            <h1 className="mt-2 font-serif-custom text-2xl font-black uppercase leading-tight text-[#2F5D50] sm:text-3xl">
              BONJOUR LA FAMILLE{familyNameLabel} !
            </h1>
            <p className="mt-1 text-xs font-semibold text-[#2F5D50]/80 sm:text-sm">
              Merci de construire cette aventure avec nous.
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-[#222222]/70">
              <Mail size={12} />
              {session.identifier}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#2F5D50]/30 bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#2F5D50] transition-colors hover:bg-white"
          >
            <LogOut size={13} />
            Se déconnecter
          </button>
        </div>
      </div>

      {/* Grille 4 cartes */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Suivi de commande */}
        <DashboardCard
          title="SUIVI DE MA COMMANDE DE LA SEMAINE"
          background="#F3E8D3"
          badge={WEEKLY_ORDER.badge}
        >
          <div className="mb-3 flex items-center gap-2 rounded-[4px] bg-white/70 px-3 py-2 text-[11px] font-bold text-[#2F5D50]">
            <Calendar size={13} className="shrink-0 text-[#7A9E7E]" />
            <span>
              Panier #{WEEKLY_ORDER.number} • Créneau : {WEEKLY_ORDER.slot}
            </span>
          </div>

          <div className="flex-1">
            <StatusStepper steps={WEEKLY_ORDER.steps} />
          </div>

          <button
            type="button"
            onClick={() => setOrderDetailsOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-[25px] bg-[#2F5D50] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2F5D50]/90"
          >
            VOIR LE DÉTAIL DE MON PANIER
            <ChevronRight size={14} />
          </button>
        </DashboardCard>

        {/* 2. Réassort 1 clic */}
        <DashboardCard
          title="GAIN DE TEMPS : RECOMMANDER EN 1 CLIC"
          background="#F9E3A0"
          badge="RÉASSORT RAPIDE"
        >
          <p className="text-[11px] leading-relaxed text-[#222222]/80">
            Reprenez votre panier de la semaine dernière et ajustez-le en quelques
            secondes sans repartir de zéro.
          </p>

          <div className="mt-3 flex-1 space-y-3">
            {PAST_ORDERS.map((order) => (
              <div
                key={order.id}
                className="rounded-[4px] border border-[#D9A441]/40 bg-white/65 p-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-[#2F5D50]">{order.label}</p>
                  <span className="shrink-0 text-[9px] font-semibold uppercase text-gray-500">
                    {order.date}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-0.5">
                  {order.items.map((item) => {
                    const product = findProduct(item.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={`${order.id}-${item.productId}`}
                        className="flex items-start gap-1 text-[10px] text-[#222222]/80"
                      >
                        <Check size={10} className="mt-0.5 shrink-0 text-[#C96E4B]" />
                        <span className="truncate">
                          {item.quantity}x {product.name}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => onReorder(order.items)}
                  aria-label={`Remettre ${order.label} dans mon chariot`}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-[25px] bg-[#C96E4B] px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#C96E4B]/90"
                >
                  <RefreshCw size={12} />
                  REMETTRE CE PANIER DANS MON CHARIOT
                </button>
              </div>
            ))}
          </div>
        </DashboardCard>

        {/* 3. Préférences du foyer */}
        <DashboardCard
          title="PRÉFÉRENCES & REPÈRES DE NOTRE FOYER"
          background="#CBE3DB"
        >
          <dl className="flex-1 space-y-2.5 text-[11px]">
            <div>
              <dt className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#2F5D50]">
                <Users size={12} />
                Foyer
              </dt>
              <dd className="mt-0.5 pl-[18px] text-[#222222]/85">{profile.household}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#2F5D50]">
                <ShieldAlert size={12} />
                Alerte boîte à lunch
              </dt>
              <dd className="mt-0.5 pl-[18px] text-[#222222]/85">
                {profile.lunchConstraints}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#2F5D50]">
                <RefreshCw size={12} />
                Règle de substitution
              </dt>
              <dd className="mt-0.5 pl-[18px] text-[#222222]/85">
                {profile.substitutionPreference}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#2F5D50]">
                <MapPin size={12} />
                Adresse & instructions livreur
              </dt>
              <dd className="mt-0.5 pl-[18px] text-[#222222]/85">
                {profile.address}
                {profile.deliveryInstructions ? ` — ${profile.deliveryInstructions}` : ''}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => setPreferencesOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-[25px] bg-[#2F5D50] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2F5D50]/90"
          >
            <Pencil size={13} />
            MODIFIER NOS PRÉFÉRENCES
          </button>
        </DashboardCard>

        {/* 4. Équipe & avantages */}
        <DashboardCard
          title="ÉQUIPE D'ACCOMPAGNEMENT & AVANTAGES"
          background="#F5D0C1"
          badge="LA FAMILLE TABLÉO"
        >
          <p className="text-[11px] leading-relaxed text-[#222222]/80">
            Un produit manquant, une question sur une recette ou une suggestion pour
            améliorer le service ? Nous sommes là pour vous.
          </p>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={onOpenWriteReview}
              className="flex w-full items-center justify-center gap-1.5 rounded-[25px] bg-[#71320F] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#71320F]/90"
            >
              <MessageCircle size={13} />
              PARTAGER UN RETOUR D'EXPÉRIENCE
            </button>
            <button
              type="button"
              onClick={() => setCouponsOpen((current) => !current)}
              className="flex w-full items-center justify-center gap-1.5 rounded-[25px] border-2 border-[#2F5D50] bg-transparent px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2F5D50] transition-colors hover:bg-white/40"
              aria-expanded={couponsOpen}
            >
              <Gift size={13} />
              VOIR MES COUPONS « COUP DE POUCE »
            </button>
          </div>

          {couponsOpen && (
            <div className="mt-2.5 space-y-2 rounded-[4px] border border-[#2F5D50]/15 bg-white/65 p-3">
              {FAMILY_COUPONS.map((coupon) => (
                <div key={coupon.code} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black tracking-wider text-[#2F5D50]">
                      {coupon.code}
                    </p>
                    <p className="text-[10px] leading-snug text-gray-600">
                      {coupon.label} • {coupon.expires}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCoupon(coupon.code)}
                    className="shrink-0 rounded-full border border-[#2F5D50]/30 bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3]"
                  >
                    COPIER
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 border-t border-[#2F5D50]/15 pt-3">
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
              Vos avantages fidélité
            </p>
            <ul className="mt-1.5 space-y-1">
              {[
                'Accès anticipé aux nouveaux produits',
                'Invitations à tester les futurs kits repas',
                'Ligne directe avec votre équipe d’accompagnement',
              ].map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-1.5 text-[10px] font-medium text-[#222222]/80"
                >
                  <Check size={10} className="mt-0.5 shrink-0 text-[#2F5D50]" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onNavigateToContact}
            className="mt-3 inline-flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#2F5D50] hover:underline"
          >
            <HeartHandshake size={12} />
            Poser une question sur ma commande
          </button>
        </DashboardCard>
      </div>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-[4px] border border-[#D9BE96] bg-[#F3E8D3]/60 p-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2F5D50]">
            <ClipboardCheck size={18} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase text-[#2F5D50]">
              Tout est à jour pour votre semaine
            </p>
            <p className="text-[10px] text-gray-600">
              Votre prochaine commande peut être composée en quelques secondes.
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-end">
          <span className="text-[10px] font-semibold text-[#7A9E7E]">
            Livraison planifiée : {WEEKLY_ORDER.slot} en Ontario
          </span>
          <button
            type="button"
            onClick={onNavigateToShop}
            className="rounded-full bg-[#2F5D50] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2F5D50]/90"
          >
            COMPOSER MON PANIER
          </button>
        </div>
      </div>

      {preferencesOpen && (
        <PreferencesModal
          profile={profile}
          onClose={() => setPreferencesOpen(false)}
          onSave={handleSavePreferences}
        />
      )}

      {orderDetailsOpen && (
        <OrderDetailModal
          order={WEEKLY_ORDER}
          onClose={() => setOrderDetailsOpen(false)}
          onReorder={onReorder}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export const AccountPage: React.FC<AccountPageProps> = ({
  session,
  profile,
  onLogin,
  onLogout,
  onUpdateProfile,
  onReorder,
  onNavigateToShop,
  onNavigateToContact,
  onOpenWriteReview,
}) => {
  return (
    <div
      key={session ? 'dashboard' : 'login'}
      className="animate-fade-in"
    >
      {!session ? (
        <>
          <LoginGate onLogin={onLogin} />
          <div className="border-t border-[#D9BE96] bg-white py-3 text-center">
            <button
              type="button"
              onClick={onNavigateToShop}
              className="text-[10px] font-bold uppercase tracking-wide text-[#2F5D50] hover:underline"
            >
              ← Retour à l'épicerie essentielle
            </button>
          </div>
        </>
      ) : (
        <Dashboard
          session={session}
          profile={profile}
          onLogout={onLogout}
          onUpdateProfile={onUpdateProfile}
          onReorder={onReorder}
          onNavigateToShop={onNavigateToShop}
          onNavigateToContact={onNavigateToContact}
          onOpenWriteReview={onOpenWriteReview}
        />
      )}
    </div>
  );
};
