import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Check,
  ChevronRight,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { ADMIN_PRODUCT_COSTS, productName } from '../data/adminData';
import { PRODUCTS } from '../../data/mockData';
import { AdminProductCost } from '../types';
import { useToast } from '../../components/ToastProvider';

const modeLabel: Record<AdminProductCost['mode'], string> = {
  partner: 'Disponibilité partenaire',
  hybrid: 'Stock propre TABLÉO',
};

export const CatalogModule: React.FC = () => {
  const notify = useToast();
  const [costs, setCosts] = useState<AdminProductCost[]>(ADMIN_PRODUCT_COSTS);
  const [selectedId, setSelectedId] = useState(ADMIN_PRODUCT_COSTS[0].productId);
  const [search, setSearch] = useState('');

  const selected = costs.find((item) => item.productId === selectedId) ?? costs[0];
  const product = PRODUCTS.find((item) => item.id === selected.productId);

  const filteredCosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return costs;
    return costs.filter(
      (item) =>
        productName(item.productId).toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }, [costs, search]);

  const totalCost =
    selected.purchaseCost +
    selected.variableCosts +
    selected.deliveryCost +
    selected.purchaseCost * (selected.wasteBuffer / 100);
  const margin = selected.sellingPrice - totalCost;
  const marginPct = selected.sellingPrice > 0 ? (margin / selected.sellingPrice) * 100 : 0;
  const marginTone =
    marginPct < 20 ? 'danger' : marginPct < 30 ? 'warning' : 'success';

  const update = <K extends keyof AdminProductCost>(
    field: K,
    value: AdminProductCost[K]
  ) => {
    setCosts((current) =>
      current.map((item) =>
        item.productId === selected.productId ? { ...item, [field]: value } : item
      )
    );
  };

  const updateNumber = (field: keyof AdminProductCost, raw: string) => {
    const value = Number(raw);
    update(field, (Number.isFinite(value) ? value : 0) as never);
  };

  const saveProduct = () => {
    notify(
      `${productName(selected.productId)} • coûts, mode et stock enregistrés (démo).`,
      'success'
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-[4px] border border-[#2F5D50]/20 bg-[#DCE8DC]/50 p-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#2F5D50]" />
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
              Règle d'architecture
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#222222]/80">
              Séparation native entre la disponibilité partenaire (Phase 1) et le stock
              propre TABLÉO (Phase 2 hybride). Le mode se choisit produit par produit.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <AdminCard
          title="Produits & marges"
          subtitle={`${costs.length} références essentielles`}
          className="xl:col-span-2"
          action={<AdminBadge tone="info">Cliquer pour éditer</AdminBadge>}
        >
          <div className="relative mb-3">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A9E7E]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un produit..."
              aria-label="Rechercher un produit"
              className={`${adminInputClass} pl-8`}
            />
          </div>
          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {filteredCosts.map((item) => {
              const selling = item.sellingPrice;
              const cost =
                item.purchaseCost +
                item.variableCosts +
                item.deliveryCost +
                item.purchaseCost * (item.wasteBuffer / 100);
              const pct = selling > 0 ? ((selling - cost) / selling) * 100 : 0;
              const isSelected = item.productId === selected.productId;
              return (
                <button
                  key={item.productId}
                  type="button"
                  onClick={() => setSelectedId(item.productId)}
                  className={`flex w-full items-center gap-3 rounded-[4px] border p-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#2F5D50] bg-[#F3E8D3]/60'
                      : 'border-gray-200 bg-white hover:border-[#7A9E7E]'
                  }`}
                >
                  <img
                    src={PRODUCTS.find((productItem) => productItem.id === item.productId)?.image}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-[3px] border border-gray-200 object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] font-bold uppercase text-[#222222]">
                      {productName(item.productId)}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1">
                      <AdminBadge tone={item.mode === 'hybrid' ? 'brand' : 'info'}>
                        {modeLabel[item.mode]}
                      </AdminBadge>
                      <span
                        className={`text-[9px] font-black ${
                          pct < 20 ? 'text-[#C96E4B]' : pct < 30 ? 'text-[#D9A441]' : 'text-[#2F5D50]'
                        }`}
                      >
                        {pct.toFixed(1)} %
                      </span>
                    </span>
                  </span>
                  <ChevronRight size={14} className="shrink-0 text-[#7A9E7E]" />
                </button>
              );
            })}
          </div>
        </AdminCard>

        <div className="space-y-4 xl:col-span-3">
          <AdminCard
            title="Fiche produit & inventaire"
            subtitle="Les informations publiques et le mode d'approvisionnement."
            action={
              <AdminBadge tone={selected.mode === 'hybrid' ? 'brand' : 'info'}>
                {modeLabel[selected.mode]}
              </AdminBadge>
            }
          >
            {product && (
              <div className="mb-4 flex items-center gap-3 rounded-[4px] border border-gray-200 p-2.5">
                <img
                  src={product.image}
                  alt=""
                  className="h-12 w-12 rounded-[3px] border border-gray-200 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-black uppercase text-[#222222]">
                    {product.name}
                  </p>
                  <p className="text-[9px] text-gray-500">
                    {selected.category} • {product.format ?? product.unit}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Catégorie
                <input
                  type="text"
                  value={selected.category}
                  onChange={(event) => update('category', event.target.value)}
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Format familial
                <input
                  type="text"
                  value={product?.format ?? product?.unit ?? ''}
                  readOnly
                  className={`${adminInputClass} mt-1 bg-[#F9F8F6]`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Partenaire principal
                <input
                  type="text"
                  value={selected.partner}
                  onChange={(event) => update('partner', event.target.value)}
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Partenaire alternatif (secours)
                <input
                  type="text"
                  value={selected.alternatePartner}
                  onChange={(event) => update('alternatePartner', event.target.value)}
                  className={`${adminInputClass} mt-1`}
                />
              </label>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Mode d'inventaire
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => update('mode', 'partner')}
                  className={`rounded-[4px] border p-3 text-left transition-colors ${
                    selected.mode === 'partner'
                      ? 'border-[#2F5D50] bg-[#F3E8D3]/60'
                      : 'border-gray-200 hover:border-[#7A9E7E]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-[#2F5D50]">
                    <Store size={12} />
                    Mode 1 • À la commande
                  </span>
                  <span className="mt-1 block text-[9px] leading-relaxed text-gray-500">
                    Disponibilité partenaire, sans stock physique TABLÉO.
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => update('mode', 'hybrid')}
                  className={`rounded-[4px] border p-3 text-left transition-colors ${
                    selected.mode === 'hybrid'
                      ? 'border-[#2F5D50] bg-[#DCE8DC]/60'
                      : 'border-gray-200 hover:border-[#7A9E7E]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-[#2F5D50]">
                    <Boxes size={12} />
                    Mode 2 • Stock hybride
                  </span>
                  <span className="mt-1 block text-[9px] leading-relaxed text-gray-500">
                    Quantité physique détenue par TABLÉO et seuil de réassort.
                  </span>
                </button>
              </div>
            </div>

            {selected.mode === 'hybrid' && (
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-[4px] border border-[#2F5D50]/15 bg-[#DCE8DC]/30 p-3 sm:grid-cols-3">
                <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                  Quantité physique
                  <input
                    type="number"
                    min={0}
                    value={selected.stockQuantity}
                    onChange={(event) => updateNumber('stockQuantity', event.target.value)}
                    className={`${adminInputClass} mt-1`}
                  />
                </label>
                <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                  Seuil d'alerte
                  <input
                    type="number"
                    min={0}
                    value={selected.reorderThreshold}
                    onChange={(event) => updateNumber('reorderThreshold', event.target.value)}
                    className={`${adminInputClass} mt-1`}
                  />
                </label>
                <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                  Emplacement
                  <select
                    value={selected.storage}
                    onChange={(event) =>
                      update('storage', event.target.value as AdminProductCost['storage'])
                    }
                    className={`${adminInputClass} mt-1`}
                  >
                    <option>Sec</option>
                    <option>Réfrigéré</option>
                    <option>Surgelé</option>
                  </select>
                </label>
                <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                  Numéro de lot
                  <input
                    type="text"
                    value={selected.lot}
                    onChange={(event) => update('lot', event.target.value)}
                    className={`${adminInputClass} mt-1`}
                  />
                </label>
                <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                  DDM / DLC
                  <input
                    type="date"
                    value={selected.expiry}
                    onChange={(event) => update('expiry', event.target.value)}
                    className={`${adminInputClass} mt-1`}
                  />
                </label>
                <div className="flex items-end">
                  <AdminBadge
                    tone={
                      selected.stockQuantity <= selected.reorderThreshold
                        ? 'danger'
                        : 'success'
                    }
                  >
                    {selected.stockQuantity <= selected.reorderThreshold
                      ? 'Stock bas'
                      : 'Stock suffisant'}
                  </AdminBadge>
                </div>
              </div>
            )}
          </AdminCard>

          <AdminCard
            title="Calculateur de marge contributive"
            subtitle="Coût d'achat, coûts variables, logistique et provision pour pertes."
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Coût d'achat partenaire ($)
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={selected.purchaseCost}
                  onChange={(event) => updateNumber('purchaseCost', event.target.value)}
                  className={`${adminInputClass} mt-1 text-right`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Emballage + préparation + transaction ($)
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={selected.variableCosts}
                  onChange={(event) => updateNumber('variableCosts', event.target.value)}
                  className={`${adminInputClass} mt-1 text-right`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Coût logistique attribué ($)
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={selected.deliveryCost}
                  onChange={(event) => updateNumber('deliveryCost', event.target.value)}
                  className={`${adminInputClass} mt-1 text-right`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Provision pertes / écarts (%)
                <input
                  type="number"
                  min={0}
                  max={30}
                  step={0.1}
                  value={selected.wasteBuffer}
                  onChange={(event) => updateNumber('wasteBuffer', event.target.value)}
                  className={`${adminInputClass} mt-1 text-right`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Prix de vente famille ($)
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={selected.sellingPrice}
                  onChange={(event) => updateNumber('sellingPrice', event.target.value)}
                  className={`${adminInputClass} mt-1 text-right`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Statut de taxe Ontario
                <select
                  value={selected.taxStatus}
                  onChange={(event) =>
                    update('taxStatus', event.target.value as AdminProductCost['taxStatus'])
                  }
                  className={`${adminInputClass} mt-1`}
                >
                  <option value="exempt">Produit de base détaxé (0 %)</option>
                  <option value="hst">Taxable TVH (13 %)</option>
                </select>
              </label>
            </div>

            <div
              className={`mt-4 rounded-[4px] border p-4 ${
                marginTone === 'danger'
                  ? 'border-[#C96E4B]/40 bg-[#F5D0C1]/40'
                  : marginTone === 'warning'
                    ? 'border-[#D9A441]/40 bg-[#F9E3A0]/40'
                    : 'border-[#7A9E7E]/40 bg-[#DCE8DC]/40'
              }`}
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
                    Marge contributive nette
                  </p>
                  <p className="mt-1 text-2xl font-black text-[#2F5D50]">
                    {formatCAD(margin)}{' '}
                    <span className="text-sm">({marginPct.toFixed(1)} %)</span>
                  </p>
                  <p className="text-[9px] text-gray-600">
                    Coût complet : {formatCAD(totalCost)} • Vente : {formatCAD(selected.sellingPrice)}
                  </p>
                </div>
                <AdminBadge tone={marginTone}>
                  {marginTone === 'danger' ? (
                    <>
                      <AlertTriangle size={10} />
                      Sous le seuil de 20 %
                    </>
                  ) : marginTone === 'warning' ? (
                    'À surveiller'
                  ) : (
                    <>
                      <Check size={10} />
                      Marge saine
                    </>
                  )}
                </AdminBadge>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/70">
                <div
                  className={`h-full rounded-full ${
                    marginTone === 'danger'
                      ? 'bg-[#C96E4B]'
                      : marginTone === 'warning'
                        ? 'bg-[#D9A441]'
                        : 'bg-[#2F5D50]'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, marginPct * 2))}%` }}
                />
              </div>
              <p className="mt-2 text-[9px] leading-relaxed text-gray-500">
                {selected.taxStatus === 'hst'
                  ? 'Prix affiché TTC — marge calculée avant remise de la TVH.'
                  : 'Produit de base détaxé à 0 % en Ontario.'}
              </p>
            </div>

            <div className="mt-3 flex flex-col-reverse gap-2 border-t border-[#2F5D50]/10 pt-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className={adminSecondaryButton}
                onClick={() => notify('Fiche publique ouverte dans un nouvel onglet (démo).', 'info')}
              >
                Voir la fiche publique
              </button>
              <button type="button" className={adminPrimaryButton} onClick={saveProduct}>
                Enregistrer les modifications
              </button>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
};
