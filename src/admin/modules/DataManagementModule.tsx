import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import {
  AdminBadge,
  AdminCard,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
  formatCAD,
} from '../components/AdminUI';
import { ADMIN_PRODUCT_COSTS } from '../data/adminData';
import { PRODUCTS } from '../../data/mockData';
import { useToast } from '../../components/ToastProvider';
import {
  loadAdminProducts,
  saveAdminProduct,
  uploadAdminImage,
} from '../../lib/admin-api';

const PRODUCTS_STORAGE_KEY = 'tableo.admin.products.v1';

interface EditableProduct {
  id: number;
  name: string;
  image: string;
  background: string;
  badge: string;
  availabilityStatus: string;
  format: string;
  price: number;
  purchaseCost: number;
  active: boolean;
}

interface ImportState {
  fileName: string;
  rows: number;
  status: 'idle' | 'ready' | 'done';
}

const CARD_COLORS = ['#F3E8D3', '#F9E3A0', '#DCE8DC', '#F5D0C1', '#EFE2CE', '#CBE3DB'];

const seedProducts = (): EditableProduct[] =>
  PRODUCTS.map((product) => {
    const cost = ADMIN_PRODUCT_COSTS.find(
      (item) => item.productId === product.id
    );
    return {
      id: product.id,
      name: product.name,
      image: product.image,
      background: product.background,
      badge: product.badge ?? '',
      availabilityStatus: product.availability_status,
      format: product.format ?? product.unit,
      price: product.price,
      purchaseCost: cost?.purchaseCost ?? Math.round(product.price * 60) / 100,
      active: true,
    };
  });

const loadProducts = (): EditableProduct[] => {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return seedProducts();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seedProducts();
    return parsed.filter(
      (item): item is EditableProduct =>
        Boolean(
          item &&
            typeof item === 'object' &&
            'id' in item &&
            typeof item.id === 'number' &&
            'name' in item &&
            typeof item.name === 'string' &&
            'price' in item &&
            typeof item.price === 'number'
        )
    );
  } catch {
    return seedProducts();
  }
};

const blankProduct = (): EditableProduct => ({
  id: 0,
  name: '',
  image: PRODUCTS[0].image,
  background: '#F3E8D3',
  badge: 'NOUVEAU',
  availabilityStatus: 'Dispo Partenaire',
  format: 'Format familial',
  price: 0,
  purchaseCost: 0,
  active: true,
});

const optimizeProductImage = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Format de fichier non pris en charge.'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Image trop lourde : 8 Mo maximum.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxSize = 1400;
      const ratio = Math.min(1, maxSize / image.width, maxSize / image.height);
      const width = Math.max(1, Math.round(image.width * ratio));
      const height = Math.max(1, Math.round(image.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Impossible de préparer l’image.'));
        return;
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/webp', 0.82);
      URL.revokeObjectURL(objectUrl);
      resolve(dataUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image illisible.'));
    };

    image.src = objectUrl;
  });

const IMPORT_TARGETS = [
  {
    id: 'catalog',
    title: 'Catalogue produits & prix',
    description:
      "Produits, coûts d'achat partenaires et disponibilités de la semaine.",
    columns: [
      'nom_produit',
      'categorie',
      'format',
      'prix_achat',
      'prix_vente',
      'disponibilite',
      'partenaire',
    ],
    sampleRows: 42,
  },
  {
    id: 'zones',
    title: 'Codes postaux & zones de livraison',
    description: 'Codes postaux desservis, frais et panier minimum.',
    columns: [
      'code_postal',
      'zone',
      'panier_minimum',
      'frais_livraison',
      'statut',
    ],
    sampleRows: 14,
  },
  {
    id: 'families',
    title: 'Liste des familles',
    description: "Contacts des familles inscrites sur liste d'attente.",
    columns: [
      'nom_famille',
      'courriel',
      'telephone',
      'code_postal',
      'taille_foyer',
      'alertes',
    ],
    sampleRows: 28,
  },
];

