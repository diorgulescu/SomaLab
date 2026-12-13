'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Box, Dumbbell, X } from 'lucide-react';
import rawGlossary from '../../data/glossary.json';
import type { GlossaryCategory, GlossaryEntry } from './GlossaryExplorer';
import { withBase } from '../../lib/paths';

const GLOSSARY_LIST = rawGlossary as GlossaryEntry[];

const CATEGORY_LABELS: Record<GlossaryCategory, string> = {
  directii_si_plane: 'Direcții & Plane Anatomice',
  miscari_articulare: 'Mișcări Articulare',
  anatomie_musculo_scheletala: 'Anatomie Musculo-Scheletală',
  fiziologie_si_metabolism: 'Fiziologie & Metabolism',
  biomecanica_si_metodica: 'Biomecanică & Metodică',
};

interface PopoverCoords {
  top: number;
  left: number;
  placement: 'above' | 'below';
}

export function GlossaryTermPopover() {
  const glossaryMap = useMemo(() => {
    const map = new Map<string, GlossaryEntry>();
    for (const item of GLOSSARY_LIST) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);
  const [pinned, setPinned] = useState<boolean>(false);
  const [coords, setCoords] = useState<PopoverCoords>({
    top: 80,
    left: 24,
    placement: 'below',
  });

  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const computePosition = useCallback((el: HTMLElement): PopoverCoords => {
    const rect = el.getBoundingClientRect();
    const cardWidth = Math.min(380, window.innerWidth - 24);
    const estimatedHeight = 270;

    let left = rect.left + rect.width / 2 - cardWidth / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - cardWidth - 12));

    const spaceBelow = window.innerHeight - rect.bottom;
    if (spaceBelow >= estimatedHeight || rect.top < estimatedHeight) {
      return {
        top: Math.min(window.innerHeight - 80, rect.bottom + 8),
        left,
        placement: 'below',
      };
    }
    return {
      top: Math.max(12, rect.top - 8),
      left,
      placement: 'above',
    };
  }, []);

  useEffect(() => {
    const findTermEl = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      return target.closest<HTMLElement>('[data-glossary-term]');
    };

    const handleClick = (e: MouseEvent) => {
      const termEl = findTermEl(e.target);
      if (termEl) {
        const id = termEl.getAttribute('data-glossary-term');
        const entry = id ? glossaryMap.get(id) : undefined;
        if (entry) {
          e.preventDefault();
          clearCloseTimer();
          setCoords(computePosition(termEl));
          setActiveEntry(entry);
          setPinned(true);
          return;
        }
      }

      if (
        popoverRef.current &&
        e.target instanceof Node &&
        popoverRef.current.contains(e.target)
      ) {
        return;
      }

      setActiveEntry(null);
      setPinned(false);
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (pinned) return;
      const termEl = findTermEl(e.target);
      if (!termEl) return;
      const id = termEl.getAttribute('data-glossary-term');
      const entry = id ? glossaryMap.get(id) : undefined;
      if (!entry) return;
      clearCloseTimer();
      setCoords(computePosition(termEl));
      setActiveEntry(entry);
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (pinned) return;
      const termEl = findTermEl(e.target);
      if (!termEl) return;
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        setActiveEntry(null);
      }, 220);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEntry(null);
        setPinned(false);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const termEl = findTermEl(e.target);
        if (termEl) {
          const id = termEl.getAttribute('data-glossary-term');
          const entry = id ? glossaryMap.get(id) : undefined;
          if (entry) {
            e.preventDefault();
            setCoords(computePosition(termEl));
            setActiveEntry(entry);
            setPinned(true);
          }
        }
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearCloseTimer();
      document.removeEventListener('click', handleClick);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [glossaryMap, pinned, computePosition]);

  // Return a valid ReactElement (Fragment) on initial SSR render so @astrojs/react's check() recognizes the island
  if (!activeEntry) return <></>;

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Definiție glosar: ${activeEntry.term}`}
      onMouseEnter={clearCloseTimer}
      onMouseLeave={() => {
        if (!pinned) {
          closeTimerRef.current = window.setTimeout(() => setActiveEntry(null), 180);
        }
      }}
      style={{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        transform: coords.placement === 'above' ? 'translateY(-100%)' : undefined,
      }}
      className="fixed z-50 w-[min(380px,calc(100vw-24px))] rounded-2xl border border-sky-500/45 bg-white/98 dark:bg-[#0f172a]/98 backdrop-blur-md p-4 shadow-2xl ring-1 ring-slate-900/10 dark:ring-sky-400/20 space-y-2.5 text-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {CATEGORY_LABELS[activeEntry.category] ?? 'Glosar SomaLab'}
          </div>
          <div className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
            {activeEntry.term}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveEntry(null);
            setPinned(false);
          }}
          aria-label="Închide explicația"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
        <strong className="text-slate-900 dark:text-white">ANC: </strong>
        {activeEntry.definition}
      </p>

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] p-2.5 text-slate-800 dark:text-slate-200 leading-relaxed">
        <div className="mb-0.5 flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
          <Dumbbell className="h-3 w-3" />
          <span>În sală</span>
        </div>
        <p className="line-clamp-4">{activeEntry.gymTranslation}</p>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
        <a
          href={withBase(
            `lectii/00-glosar-si-limbaj-anatomic/?term=${encodeURIComponent(activeEntry.id)}`
          )}
          className="inline-flex items-center gap-1 font-bold text-sky-600 dark:text-sky-400 hover:underline"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Vezi în Glosar (M00)</span>
        </a>

        {activeEntry.relatedMeshNames && activeEntry.relatedMeshNames.length > 0 && (
          <a
            href={withBase(
              `atlas/?mesh=${encodeURIComponent(activeEntry.relatedMeshNames[0])}`
            )}
            className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25"
          >
            <Box className="h-3.5 w-3.5" />
            <span>Vezi 3D ({activeEntry.relatedMeshNames.length})</span>
          </a>
        )}
      </div>
    </div>
  );
}

export default GlossaryTermPopover;
