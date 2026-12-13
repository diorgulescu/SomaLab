'use client';

import React, { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';
import { MuscularSilhouetteSVG } from './MuscularSystemDiagram';

export interface SilentQuizMarker {
  number: number;
  view: 'anterior' | 'posterior';
  badgeX: number;
  badgeY: number;
  /** Supports multi-branched leader lines (#5 triple branch, #6 and #7 double branch) exactly as in the source worksheet */
  branches: Array<{ x: number; y: number }>;
  correctNameRo: string;
  latinTerm: string;
  branchNoteRo: string;
  muscles3D: string[];
}

const QUIZ_MARKERS: SilentQuizMarker[] = [
  {
    number: 1,
    view: 'anterior',
    badgeX: 98,
    badgeY: 138,
    branches: [{ x: 168, y: 142 }],
    correctNameRo: 'Mușchiul deltoid',
    latinTerm: 'Musculus deltoideus',
    branchNoteRo: 'Linie simplă pe umărul stâng anterior/lateral (abducție și flexie braț).',
    muscles3D: ['Acromial part of deltoid muscle', 'Clavicular part of deltoid muscle'],
  },
  {
    number: 2,
    view: 'anterior',
    badgeX: 360,
    badgeY: 156,
    branches: [{ x: 256, y: 158 }],
    correctNameRo: 'Mușchiul pectoral mare',
    latinTerm: 'Musculus pectoralis major',
    branchNoteRo: 'Linie simplă pe corpul sternocostal al pectoralului (împins orizontal / adducție orizontală).',
    muscles3D: ['Sternocostal head of pectoralis major muscle.006'],
  },
  {
    number: 3,
    view: 'anterior',
    badgeX: 88,
    badgeY: 196,
    branches: [{ x: 162, y: 196 }],
    correctNameRo: 'Mușchiul biceps brahial',
    latinTerm: 'Musculus biceps brachii',
    branchNoteRo: 'Linie simplă pe loja anterioară a brațului (flexia cotului și supinația antebrațului).',
    muscles3D: ['Long head of biceps brachii', 'Short head of biceps brachii'],
  },
  {
    number: 4,
    view: 'anterior',
    badgeX: 364,
    badgeY: 222,
    branches: [{ x: 242, y: 222 }],
    correctNameRo: 'Mușchiul drept abdominal',
    latinTerm: 'Musculus rectus abdominis',
    branchNoteRo: 'Linie simplă pe peretele abdominal anterior (flexie coloană și retroversie bazin).',
    muscles3D: ['Rectus abdominis muscle'],
  },
  {
    number: 5,
    view: 'anterior',
    badgeX: 92,
    badgeY: 382,
    branches: [
      { x: 192, y: 392 },
      { x: 205, y: 370 },
      { x: 217, y: 408 },
    ],
    correctNameRo: 'Cvadricepsul femural (vast lateral, drept femural, vast medial)',
    latinTerm: 'Musculus quadriceps femoris',
    branchNoteRo: 'Linie triplu ramificată către cele 3 capete superficiale ale cvadricepsului (extensorul genunchiului).',
    muscles3D: ['Vastus lateralis muscle', 'Rectus femoris muscle', 'Vastus medialis muscle'],
  },
  {
    number: 6,
    view: 'posterior',
    badgeX: 556,
    badgeY: 498,
    branches: [
      { x: 664, y: 478 },
      { x: 666, y: 526 },
    ],
    correctNameRo: 'Tricepsul sural (gastrocnemian și solear)',
    latinTerm: 'Musculus triceps surae',
    branchNoteRo: 'Linie dublu ramificată pe loja posterioară a gambei: gastrocnemian (biarticular) + solear (monoarticular).',
    muscles3D: ['Medial head of gastrocnemius', 'Lateral head of gastrocnemius', 'Soleus muscle'],
  },
  {
    number: 7,
    view: 'posterior',
    badgeX: 556,
    badgeY: 288,
    branches: [
      { x: 658, y: 272 },
      { x: 668, y: 304 },
    ],
    correctNameRo: 'Grupul gluteal (fesierul mijlociu și fesierul mare)',
    latinTerm: 'Mm. gluteus medius et gluteus maximus',
    branchNoteRo: 'Linie dublu ramificată către stabilizatorul frontal al bazinului (medius) și extensorul șoldului (maximus).',
    muscles3D: ['Gluteus medius muscle.002', 'Gluteus maximus muscle.002'],
  },
  {
    number: 8,
    view: 'posterior',
    badgeX: 824,
    badgeY: 378,
    branches: [{ x: 716, y: 378 }],
    correctNameRo: 'Mușchii ischiogambieri (bicepsul femural)',
    latinTerm: 'Musculus biceps femoris',
    branchNoteRo: 'Linie simplă pe coapsa posterioară (extensie șold în RDL + flexie genunchi la Leg Curl).',
    muscles3D: ['Long head of biceps femoris', 'Semitendinosus muscle'],
  },
  {
    number: 9,
    view: 'posterior',
    badgeX: 556,
    badgeY: 196,
    branches: [{ x: 622, y: 196 }],
    correctNameRo: 'Mușchiul triceps brahial',
    latinTerm: 'Musculus triceps brachii',
    branchNoteRo: 'Linie simplă pe brațul posterior (extensorul articulației cotului).',
    muscles3D: ['Long head of triceps brachii', 'Lateral head of triceps brachii'],
  },
  {
    number: 10,
    view: 'posterior',
    badgeX: 824,
    badgeY: 132,
    branches: [{ x: 702, y: 134 }],
    correctNameRo: 'Mușchiul trapez',
    latinTerm: 'Musculus trapezius',
    branchNoteRo: 'Linie simplă pe spatele superior median (stabilizator și mobilizator al scapulei).',
    muscles3D: ['Descending part of trapezius muscle', 'Transverse part of trapezius muscle'],
  },
];

export function MuscularQuizDiagram({
  theme = 'auto',
  className = '',
  onSelectMeshes3D,
}: BaseDiagramProps) {
  const [activeNumber, setActiveNumber] = useState<number>(1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealAll, setRevealAll] = useState<boolean>(false);

  const activeMarker = useMemo(
    () => QUIZ_MARKERS.find((m) => m.number === activeNumber) ?? QUIZ_MARKERS[0],
    [activeNumber]
  );

  const correctCount = useMemo(
    () => QUIZ_MARKERS.filter((m) => answers[m.number] === m.number).length,
    [answers]
  );

  const handleGuess = (chosenMarkerNumber: number) => {
    setAnswers((prev) => ({ ...prev, [activeNumber]: chosenMarkerNumber }));
    const target = QUIZ_MARKERS.find((m) => m.number === activeNumber);
    if (target && chosenMarkerNumber === activeNumber && onSelectMeshes3D) {
      onSelectMeshes3D(target.muscles3D, target.correctNameRo);
    }
    if (chosenMarkerNumber === activeNumber && activeNumber < 10) {
      const nextUnanswered = QUIZ_MARKERS.find(
        (m) => m.number > activeNumber && answers[m.number] !== m.number
      );
      if (nextUnanswered) setActiveNumber(nextUnanswered.number);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setRevealAll(false);
    setActiveNumber(1);
  };

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Planșa Mută Interactivă — Evaluare Rapidă a Grupelor Musculare (1–10)</h3>
          <p className="sl-diagram-subtitle">
            Reconstrucție vectorială a fișei de verificare ANC (inclusiv ramificațiile triple #5 și duble #6, #7) • Scor curent:{' '}
            <strong>{correctCount} / 10</strong>
          </p>
        </div>

        <div className="sl-toolbar">
          <button type="button" className="sl-btn" data-active={revealAll} onClick={() => setRevealAll((r) => !r)}>
            {revealAll ? 'Ascunde Barem' : 'Afișează Barem Complet'}
          </button>
          <button type="button" className="sl-btn" onClick={resetQuiz}>
            Resetează Testul
          </button>
        </div>
      </div>

      <svg viewBox="0 0 920 605" className="sl-svg-stage" role="img" aria-label="Planșă mută de evaluare a sistemului muscular cu repere numerotate de la 1 la 10">
        <text x={230} y={24} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
          ANTERIOR (Repere 1 – 5)
        </text>
        <MuscularSilhouetteSVG cx={230} isPosterior={false} />

        <line x1={460} y1={16} x2={460} y2={590} stroke="var(--sl-border)" strokeDasharray="4 4" strokeWidth={1.2} />

        <text x={690} y={24} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
          POSTERIOR (Repere 6 – 10)
        </text>
        <MuscularSilhouetteSVG cx={690} isPosterior={true} />

        {QUIZ_MARKERS.map((marker) => {
          const isCurrent = marker.number === activeNumber;
          const userChoice = answers[marker.number];
          const isSolved = userChoice === marker.number;
          const isWrong = userChoice !== undefined && userChoice !== marker.number;

          const strokeColor = isSolved
            ? 'var(--sl-emerald)'
            : isWrong
            ? 'var(--sl-rose)'
            : isCurrent
            ? 'var(--sl-cyan)'
            : 'var(--sl-border-strong)';

          const hubX =
            marker.badgeX < (marker.view === 'anterior' ? 230 : 690)
              ? marker.badgeX + 36
              : marker.badgeX - 36;

          return (
            <g
              key={marker.number}
              onClick={() => setActiveNumber(marker.number)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveNumber(marker.number)}
              tabIndex={0}
              role="button"
              aria-label={`Reperul numărul ${marker.number}`}
              style={{ cursor: 'pointer' }}
            >
              {/* Stem from numbered badge to hub */}
              <line x1={marker.badgeX} y1={marker.badgeY} x2={hubX} y2={marker.badgeY} stroke={strokeColor} strokeWidth={isCurrent ? 2.2 : 1.5} />
              {/* Single or multi-branched lines to muscle bellies */}
              {marker.branches.map((pt, bi) => (
                <React.Fragment key={bi}>
                  <line x1={hubX} y1={marker.badgeY} x2={pt.x} y2={pt.y} stroke={strokeColor} strokeWidth={isCurrent ? 2.2 : 1.4} />
                  <circle cx={pt.x} cy={pt.y} r={4} fill={strokeColor} stroke="var(--sl-surface)" strokeWidth={1.2} />
                </React.Fragment>
              ))}

              {/* Numbered Circle Badge */}
              <circle
                cx={marker.badgeX}
                cy={marker.badgeY}
                r={15}
                fill={isSolved ? 'var(--sl-emerald)' : isCurrent ? 'var(--sl-cyan)' : 'var(--sl-surface-alt)'}
                stroke={strokeColor}
                strokeWidth={2}
              />
              <text
                x={marker.badgeX}
                y={marker.badgeY + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill={isSolved || isCurrent ? '#ffffff' : 'var(--sl-text)'}
              >
                {marker.number}
              </text>

              {(revealAll || isSolved) && (
                <text
                  x={marker.badgeX}
                  y={marker.badgeY + 30}
                  textAnchor="middle"
                  fontSize={9.6}
                  fontWeight={700}
                  fill={isSolved ? 'var(--sl-emerald)' : 'var(--sl-cyan)'}
                >
                  {marker.correctNameRo.split(' (')[0]}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="sl-inspector">
        <div style={{ marginBottom: 8 }}>
          <strong>Identifică reperul #{activeMarker.number}:</strong>{' '}
          <span style={{ color: 'var(--sl-muted)' }}>
            Selectează grupa musculară indicată pe silueta {activeMarker.view === 'anterior' ? 'anterioară' : 'posterioară'} (sau dă clic pe alt număr 1–10):
          </span>
        </div>

        <div className="sl-toolbar" style={{ marginBottom: 8 }}>
          {QUIZ_MARKERS.map((opt) => {
            const chosenForActive = answers[activeNumber] === opt.number;
            const isCorrectOpt = chosenForActive && opt.number === activeNumber;
            const isWrongOpt = chosenForActive && opt.number !== activeNumber;
            return (
              <button
                key={opt.number}
                type="button"
                className="sl-btn"
                style={{
                  borderColor: isCorrectOpt ? 'var(--sl-emerald)' : isWrongOpt ? 'var(--sl-rose)' : undefined,
                  color: isCorrectOpt ? 'var(--sl-emerald)' : isWrongOpt ? 'var(--sl-rose)' : undefined,
                }}
                onClick={() => handleGuess(opt.number)}
              >
                {opt.correctNameRo.split(' (')[0]}
              </button>
            );
          })}
        </div>

        {(revealAll || answers[activeNumber] !== undefined) && (
          <div style={{ marginTop: 6 }}>
            {answers[activeNumber] === activeNumber || revealAll ? (
              <div>
                <span className="sl-badge" style={{ background: 'var(--sl-emerald-soft)', color: 'var(--sl-emerald)' }}>
                  Corect — #{activeMarker.number}
                </span>
                <strong>{activeMarker.correctNameRo}</strong> ({activeMarker.latinTerm}) — {activeMarker.branchNoteRo}
              </div>
            ) : (
              <div style={{ color: 'var(--sl-rose)' }}>
                Răspuns incorect pentru reperul #{activeMarker.number}. Observă poziția și numărul de ramificații ale liniei indicatoare și încearcă din nou!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MuscularQuizDiagram;