const EXPORTS = [
  {
    id: 'commandes',
    title: '1. Commandes & préparation de la semaine',
    columns: [
      'NÂ° Commande',
      'Famille',
      'Produits & Quantités',
      'Statut Substitution',
      'Créneau',
      'Total CAD',
    ],
    rows: [
      ['TAB-108', 'Famille Tremblay-Lavoie', 'Panier essentiel x1; œufs x1', 'Aucune', 'Vendredi 14h-18h', '93.25'],
      ['TAB-107', 'Famille Martin', 'Panier essentiel x1; Riz x1', 'En attente SMS', 'Vendredi 14h-18h', '88.20'],
    ],
  },
  {
    id: 'achats',
    title: '2. Achats groupés par partenaire producteur',
    columns: [
      'Partenaire Producteur',
      'Produit',
      'Format',
      'Quantité Totale à  commander',
      "Coût d'achat unitaire",
      'Coût Total',
    ],
    rows: [
      ['Ferme Avicole Partenaire', 'œufs frais de ferme', 'Plateau 24', '16', '7.20', '115.20'],
      ['Ferme Avicole Partenaire', 'Volaille fermière', '1,5 kg', '14', '14.50', '203.00'],
      ['Maraîchers du Holland Marsh', 'Légumes racines', '5 kg', '18', '6.40', '115.20'],
    ],
  },
  {
    id: 'tournee',
    title: '3. Tournée de livraison (GPS / circuit)',
    columns: [
      'Ordre',
      'Nom Famille',
      'Adresse complète',
      'Ville',
      'Code Postal',
      'Téléphone SMS',
      'Instructions livreur',
      'Créneau',
      'Attention Chaîne du froid',
    ],
    rows: [
      ['1', 'Famille Tremblay-Lavoie', '123 Rue Principale', 'Ottawa', 'K1N 6N5', '613-555-0199', 'Sous le porche', 'Vendredi 14h-18h', 'Oui'],
      ['2', 'Famille Gagnon', '88 Avenue du Parc', 'Ottawa', 'K2P 1B4', '613-555-0144', 'Sonner unité 4', 'Vendredi 14h-18h', 'Oui'],
    ],
  },
  {
    id: 'comptable',
    title: '4. Comptable & marges (Ontario TVH)',
    columns: [
      'Date',
      'NÂ° Commande',
      'Ventes Détaxées (0%)',
      'Ventes Taxables',
      'TVH Collectée (13%)',
      'Frais Livraison',
      'Remboursements/Avoirs',
      "Coût d'achat total",
      'Marge Contributive Nette ($ et %)',
    ],
    rows: [
      ['2026-12-12', 'TAB-108', '88.25', '0.00', '0.00', '5.00', '0.00', '46.50', '9.53 (14.7%)'],
      ['2026-12-12', 'TAB-107', '73.70', '14.50', '1.89', '5.00', '0.00', '38.60', '20.60 (23.4%)'],
    ],
  },
  {
    id: 'familles',
    title: '5. Base familles & préférences',
    columns: [
      'Nom Famille',
      'Courriel',
      'Téléphone',
      'Code Postal',
      'Taille Foyer',
      'Alertes',
      'Nombre de commandes',
      'Panier Moyen',
      'Consentement Courriel',
    ],
    rows: [
      ['Famille Tremblay-Lavoie', 'famille.tremblay@example.ca', '613-555-0199', 'K1N 6N5', '2 adultes, 2 enfants', 'Sans arachides', '8', '82.40', 'Oui'],
      ['Famille Martin', 'famille.martin@example.ca', '613-555-0122', 'K1S 4T2', '2 adultes, 3 enfants', 'Sans arachides', '9', '78.50', 'Oui'],
    ],
  },
];

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const downloadCSV = (
  filename: string,
  columns: string[],
  rows: (string | number)[][] = []
) => {
  const content = [columns, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(';')
    )
    .join('\r\n');
  triggerDownload(
    new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' }),
    filename
  );
};

