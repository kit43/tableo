import React, { useState } from 'react';
import {
  Check,
  FileText,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminPrimaryButton,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { PARTNERS } from '../data/adminData';
import { useToast } from '../../components/ToastProvider';

const EVALUATION_FIELDS = [
  'Coordonnées et personne-ressource confirmées',
  'Certificats de sécurité alimentaire et assurances vérifiés',
  'Conditions de paiement et délais de préparation validés',
  "Taux d'incidents et de ruptures suivi au dossier",
];

export const ProcurementModule: React.FC = () => {
  const notify = useToast();
  const [partners, setPartners] = useState(PARTNERS);
  const [generated, setGenerated] = useState(false);

  const totalCost = partners.reduce(
    (sum, partner) =>
      sum +
      partner.items.reduce(
        (partnerSum, item) => partnerSum + item.quantity * item.unitCost,
        0
      ),
    0
  );

  const totalUnits = partners.reduce(
    (sum, partner) =>
      sum + partner.items.reduce((partnerSum, item) => partnerSum + item.quantity, 0),
    0
  );

  const generateOrders = () => {
    setGenerated(true);
    notify('Bons de commande partenaires générés pour le cycle (démo).', 'success');
  };

  const sendOrder = (name: string) => {
    notify(`Bon de commande envoyé à ${name} (démo).`, 'success');
  };

  const toggleReceived = (id: string) => {
    setPartners((current) =>
      current.map((partner) =>
        partner.id === id ? { ...partner, received: !partner.received } : partner
      )
    );
    const partner = partners.find((item) => item.id === id);
    notify(
      partner?.received
        ? `Réception annulée pour ${partner.name}.`
        : `Réception validée pour ${partner?.name ?? 'le partenaire'}.`,
      'info'
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-[4px] border border-[#C96E4B]/30 bg-[#F5D0C1]/40 p-4 shadow-2xs sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-widest text-[#71320F]">
              <Truck size={11} />
              Regroupement automatique
            </span>
            <h2 className="mt-2 font-serif-custom text-lg font-black uppercase leading-tight text-[#2F5D50]">
              GÉNÉRER LES BONS DE COMMANDE PARTENAIRES DE LA SEMAINE
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-[#222222]/80">
              Additionne automatiquement les produits commandés par les familles et
              prépare la liste d'achat exacte par producteur.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AdminBadge tone="info">18 paniers consolidés</AdminBadge>
              <AdminBadge tone="info">{partners.length} producteurs</AdminBadge>
              <AdminBadge tone="warning">{totalUnits} unités à acheter</AdminBadge>
              <AdminBadge tone="brand">{formatCAD(totalCost)} de coût d'achat</AdminBadge>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <button type="button" onClick={generateOrders} className={adminPrimaryButton}>
              <FileText size={13} />
              GÉNÉRER LES BONS DE COMMANDE
            </button>
            {generated && (
              <span className="text-[9px] font-bold text-[#2F5D50]">
                Bons générés pour la clôture de mercredi 20h.
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {partners.map((partner) => {
          const partnerTotal = partner.items.reduce(
            (sum, item) => sum + item.quantity * item.unitCost,
            0
          );
          return (
            <AdminCard
              key={partner.id}
              title={partner.name}
              subtitle={`Retrait / livraison prévu : ${partner.pickup}`}
              action={
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <AdminBadge tone={partner.reliability >= 95 ? 'success' : 'warning'}>
                    Fiabilité {partner.reliability} %
                  </AdminBadge>
                  <AdminBadge tone={partner.received ? 'success' : 'neutral'}>
                    {partner.received ? 'Réception validée' : 'En attente'}
                  </AdminBadge>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left text-[10px]">
                  <thead>
                    <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                      <th className="pb-2 font-extrabold">Produit</th>
                      <th className="pb-2 text-center font-extrabold">Qté totale</th>
                      <th className="pb-2 text-right font-extrabold">Coût unitaire</th>
                      <th className="pb-2 text-right font-extrabold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {partner.items.map((item) => (
                      <tr key={item.product} className="border-b border-gray-100 last:border-0">
                        <td className="py-2 pr-3 font-semibold text-[#222222]">{item.product}</td>
                        <td className="py-2 text-center font-black text-[#2F5D50]">
                          {item.quantity}
                        </td>
                        <td className="py-2 text-right text-gray-600">
                          {formatCAD(item.unitCost)}
                        </td>
                        <td className="py-2 text-right font-black text-[#2F5D50]">
                          {formatCAD(item.quantity * item.unitCost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#2F5D50]/15">
                      <td colSpan={3} className="pt-2 text-right text-[9px] uppercase tracking-wider text-gray-500">
                        Total partenaire
                      </td>
                      <td className="pt-2 text-right text-xs font-black text-[#C96E4B]">
                        {formatCAD(partnerTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="mt-3 flex flex-col gap-2 border-t border-[#2F5D50]/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-[9px] text-gray-500">
                  <ShieldCheck size={12} className="text-[#7A9E7E]" />
                  Contrôle qualité et traçabilité à la réception
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => sendOrder(partner.name)}
                    className={adminSecondaryButton}
                  >
                    <Send size={12} />
                    Envoyer le bon
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleReceived(partner.id)}
                    className={partner.received ? adminSecondaryButton : adminPrimaryButton}
                  >
                    <Check size={12} />
                    {partner.received ? 'Réception validée' : 'Valider la réception'}
                  </button>
                </div>
              </div>
            </AdminCard>
          );
        })}
      </div>

      <AdminCard
        title="Fiche d'évaluation partenaire"
        subtitle="Les critères vérifiés avant d'ajouter un producteur à la tournée."
      >
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {EVALUATION_FIELDS.map((field) => (
            <div
              key={field}
              className="flex items-start gap-2 rounded-[4px] border border-[#7A9E7E]/30 bg-[#DCE8DC]/40 p-3"
            >
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2F5D50] text-white">
                <Check size={10} strokeWidth={3} />
              </span>
              <span className="text-[10px] font-semibold leading-relaxed text-[#2F5D50]">
                {field}
              </span>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
};
