import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Tag,
  Clock,
  ArrowLeft,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { CartItem } from '../types';
import { useToast } from '../components/ToastProvider';

interface CheckoutPageProps {
  cart: CartItem[];
  onOpenAccount: () => void;
  onNavigateToShop: () => void;
  onClearCart: () => void;
  onOrderPlaced: (details: {
    email: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    postalCode: string;
  }) => void;
}

interface CheckoutLine {
  name: string;
  availability: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  image: string;
}

interface ConfirmedOrder {
  number: string;
  items: CheckoutLine[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  city: string;
  postalCode: string;
  deliverySlot: string;
  substitutionPolicy: string;
  paymentLabel: string;
}

const DISCOUNT_CODES: Record<string, number> = {
  TOURNEE10: 10,
  COUPDEPOUCE: 10,
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  onOpenAccount,
  onNavigateToShop,
  onClearCart,
  onOrderPlaced,
}) => {
  const notify = useToast();

  // Form fields
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [newsletter, setNewsletter] = useState(false);
  const [countryRegion] = useState('Canada');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [province] = useState('Ontario');
  const [postalCode, setPostalCode] = useState('');

  // Delivery slot & Substitution policy
  const [deliverySlot, setDeliverySlot] = useState("Vendredi après-midi (14h00 – 18h00)");
  const [substitutionPolicy, setSubstitutionPolicy] = useState(
    "Me proposer un produit équivalent (validation par SMS/courriel avec mon accord)"
  );

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'interac' | 'apple_google'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Discount
  const [discountCode, setDiscountCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountError, setDiscountError] = useState('');

  // Order Confirmed State
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const items: CheckoutLine[] = cart.map((item) => ({
    name:
      item.product.name +
      (item.selectedFormat ? ` (${item.selectedFormat})` : '') +
      (item.frequency === 'weekly_reminder' ? ' · Rappel hebdo' : ''),
    availability: item.product.availability_status,
    quantity: item.quantity,
    unit_price: item.unitPrice ?? item.product.price,
    total_price: (item.unitPrice ?? item.product.price) * item.quantity,
    image: item.product.image,
  }));

  const subtotal = items.reduce((acc, it) => acc + it.total_price, 0);
  const shippingFee = deliverySlot.includes("Point de retrait") ? 0.00 : 5.00;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const paymentLabel =
    paymentMethod === 'card'
      ? 'Carte bancaire'
      : paymentMethod === 'interac'
        ? 'Débit Interac'
        : 'Paiement express';

  const handleApplyDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    setDiscountError('');

    if (discountApplied) {
      setDiscountError('Un code est déjà appliqué à cette commande.');
      return;
    }

    const code = discountCode.trim().toUpperCase();
    if (!code) {
      setDiscountError('Entrez un code pour profiter du Coup de pouce.');
      return;
    }

    const value = DISCOUNT_CODES[code];
    if (!value) {
      setDiscountError('Code invalide. Codes démo : TOURNEE10 ou COUPDEPOUCE.');
      return;
    }

    const amount = Math.min(value, subtotal);
    setDiscountApplied(true);
    setDiscountAmount(amount);
    setDiscountCode(code);
    notify(`Coup de pouce de ${amount.toFixed(2)} $ appliqué.`, 'success');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setConfirmedOrder({
      number: `TAB-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      items,
      subtotal,
      shippingFee,
      discountAmount,
      total,
      email,
      firstName,
      lastName,
      address,
      apartment,
      city,
      postalCode,
      deliverySlot,
      substitutionPolicy,
      paymentLabel,
    });
    onClearCart();
    onOrderPlaced({ email, firstName, lastName, address, city, postalCode });
    notify('Commande de démonstration enregistrée. Aucun paiement réel.', 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white min-h-screen">
      
      {/* Top Banner */}
      <div className="border-b border-gray-200 bg-[#F3E8D3]/50 py-3 px-4 sm:px-6 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={onNavigateToShop}
            className="flex items-center gap-1.5 text-xs font-bold text-[#2F5D50] hover:underline uppercase"
          >
            <ArrowLeft size={14} />
            <span>Retour à l'épicerie</span>
          </button>
          
          <div className="flex items-center gap-2 text-xs font-bold text-[#2F5D50] text-right">
            <Lock size={13} className="text-[#7A9E7E] shrink-0" />
            <span>Démo sécurisée — aucune transaction réelle</span>
          </div>
        </div>
      </div>

      {confirmedOrder ? (
        <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-[#DCE8DC] text-[#2F5D50] rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 size={48} />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-bold text-[#7A9E7E] uppercase tracking-wider block">
              COMMANDE DÉMO #{confirmedOrder.number} ENREGISTRÉE
            </span>
            <h1 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase">
              MERCI POUR VOTRE COMMANDE FAMILLE !
            </h1>
            <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed max-w-lg mx-auto">
              Votre commande pour la semaine a bien été enregistrée dans cette démo. Aucun paiement n'a été effectué et aucune donnée n'a été transmise.
            </p>
          </div>

          <div className="bg-[#F3E8D3] p-5 rounded-[4px] border border-[#D9BE96] text-left text-xs space-y-2 max-w-md mx-auto">
            <p><strong>Destinataire :</strong> {confirmedOrder.firstName} {confirmedOrder.lastName} ({confirmedOrder.email})</p>
            <p><strong>Adresse de livraison :</strong> {confirmedOrder.address}, {confirmedOrder.apartment ? `${confirmedOrder.apartment}, ` : ''}{confirmedOrder.city} (Ontario) {confirmedOrder.postalCode}</p>
            <p><strong>Créneau sélectionné :</strong> {confirmedOrder.deliverySlot}</p>
            <p><strong>Préférence de substitution :</strong> {confirmedOrder.substitutionPolicy}</p>
            <p><strong>Mode de paiement :</strong> {confirmedOrder.paymentLabel} (démo)</p>
            <p><strong>Total garanti sans frais caché :</strong> {confirmedOrder.total.toFixed(2)} $ CAD</p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={onOpenAccount}
              className="px-6 py-3 bg-[#2F5D50] text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-all shadow-xs"
            >
              Voir dans mon Espace Famille
            </button>
            <button
              onClick={onNavigateToShop}
              className="px-6 py-3 border-2 border-[#2F5D50] text-[#2F5D50] rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#F3E8D3] transition-all"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
          <div className="w-20 h-20 bg-[#F3E8D3] text-[#2F5D50] rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag size={40} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase">
            VOTRE PANIER EST VIDE
          </h1>
          <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed max-w-lg mx-auto">
            Ajoutez quelques essentiels de la semaine avant de passer à la validation de votre commande.
          </p>
          <button
            onClick={onNavigateToShop}
            className="px-6 py-3 bg-[#2F5D50] text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-all shadow-xs"
          >
            Découvrir l'épicerie essentielle
          </button>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-12">
          <div className="mb-6">
            <span className="text-[10px] font-extrabold tracking-widest text-[#7A9E7E] uppercase block mb-1">
              Validation de la commande
            </span>
            <h1 className="font-serif-custom text-2xl sm:text-3xl font-black text-[#2F5D50] uppercase tracking-wide">
              FINALISER MON PANIER FAMILLE
            </h1>
            <p className="text-xs text-gray-600 mt-1">
              Démo : remplissez les champs pour tester le parcours, sans paiement réel.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT COLUMN: Checkout Form (7 cols) */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Express Checkout */}
              <div className="bg-white p-5 rounded-[4px] border border-gray-200 shadow-2xs space-y-3">
                <h2 className="font-serif-custom text-xs font-bold text-[#2F5D50] uppercase tracking-wider text-center">
                  PAIEMENT EXPRESS (DÉMO)
                </h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      notify(
                        'Shop Pay est indisponible dans cette démo. Utilisez le formulaire ci-dessous.',
                        'info'
                      )
                    }
                    className="py-2.5 px-3 bg-[#5A31F4] text-white font-black text-xs rounded-[4px] hover:opacity-90 transition-opacity cursor-pointer text-center"
                  >
                    Shop Pay
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      notify(
                        'Apple Pay est indisponible dans cette démo. Utilisez le formulaire ci-dessous.',
                        'info'
                      )
                    }
                    className="py-2.5 px-3 bg-black text-white font-black text-xs rounded-[4px] hover:opacity-90 transition-opacity cursor-pointer text-center"
                  >
                    Apple Pay
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      notify(
                        'Google Pay est indisponible dans cette démo. Utilisez le formulaire ci-dessous.',
                        'info'
                      )
                    }
                    className="py-2.5 px-3 bg-white border border-gray-300 text-gray-800 font-black text-xs rounded-[4px] hover:bg-gray-50 transition-colors cursor-pointer text-center"
                  >
                    Google Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('interac');
                      notify('Débit Interac sélectionné (démo, sans transaction).', 'info');
                    }}
                    className="py-2.5 px-3 bg-[#FFC400] text-black font-black text-xs rounded-[4px] hover:opacity-90 transition-opacity cursor-pointer text-center"
                  >
                    Interac
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 text-center leading-relaxed">
                  Démo statique : aucun paiement express n'est connecté.
                </p>

                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-gray-200 w-full" />
                  <span className="bg-white px-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider relative shrink-0">
                    OU COMPLÉTER VOTRE COMMANDE FAMILLE
                  </span>
                </div>
              </div>

              <form onSubmit={handleConfirmOrder} className="space-y-6">
                
                {/* 1. Coordonnées de la famille */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase tracking-wide">
                      COORDONNÉES DE LA FAMILLE
                    </h3>
                    <button
                      type="button"
                      onClick={onOpenAccount}
                      className="text-xs text-[#C96E4B] hover:underline font-bold"
                    >
                      Accéder à mon Espace Famille
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="block font-bold text-[#222222] mb-1">
                        Adresse courriel (pour la confirmation et le suivi) *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#222222] mb-1">
                        Téléphone cellulaire (pour les notifications SMS de livraison) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={newsletter}
                        onChange={(e) => setNewsletter(e.target.checked)}
                        className="accent-[#2F5D50]"
                      />
                      <span className="text-gray-700 font-medium">
                        Recevoir les idées de repas de la semaine et les Coups de pouce TABLÉO
                      </span>
                    </label>
                  </div>
                </div>

                {/* 2. Adresse de livraison en Ontario */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <h3 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase tracking-wide">
                    ADRESSE DE LIVRAISON EN ONTARIO
                  </h3>

                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="block font-bold text-[#222222] mb-1">
                        Pays / Région
                      </label>
                      <select
                        disabled
                        value={countryRegion}
                        className="w-full px-3 py-2 border border-gray-200 rounded-[4px] bg-gray-100 text-gray-700"
                      >
                        <option value="Canada">Canada</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-[#222222] mb-1">
                          Prénom *
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#222222] mb-1">
                          Nom de famille *
                        </label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#222222] mb-1">
                        Adresse civique *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ex. 142 Rue Principale"
                        className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#222222] mb-1">
                        Appartement, unité, code d'entrée ou instructions pour le livreur (facultatif)
                      </label>
                      <input
                        type="text"
                        value={apartment}
                        onChange={(e) => setApartment(e.target.value)}
                        placeholder="Code d'accès, laisser sur le pas de porte..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block font-bold text-[#222222] mb-1">
                          Ville (Ontario) *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#222222] mb-1">
                          Province *
                        </label>
                        <select
                          disabled
                          value={province}
                          className="w-full px-3 py-2 border border-gray-200 rounded-[4px] bg-gray-100 text-gray-700"
                        >
                          <option value="Ontario">Ontario</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-[#222222] mb-1">
                          Code postal *
                        </label>
                        <input
                          type="text"
                          required
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value.toUpperCase())}
                          className="w-full px-3 py-2 border border-gray-300 rounded-[4px] focus:outline-hidden focus:border-[#2F5D50]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Créneau & Préférence de substitution (Engagement transparence) */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h3 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase tracking-wide">
                    CRÉNEAU & PRÉFÉRENCE DE SUBSTITUTION (ENGAGEMENT TRANSPARENCE)
                  </h3>

                  {/* Delivery Slot */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#222222]">
                      Choisissez votre créneau de remise de la semaine :
                    </label>
                    {[
                      "Vendredi après-midi (14h00 – 18h00)",
                      "Samedi matin (09h00 – 13h00)",
                      "Point de retrait partenaire (sans frais de livraison)"
                    ].map((slot) => (
                      <label
                        key={slot}
                        className={`flex items-center gap-3 p-3 rounded-[4px] border cursor-pointer text-xs transition-colors ${
                          deliverySlot === slot
                            ? 'border-2 border-[#2F5D50] bg-[#DCE8DC]/30 font-bold text-[#2F5D50]'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="delivery_slot"
                          checked={deliverySlot === slot}
                          onChange={() => setDeliverySlot(slot)}
                          className="accent-[#2F5D50]"
                        />
                        <Clock size={14} className="text-[#7A9E7E]" />
                        <span>{slot}</span>
                      </label>
                    ))}
                  </div>

                  {/* Substitution policy */}
                  <div className="space-y-2 pt-2">
                    <label className="block text-xs font-bold text-[#222222] flex items-center gap-1.5">
                      <AlertCircle size={14} className="text-[#C96E4B]" />
                      <span>Si un produit venait à manquer chez notre partenaire producteur au moment de la préparation :</span>
                    </label>
                    {[
                      "Me proposer un produit équivalent (validation par SMS/courriel avec mon accord)",
                      "Ne pas remplacer et me rembourser immédiatement ce produit",
                      "Créditer le montant en avoir sur mon prochain panier Famille"
                    ].map((sub) => (
                      <label
                        key={sub}
                        className={`flex items-start gap-3 p-3 rounded-[4px] border cursor-pointer text-xs transition-colors ${
                          substitutionPolicy === sub
                            ? 'border-2 border-[#2F5D50] bg-[#F3E8D3]/50 font-bold text-[#2F5D50]'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="substitution_policy"
                          checked={substitutionPolicy === sub}
                          onChange={() => setSubstitutionPolicy(sub)}
                          className="mt-0.5 accent-[#2F5D50]"
                        />
                        <span className="leading-snug">{sub}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 4. Paiement & Confirmation */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <h3 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase tracking-wide">
                    PAIEMENT & CONFIRMATION
                  </h3>
                  
                  <p className="text-xs text-gray-600">
                    Démo : aucune transaction n'est traitée. Le montant final reste transparent et garanti sans frais cachés après confirmation de disponibilité.
                  </p>

                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`flex-1 py-2 px-3 rounded-[4px] border font-bold text-center transition-colors cursor-pointer ${
                          paymentMethod === 'card'
                            ? 'border-2 border-[#2F5D50] bg-[#F3E8D3] text-[#2F5D50]'
                            : 'border-gray-200 text-gray-700'
                        }`}
                      >
                        Carte bancaire (Visa, MC, Amex)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('interac')}
                        className={`flex-1 py-2 px-3 rounded-[4px] border font-bold text-center transition-colors cursor-pointer ${
                          paymentMethod === 'interac'
                            ? 'border-2 border-[#2F5D50] bg-[#F3E8D3] text-[#2F5D50]'
                            : 'border-gray-200 text-gray-700'
                        }`}
                      >
                        Débit Interac
                      </button>
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="p-3 bg-gray-50 rounded-[4px] border border-gray-200 space-y-2">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-600 mb-1">
                            Numéro de carte
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4242 4242 4242 4242"
                            className="w-full px-3 py-1.5 border border-gray-300 rounded-[3px] bg-white text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Expiration (MM/AA)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/AA"
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-[3px] bg-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Code de sécurité (CVC)
                            </label>
                            <input
                              type="password"
                              inputMode="numeric"
                              autoComplete="off"
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                              placeholder="123"
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-[3px] bg-white text-xs"
                            />
                          </div>
                        </div>
                        <p className="text-[10px] text-[#C96E4B] font-semibold leading-relaxed">
                          Ne saisissez jamais de vraies données bancaires dans cette démo.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit button: background #2F5D50 */}
                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 rounded-[25px] bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldCheck size={18} />
                    <span>VALIDER ET CONFIRMER MON PANIER FAMILLE</span>
                    <span className="bg-black/20 px-2.5 py-0.5 rounded-full text-xs font-black">
                      {total.toFixed(2)} $ CAD
                    </span>
                  </button>
                </div>

              </form>
            </div>

            {/* RIGHT COLUMN: Order Summary (5 cols, summary_background: #F3E8D3) */}
            <div className="lg:col-span-5 bg-[#F3E8D3] p-6 sm:p-8 rounded-[4px] border border-[#D9BE96] shadow-sm space-y-6">
              
              <div>
                <h3 className="font-serif-custom text-base font-bold text-[#2F5D50] uppercase tracking-wide border-b border-[#2F5D50]/20 pb-2">
                  RÉCAPITULATIF DE LA COMMANDE
                </h3>
                
                {/* Status note */}
                <div className="mt-3 p-3 bg-white/70 rounded-[4px] border border-[#7A9E7E]/30 text-[11px] text-[#2F5D50] font-medium leading-relaxed flex items-start gap-2">
                  <ShieldCheck size={16} className="text-[#7A9E7E] shrink-0 mt-0.5" />
                  <span>
                    Statut actuel : Vérification finale auprès de nos partenaires producteurs dès validation.
                  </span>
                </div>
              </div>

              {/* Product items in summary */}
              <div className="space-y-3 divide-y divide-[#D9BE96]">
                {items.map((prod, idx) => (
                  <div key={idx} className="pt-3 first:pt-0 flex items-center gap-3">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-14 h-14 object-cover rounded-[3px] border border-gray-200 bg-white shrink-0"
                    />
                    <div className="flex-1 text-xs">
                      <p className="font-bold text-[#222222] line-clamp-1">{prod.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold text-[#7A9E7E] bg-white px-1.5 py-0.5 rounded-full border border-[#7A9E7E]">
                          {prod.availability}
                        </span>
                        <span className="text-gray-500">Qté : {prod.quantity}</span>
                      </div>
                    </div>
                    <div className="text-right text-xs font-black text-[#2F5D50]">
                      {prod.total_price.toFixed(2)} $
                    </div>
                  </div>
                ))}
              </div>

              {/* Discount Code Form */}
              <form onSubmit={handleApplyDiscount} className="pt-2 space-y-2">
                <div className="flex gap-2">
                  <label htmlFor="discount-code" className="sr-only">
                    Code Coup de pouce
                  </label>
                  <input
                    id="discount-code"
                    type="text"
                    value={discountCode}
                    onChange={(e) => {
                      setDiscountCode(e.target.value);
                      setDiscountError('');
                    }}
                    disabled={discountApplied}
                    placeholder="Code Coup de pouce (ex. TOURNEE10)"
                    className="flex-1 px-3 py-2 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs font-medium text-[#222222] focus:outline-hidden disabled:bg-gray-100 disabled:text-gray-500"
                  />
                  <button
                    type="submit"
                    disabled={discountApplied}
                    className="px-4 py-2 bg-[#2F5D50] text-white rounded-[4px] text-xs font-bold uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {discountApplied ? 'APPLIQUÉ' : 'APPLIQUER'}
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 italic">
                  Codes de démonstration : TOURNEE10 ou COUPDEPOUCE.
                </p>
                {discountError && (
                  <p className="text-[11px] font-bold text-[#C96E4B]" role="alert">
                    {discountError}
                  </p>
                )}
              </form>

              {discountApplied && (
                <div className="p-2 bg-[#DCE8DC] rounded-[3px] text-xs font-bold text-[#2F5D50] flex items-center gap-1.5">
                  <Tag size={13} />
                  <span>Coup de pouce appliqué : -{discountAmount.toFixed(2)} $ CAD</span>
                </div>
              )}

              {/* Financial Breakdown */}
              <div className="border-t border-[#2F5D50]/20 pt-4 space-y-2 text-xs font-medium">
                <div className="flex justify-between text-[#222222]">
                  <span>SOUS-TOTAL DES PRODUITS</span>
                  <span className="font-bold">{subtotal.toFixed(2)} $ CAD</span>
                </div>

                {discountApplied && (
                  <div className="flex justify-between text-[#C96E4B]">
                    <span>AVOIR / COUP DE POUCE</span>
                    <span className="font-bold">-{discountAmount.toFixed(2)} $ CAD</span>
                  </div>
                )}

                <div className="flex justify-between text-[#222222]">
                  <span>FRAIS DE LIVRAISON PLANIFIÉE (ANNONCÉS CLAIREMENT)</span>
                  <span className="font-bold">{shippingFee.toFixed(2)} $ CAD</span>
                </div>

                <div className="flex justify-between text-gray-500 text-[11px]">
                  <span>TAXES APPLICABLES EN ONTARIO (TVH / Produits de base détaxés)</span>
                  <span className="italic">0,00 $ (détaxé)</span>
                </div>

                {/* Total Transparent CAD */}
                <div className="border-t-2 border-[#2F5D50] pt-3 flex justify-between items-baseline text-[#2F5D50]">
                  <div>
                    <span className="text-base font-black uppercase block">
                      TOTAL TRANSPARENT
                    </span>
                    <span className="text-[10px] text-gray-500">Devise : CAD $</span>
                  </div>
                  <span className="text-2xl font-black text-[#C96E4B]">
                    {total.toFixed(2)} $ CAD
                  </span>
                </div>
              </div>

              {/* Reassurance bullet */}
              <div className="pt-2 text-[11px] text-[#2F5D50] space-y-1">
                <p className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck size={14} className="text-[#7A9E7E]" />
                  <span>Aucun prélèvement avant validation des stocks partenaires.</span>
                </p>
                <p className="text-gray-600">
                  Besoin d'aide ? Julien est joignable au (613) 555-0144.
                </p>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
