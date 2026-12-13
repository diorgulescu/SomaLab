'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import rawQuizBank from '../../data/assessments/theory-quizzes.json';
import AnatomyViewer from '../three/AnatomyViewer';
import { LESSON_SUMMARIES, resolveCatalogEntry } from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';
import {
  type ExamAttemptRecord,
  type ModuleQuizRecord,
  PROGRESS_EVENT,
  loadProgress,
  recordExamAttempt,
  recordModuleQuizScore,
} from '../../lib/progress';

type QuizDifficulty = 'fundamental' | 'aplicat' | 'capcana';

interface QuizModuleMeta {
  moduleId: string;
  moduleNumber: number;
  quizId: string;
  title: string;
  questionCount: number;
  difficultyBreakdown: {
    fundamental: number;
    aplicat: number;
    capcana: number;
  };
}

interface QuizQuestion {
  id: string;
  moduleId: string;
  quizId: string;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  highlightMuscles3D: string[];
}

interface QuizBankData {
  metadata: {
    passingThresholdPct: number;
    totalQuestions: number;
  };
  modules: QuizModuleMeta[];
  questions: QuizQuestion[];
}

const QUIZ_BANK = rawQuizBank as unknown as QuizBankData;
const EXAM_QUESTION_COUNT = 30;
const EXAM_DURATION_SEC = 45 * 60; // 45 minutes official simulation

const DIFFICULTY_LABELS: Record<
  QuizDifficulty,
  { label: string; badgeClass: string }
