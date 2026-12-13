'use client';

import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import { loadProgress, PROGRESS_EVENT, type SomaLabProgressState } from '../../lib/progress';
import { withBase } from '../../lib/paths';

export interface NavLessonItem {
  slug: string;
  moduleNumber: number;
  moduleId: string;
  title: string;
  estimatedMinutes: number;
}

interface SidebarProgressNavProps {
  lessons: NavLessonItem[];
  currentPath: string;
}

export function SidebarProgressNav({ lessons, currentPath }: SidebarProgressNavProps) {
  const [progress, setProgress] = useState<SomaLabProgressState>({
    completedModules: [],
    moduleQuizBest: {},
    examHistory: [],
    completedCases: {},
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    const handler = () => setProgress(loadProgress());
    window.addEventListener(PROGRESS_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const completedCount = progress.completedModules.filter((id) => id !== 'M00').length;
  const pct = Math.round((completedCount / 12) * 100);
  const solvedCases = Object.values(progress.completedCases).filter((c) => c.passed).length;

  const mainLinks = [
    { href: '', label: 'Panou Central', icon: LayoutDashboard },
    { href: 'atlas/', label: 'Atlas Anatomic 3D', icon: Box },
    { href: 'evaluare/', label: 'Grile & Examen ANC', icon: Award },
    { href: 'cazuri-practice/', label: 'Simulator Cazuri (12)', icon: ClipboardList },
    { href: 'bibliografie/', label: 'Bibliografie & Licențe', icon: FileText },
  ];

  const isActiveHref = (rel: string) => {
    const target = withBase(rel).replace(/\/+$/, '') || '/';
    const curr = currentPath.replace(/\/+$/, '') || '/';
    return curr === target;
  };

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Progress Telemetry Card */}
      <div className="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-700 dark:text-slate-200">Progres Certificare ANC</span>
          <span className="font-mono text-sky-600 dark:text-sky-400">{pct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          <span>{completedCount}/12 module</span>
          <span>{solvedCases}/12 cazuri</span>
        </div>
      </div>

      {/* Main Lab Sections */}
      <div className="mb-4 space-y-1">
        <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Laborator &amp; Evaluare
        </div>
        {mainLinks.map((lnk) => {
          const Icon = lnk.icon;
          const active = isActiveHref(lnk.href);
          return (
            <a
              key={lnk.href || 'home'}
              href={withBase(lnk.href)}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-sky-500' : 'text-slate-400'}`} />
              <span>{lnk.label}</span>
            </a>
          );
        })}
      </div>

      {/* 12 Progressive Curriculum Modules */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Programa Unificată (M00 – M12)
        </div>
        <div className="space-y-1">
          {lessons.map((lesson) => {
            const href = `lectii/${lesson.slug}/`;
            const active = isActiveHref(href);
            const isDone = progress.completedModules.includes(lesson.moduleId);
            const quizRec = progress.moduleQuizBest[lesson.moduleId];
            const shortTitle = lesson.title.split(':')[0];

            return (
              <a
                key={lesson.slug}
                href={withBase(href)}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  active
                    ? 'bg-sky-500/15 text-sky-700 dark:text-sky-200 border border-sky-500/30 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-6 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                    isDone
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                      : active
                      ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : `M${String(lesson.moduleNumber).padStart(2, '0')}`}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  {lesson.moduleNumber === 0 && (
                    <span className="mb-0.5 inline-block rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.2 font-mono text-[9px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      Pre-curs · Începe aici
                    </span>
                  )}
                  <span className="line-clamp-2 block">{shortTitle}</span>
                  {quizRec && (
                    <span className="mt-0.5 inline-block font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                      Grilă: {quizRec.score}/{quizRec.total}
                    </span>
                  )}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg hover:bg-sky-400"
        aria-label="Deschide meniul de module"
      >
        <Menu className="h-4 w-4" />
        <span>Module ({completedCount}/12)</span>
      </button>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-80 max-w-[85vw] bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <BookOpen className="h-4 w-4 text-sky-400" />
                Navigare SomaLab
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#0d1425] p-4 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
        {navContent}
      </aside>
    </>
  );
}

export default SidebarProgressNav;
