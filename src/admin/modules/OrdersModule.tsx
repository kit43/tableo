import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { ORDERS } from '../data/adminData';
import { AdminOrder, OrderStep } from '../types';
import { useToast } from '../../components/ToastProvider';
import { loadAdminOrders, updateAdminOrderStep } from '../../lib/admin-api';

const COLUMNS: {
  step: OrderStep;
  title: string;
  description: string;
  dot: string;
}[] = [
  {
    step: 1,
    title: '1. REÇUES (À VÉRIFIER)',
    description: 'Paniers soumis, en attente de validation partenaire.',
    dot: '#D9A441',
  },
  {
    step: 2,
    title: '2. VÉRIFICATION & SUBSTITUTIONS',
    description: 'Proposer un remplacement, un remboursement ou un avoir.',
    dot: '#C96E4B',
  },
  {
    step: 3,
    title: '3. COMMANDES CONFIRMÉES',
    description: 'Disponibilité verrouillée, prix final confirmé.',
    dot: '#7A9E7E',
  },
  {
    step: 4,
    title: '4. EN LIVRAISON / LIVRÉES',
    description: 'Commandes contrôlées et remises aux familles.',
    dot: '#2F5D50',
  },
];

const stepActionLabel: Record<OrderStep, string> = {
  1: 'Valider la disponibilité',
  2: 'Confirmer la commande',
  3: 'Envoyer en livraison',
  4: 'Commande livrée',
};

