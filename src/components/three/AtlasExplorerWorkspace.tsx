'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Filter, Layers, Search } from 'lucide-react';
import AnatomyViewer from './AnatomyViewer';
import {
  type AnatomyCatalogItem,
  LESSON_SUMMARIES,
  getAllCatalogItems,
  getAssociatedLessonsForEntry,
  resolveCatalogEntry,
} from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function AtlasExplorerWorkspace() {
  const allItems = useMemo(() => getAllCatalogItems(), []);

  const [selectedMesh, setSelectedMesh] = useState<string | undefined>(undefined);
  const [moduleHighlightId, setModuleHighlightId] = useState<string>('NONE');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'muscle' | 'bone' | 'other'>(
    'muscle'
  );
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Read ?mesh= and ?module= query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const meshParam = params.get('mesh');
    const modParam = params.get('module')?.toUpperCase();

    if (meshParam) {
      const resolved = resolveCatalogEntry(meshParam);
      if (resolved) {
        setSelectedMesh(resolved.meshName);
        if (
          resolved.category === 'muscle' ||
          resolved.category === 'bone' ||
          resolved.category === 'other'
        ) {
          setCategoryFilter(resolved.category);
        }
      }
    }
    if (modParam && LESSON_SUMMARIES.some((l) => l.moduleId === modParam)) {
      setModuleHighlightId(modParam);
    }
  }, []);

  const regions = useMemo(() => {
    const set = new Set<string>();
    for (const item of allItems) {
      if (item.region) set.add(item.region);
    }
    return Array.from(set).sort();
  }, [allItems]);

  const counts = useMemo(() => {
    let muscles = 0;
    let bones = 0;
    let other = 0;
    for (const item of allItems) {
      if (item.category === 'muscle') muscles += 1;
      else if (item.category === 'bone') bones += 1;
      else other += 1;
    }
    return { total: allItems.length, muscles, bones, other };
  }, [allItems]);

  const activeModulePreset = useMemo(
    () => LESSON_SUMMARIES.find((l) => l.moduleId === moduleHighlightId) ?? null,
    [moduleHighlightId]
  );

  const highlightMuscles = useMemo(() => {
    if (activeModulePreset) return activeModulePreset.muscles;
    if (selectedMesh) {
      const item = resolveCatalogEntry(selectedMesh);
      if (item?.category === 'muscle') return [item.meshName];
    }
    return [];
  }, [activeModulePreset, selectedMesh]);

  const highlightBones = useMemo(() => {
    if (activeModulePreset) return activeModulePreset.bones;
    if (selectedMesh) {
      const item = resolveCatalogEntry(selectedMesh);
      if (item?.category === 'bone') return [item.meshName];
    }
    return [];
  }, [activeModulePreset, selectedMesh]);

  const filteredCatalog = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return allItems
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (regionFilter !== 'ALL' && item.region !== regionFilter) return false;
        if (!q) return true;
        const hay = normalizeText(
          `${item.nameRo} ${item.nameLatin} ${item.nameEn} ${item.meshName} ${item.region} ${
            item.subRegion ?? ''
          }`
        );
        return hay.includes(q);
      })
      .slice(0, 120);
  }, [allItems, categoryFilter, regionFilter, searchQuery]);

  const handlePickCatalogItem = (item: AnatomyCatalogItem) => {
    setSelectedMesh(item.meshName);
    const url = new URL(window.location.href);
    url.searchParams.set('mesh', item.meshName);
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <div className="space-y-6">
      {/* Header & Module Highlight Preset Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Box className="h-4 w-4" />
              Atlas Anatomic 3D Z-Anatomy • {counts.total} Structuri Indexate ({counts.muscles}{' '}
              Mușchi • {counts.bones} Oase • {counts.other} Articulații/Ligamente)
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Laborator Interactiv de Anatomie Musculo-Scheletică 3D
            </h1>
          </div>

          {/* Highlight by Curriculum Module Preset */}
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-sky-500 shrink-0" />
            <label htmlFor="module-3d-preset" className="sr-only">
              Evidențiază structurile unui modul
            </label>
            <select
              id="module-3d-preset"
              value={moduleHighlightId}
              onChange={(e) => setModuleHighlightId(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="NONE">Evidențiere liberă (fără filtru de modul)</option>
              {LESSON_SUMMARIES.map((l) => (
                <option key={l.moduleId} value={l.moduleId}>
                  Evidențiază {l.title} ({l.muscles.length}M / {l.bones.length}O)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interactive WebGL 3D Viewer */}
      <AnatomyViewer
        key={selectedMesh ?? 'atlas-root'}
        highlightMuscles3D={highlightMuscles}
        highlightBones3D={highlightBones}
        initialSelectedMesh={selectedMesh}
        initialLayerMode={
          categoryFilter === 'bone' && !activeModulePreset
            ? 'skeleton-only'
            : activeModulePreset
            ? 'muscles-translucent'
            : 'muscles-opaque'
        }
        heightClass="h-[540px] sm:h-[620px]"
        title={
          activeModulePreset
            ? `Atlas 3D — ${activeModulePreset.title}`
            : 'Atlas 3D Complet — Click pe orice mușchi sau os pentru inspecție'
        }
      />

      {/* Browsable Catalog Index */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Index Anatomic Complet (`anatomy-catalog.json`)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selectează orice reper din listă pentru a-l ilumina automat în scena 3D de mai sus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['muscle', `Mușchi (${counts.muscles})`],
                ['bone', `Oase (${counts.bones})`],
                ['other', `Ligamente & Altele (${counts.other})`],
                ['all', `Toate (${counts.total})`],
              ] as const
            ).map(([catKey, label]) => (
              <button
                key={catKey}
                type="button"
                onClick={() => setCategoryFilter(catKey)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  categoryFilter === catKey
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Anatomical Region Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Caută mușchi sau os în română, latină sau engleză (ex. pectoralis, cvadriceps, femur, scapula)..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="relative flex items-center">
            <Filter className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filtru regiune anatomică"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="ALL">Toate regiunile anatomice</option>
              {regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Catalog Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
          {filteredCatalog.map((item) => {
            const isSelected = selectedMesh === item.meshName;
            const lessons = getAssociatedLessonsForEntry(item);
            return (
              <div
                key={item.meshName}
                className={`rounded-xl border p-3 transition-all flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-400'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handlePickCatalogItem(item)}
                  className="text-left w-full"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-sky-600 dark:text-sky-400 font-bold">
                      {item.region}
                    </span>
                    <span className="rounded bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      {item.category === 'muscle'
                        ? 'Mușchi'
                        : item.category === 'bone'
                        ? 'Os'
                        : 'Articular'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-extrabold text-slate-900 dark:text-white">
                    {item.nameRo}
                  </div>
                  <div className="text-[11px] italic text-slate-500 dark:text-slate-400 line-clamp-1">
                    {item.termLatinEn}
                  </div>
                </button>

                {lessons.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
                    {lessons.slice(0, 4).map((l) => (
                      <a
                        key={l.moduleId}
                        href={withBase(`lectii/${l.slug}/`)}
                        className="rounded bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
                      >
                        {l.moduleId}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
