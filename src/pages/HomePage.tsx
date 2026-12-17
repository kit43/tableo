import React from 'react';
import { ArrowRight, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { ProductItem } from '../types';

interface HomePageProps {
  products: ProductItem[];
  onAddToCart: (product: ProductItem) => void;
  onSelectProduct: (productId: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onAddToCart,
  onSelectProduct,
}) => {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 space-y-6">
        
        {/* 1. HERO SECTION ASYMÉTRIQUE (2 colonnes: 2fr gauche / 1fr droite, gap 14px) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-[14px] items-stretch">
          
          {/* Main banner: Left (2fr in a 3-col grid is col-span-2) */}
          <div className="lg:col-span-2 relative rounded-[4px] overflow-hidden min-h-[380px] sm:min-h-[460px] md:min-h-[500px] flex flex-col justify-end shadow-xs group">
            <img
              src="images/4262174/pexels-photo-4262174.jpeg"
              alt="Famille en Ontario partageant un repas autour d'une table en bois clair avec des produits frais"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700 ease-out"
              fetchPriority="high"
            />
            {/* Subtle gradient behind */}
            <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />

            {/* Overlay Box: Position Bottom left, background rgba(47, 93, 80, 0.85), padding 16px */}
            <div className="relative z-10 m-4 sm:m-6 max-w-xl bg-[#2F5D50]/90 backdrop-blur-xs p-4 sm:p-5 rounded-[4px] text-white shadow-xl border border-white/10">
              <span className="inline-block px-2.5 py-0.5 mb-2 bg-[#D9A441] text-[#222222] font-black text-[10px] tracking-wider uppercase rounded-full">
                ONTARIO • TOURNÉE DE LA SEMAINE
              </span>
              <h1 className="font-serif-custom text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-wide leading-tight mb-2 text-white">
                SIMPLIFIER VOS REPAS. RAPPROCHER VOS FAMILLES.
              </h1>
              <p className="text-xs sm:text-sm text-[#F3E8D3] leading-relaxed font-normal">
                Votre partenaire de confiance en Ontario pour organiser vos achats alimentaires sans stress. Produits essentiels vérifiés auprès de nos partenaires producteurs, prix transparents et idées concrètes pour les repas et boîtes à lunch.
              </p>
              
              <div className="mt-3 pt-3 border-t border-white/20 flex flex-wrap items-center gap-3 text-[11px] font-bold text-white/90">
                <span className="flex items-center gap-1">
                  <Check size={14} className="text-[#D9A441]" />
                  <span>Sélection Essentielle</span>
                </span>
                <span className="flex items-center gap-1">
                  <Check size={14} className="text-[#D9A441]" />
                  <span>Zéro frais cachés</span>
                </span>
                <span className="flex items-center gap-1">
                  <Check size={14} className="text-[#D9A441]" />
                  <span>Places limitées par tournée</span>
                </span>
              </div>
            </div>
          </div>

          {/* Featured promotion: Right (1fr), background #F9E3A0 */}
          <div className="lg:col-span-1 bg-[#F9E3A0] rounded-[4px] p-5 sm:p-6 flex flex-col justify-between shadow-xs border border-[#D9BE96]">
            <div>
              {/* Badge: COUP DE POUCE DE LA SEMAINE */}
              <div className="flex items-center justify-between mb-3">
                <span className="inline-block px-3 py-1 bg-[#D9A441] text-white font-extrabold text-[10px] tracking-wider uppercase rounded-full shadow-2xs">
                  COUP DE POUCE DE LA SEMAINE
                </span>
                <span className="text-[10px] font-bold bg-white text-[#2F5D50] px-2 py-0.5 rounded-full uppercase border border-[#2F5D50]/20">
                  BUDGET MAÎTRISÉ
                </span>
              </div>

              {/* Heading */}
              <h2 className="font-serif-custom text-xl sm:text-2xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight mb-3">
                LE PANIER SEMAINE SEREINE
              </h2>

              {/* Image: Panier garni des essentiels de la semaine */}
              <div className="relative rounded-[4px] overflow-hidden mb-4 bg-white/50 aspect-4/3 flex items-center justify-center">
                <img
                  src="images/7657063/pexels-photo-7657063.jpeg"
                  alt="Panier garni des essentiels de la semaine pour une famille de 4 personnes"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 bg-[#2F5D50] text-[#F9E3A0] px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm">
                  65,00 $ CAD
                </div>
              </div>

              {/* Features capsules */}
              <ul className="space-y-2 mb-4">
                {[
                  "5 REPAS DU SOIR SIMPLIFIÉS",
                  "ZÉRO FRAIS CACHÉ",
                  "DISPO PARTENAIRE VÉRIFIÉE"
                ].map((feat, i) => (
                  <li key={i} className="flex items-center gap-2 text-[11px] font-bold text-[#2F5D50] bg-white/80 px-3 py-1.5 rounded-full border border-[#2F5D50]/15">
                    <Check size={13} className="text-[#C96E4B] shrink-0" />
                    <span className="uppercase tracking-wide">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Button: Bouton pilule arrondi, background #C96E4B */}
            <button
              onClick={() => onSelectProduct(1)}
              className="w-full py-3 px-4 rounded-[25px] bg-[#C96E4B] hover:bg-[#C96E4B]/90 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>DÉCOUVRIR LA SÉLECTION</span>
              <ArrowRight size={14} />
            </button>
          </div>

        </section>

        {/* 2. HOW IT WORKS STRIP: background #F3E8D3, margin 20px 0, padding 18px, border_radius 4px */}
        <section className="bg-[#F3E8D3] my-5 p-[18px] rounded-[4px] border border-[#D9BE96]">
          <div className="mb-2 text-center">
            <span className="text-[10px] font-bold tracking-widest text-[#7A9E7E] uppercase">
              COMMENT ÇA FONCTIONNE CHEZ TABLÉO
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            
            {/* Step 1 */}
            <div className="bg-white/70 p-3.5 rounded-[4px] border-l-4 border-[#2F5D50] flex flex-col justify-center">
              <h3 className="font-serif-custom text-xs sm:text-sm font-bold text-[#2F5D50] uppercase tracking-wide mb-1">
                1. VOUS COMPOSEZ VOTRE PANIER
              </h3>
              <p className="text-xs text-[#222222]/85 leading-relaxed">
                Choisissez parmi notre sélection essentielle, des produits fiables et utiles au quotidien.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white/70 p-3.5 rounded-[4px] border-l-4 border-[#7A9E7E] flex flex-col justify-center">
              <h3 className="font-serif-custom text-xs sm:text-sm font-bold text-[#2F5D50] uppercase tracking-wide mb-1">
                2. NOUS COORDONNONS AVEC NOS PARTENAIRES
              </h3>
              <p className="text-xs text-[#222222]/85 leading-relaxed">
                TABLÉO vérifie chaque disponibilité auprès de nos partenaires producteurs et vous confirme votre commande.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white/70 p-3.5 rounded-[4px] border-l-4 border-[#C96E4B] flex flex-col justify-center">
              <h3 className="font-serif-custom text-xs sm:text-sm font-bold text-[#2F5D50] uppercase tracking-wide mb-1">
                3. LIVRAISON PLANIFIÉE SANS SURPRISE
              </h3>
              <p className="text-xs text-[#222222]/85 leading-relaxed">
                Vous recevez vos produits au créneau convenu avec nos fiches recettes et idées lunchbox de la semaine.
              </p>
            </div>

          </div>
        </section>

        {/* 3. PRODUCT GRID: NOTRE SÉLECTION ESSENTIELLE (3 columns, gap 14px) */}
        <section id="selection-essentielle" className="pt-4">
          <div className="text-center max-w-3xl mx-auto mb-6">
            <span className="text-[10px] font-extrabold tracking-widest text-[#C96E4B] uppercase bg-[#F5D0C1]/50 px-3 py-1 rounded-full inline-block mb-1.5">
              SÉLECTION COURTE & MAÎTRISÉE
            </span>
            <h2 className="font-serif-custom text-xl sm:text-2xl md:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              NOTRE SÉLECTION ESSENTIELLE DU QUOTIDIEN
            </h2>
            <p className="text-xs sm:text-sm text-[#222222]/80 mt-1 max-w-2xl mx-auto">
              Des produits du quotidien fiables, aux formats adaptés aux familles. Statut de disponibilité affiché en toute transparence.
            </p>
          </div>

          {/* Grid 3 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[14px]">
            {products.map((product, index) => (
              <div
                key={product.id}
                className="animate-card-in motion-card rounded-[4px] p-[18px] flex flex-col justify-between transition-all duration-200 hover:shadow-md border border-black/5 relative group"
                style={{
                  backgroundColor: product.background,
                  animationDelay: `${Math.min(index, 8) * 40}ms`,
                }}
              >
                {/* Top Badge (if any) */}
                <div className="flex items-center justify-between gap-2 mb-3 min-h-[24px]">
                  {product.badge ? (
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase text-white shadow-2xs"
                      style={{ backgroundColor: product.badgeColor || '#D9A441' }}
                    >
                      {product.badge}
                    </span>
                  ) : <span />}

                  {/* Price */}
                  <span className="text-xs font-black text-[#2F5D50] bg-white/80 px-2 py-0.5 rounded-full border border-black/5">
                    {product.price.toFixed(2)} $ CAD
                  </span>
                </div>

                {/* Centered Product Image */}
                <div
                  onClick={() => onSelectProduct(product.id)}
                  className="cursor-pointer overflow-hidden rounded-[3px] bg-white/60 mb-4 aspect-4/3 flex items-center justify-center p-2"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-[2px]"
                  />
                </div>

                {/* Centered Title */}
                <div className="text-center mb-3">
                  <h3
                    onClick={() => onSelectProduct(product.id)}
                    className="text-sm sm:text-base font-bold text-[#222222] uppercase tracking-wide leading-snug cursor-pointer hover:text-[#2F5D50] transition-colors line-clamp-2 min-h-[40px] flex items-center justify-center"
                  >
                    {product.name}
                  </h3>
                  
                  {/* Availability Status Tag: Capsule arrondie avec bordure fine */}
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-[#7A9E7E] text-[10px] font-bold text-[#2F5D50] uppercase tracking-wider">
                    <ShieldCheck size={12} className="text-[#7A9E7E]" />
                    <span>{product.availability_status}</span>
                  </div>
                </div>

                {/* Feature Tags Capsules */}
                <div className="space-y-1.5 mb-4 text-center">
                  {product.features.map((feat, index) => (
                    <div
                      key={index}
                      className="text-[10px] font-semibold text-[#222222]/85 bg-white/70 py-1 px-2.5 rounded-full border border-black/5 truncate uppercase"
                      title={feat}
                    >
                      {feat}
                    </div>
                  ))}
                </div>

                {/* Action Buttons: Button width 100%, rounded pill (border-radius: 25px) */}
                <div className="space-y-2 mt-auto">
                  <button
                    onClick={() => onAddToCart(product)}
                    className="w-full py-2.5 px-4 rounded-[25px] font-bold text-xs uppercase tracking-wider text-white transition-all shadow-xs hover:opacity-90 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: product.button.background }}
                  >
                    <Sparkles size={13} />
                    <span>{product.button.text}</span>
                  </button>

                  <button
                    onClick={() => onSelectProduct(product.id)}
                    className="w-full text-center text-[11px] font-bold text-[#2F5D50] hover:text-[#C96E4B] hover:underline uppercase tracking-wide py-0.5"
                  >
                    Voir la fiche détaillée & recettes
                  </button>
                </div>

              </div>
            ))}
          </div>

        </section>

      </div>
    </div>
  );
};
