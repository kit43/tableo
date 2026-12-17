import React from 'react';
import { ArrowRight, Check, HeartHandshake, Sparkles } from 'lucide-react';

interface MissionPageProps {
  onNavigateToShop: () => void;
  onNavigateToRecipes: () => void;
  onNavigateToContact: () => void;
}

export const MissionPage: React.FC<MissionPageProps> = ({
  onNavigateToShop,
  onNavigateToRecipes,
  onNavigateToContact,
}) => {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 space-y-10">
        
        {/* 1. HERO SECTION (height: 260px, 55% left / 45% right, organic curved edge) */}
        <section className="relative h-auto md:h-[260px] w-full flex flex-col md:flex-row overflow-hidden rounded-[4px] shadow-sm border border-[#D9BE96]">
          
          {/* Left panel: 55%, background #F3E8D3 */}
          <div className="w-full md:w-[55%] bg-[#F3E8D3] p-6 sm:p-8 flex flex-col justify-center relative z-10 curved-edge-right">
            <span className="text-[10px] font-black tracking-widest text-[#7A9E7E] uppercase block mb-1">
              NOTRE MISSION & ADN
            </span>
            <h1 className="font-serif-custom text-xl sm:text-2xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight mb-2">
              BIEN PLUS QU'UNE ÉPICERIE EN LIGNE : UN PARTENAIRE POUR VOTRE FAMILLE
            </h1>
            <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed font-normal mb-1">
              TABLÉO est né d'un constat simple en Ontario : pour les parents et les familles actives, le vrai défi n'est pas seulement d'acheter des aliments, mais de gérer le temps, le budget, les lunchs des enfants et l'organisation de toute la semaine.
            </p>
            <p className="text-xs font-bold text-[#C96E4B] uppercase tracking-wider">
              Notre promesse est claire : nous simplifions le quotidien des familles.
            </p>
          </div>

          {/* Right panel: 45%, lifestyle family photo */}
          <div className="w-full md:w-[45%] relative min-h-[190px] md:min-h-full curved-edge-left overflow-hidden">
            <img
              src="images/6297626/pexels-photo-6297626.jpeg"
              alt="Famille souriante cuisinant ensemble un repas simple dans une cuisine chaleureuse"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10" />
          </div>

        </section>

        {/* 2. MISSION SECTION (background #DCE8DC, 2 colonnes, padding 24px) */}
        <section className="bg-[#DCE8DC] p-6 sm:p-8 rounded-[4px] border border-[#7A9E7E]/40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-center">
            
            {/* Left panel: Image */}
            <div className="relative rounded-[3px] overflow-hidden aspect-4/3 shadow-xs">
              <img
                src="images/7843966/pexels-photo-7843966.jpeg"
                alt="Préparation soignée d'une commande familiale avec des produits frais d'Ontario"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-[#2F5D50] text-[#F9E3A0] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Places limitées par tournée
              </div>
            </div>

            {/* Right panel: Mission copy */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold tracking-widest text-[#2F5D50] uppercase block">
                NOTRE RAISON D'ÊTRE
              </span>
              <h2 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
                NOTRE <span className="text-[#C96E4B]">MISSION</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#222222]/90 leading-relaxed">
                Simplifier la vie des familles en leur offrant des produits alimentaires de qualité, des idées de repas et des solutions pratiques afin qu'elles gagnent du temps, maîtrisent leur budget et retrouvent le plaisir de cuisiner.
              </p>
              <p className="text-xs sm:text-sm text-[#222222]/90 leading-relaxed">
                Nous préférons dix familles fidèles et pleinement satisfaites à cent familles déçues : c'est pourquoi nous grandissons étape par étape, à l'écoute constante de vos retours d'expérience.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-bold text-[#2F5D50]">
                <Check size={16} className="text-[#C96E4B]" />
                <span>Co-construit avec nos familles fondatrices en Ontario</span>
              </div>
            </div>

          </div>
        </section>

        {/* 3. SOLUTIONS SHOWCASE (Vitrine 4 colonnes, inspired by superhero muffins / cookbooks) */}
        <section className="bg-white py-4 border-t border-b border-[#2F5D50]/10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            
            {/* Intro Block (Column 1) */}
            <div className="bg-[#F3E8D3] p-5 rounded-[4px] border border-[#D9BE96] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold tracking-widest text-[#C96E4B] uppercase block mb-1">
                  BOÎTE À OUTILS FAMILLE
                </span>
                <h3 className="font-serif-custom text-lg sm:text-xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight mb-2">
                  NOS SOLUTIONS DU QUOTIDIEN
                </h3>
                <p className="text-xs text-[#222222]/85 leading-relaxed">
                  Au-delà des produits, TABLÉO vous accompagne avec des outils concrets pour toute la semaine.
                </p>
              </div>

              <button
                onClick={onNavigateToShop}
                className="mt-4 w-full py-2.5 px-4 rounded-[25px] bg-white border border-[#2F5D50] text-[#2F5D50] hover:bg-[#2F5D50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>VOIR L'ÉPICERIE</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Item 1: LA SÉLECTION ESSENTIELLE */}
            <div className="bg-white p-4 rounded-[4px] border border-gray-200 flex flex-col justify-between shadow-2xs hover:border-[#7A9E7E] transition-colors">
              <div>
                <div className="aspect-4/3 rounded-[3px] overflow-hidden mb-3 bg-gray-50">
                  <img
                    src="images/7657063/pexels-photo-7657063.jpeg"
                    alt="Notre sélection essentielle du quotidien"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase mb-1">
                  LA SÉLECTION ESSENTIELLE
                </h4>
                <p className="text-xs text-[#222222]/80 leading-relaxed">
                  Des produits vérifiés, sans superflu, pour faire ses courses en 5 minutes.
                </p>
              </div>
              <button
                onClick={onNavigateToShop}
                className="mt-3 text-[11px] font-bold text-[#C96E4B] hover:underline uppercase"
              >
                Découvrir notre sélection →
              </button>
            </div>

            {/* Item 2: LE GUIDE BOÎTES À LUNCH */}
            <div className="bg-white p-4 rounded-[4px] border border-gray-200 flex flex-col justify-between shadow-2xs hover:border-[#7A9E7E] transition-colors">
              <div>
                <div className="aspect-4/3 rounded-[3px] overflow-hidden mb-3 bg-gray-50">
                  <img
                    src="images/5852274/pexels-photo-5852274.jpeg"
                    alt="Guide boîtes à lunch sans arachides"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase mb-1">
                  LE GUIDE BOÎTES À LUNCH
                </h4>
                <p className="text-xs text-[#222222]/80 leading-relaxed">
                  Des idées variées et approuvées pour les écoles en Ontario.
                </p>
              </div>
              <button
                onClick={onNavigateToRecipes}
                className="mt-3 text-[11px] font-bold text-[#C96E4B] hover:underline uppercase"
              >
                Consulter les 5 menus école →
              </button>
            </div>

            {/* Item 3: REPÈRES NOUVEAUX ARRIVANTS */}
            <div className="bg-white p-4 rounded-[4px] border border-gray-200 flex flex-col justify-between shadow-2xs hover:border-[#7A9E7E] transition-colors">
              <div>
                <div className="aspect-4/3 rounded-[3px] overflow-hidden mb-3 bg-gray-50">
                  <img
                    src="images/37083826/pexels-photo-37083826.jpeg"
                    alt="Repères nouveaux arrivants en Ontario"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase mb-1">
                  REPÈRES NOUVEAUX ARRIVANTS
                </h4>
                <p className="text-xs text-[#222222]/80 leading-relaxed">
                  Comprendre les formats, les produits locaux et maîtriser son budget dès l'arrivée.
                </p>
              </div>
              <button
                onClick={onNavigateToRecipes}
                className="mt-3 text-[11px] font-bold text-[#C96E4B] hover:underline uppercase"
              >
                Lire le guide d'accueil →
              </button>
            </div>

          </div>
        </section>

        {/* 4. PARTNER MODEL SECTION (background #F3E8D3, 2 columns, padding 24px) */}
        <section className="bg-[#F3E8D3] p-6 sm:p-8 rounded-[4px] border border-[#D9BE96]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-center">
            
            {/* Left panel */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold tracking-widest text-[#2F5D50] uppercase block">
                MODÈLE TRANSPARENT
              </span>
              <h2 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
                NOS <span className="text-[#7A9E7E]">PARTENAIRES</span> PRODUCTEURS
              </h2>
              <p className="text-xs sm:text-sm text-[#222222]/90 leading-relaxed">
                Pour vous garantir fraîcheur et prix justes sans gaspillage, TABLÉO centralise vos commandes puis s'approvisionne directement auprès de producteurs et fournisseurs partenaires rigoureusement sélectionnés en Ontario.
              </p>
              <p className="text-xs sm:text-sm text-[#222222]/90 leading-relaxed">
                Nous restons votre interlocuteur unique du début à la fin : vérification de la qualité, suivi de votre commande et accompagnement humain.
              </p>

              <div className="pt-2">
                <button
                  onClick={onNavigateToContact}
                  className="py-2.5 px-5 rounded-[25px] bg-white border border-[#2F5D50] text-[#2F5D50] hover:bg-[#2F5D50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                >
                  DÉCOUVRIR NOS ENGAGEMENTS QUALITÉ
                </button>
              </div>
            </div>

            {/* Right panel: Farmer image */}
            <div className="relative rounded-[3px] overflow-hidden aspect-4/3 shadow-xs">
              <img
                src="images/5425803/pexels-photo-5425803.jpeg"
                alt="Producteur partenaire en Ontario"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent flex items-end p-4">
                <div className="text-white text-xs font-semibold flex items-center gap-2">
                  <HeartHandshake size={18} className="text-[#F9E3A0]" />
                  <span>Commerce équitable et direct en Ontario</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 5. VALUES PHILOSOPHY SECTION (LES 4 PILIERS DE L'EXPÉRIENCE TABLÉO) */}
        <section className="bg-white py-4 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif-custom text-xl sm:text-2xl md:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              LES 4 PILIERS DE L'EXPÉRIENCE TABLÉO
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Chaque décision chez TABLÉO est prise pour alléger la vie des familles et mériter votre confiance semaine après semaine.
            </p>
          </div>

          {/* 4 Colored Philosophy Cards (gap 14px) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[14px]">
            {[
              {
                id: 1,
                title: "1. CONFIANCE & TRANSPARENCE",
                bg: "#F3E8D3",
                description:
                  "Informations claires sur l'origine, disponibilité réelle chez nos partenaires, prix compréhensibles et zéro frais caché au moment de payer."
              },
              {
                id: 2,
                title: "2. SIMPLICITÉ & GAIN DE TEMPS",
                bg: "#DCE8DC",
                description:
                  "Un catalogue volontairement lisible, des commandes regroupées, un réassort rapide et des idées de repas directement liées aux produits."
              },
              {
                id: 3,
                title: "3. RESPECT DU BUDGET FAMILIAL",
                bg: "#F9E3A0",
                description:
                  "Des formats adaptés aux foyers, nos « Coups de pouce de la semaine » utiles et des conseils concrets pour cuisiner sans rien gaspiller."
              },
              {
                id: 4,
                title: "4. ACCOMPAGNEMENT & PARTAGE",
                bg: "#F5D0C1",
                description:
                  "Une Équipe d'accompagnement humaine qui vous écoute, des repères pour les nouveaux arrivants et une vraie communauté de familles."
              }
            ].map((card) => (
              <div
                key={card.id}
                className="p-5 rounded-[4px] border border-black/5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow"
                style={{ backgroundColor: card.bg }}
              >
                <div>
                  <h3 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase tracking-wide mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#222222]/85 leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-black/5 flex items-center gap-1.5 text-[10px] font-bold text-[#2F5D50]">
                  <Sparkles size={12} className="text-[#C96E4B]" />
                  <span>Engagement garanti</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={onNavigateToShop}
              className="py-3 px-8 rounded-[25px] bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              COMMENCER MON PANIER FAMILLE
            </button>
          </div>
        </section>

      </div>
    </div>
  );
};
