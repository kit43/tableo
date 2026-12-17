import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem } from '../types';
import { getCartLineTotal, getCartSubtotal } from '../utils/cart';
import { useDialogBehavior } from '../hooks/useDialogBehavior';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (lineId: string, newQty: number) => void;
  onRemoveItem: (lineId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  useDialogBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const subtotal = getCartSubtotal(cart);
  const deliveryFee = subtotal > 0 ? 5.00 : 0;
  const total = subtotal + deliveryFee;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex justify-end bg-black/50 transition-opacity backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-slide-in-right"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onClick={(event) => event.stopPropagation()}
      >
        
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-[#2F5D50]/15 flex items-center justify-between bg-[#F3E8D3]/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-[#2F5D50]" size={22} />
            <div>
              <h3
                id="cart-title"
                className="text-lg font-bold text-[#2F5D50] uppercase tracking-wide"
              >
                MON PANIER FAMILLE
              </h3>
              <p className="text-[11px] text-[#7A9E7E] font-bold">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} articles sélectionnés
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-black hover:bg-black/5 rounded-full transition-colors"
            aria-label="Fermer le panier"
          >
            <X size={20} />
          </button>
        </div>

        {/* Reassurance Banner */}
        <div className="bg-[#DCE8DC] px-4 py-2 border-b border-[#7A9E7E]/30 flex items-center gap-2 text-[11px] text-[#2F5D50] font-semibold">
          <ShieldCheck size={16} className="text-[#2F5D50] shrink-0" />
          <span>Vérification finale auprès des producteurs partenaires dès validation.</span>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-[#F3E8D3] rounded-full flex items-center justify-center mx-auto mb-4 text-[#2F5D50]">
                <ShoppingBag size={28} />
              </div>
              <p className="text-lg font-bold text-[#2F5D50] uppercase mb-1">
                VOTRE PANIER EST VIDE
              </p>
              <p className="text-xs text-gray-600 mb-6">
                Découvrez notre sélection essentielle du quotidien, choisie auprès de nos partenaires en Ontario.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-[#2F5D50] text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#2F5D50]/90 transition-all"
              >
                DÉCOUVRIR L'ÉPICERIE
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.lineId}
                className="flex gap-3 p-3 bg-white rounded-md border border-gray-200 shadow-2xs hover:border-[#7A9E7E] transition-colors"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-18 h-18 object-cover rounded-sm shrink-0 bg-gray-50"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-xs text-[#222222] line-clamp-1 uppercase">
                        {item.product.name}
                      </h4>
                      <p className="text-[10px] text-[#7A9E7E] font-bold">
                        {item.product.availability_status}
                      </p>
                      {item.selectedFormat && (
                        <p className="text-[10px] text-gray-600 font-semibold mt-0.5">
                          {item.selectedFormat}
                        </p>
                      )}
                      {item.frequency === 'weekly_reminder' && (
                        <p className="text-[10px] text-[#C96E4B] font-semibold mt-0.5">
                          Rappel hebdomadaire demandé
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.lineId)}
                      className="text-gray-400 hover:text-[#C96E4B] transition-colors p-1"
                      title="Retirer le produit"
                      aria-label={`Retirer ${item.product.name} du panier`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-gray-300 rounded-full px-2 py-0.5 bg-gray-50">
                      <button
                        onClick={() => onUpdateQuantity(item.lineId, item.quantity - 1)}
                        className="text-gray-600 hover:text-black p-0.5"
                        aria-label={`Réduire la quantité de ${item.product.name}`}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold px-2 text-[#222222]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.lineId, item.quantity + 1)}
                        className="text-gray-600 hover:text-black p-0.5"
                        aria-label={`Augmenter la quantité de ${item.product.name}`}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-extrabold text-[#2F5D50]">
                        {getCartLineTotal(item).toFixed(2)} $ CAD
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer with Totals and Action */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#2F5D50]/15 bg-[#F3E8D3]/30 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#222222]/80">
                <span>Sous-total des produits</span>
                <span className="font-semibold">{subtotal.toFixed(2)} $ CAD</span>
              </div>
              <div className="flex justify-between text-[#222222]/80">
                <span>Livraison planifiée en Ontario</span>
                <span className="font-semibold">{deliveryFee.toFixed(2)} $ CAD</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7A9E7E] italic">
                <span>Taxes TVH (aliments de base détaxés)</span>
                <span>0,00 $</span>
              </div>
              <div className="pt-2 border-t border-[#2F5D50]/20 flex justify-between items-center text-sm font-extrabold text-[#2F5D50]">
                <span>TOTAL TRANSPARENT</span>
                <span className="text-base text-[#C96E4B]">{total.toFixed(2)} $ CAD</span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full py-3 px-4 rounded-full bg-[#2F5D50] hover:bg-[#2F5D50]/90 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>COMMANDER MON PANIER FAMILLE</span>
              <ArrowRight size={15} />
            </button>

            <button
              onClick={onClose}
              className="w-full text-center text-[11px] text-[#2F5D50] font-bold hover:underline"
            >
              Continuer mes achats
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
