import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  MapPin,
  Send,
  ShieldCheck,
  Thermometer,
  Truck,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminPrimaryButton,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { DELIVERY_ZONES } from '../data/adminData';
import { useToast } from '../../components/ToastProvider';

const QUALITY_CHECKS = [
  "Vérification de l'intégrité des emballages et de l'étiquetage allergènes",
  'Relevé de température des produits frais / réfrigérés (°C)',
  'Enregistrement du numéro de lot par commande',
  'Procédure de rappel produit prête en 1 clic',
];

const TEMPERATURE_LOGS = [
  { order: 'TAB-108', lot: 'LOT-AVI-2412', temperature: '3,1 °C', status: 'ok' },
  { order: 'TAB-107', lot: 'LOT-AVI-2412', temperature: '2,8 °C', status: 'ok' },
  { order: 'TAB-106', lot: 'LOT-VOL-2412', temperature: '4,2 °C', status: 'ok' },
  { order: 'TAB-105', lot: 'LOT-LEG-2412', temperature: '7,4 °C', status: 'alert' },
];

const TOURS = [
  {
    name: 'Tournée Ottawa Centre',
    day: 'Vendredi 14h–18h',
    driver: 'Julien',
    stops: 8,
    done: 3,
  },
  {
    name: 'Tournée Grand Toronto',
    day: 'Samedi 9h–12h',
    driver: 'Amina',
    stops: 7,
    done: 0,
  },
];

const RECALL_FAMILIES = [
  { family: 'Famille Tremblay-Lavoie', order: 'TAB-108', contact: 'SMS' },
  { family: 'Famille Gagnon', order: 'TAB-105', contact: 'Courriel' },
  { family: 'Famille Martin', order: 'TAB-107', contact: 'SMS' },
];

