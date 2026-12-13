export interface ModuleQuizRecord {
  score: number;
  total: number;
  updatedAt: string;
}

export interface ExamAttemptRecord {
  id: string;
  score: number;
  total: number;
  passed: boolean;
  durationSec: number;
  date: string;
}

export interface PracticalCaseRecord {
  score: number;
  passed: boolean;
  criticalViolation: boolean;
  updatedAt: string;
}

export interface SomaLabProgressState {
  completedModules: string[]; // e.g. ["M01", "M02"]
  moduleQuizBest: Record<string, ModuleQuizRecord>; // keyed by moduleId "M01".."M12"
  examHistory: ExamAttemptRecord[];
  completedCases: Record<string, PracticalCaseRecord>; // keyed by caseId "CASE-01".."CASE-12"
  lastVisitedSlug?: string;
}

const STORAGE_KEY = 'somalab-progress-v1';
export const PROGRESS_EVENT = 'somalab:progress-updated';

const DEFAULT_STATE: SomaLabProgressState = {
  completedModules: [],
  moduleQuizBest: {},
  examHistory: [],
  completedCases: {},
};

export function loadProgress(): SomaLabProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SomaLabProgressState>;
    return {
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      moduleQuizBest: parsed.moduleQuizBest && typeof parsed.moduleQuizBest === 'object' ? parsed.moduleQuizBest : {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      completedCases: parsed.completedCases && typeof parsed.completedCases === 'object' ? parsed.completedCases : {},
      lastVisitedSlug: typeof parsed.lastVisitedSlug === 'string' ? parsed.lastVisitedSlug : undefined,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveProgress(next: SomaLabProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function toggleModuleCompleted(moduleId: string): SomaLabProgressState {
  const curr = loadProgress();
  const exists = curr.completedModules.includes(moduleId);
  const completedModules = exists
    ? curr.completedModules.filter((id) => id !== moduleId)
    : [...curr.completedModules, moduleId].sort();
  const next = { ...curr, completedModules };
  saveProgress(next);
  return next;
}

export function markLastVisitedLesson(slug: string): void {
  const curr = loadProgress();
  if (curr.lastVisitedSlug === slug) return;
  saveProgress({ ...curr, lastVisitedSlug: slug });
}

export function recordModuleQuizScore(moduleId: string, score: number, total: number): SomaLabProgressState {
  const curr = loadProgress();
  const prev = curr.moduleQuizBest[moduleId];
  const bestScore = prev ? Math.max(prev.score, score) : score;
  const shouldAutoComplete = score / total >= 0.7 && !curr.completedModules.includes(moduleId);
  const next: SomaLabProgressState = {
    ...curr,
    completedModules: shouldAutoComplete
      ? [...curr.completedModules, moduleId].sort()
      : curr.completedModules,
    moduleQuizBest: {
      ...curr.moduleQuizBest,
      [moduleId]: {
        score: bestScore,
        total,
        updatedAt: new Date().toISOString(),
      },
    },
  };
  saveProgress(next);
  return next;
}

export function recordExamAttempt(score: number, total: number, durationSec: number): SomaLabProgressState {
  const curr = loadProgress();
  const passed = score / total >= 0.7;
  const attempt: ExamAttemptRecord = {
    id: `exam-${Date.now()}`,
    score,
    total,
    passed,
    durationSec,
    date: new Date().toISOString(),
  };
  const next: SomaLabProgressState = {
    ...curr,
    examHistory: [attempt, ...curr.examHistory].slice(0, 20),
  };
  saveProgress(next);
  return next;
}

export function recordPracticalCaseScore(
  caseId: string,
  score: number,
  criticalViolation: boolean
): SomaLabProgressState {
  const curr = loadProgress();
  const passed = score >= 75 && !criticalViolation;
  const prev = curr.completedCases[caseId];
  const keepPrev = prev && prev.passed && !passed;
  const next: SomaLabProgressState = {
    ...curr,
    completedCases: {
      ...curr.completedCases,
      [caseId]: keepPrev
        ? prev
        : {
            score: prev ? Math.max(prev.score, score) : score,
            passed: prev ? prev.passed || passed : passed,
            criticalViolation: passed ? false : criticalViolation,
            updatedAt: new Date().toISOString(),
          },
    },
  };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): SomaLabProgressState {
  saveProgress(DEFAULT_STATE);
  return DEFAULT_STATE;
}
