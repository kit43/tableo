import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
} from '../components/AdminUI';
import type {
  AnnouncementAudience,
  AnnouncementTone,
} from '../../data/announcements';
import {
  AdminAnnouncement,
  deleteAdminAnnouncement,
  loadAdminAnnouncements,
  saveAdminAnnouncement,
} from '../../lib/admin-api';
import { useToast } from '../../components/ToastProvider';

const TONE_STYLES: Record<
  AnnouncementTone,
  { bar: string; badge: 'info' | 'warning' | 'danger' }
> = {
  info: { bar: 'bg-[#7A9E7E] text-white', badge: 'info' },
  promo: { bar: 'bg-[#C96E4B] text-white', badge: 'warning' },
  alert: { bar: 'bg-[#71320F] text-white', badge: 'danger' },
};

const AUDIENCE_LABELS: Record<AnnouncementAudience, string> = {
  all: 'FR + EN',
  fr: 'Français',
  en: 'English',
};

const emptyAnnouncement = (order: number): AdminAnnouncement => ({
  id: `announcement-${Date.now()}`,
  message: { fr: '', en: '' },
  audience: 'all',
  active: false,
  startAt: '',
  endAt: '',
  order,
  tone: 'info',
});

export const AnnouncementsPanel: React.FC = () => {
  const notify = useToast();
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [editing, setEditing] = useState<AdminAnnouncement | null>(null);
  const [previewLang, setPreviewLang] = useState<'fr' | 'en'>('fr');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      setAnnouncements(await loadAdminAnnouncements());
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const sorted = useMemo(
    () => [...announcements].sort((a, b) => a.order - b.order),
    [announcements]
  );

  const startCreate = () => {
    const maxOrder = announcements.reduce(
      (max, announcement) => Math.max(max, announcement.order),
      0
    );
    setEditing(emptyAnnouncement(maxOrder + 1));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    if (!editing.message.fr.trim() || !editing.message.en.trim()) {
      notify('Les messages FR et EN sont obligatoires.', 'error');
      return;
    }

    const hasAnyLink = Boolean(
      editing.link?.label.fr.trim() ||
        editing.link?.label.en.trim() ||
        editing.link?.href.fr.trim() ||
        editing.link?.href.en.trim()
    );

    if (hasAnyLink) {
      const link = editing.link;
      if (
        !link ||
        !link.label.fr.trim() ||
        !link.label.en.trim() ||
        !link.href.fr.trim() ||
        !link.href.en.trim()
      ) {
        notify(
          'Complétez les libellés et URLs de lien dans les deux langues.',
          'error'
        );
        return;
      }
    }

    const cleaned: AdminAnnouncement = {
      ...editing,
      message: {
        fr: editing.message.fr.trim(),
        en: editing.message.en.trim(),
      },
      link: hasAnyLink ? editing.link : undefined,
      order: Number.isFinite(editing.order) ? editing.order : 1,
    };

    const exists = announcements.some(
      (announcement) => announcement.id === cleaned.id
    );

    setBusy(true);
    try {
      await saveAdminAnnouncement(cleaned);
      setEditing(null);
      await refresh();
      notify(exists ? 'Annonce mise à jour.' : 'Annonce créée.', 'success');
    } catch {
      notify("Enregistrement de l'annonce impossible.", 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (id: string) => {
    const announcement = announcements.find((item) => item.id === id);
    if (!announcement) return;
    setBusy(true);
    try {
      await saveAdminAnnouncement({
        ...announcement,
        active: !announcement.active,
      });
      await refresh();
      notify("Statut de l'annonce mis à jour.", 'success');
    } catch {
      notify('Mise à jour impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setBusy(true);
    try {
      await deleteAdminAnnouncement(id);
      if (editing?.id === id) setEditing(null);
      await refresh();
      notify('Annonce supprimée.', 'success');
    } catch {
      notify('Suppression impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const duplicate = async (announcement: AdminAnnouncement) => {
    const copy: AdminAnnouncement = {
      ...announcement,
      id: `announcement-${Date.now()}`,
      active: false,
      order: announcement.order + 1,
      message: { ...announcement.message },
      link: announcement.link
        ? {
            label: { ...announcement.link.label },
            href: { ...announcement.link.href },
          }
        : undefined,
    };

    setBusy(true);
    try {
      await saveAdminAnnouncement(copy);
      await refresh();
      notify('Annonce dupliquée en pause.', 'success');
    } catch {
      notify('Duplication impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const move = async (id: string, direction: -1 | 1) => {
    const index = sorted.findIndex((announcement) => announcement.id === id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) return;

    const reordered = [...sorted];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const next = reordered.map((announcement, position) => ({
      ...announcement,
      order: position + 1,
    }));

    setBusy(true);
    try {
      await Promise.all(next.map(saveAdminAnnouncement));
      await refresh();
      notify('Ordre du carrousel mis à jour.', 'success');
    } catch {
      notify('Réorganisation impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const preview =
    editing ?? sorted.find((announcement) => announcement.active) ?? sorted[0];
  const activeCount = announcements.filter(
    (announcement) => announcement.active
  ).length;

  const updateEditing = <K extends keyof AdminAnnouncement>(
    field: K,
    value: AdminAnnouncement[K]
  ) => {
    setEditing((current) => (current ? { ...current, [field]: value } : current));
  };

  const updateMessage = (lang: 'fr' | 'en', value: string) => {
    setEditing((current) =>
      current
        ? { ...current, message: { ...current.message, [lang]: value } }
        : current
    );
  };

  const updateLink = (
    field: 'label' | 'href',
    lang: 'fr' | 'en',
    value: string
  ) => {
    setEditing((current) => {
      if (!current) return current;
      const link = current.link ?? {
        label: { fr: '', en: '' },
        href: { fr: '', en: '' },
      };
      return {
        ...current,
        link: {
          ...link,
          [field]: { ...link[field], [lang]: value },
        },
      };
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Annonces actives
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{activeCount}</p>
          <p className="text-[10px] text-gray-500">Rotation limitée à 4 maximum</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Total au dossier
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">
            {announcements.length}
          </p>
          <p className="text-[10px] text-gray-500">
            Actives, planifiées ou en pause
          </p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Source
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">Neon</p>
          <p className="text-[10px] text-gray-500">
            Synchronisé via l'API, rotation 7 s
          </p>
        </AdminCard>
      </div>

      <AdminCard
        title="Aperçu de la barre d'annonce"
        subtitle="Rendu desktop/mobile, ton de couleur et lien cliquable."
        action={
          <div className="flex items-center gap-1 rounded-full border border-[#2F5D50]/20 p-0.5">
            {(['fr', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setPreviewLang(code)}
                className={`rounded-full px-2.5 py-1 text-[8px] font-bold uppercase ${
                  previewLang === code
                    ? 'bg-[#2F5D50] text-white'
                    : 'text-[#2F5D50]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        }
      >
        {preview ? (
          <div
            className={`flex min-h-[40px] items-center justify-center gap-2 rounded-[3px] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-wider ${TONE_STYLES[preview.tone].bar}`}
          >
            <span>{preview.message[previewLang] || preview.message.fr}</span>
            {preview.link?.href[previewLang] &&
              preview.link?.label[previewLang] && (
                <span className="inline-flex items-center gap-1 text-[#F9E3A0] underline underline-offset-2">
                  <Link2 size={11} />
                  {preview.link.label[previewLang]}
                </span>
              )}
          </div>
        ) : (
          <p className="rounded-[3px] bg-[#F9F8F6] p-4 text-center text-[10px] text-gray-500">
            {loading
              ? 'Chargement des annonces…'
              : "Aucune annonce. Créez la première ci-dessous."}
          </p>
        )}
        <p className="mt-2 flex items-center gap-1 text-[9px] text-gray-500">
          <Eye size={11} />
          La barre finale s'affiche uniquement si l'annonce est active et dans sa
          plage de dates.
        </p>
      </AdminCard>

      <AdminCard
        title="Annonces du bandeau"
        subtitle="Carrousel affiché en haut du site famille."
        action={
          <button type="button" onClick={startCreate} className={adminPrimaryButton}>
            <Plus size={12} />
            Nouvelle annonce
          </button>
        }
      >
        {loadError && (
          <p className="mb-3 rounded-[4px] border border-[#C96E4B]/40 bg-[#F5D0C1]/40 p-3 text-[10px] font-semibold text-[#8A3C22]">
            Impossible de charger les annonces depuis Neon. Vérifiez la connexion
            admin et l'API.
          </p>
        )}

        <div className="space-y-2">
          {sorted.map((announcement, index) => (
            <div
              key={announcement.id}
              className="rounded-[4px] border border-[#2F5D50]/10 bg-white p-3"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AdminBadge tone={TONE_STYLES[announcement.tone].badge}>
                      {announcement.tone}
                    </AdminBadge>
                    <AdminBadge tone="neutral">
                      {AUDIENCE_LABELS[announcement.audience]}
                    </AdminBadge>
                    <AdminBadge tone={announcement.active ? 'success' : 'neutral'}>
                      {announcement.active ? 'Active' : 'En pause'}
                    </AdminBadge>
                    <span className="text-[8px] uppercase tracking-wider text-gray-400">
                      Ordre {announcement.order}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-[#222222]">
                    {announcement.message.fr}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    {announcement.message.en}
                  </p>
                  {announcement.link?.href.fr && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[9px] text-[#2F5D50]">
                      <Link2 size={10} />
                      {announcement.link.label.fr} → {announcement.link.href.fr}
                    </p>
                  )}
                  {(announcement.startAt || announcement.endAt) && (
                    <p className="mt-1 text-[9px] text-gray-400">
                      {announcement.startAt || '—'} → {announcement.endAt || '—'}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void move(announcement.id, -1)}
                    disabled={busy || index === 0}
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3] disabled:opacity-30"
                    aria-label="Monter l'annonce"
                  >
                    <ArrowUp size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void move(announcement.id, 1)}
                    disabled={busy || index === sorted.length - 1}
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3] disabled:opacity-30"
                    aria-label="Descendre l'annonce"
                  >
                    <ArrowDown size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...announcement,
                        message: { ...announcement.message },
                        link: announcement.link
                          ? {
                              label: { ...announcement.link.label },
                              href: { ...announcement.link.href },
                            }
                          : undefined,
                      })
                    }
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                    aria-label="Modifier l'annonce"
                  >
                    <Pencil size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void duplicate(announcement)}
                    disabled={busy}
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3] disabled:opacity-30"
                    aria-label="Dupliquer l'annonce"
                  >
                    <Copy size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(announcement.id)}
                    disabled={busy}
                    className="rounded-full border border-[#C96E4B]/30 p-1.5 text-[#C96E4B] hover:bg-[#F5D0C1]/40 disabled:opacity-30"
                    aria-label="Supprimer l'annonce"
                  >
                    <Trash2 size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggle(announcement.id)}
                    disabled={busy}
                    className="rounded-full border border-[#2F5D50]/25 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3] disabled:opacity-30"
                  >
                    {announcement.active ? 'Mettre en pause' : 'Activer'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!loading && sorted.length === 0 && (
            <p className="rounded-[4px] border border-dashed border-[#2F5D50]/20 p-5 text-center text-[10px] text-gray-500">
              Aucune annonce pour le moment.
            </p>
          )}
        </div>
      </AdminCard>

      {editing && (
        <AdminCard
          title={
            announcements.some((announcement) => announcement.id === editing.id)
              ? "Modifier l'annonce"
              : 'Créer une annonce'
          }
          subtitle="Message bilingue, lien optionnel, planification et ordre."
        >
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Message français *
                <textarea
                  value={editing.message.fr}
                  onChange={(event) => updateMessage('fr', event.target.value)}
                  rows={3}
                  className={`${adminInputClass} mt-1 resize-none`}
                  placeholder="Commandes ouvertes jusqu'à mercredi 20h"
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Message anglais *
                <textarea
                  value={editing.message.en}
                  onChange={(event) => updateMessage('en', event.target.value)}
                  rows={3}
                  className={`${adminInputClass} mt-1 resize-none`}
                  placeholder="Orders open until Wednesday 8 PM"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Langue cible
                <select
                  value={editing.audience}
                  onChange={(event) =>
                    updateEditing(
                      'audience',
                      event.target.value as AnnouncementAudience
                    )
                  }
                  className={`${adminInputClass} mt-1`}
                >
                  <option value="all">FR + EN</option>
                  <option value="fr">Français uniquement</option>
                  <option value="en">English only</option>
                </select>
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Ton
                <select
                  value={editing.tone}
                  onChange={(event) =>
                    updateEditing('tone', event.target.value as AnnouncementTone)
                  }
                  className={`${adminInputClass} mt-1`}
                >
                  <option value="info">Info (vert sauge)</option>
                  <option value="promo">Promo (terracotta)</option>
                  <option value="alert">Alerte (brun)</option>
                </select>
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Ordre d'affichage
                <input
                  type="number"
                  min={1}
                  value={editing.order}
                  onChange={(event) =>
                    updateEditing('order', Number(event.target.value))
                  }
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Statut
                <button
                  type="button"
                  role="switch"
                  aria-checked={editing.active}
                  onClick={() => updateEditing('active', !editing.active)}
                  className={`mt-1 flex w-full items-center justify-between rounded-[4px] border px-3 py-2 text-[10px] font-bold ${
                    editing.active
                      ? 'border-[#7A9E7E] bg-[#DCE8DC]/50 text-[#2F5D50]'
                      : 'border-gray-300 bg-white text-gray-500'
                  }`}
                >
                  {editing.active ? 'Active' : 'En pause'}
                  {editing.active && <Check size={12} />}
                </button>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Libellé du lien FR
                <input
                  value={editing.link?.label.fr ?? ''}
                  onChange={(event) =>
                    updateLink('label', 'fr', event.target.value)
                  }
                  className={`${adminInputClass} mt-1`}
                  placeholder="Voir la sélection"
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Lien FR
                <input
                  value={editing.link?.href.fr ?? ''}
                  onChange={(event) =>
                    updateLink('href', 'fr', event.target.value)
                  }
                  className={`${adminInputClass} mt-1`}
                  placeholder="/fr/recettes/..."
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Libellé du lien EN
                <input
                  value={editing.link?.label.en ?? ''}
                  onChange={(event) =>
                    updateLink('label', 'en', event.target.value)
                  }
                  className={`${adminInputClass} mt-1`}
                  placeholder="View the selection"
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Lien EN
                <input
                  value={editing.link?.href.en ?? ''}
                  onChange={(event) =>
                    updateLink('href', 'en', event.target.value)
                  }
                  className={`${adminInputClass} mt-1`}
                  placeholder="/en/recipes/..."
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Début de diffusion
                <input
                  type="date"
                  value={editing.startAt}
                  onChange={(event) =>
                    updateEditing('startAt', event.target.value)
                  }
                  className={`${adminInputClass} mt-1`}
                />
              </label>
              <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                Fin de diffusion
                <input
                  type="date"
                  value={editing.endAt}
                  onChange={(event) => updateEditing('endAt', event.target.value)}
                  className={`${adminInputClass} mt-1`}
                />
              </label>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#2F5D50]/10 pt-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={adminSecondaryButton}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={busy}
                className={adminPrimaryButton}
              >
                Enregistrer l'annonce
              </button>
            </div>
          </form>
        </AdminCard>
      )}
    </div>
  );
};
