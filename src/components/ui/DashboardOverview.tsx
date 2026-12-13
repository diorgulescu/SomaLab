'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  ClipboardCheck,
  Clock,
  RotateCcw,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { LESSON_SUMMARIES } from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';
import {
  PROGRESS_EVENT,
  type SomaLabProgressState,
  loadProgress,
  resetAllProgress,
} from '../../lib/progress';

export default function DashboardOverview() {
  const [progress, setProgress] = useState<SomaLabProgressState>(() => loadProgress());
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, []);

  const totalModules = 12;
  const completedModulesCount = progress.completedModules.filter((id) => id !== 'M00').length;
  const quizzesPassedCount = Object.values(progress.moduleQuizBest).filter(
    (q) => q.score / q.total >= 0.7
  ).length;
  const casesPassedCount = Object.values(progress.completedCases).filter(
    (c) => c.passed
  ).length;

  const bestExam = progress.examHistory.reduce<number | null>(
    (best, item) => (best === null ? item.score : Math.max(best, item.score)),
    null
  );

  // Weighted overall certification readiness: 40% modules read, 30% module quizzes >=70%, 30% practical cases passed
  const overallReadinessPct = Math.round(
    (completedModulesCount / totalModules) * 40 +
      (quizzesPassedCount / totalModules) * 30 +
      (casesPassedCount / 12) * 30
  );

  const resumeLesson =
    LESSON_SUMMARIES.find((l) => l.slug === progress.lastVisitedSlug) ??
    LESSON_SUMMARIES.find((l) => !progress.completedModules.includes(l.moduleId)) ??
    LESSON_SUMMARIES[0];

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetAllProgress();
    setConfirmReset(false);
  };

  return (
    <section className="space-y-5">
      {/* Hero Technical Lab Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/15 border border-sky-500/30 px-2.5 py-1 font-bold text-sky-700 dark:text-sky-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                STANDARD ANC COR 342302 &amp; COR 342303
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-300">
                <WifiOff className="h-3.5 w-3.5" />
                100% OFFLINE PWA • ATLAS 3D LOCAL
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              SomaLab — Anatomie Funcțională, Biomecanică și Fiziologia Efortului
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Platformă tehnică structurată în <strong>12 module unificate</strong> (anatomie
              funcțională pe 826 structuri 3D, căi metabolice ATP-CP / glicoliză / fosforilare
              oxidativă, biomecanică aplicată, screening PAR-Q+, periodizare, nutriție și SSM/BLS),
              proiectată pentru pregătirea riguroasă a probei scrise și practice ANC.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {resumeLesson && (
                <a
                  href={withBase(`lectii/${resumeLesson.slug}/`)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-sm transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  {progress.lastVisitedSlug
                    ? `Continuă ${resumeLesson.moduleId}`
                    : 'Începe cu M00: Glosar & Limbaj'}
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}

              <a
                href={withBase('atlas/')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-sky-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 transition-colors"
              >
                <Box className="h-4 w-4 text-sky-500" />
                Deschide Atlasul 3D
              </a>

              <a
                href={withBase('evaluare/?mode=exam')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 transition-colors"
              >
                <Clock className="h-4 w-4" />
                Simulare Examen ANC
              </a>
            </div>
          </div>

          {/* Readiness Telemetry Box */}
          <div className="w-full lg:w-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pregătire Certificare
              </span>
              <span className="font-mono text-xl font-extrabold text-sky-600 dark:text-sky-400">
                {overallReadinessPct}%
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${overallReadinessPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Module Parcurse
                </div>
                <div className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white font-mono">
                  {completedModulesCount} / 12
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Grile ≥ 70%
                </div>
                <div className="mt-0.5 text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                  {quizzesPassedCount} / 12
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Cazuri Practice
                </div>
                <div className="mt-0.5 text-base font-extrabold text-sky-600 dark:text-sky-400 font-mono">
                  {casesPassedCount} / 12
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Record Examen
                </div>
                <div className="mt-0.5 text-base font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                  {bestExam !== null ? `${bestExam}/30` : '—/30'}
                </div>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>Salvat local (`localStorage`)</span>
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center gap-1 font-semibold ${
                  confirmReset
                    ? 'text-rose-500 font-bold'
                    : 'text-slate-400 hover:text-rose-400'
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                {confirmReset ? 'Confirmă ștergerea?' : 'Reset progres'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Quick Interactive Modules Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href={withBase('atlas/')}
          className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 hover:border-sky-500/60 transition-all shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <Box className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs text-slate-400 group-hover:text-sky-400">
              826 structuri →
            </span>
          </div>
          <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white group-hover:text-sky-400 transition-colors">
            Atlas Anatomic 3D Interactiv
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            426 mușchi, 210 oase și 190 structuri articulare Z-Anatomy cu straturi opace,
            semi-transparente, doar schelet și selecție directă la click.
          </p>
        </a>

        <a
          href={withBase('evaluare/')}
          className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 hover:border-emerald-500/60 transition-all shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Award className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs text-slate-400 group-hover:text-emerald-400">
              180 întrebări →
            </span>
          </div>
          <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-400 transition-colors">
            Motor Grile &amp; Examen Scris ANC
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Antrenament pe fiecare modul cu aprinderea mușchilor în 3D la explicație + simulare
            cronometrată oficială de 30 întrebări aleatorii.
          </p>
        </a>

        <a
          href={withBase('cazuri-practice/')}
          className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 hover:border-amber-500/60 transition-all shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs text-slate-400 group-hover:text-amber-400">
              12 cazuri × 4 pași →
            </span>
          </div>
          <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white group-hover:text-amber-400 transition-colors">
            Simulator Probă Practică (Studii de Caz)
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            12 dosare realiste de clienți (sedentarism, HTA controlată, limitări articulare,
            hipertrofie vs. slăbire) cu decizii PAR-Q+, dozaj, regresii și cueing.
          </p>
        </a>
      </div>
    </section>
  );
}
