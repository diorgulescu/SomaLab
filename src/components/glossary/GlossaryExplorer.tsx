'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Cpu,
  Dumbbell,
  ExternalLink,
  Flame,
  Layers,
  Move,
  Search,
  X,
} from 'lucide-react';
import rawGlossary from '../../data/glossary.json';
import AnatomyViewer from '../three/AnatomyViewer';
import { resolveCatalogEntry } from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';

export type GlossaryCategory =
  | 'directii_si_plane'
  | 'miscari_articulare'
  | 'anatomie_musculo_scheletala'
  | 'fiziologie_si_metabolism'
  | 'biomecanica_si_metodica';

export interface GlossaryEntry {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  gymTranslation: string;
  relatedMeshNames?: string[];
}

const GLOSSARY_ITEMS = rawGlossary as GlossaryEntry[];

const CATEGORY_META: Record<
  GlossaryCategory,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    Icon: typeof Compass;
  }
> = {
  directii_si_plane: {
    label: 'Direcții & Plane Anatomice',
    shortLabel: 'Direcții & Plane',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    Icon: Compass,
  },
  miscari_articulare: {
    label: 'Mișcări Articulare',
    shortLabel: 'Mișcări Articulare',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    Icon: Move,
  },
  anatomie_musculo_scheletala: {
    label: 'Anatomie Musculo-Scheletală',
    shortLabel: 'Anatomie',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    Icon: Layers,
  },
  fiziologie_si_metabolism: {
    label: 'Fiziologie & Metabolism',
    shortLabel: 'Fiziologie & Metabolism',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    Icon: Flame,
  },
  biomecanica_si_metodica: {
    label: 'Biomecanică & Metodică',
    shortLabel: 'Biomecanică & Metodică',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    Icon: Cpu,
  },
};

const CATEGORY_ORDER: GlossaryCategory[] = [
  'directii_si_plane',
  'miscari_articulare',
  'anatomie_musculo_scheletala',
  'fiziologie_si_metabolism',
  'biomecanica_si_metodica',
];

