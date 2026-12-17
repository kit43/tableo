import React from 'react';
import {
  ArrowLeft,
  Database,
  LogOut,
  Menu,
  MapPin,
  Package,
  PieChart,
  ShoppingBag,
  Truck,
  Users,
  Utensils,
} from 'lucide-react';
import { ADMIN_NAV } from '../data/adminData';
import { AdminModuleId } from '../types';

export const MODULE_TITLES: Record<AdminModuleId, string> = {
  dashboard: 'POSTE DE PILOTAGE HEBDOMADAIRE',
  orders: 'COMMANDES & SUBSTITUTIONS',
  procurement: 'ACHATS PARTENAIRES PRODUCTEURS',
  catalog: 'CATALOGUE, COÛTS & STOCK HYBRIDE',
  logistics: 'TOURNÉES, ZONES & QUALITÉ',
  families: "FAMILLES & RETOURS D'EXPÉRIENCE",
  content: 'CONTENUS & COMMUNICATION',
  data: 'GESTION AUTONOME & CENTRE EXCEL / CSV',
};

const NAV_ICONS: Record<AdminModuleId, React.ComponentType<{ size?: number; className?: string }>> = {
  dashboard: PieChart,
  orders: ShoppingBag,
  procurement: Truck,
  catalog: Package,
  logistics: MapPin,
  families: Users,
  content: Utensils,
  data: Database,
};

export const adminInputClass =
  'w-full rounded-[4px] border border-[#2F5D50]/20 bg-white px-3 py-2 text-xs font-medium text-[#222222] focus:border-[#2F5D50] focus:outline-hidden';

export const adminPrimaryButton =
  'inline-flex items-center justify-center gap-1.5 rounded-[25px] bg-[#C96E4B] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#C96E4B]/90 disabled:cursor-not-allowed disabled:opacity-50';

export const adminSecondaryButton =
  'inline-flex items-center justify-center gap-1.5 rounded-[25px] border border-[#2F5D50] bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#2F5D50] transition-colors hover:bg-[#F3E8D3] disabled:cursor-not-allowed disabled:opacity-50';

export const formatCAD = (value: number) => `${value.toFixed(2)} $ CAD`;

