'use client';

import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Circle } from 'lucide-react';
import {
  loadProgress,
  markLastVisitedLesson,
  PROGRESS_EVENT,
  toggleModuleCompleted,
} from '../../lib/progress';
import { withBase } from '../../lib/paths';

interface LessonCompletionBarProps {
  moduleId: string;
  slug: string;
}

export function LessonCompletionBar({ moduleId, slug }: LessonCompletionBarProps) {
  const [completed, setCompleted] = useState(false);
  const [quizBest, setQuizBest] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    markLastVisitedLesson(slug);
    const sync = () => {
      const st = loadProgress();
      setCompleted(st.completedModules.includes(moduleId));
      setQuizBest(st.moduleQuizBest[moduleId] ?? null);
    };
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, [moduleId, slug]);

  const handleToggle = () => {
    const next = toggleModuleCompleted(moduleId);
    setCompleted(next.completedModules.includes(moduleId));
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
          completed
            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
            : 'bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-sky-400'
        }`}
      >
        {completed ? (
          <>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Modul Parcurs ({moduleId})</span>
          </>
        ) : (
          <>
            <Circle className="h-4 w-4 text-slate-400" />
            <span>Marchează ca Parcurs</span>
          </>
        )}
      </button>

      {moduleId === 'M00' ? (
        <a
          href={withBase('lectii/01-anatomie-functionala-aparat-locomotor/')}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors shadow-sm"
        >
          <span>Continuă cu Modulul 01 →</span>
        </a>
      ) : (
        <a
          href={withBase(`evaluare/?module=${moduleId}`)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors shadow-sm"
        >
          <Award className="h-4 w-4" />
          <span>
            Testează Grila {moduleId} (15 itemi{quizBest ? ` • Record: ${quizBest.score}/${quizBest.total}` : ''})
          </span>
        </a>
      )}
    </div>
  );
}

export default LessonCompletionBar;
