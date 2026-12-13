'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Award,
  Box,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  HeartPulse,
  RotateCcw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import rawCasesData from '../../data/assessments/practical-cases.json';
import AnatomyViewer from '../three/AnatomyViewer';
import { LESSON_SUMMARIES } from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';
import {
  PROGRESS_EVENT,
  type PracticalCaseRecord,
  loadProgress,
  recordPracticalCaseScore,
} from '../../lib/progress';

interface CaseOption {
  id: string;
  action: string;
  points: number;
  isCriticalSafetyViolation: boolean;
  feedback: string;
}

interface CaseDecisionStep {
  stepNumber: number;
  stepKey: string;
  stepTitle: string;
  prompt: string;
  maxPoints: number;
  optimalOptionId: string;
  options: CaseOption[];
}

interface PracticalCase {
  id: string;
  caseNumber: number;
  title: string;
  corCompetencyFocus: string;
  relatedModules: string[];
  maxScore: number;
  passingScore: number;
  clientProfile: {
    nameAndAge: string;
    occupationAndLifestyle: string;
    anthropometryAndVitals: {
      heightCm: number;
      weightKg: number;
      bmi: number;
      waistCm: number;
      whr: number;
      restingHrBpm: number;
      restingBpMmHg: string;
    };
    parqAndMedicalNotes: string;
    mobilityAndPostureFindings: string;
    primaryGoal: string;
    highlightMuscles3D: string[];
    highlightBones3D: string[];
  };
  decisionSteps: CaseDecisionStep[];
}

interface PracticalCasesPayload {
  metadata: {
    totalCases: number;
    stepsPerCase: number;
    scoringSystem: {
      maxPointsPerStep: number;
      maxTotalScore: number;
      passingScore: number;
      criticalSafetyRule: string;
    };
  };
  cases: PracticalCase[];
}

const CASES_DATA = rawCasesData as unknown as PracticalCasesPayload;

