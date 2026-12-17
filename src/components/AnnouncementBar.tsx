import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Lang } from '../app/routes';
import {
  ANNOUNCEMENTS_UPDATED_EVENT,
  Announcement,
  AnnouncementTone,
  getActiveAnnouncements,
  loadAnnouncements,
} from '../data/announcements';
import { authApiBaseUrl } from '../lib/auth-client';

const TONE_CLASSES: Record<AnnouncementTone, string> = {
  info: 'bg-[#7A9E7E] text-white',
  promo: 'bg-[#C96E4B] text-white',
  alert: 'bg-[#71320F] text-white',
};

const AUTOPLAY_DELAY = 7000;

interface AnnouncementBarProps {
  lang: Lang;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ lang }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>(loadAnnouncements);
  const [remoteAnnouncements, setRemoteAnnouncements] = useState<
    Announcement[] | null
  >(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => setAnnouncements(loadAnnouncements());
    window.addEventListener(ANNOUNCEMENTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(ANNOUNCEMENTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${authApiBaseUrl}/api/announcements?lang=${lang}`, {
      credentials: 'include',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('API');
        const data = (await response.json()) as {
          items: Array<{
            id: string;
            tone: AnnouncementTone;
            order: number;
            message: string;
            link?: { label: string; href: string };
          }>;
        };

        if (!active) return;
        setRemoteAnnouncements(
          data.items.map((item) => ({
            id: item.id,
            message: { fr: item.message, en: item.message },
            link: item.link
              ? {
                  label: { fr: item.link.label, en: item.link.label },
                  href: { fr: item.link.href, en: item.link.href },
                }
              : undefined,
            audience: 'all',
            active: true,
            startAt: '',
            endAt: '',
            order: item.order,
            tone: item.tone,
          }))
        );
      })
      .catch(() => {
        if (active) setRemoteAnnouncements(null);
      });

    return () => {
      active = false;
    };
  }, [lang]);

  const activeAnnouncements = useMemo(
    () =>
      remoteAnnouncements !== null
        ? remoteAnnouncements
        : getActiveAnnouncements(lang, announcements),
    [remoteAnnouncements, announcements, lang]
  );

  useEffect(() => {
    setIndex(0);
  }, [lang, activeAnnouncements.length]);

  useEffect(() => {
    if (activeAnnouncements.length <= 1 || paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((current) => (current + 1) % activeAnnouncements.length);
      }
    }, AUTOPLAY_DELAY);

    return () => window.clearInterval(timer);
  }, [activeAnnouncements.length, paused, reducedMotion]);

  if (activeAnnouncements.length === 0) return null;

  const safeIndex = Math.min(index, activeAnnouncements.length - 1);
  const current = activeAnnouncements[safeIndex];
  const labels =
    lang === 'en'
      ? {
          region: 'TABLÉO announcements',
          previous: 'Previous announcement',
          next: 'Next announcement',
          show: (position: number) => `Show announcement ${position}`,
        }
      : {
          region: 'Annonces TABLÉO',
          previous: 'Annonce précédente',
          next: 'Annonce suivante',
          show: (position: number) => `Afficher l'annonce ${position}`,
        };

  const go = (direction: number) => {
    setIndex(
      (currentIndex) =>
        (currentIndex + direction + activeAnnouncements.length) %
        activeAnnouncements.length
    );
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={labels.region}
      className={`relative flex min-h-[34px] items-center justify-center px-9 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 sm:text-[11px] ${TONE_CLASSES[current.tone]}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setPaused(false);
        }
      }}
    >
      {activeAnnouncements.length > 1 && (
        <button
          type="button"
          onClick={() => go(-1)}
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
          aria-label={labels.previous}
        >
          <ChevronLeft size={14} />
        </button>
      )}

      <div className="w-full max-w-5xl overflow-hidden">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {activeAnnouncements.map((announcement) => {
            const slideMessage = announcement.message[lang] || announcement.message.fr;
            const slideLabel =
              announcement.link?.label[lang] || announcement.link?.label.fr;
            const slideHref =
              announcement.link?.href[lang] || announcement.link?.href.fr;
            const slideExternal = slideHref
              ? /^https?:\/\//.test(slideHref)
              : false;

            return (
              <div
                key={announcement.id}
                className="flex w-full shrink-0 items-center justify-center gap-2 px-2 text-center"
              >
                <span className="line-clamp-1">{slideMessage}</span>
                {slideHref && slideLabel && (
                  <>
                    {slideExternal ? (
                      <a
                        href={slideHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-[#F9E3A0] hover:text-white"
                      >
                        <span className="underline underline-offset-2">{slideLabel}</span>
                        <ArrowRight size={12} />
                      </a>
                    ) : (
                      <Link
                        to={slideHref}
                        className="inline-flex shrink-0 items-center gap-1 text-[#F9E3A0] hover:text-white"
                        onClick={() => setPaused(false)}
                      >
                        <span className="underline underline-offset-2">{slideLabel}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {activeAnnouncements.length > 1 && (
        <>
          <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-1">
            {activeAnnouncements.map((announcement, slideIndex) => (
              <button
                key={announcement.id}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={labels.show(slideIndex + 1)}
                aria-current={slideIndex === safeIndex ? 'true' : undefined}
                className={`h-1 w-1 rounded-full transition-all ${
                  slideIndex === safeIndex ? 'w-3 bg-white' : 'bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
            aria-label={labels.next}
          >
            <ChevronRight size={14} />
          </button>
        </>
      )}
    </div>
  );
};