const downloadExcel = (
  filename: string,
  columns: string[],
  rows: (string | number)[][]
) => {
  const escape = (value: string | number) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const html = `<html><head><meta charset="utf-8"></head><body><table border="1"><thead><tr>${columns
    .map((column) => `<th>${escape(column)}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escape(cell)}</td>`).join('')}</tr>`
    )
    .join('')}</tbody></table></body></html>`;
  triggerDownload(
    new Blob([`\uFEFF${html}`], { type: 'application/vnd.ms-excel' }),
    filename.replace(/\.csv$/i, '.xls')
  );
};

const printExport = (
  title: string,
  columns: string[],
  rows: (string | number)[][]
) => {
  const escape = (value: string | number) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.write(`<html><head><meta charset="utf-8"><title>${escape(title)}</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:18px;color:#2F5D50}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #ccc;padding:6px;text-align:left}th{background:#DCE8DC}</style>
    </head><body><h1>${escape(title)}</h1><table><thead><tr>${columns
      .map((column) => `<th>${escape(column)}</th>`)
      .join('')}</tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escape(cell)}</td>`).join('')}</tr>`
    )
    .join('')}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`);
  win.document.close();
  return true;
};

export const DataManagementModule: React.FC = () => {
  const notify = useToast();
  const [products, setProducts] = useState<EditableProduct[]>(loadProducts);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState<EditableProduct | null>(null);
  const [editingExisting, setEditingExisting] = useState(false);
  const [imports, setImports] = useState<Record<string, ImportState>>({});
  const [imageUploading, setImageUploading] = useState(false);

  const refreshAdminProducts = async () => {
    try {
      const items = await loadAdminProducts();
      setProducts(
        items.map((item) => ({
          id: item.id,
          name: item.name,
          image: item.image,
          background: item.background,
          badge: item.badge,
          availabilityStatus: item.availabilityStatus,
          format: item.format,
          price: item.price,
          purchaseCost: item.purchaseCost,
          active: item.active,
        }))
      );
    } catch {
      notify('Produits chargés depuis le cache local (API indisponible).', 'info');
    }
  };

  useEffect(() => {
    void refreshAdminProducts();
    // Chargement initial depuis Neon.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // stockage local indisponible
    }
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.format.toLowerCase().includes(query)
    );
  }, [products, search]);

  const startCreate = () => {
    setDraft(blankProduct());
    setEditingExisting(false);
  };

  const startEdit = (product: EditableProduct) => {
    setDraft({ ...product });
    setEditingExisting(true);
  };

  const updateDraft = <K extends keyof EditableProduct>(
    field: K,
    value: EditableProduct[K]
  ) => {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
  };

  const updateDraftNumber = (field: 'price' | 'purchaseCost', value: string) => {
    const parsed = Number(value);
    updateDraft(field, Number.isFinite(parsed) ? parsed : 0);
  };

  const handleProductImage = async (file: File) => {
    setImageUploading(true);
    try {
      const url = await uploadAdminImage(file);
      updateDraft('image', url);
      notify('Image envoyée sur o2switch et enregistrée dans Neon.', 'success');
    } catch {
      try {
        const optimized = await optimizeProductImage(file);
        updateDraft('image', optimized);
        notify(
          'Upload o2switch indisponible : image conservée localement pour l’aperçu.',
          'info'
        );
      } catch (error) {
        notify(
          error instanceof Error ? error.message : "Import de l'image impossible.",
          'error'
        );
      }
    } finally {
      setImageUploading(false);
    }
  };

  const saveDraft = async () => {
    if (!draft) return;
    if (!draft.name.trim() || draft.price <= 0) {
      notify('Le nom et un prix de vente supérieur à 0 sont requis.', 'error');
      return;
    }

    try {
      await saveAdminProduct({
        ...draft,
        id: editingExisting ? draft.id : 0,
      });
      await refreshAdminProducts();
      notify(
        editingExisting
          ? 'Fiche produit mise à jour dans Neon.'
          : 'Nouveau produit créé dans Neon.',
        'success'
      );
      setDraft(null);
      setEditingExisting(false);
    } catch {
      notify('Enregistrement du produit impossible.', 'error');
    }
  };

  const toggleProduct = async (id: number) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    try {
      await saveAdminProduct({
        ...product,
        active: !product.active,
      });
      await refreshAdminProducts();
      notify(
        `${product.name} ${product.active ? 'mis en pause' : 'réactivé'} pour la semaine.`,
        'info'
      );
    } catch {
      notify('Mise à jour du statut impossible.', 'error');
    }
  };

  const duplicateProduct = async (product: EditableProduct) => {
    try {
      await saveAdminProduct({
        ...product,
        id: 0,
        name: `${product.name} (copie)`,
        active: false,
      });
      await refreshAdminProducts();
      notify('Fiche dupliquée en pause dans Neon.', 'success');
    } catch {
      notify('Duplication impossible.', 'error');
    }
  };

  const handleImportFile = (targetId: string, file: File | undefined) => {
    if (!file) return;
    setImports((current) => ({
      ...current,
      [targetId]: { fileName: file.name, rows: 0, status: 'ready' },
    }));

    if (file.name.toLowerCase().endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result ?? '');
        const rows = text.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
        setImports((current) => ({
          ...current,
          [targetId]: {
            fileName: file.name,
            rows: Math.max(0, rows - 1),
            status: 'ready',
          },
        }));
      };
      reader.readAsText(file);
    }
  };

  const runImport = (targetId: string, fallbackRows: number) => {
    const state = imports[targetId];
    if (!state?.fileName) {
      notify('Choisissez un fichier .xlsx ou .csv à  importer.', 'error');
      return;
    }
    const rows = state.rows || fallbackRows;
    setImports((current) => ({
      ...current,
      [targetId]: { ...state, rows, status: 'done' },
    }));
    notify(`Import simulé : ${rows} lignes traitées pour « ${state.fileName} ».`, 'success');
  };

  const handleExport = (
    format: 'excel' | 'csv' | 'pdf',
    name: string,
    columns: string[],
    rows: (string | number)[][]
  ) => {
    const filename = slugify(name);
    if (format === 'csv') {
      downloadCSV(`${filename}.csv`, columns, rows);
      notify('Export CSV généré localement.', 'success');
    } else if (format === 'excel') {
      downloadExcel(`${filename}.csv`, columns, rows);
      notify('Export Excel généré (fichier compatible .xls).', 'success');
    } else {
      const opened = printExport(name, columns, rows);
      notify(
        opened
          ? 'Fenêtre d’impression PDF ouverte.'
          : 'Autorisez les fenêtres pour générer le PDF.',
        opened ? 'info' : 'error'
      );
    }
  };

  const draftMargin =
    draft && draft.price > 0
      ? ((draft.price - draft.purchaseCost) / draft.price) * 100
      : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Produits au catalogue
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">{products.length}</p>
          <p className="text-[10px] text-gray-500">
            {products.filter((product) => product.active).length} actifs cette semaine
          </p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Imports disponibles
          </p>
          <p className="mt-1 text-xl font-black text-[#2F5D50]">3</p>
          <p className="text-[10px] text-gray-500">Excel (.xlsx) & CSV</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A9E7E]">
            Exports 1-clic
          </p>
          <p className="mt-1 text-xl font-black text-[#C96E4B]">5</p>
          <p className="text-[10px] text-gray-500">Excel, CSV, PDF</p>
        </AdminCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <AdminCard
          title="Catalogue produits — ajout & modification"
          subtitle="Modifier, dupliquer, activer ou mettre en pause sans toucher au code."
          className="xl:col-span-2"
          action={
            <button type="button" onClick={startCreate} className={adminPrimaryButton}>
              <Plus size={12} />
              Nouveau produit
            </button>
          }
        >
          <div className="relative mb-3">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A9E7E]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un produit..."
              aria-label="Rechercher un produit à  gérer"
              className={`${adminInputClass} pl-8`}
            />
          </div>
          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-2.5 rounded-[4px] border border-gray-200 bg-white p-2.5"
              >
                <img
                  src={product.image}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-[3px] border border-gray-200 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-bold uppercase text-[#222222]">
                    {product.name}
                  </p>
                  <p className="truncate text-[9px] text-gray-500">
                    {product.format} • {formatCAD(product.price)}
                  </p>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={product.active}
                    onClick={() => toggleProduct(product.id)}
                    className="mt-1 inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-wide"
                  >
                    <span
                      className={`relative h-3.5 w-6 rounded-full transition-colors ${
                        product.active ? 'bg-[#7A9E7E]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all ${
                          product.active ? 'left-3' : 'left-0.5'
                        }`}
                      />
                    </span>
                    <span className={product.active ? 'text-[#2F5D50]' : 'text-gray-500'}>
                      {product.active ? 'Active cette semaine' : 'En pause'}
                    </span>
                  </button>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(product)}
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                    title="Modifier la fiche"
                    aria-label={`Modifier ${product.name}`}
                  >
                    <Pencil size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateProduct(product)}
                    className="rounded-full border border-[#2F5D50]/20 p-1.5 text-[#2F5D50] hover:bg-[#F3E8D3]"
                    title="Dupliquer la fiche"
                    aria-label={`Dupliquer ${product.name}`}
                  >
                    <Copy size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        <div className="xl:col-span-3">
          {draft ? (
            <AdminCard
              title={editingExisting ? 'Modifier le produit' : 'Créer un nouveau produit'}
              subtitle="Formulaire visuel sans code, avec aperçu direct de la carte famille."
              action={
                <AdminBadge tone={draft.active ? 'success' : 'neutral'}>
                  {draft.active ? 'Active' : 'En pause'}
                </AdminBadge>
              }
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveDraft();
                  }}
                  className="space-y-3 lg:col-span-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50] sm:col-span-2">
                      Nom du produit
                      <input
                        value={draft.name}
                        onChange={(event) => updateDraft('name', event.target.value)}
                        placeholder="Ex. Panier Essentiel de la Semaine"
                        className={`${adminInputClass} mt-1`}
                      />
                    </label>
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                      Format familial
                      <input
                        value={draft.format}
                        onChange={(event) => updateDraft('format', event.target.value)}
                        className={`${adminInputClass} mt-1`}
                      />
                    </label>
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                      Statut de disponibilité
                      <select
                        value={draft.availabilityStatus}
                        onChange={(event) =>
                          updateDraft('availabilityStatus', event.target.value)
                        }
                        className={`${adminInputClass} mt-1`}
                      >
                        <option>Dispo Partenaire</option>
                        <option>Stock TABLÉO</option>
                        <option>Bientôt disponible</option>
                      </select>
                    </label>
                    <div className="sm:col-span-2">
                      <p className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                        Photo du produit
                      </p>
                      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                        <input
                          value={draft.image}
                          onChange={(event) => updateDraft('image', event.target.value)}
                          placeholder="URL o2switch ou chemin images/..."
                          className={`${adminInputClass} flex-1`}
                          aria-label="URL de la photo du produit"
                        />
                        <input
                          id="product-image-upload"
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            if (file) void handleProductImage(file);
                          }}
                        />
                        <label
                          htmlFor="product-image-upload"
                          className={`${adminSecondaryButton} cursor-pointer shrink-0 ${
                            imageUploading ? 'pointer-events-none opacity-60' : ''
                          }`}
                        >
                          <ImagePlus size={12} />
                          {imageUploading ? 'Envoi…' : "Choisir sur l'ordinateur"}
                        </label>
                      </div>
                      {draft.image && (
                        <div className="mt-2 flex items-center gap-2">
                          <img
                            src={draft.image}
                            alt=""
                            className="h-16 w-16 rounded-[3px] border border-gray-200 object-cover"
                          />
                          <p className="text-[9px] leading-relaxed text-gray-500">
                            Aperçu de l'image. En production, le fichier est envoyé
                            à o2switch puis l'URL est enregistrée dans Neon.
                          </p>
                        </div>
                      )}
                      <p className="mt-2 text-[9px] leading-relaxed text-gray-500">
                        Démo : l'image est enregistrée localement. En production, le fichier
                        est envoyé à  l'API d'upload o2switch ; Neon ne stocke que l'URL et les
                        métadonnées.
                      </p>
                    </div>
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                      Badge carte
                      <input
                        value={draft.badge}
                        onChange={(event) => updateDraft('badge', event.target.value)}
                        placeholder="Ex. GAIN DE TEMPS"
                        className={`${adminInputClass} mt-1`}
                      />
                    </label>
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                      Prix d'achat ($)
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={draft.purchaseCost}
                        onChange={(event) =>
                          updateDraftNumber('purchaseCost', event.target.value)
                        }
                        className={`${adminInputClass} mt-1 text-right`}
                      />
                    </label>
                    <label className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                      Prix de vente ($)
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={draft.price}
                        onChange={(event) =>
                          updateDraftNumber('price', event.target.value)
                        }
                        className={`${adminInputClass} mt-1 text-right`}
                      />
                    </label>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                        Couleur de carte
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {CARD_COLORS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => updateDraft('background', color)}
                            className={`h-7 w-7 rounded-full border-2 ${
                              draft.background === color
                                ? 'border-[#2F5D50]'
                                : 'border-white'
                            }`}
                            style={{ backgroundColor: color }}
                            aria-label={`Couleur ${color}`}
                            aria-pressed={draft.background === color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={draft.active}
                      onClick={() => updateDraft('active', !draft.active)}
                      className={`relative h-4 w-7 rounded-full transition-colors ${
                        draft.active ? 'bg-[#7A9E7E]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                          draft.active ? 'left-3.5' : 'left-0.5'
                        }`}
                      />
                    </button>
                    {draft.active ? 'Actif cette semaine' : 'En pause temporaire'}
                  </label>

                  <div className="rounded-[4px] border border-[#2F5D50]/15 bg-[#F9F8F6] p-2.5 text-[10px]">
                    Marge brute estimée :{' '}
                    <strong className={draftMargin < 20 ? 'text-[#C96E4B]' : 'text-[#2F5D50]'}>
                      {draftMargin.toFixed(1)} %
                    </strong>
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-[#2F5D50]/10 pt-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className={adminSecondaryButton}
                    >
                      Annuler
                    </button>
                    <button type="submit" className={adminPrimaryButton}>
                      {editingExisting ? 'Enregistrer la fiche' : 'Créer le produit'}
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-2">
                  <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-[#7A9E7E]">
                    Aperçu direct
                  </p>
                  <div
                    className="overflow-hidden rounded-[4px] border border-black/5 shadow-xs"
                    style={{ backgroundColor: draft.background }}
                  >
                    <div className="aspect-4/3 overflow-hidden bg-white/50">
                      {draft.image ? (
                        <img
                          src={draft.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[9px] text-gray-400">
                          Photo du produit
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        {draft.badge ? (
                          <span className="rounded-full bg-[#D9A441] px-2 py-0.5 text-[8px] font-extrabold uppercase text-white">
                            {draft.badge}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="text-[9px] font-bold uppercase text-[#7A9E7E]">
                          {draft.availabilityStatus}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-black uppercase leading-snug text-[#222222]">
                        {draft.name || 'Nom du produit'}
                      </p>
                      <p className="mt-1 text-base font-black text-[#2F5D50]">
                        {formatCAD(draft.price)}
                      </p>
                      <div className="mt-2 w-full rounded-full bg-[#2F5D50] py-2 text-center text-[9px] font-bold uppercase tracking-wider text-white">
                        Ajouter au panier
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-[9px] leading-relaxed text-gray-500">
                    La carte reprend les couleurs, badges et textes du site famille.
                  </p>
                </div>
              </div>
            </AdminCard>
          ) : (
            <AdminCard
              title="Créer ou modifier un produit"
              subtitle="Sélectionnez une fiche ou créez un nouveau produit pour voir l'aperçu en direct."
            >
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[4px] border border-dashed border-[#2F5D50]/20 bg-[#F9F8F6] p-6 text-center">
                <Database size={28} className="text-[#7A9E7E]" />
                <p className="mt-2 font-serif-custom text-sm font-black uppercase text-[#2F5D50]">
                  Aucune fiche sélectionnée
                </p>
                <p className="mt-1 max-w-sm text-[10px] leading-relaxed text-gray-500">
                  Utilisez « Nouveau produit » ou l'icône crayon pour modifier une fiche
                  existante. La carte colorée s'affichera ici en direct.
                </p>
                <button type="button" onClick={startCreate} className={`${adminPrimaryButton} mt-3`}>
                  <Plus size={12} />
                  Créer un nouveau produit
                </button>
              </div>
            </AdminCard>
          )}
        </div>
      </div>

      <AdminCard
        title="Centre d'import Excel / CSV"
        subtitle="Formats acceptés : .xlsx et .csv. Les fichiers sont traités localement dans cette démo."
        action={<AdminBadge tone="info">Import assisté</AdminBadge>}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {IMPORT_TARGETS.map((target, index) => {
            const state = imports[target.id] ?? {
              fileName: '',
              rows: 0,
              status: 'idle' as const,
            };
            return (
              <div
                key={target.id}
                className="flex flex-col rounded-[4px] border border-[#2F5D50]/15 bg-[#F9F8F6] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase text-[#2F5D50]">
                    {target.title}
                  </p>
                  <AdminBadge tone={state.status === 'done' ? 'success' : 'neutral'}>
                    {state.status === 'done' ? 'Importé' : 'En attente'}
                  </AdminBadge>
                </div>
                <p className="mt-1 flex-1 text-[9px] leading-relaxed text-gray-500">
                  {target.description}
                </p>

                <input
                  id={`import-${target.id}`}
                  type="file"
                  accept=".xlsx,.csv"
                  className="sr-only"
                  onChange={(event) => handleImportFile(target.id, event.target.files?.[0])}
                />
                <div className="mt-3 flex flex-col gap-2">
                  <label
                    htmlFor={`import-${target.id}`}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[25px] border border-[#2F5D50] bg-white px-3 py-1.5 text-[8px] font-bold uppercase tracking-wider text-[#2F5D50] hover:bg-[#F3E8D3]"
                  >
                    <Upload size={11} />
                    Choisir un fichier
                  </label>
                  {state.fileName && (
                    <p className="truncate text-[9px] font-semibold text-[#2F5D50]" title={state.fileName}>
                      {state.fileName}
                      {state.rows > 0 ? ` • ${state.rows} lignes` : ''}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => runImport(target.id, target.sampleRows)}
                      disabled={!state.fileName}
                      className="rounded-full bg-[#2F5D50] px-3 py-1.5 text-[8px] font-bold uppercase tracking-wider text-white hover:bg-[#2F5D50]/90 disabled:opacity-40"
                    >
                      Lancer l'import
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadCSV(
                          `modele-${target.id}.csv`,
                          target.columns,
                          []
                        );
                        notify('Modèle CSV téléchargé.', 'info');
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2F5D50]/25 px-3 py-1.5 text-[8px] font-bold uppercase tracking-wider text-[#2F5D50] hover:bg-white"
                    >
                      <Download size={10} />
                      Modèle
                    </button>
                  </div>
                  {state.status === 'done' && (
                    <p className="flex items-center gap-1 text-[9px] font-bold text-[#2F5D50]">
                      <CheckCircle2 size={11} className="text-[#7A9E7E]" />
                      {state.rows} lignes intégrées avec succès (démo).
                    </p>
                  )}
                </div>
                <span className="mt-2 text-[8px] uppercase tracking-wider text-gray-400">
                  Cible {index + 1} / {IMPORT_TARGETS.length}
                </span>
              </div>
            );
          })}
        </div>
      </AdminCard>

      <AdminCard
        title="Centre d'export Excel / CSV / PDF"
        subtitle="Exports prêts à  imprimer ou à  partager avec les partenaires et la comptabilité."
        action={<AdminBadge tone="brand">5 exports</AdminBadge>}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {EXPORTS.map((item) => (
            <div
              key={item.id}
              className="rounded-[4px] border border-[#2F5D50]/15 bg-white p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif-custom text-[13px] font-black uppercase leading-tight text-[#2F5D50]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[9px] text-gray-500">
                    {item.columns.length} colonnes • {item.rows.length} lignes d'exemple
                  </p>
                </div>
                <AdminBadge tone="info">Prêt</AdminBadge>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {item.columns.slice(0, 4).map((column) => (
                  <span
                    key={column}
                    className="rounded-full bg-[#F9F8F6] px-2 py-0.5 text-[8px] text-gray-500"
                  >
                    {column}
                  </span>
                ))}
                {item.columns.length > 4 && (
                  <span className="rounded-full bg-[#F9F8F6] px-2 py-0.5 text-[8px] font-bold text-[#7A9E7E]">
                    +{item.columns.length - 4}
                  </span>
                )}
              </div>
              <details className="mt-1">
                <summary className="cursor-pointer text-[8px] font-bold uppercase tracking-wider text-[#7A9E7E] hover:text-[#2F5D50]">
                  Voir les {item.columns.length} colonnes
                </summary>
                <p className="mt-1 text-[8px] leading-relaxed text-gray-500">
                  {item.columns.join(' • ')}
                </p>
              </details>
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#2F5D50]/10 pt-2">
                <button
                  type="button"
                  onClick={() => handleExport('excel', item.title, item.columns, item.rows)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2F5D50] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wide text-white hover:bg-[#2F5D50]/90"
                >
                  <FileSpreadsheet size={10} />
                  Excel
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('csv', item.title, item.columns, item.rows)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#2F5D50]/25 px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wide text-[#2F5D50] hover:bg-[#F3E8D3]"
                >
                  <Download size={10} />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('pdf', item.title, item.columns, item.rows)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C96E4B]/40 px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wide text-[#C96E4B] hover:bg-[#F5D0C1]/40"
                >
                  <FileText size={10} />
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-relaxed text-gray-500">
          <FileSpreadsheet size={12} className="mt-0.5 shrink-0 text-[#7A9E7E]" />
          Démo : les exports CSV/Excel sont générés localement. Le PDF ouvre la boîte
          d'impression du navigateur. En production, ces exports seront branchés sur les
          données réelles du cycle.
        </p>
      </AdminCard>
    </div>
  );
};
