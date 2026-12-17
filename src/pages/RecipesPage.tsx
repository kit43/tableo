import React, { useState } from 'react';
import { Search, X, Check, ArrowRight, BookOpen } from 'lucide-react';
import { ArticleItem } from '../types';
import { useToast } from '../components/ToastProvider';

interface RecipesPageProps {
  articles: ArticleItem[];
  onOpenArticle: (article: ArticleItem) => void;
}

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const RecipesPage: React.FC<RecipesPageProps> = ({
  articles,
  onOpenArticle,
}) => {
  const notify = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [badgeDismissed, setBadgeDismissed] = useState(false);
  const [activePage, setActivePage] = useState(1);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const tags = [
    "TOUS LES BESOINS",
    "REPAS EN 20 MIN",
    "BOÎTES À LUNCH ENFANTS",
    "RESPECT DU BUDGET",
    "ANTI-GASPILLAGE",
    "NOUVEAUX ARRIVANTS ONTARIO",
    "BATCH COOKING DU DIMANCHE",
    "PARTENAIRES PRODUCTEURS",
    "COLLATIONS SANS ARACHIDES"
  ];

  const filteredArticles = articles.filter((art) => {
    const query = normalizeText(searchQuery.trim());
    const matchesSearch =
      query.length === 0 ||
      normalizeText(art.title).includes(query) ||
      normalizeText(art.summary).includes(query) ||
      normalizeText(art.category).includes(query);

    if (!matchesSearch) return false;

    if (!selectedTag || selectedTag === "TOUS LES BESOINS") return true;

    // Direct match or partial category match
    if (art.category.toUpperCase() === selectedTag.toUpperCase()) return true;
    if (selectedTag === "COLLATIONS SANS ARACHIDES" && art.title.includes("SANS ARACHIDES")) return true;
    if (selectedTag === "BATCH COOKING DU DIMANCHE" && art.id === 3) return true;

    return false;
  });

  const pageSize = 2;
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize));
  const currentPage = Math.min(activePage, totalPages);
  const visibleArticles = filteredArticles.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSuccess(true);
      notify('Guide lunchbox demandé (démo, aucun courriel envoyé).', 'success');
      setTimeout(() => {
        setNewsletterSuccess(false);
        setNewsletterEmail('');
      }, 4000);
    }
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 space-y-8">
        
        {/* 1. HERO SECTION EDITORIAL (height: 293px, organic curved border) */}
        <section className="relative h-auto md:h-[293px] w-full flex flex-col md:flex-row overflow-hidden rounded-[4px] shadow-sm border border-[#7A9E7E]/30">
          
          {/* Left panel: 50%, background #DCE8DC */}
          <div className="w-full md:w-1/2 bg-[#DCE8DC] p-6 sm:p-8 flex flex-col justify-center relative z-10 curved-edge-right">
            <span className="text-[10px] font-black tracking-widest text-[#7A9E7E] uppercase block mb-1">
              ACCOMPAGNEMENT ALIMENTAIRE FAMILIAL
            </span>
            <h1 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight mb-2">
              LE CARNET DES FAMILLES TABLÉO
            </h1>
            <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed font-normal max-w-md">
              Avant de vendre, vous apporter de la valeur : idées de repas de semaine rapides, suggestions pour les boîtes à lunch, astuces budget et repères alimentaires en Ontario.
            </p>
          </div>

          {/* Right panel: 50%, photo with organic curved edge */}
          <div className="w-full md:w-1/2 relative min-h-[200px] md:min-h-full curved-edge-left overflow-hidden">
            <img
              src="images/36765504/pexels-photo-36765504.jpeg"
              alt="Parent préparant des boîtes à lunch variées et un plat familial"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10" />

            {/* Overlay: Promotional badge with dismiss icon */}
            {!badgeDismissed && (
              <div className="absolute bottom-4 right-4 bg-[#F3E8D3] text-[#2F5D50] px-3.5 py-2 rounded-[4px] shadow-lg border border-[#D9BE96] flex items-center gap-2.5 text-xs font-bold animate-fade-in">
                <BookOpen size={16} className="text-[#C96E4B]" />
                <span className="uppercase tracking-wider">GUIDE LUNCHBOX GRATUIT</span>
                <button
                  onClick={() => setBadgeDismissed(true)}
                  className="text-gray-500 hover:text-black p-0.5 rounded-full"
                  aria-label="Fermer le badge"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

        </section>

        {/* 2. BLOG SECTION (background: #FFFFFF, padding 28px 34px) */}
        <section className="bg-white py-4 space-y-6">
          
          {/* Search bar: center, 350px, border 1px solid #2F5D50 */}
          <div className="flex justify-center">
            <div className="relative w-full max-w-[350px]">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2F5D50]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActivePage(1);
                }}
                placeholder="Rechercher une recette, un produit, une astuce budget..."
                className="w-full h-[36px] pl-10 pr-4 text-xs bg-white border border-[#2F5D50] rounded-[20px] focus:outline-hidden focus:ring-1 focus:ring-[#2F5D50] text-[#222222] placeholder:text-gray-400 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActivePage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                  aria-label="Effacer la recherche"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Tag filter: title "FILTRER PAR BESOIN DE LA FAMILLE" */}
          <div className="text-center space-y-3">
            <h3 className="font-serif-custom text-xs sm:text-sm font-bold text-[#2F5D50] uppercase tracking-wider">
              FILTRER PAR BESOIN DE LA FAMILLE
            </h3>
            
            <div className="flex flex-wrap items-center justify-center gap-2">
              {tags.map((tag) => {
                const isActive = (selectedTag === tag) || (!selectedTag && tag === "TOUS LES BESOINS");
                return (
                  <button
                    key={tag}
                    onClick={() => {
                      setSelectedTag(tag === "TOUS LES BESOINS" ? null : tag);
                      setActivePage(1);
                    }}
                    className={`h-[28px] px-3 rounded-[20px] text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#2F5D50] text-white border border-[#2F5D50] shadow-xs'
                        : 'bg-white text-[#2F5D50] border border-[#2F5D50] hover:bg-[#F3E8D3]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Articles grid: 3 columns, gap 13px, card aspect ratio 0.75:1 (approx 3/4) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[13px] pt-4">
            {visibleArticles.map((article, index) => (
              <div
                key={article.id}
                onClick={() => onOpenArticle(article)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpenArticle(article);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Lire ${article.title}`}
                className="animate-card-in motion-card group relative rounded-[4px] overflow-hidden shadow-xs border border-gray-200 cursor-pointer bg-white aspect-3/4 flex flex-col justify-between"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                {/* Full frame background image */}
                <img
                  src={article.image_url}
                  alt={article.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/20" />

                {/* Top overlay card: position Top, background #FFFFFF, margin 11px, padding 10px, border_radius 3px */}
                <div className="relative z-10 m-[11px] p-[10px] bg-white rounded-[3px] shadow-sm border border-black/5">
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-[#2F5D50]"
                      style={{ backgroundColor: article.category_color }}
                    >
                      {article.category}
                    </span>
                    {article.prepTime && (
                      <span className="text-[10px] font-bold text-gray-500">
                        {article.prepTime}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#2F5D50] uppercase leading-tight line-clamp-3">
                    {article.title}
                  </h3>
                </div>

                {/* Bottom card content */}
                <div className="relative z-10 m-[11px] p-2.5 bg-black/65 backdrop-blur-xs text-white rounded-[3px] flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F9E3A0]">
                    Lire les conseils & étapes
                  </span>
                  <ArrowRight size={14} className="text-[#F9E3A0] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

          {filteredArticles.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-base text-[#2F5D50] uppercase">
                Aucun article ne correspond à votre recherche
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag(null);
                  setActivePage(1);
                }}
                className="mt-2 text-xs font-bold text-[#C96E4B] underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setActivePage(page)}
                  aria-label={`Page ${page}`}
                  aria-current={currentPage === page ? 'page' : undefined}
                  className={`min-w-[32px] h-[32px] px-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentPage === page
                      ? 'bg-[#2F5D50] text-white'
                      : 'bg-[#F3E8D3] text-[#2F5D50] hover:bg-[#D9BE96]'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() =>
                  setActivePage(currentPage === totalPages ? 1 : currentPage + 1)
                }
                className="h-[32px] px-3 rounded-full text-xs font-bold bg-[#F3E8D3] text-[#2F5D50] hover:bg-[#D9BE96] transition-all cursor-pointer"
              >
                Suivant
              </button>
            </div>
          )}

        </section>

        {/* 3. NEWSLETTER BANNER (background: #F3E8D3, border_top & bottom: 1px solid #7A9E7E, padding: 32px 28px) */}
        <section className="bg-[#F3E8D3] border-y border-[#7A9E7E] p-[28px] sm:p-[32px] rounded-[4px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            
            {/* Left */}
            <div>
              <h2 className="font-serif-custom text-xl sm:text-2xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight mb-1">
                NE MANQUEZ AUCUNE IDÉE REPAS !
              </h2>
              <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed">
                Recevez gratuitement notre planificateur de repas de la semaine et nos astuces budget.
              </p>
            </div>

            {/* Right form: border 2px solid #2F5D50, border_radius 25px */}
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Votre adresse courriel"
                className="flex-1 px-4 py-2.5 bg-white border-2 border-[#2F5D50] rounded-[25px] text-xs font-medium text-[#222222] placeholder:text-gray-400 focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={newsletterSuccess}
                className="py-2.5 px-6 rounded-[25px] bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs shrink-0 flex items-center justify-center gap-1.5 disabled:cursor-default disabled:opacity-80"
              >
                {newsletterSuccess ? (
                  <>
                    <Check size={14} className="text-[#D9A441]" />
                    <span>GUIDE ENVOYÉ !</span>
                  </>
                ) : (
                  <span>RECEVOIR LE GUIDE</span>
                )}
              </button>
            </form>

          </div>
        </section>

      </div>
    </div>
  );
};
