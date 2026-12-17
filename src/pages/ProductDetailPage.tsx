import React, { useEffect, useState } from 'react';
import {
  Star,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Check,
  X as CloseIcon,
  Clock,
  Shield,
  Leaf,
  Tag,
  Truck,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { ProductItem, CustomerReview, FAQItem } from '../types';

interface ProductDetailPageProps {
  product: ProductItem;
  reviews: CustomerReview[];
  faqList: FAQItem[];
  onAddToCart: (
    product: ProductItem,
    quantity: number,
    format: string,
    unitPrice: number,
    frequency: 'one_time' | 'weekly_reminder'
  ) => void;
  onNavigateToShop: () => void;
  onNavigateToContact: () => void;
  onOpenWriteReview: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  reviews,
  faqList,
  onAddToCart,
  onNavigateToShop,
  onNavigateToContact,
  onOpenWriteReview,
}) => {
  const [selectedFormat, setSelectedFormat] = useState('Format Famille Active (4-5 personnes)');
  const [selectedFrequency, setSelectedFrequency] = useState<'this_week' | 'weekly_reminder'>('this_week');
  const [quantity, setQuantity] = useState(1);
  const [openAccordions, setOpenAccordions] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: true,
  });
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    setSelectedFormat('Format Famille Active (4-5 personnes)');
    setSelectedFrequency('this_week');
    setQuantity(1);
    setAddedSuccess(false);
    setOpenFaqIndex(0);
  }, [product.id]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const formatOptions = [
    { label: "Format Duo / Jeune Parent (2-3 personnes)", multiplier: 0.75 },
    { label: "Format Famille Active (4-5 personnes)", multiplier: 1.0 },
    { label: "Format Grande Tablée (6 personnes et +)", multiplier: 1.35 },
  ];

  const currentMultiplier = formatOptions.find(f => f.label === selectedFormat)?.multiplier || 1.0;
  const currentPrice = (product.price * currentMultiplier);

  const toggleAccordion = (index: number) => {
    setOpenAccordions(prev => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleAddToCartClick = () => {
    onAddToCart(
      product,
      quantity,
      selectedFormat,
      currentPrice,
      selectedFrequency === 'weekly_reminder' ? 'weekly_reminder' : 'one_time'
    );
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  return (
    <div className="bg-white">
      
      {/* SECTION 1: PRODUCT HERO & ORDERING (background: #F3E8D3) */}
      <section className="bg-[#F3E8D3] border-b border-[#D9BE96] py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-[11px] font-bold text-[#2F5D50] uppercase tracking-wider mb-6">
            <button onClick={onNavigateToShop} className="hover:underline">ACCUEIL</button>
            <span className="text-gray-400">/</span>
            <button onClick={onNavigateToShop} className="hover:underline">L'ÉPICERIE</button>
            <span className="text-gray-400">/</span>
            <span className="text-[#C96E4B] truncate">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Gallery Left (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="aspect-4/3 sm:aspect-square bg-white rounded-[4px] p-2 border border-[#D9BE96] shadow-xs overflow-hidden flex items-center justify-center">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-[3px]"
                  fetchPriority="high"
                />
              </div>

              <div className="bg-white/80 p-3 rounded-[4px] border border-[#2F5D50]/15 text-[11px] text-[#2F5D50] space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#7A9E7E]" />
                  <span>Traçabilité & Partenaires producteurs vérifiés</span>
                </p>
                <p className="text-[#222222]/80">
                  Fournisseur : <strong>{product.producer || "Partenaires Maraîchers & Éleveurs d'Ontario"}</strong>
                </p>
                {product.format && (
                  <p className="text-[#222222]/80">
                    Format de base : <strong>{product.format}</strong>
                  </p>
                )}
              </div>
            </div>

            {/* Product Details Right (7 cols) */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-[4px] border border-[#D9BE96] shadow-sm space-y-5">
              
              {/* Header Info */}
              <div>
                {/* Rating 5 stars, retours des familles fondatrices */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-[#D9A441]" aria-hidden="true">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        className={i < Math.round(averageRating) ? 'fill-[#D9A441]' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-[#2F5D50]">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    ({reviews.length} retours de nos familles fondatrices)
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight">
                  {product.name}
                </h1>

                {/* Price */}
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#C96E4B]">
                    {currentPrice.toFixed(2)} $ CAD
                  </span>
                  <span className="text-xs font-semibold text-gray-500 uppercase">
                    / {product.unit} (sans frais cachés)
                  </span>
                </div>
              </div>

              {/* Availability Badge */}
              <div className="bg-[#DCE8DC] p-3.5 rounded-[4px] border border-[#7A9E7E]/40">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F5D50] uppercase tracking-wide">
                  <ShieldCheck size={16} className="text-[#2F5D50]" />
                  <span>DISPONIBILITÉ PARTENAIRE VÉRIFIÉE</span>
                </div>
                <p className="text-xs text-[#222222]/85 mt-1 leading-relaxed">
                  Produit préparé à la commande auprès de nos partenaires producteurs sélectionnés en Ontario.
                </p>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#222222]/90 leading-relaxed">
                {product.description}
              </p>

              {/* Coup de pouce badge */}
              <div className="p-2.5 bg-[#F9E3A0]/60 border border-[#D9A441] rounded-[4px] text-xs font-bold text-[#2F5D50] flex items-center gap-2">
                <Sparkles size={16} className="text-[#D9A441] shrink-0" />
                <span>COUP DE POUCE DE LA SEMAINE : FICHES MENUS & LISTE ANTI-GASPILLAGE OFFERTES</span>
              </div>

              {/* Format selector */}
              <div>
                <label className="block text-xs font-black text-[#2F5D50] uppercase tracking-wider mb-2">
                  TAILLE DU FOYER
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {formatOptions.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => setSelectedFormat(opt.label)}
                      className={`p-2.5 text-left rounded-[4px] border text-xs font-bold transition-all cursor-pointer ${
                        selectedFormat === opt.label
                          ? 'border-2 border-[#2F5D50] bg-[#F3E8D3] text-[#2F5D50]'
                          : 'border-gray-200 bg-gray-50/50 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Frequency Mode de commande */}
              <div>
                <label className="block text-xs font-black text-[#2F5D50] uppercase tracking-wider mb-2">
                  MODE DE COMMANDE
                </label>
                <div className="space-y-2">
                  <label
                    onClick={() => setSelectedFrequency('this_week')}
                    className={`flex items-start gap-3 p-3 rounded-[4px] border cursor-pointer transition-all ${
                      selectedFrequency === 'this_week'
                        ? 'border-2 border-[#2F5D50] bg-[#F3E8D3]/40'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="frequency"
                      checked={selectedFrequency === 'this_week'}
                      onChange={() => setSelectedFrequency('this_week')}
                      className="mt-0.5 accent-[#2F5D50]"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-[#222222] uppercase block">
                        COMMANDE POUR CETTE SEMAINE
                      </span>
                      <span className="text-gray-600">
                        Prix transparent affiché avant validation (aucun frais caché)
                      </span>
                    </div>
                  </label>

                  <label
                    onClick={() => setSelectedFrequency('weekly_reminder')}
                    className={`flex items-start gap-3 p-3 rounded-[4px] border cursor-pointer transition-all ${
                      selectedFrequency === 'weekly_reminder'
                        ? 'border-2 border-[#2F5D50] bg-[#F3E8D3]/40'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="frequency"
                      checked={selectedFrequency === 'weekly_reminder'}
                      onChange={() => setSelectedFrequency('weekly_reminder')}
                      className="mt-0.5 accent-[#2F5D50]"
                    />
                    <div className="text-xs flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#222222] uppercase">
                          RAPPEL HEBDOMADAIRE (SANS ENGAGEMENT)
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#D9A441] text-white text-[9px] font-extrabold rounded-full">
                          GAIN DE TEMPS
                        </span>
                      </div>
                      <span className="text-gray-600 block mt-0.5">
                        Recevez un message chaque lundi pour revalider votre panier en 1 clic
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Quantity & Add to Cart button */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-4">
                  <div>
                    <label className="block text-[10px] font-extrabold text-[#2F5D50] uppercase mb-1">
                      QUANTITÉ
                    </label>
                    <div className="flex items-center border border-gray-300 rounded-[25px] px-3 py-1.5 bg-gray-50">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="text-gray-600 hover:text-black p-0.5"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-bold px-3 text-[#222222]">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="text-gray-600 hover:text-black p-0.5"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1">
                    <label className="block text-[10px] font-extrabold text-transparent uppercase mb-1">
                      Action
                    </label>
                    <button
                      onClick={handleAddToCartClick}
                      className="w-full py-3 px-6 rounded-[25px] bg-[#C96E4B] hover:bg-[#C96E4B]/90 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>AJOUTER AU PANIER DE LA FAMILLE</span>
                      <span className="bg-black/15 px-2 py-0.5 rounded-full text-[11px]">
                        {(currentPrice * quantity).toFixed(2)} $
                      </span>
                    </button>
                  </div>
                </div>

                {addedSuccess && (
                  <div className="p-2.5 bg-[#DCE8DC] border border-[#7A9E7E] rounded-[4px] text-xs font-bold text-[#2F5D50] flex items-center gap-2 animate-fade-in">
                    <Check size={16} />
                    <span>Ajouté avec succès au panier de votre famille !</span>
                  </div>
                )}

                {/* Shipping info */}
                <p className="text-[11px] font-bold text-[#2F5D50] uppercase flex items-center gap-1.5 pt-1">
                  <Truck size={14} className="text-[#7A9E7E] shrink-0" />
                  <span>CRÉNEAUX DE LIVRAISON PLANIFIÉS PAR ZONE EN ONTARIO • FRAIS ANNONCÉS CLAIREMENT</span>
                </p>
              </div>

              {/* Accordions */}
              <div className="pt-4 border-t border-gray-200 space-y-2">
                
                {/* Accordion 1: Contenu détaillé, origine & partenaires */}
                <div className="border border-gray-200 rounded-[4px] overflow-hidden">
                  <button
                    onClick={() => toggleAccordion(0)}
                    className="w-full p-3.5 bg-gray-50 flex items-center justify-between text-left text-xs font-bold text-[#2F5D50] uppercase tracking-wide"
                  >
                    <span>CONTENU DÉTAILLÉ, ORIGINE & PARTENAIRES PRODUCTEURS</span>
                    {openAccordions[0] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {openAccordions[0] && (
                    <div className="p-4 text-xs text-gray-700 leading-relaxed bg-white border-t border-gray-100 space-y-2">
                      <p className="font-semibold text-[#2F5D50]">
                        Détail du format, partenaire producteur en Ontario et transparence sur le coût par portion.
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-600">
                        <li>Produit : {product.name}</li>
                        <li>Format : {product.format || product.unit}</li>
                        <li>Unité de vente : {product.unit}</li>
                        <li>Partenaire : {product.producer || "Partenaires producteurs d'Ontario"}</li>
                        <li>Prix de base : {product.price.toFixed(2)} $ CAD</li>
                        {product.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Accordion 2: Conservation, chaîne du froid & allergènes */}
                <div className="border border-gray-200 rounded-[4px] overflow-hidden">
                  <button
                    onClick={() => toggleAccordion(1)}
                    className="w-full p-3.5 bg-gray-50 flex items-center justify-between text-left text-xs font-bold text-[#2F5D50] uppercase tracking-wide"
                  >
                    <span>CONSERVATION, CHAÎNE DU FROID & ALLERGÈNES</span>
                    {openAccordions[1] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {openAccordions[1] && (
                    <div className="p-4 text-xs text-gray-700 leading-relaxed bg-white border-t border-gray-100 space-y-2">
                      <p className="font-semibold text-[#2F5D50]">
                        Instructions claires de conservation dès réception, dates de durabilité et mention complète des allergènes.
                      </p>
                      <p>
                        Chaque produit est conditionné selon sa nature. Les produits frais (volaille, œufs) sont livrés en glacière thermo-régulée (2°C à 4°C) et à conserver au réfrigérateur dès réception. Les produits secs se conservent au sec, à l'abri de la lumière. Les collations pour enfants sont scellées et garanties 100% sans arachides pour les écoles de l'Ontario. En cas d'allergie, contactez l'équipe d'accompagnement avant la validation.
                      </p>
                    </div>
                  )}
                </div>

                {/* Accordion 3: 3 Idées repas & boîtes à lunch */}
                <div className="border border-gray-200 rounded-[4px] overflow-hidden">
                  <button
                    onClick={() => toggleAccordion(2)}
                    className="w-full p-3.5 bg-gray-50 flex items-center justify-between text-left text-xs font-bold text-[#2F5D50] uppercase tracking-wide"
                  >
                    <span>3 IDÉES REPAS & BOÎTES À LUNCH AVEC CE PANIER</span>
                    {openAccordions[2] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {openAccordions[2] && (
                    <div className="p-4 text-xs text-gray-700 leading-relaxed bg-white border-t border-gray-100 space-y-2">
                      <div className="p-2 bg-[#F9E3A0]/40 rounded-sm">
                        <strong>1. Poulet rôti et légumes racines sur une plaque :</strong> 15 min de prépa, zéro poêle sale.
                      </div>
                      <div className="p-2 bg-[#DCE8DC]/50 rounded-sm">
                        <strong>2. Riz sauté familial anti-gaspillage :</strong> avec les restes de poulet effiloché et œufs battus.
                      </div>
                      <div className="p-2 bg-[#F5D0C1]/40 rounded-sm">
                        <strong>3. Muffins avoine-pommes :</strong> préparés en 20 min le dimanche pour tous les lunchs de la semaine.
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* SECTION 2: BRAND PRESENTATION ("L'APPROCHE TABLÉO") */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-5 relative rounded-[4px] overflow-hidden aspect-4/3 shadow-sm border border-[#D9BE96]">
            <img
              src="images/36765504/pexels-photo-36765504.jpeg"
              alt="Parent et enfant préparant ensemble les boîtes à lunch dans une cuisine lumineuse"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 bg-[#2F5D50] text-[#F9E3A0] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              L'APPROCHE TABLÉO
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <span className="text-[10px] font-extrabold tracking-widest text-[#C96E4B] uppercase">
              SIMPLIFIER VOS REPAS. RAPPROCHER VOS FAMILLES.
            </span>
            <h2 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight">
              MOINS DE CHARGE MENTALE. PLUS DE TEMPS EN FAMILLE.
            </h2>
            <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed">
              Pour de nombreuses familles en Ontario, le défi ne consiste pas uniquement à acheter des aliments. Il faut gérer le temps, le budget, les préférences de chacun, les lunchs des enfants et les repères alimentaires.
            </p>
            <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed">
              TABLÉO sélectionne pour vous des produits fiables auprès de partenaires producteurs de confiance et vous accompagne avec des solutions concrètes au quotidien.
            </p>

            {/* 4 Benefits Icons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              {[
                { name: "GAIN DE TEMPS", icon: Clock, bg: "#DCE8DC" },
                { name: "RESPECT DU BUDGET", icon: Shield, bg: "#F9E3A0" },
                { name: "PRODUITS VÉRIFIÉS", icon: Leaf, bg: "#CBE3DB" },
                { name: "ZÉRO FRAIS CACHÉ", icon: Tag, bg: "#F5D0C1" },
              ].map((b) => (
                <div
                  key={b.name}
                  className="p-3 rounded-[4px] border border-black/5 text-center flex flex-col items-center justify-center gap-1.5"
                  style={{ backgroundColor: b.bg }}
                >
                  <b.icon size={20} className="text-[#2F5D50]" />
                  <span className="text-[10px] font-black uppercase text-[#2F5D50] tracking-wider leading-tight">
                    {b.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3: COMPARISON TABLE (POURQUOI LES FAMILLES CHOISISSENT TABLÉO) */}
      <section className="bg-[#F3E8D3]/50 py-12 md:py-16 border-y border-[#D9BE96]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[10px] font-extrabold tracking-widest text-[#7A9E7E] uppercase block mb-1">
              COMPARAISON HONNÊTE
            </span>
            <h2 className="font-serif-custom text-xl sm:text-2xl md:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              POURQUOI LES FAMILLES CHOISISSENT TABLÉO
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Une organisation pensée dès le départ pour la réalité des foyers en Ontario.
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-[4px] shadow-sm border border-[#D9BE96]">
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#2F5D50] text-white uppercase tracking-wider text-xs sm:text-sm">
                  <th className="p-3.5 sm:p-4 w-2/5">Ce qui compte pour votre foyer</th>
                  <th className="p-3.5 sm:p-4 text-center bg-[#24493F] text-[#F9E3A0] font-black">
                    TABLÉO
                  </th>
                  <th className="p-3.5 sm:p-4 text-center text-white/80">
                    Supermarchés classiques
                  </th>
                  <th className="p-3.5 sm:p-4 text-center text-white/80">
                    Kits repas par abonnement
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {[
                  {
                    criterion: "Catalogue court et ciblé (sans perdre 1h à chercher parmi 20 000 articles)",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  },
                  {
                    criterion: "Transparence totale sur le prix et l'absence de frais cachés",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  },
                  {
                    criterion: "Formats familiaux adaptés au budget réel de la semaine",
                    tableo: true,
                    supermarket: true,
                    kits: false
                  },
                  {
                    criterion: "Idées pour les boîtes à lunch des enfants scolarisés",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  },
                  {
                    criterion: "Repères et explications simples pour les nouveaux arrivants en Ontario",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  },
                  {
                    criterion: "Politique de substitution claire et validée avec la famille",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  },
                  {
                    criterion: "Équipe d'accompagnement humaine (pas de robot inaccessible)",
                    tableo: true,
                    supermarket: false,
                    kits: false
                  }
                ].map((row, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                  >
                    <td className="p-3.5 sm:p-4 font-semibold text-[#222222]">
                      {row.criterion}
                    </td>
                    <td className="p-3.5 sm:p-4 text-center bg-[#DCE8DC]/40">
                      <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#2F5D50] text-white">
                        <Check size={14} />
                      </div>
                    </td>
                    <td className="p-3.5 sm:p-4 text-center">
                      {row.supermarket ? (
                        <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-700">
                          <Check size={14} />
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-400">
                          <CloseIcon size={14} />
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 sm:p-4 text-center">
                      {row.kits ? (
                        <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-700">
                          <Check size={14} />
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-400">
                          <CloseIcon size={14} />
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 4: CUSTOMER REVIEWS (RETOURS D'EXPÉRIENCE DES FAMILLES) */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] font-extrabold tracking-widest text-[#C96E4B] uppercase block mb-1">
              EXPÉRIENCES VÉCUES
            </span>
            <h2 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              RETOURS D'EXPÉRIENCE DES FAMILLES
            </h2>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex text-[#D9A441]" aria-hidden="true">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={i < Math.round(averageRating) ? 'fill-[#D9A441]' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="font-black text-base text-[#2F5D50]">
                {averageRating.toFixed(1)} / 5
              </span>
              <span className="text-xs text-gray-500">
                • Confiance validée par nos familles fondatrices
              </span>
            </div>
          </div>

          <button
            onClick={onOpenWriteReview}
            className="py-2.5 px-5 rounded-[25px] bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare size={14} />
            <span>PARTAGER UN RETOUR D'EXPÉRIENCE</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#F3E8D3]/30 p-5 rounded-[4px] border border-[#D9BE96] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex text-[#D9A441]" aria-label={`Note : ${rev.rating} sur 5`}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i < rev.rating ? 'fill-[#D9A441]' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-gray-500">{rev.date}</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs text-[#222222]">{rev.author}</span>
                  <span className="text-xs text-gray-500">• {rev.location}</span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-[#DCE8DC] text-[#2F5D50] px-2 py-0.5 rounded-full">
                      <ShieldCheck size={11} />
                      <span>Famille fondatrice vérifiée (Ontario)</span>
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#222222]/90 italic leading-relaxed">
                  {rev.comment}
                </p>
              </div>

              <div className="pt-2 border-t border-black/5 text-[11px] text-gray-500">
                Produit commandé : <strong className="text-[#2F5D50]">{rev.product}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: FAQ SECTION (QUESTIONS FRÉQUENTES SUR VOS COMMANDES) */}
      <section className="bg-[#F3E8D3]/40 py-12 md:py-16 border-t border-[#D9BE96]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-extrabold tracking-widest text-[#7A9E7E] uppercase block mb-1">
              TRANSPARENCE & ENGAGEMENTS
            </span>
            <h2 className="font-serif-custom text-xl sm:text-2xl md:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              QUESTIONS FRÉQUENTES SUR VOS COMMANDES
            </h2>
          </div>

          <div className="space-y-3">
            {faqList.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-[4px] border border-[#D9BE96] overflow-hidden shadow-2xs"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-[#2F5D50] uppercase tracking-wide hover:text-[#C96E4B] transition-colors"
                >
                  <span>{faq.question}</span>
                  {openFaqIndex === idx ? (
                    <ChevronUp size={18} className="text-[#C96E4B] shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-400 shrink-0" />
                  )}
                </button>
                {openFaqIndex === idx && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-[#222222]/85 leading-relaxed border-t border-gray-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <button
              onClick={onNavigateToContact}
              className="py-2.5 px-6 rounded-[25px] border-2 border-[#2F5D50] text-[#2F5D50] hover:bg-[#2F5D50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              CONSULTER TOUTES LES QUESTIONS
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
