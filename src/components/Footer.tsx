import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Check, Languages, X, ShieldCheck } from 'lucide-react';
import { PageId } from '../types';
import { Lang } from '../app/routes';
import { useToast } from './ToastProvider';
import { useDialogBehavior } from '../hooks/useDialogBehavior';

interface FooterProps {
  setCurrentPage: (page: PageId) => void;
  onSelectProduct?: (productId: number) => void;
  lang: Lang;
  onLanguageChange: (lang: Lang) => void;
  languagePaths: Record<Lang, string>;
}

export const Footer: React.FC<FooterProps> = ({
  setCurrentPage,
  onSelectProduct,
  lang,
  onLanguageChange,
  languagePaths,
}) => {
  const notify = useToast();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [legalModalTitle, setLegalModalTitle] = useState<string | null>(null);

  useDialogBehavior(Boolean(legalModalTitle), () => setLegalModalTitle(null));

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      notify('Inscription enregistrée dans la démo (aucun courriel envoyé).', 'success');
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 4000);
    }
  };

  const handleProductClick = (productId: number) => {
    if (onSelectProduct) {
      onSelectProduct(productId);
    }
    setCurrentPage('product_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (destination: PageId) => {
    setCurrentPage(destination);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const legalContentMap: Record<string, string> = {
    "Politique de substitution et remboursement": "Notre engagement d'honnêteté : Si un produit vient à manquer auprès de nos producteurs partenaires d'Ontario, nous ne vous imposons aucun remplacement arbitraire. Vous choisissez lors de la commande : validation préalable par SMS avec votre accord, remboursement intégral immédiat ou crédit d'avoir Famille sans expiration.",
    "Conditions générales de vente": "TABLÉO opère en Ontario (Canada) avec une sélection essentielle du quotidien, livrée par tournées à places limitées pour garantir la fraîcheur et un accompagnement aux petits soins. Les commandes hebdomadaires sont closes chaque mercredi à 20h pour permettre à nos partenaires producteurs de récolter et conditionner vos produits dans des conditions de fraîcheur optimales.",
    "Politique de confidentialité": "Les données de votre foyer (adresse de livraison en Ontario, téléphone de contact, allergies signalées) sont strictement confidentielles. Elles ne sont jamais revendues ni cédées à des tiers. Elles servent exclusivement à la bonne livraison de votre commande de la semaine.",
    "Sécurité alimentaire & Traçabilité": "Tous nos partenaires maraîchers, meuniers et aviculteurs en Ontario respectent les normes strictes de salubrité alimentaire de l'Ontario et du Canada. La chaîne du froid est intégralement maintenue du conditionnement jusqu'au pas de votre porte."
  };

  return (
    <footer className="bg-[#F3E8D3] text-[#222222] border-t border-[#D9BE96]">
      {/* 4-Column Layout */}
      <div className="max-w-7xl mx-auto px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Column 1: Brand */}
          <div className="flex flex-col space-y-4">
            <div>
              <img
                src="logo_tableo.png"
                alt="TABLÉO"
                className="h-12 w-auto"
              />
              <p className="text-[11px] font-bold text-[#C96E4B] tracking-wider uppercase mt-1">
                SIMPLIFIER VOS REPAS. RAPPROCHER VOS FAMILLES.
              </p>
            </div>
            <p className="text-sm italic text-[#2F5D50] font-medium leading-relaxed bg-white/60 p-3 rounded-md border-l-4 border-[#2F5D50]">
              « Depuis qu'on commande chez Tabléo… on se casse beaucoup moins la tête. »
            </p>
            <div className="text-xs text-[#222222]/80 space-y-1 pt-1">
              <p className="font-semibold text-[#2F5D50]">Plateforme d'épicerie en ligne et d'accompagnement alimentaire familial</p>
              <p>Marché : Ontario, Canada (fr-CA • CAD $)</p>
              <p className="text-[11px] text-[#7A9E7E] font-bold uppercase">Places limitées par tournée • fraîcheur et accompagnement aux petits soins</p>
            </div>
          </div>

          {/* Column 2: L'ÉPICERIE ESSENTIELLE */}
          <div>
            <h4 className="font-serif-custom text-base font-bold text-[#2F5D50] uppercase tracking-wider mb-4 border-b border-[#2F5D50]/20 pb-2">
              L'ÉPICERIE ESSENTIELLE
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              {[
                { title: "Panier Essentiel de la Semaine", id: 1 },
                { title: "Riz Parfumé Format Familial", id: 4 },
                { title: "Poulet Fermier d'Ontario", id: 3 },
                { title: "Œufs Frais de Ferme", id: 2 },
                { title: "Légumes Racines Locaux", id: 6 },
                { title: "Fruits pour Boîtes à Lunch", id: 5 },
                { title: "Légumineuses & Haricots", id: 9 },
                { title: "Huile de Cuisson Qualité", id: 12 },
                { title: "Avoine & Petits-Déjeuners", id: 10 },
                { title: "Collations Enfants Scolarisés", id: 11 },
              ].map((item) => (
                <li key={item.title}>
                  <button
                    onClick={() => handleProductClick(item.id)}
                    className="text-left text-[#222222] hover:text-[#C96E4B] transition-colors flex items-center gap-1.5 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7A9E7E] group-hover:bg-[#C96E4B]"></span>
                    <span>{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: ACCOMPAGNEMENT & LIENS */}
          <div>
            <h4 className="font-serif-custom text-base font-bold text-[#2F5D50] uppercase tracking-wider mb-4 border-b border-[#2F5D50]/20 pb-2">
              ACCOMPAGNEMENT & LIENS
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <button
                  onClick={() => handleLinkClick('recipes')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Idées Repas & Boîtes à Lunch
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('recipes')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Repères Nouveaux Arrivants
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('recipes')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Astuces Budget & Anti-Gaspillage
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('account')}
                  className="text-left hover:text-[#C96E4B] transition-colors font-bold text-[#2F5D50]"
                >
                  Programme La Famille TABLÉO
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('contact')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Devenir Partenaire Producteur
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('contact')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Devenir Ambassadeur (DBA)
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleProductClick(1)}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Questions Fréquentes (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('contact')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Équipe d'accompagnement
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('contact')}
                  className="text-left hover:text-[#C96E4B] transition-colors"
                >
                  Partager un retour d'expérience
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: REJOIGNEZ LA FAMILLE TABLÉO */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-serif-custom text-base font-bold text-[#2F5D50] uppercase tracking-wider border-b border-[#2F5D50]/20 pb-2">
              REJOIGNEZ LA FAMILLE TABLÉO
            </h4>
            <p className="text-xs text-[#222222]/85 leading-relaxed">
              Inscrivez-vous pour recevoir chaque semaine nos idées de menus rapides, nos astuces boîte à lunch et le Coup de pouce de la semaine.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Entrez l'adresse courriel de votre famille"
                  required
                  className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#2F5D50]/40 rounded-lg focus:outline-hidden focus:border-[#2F5D50] text-[#222222] placeholder:text-gray-400"
                />
              </div>
              
              {/* Button: Bouton pilule avec contour #2F5D50 */}
              <button
                type="submit"
                disabled={subscribed}
                className="w-full py-2.5 px-4 rounded-full border-2 border-[#2F5D50] bg-[#2F5D50] hover:bg-white text-white hover:text-[#2F5D50] font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                {subscribed ? (
                  <>
                    <Check size={14} className="text-[#D9A441]" />
                    <span>BIENVENUE DANS LA FAMILLE !</span>
                  </>
                ) : (
                  <>
                    <Mail size={14} />
                    <span>S'INSCRIRE</span>
                  </>
                )}
              </button>
            </form>

            {subscribed && (
              <p className="text-[11px] text-[#2F5D50] font-semibold bg-[#DCE8DC] p-2 rounded-md animate-fade-in text-center">
                Merci ! Vous recevrez le planificateur de repas dès vendredi matin.
              </p>
            )}

            <div className="pt-2">
              <div className="flex items-center gap-2 text-[11px] text-[#2F5D50] font-bold">
                <ShieldCheck size={15} className="text-[#7A9E7E]" />
                <span>Anti-spam garanti • Désinscription en 1 clic</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="mt-12 pt-6 border-t border-[#2F5D50]/20 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#222222]/80">
          
          {/* Social media */}
          <div className="flex items-center gap-4">
            <span className="font-bold text-[#2F5D50] uppercase text-[11px]">Suivez-nous :</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  notify('Instagram @tableo.ontario sera disponible au lancement.', 'info')
                }
                className="hover:text-[#C96E4B] transition-colors flex items-center gap-1 font-semibold"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span>Instagram</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  notify('Facebook /TableoOntario sera disponible au lancement.', 'info')
                }
                className="hover:text-[#C96E4B] transition-colors flex items-center gap-1 font-semibold"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  notify('TikTok @tableo.lunchbox sera disponible au lancement.', 'info')
                }
                className="hover:text-[#C96E4B] transition-colors flex items-center gap-1 font-semibold"
              >
                <span>TikTok</span>
              </button>
            </div>
          </div>

          {/* Language & Currency selector */}
            <div className="flex items-center gap-2 bg-white/70 px-3 py-1.5 rounded-full border border-[#2F5D50]/20">
              <Languages size={13} className="text-[#7A9E7E]" />
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                {(['fr', 'en'] as const).map((code, index) => (
                  <React.Fragment key={code}>
                    {index > 0 && <span className="text-gray-300">·</span>}
                    <Link
                      to={languagePaths[code]}
                      hrefLang={code === 'fr' ? 'fr-CA' : 'en-CA'}
                      onClick={(event) => {
                        event.preventDefault();
                        onLanguageChange(code);
                      }}
                      aria-current={lang === code ? 'true' : undefined}
                      className={
                        lang === code
                          ? 'text-[#2F5D50] underline underline-offset-2'
                          : 'text-[#2F5D50]/65 hover:text-[#2F5D50]'
                      }
                    >
                      {code === 'fr' ? 'Français' : 'English'}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
              <span className="text-gray-300">|</span>
              <span className="font-bold text-[#C96E4B] text-[11px]">CAD $</span>
            </div>

            {/* Copyright */}
            <div className="text-center md:text-right font-medium">
              <p>© {new Date().getFullYear()}, TABLÉO Ontario. Démo sans transaction réelle.</p>
            </div>

        </div>

        {/* Legal Links */}
        <div className="mt-4 pt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[11px] text-[#222222]/70 border-t border-[#2F5D50]/10">
          {[
            "Politique de substitution et remboursement",
            "Conditions générales de vente",
            "Politique de confidentialité",
            "Sécurité alimentaire & Traçabilité"
          ].map((legal) => (
            <button
              key={legal}
              onClick={() => setLegalModalTitle(legal)}
              className="hover:text-[#2F5D50] hover:underline transition-colors"
            >
              {legal}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="inline-flex items-center gap-1 font-bold text-[#2F5D50] hover:text-[#C96E4B] hover:underline transition-colors"
          >
            <ShieldCheck size={11} />
            Poste de pilotage (équipe)
          </button>
        </div>
      </div>

      {/* Legal Dialog Modal */}
      {legalModalTitle && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setLegalModalTitle(null)}
        >
          <div
            className="animate-modal-in bg-white rounded-lg max-w-lg w-full p-6 shadow-2xl relative border-t-4 border-[#2F5D50]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setLegalModalTitle(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black p-1"
              aria-label="Fermer"
            >
              <X size={20} />
            </button>
            <h3
              id="legal-title"
              className="font-serif-custom text-xl font-bold text-[#2F5D50] uppercase mb-4 pr-6"
            >
              {legalModalTitle}
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-6">
              {legalContentMap[legalModalTitle]}
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setLegalModalTitle(null)}
                className="px-5 py-2 bg-[#2F5D50] text-white text-xs font-bold rounded-full uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-colors"
              >
                J'ai compris
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
