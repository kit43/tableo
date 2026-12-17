import React, { useState } from 'react';
import { Check, Clock, TrendingUp } from 'lucide-react';
import { AdminBadge, AdminCard, AdminMetricCard, adminSecondaryButton } from '../components/AdminUI';
import { COST_BREAKDOWN, CYCLE_RITUALS, KPI_METRICS } from '../data/adminData';
import { useToast } from '../../components/ToastProvider';

const CYCLE_OPTIONS = [
  'Semaine en cours (Clôture : mercredi 20h • Livraison : vendredi/samedi)',
  'Semaine prochaine (Ouverture lundi 9h)',
  'Semaine précédente (Archivée)',
];

const CYCLE_STEPS = [
  { title: 'Ouverture du cycle', detail: 'Lundi 9h — disponibilités partenaires', done: true },
  { title: 'Clôture & bons partenaires', detail: 'Mercredi 20h — achats regroupés', done: false },
  { title: 'Réception & contrôle', detail: 'Jeudi — chaîne du froid et lots', done: false },
  { title: 'Tournée familles', detail: 'Vendredi / samedi — livraison planifiée', done: false },
];

export const DashboardModule: React.FC = () => {
  const notify = useToast();
  const [cycle, setCycle] = useState(CYCLE_OPTIONS[0]);
  const [rituals, setRituals] = useState<boolean[]>(
    CYCLE_RITUALS.map((_, index) => index < 2)
  );

  const completedRituals = rituals.filter(Boolean).length;
  const progress = Math.round((completedRituals / rituals.length) * 100);

  const toggleRitual = (index: number) => {
    setRituals((current) => {
      const next = current.map((done, i) => (i === index ? !done : done));
      if (next.every(Boolean)) {
        notify('Tous les rituels du cycle sont validés.', 'success');
      }
      return next;
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-[4px] border border-[#2F5D50]/10 bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
              Cycle opérationnel
            </p>
            <p className="mt-1 text-xs font-semibold text-[#222222]">
              Clôture mercredi 20h • Livraison vendredi / samedi
            </p>
          </div>
          <label className="flex flex-col gap-1 text-[9px] font-bold uppercase tracking-wider text-[#2F5D50]">
            Semaine affichée
            <select
              value={cycle}
              onChange={(event) => setCycle(event.target.value)}
              className="min-w-0 rounded-[4px] border border-[#2F5D50]/20 bg-white px-3 py-2 text-[11px] font-medium normal-case tracking-normal text-[#222222] focus:border-[#2F5D50] focus:outline-hidden sm:min-w-[360px]"
            >
              {CYCLE_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_METRICS.map((metric) => (
          <AdminMetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <AdminCard
          title="Rituels de contrôle du cycle"
          subtitle="La routine qui protège la fraîcheur, les marges et la confiance des familles."
          className="xl:col-span-2"
          action={
            <AdminBadge tone={progress === 100 ? 'success' : 'warning'}>
              {completedRituals}/{rituals.length} validés
            </AdminBadge>
          }
        >
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[#F3E8D3]">
            <div
              className="h-full rounded-full bg-[#2F5D50] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <ul className="space-y-2">
            {CYCLE_RITUALS.map((ritual, index) => (
              <li key={ritual}>
                <button
                  type="button"
                  onClick={() => toggleRitual(index)}
                  className={`flex w-full items-start gap-3 rounded-[4px] border p-3 text-left transition-colors ${
                    rituals[index]
                      ? 'border-[#7A9E7E]/40 bg-[#DCE8DC]/50'
                      : 'border-gray-200 bg-[#F9F8F6] hover:border-[#D9A441]/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      rituals[index]
                        ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
                        : 'border-gray-300 bg-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span
                    className={`text-[11px] font-semibold leading-relaxed ${
                      rituals[index] ? 'text-[#2F5D50]' : 'text-[#222222]'
                    }`}
                  >
                    {ritual}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </AdminCard>

        <AdminCard
          title="Marge contributive réelle"
          subtitle="Ce qui reste après tous les coûts variables du cycle."
        >
          <div className="rounded-[4px] bg-[#F3E8D3] p-4 text-center">
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
              Marge du cycle
            </p>
            <p className="mt-1 text-3xl font-black text-[#C96E4B]">27,2 %</p>
            <p className="text-xs font-bold text-[#2F5D50]">385,20 $ CAD</p>
          </div>
          <div className="mt-4 space-y-3">
            {COST_BREAKDOWN.map((line) => (
              <div key={line.label}>
                <div className="flex items-baseline justify-between gap-2 text-[10px]">
                  <span className="font-semibold text-gray-600">{line.label}</span>
                  <span className="font-black text-[#2F5D50]">{line.percent.toFixed(1)} %</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (line.percent / 62) * 100)}%`,
                      backgroundColor: line.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-start gap-1.5 text-[9px] leading-relaxed text-gray-500">
            <TrendingUp size={12} className="mt-0.5 shrink-0 text-[#7A9E7E]" />
            Seuil d'alerte interne : sous 20 % de marge contributive.
          </p>
        </AdminCard>
      </div>

      <AdminCard
        title="Rythme de la tournée"
        subtitle="Le cycle est volontairement court : la fraîcheur et la coordination priment."
        action={<AdminBadge tone="info">{cycle.startsWith('Semaine en cours') ? 'EN COURS' : 'PLANIFIÉ'}</AdminBadge>}
      >
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-4">
          {CYCLE_STEPS.map((step, index) => (
            <li
              key={step.title}
              className={`rounded-[4px] border p-3 ${
                step.done ? 'border-[#7A9E7E]/40 bg-[#DCE8DC]/40' : 'border-gray-200 bg-[#F9F8F6]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black ${
                    step.done ? 'bg-[#2F5D50] text-white' : 'bg-white text-[#2F5D50] ring-1 ring-[#2F5D50]/20'
                  }`}
                >
                  {step.done ? <Check size={12} /> : index + 1}
                </span>
                <span className="text-[8px] font-extrabold uppercase tracking-wider text-[#7A9E7E]">
                  Étape {index + 1}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-bold text-[#2F5D50]">{step.title}</p>
              <p className="mt-0.5 flex items-start gap-1 text-[9px] leading-relaxed text-gray-500">
                <Clock size={10} className="mt-0.5 shrink-0" />
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-col items-start justify-between gap-2 border-t border-[#2F5D50]/10 pt-3 text-[10px] text-gray-500 sm:flex-row sm:items-center">
          <span>{cycle}</span>
          <button type="button" className={adminSecondaryButton} onClick={() => notify('Rapport hebdomadaire prêt (démo).', 'success')}>
            Exporter le rapport du cycle
          </button>
        </div>
      </AdminCard>
    </div>
  );
};
