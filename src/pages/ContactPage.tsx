import React, { useState } from 'react';
import { Mail, CheckCircle2, Phone, MapPin, MessageSquare, Sparkles, Eye, Type } from 'lucide-react';

interface ContactPageProps {
  onNavigateToShop: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = () => {
  const [familyName, setFamilyName] = useState('');
  const [email, setEmail] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [topic, setTopic] = useState('Question sur ma commande de la semaine');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Accessibility state
  const [fontSizeLarge, setFontSizeLarge] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (familyName && email && message) {
      setSubmitted(true);
      window.scrollTo({ top: 150, behavior: 'smooth' });
    }
  };

  return (
    <div className={`bg-white transition-colors ${highContrast ? 'contrast-125' : ''}`}>
      <div className={`max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-12 space-y-8 ${fontSizeLarge ? 'text-base' : 'text-xs'}`}>
        
        {/* Promotional Badge */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="px-3 py-1 bg-[#D9A441] text-white font-extrabold text-[11px] tracking-wider uppercase rounded-full shadow-2xs flex items-center gap-1.5">
            <Sparkles size={13} />
            <span>COUP DE POUCE DE LA SEMAINE</span>
          </span>

          {/* Accessibility widget */}
          <div className="flex items-center gap-2 bg-[#F3E8D3] px-3 py-1 rounded-full border border-[#2F5D50]/20 text-[11px] font-bold text-[#2F5D50]">
            <span className="hidden sm:inline">Accessibilité & Affichage Mobile :</span>
            <button
              onClick={() => setFontSizeLarge(!fontSizeLarge)}
              className="px-2 py-0.5 rounded bg-white hover:bg-gray-100 flex items-center gap-1 transition-colors"
              title="Ajuster la taille du texte"
            >
              <Type size={12} />
              <span>{fontSizeLarge ? 'Texte Normal' : 'Grand Texte'}</span>
            </button>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className="px-2 py-0.5 rounded bg-white hover:bg-gray-100 flex items-center gap-1 transition-colors"
              title="Basculer le contraste"
            >
              <Eye size={12} />
              <span>{highContrast ? 'Contraste Standard' : 'Haut Contraste'}</span>
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-serif-custom text-2xl sm:text-3xl md:text-4xl font-black text-[#2F5D50] uppercase tracking-wide leading-tight">
            CONTACTER L'ÉQUIPE D'ACCOMPAGNEMENT
          </h1>
          <p className="text-xs sm:text-sm text-[#222222]/85 mt-2 leading-relaxed">
            Une question sur votre panier, besoin d'un conseil produit ou envie de partager un retour d'expérience ? Notre équipe vous répond rapidement et humainement.
          </p>
        </div>

        {/* Grid: Form on Left (7 cols), Direct Contact info on Right (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#F3E8D3]/40 p-6 sm:p-8 rounded-[4px] border border-[#D9BE96] shadow-xs">
            {submitted ? (
              <div className="text-center py-12 space-y-4 animate-fade-in">
                <CheckCircle2 className="mx-auto text-[#2F5D50]" size={48} />
                <h3 className="font-serif-custom text-2xl font-bold text-[#2F5D50] uppercase">
                  MESSAGE BIEN REÇU !
                </h3>
                <p className="text-xs sm:text-sm text-[#222222]/85 leading-relaxed max-w-md mx-auto">
                  Merci <strong>{familyName}</strong>. Votre demande concernant <em>« {topic} »</em> a bien été enregistrée dans cette démo. Aucun message n'a réellement été envoyé : dans la version connectée, l'Équipe d'accompagnement répondrait à <strong>{email}</strong> sous 2 heures ouvrées.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="px-6 py-2.5 bg-[#2F5D50] text-white rounded-full font-bold text-xs uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-all"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* 1. family_name */}
                <div>
                  <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                    Quel est votre nom (ou le nom de votre famille) ? *
                  </label>
                  <input
                    type="text"
                    required
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="Ex. Famille Martin ou Céline Tremblay"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs focus:outline-hidden focus:border-[#2F5D50]"
                  />
                </div>

                {/* 2. email */}
                <div>
                  <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                    Quelle est votre adresse courriel ? *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="courriel@famille.ca"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs focus:outline-hidden focus:border-[#2F5D50]"
                  />
                </div>

                {/* 3. postal_code */}
                <div>
                  <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                    Votre code postal en Ontario (pour vérifier votre zone de livraison)
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value.toUpperCase())}
                    placeholder="Ex. K1N 6N5 ou M5V 2T6"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs focus:outline-hidden focus:border-[#2F5D50]"
                  />
                </div>

                {/* 4. topic */}
                <div>
                  <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                    Comment pouvons-nous vous aider ? *
                  </label>
                  <select
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs font-medium text-[#222222] focus:outline-hidden focus:border-[#2F5D50]"
                  >
                    <option value="Question sur ma commande de la semaine">
                      Question sur ma commande de la semaine
                    </option>
                    <option value="Rejoindre la tournée de la semaine (places limitées par quartier)">
                      Rejoindre la tournée de la semaine (places limitées par quartier)
                    </option>
                    <option value="Partager un retour d'expérience (suggestion ou problème)">
                      Partager un retour d'expérience (suggestion ou problème)
                    </option>
                    <option value="Devenir Partenaire Producteur en Ontario">
                      Devenir Partenaire Producteur en Ontario
                    </option>
                    <option value="Programme DBA – Digital Brand Ambassador">
                      Programme DBA – Digital Brand Ambassador
                    </option>
                  </select>
                </div>

                {/* 5. message */}
                <div>
                  <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                    Votre message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Expliquez-nous votre situation, vos questions sur les formats, vos suggestions ou vos allergies familiales..."
                    className="w-full px-3.5 py-2.5 bg-white border border-[#2F5D50]/30 rounded-[4px] text-xs focus:outline-hidden focus:border-[#2F5D50]"
                  />
                </div>

                {/* Submit button: background #2F5D50, text_color #FFFFFF */}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-[25px] bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <Mail size={15} />
                  <span>ENVOYER À L'ÉQUIPE D'ACCOMPAGNEMENT</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Direct Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="bg-[#DCE8DC] p-6 rounded-[4px] border border-[#7A9E7E]/40 space-y-3">
              <h3 className="font-serif-custom text-base font-bold text-[#2F5D50] uppercase tracking-wide">
                L'ENGAGEMENT HUMAIN TABLÉO
              </h3>
              <p className="text-xs text-[#222222]/85 leading-relaxed">
                Pas de robots impersonnels ni de serveurs vocaux interminables. Chez TABLÉO, chaque famille est suivie par un membre dévoué de notre équipe d'accompagnement en Ontario.
              </p>
              <div className="pt-2 border-t border-[#7A9E7E]/30 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#2F5D50] font-semibold">
                  <Phone size={15} className="text-[#C96E4B]" />
                  <span>Assistance téléphonique / SMS : <strong>(613) 555-0144</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#2F5D50] font-semibold">
                  <Mail size={15} className="text-[#C96E4B]" />
                  <span>Courriel direct : <strong>famille@tableo.ca</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#2F5D50] font-semibold">
                  <MapPin size={15} className="text-[#C96E4B]" />
                  <span>Zone de livraison : Ottawa & Grand Toronto, Ontario</span>
                </div>
              </div>
            </div>

            <div className="bg-[#F9E3A0] p-6 rounded-[4px] border border-[#D9BE96] space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#2F5D50] block">
                PARTENAIRES PRODUCTEURS
              </span>
              <h4 className="font-serif-custom text-sm font-bold text-[#2F5D50] uppercase">
                VOUS ÊTES PRODUCTEUR EN ONTARIO ?
              </h4>
              <p className="text-xs text-[#222222]/85 leading-relaxed">
                Nous recherchons des fermes, maraîchers et transformateurs locaux respectueux de la terre et de la qualité pour élargir notre offre lors des prochaines phases.
              </p>
              <div className="pt-1">
                <span className="text-xs font-bold text-[#2F5D50]">
                  Sélectionnez « Devenir Partenaire Producteur » dans le formulaire ci-contre.
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-[4px] border border-gray-200 shadow-2xs space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#2F5D50] font-bold uppercase">
                <MessageSquare size={16} className="text-[#7A9E7E]" />
                <span>Horaires d'accompagnement</span>
              </div>
              <p className="text-gray-600">
                Du lundi au mercredi : 08h00 – 20h00 (clôture des commandes)<br />
                Jeudi au samedi : 08h00 – 19h00 (suivi des livraisons)
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
