import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  Languages,
  Menu,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { PageId } from '../types';
import { Lang } from '../app/routes';
import { AnnouncementBar } from './AnnouncementBar';

interface HeaderProps {
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
  cartCount: number;
  cartTotal: number;
  openCart: () => void;
  openAccount: () => void;
  isFamilyConnected?: boolean;
  lang: Lang;
  onLanguageChange: (lang: Lang) => void;
  languagePaths: Record<Lang, string>;
}

const LANGUAGE_NAMES: Record<Lang, string> = {
  fr: 'Français',
  en: 'English',
};

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  setCurrentPage,
  cartCount,
  cartTotal,
  openCart,
  openAccount,
  isFamilyConnected = false,
  lang,
  onLanguageChange,
  languagePaths,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!languageMenuOpen) return;
    const close = (event: PointerEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) {
        setLanguageMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [languageMenuOpen]);

  const navItems: { label: string; page: PageId }[] = [
    { label: "L'ÉPICERIE", page: 'home' },
    { label: "NOTRE MISSION", page: 'mission' },
    { label: "IDÉES REPAS & LUNCHS", page: 'recipes' },
    { label: "AIDE", page: 'contact' },
  ];

  const handleNavClick = (page: PageId) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-xs">
      {/* 1. Announcement bar */}
      <AnnouncementBar lang={lang} />

      {/* 2. Navigation: #FFFFFF, height 56px, 3-part layout */}
      <nav className="bg-white border-b border-[#2F5D50]/15 h-[56px] px-4 sm:px-6 md:px-8">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
          
          {/* Left: Navigation links */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.page)}
                className={`text-[13px] font-bold tracking-wider uppercase transition-colors relative py-1 ${
                  currentPage === item.page && currentPage !== 'product_detail'
                    ? 'text-[#2F5D50] border-b-2 border-[#2F5D50]'
                    : 'text-[#222222] hover:text-[#2F5D50]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile hamburger button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3] rounded-md transition-colors"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* Center: Brand Logo */}
          <div className="flex-1 lg:flex-none flex justify-center text-center">
            <button
              onClick={() => handleNavClick('home')}
              className="group flex flex-col items-center focus:outline-hidden"
            >
              <img
                src="logo_tableo.png"
                alt="TABLÉO"
                className="h-9 w-auto sm:h-11 transition-opacity group-hover:opacity-85"
              />
            </button>
          </div>

          {/* Right: Espace Famille & Mon Panier */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div ref={languageMenuRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setLanguageMenuOpen((open) => !open)}
                aria-expanded={languageMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 rounded-full border border-[#2F5D50]/20 bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#2F5D50] transition-colors hover:bg-[#F3E8D3]"
              >
                <Languages size={14} />
                <span>{LANGUAGE_NAMES[lang]}</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform ${languageMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {languageMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded-[4px] border border-[#2F5D50]/15 bg-white py-1 shadow-xl"
                >
                  {(['fr', 'en'] as const).map((code) => (
                    <Link
                      key={code}
                      to={languagePaths[code]}
                      hrefLang={code === 'fr' ? 'fr-CA' : 'en-CA'}
                      role="menuitem"
                      aria-current={lang === code ? 'true' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        setLanguageMenuOpen(false);
                        onLanguageChange(code);
                      }}
                      className={`flex items-center justify-between gap-2 px-3 py-2 text-[11px] font-bold transition-colors ${
                        lang === code
                          ? 'bg-[#F3E8D3] text-[#2F5D50]'
                          : 'text-[#222222] hover:bg-[#F9F8F6]'
                      }`}
                    >
                      <span>{LANGUAGE_NAMES[code]}</span>
                      {lang === code && <Check size={13} className="text-[#7A9E7E]" />}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Espace Famille */}
            <button
              onClick={openAccount}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-[#2F5D50] transition-colors border ${
                currentPage === 'account'
                  ? 'bg-[#F3E8D3] border-[#2F5D50]/30'
                  : 'border-transparent hover:bg-[#F3E8D3] hover:border-[#2F5D50]/20'
              }`}
              title="Accéder à l'Espace Famille"
              aria-current={currentPage === 'account' ? 'page' : undefined}
            >
              <span className="relative">
                <User size={18} className="text-[#2F5D50]" />
                {isFamilyConnected && (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-[#7A9E7E]"
                    aria-label="Espace Famille connecté"
                  />
                )}
              </span>
              <span className="hidden md:inline uppercase text-[12px] tracking-wide">
                Espace Famille
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] bg-[#D9A441] text-white font-bold rounded-full">
                {isFamilyConnected ? 'Fondatrice' : 'Ontario'}
              </span>
            </button>

            {/* Mon Panier */}
            <button
              onClick={openCart}
              className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#2F5D50] text-white hover:bg-[#2F5D50]/90 transition-all shadow-xs cursor-pointer"
              title="Ouvrir mon panier"
            >
              <div className="relative">
                <ShoppingBag size={17} />
                {cartCount > 0 && (
                  <span
                    key={cartCount}
                    className="animate-badge-pop absolute -top-1.5 -right-2 bg-[#C96E4B] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center"
                  >
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">
                Panier
              </span>
              <span className="text-xs font-bold text-[#F9E3A0]">
                {cartTotal.toFixed(2)} $
              </span>
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden bg-white border-b border-[#2F5D50]/20 px-6 py-4 shadow-lg animate-slide-down"
        >
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.page)}
                className={`text-left py-2 px-3 rounded-lg text-sm font-bold uppercase tracking-wider ${
                  currentPage === item.page
                    ? 'bg-[#F3E8D3] text-[#2F5D50]'
                    : 'text-[#222222] hover:bg-[#F3E8D3]/50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-gray-100">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAccount();
                }}
                className="flex items-center gap-2 text-xs font-bold text-[#2F5D50] py-2"
              >
                <User size={16} />
                <span>{isFamilyConnected ? 'Mon Espace Famille' : 'Ouvrir mon Espace Famille'}</span>
              </button>

              <div className="mt-1 border-t border-gray-100 pt-2">
                <p className="mb-1 text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
                  Langue
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {(['fr', 'en'] as const).map((code) => (
                    <Link
                      key={code}
                      to={languagePaths[code]}
                      hrefLang={code === 'fr' ? 'fr-CA' : 'en-CA'}
                      onClick={(event) => {
                        event.preventDefault();
                        setMobileMenuOpen(false);
                        onLanguageChange(code);
                      }}
                      aria-current={lang === code ? 'true' : undefined}
                      className={`flex items-center justify-between rounded-[4px] px-3 py-2 text-[11px] font-bold ${
                        lang === code
                          ? 'bg-[#2F5D50] text-white'
                          : 'bg-[#F9F8F6] text-[#2F5D50]'
                      }`}
                    >
                      <span>{LANGUAGE_NAMES[code]}</span>
                      {lang === code && <Check size={12} />}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
