import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  MessageSquarePlus,
  Search,
  Star,
  User,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { FAMILIES, INCIDENTS } from '../data/adminData';
import { AdminFamily, Incident } from '../types';
import { useToast } from '../../components/ToastProvider';
import {
  createAdminIncident,
  loadAdminFamilies,
  loadAdminIncidents,
} from '../../lib/admin-api';

const incidentTone: Record<Incident['status'], 'success' | 'warning' | 'info'> = {
  resolved: 'success',
  open: 'warning',
  credit: 'info',
};

const familyTone: Record<AdminFamily['status'], 'brand' | 'warning' | 'neutral'> = {
  'Famille TABLÉO': 'brand',
  'Ambassadrice DBA': 'warning',
  Nouvelle: 'neutral',
};

const EMPTY_INCIDENT = {
  family: FAMILIES[0].name,
  order: '',
  product: '',
  partner: '',
  motive: 'Suggestion',
  action: '',
};

export const FamiliesModule: React.FC = () => {
  const notify = useToast();
  const [families, setFamilies] = useState<AdminFamily[]>(FAMILIES);
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS);
  const [selectedFamily, setSelectedFamily] = useState<AdminFamily>(FAMILIES[0]);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_INCIDENT);

  const refresh = async () => {
    try {
      const [familyItems, incidentItems] = await Promise.all([
        loadAdminFamilies(),
        loadAdminIncidents(),
      ]);

      const nextFamilies: AdminFamily[] = familyItems.map((family) => ({
        id: String(family.id),
        dbId: family.id,
        name: family.name,
        household: family.household,
        constraints: family.constraints,
        orders: family.orders,
        averageBasket: family.averageBasket,
        substitution: family.substitution,
        status:
          family.status === 'Ambassadrice DBA' || family.status === 'Nouvelle'
            ? family.status
            : 'Famille TABLÉO',
        lastOrder: family.lastOrder,
      }));

      const nextIncidents: Incident[] = incidentItems.map((incident) => ({
        id: String(incident.id),
        dbId: incident.id,
        date: incident.date,
        family: incident.family,
        order: incident.order || '—',
        product: incident.product || '—',
        partner: incident.partner || '—',
        motive: incident.motive,
        action: incident.action,
        resolution: incident.resolution,
        status:
          incident.status === 'resolved' || incident.status === 'credit'
            ? incident.status
            : 'open',
      }));

      setFamilies(nextFamilies);
      setIncidents(nextIncidents);
      setSelectedFamily(
        nextFamilies.find((family) => family.name === selectedFamily.name) ??
          nextFamilies[0] ??
          FAMILIES[0]
      );
    } catch {
      notify('Impossible de charger familles et retours depuis Neon.', 'error');
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredFamilies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return families;
    return families.filter(
      (family) =>
        family.name.toLowerCase().includes(query) ||
        family.household.toLowerCase().includes(query) ||
        family.constraints.toLowerCase().includes(query)
    );
  }, [families, search]);

  const openIncidents = incidents.filter((incident) => incident.status === 'open').length;

  const submitIncident = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      const family =
        families.find((item) => item.name === draft.family) ?? selectedFamily;

      await createAdminIncident({
        familyId: family.dbId,
        orderNumber: draft.order,
        productName: draft.product,
        partnerName: draft.partner,
        motive: draft.motive,
        action: draft.action,
        resolution: 'En cours',
      });

      setDraft(EMPTY_INCIDENT);
      setFormOpen(false);
      await refresh();
      notify("Retour d'expérience enregistré dans Neon.", 'success');
    } catch {
      notify("Enregistrement du retour impossible.", 'error');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Familles au dossier
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{families.length}</p>
          <p className="text-[10px] text-gray-500">Profils et préférences suivis</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Panier moyen
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">
            {formatCAD(
              families.reduce((sum, family) => sum + family.averageBasket, 0) /
                families.length
            )}
          </p>
          <p className="text-[10px] text-gray-500">Sur les familles actives</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Retours ouverts
          </p>
          <p className="mt-1 text-xl font-black text-[#C96E4B]">{openIncidents}</p>
          <p className="text-[10px] text-gray-500">À traiter ou à confirmer</p>
        </AdminCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <AdminCard
          title="Familles & fidélisation"
          subtitle="Profils, contraintes et statut programme."
          className="xl:col-span-2"
          action={<AdminBadge tone="brand">CRM familial</AdminBadge>}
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
              placeholder="Rechercher une famille, une contrainte..."
              aria-label="Rechercher une famille"
              className={`${adminInputClass} pl-8`}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-[10px]">
              <thead>
                <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                  <th className="pb-2 font-extrabold">Famille</th>
                  <th className="pb-2 font-extrabold">Foyer</th>
                  <th className="pb-2 text-center font-extrabold">Cmd.</th>
                  <th className="pb-2 text-right font-extrabold">Panier moyen</th>
                  <th className="pb-2 text-right font-extrabold">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredFamilies.map((family) => (
                  <tr
                    key={family.id}
                    className={`cursor-pointer border-b border-gray-100 transition-colors last:border-0 hover:bg-[#F3E8D3]/40 ${
                      selectedFamily.id === family.id ? 'bg-[#F3E8D3]/50' : ''
                    }`}
                    onClick={() => setSelectedFamily(family)}
                  >
                    <td className="py-2 pr-2">
                      <span className="block font-bold text-[#2F5D50]">{family.name}</span>
                      <span className="text-[9px] text-gray-500">{family.constraints}</span>
                    </td>
                    <td className="py-2 pr-2 text-gray-600">{family.household}</td>
                    <td className="py-2 text-center font-black text-[#2F5D50]">
                      {family.orders}
                    </td>
                    <td className="py-2 text-right font-semibold text-[#222222]">
                      {formatCAD(family.averageBasket)}
                    </td>
                    <td className="py-2 text-right">
                      <AdminBadge tone={familyTone[family.status]}>
                        {family.status}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <AdminCard
          title="Profil du foyer"
          subtitle="Les répères utiles avant chaque préparation."
          action={
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCE8DC] text-[#2F5D50]">
              <User size={16} />
            </span>
          }
        >
          <h3 className="text-sm font-black text-[#2F5D50]">{selectedFamily.name}</h3>
          <p className="mt-0.5 text-[10px] text-gray-500">
            Dernière commande : #{selectedFamily.lastOrder}
          </p>
          <dl className="mt-3 space-y-2.5 text-[10px]">
            <div>
              <dt className="font-bold uppercase tracking-wide text-[#7A9E7E]">Foyer</dt>
              <dd className="text-[#222222]">{selectedFamily.household}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wide text-[#7A9E7E]">
                Contraintes
              </dt>
              <dd className="text-[#222222]">{selectedFamily.constraints}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wide text-[#7A9E7E]">
                Substitution
              </dt>
              <dd className="text-[#222222]">{selectedFamily.substitution}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wide text-[#7A9E7E]">
                Fidélité
              </dt>
              <dd className="flex flex-wrap items-center gap-1.5">
                <AdminBadge tone={familyTone[selectedFamily.status]}>
                  {selectedFamily.status}
                </AdminBadge>
                {selectedFamily.status === 'Ambassadrice DBA' && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#D9A441]">
                    <Star size={10} className="fill-[#D9A441]" />
                    Ambassadrice
                  </span>
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-3 rounded-[4px] border border-[#7A9E7E]/30 bg-[#DCE8DC]/40 p-2.5">
            <p className="flex items-center gap-1 text-[9px] font-bold text-[#2F5D50]">
              <Check size={10} />
              Préférences vérifiées avant préparation
            </p>
          </div>
        </AdminCard>
      </div>

      <AdminCard
        title="Registre des incidents & retours d'expérience"
        subtitle="Chaque retour est tracé, avec action corrective et délai de résolution."
        action={
          <button
            type="button"
            onClick={() => setFormOpen((current) => !current)}
            className={adminSecondaryButton}
          >
            <MessageSquarePlus size={12} />
            Nouveau retour
          </button>
        }
      >
        {formOpen && (
          <form
            onSubmit={submitIncident}
            className="mb-4 rounded-[4px] border border-[#2F5D50]/15 bg-[#F9F8F6] p-3"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Famille
                <select
                  value={draft.family}
                  onChange={(event) => setDraft({ ...draft, family: event.target.value })}
                  className={`${adminInputClass} mt-1`}
                >
                  {families.map((family) => (
                    <option key={family.id}>{family.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Numéro de commande
                <input
                  value={draft.order}
                  onChange={(event) => setDraft({ ...draft, order: event.target.value })}
                  placeholder="TAB-…"
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Produit
                <input
                  value={draft.product}
                  onChange={(event) => setDraft({ ...draft, product: event.target.value })}
                  placeholder="Produit concerné"
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Partenaire
                <input
                  value={draft.partner}
                  onChange={(event) => setDraft({ ...draft, partner: event.target.value })}
                  placeholder="Partenaire producteur"
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Motif
                <select
                  value={draft.motive}
                  onChange={(event) => setDraft({ ...draft, motive: event.target.value })}
                  className={`${adminInputClass} mt-1`}
                >
                  <option>Retard</option>
                  <option>Produit abîmé</option>
                  <option>Erreur de préparation</option>
                  <option>Rupture partenaire</option>
                  <option>Suggestion</option>
                </select>
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Action corrective
                <input
                  value={draft.action}
                  onChange={(event) => setDraft({ ...draft, action: event.target.value })}
                  placeholder="Remboursement, avoir, remplacement…"
                  className={`${adminInputClass} mt-1`}
                />
              </label>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className={adminSecondaryButton}
                onClick={() => setFormOpen(false)}
              >
                Annuler
              </button>
              <button type="submit" className={adminPrimaryButton}>
                Enregistrer le retour
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-[10px]">
            <thead>
              <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                <th className="pb-2 font-extrabold">Date</th>
                <th className="pb-2 font-extrabold">Famille / Commande</th>
                <th className="pb-2 font-extrabold">Produit / Partenaire</th>
                <th className="pb-2 font-extrabold">Motif</th>
                <th className="pb-2 font-extrabold">Action</th>
                <th className="pb-2 text-right font-extrabold">Statut</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2 pr-2 text-gray-500">{incident.date}</td>
                  <td className="py-2 pr-2">
                    <span className="block font-bold text-[#2F5D50]">{incident.family}</span>
                    <span className="text-[9px] text-gray-500">#{incident.order}</span>
                  </td>
                  <td className="py-2 pr-2 text-gray-600">
                    <span className="block">{incident.product}</span>
                    <span className="text-[9px] text-gray-400">{incident.partner}</span>
                  </td>
                  <td className="py-2 pr-2 text-gray-600">{incident.motive}</td>
                  <td className="py-2 pr-2">
                    <span className="block text-gray-700">{incident.action}</span>
                    <span className="text-[9px] text-gray-400">{incident.resolution}</span>
                  </td>
                  <td className="py-2 text-right">
                    <AdminBadge tone={incidentTone[incident.status]}>
                      {incident.status === 'resolved'
                        ? 'Résolu'
                        : incident.status === 'credit'
                          ? 'Avoir émis'
                          : 'En cours'}
                    </AdminBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
};