export const AdminSidebarContent: React.FC<{
  activeModule: AdminModuleId;
  onNavigate: (module: AdminModuleId) => void;
  onExit: () => void;
  onLogout: () => void;
}> = ({ activeModule, onNavigate, onExit, onLogout }) => (
  <div className="flex h-full flex-col bg-[#2F5D50]">
    <div className="border-b border-white/10 px-5 py-5">
      <div className="flex items-center justify-center rounded-[4px] bg-[#F9F8F6] px-4 py-3 shadow-sm">
        <img
          src="logo_tableo.png"
          alt="TABLÉO"
          className="h-9 w-auto"
        />
      </div>
      <p className="mt-3 text-center text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#F9E3A0]">
        Admin • Poste de pilotage
      </p>
      <span className="mt-2 inline-flex w-full justify-center rounded-full bg-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/80">
        Démo • Phase 1 sans stock
      </span>
    </div>

    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Modules administrateur">
      {ADMIN_NAV.map((item) => {
        const Icon = NAV_ICONS[item.id];
        const isActive = activeModule === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex w-full items-start gap-2.5 rounded-[4px] border-l-2 px-3 py-2.5 text-left transition-colors ${
              isActive
                ? 'border-[#F9E3A0] bg-white/12 text-white'
                : 'border-transparent text-white/70 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Icon size={16} className="mt-0.5 shrink-0" />
            <span className="text-[10px] font-bold uppercase leading-snug tracking-wide">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>

    <div className="space-y-3 border-t border-white/10 p-4">
      <div className="rounded-[4px] bg-white/10 p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-widest text-[#F9E3A0]">
          Cycle en cours
        </p>
        <p className="mt-1 text-[11px] font-bold text-white">Clôture mercredi 20h</p>
        <p className="text-[9px] text-white/70">Livraison vendredi / samedi</p>
      </div>
      <button
        type="button"
        onClick={onExit}
        className="flex w-full items-center justify-center gap-1.5 rounded-[25px] border border-white/25 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
      >
        <ArrowLeft size={12} />
        Voir le site famille
      </button>
      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center justify-center gap-1.5 rounded-[25px] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-white/70 transition-colors hover:bg-white/10 hover:text-white"
      >
        <LogOut size={12} />
        Se déconnecter
      </button>
    </div>
  </div>
);

export const AdminSidebar: React.FC<{
  activeModule: AdminModuleId;
  onNavigate: (module: AdminModuleId) => void;
  onExit: () => void;
  onLogout: () => void;
}> = (props) => (
  <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 lg:block">
    <AdminSidebarContent {...props} />
  </aside>
);

export const AdminHeader: React.FC<{
  activeModule: AdminModuleId;
  onOpenMenu: () => void;
  onExit: () => void;
}> = ({ activeModule, onOpenMenu, onExit }) => (
  <header className="sticky top-0 z-30 border-b border-[#2F5D50]/10 bg-[#F9F8F6]/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-[4px] border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] lg:hidden"
          aria-label="Ouvrir le menu admin"
        >
          <Menu size={18} />
        </button>
        <img
          src="ico_tableo.png"
          alt=""
          className="hidden h-7 w-7 shrink-0 object-contain sm:block"
        />
        <div className="min-w-0">
          <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-[#7A9E7E]">
            TABLÉO Admin / Poste de pilotage
          </p>
          <h1 className="truncate font-serif-custom text-lg font-black uppercase leading-tight text-[#2F5D50] sm:text-xl">
            {MODULE_TITLES[activeModule]}
          </h1>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden rounded-full border border-[#D9A441]/50 bg-[#F9E3A0]/50 px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-wider text-[#71320F] sm:inline-flex">
          Données de démo
        </span>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2F5D50]/25 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#2F5D50] transition-colors hover:bg-[#F3E8D3]"
        >
          <ArrowLeft size={12} />
          <span className="hidden sm:inline">Site famille</span>
        </button>
      </div>
    </div>
  </header>
);

export const AdminCard: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <section
    className={`rounded-[4px] border border-[#2F5D50]/10 bg-white p-4 shadow-2xs sm:p-5 ${className}`}
  >
    {(title || action) && (
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="font-serif-custom text-sm font-black uppercase leading-snug tracking-wide text-[#2F5D50]">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-1 text-[10px] leading-relaxed text-gray-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';

const BADGE_STYLES: Record<BadgeTone, string> = {
  success: 'border-[#7A9E7E]/40 bg-[#DCE8DC] text-[#2F5D50]',
  warning: 'border-[#D9A441]/50 bg-[#F9E3A0]/60 text-[#71320F]',
  danger: 'border-[#C96E4B]/40 bg-[#F5D0C1] text-[#8A3C22]',
  info: 'border-[#2F5D50]/20 bg-[#F3E8D3] text-[#2F5D50]',
  neutral: 'border-gray-200 bg-gray-50 text-gray-600',
  brand: 'border-[#2F5D50] bg-[#2F5D50] text-white',
};

export const AdminBadge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}> = ({ children, tone = 'neutral', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider ${BADGE_STYLES[tone]} ${className}`}
  >
    {children}
  </span>
);

export const AdminMetricCard: React.FC<{
  label: string;
  value: string;
  subtext: string;
  highlight?: boolean;
}> = ({ label, value, subtext, highlight }) => (
  <div
    className={`rounded-[4px] border bg-white p-4 shadow-2xs ${
      highlight ? 'border-[#C96E4B] ring-1 ring-[#C96E4B]/15' : 'border-[#2F5D50]/10'
    }`}
  >
    <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
      {label}
    </p>
    <p
      className={`mt-1.5 text-xl font-black leading-tight ${
        highlight ? 'text-[#C96E4B]' : 'text-[#2F5D50]'
      }`}
    >
      {value}
    </p>
    <p className="mt-1 text-[10px] leading-relaxed text-gray-500">{subtext}</p>
  </div>
);