export default function CaseSimulator() {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    CASES_DATA.cases[0]?.id ?? 'CASE-01'
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  // Keyed by stepNumber (1..4) -> selected option ID ("A".."D")
  const [stepChoices, setStepChoices] = useState<Record<number, string>>({});
  const [show3DModel, setShow3DModel] = useState<boolean>(false);
  const [savedCases, setSavedCases] = useState<Record<string, PracticalCaseRecord>>({});

  useEffect(() => {
    const sync = () => {
      setSavedCases(loadProgress().completedCases);
    };
    sync();

    const params = new URLSearchParams(window.location.search);
    const urlCase = params.get('case')?.toUpperCase();
    if (urlCase && CASES_DATA.cases.some((c) => c.id === urlCase)) {
      setSelectedCaseId(urlCase);
    }

    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, []);

  const activeCase = useMemo(
    () =>
      CASES_DATA.cases.find((c) => c.id === selectedCaseId) ??
      CASES_DATA.cases[0],
    [selectedCaseId]
  );

  const selectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveStepIdx(0);
    setStepChoices({});
    const url = new URL(window.location.href);
    url.searchParams.set('case', caseId);
    window.history.replaceState({}, '', url.toString());
  };

  const handleChooseOption = (step: CaseDecisionStep, option: CaseOption) => {
    if (stepChoices[step.stepNumber] !== undefined) return;
    const nextChoices = {
      ...stepChoices,
      [step.stepNumber]: option.id,
    };
    setStepChoices(nextChoices);

    // Once all 4 steps are decided, compute final score and persist to localStorage
    if (Object.keys(nextChoices).length === activeCase.decisionSteps.length) {
      let totalScore = 0;
      let critical = false;
      for (const s of activeCase.decisionSteps) {
        const pickedId = nextChoices[s.stepNumber];
        const pickedOpt = s.options.find((o) => o.id === pickedId);
        if (pickedOpt) {
          totalScore += pickedOpt.points;
          if (pickedOpt.isCriticalSafetyViolation) critical = true;
        }
      }
      recordPracticalCaseScore(activeCase.id, totalScore, critical);
    }
  };

  const handleRestartCase = () => {
    setStepChoices({});
    setActiveStepIdx(0);
  };

  const currentStep = activeCase.decisionSteps[activeStepIdx] ?? activeCase.decisionSteps[0];
  const answeredStepsCount = Object.keys(stepChoices).length;
  const isCaseComplete = answeredStepsCount === activeCase.decisionSteps.length;

  const { runningScore, hasCriticalViolation } = useMemo(() => {
    let score = 0;
    let critical = false;
    for (const s of activeCase.decisionSteps) {
      const pickedId = stepChoices[s.stepNumber];
      if (!pickedId) continue;
      const opt = s.options.find((o) => o.id === pickedId);
      if (opt) {
        score += opt.points;
        if (opt.isCriticalSafetyViolation) critical = true;
      }
    }
    return { runningScore: score, hasCriticalViolation: critical };
  }, [activeCase, stepChoices]);

  const passedCount = Object.values(savedCases).filter((r) => r.passed).length;

  const nextCaseObj = useMemo(() => {
    const idx = CASES_DATA.cases.findIndex((c) => c.id === activeCase.id);
    if (idx >= 0 && idx < CASES_DATA.cases.length - 1) {
      return CASES_DATA.cases[idx + 1];
    }
    return null;
  }, [activeCase.id]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <ClipboardCheck className="h-4 w-4" />
              Simulator Probă Practică &amp; Proiect ANC • {CASES_DATA.cases.length} Studii de Caz
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Triaj Clinic PAR-Q+, Programare, Regresii Biomecanice &amp; Cueing
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {CASES_DATA.metadata.scoringSystem.criticalSafetyRule}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-4 py-2.5 text-right">
            <div className="font-mono text-[10px] uppercase text-slate-400">
              Cazuri Promovate
            </div>
            <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
              {passedCount} / {CASES_DATA.cases.length}
            </div>
          </div>
        </div>

        {/* 12 Cases Selector Pills */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {CASES_DATA.cases.map((c) => {
            const isSelected = c.id === activeCase.id;
            const record = savedCases[c.id];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCase(c.id)}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-sky-500 bg-sky-500/15 ring-1 ring-sky-500/40'
                    : record?.passed
                    ? 'border-emerald-500/35 bg-emerald-500/10 hover:border-emerald-400'
                    : record?.criticalViolation
                    ? 'border-rose-500/35 bg-rose-500/10 hover:border-rose-400'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-sky-400'
                }`}
              >
                <div className="w-full flex items-center justify-between font-mono text-[11px] font-bold">
                  <span
                    className={
                      isSelected
                        ? 'text-sky-600 dark:text-sky-300'
                        : 'text-slate-600 dark:text-slate-300'
                    }
                  >
                    Cazul #{String(c.caseNumber).padStart(2, '0')}
                  </span>
                  {record && (
                    <span
                      className={
                        record.passed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500'
                      }
                    >
                      {record.score}p
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {c.clientProfile.nameAndAge}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Case Dossier + 3D Toggle */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="rounded-md bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 font-bold text-sky-700 dark:text-sky-300">
                {activeCase.id}
              </span>
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-slate-600 dark:text-slate-300">
                {activeCase.corCompetencyFocus}
              </span>
              {activeCase.relatedModules.map((mId) => {
                const lRef = LESSON_SUMMARIES.find((l) => l.moduleId === mId);
                return lRef ? (
                  <a
                    key={mId}
                    href={withBase(`lectii/${lRef.slug}/`)}
                    className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-slate-500 dark:text-slate-400 hover:text-sky-400 hover:border-sky-400"
                  >
                    {mId}
                  </a>
                ) : null;
              })}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {activeCase.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShow3DModel((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 shrink-0"
          >
            <Box className="h-4 w-4" />
            {show3DModel ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Ascunde Structurile 3D
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Vezi Anatomia Cazului în 3D (
                {activeCase.clientProfile.highlightMuscles3D.length +
                  activeCase.clientProfile.highlightBones3D.length}
                )
              </>
            )}
          </button>
        </div>

        {/* Client Vitals & Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <UserCheck className="h-4 w-4 text-sky-500" />
              Profil Client &amp; Obiectiv
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {activeCase.clientProfile.nameAndAge}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeCase.clientProfile.occupationAndLifestyle}
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <strong className="text-emerald-600 dark:text-emerald-400">Obiectiv: </strong>
              <span className="text-slate-700 dark:text-slate-200">
                {activeCase.clientProfile.primaryGoal}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <HeartPulse className="h-4 w-4 text-rose-500" />
              Antropometrie &amp; Semne Vitale
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Talia / Masa</span>
                <strong className="text-slate-900 dark:text-white">
                  {activeCase.clientProfile.anthropometryAndVitals.heightCm} cm •{' '}
                  {activeCase.clientProfile.anthropometryAndVitals.weightKg} kg
                </strong>
              </div>
              <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">IMC / WHR</span>
                <strong className="text-slate-900 dark:text-white">
                  {activeCase.clientProfile.anthropometryAndVitals.bmi} •{' '}
                  {activeCase.clientProfile.anthropometryAndVitals.whr}
                </strong>
              </div>
              <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Talie (CT)</span>
                <strong className="text-slate-900 dark:text-white">
                  {activeCase.clientProfile.anthropometryAndVitals.waistCm} cm
                </strong>
              </div>
              <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">TA / FC Repaus</span>
                <strong className="text-slate-900 dark:text-white">
                  {activeCase.clientProfile.anthropometryAndVitals.restingBpMmHg} •{' '}
                  {activeCase.clientProfile.anthropometryAndVitals.restingHrBpm} bpm
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Activity className="h-4 w-4 text-amber-500" />
              PAR-Q+ &amp; Evaluare Posturală
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">PAR-Q+ / Medical: </strong>
              {activeCase.clientProfile.parqAndMedicalNotes}
            </p>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed pt-1 border-t border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-white">Biomecanică: </strong>
              {activeCase.clientProfile.mobilityAndPostureFindings}
            </p>
          </div>
        </div>

        {show3DModel && (
          <AnatomyViewer
            highlightMuscles3D={activeCase.clientProfile.highlightMuscles3D}
            highlightBones3D={activeCase.clientProfile.highlightBones3D}
            initialLayerMode="muscles-translucent"
            initialSelectedMesh={activeCase.clientProfile.highlightMuscles3D[0]}
            compact
            heightClass="h-[380px]"
            title={`Structuri Implicate — ${activeCase.clientProfile.nameAndAge}`}
          />
        )}
      </div>

      {/* Final Verdict Banner (when all 4 steps are completed) */}
      {isCaseComplete && (
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4 ${
            runningScore >= activeCase.passingScore && !hasCriticalViolation
              ? 'border-emerald-500/45 bg-emerald-500/10'
              : 'border-rose-500/45 bg-rose-500/10'
          }`}
        >
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs font-extrabold uppercase">
              {runningScore >= activeCase.passingScore && !hasCriticalViolation ? (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <Award className="h-4 w-4" />
                  STUDIU DE CAZ PROMOVAT CONFORM BAREMULUI PRACTIC ANC
                </span>
              ) : hasCriticalViolation ? (
                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertOctagon className="h-4 w-4" />
                  RESPINS — EROARE CRITICĂ ELIMINATORIE DE SIGURANȚĂ / COMPETENȚĂ LEGALĂ
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  PUNCTAJ SUB PRAGUL DE PROMOVARE ({activeCase.passingScore}/100)
                </span>
              )}
            </div>

            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Scor Obținut: {runningScore} / {activeCase.maxScore} puncte
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {hasCriticalViolation
                ? 'Chiar dacă punctajul parțial este ridicat, ai selectat cel puțin o decizie cu risc medical major sau depășire a competențelor legale (COR 342302/342303). Revizuiește pașii marcați cu roșu.'
                : runningScore >= activeCase.passingScore
                ? 'Deciziile tale de triaj PAR-Q+, dozaj al volumului/intensității, selecție de regresii și cueing biomecanic respectă integral standardul ANC.'
                : 'Anumite decizii au fost suboptimale. Recitește feedback-ul fiecărui pas și încearcă din nou.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestartCase}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-sky-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reia Cazul
            </button>
            {nextCaseObj && (
              <button
                type="button"
                onClick={() => selectCase(nextCaseObj.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
              >
                Cazul #{nextCaseObj.caseNumber} →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4-Step Interactive Stepper & Decision Area */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-sm space-y-5">
        {/* Stepper Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          {activeCase.decisionSteps.map((step, idx) => {
            const chosenId = stepChoices[step.stepNumber];
            const chosenOpt = step.options.find((o) => o.id === chosenId);
            const isCurrent = idx === activeStepIdx;

            return (
              <button
                key={step.stepKey}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-500/15 ring-1 ring-sky-500/40'
                    : chosenOpt?.isCriticalSafetyViolation
                    ? 'border-rose-500/45 bg-rose-500/10'
                    : chosenOpt?.points === step.maxPoints
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : chosenOpt
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-400'
                }`}
              >
                <div className="w-full flex items-center justify-between font-mono text-[11px] font-bold">
                  <span className="text-sky-600 dark:text-sky-400">
                    PASUL {step.stepNumber} / 4
                  </span>
                  {chosenOpt && (
                    <span
                      className={
                        chosenOpt.isCriticalSafetyViolation
                          ? 'text-rose-600 dark:text-rose-400'
                          : chosenOpt.points === step.maxPoints
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      +{chosenOpt.points}/{step.maxPoints}p
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {step.stepTitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Prompt & Decision Cards */}
        {currentStep && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Pasul {currentStep.stepNumber}: {currentStep.stepTitle}
              </h3>
              <span className="font-mono text-xs text-slate-500">
                Scor acumulat: <strong>{runningScore}</strong> / {activeCase.maxScore} pct
              </span>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
              {currentStep.prompt}
            </p>

            <div className="space-y-3">
              {currentStep.options.map((opt) => {
                const chosenId = stepChoices[currentStep.stepNumber];
                const isAnswered = chosenId !== undefined;
                const isSelected = chosenId === opt.id;
                const isOptimal = opt.id === currentStep.optimalOptionId;

                let borderClass =
                  'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-400';
                if (isAnswered) {
                  if (isOptimal) {
                    borderClass =
                      'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30';
                  } else if (isSelected && opt.isCriticalSafetyViolation) {
                    borderClass = 'border-rose-600 bg-rose-500/15 ring-2 ring-rose-500/50';
                  } else if (isSelected && opt.points > 0) {
                    borderClass = 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30';
                  } else if (isSelected) {
                    borderClass = 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500/30';
                  } else {
                    borderClass =
                      'border-slate-200 dark:border-slate-800/70 bg-slate-50/30 dark:bg-slate-900/20 opacity-75';
                  }
                }

                return (
                  <div
                    key={opt.id}
                    className={`rounded-xl border transition-all ${borderClass}`}
                  >
                    <button
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleChooseOption(currentStep, opt)}
                      className="w-full flex items-start gap-3 p-4 text-left text-sm"
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-extrabold ${
                          isAnswered && isOptimal
                            ? 'bg-emerald-500 text-slate-950'
                            : isAnswered && isSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="flex-1 text-slate-800 dark:text-slate-100 leading-relaxed">
                        {opt.action}
                      </span>
                      {isAnswered && (
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-extrabold ${
                            opt.isCriticalSafetyViolation
                              ? 'bg-rose-600 text-white'
                              : opt.points === currentStep.maxPoints
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : opt.points > 0
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {opt.isCriticalSafetyViolation
                            ? 'EROARE CRITICĂ'
                            : `+${opt.points} pct`}
                        </span>
                      )}
                    </button>

                    {/* Detailed Clinical / Biomechanical Feedback shown for selected & optimal options */}
                    {isAnswered && (isSelected || isOptimal) && (
                      <div className="mx-4 mb-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/60 p-3 text-xs leading-relaxed">
                        {opt.isCriticalSafetyViolation && (
                          <div className="mb-1 flex items-center gap-1.5 font-extrabold text-rose-600 dark:text-rose-400 uppercase">
                            <AlertOctagon className="h-3.5 w-3.5" />
                            Încălcare Eliminatorie SSM / Red Flag Medical / Competență Legală
                          </div>
                        )}
                        {isOptimal && (
                          <div className="mb-1 flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-400 uppercase">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Decizie Optimă Standard ANC (+{opt.points} puncte)
                          </div>
                        )}
                        <p className="text-slate-700 dark:text-slate-300">{opt.feedback}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Step Navigation Footer */}
            {stepChoices[currentStep.stepNumber] !== undefined &&
              activeStepIdx < activeCase.decisionSteps.length - 1 && (
                <div className="pt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveStepIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
                  >
                    Continuă la Pasul {currentStep.stepNumber + 1}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
