import { useLayoutEffect } from 'react';

/**
 * Révèle une seule fois les sections visibles au scroll.
 * Le sélecteur reste limité à `main section` pour ne jamais gêner l'admin
 * ni les cartes qui ont leur propre animation d'entrée.
 */
export const useScrollReveal = (pageKey: string, enabled = true) => {
  useLayoutEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section')
    );

    if (sections.length === 0) return;

    sections.forEach((section) => {
      section.setAttribute('data-reveal', '');
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) {
        section.classList.add('is-revealed');
      } else {
        observer.observe(section);
      }
    });

    return () => observer.disconnect();
  }, [pageKey, enabled]);
};
