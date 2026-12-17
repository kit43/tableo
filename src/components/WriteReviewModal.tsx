import React, { useState } from 'react';
import { X, Star, CheckCircle, ShieldCheck } from 'lucide-react';
import { CustomerReview } from '../types';
import { useDialogBehavior } from '../hooks/useDialogBehavior';

interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (review: Omit<CustomerReview, 'id' | 'date'>) => void;
}

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  isOpen,
  onClose,
  onSubmitReview,
}) => {
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [product, setProduct] = useState('Panier Essentiel de la Semaine');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useDialogBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (author.trim() && comment.trim()) {
      onSubmitReview({
        author,
        location: location.trim() ? `${location} (Ontario)` : 'Ontario',
        rating,
        verified: true,
        product,
        comment: `« ${comment} »`,
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
        setAuthor('');
        setLocation('');
        setComment('');
      }, 1800);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-modal-in bg-white rounded-lg max-w-lg w-full p-6 shadow-2xl relative border-t-4 border-[#2F5D50]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        onClick={(event) => event.stopPropagation()}
      >
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-black p-1"
          aria-label="Fermer le formulaire d'avis"
        >
          <X size={20} />
        </button>

        <div className="mb-4">
          <span className="text-[10px] font-bold tracking-wider text-[#7A9E7E] uppercase block">
            ÉCOUTE & CO-CONSTRUCTION
          </span>
          <h3
            id="review-title"
            className="font-serif-custom text-xl font-bold text-[#2F5D50] uppercase"
          >
            PARTAGER UN RETOUR D'EXPÉRIENCE
          </h3>
          <p className="text-xs text-gray-600 mt-1">
            Votre retour aide directement nos partenaires producteurs et les autres familles d'Ontario.
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle className="mx-auto text-[#2F5D50]" size={42} />
            <p className="font-serif-custom text-lg font-bold text-[#2F5D50] uppercase">
              MERCI POUR VOTRE RETOUR FAMILLE !
            </p>
            <p className="text-xs text-gray-600">
              Votre témoignage a bien été ajouté avec le badge Famille fondatrice vérifiée.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Stars Selector */}
            <div>
              <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                Note globale
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform"
                    aria-label={`Donner ${star} étoile${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={24}
                      className={
                        star <= rating
                          ? 'fill-[#D9A441] text-[#D9A441]'
                          : 'text-gray-300'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Author Name */}
            <div>
              <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                Nom ou prénom de votre famille *
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex. Céline & Thomas B."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-hidden focus:border-[#2F5D50]"
              />
            </div>

            {/* Location in Ontario */}
            <div>
              <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                Ville ou quartier en Ontario
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex. Ottawa, Toronto, London, Kingston..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-hidden focus:border-[#2F5D50]"
              />
            </div>

            {/* Product selection */}
            <div>
              <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                Produit concerné
              </label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-hidden focus:border-[#2F5D50] bg-white"
              >
                <option value="Panier Essentiel de la Semaine">Panier Essentiel de la Semaine</option>
                <option value="Œufs Frais de Ferme d'Ontario">Œufs Frais de Ferme d'Ontario</option>
                <option value="Volaille Fermière (Découpes Familiales)">Volaille Fermière (Découpes Familiales)</option>
                <option value="Riz Jasmin Parfumé Format Familial">Riz Jasmin Parfumé Format Familial</option>
                <option value="Pack Collations d'École (Sans Arachides)">Pack Collations d'École (Sans Arachides)</option>
                <option value="Sac de Légumes Racines">Sac de Légumes Racines</option>
              </select>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block font-bold text-[#2F5D50] uppercase mb-1">
                Votre retour sur le gain de temps et la qualité des produits *
              </label>
              <textarea
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Racontez comment TABLÉO vous a aidé dans l'organisation de vos repas de la semaine..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-hidden focus:border-[#2F5D50]"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#7A9E7E] font-semibold">
              <ShieldCheck size={16} />
              <span>Attribution automatique du badge Famille fondatrice vérifiée (Ontario)</span>
            </div>

            {/* Submit */}
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-full font-bold uppercase text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#2F5D50] text-white rounded-full font-bold uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-colors shadow-xs"
              >
                PUBLIER MON RETOUR
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