function normalizeRo(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function GlossaryExplorer() {
  const [query, setQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<'ALL' | GlossaryCategory>('ALL');
  const [active3DEntry, setActive3DEntry] = useState<GlossaryEntry | null>(null);
  const viewerAnchorRef = useRef<HTMLDivElement>(null);

  // Support deep linking via ?term=<slug> from global search
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const termSlug = params.get('term');
    if (termSlug) {
      const found = GLOSSARY_ITEMS.find((item) => item.id === termSlug);
      if (found) {
        setQuery(found.term.split('(')[0].trim());
      }
    }
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: GLOSSARY_ITEMS.length };
    for (const cat of CATEGORY_ORDER) counts[cat] = 0;
    for (const item of GLOSSARY_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredTerms = useMemo(() => {
    const q = normalizeRo(query.trim());
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    return GLOSSARY_ITEMS.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) {
        return false;
      }
      if (tokens.length === 0) return true;

      const haystack = normalizeRo(
        `${item.term} ${item.definition} ${item.gymTranslation} ${item.id}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [query, activeCategory]);

  // Split active3DEntry relatedMeshNames into muscles vs bones/other for distinct colors in AnatomyViewer
  const active3DPartition = useMemo(() => {
    if (!active3DEntry?.relatedMeshNames?.length) {
      return { muscles: [] as string[], bones: [] as string[] };
    }
    const muscles: string[] = [];
    const bones: string[] = [];
    for (const meshKey of active3DEntry.relatedMeshNames) {
      const resolved = resolveCatalogEntry(meshKey);
      if (resolved?.category === 'muscle') {
        muscles.push(meshKey);
      } else {
        bones.push(meshKey);
      }
    }
    return { muscles, bones };
  }, [active3DEntry]);

  const handleOpenIn3D = (entry: GlossaryEntry) => {
    if (active3DEntry?.id === entry.id) {
      setActive3DEntry(null);
      return;
    }
    setActive3DEntry(entry);
    window.setTimeout(() => {
      viewerAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  return (
    <section
      id="explorator-glosar"
      className="not-prose my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm space-y-5"
    >
      {/* Header & Telemetry */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <BookOpen className="h-4 w-4" />
            Dicționar Interactiv SomaLab • {GLOSSARY_ITEMS.length} Termeni Esențiali ANC
          </div>
          <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Explorator Terminologic: Teorie Academică ↔ Traducere în Sală ↔ Atlas 3D
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Caută instantaneu orice concept (fără diacritice, ex. <code>supinatie</code>,{' '}
            <code>henneman</code>, <code>rir</code>, <code>butt wink</code>, <code>creatina</code>)
            sau filtrează pe cele 5 domenii.
          </p>
        </div>

        <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
          Afișate: {filteredTerms.length} / {GLOSSARY_ITEMS.length}
        </span>
      </div>

      {/* Instant Search Input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Caută termen, mișcare, exercițiu sau mecanism fiziologic..."
          aria-label="Caută în glosarul anatomic și biomecanic"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500/40"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Șterge căutarea"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
            activeCategory === 'ALL'
              ? 'bg-sky-500 text-slate-950 shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          Toate ({categoryCounts.ALL})
        </button>

        {CATEGORY_ORDER.map((catKey) => {
          const meta = CATEGORY_META[catKey];
          const Icon = meta.Icon;
          const isSelected = activeCategory === catKey;
          return (
            <button
              key={catKey}
              type="button"
              onClick={() => setActiveCategory(catKey)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-sky-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>
                {meta.shortLabel} ({categoryCounts[catKey]})
              </span>
            </button>
          );
        })}
      </div>

      {/* Inline Interactive 3D Preview Drawer (when user clicks "Vezi structura în 3D") */}
      <div ref={viewerAnchorRef}>
        {active3DEntry && active3DEntry.relatedMeshNames && (
          <div className="rounded-2xl border border-sky-500/45 bg-sky-500/[0.06] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase text-sky-600 dark:text-sky-400">
                  INSPECȚIE 3D DIRECTĂ PENTRU TERMENUL SELECTAT
                </div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {active3DEntry.term}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={withBase(
                    `atlas/?mesh=${encodeURIComponent(active3DEntry.relatedMeshNames[0])}`
                  )}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/15"
                >
                  <span>Atlas 3D Complet</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setActive3DEntry(null)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-200 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-rose-400"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Închide 3D</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {active3DEntry.relatedMeshNames.map((meshName) => {
                const resolved = resolveCatalogEntry(meshName);
                return (
                  <span
                    key={meshName}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {resolved ? `${resolved.nameRo} (${resolved.nameLatin})` : meshName}
                  </span>
                );
              })}
            </div>

            <AnatomyViewer
              key={active3DEntry.id}
              highlightMuscles3D={active3DPartition.muscles}
              highlightBones3D={active3DPartition.bones}
              initialSelectedMesh={active3DEntry.relatedMeshNames[0]}
              initialLayerMode={
                active3DPartition.bones.length > 0 && active3DPartition.muscles.length === 0
                  ? 'skeleton-only'
                  : active3DPartition.bones.length > 0
                  ? 'muscles-translucent'
                  : 'muscles-opaque'
              }
              compact
              heightClass="h-[390px]"
              title={`Vizualizare 3D — ${active3DEntry.term.split('(')[0].trim()}`}
            />
          </div>
        )}
      </div>

      {/* Glossary Cards List */}
      {filteredTerms.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-8 text-center">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Niciun termen găsit pentru „{query}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveCategory('ALL');
            }}
            className="mt-3 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950"
          >
            Resetează filtrele
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 max-h-[760px] overflow-y-auto pr-1">
          {filteredTerms.map((entry) => {
            const catMeta = CATEGORY_META[entry.category];
            const has3D = Boolean(entry.relatedMeshNames && entry.relatedMeshNames.length > 0);
            const is3DActive = active3DEntry?.id === entry.id;

            return (
              <article
                key={entry.id}
                id={`term-${entry.id}`}
                className={`rounded-xl border p-4 transition-all space-y-3 ${
                  is3DActive
                    ? 'border-sky-500 bg-sky-500/[0.06] ring-1 ring-sky-500/35'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="space-y-1">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                      {entry.term}
                    </h4>
                  </div>

                  {has3D && (
                    <button
                      type="button"
                      onClick={() => handleOpenIn3D(entry)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
                        is3DActive
                          ? 'border-sky-500 bg-sky-500 text-slate-950'
                          : 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20'
                      }`}
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>
                        {is3DActive
                          ? 'Ascunde modelul 3D'
                          : `Vezi structura în 3D (${entry.relatedMeshNames!.length})`}
                      </span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs sm:text-[13px]">
                  {/* Formal ANC Definition */}
                  <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111827] p-3 leading-relaxed text-slate-700 dark:text-slate-300">
                    <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Definiție Examen ANC
                    </div>
                    <p>{entry.definition}</p>
                  </div>

                  {/* Practical Gym Translation */}
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.07] p-3 leading-relaxed text-slate-800 dark:text-slate-200">
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      <Dumbbell className="h-3 w-3" />
                      <span>Traducere Practică în Sală</span>
                    </div>
                    <p>{entry.gymTranslation}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default GlossaryExplorer;