export const OrdersModule: React.FC = () => {
  const notify = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>(ORDERS);
  const [search, setSearch] = useState('');

  const refreshOrders = async () => {
    try {
      const items = await loadAdminOrders();
      setOrders(
        items.map((item) => ({
          dbId: item.id,
          id: item.number,
          family: item.familyName,
          postalCode: item.postalCode,
          items: item.itemCount,
          total: item.total,
          slot: item.deliverySlot,
          step: item.step as OrderStep,
          preference: item.substitutionPolicy,
          substitution: item.substitution,
        }))
      );
    } catch {
      notify('Impossible de charger les commandes depuis Neon.', 'error');
    }
  };

  useEffect(() => {
    void refreshOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      order.family.toLowerCase().includes(query) ||
      order.id.toLowerCase().includes(query) ||
      order.postalCode.toLowerCase().includes(query)
    );
  });

  const advanceOrder = async (order: AdminOrder) => {
    if (order.step >= 4) return;
    const nextStep = (order.step + 1) as OrderStep;
    try {
      if (order.dbId) {
        await updateAdminOrderStep(order.dbId, nextStep);
      }
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? { ...item, step: nextStep } : item
        )
      );
      notify(`${order.id} • ${stepActionLabel[order.step]} effectué.`, 'success');
      await refreshOrders();
    } catch {
      notify('Mise à jour de la commande impossible.', 'error');
    }
  };

  const proposeSubstitution = (order: AdminOrder) => {
    if (!order.substitution) {
      notify(`Aucune substitution à proposer pour ${order.id}.`, 'info');
      return;
    }
    notify(
      `Proposition envoyée à ${order.family} par ${order.preference.toLowerCase()} : ${order.substitution.alternative}.`,
      'success'
    );
  };

  const issueCredit = (order: AdminOrder) => {
    notify(`Avoir Famille ou remboursement partiel émis pour ${order.id} (démo).`, 'info');
  };

  const printSheet = (order: AdminOrder) => {
    notify(`Bordereau de préparation de ${order.id} généré (démo).`, 'info');
  };

  const totalVolume = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Commandes affichées
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{orders.length}</p>
          <p className="text-[10px] text-gray-500">10 paniers suivis dans la démo</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Substitution en cours
          </p>
          <p className="mt-1 text-xl font-black text-[#C96E4B]">
            {orders.filter((order) => order.step === 2 && order.substitution).length}
          </p>
          <p className="text-[10px] text-gray-500">Validation famille avant jeudi midi</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Volume du kanban
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{formatCAD(totalVolume)}</p>
          <p className="text-[10px] text-gray-500">Valeur des paniers affichés</p>
        </AdminCard>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-[4px] border border-[#2F5D50]/10 bg-white p-3 shadow-2xs sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A9E7E]"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une famille, commande ou code postal..."
            aria-label="Rechercher une commande"
            className={`${adminInputClass} pl-8`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminBadge tone="warning">1 substitution</AdminBadge>
          <AdminBadge tone="success">3 confirmées</AdminBadge>
          <AdminBadge tone="info">2 en tournée</AdminBadge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnOrders = filteredOrders.filter(
            (order) => order.step === column.step
          );
          return (
            <section
              key={column.step}
              className="flex min-w-0 flex-col rounded-[4px] border border-[#2F5D50]/10 bg-[#F9F8F6] p-3"
            >
              <div className="mb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: column.dot }}
                      aria-hidden="true"
                    />
                    <h2 className="text-[10px] font-extrabold uppercase leading-snug tracking-wide text-[#2F5D50]">
                      {column.title}
                    </h2>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-black text-[#2F5D50] ring-1 ring-[#2F5D50]/10">
                    {columnOrders.length}
                  </span>
                </div>
                <p className="mt-1 text-[9px] leading-relaxed text-gray-500">
                  {column.description}
                </p>
              </div>

              <div className="flex-1 space-y-2.5">
                {columnOrders.length === 0 && (
                  <p className="rounded-[4px] border border-dashed border-[#2F5D50]/20 p-4 text-center text-[10px] text-gray-400">
                    Aucune commande à cette étape.
                  </p>
                )}

                {columnOrders.map((order) => (
                  <article
                    key={order.id}
                    className="animate-card-in rounded-[4px] border border-[#2F5D50]/10 bg-white p-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-black tracking-wide text-[#2F5D50]">
                        #{order.id}
                      </span>
                      <AdminBadge tone={order.step === 2 ? 'danger' : 'neutral'}>
                        {order.slot}
                      </AdminBadge>
                    </div>
                    <p className="mt-1.5 text-[11px] font-bold leading-snug text-[#222222]">
                      {order.family}
                    </p>
                    <p className="text-[9px] text-gray-500">
                      {order.postalCode} • {order.items} articles • {formatCAD(order.total)}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <AdminBadge tone="info">{order.preference}</AdminBadge>
                    </div>

                    {order.substitution && (
                      <div className="mt-2 rounded-[3px] border border-[#D9A441]/40 bg-[#F9E3A0]/40 p-2">
                        <p className="text-[9px] font-bold text-[#71320F]">
                          Substitution à valider
                        </p>
                        <p className="mt-0.5 text-[9px] leading-snug text-gray-700">
                          {order.substitution.product} → <strong>{order.substitution.alternative}</strong>
                        </p>
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2">
                      {order.step < 4 ? (
                        <button
                          type="button"
                          onClick={() => advanceOrder(order)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#2F5D50] px-2 py-1.5 text-[8px] font-bold uppercase tracking-wide text-white hover:bg-[#2F5D50]/90"
                        >
                          {stepActionLabel[order.step]}
                          <ChevronRight size={10} />
                        </button>
                      ) : (
                        <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#DCE8DC] px-2 py-1.5 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50]">
                          <Check size={10} />
                          Livrée
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => proposeSubstitution(order)}
                        className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                        title="Proposer une substitution (SMS / courriel)"
                        aria-label={`Proposer une substitution pour ${order.id}`}
                      >
                        <RefreshCw size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => issueCredit(order)}
                        className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                        title="Remboursement partiel ou avoir Famille"
                        aria-label={`Émettre un avoir pour ${order.id}`}
                      >
                        <RotateCcw size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => printSheet(order)}
                        className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                        title="Imprimer le bordereau de préparation"
                        aria-label={`Imprimer le bordereau de ${order.id}`}
                      >
                        <Printer size={11} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[9px] leading-relaxed text-gray-500">
          Astuce : chaque action est simulée dans cette démo. Les substitutions
          respectent la préférence de contact de la famille.
        </p>
        <button
          type="button"
          className={adminSecondaryButton}
          onClick={() => {
            void refreshOrders();
            setSearch('');
            notify('Kanban rechargé depuis Neon.', 'info');
          }}
        >
          Réinitialiser le kanban
        </button>
      </div>
    </div>
  );
};