> = {
  fundamental: {
    label: 'Fundamental (40%)',
    badgeClass:
      'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  aplicat: {
    label: 'Aplicat: Metabolism / Biomecanică (40%)',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  capcana: {
    label: 'Capcană Examen ANC (20%)',
    badgeClass:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Stratified random draw of 30 questions across all 12 modules:
 * - At least 2 questions from every module (24 questions) + 6 random questions from distinct remaining modules
 * - Maintains the ~40% fundamental (12), ~40% aplicat (12), ~20% capcana (6) exam balance.
 */
function generateStratifiedExamQuestions(allQuestions: QuizQuestion[]): QuizQuestion[] {
  const fundamentals = shuffleArray(
    allQuestions.filter((q) => q.difficulty === 'fundamental')
  );
  const applied = shuffleArray(
    allQuestions.filter((q) => q.difficulty === 'aplicat')
  );
  const traps = shuffleArray(
    allQuestions.filter((q) => q.difficulty === 'capcana')
  );

  const picked: QuizQuestion[] = [];
  const usedIds = new Set<string>();
  const moduleCounts: Record<string, number> = {};

  const pickWithModuleSpread = (pool: QuizQuestion[], targetCount: number) => {
    let added = 0;
    // Pass 1: prioritize modules with fewer picked items so all 12 modules are covered
    const sortedByModuleNeed = [...pool].sort(
      (a, b) => (moduleCounts[a.moduleId] || 0) - (moduleCounts[b.moduleId] || 0)
    );
    for (const q of sortedByModuleNeed) {
      if (added >= targetCount) break;
      if (usedIds.has(q.id)) continue;
      if ((moduleCounts[q.moduleId] || 0) >= 3) continue;
      usedIds.add(q.id);
      moduleCounts[q.moduleId] = (moduleCounts[q.moduleId] || 0) + 1;
      picked.push(q);
      added += 1;
    }
    // Pass 2: fill any remainder
    for (const q of pool) {
      if (added >= targetCount) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      moduleCounts[q.moduleId] = (moduleCounts[q.moduleId] || 0) + 1;
      picked.push(q);
      added += 1;
    }
  };

  pickWithModuleSpread(fundamentals, 12);
  pickWithModuleSpread(applied, 12);
  pickWithModuleSpread(traps, 6);

  return shuffleArray(picked).slice(0, EXAM_QUESTION_COUNT);
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QuizEngine() {
  const [mode, setMode] = useState<'module' | 'exam'>('module');

  // Saved progress state
  const [moduleBestMap, setModuleBestMap] = useState<Record<string, ModuleQuizRecord>>({});
  const [examHistory, setExamHistory] = useState<ExamAttemptRecord[]>([]);

  // Module training state
  const [selectedModuleId, setSelectedModuleId] = useState<string>('M01');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | QuizDifficulty>('all');
  const [moduleQuestionIdx, setModuleQuestionIdx] = useState<number>(0);
  const [moduleAnswers, setModuleAnswers] = useState<Record<string, number>>({});
  const [show3DInTraining, setShow3DInTraining] = useState<boolean>(true);
  const [moduleSummarySaved, setModuleSummarySaved] = useState<boolean>(false);

  // ANC Exam Simulator state
  const [examPhase, setExamPhase] = useState<'intro' | 'running' | 'review'>('intro');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examIdx, setExamIdx] = useState<number>(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(EXAM_DURATION_SEC);
  const [elapsedExamSec, setElapsedExamSec] = useState<number>(0);
  const [reviewFilter, setReviewFilter] = useState<'mistakes' | 'all'>('mistakes');
  const [activeReview3DId, setActiveReview3DId] = useState<string | null>(null);

  // Sync progress and URL query parameters on mount
  useEffect(() => {
    const sync = () => {
      const state = loadProgress();
      setModuleBestMap(state.moduleQuizBest);
      setExamHistory(state.examHistory);
    };
    sync();

    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('mode');
    const urlModule = params.get('module')?.toUpperCase();

    if (urlMode === 'exam') {
      setMode('exam');
    } else if (
      urlModule &&
      QUIZ_BANK.modules.some((m) => m.moduleId === urlModule)
    ) {
      setMode('module');
      setSelectedModuleId(urlModule);
    }

    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, []);

  // Filtered questions for Module Training
  const activeModuleMeta = useMemo(
    () =>
      QUIZ_BANK.modules.find((m) => m.moduleId === selectedModuleId) ??
      QUIZ_BANK.modules[0],
    [selectedModuleId]
  );

  const activeLessonRef = useMemo(
    () => LESSON_SUMMARIES.find((l) => l.moduleId === selectedModuleId),
    [selectedModuleId]
  );

  const moduleQuestions = useMemo(() => {
    return QUIZ_BANK.questions.filter((q) => {
      if (q.moduleId !== selectedModuleId) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [selectedModuleId, difficultyFilter]);

  const currentModuleQ = moduleQuestions[moduleQuestionIdx] ?? moduleQuestions[0];

  const handleSelectModule = (modId: string) => {
    setSelectedModuleId(modId);
    setModuleQuestionIdx(0);
    setModuleAnswers({});
    setModuleSummarySaved(false);
    const url = new URL(window.location.href);
    url.searchParams.set('module', modId);
    url.searchParams.delete('mode');
    window.history.replaceState({}, '', url.toString());
  };

  const handleDifficultyChange = (nextDiff: 'all' | QuizDifficulty) => {
    setDifficultyFilter(nextDiff);
    setModuleQuestionIdx(0);
    setModuleAnswers({});
    setModuleSummarySaved(false);
  };

  const handleModuleAnswer = (questionId: string, optionIdx: number) => {
    if (moduleAnswers[questionId] !== undefined) return; // Lock first choice in training mode
    const nextAnswers = { ...moduleAnswers, [questionId]: optionIdx };
    setModuleAnswers(nextAnswers);

    // Auto-record score if all 15 questions of the module have been answered
    if (
      difficultyFilter === 'all' &&
      Object.keys(nextAnswers).length === moduleQuestions.length
    ) {
      const score = moduleQuestions.reduce(
        (acc, q) => acc + (nextAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      recordModuleQuizScore(selectedModuleId, score, moduleQuestions.length);
      setModuleSummarySaved(true);
    }
  };

  const handleResetModuleQuiz = () => {
    setModuleAnswers({});
    setModuleQuestionIdx(0);
    setModuleSummarySaved(false);
  };

  const moduleAnsweredCount = moduleQuestions.filter(
    (q) => moduleAnswers[q.id] !== undefined
  ).length;
  const moduleCorrectCount = moduleQuestions.reduce(
    (acc, q) => acc + (moduleAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  // Exam Simulator lifecycle & countdown timer
  const finishExam = useCallback(
    (questionsSnapshot: QuizQuestion[], answersSnapshot: Record<string, number>, remSec: number) => {
      const usedSec = Math.max(1, EXAM_DURATION_SEC - remSec);
      const finalScore = questionsSnapshot.reduce(
        (acc, q) => acc + (answersSnapshot[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      setElapsedExamSec(usedSec);
      setExamPhase('review');
      recordExamAttempt(finalScore, questionsSnapshot.length, usedSec);

      const mistakesCount = questionsSnapshot.length - finalScore;
      setReviewFilter(mistakesCount > 0 ? 'mistakes' : 'all');
      const firstWrong = questionsSnapshot.find(
        (q) => answersSnapshot[q.id] !== q.correctIndex
      );
      setActiveReview3DId(firstWrong?.id ?? questionsSnapshot[0]?.id ?? null);
    },
    []
  );

  useEffect(() => {
    if (mode !== 'exam' || examPhase !== 'running') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishExam(examQuestions, examAnswers, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, examPhase, examQuestions, examAnswers, finishExam]);

  const startNewExam = () => {
    const drawn = generateStratifiedExamQuestions(QUIZ_BANK.questions);
    setExamQuestions(drawn);
    setExamAnswers({});
    setExamIdx(0);
    setSecondsLeft(EXAM_DURATION_SEC);
    setElapsedExamSec(0);
    setActiveReview3DId(null);
    setExamPhase('running');

    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'exam');
    url.searchParams.delete('module');
    window.history.replaceState({}, '', url.toString());
  };

  const examScore = useMemo(
    () =>
      examQuestions.reduce(
        (acc, q) => acc + (examAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      ),
    [examQuestions, examAnswers]
  );

  const examAnsweredCount = Object.keys(examAnswers).length;
  const currentExamQ = examQuestions[examIdx];

  const reviewedExamQuestions = useMemo(() => {
    if (reviewFilter === 'all') return examQuestions;
    return examQuestions.filter((q) => examAnswers[q.id] !== q.correctIndex);
  }, [examQuestions, examAnswers, reviewFilter]);

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400 font-bold">
              <ShieldCheck className="h-4 w-4" />
              Centrul de Evaluare Teoretică ANC • {QUIZ_BANK.metadata.totalQuestions} Întrebări Grilă
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Pregătire Probă Scrisă (COR 342302 &amp; COR 342303)
            </h1>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setMode('module')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                mode === 'module'
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Antrenament pe Modul
            </button>
            <button
              type="button"
              onClick={() => setMode('exam')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                mode === 'exam'
                  ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Simulare Examen ANC (30 grile)
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: ANTRENAMENT PE MODUL (Immediate Feedback + 3D Muscle Highlight)
      ====================================================================== */}
      {mode === 'module' && (
        <div className="space-y-5">
          {/* Module Selector Strip (M01..M12) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Selectează Modulul (15 întrebări / modul)
              </span>
              {activeLessonRef && (
                <a
                  href={withBase(`lectii/${activeLessonRef.slug}/`)}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  ← Recitește Lecția {selectedModuleId}
                </a>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
              {QUIZ_BANK.modules.map((mod) => {
                const isSelected = mod.moduleId === selectedModuleId;
                const saved = moduleBestMap[mod.moduleId];
                const passed = saved && saved.score / saved.total >= 0.7;

                return (
                  <button
                    key={mod.moduleId}
                    type="button"
                    onClick={() => handleSelectModule(mod.moduleId)}
                    title={mod.title}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300 font-extrabold ring-1 ring-sky-500/40'
                        : passed
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold hover:border-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    <span className="font-mono">{mod.moduleId}</span>
                    <span className="mt-0.5 text-[10px] font-mono opacity-80">
                      {saved ? `${saved.score}/${saved.total}` : '—/15'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Module Title & Difficulty Filter */}
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeModuleMeta.moduleId}: {activeModuleMeta.title}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Progres sesiune curentă:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {moduleCorrectCount} corecte
                  </strong>{' '}
                  din {moduleAnsweredCount} răspunse (total listă: {moduleQuestions.length})
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'Toate (15)'],
                    ['fundamental', 'Fundamentale (6)'],
                    ['aplicat', 'Aplicate (6)'],
                    ['capcana', 'Capcană (3)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDifficultyChange(key)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      difficultyFilter === key
                        ? 'bg-sky-500 text-slate-950 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}

                {moduleAnsweredCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetModuleQuiz}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-400"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Module Completion Banner */}
          {moduleAnsweredCount === moduleQuestions.length && moduleQuestions.length > 0 && (
            <div
              className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
                moduleCorrectCount / moduleQuestions.length >= 0.7
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Award
                  className={`h-8 w-8 shrink-0 ${
                    moduleCorrectCount / moduleQuestions.length >= 0.7
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                />
                <div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    Scor {selectedModuleId}: {moduleCorrectCount} / {moduleQuestions.length} (
                    {Math.round((moduleCorrectCount / moduleQuestions.length) * 100)}%)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {moduleCorrectCount / moduleQuestions.length >= 0.7
                      ? 'Prag ANC depășit (≥70%). Scorul maxim și progresul modulului au fost salvate local.'
                      : 'Sub pragul recomandat ANC de 70%. Parcurge explicațiile și structurile 3D înainte de reluare.'}
                    {moduleSummarySaved ? ' (Salvat în localStorage)' : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetModuleQuiz}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reia Antrenamentul
              </button>
            </div>
          )}

          {/* Question Navigator Dots */}
          {currentModuleQ && (
            <div className="flex flex-wrap items-center gap-1.5">
              {moduleQuestions.map((q, idx) => {
                const chosen = moduleAnswers[q.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = isAnswered && chosen === q.correctIndex;
                const isCurrent = idx === moduleQuestionIdx;

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setModuleQuestionIdx(idx)}
                    className={`h-8 w-8 rounded-lg font-mono text-xs font-bold border transition-all ${
                      isCurrent
                        ? 'ring-2 ring-sky-400 border-sky-500 bg-sky-500/20 text-sky-700 dark:text-sky-200'
                        : !isAnswered
                        ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-500 hover:border-slate-400'
                        : isCorrect
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Question Card */}
          {currentModuleQ && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                    Întrebarea {moduleQuestionIdx + 1} / {moduleQuestions.length} • {currentModuleQ.id}
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                      DIFFICULTY_LABELS[currentModuleQ.difficulty].badgeClass
                    }`}
                  >
                    {DIFFICULTY_LABELS[currentModuleQ.difficulty].label}
                  </span>
                </div>

                {currentModuleQ.highlightMuscles3D.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-sky-600 dark:text-sky-400">
                    <Box className="h-3.5 w-3.5" />
                    {currentModuleQ.highlightMuscles3D.length} structuri 3D asociate
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {currentModuleQ.question}
              </h2>

              {/* Answer Options */}
              <div className="mt-5 space-y-2.5">
                {currentModuleQ.options.map((optionText, optIdx) => {
                  const chosenIdx = moduleAnswers[currentModuleQ.id];
                  const isAnswered = chosenIdx !== undefined;
                  const isThisChosen = chosenIdx === optIdx;
                  const isThisCorrect = currentModuleQ.correctIndex === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);

                  let cardStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-400 dark:hover:border-sky-500/60 text-slate-800 dark:text-slate-200';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      cardStyle =
                        'border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500/40';
                    } else if (isThisChosen) {
                      cardStyle =
                        'border-rose-500 bg-rose-500/15 text-rose-950 dark:text-rose-100 ring-1 ring-rose-500/40';
                    } else {
                      cardStyle =
                        'border-slate-200 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleModuleAnswer(currentModuleQ.id, optIdx)}
                      className={`w-full flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 text-left text-sm transition-all ${cardStyle}`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-extrabold ${
                          isAnswered && isThisCorrect
                            ? 'bg-emerald-500 text-slate-950'
                            : isAnswered && isThisChosen
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1 leading-relaxed">{optionText}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500 mt-0.5" />
                      )}
                      {isAnswered && isThisChosen && !isThisCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next Navigation */}
              <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={moduleQuestionIdx === 0}
                  onClick={() => setModuleQuestionIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-sky-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterioară
                </button>

                <span className="text-xs font-mono text-slate-400">
                  {moduleAnswers[currentModuleQ.id] !== undefined
                    ? 'Explicație & Atlas 3D afișate mai jos'
                    : 'Selectează o variantă pentru validare imediată'}
                </span>

                <button
                  type="button"
                  disabled={moduleQuestionIdx >= moduleQuestions.length - 1}
                  onClick={() =>
                    setModuleQuestionIdx((i) =>
                      Math.min(moduleQuestions.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-40 transition-colors"
                >
                  Următoarea
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Immediate Explanation + 3D Muscle Lighting */}
              {moduleAnswers[currentModuleQ.id] !== undefined && (
                <div className="mt-6 space-y-4 rounded-2xl border border-sky-500/30 bg-sky-500/5 dark:bg-slate-900/80 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      <Sparkles className="h-4 w-4" />
                      Explicație Științifică &amp; Justificare Barem ANC
                    </div>

                    {currentModuleQ.highlightMuscles3D.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShow3DInTraining((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
                      >
                        {show3DInTraining ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Ascunde Viewer 3D
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Arată Mușchii în 3D
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {currentModuleQ.explanation}
                  </p>

                  {currentModuleQ.highlightMuscles3D.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mr-1">
                          Mușchi evidențiați 3D:
                        </span>
                        {currentModuleQ.highlightMuscles3D.map((meshKey) => {
                          const entry = resolveCatalogEntry(meshKey);
                          return (
                            <a
                              key={meshKey}
                              href={withBase(`atlas/?mesh=${encodeURIComponent(meshKey)}`)}
                              className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
                            >
                              {entry ? entry.nameRo : meshKey}
                            </a>
                          );
                        })}
                      </div>

                      {show3DInTraining && (
                        <AnatomyViewer
                          highlightMuscles3D={currentModuleQ.highlightMuscles3D}
                          initialLayerMode="muscles-translucent"
                          initialSelectedMesh={currentModuleQ.highlightMuscles3D[0]}
                          compact
                          heightClass="h-[360px]"
                          title={`Evidențiere 3D — ${currentModuleQ.id}`}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 2: SIMULARE EXAMEN ANC (30 Random Questions, Timer, Mistake Review)
      ====================================================================== */}
      {mode === 'exam' && (
        <div className="space-y-6">
          {/* PHASE A: EXAM INTRO & HISTORY */}
          {examPhase === 'intro' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-sm space-y-5">
                <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  <Target className="h-3.5 w-3.5" />
                  PROTOCOL OFICIAL SIMULARE PROBĂ SCRISĂ ANC
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  Chestionar Aleatoriu Stratificat — 30 Întrebări în 45 Minute
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Simulatorul extrage aleatoriu <strong>30 de întrebări unice</strong> din baza
                  celor 180 de itemi (acoperind toate cele 12 module din programa COR 342302 /
                  342303 și păstrând ponderea de examen: 12 fundamentale, 12 aplicate pe
                  metabolism/biomecanică/dozaj și 6 întrebări-capcană).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
                    <div className="font-mono text-slate-400">TIMP ALOCAT</div>
                    <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                      45:00 min
                    </div>
                    <div className="text-slate-500">Predare automată la expirare</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
                    <div className="font-mono text-slate-400">PRAG PROMOVARE</div>
                    <div className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                      70% (21 / 30)
                    </div>
                    <div className="text-slate-500">Minim 21 răspunsuri corecte</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
                    <div className="font-mono text-slate-400">FEEDBACK &amp; 3D</div>
                    <div className="mt-1 text-lg font-extrabold text-sky-600 dark:text-sky-400">
                      La Finalizare
                    </div>
                    <div className="text-slate-500">Recapitulare greșeli + Atlas 3D</div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={startNewExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition-colors"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Pornește Simularea Examenului ANC
                  </button>
                </div>
              </div>

              {/* Exam History Panel */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Istoric Simulări Salvate ({examHistory.length})
                </h3>

                {examHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Nu ai finalizat încă nicio simulare completă de examen. Rezultatele tale vor
                    fi salvate automat în browser (`localStorage`) pentru monitorizarea
                    progresului offline.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {examHistory.map((att) => {
                      const pct = Math.round((att.score / att.total) * 100);
                      return (
                        <div
                          key={att.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {att.score}/{att.total} ({pct}%)
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {new Date(att.date).toLocaleDateString('ro-RO')} •{' '}
                              {formatClock(att.durationSec)}
                            </div>
                          </div>
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold ${
                              att.passed
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {att.passed ? 'PROMOVAT' : 'RESPINS'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PHASE B: RUNNING EXAM */}
          {examPhase === 'running' && currentExamQ && (
            <div className="space-y-5">
              {/* Sticky Timer & Submit Bar */}
              <div className="sticky top-16 z-20 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-base font-extrabold ${
                      secondsLeft <= 60
                        ? 'border-rose-500 bg-rose-500/20 text-rose-600 dark:text-rose-300 animate-pulse'
                        : secondsLeft <= 300
                        ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white'
                    }`}
                  >
                    <Clock className="h-4 w-4" />
                    {formatClock(secondsLeft)}
                  </div>

                  <div className="text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Completate: {examAnsweredCount} / {examQuestions.length}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Poți revizui orice întrebare înainte de predare
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => finishExam(examQuestions, examAnswers, secondsLeft)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Predă Lucrarea ({examAnsweredCount}/{examQuestions.length})
                </button>
              </div>

              {/* 1..30 Navigator Grid */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
                <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
                  {examQuestions.map((q, idx) => {
                    const isAnswered = examAnswers[q.id] !== undefined;
                    const isCurrent = idx === examIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setExamIdx(idx)}
                        className={`h-8 rounded-lg font-mono text-xs font-bold border transition-all ${
                          isCurrent
                            ? 'ring-2 ring-sky-400 border-sky-500 bg-sky-500 text-slate-950'
                            : isAnswered
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-500 hover:border-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Exam Question Card (No spoilers during exam) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-bold text-slate-700 dark:text-slate-200">
                    Subiectul {examIdx + 1} / {examQuestions.length}
                  </span>
                  <span className="rounded-md bg-sky-500/10 border border-sky-500/30 px-2.5 py-1 text-sky-700 dark:text-sky-300">
                    Modul {currentExamQ.moduleId}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {currentExamQ.question}
                </h2>

                <div className="mt-5 space-y-2.5">
                  {currentExamQ.options.map((optText, optIdx) => {
                    const selected = examAnswers[currentExamQ.id] === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setExamAnswers((prev) => ({
                            ...prev,
                            [currentExamQ.id]: optIdx,
                          }))
                        }
                        className={`w-full flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 text-left text-sm transition-all ${
                          selected
                            ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white ring-1 ring-sky-500/40 font-semibold'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-400 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-extrabold ${
                            selected
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="flex-1 leading-relaxed">{optText}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={examIdx === 0}
                    onClick={() => setExamIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Subiectul anterior
                  </button>

                  {examIdx < examQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setExamIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Subiectul următor
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => finishExam(examQuestions, examAnswers, secondsLeft)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Finalizează și Vezi Punctajul
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PHASE C: EXAM SCORE & MISTAKE REVIEW */}
          {examPhase === 'review' && (
            <div className="space-y-6">
              {/* Score Hero Summary */}
              <div
                className={`rounded-2xl border p-6 shadow-sm ${
                  examScore / examQuestions.length >= 0.7
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-extrabold uppercase">
                      {examScore / examQuestions.length >= 0.7 ? (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                          <Award className="h-4 w-4" />
                          ADMIS / PROMOVAT SIMULAREA ANC (≥ 70%)
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" />
                          RESPINS — SUB PRAGUL DE 70% (21/30)
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                      Punctaj Final: {examScore} / {examQuestions.length} (
                      {Math.round((examScore / examQuestions.length) * 100)}%)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      Timp utilizat: <strong>{formatClock(elapsedExamSec)}</strong> • Greșite sau
                      necompletate: <strong>{examQuestions.length - examScore}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={startNewExam}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Generează Simulare Nouă
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamPhase('intro')}
                      className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Istoric Simulări
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Bar for Mistake Recap */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Recapitularea Răspunsurilor &amp; Analiza Anatomică 3D
                </h3>

                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-1">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('mistakes')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      reviewFilter === 'mistakes'
                        ? 'bg-rose-500 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Greșeli / Necompletate ({examQuestions.length - examScore})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      reviewFilter === 'all'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Toate cele {examQuestions.length} întrebări
                  </button>
                </div>
              </div>

              {reviewedExamQuestions.length === 0 ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  Scor perfect 30/30! Nu există nicio greșeală de recapitulat. Comută pe „Toate
                  cele 30 întrebări” dacă dorești să revezi explicațiile.
                </div>
              ) : (
                <div className="space-y-4">
                  {reviewedExamQuestions.map((q) => {
                    const userChoice = examAnswers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    const is3DOpen = activeReview3DId === q.id;
                    const lessonLink = LESSON_SUMMARIES.find((l) => l.moduleId === q.moduleId);

                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span
                              className={`rounded-md px-2 py-0.5 font-extrabold ${
                                isCorrect
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                              }`}
                            >
                              {isCorrect
                                ? 'CORECT'
                                : userChoice === undefined
                                ? 'NECOMPLETAT'
                                : 'GREȘIT'}
                            </span>
                            <span className="text-slate-500">{q.id}</span>
                            <span
                              className={`rounded border px-2 py-0.5 font-sans ${
                                DIFFICULTY_LABELS[q.difficulty].badgeClass
                              }`}
                            >
                              {DIFFICULTY_LABELS[q.difficulty].label}
                            </span>
                          </div>

                          {lessonLink && (
                            <a
                              href={withBase(`lectii/${lessonLink.slug}/`)}
                              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                            >
                              Vezi Lecția {q.moduleId} →
                            </a>
                          )}
                        </div>

                        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {q.question}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          <div
                            className={`rounded-xl border p-3 ${
                              isCorrect
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                                : 'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                            }`}
                          >
                            <div className="font-mono text-[10px] uppercase opacity-75 mb-1">
                              Răspunsul tău:
                            </div>
                            <div className="font-semibold">
                              {userChoice !== undefined
                                ? `${String.fromCharCode(65 + userChoice)}. ${
                                    q.options[userChoice]
                                  }`
                                : 'Niciun răspuns selectat'}
                            </div>
                          </div>

                          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-emerald-900 dark:text-emerald-200">
                            <div className="font-mono text-[10px] uppercase opacity-75 mb-1">
                              Răspunsul corect ANC:
                            </div>
                            <div className="font-semibold">
                              {String.fromCharCode(65 + q.correctIndex)}.{' '}
                              {q.options[q.correctIndex]}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          <strong className="text-slate-900 dark:text-white">Explicație: </strong>
                          {q.explanation}
                        </div>

                        {q.highlightMuscles3D.length > 0 && (
                          <div className="pt-1 space-y-3">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveReview3DId((curr) => (curr === q.id ? null : q.id))
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
                            >
                              <Box className="h-3.5 w-3.5" />
                              {is3DOpen
                                ? 'Închide Atlasul 3D pentru acest subiect'
                                : `Aprinde Mușchii în Atlasul 3D (${q.highlightMuscles3D.length})`}
                            </button>

                            {is3DOpen && (
                              <AnatomyViewer
                                highlightMuscles3D={q.highlightMuscles3D}
                                initialLayerMode="muscles-translucent"
                                initialSelectedMesh={q.highlightMuscles3D[0]}
                                compact
                                heightClass="h-[340px]"
                                title={`Recapitulare 3D — ${q.id}`}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
