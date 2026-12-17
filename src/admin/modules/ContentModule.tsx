import React, { useState } from 'react';
import {
  Check,
  Plus,
  TicketPercent,
  Utensils,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
} from '../components/AdminUI';
import { ADMIN_COUPONS, ADMIN_RECIPES } from '../data/adminData';
import { AdminRecipe } from '../types';
import { useToast } from '../../components/ToastProvider';
import { AnnouncementsPanel } from './AnnouncementsPanel';

type ContentTab = 'recipes' | 'coupons' | 'announcements';

interface EditableCoupon {
  code: string;
  label: string;
  used: number;
  limit: number;
  active: boolean;
}

export const ContentModule: React.FC = () => {
  const notify = useToast();
  const [recipes, setRecipes] = useState<AdminRecipe[]>(ADMIN_RECIPES);
  const [coupons, setCoupons] = useState<EditableCoupon[]>(ADMIN_COUPONS);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState({ code: '', label: '', limit: 20 });
  const [activeTab, setActiveTab] = useState<ContentTab>('recipes');

  const toggleRecipe = (id: number) => {
    setRecipes((current) =>
      current.map((recipe) =>
        recipe.id === id
          ? {
              ...recipe,
              status: recipe.status === 'published' ? 'draft' : 'published',
              lastUpdated: new Date().toISOString().slice(0, 10),
            }
          : recipe
      )
    );
    const recipe = recipes.find((item) => item.id === id);
    notify(
      `Recette « ${recipe?.title ?? ''} » ${recipe?.status === 'published' ? 'repassée en brouillon' : 'publiée'}.`,
      'info'
    );
  };

  const toggleCoupon = (code: string) => {
    setCoupons((current) =>
      current.map((coupon) =>
        coupon.code === code ? { ...coupon, active: !coupon.active } : coupon
      )
    );
    notify(`Coupon ${code} mis à jour (démo).`, 'info');
  };

  const addCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    const code = draft.code.trim().toUpperCase();
    if (!code) {
      notify('Entrez un code de coupon.', 'error');
      return;
    }
    if (coupons.some((coupon) => coupon.code === code)) {
      notify('Ce code existe déjà.', 'error');
      return;
    }
    setCoupons((current) => [
      ...current,
      {
        code,
        label: draft.label.trim() || 'Coup de pouce famille',
        used: 0,
        limit: Math.max(1, draft.limit),
        active: true,
      },
    ]);
    setDraft({ code: '', label: '', limit: 20 });
    setFormOpen(false);
    notify(`Coupon ${code} créé (démo).`, 'success');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Recettes au carnet
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{recipes.length}</p>
          <p className="text-[10px] text-gray-500">
            {recipes.filter((recipe) => recipe.status === 'published').length} publiées
          </p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Coupons actifs
          </p>
          <p className="mt-1 text-xl font-black text-[#C96E4B]">
            {coupons.filter((coupon) => coupon.active).length}
          </p>
          <p className="text-[10px] text-gray-500">Coups de pouce en circulation</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Utilisations
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">
            {coupons.reduce((sum, coupon) => sum + coupon.used, 0)}
          </p>
          <p className="text-[10px] text-gray-500">Sur les coupons du cycle</p>
        </AdminCard>
      </div>

      <div className="flex flex-wrap gap-1 rounded-full border border-[#2F5D50]/15 bg-white p-1 shadow-2xs">
        {(
          [
            ['recipes', 'Recettes', recipes.length],
            ['coupons', 'Coupons', coupons.length],
            ['announcements', 'Annonces', null],
          ] as const
        ).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            className={`rounded-full px-4 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors ${
              activeTab === id
                ? 'bg-[#2F5D50] text-white'
                : 'text-[#2F5D50] hover:bg-[#F3E8D3]'
            }`}
          >
            {label}
            {count !== null && (
              <span className="ml-1 opacity-70">({count})</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'recipes' && (
      <AdminCard
        title="Recettes du carnet familial"
        subtitle="Publier ou préparer les fiches recettes de la semaine."
        action={<AdminBadge tone="info">{recipes.length} fiches</AdminBadge>}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-[10px]">
            <thead>
              <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                <th className="pb-2 font-extrabold">Recette</th>
                <th className="pb-2 font-extrabold">Catégorie</th>
                <th className="pb-2 font-extrabold">Mise à jour</th>
                <th className="pb-2 text-right font-extrabold">Statut</th>
                <th className="pb-2 text-right font-extrabold">Action</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe) => (
                <tr key={recipe.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2 pr-3">
                    <span className="flex items-start gap-1.5 font-bold text-[#2F5D50]">
                      <Utensils size={11} className="mt-0.5 shrink-0" />
                      {recipe.title}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-gray-600">{recipe.category}</td>
                  <td className="py-2 pr-3 text-gray-500">{recipe.lastUpdated}</td>
                  <td className="py-2 text-right">
                    <AdminBadge tone={recipe.status === 'published' ? 'success' : 'neutral'}>
                      {recipe.status === 'published' ? 'Publiée' : 'Brouillon'}
                    </AdminBadge>
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleRecipe(recipe.id)}
                      className="rounded-full border border-[#2F5D50]/25 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3]"
                    >
                      {recipe.status === 'published' ? 'Dépublier' : 'Publier'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
      )}

      {activeTab === 'coupons' && (
      <AdminCard
        title="Coups de pouce famille"
        subtitle="Codes promo, plafonds et suivi des utilisations."
        action={
          <button
            type="button"
            onClick={() => setFormOpen((current) => !current)}
            className={adminSecondaryButton}
          >
            <Plus size={12} />
            Créer un coup de pouce
          </button>
        }
      >
        {formOpen && (
          <form
            onSubmit={addCoupon}
            className="mb-4 grid grid-cols-1 gap-2.5 rounded-[4px] border border-[#2F5D50]/15 bg-[#F9F8F6] p-3 sm:grid-cols-3"
          >
            <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
              Code
              <input
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value })}
                placeholder="TOURNEE10"
                className={`${adminInputClass} mt-1 uppercase`}
              />
            </label>
            <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
              Libellé famille
              <input
                value={draft.label}
                onChange={(event) => setDraft({ ...draft, label: event.target.value })}
                placeholder="10 $ sur le prochain panier"
                className={`${adminInputClass} mt-1`}
              />
            </label>
            <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
              Plafond
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={draft.limit}
                  onChange={(event) =>
                    setDraft({ ...draft, limit: Number(event.target.value) })
                  }
                  className={adminInputClass}
                />
                <button type="submit" className={adminPrimaryButton}>
                  Ajouter
                </button>
              </div>
            </label>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {coupons.map((coupon) => {
            const usage = Math.min(100, Math.round((coupon.used / coupon.limit) * 100));
            return (
              <div
                key={coupon.code}
                className="rounded-[4px] border border-[#D9A441]/40 bg-[#F9E3A0]/25 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1 text-sm font-black tracking-wider text-[#2F5D50]">
                      <TicketPercent size={13} />
                      {coupon.code}
                    </p>
                    <p className="mt-0.5 text-[10px] text-gray-600">{coupon.label}</p>
                  </div>
                  <AdminBadge tone={coupon.active ? 'success' : 'neutral'}>
                    {coupon.active ? 'Actif' : 'Pausé'}
                  </AdminBadge>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-[9px] text-gray-500">
                    <span>{coupon.used} utilisations</span>
                    <span>Plafond {coupon.limit}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-[#C96E4B]"
                      style={{ width: `${usage}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCoupon(coupon.code)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full border border-[#2F5D50]/25 bg-white px-3 py-1.5 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3]"
                >
                  <Check size={10} />
                  {coupon.active ? 'Mettre en pause' : 'Réactiver'}
                </button>
              </div>
            );
          })}
        </div>
      </AdminCard>
      )}

      {activeTab === 'announcements' && <AnnouncementsPanel />}
    </div>
  );
};
