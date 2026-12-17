import React from 'react';
import { ArrowLeft, Clock, Share2, Sparkles, Users } from 'lucide-react';
import { ArticleItem } from '../types';
import { useToast } from '../components/ToastProvider';

interface ArticlePageProps {
  article: ArticleItem;
  onBack: () => void;
  onAddProductsToCart: () => void;
}

export const ArticlePage: React.FC<ArticlePageProps> = ({
  article,
  onBack,
  onAddProductsToCart,
}) => {
  const notify = useToast();

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Lien de la fiche recette copié.', 'success');
    } catch {
      notify("La copie automatique n'est pas disponible dans ce navigateur.", 'error');
    }
  };

  return (
    <article className="bg-white pb-16">
      <div className="relative h-[320px] sm:h-[420px] overflow-hidden">
        <img
          src={article.image_url}
          alt={article.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-between px-4 py-6 sm:px-6 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#2F5D50] hover:bg-white"
          >
            <ArrowLeft size={13} />
            Toutes les recettes
          </button>
          <div className="max-w-3xl">
            <span
              className="inline-flex rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: article.category_color }}
            >
              {article.category}
            </span>
            <h1 className="mt-2 font-serif-custom text-2xl font-black uppercase leading-tight text-white sm:text-4xl">
              {article.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-[10px] font-bold text-white/90">
              {article.prepTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} className="text-[#F9E3A0]" />
                  {article.prepTime}
                </span>
              )}
              {article.servings && (
                <span className="inline-flex items-center gap-1.5">
                  <Users size={13} className="text-[#F9E3A0]" />
                  {article.servings}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 md:px-8">
        <p className="border-l-4 border-[#C96E4B] pl-4 text-sm font-medium italic text-[#222222]">
          {article.summary}
        </p>

        <div className="mt-6 space-y-4">
          {article.content.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-[#222222]/90">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-6 rounded-[4px] border border-[#7A9E7E]/30 bg-[#DCE8DC]/50 p-4">
          <h2 className="font-serif-custom text-base font-black uppercase text-[#2F5D50]">
            Les conseils de la famille TABLÉO
          </h2>
          <ul className="mt-2 space-y-2">
            {article.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-[#222222]/85">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-[#C96E4B]" />
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-[#2F5D50]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F5D50] hover:text-[#C96E4B]"
          >
            <Share2 size={14} />
            Partager à une famille amie
          </button>
          <button
            type="button"
            onClick={onAddProductsToCart}
            className="inline-flex items-center justify-center rounded-[25px] bg-[#2F5D50] px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-[#2F5D50]/90"
          >
            Ajouter les essentiels au panier
          </button>
        </div>
      </div>
    </article>
  );
};
