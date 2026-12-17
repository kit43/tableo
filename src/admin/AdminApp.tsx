import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  AdminHeader,
  AdminSidebar,
  AdminSidebarContent,
} from './components/AdminUI';
import { AdminModuleId } from './types';
import { DashboardModule } from './modules/DashboardModule';
import { OrdersModule } from './modules/OrdersModule';
import { ProcurementModule } from './modules/ProcurementModule';
import { CatalogModule } from './modules/CatalogModule';
import { LogisticsModule } from './modules/LogisticsModule';
import { FamiliesModule } from './modules/FamiliesModule';
import { ContentModule } from './modules/ContentModule';
import { DataManagementModule } from './modules/DataManagementModule';
import { AdminAuthGate } from './AdminAuthGate';
import { signOutAuth } from '../lib/auth-client';

interface AdminAppProps {
  onExit: () => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ onExit }) => {
  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'TABLÉO Admin – Poste de pilotage';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const navigate = (module: AdminModuleId) => {
    setActiveModule(module);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    void signOutAuth();
    window.location.reload();
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'orders':
        return <OrdersModule />;
      case 'procurement':
        return <ProcurementModule />;
      case 'catalog':
        return <CatalogModule />;
      case 'logistics':
        return <LogisticsModule />;
      case 'families':
        return <FamiliesModule />;
      case 'content':
        return <ContentModule />;
      case 'data':
        return <DataManagementModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <AdminAuthGate onExit={onExit}>
    <div className="admin-shell min-h-screen bg-[#F9F8F6] font-sans-custom text-[#222222] selection:bg-[#F9E3A0] selection:text-[#2F5D50] lg:flex">
      <AdminSidebar
        activeModule={activeModule}
        onNavigate={navigate}
        onExit={onExit}
        onLogout={handleLogout}
      />

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fermer le menu admin"
          />
          <div className="relative h-full w-[286px] max-w-[86vw] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-[-44px] top-3 z-10 rounded-full bg-white p-2 text-[#2F5D50] shadow-md"
              aria-label="Fermer le menu admin"
            >
              <X size={18} />
            </button>
            <AdminSidebarContent
              activeModule={activeModule}
              onNavigate={navigate}
              onExit={onExit}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <AdminHeader
          activeModule={activeModule}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onExit={onExit}
        />
        <main className="mx-auto max-w-[1500px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <div key={activeModule} className="animate-page-in">
            {renderModule()}
          </div>
        </main>
        <footer className="mx-auto flex max-w-[1500px] flex-col gap-1 border-t border-[#2F5D50]/10 px-4 py-4 text-[8px] uppercase tracking-wider text-gray-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>TABLÉO Admin • Démo opérationnelle • Données fictives</span>
          <span>Fr-CA • CAD $ • Ontario</span>
        </footer>
      </div>
    </div>
    </AdminAuthGate>
  );
};
