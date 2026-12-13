'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Box, ClipboardCheck, Search, X } from 'lucide-react';
import searchData from '../../data/search-index.json';
import { withBase } from '../../lib/paths';

interface SearchEntry {
  id: string;
  kind: 'lectie' | 'sectiune' | 'atlas3d' | 'caz' | string;
  badge: string;
  title: string;
  subtitle: string;
  keywords: string;
  href: string;
}

const ENTRIES = searchData as SearchEntry[];

function normalizeRo(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'lectie' | 'atlas3d' | 'caz'>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = normalizeRo(query.trim());
    const pool = ENTRIES.filter((item) => {
      if (kindFilter === 'lectie' && item.kind !== 'lectie' && item.kind !== 'sectiune') return false;
      if (kindFilter === 'atlas3d' && item.kind !== 'atlas3d') return false;
      if (kindFilter === 'caz' && item.kind !== 'caz') return false;
      return true;
    });

    if (!q) return pool.slice(0, 14);

    const terms = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ item: SearchEntry; score: number }> = [];

    for (const item of pool) {
      const tNorm = normalizeRo(item.title);
      const sNorm = normalizeRo(item.subtitle);
      const kNorm = normalizeRo(item.keywords);
      let score = 0;
      let allMatch = true;

      for (const term of terms) {
        if (tNorm.includes(term)) score += tNorm.startsWith(term) ? 12 : 8;
        else if (sNorm.includes(term)) score += 4;
        else if (kNorm.includes(term)) score += 2;
        else {
          allMatch = false;
          break;
        }
      }
      if (allMatch && score > 0) {
        if (item.kind === 'lectie') score += 3;
        scored.push({ item, score });
      }
    }

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
      .map((s) => s.item);
  }, [query, kindFilter]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, kindFilter]);

  const handleModalKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      window.location.href = withBase(results[activeIdx].href);
      setOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:border-sky-500 dark:hover:border-sky-400 transition-colors w-44 sm:w-64 justify-between"
        aria-label="Deschide căutarea rapidă în SomaLab"
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <Search className="h-3.5 w-3.5 text-sky-500 shrink-0" />
          <span className="truncate">Caută lecție, mușchi 3D, enzimă...</span>
        </span>
        <kbd className="hidden sm:inline-block rounded bg-slate-200 dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-400">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 backdrop-blur-sm p-4 pt-14 sm:pt-20"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Căutare instantă SomaLab"
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleModalKey}
          >
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
              <Search className="h-4 w-4 text-sky-500 shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Caută (ex. Henneman, PFK-1, supraspinos, trohanter, PAR-Q+, BLS)..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Închide căutarea"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-2 text-xs">
              {[
                { id: 'all', label: 'Toate' },
                { id: 'lectie', label: 'Module & Secțiuni' },
                { id: 'atlas3d', label: 'Mușchi & Oase 3D' },
                { id: 'caz', label: 'Cazuri Practice' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKindFilter(tab.id as typeof kindFilter)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    kindFilter === tab.id
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/40'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {results.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Niciun rezultat găsit pentru „{query}”. Încearcă termeni în română sau latină (ex. „solear”, „CPT-I”, „pârghii”).
                </div>
              ) : (
                results.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <a
                      key={item.id}
                      href={withBase(item.href)}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActiveIdx(idx)}
                      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                        isActive ? 'bg-sky-500/10 dark:bg-sky-500/15' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0 text-sky-500">
                        {item.kind === 'atlas3d' ? (
                          <Box className="h-4 w-4 text-emerald-400" />
                        ) : item.kind === 'caz' ? (
                          <ClipboardCheck className="h-4 w-4 text-amber-400" />
                        ) : (
                          <BookOpen className="h-4 w-4 text-sky-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            {item.badge}
                          </span>
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {item.title}
                          </span>
                        </div>
                        {item.subtitle && (
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </a>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-2 text-[11px] text-slate-500">
              <span>Index 100% client-side offline ({ENTRIES.length} intrări indexate)</span>
              <span>↑↓ navigare • Enter deschide • Esc închide</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SearchModal;