export const LogisticsModule: React.FC = () => {
  const notify = useToast();
  const [zones, setZones] = useState(DELIVERY_ZONES);
  const [checks, setChecks] = useState<boolean[]>(
    QUALITY_CHECKS.map((_, index) => index < 2)
  );
  const [recallOpen, setRecallOpen] = useState(false);
  const [recallSent, setRecallSent] = useState(false);

  const activeZones = zones.filter((zone) => zone.status === 'active');
  const waitlistZones = zones.filter((zone) => zone.status === 'waitlist');

  const openZone = (id: string) => {
    const zone = zones.find((item) => item.id === id);
    setZones((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: 'active' as const } : item
      )
    );
    notify(
      `Zone ${zone?.postalCode ?? ''} ouverte à la prochaine tournée (démo).`,
      'success'
    );
  };

  const toggleCheck = (index: number) => {
    setChecks((current) =>
      current.map((checked, i) => (i === index ? !checked : checked))
    );
  };

  const launchRecall = () => {
    setRecallOpen(true);
    notify('Lot identifié : familles concernées listées ci-dessous.', 'info');
  };

  const sendRecall = () => {
    setRecallSent(true);
    notify(`Alerte rappel envoyée à ${RECALL_FAMILIES.length} familles (démo).`, 'success');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Zones actives
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{activeZones.length}</p>
          <p className="text-[10px] text-gray-500">Ottawa • Toronto • Mississauga</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Zones en attente
          </p>
          <p className="mt-1 text-xl font-black text-[#C96E4B]">{waitlistZones.length}</p>
          <p className="text-[10px] text-gray-500">Kingston • Etobicoke • Brampton • Waterloo</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Tournées du cycle
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{TOURS.length}</p>
          <p className="text-[10px] text-gray-500">15 arrêts planifiés</p>
        </AdminCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AdminCard
          title="Codes postaux desservis"
          subtitle="Panier minimum et frais de livraison associés."
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-[10px]">
              <thead>
                <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                  <th className="pb-2 font-extrabold">Zone</th>
                  <th className="pb-2 font-extrabold">Panier min.</th>
                  <th className="pb-2 font-extrabold">Frais</th>
                  <th className="pb-2 text-center font-extrabold">Familles</th>
                </tr>
              </thead>
              <tbody>
                {activeZones.map((zone) => (
                  <tr key={zone.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 pr-2">
                      <span className="flex items-center gap-1.5 font-bold text-[#2F5D50]">
                        <MapPin size={11} />
                        {zone.postalCode}
                      </span>
                      <span className="text-[9px] text-gray-500">{zone.area}</span>
                    </td>
                    <td className="py-2 text-gray-600">{formatCAD(zone.minimum)}</td>
                    <td className="py-2 text-gray-600">{formatCAD(zone.fee)}</td>
                    <td className="py-2 text-center font-black text-[#2F5D50]">
                      {zone.families}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <AdminCard
          title="Liste d'attente hors zone"
          subtitle="Les demandes qui orientent l'ouverture des prochaines villes."
          action={<AdminBadge tone="warning">Phase 2</AdminBadge>}
        >
          <div className="space-y-2">
            {waitlistZones.map((zone) => (
              <div
                key={zone.id}
                className="flex items-center justify-between gap-2 rounded-[4px] border border-gray-200 bg-[#F9F8F6] p-2.5"
              >
                <div>
                  <p className="text-[10px] font-bold text-[#2F5D50]">
                    {zone.postalCode} • {zone.area}
                  </p>
                  <p className="text-[9px] text-gray-500">
                    {zone.families + 4} demandes • panier min. {formatCAD(zone.minimum)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openZone(zone.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#2F5D50] px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3]"
                >
                  Ouvrir
                  <ArrowRight size={10} />
                </button>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      <AdminCard
        title="Tournées de livraison"
        subtitle="Préparation des paniers, ordre des arrêts et contrôle avant départ."
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {TOURS.map((tour) => {
            const progress = Math.round((tour.done / tour.stops) * 100);
            return (
              <div key={tour.name} className="rounded-[4px] border border-[#2F5D50]/15 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#2F5D50]">
                      <Truck size={13} />
                      {tour.name}
                    </p>
                    <p className="mt-0.5 text-[9px] text-gray-500">
                      {tour.day} • {tour.stops} arrêts • {tour.driver}
                    </p>
                  </div>
                  <AdminBadge tone={progress > 0 ? 'warning' : 'neutral'}>
                    {progress} %
                  </AdminBadge>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#F3E8D3]">
                  <div
                    className="h-full rounded-full bg-[#2F5D50]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[9px] text-gray-500">
                  <span>{tour.done} livraisons effectuées</span>
                  <span>{tour.stops - tour.done} restantes</span>
                </div>
              </div>
            );
          })}
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AdminCard
          title="Contrôle qualité & chaîne du froid"
          subtitle="Registre de sécurité alimentaire et traçabilité."
          action={
            <AdminBadge tone={checks.every(Boolean) ? 'success' : 'warning'}>
              {checks.filter(Boolean).length}/{checks.length}
            </AdminBadge>
          }
        >
          <ul className="space-y-2">
            {QUALITY_CHECKS.map((check, index) => (
              <li key={check}>
                <button
                  type="button"
                  onClick={() => toggleCheck(index)}
                  className={`flex w-full items-start gap-2 rounded-[4px] border p-2.5 text-left ${
                    checks[index]
                      ? 'border-[#7A9E7E]/40 bg-[#DCE8DC]/40'
                      : 'border-gray-200 bg-[#F9F8F6]'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      checks[index]
                        ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
                        : 'border-gray-300 bg-white text-transparent'
                    }`}
                  >
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span className="text-[10px] font-semibold leading-relaxed text-[#222222]">
                    {check}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </AdminCard>

        <AdminCard
          title="Relevés de température"
          subtitle="Contrôle avant départ — alerte au-delà de 4 °C pour le frais."
          action={<AdminBadge tone="danger">1 alerte</AdminBadge>}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[380px] border-collapse text-left text-[10px]">
              <thead>
                <tr className="border-b border-[#2F5D50]/15 text-[8px] uppercase tracking-wider text-[#7A9E7E]">
                  <th className="pb-2 font-extrabold">Commande</th>
                  <th className="pb-2 font-extrabold">Lot</th>
                  <th className="pb-2 font-extrabold">Temp.</th>
                  <th className="pb-2 text-right font-extrabold">Statut</th>
                </tr>
              </thead>
              <tbody>
                {TEMPERATURE_LOGS.map((log) => (
                  <tr key={log.order} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 font-bold text-[#2F5D50]">#{log.order}</td>
                    <td className="py-2 text-gray-600">{log.lot}</td>
                    <td className="py-2 font-semibold text-[#222222]">
                      <span className="inline-flex items-center gap-1">
                        <Thermometer size={10} />
                        {log.temperature}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <AdminBadge tone={log.status === 'ok' ? 'success' : 'danger'}>
                        {log.status === 'ok' ? 'Conforme' : 'À vérifier'}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 border-t border-[#2F5D50]/10 pt-3">
            {!recallOpen ? (
              <button type="button" onClick={launchRecall} className={adminPrimaryButton}>
                <AlertTriangle size={13} />
                Lancer une procédure de rappel
              </button>
            ) : (
              <div className="rounded-[4px] border border-[#C96E4B]/40 bg-[#F5D0C1]/40 p-3">
                <p className="text-[10px] font-bold text-[#8A3C22]">
                  Lot LOT-LEG-2412 • 3 familles concernées
                </p>
                <ul className="mt-2 space-y-1">
                  {RECALL_FAMILIES.map((family) => (
                    <li key={family.order} className="flex items-center justify-between text-[9px] text-gray-700">
                      <span>
                        {family.family} • #{family.order}
                      </span>
                      <span className="font-bold text-[#2F5D50]">{family.contact}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={sendRecall}
                    disabled={recallSent}
                    className={adminPrimaryButton}
                  >
                    <Send size={12} />
                    {recallSent ? 'Alerte envoyée' : "Envoyer l'alerte"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecallOpen(false);
                      setRecallSent(false);
                    }}
                    className={adminSecondaryButton}
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}
          </div>
        </AdminCard>
      </div>

      <p className="flex items-start gap-1.5 text-[9px] leading-relaxed text-gray-500">
        <ShieldCheck size={12} className="mt-0.5 shrink-0 text-[#7A9E7E]" />
        Chaque relevé et numéro de lot est conservé pour identifier instantanément les
        familles concernées en cas de rappel produit.
      </p>
    </div>
  );
};
