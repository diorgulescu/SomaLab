'use client';

import { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';

export type PlaneKey = 'all' | 'sagittal' | 'frontal' | 'transverse';

interface PlaneAxisSpec {
  id: Exclude<PlaneKey, 'all'>;
  planeNameRo: string;
  axisNameRo: string;
  dividesRo: string;
  movementsRo: string;
  goniometryBenchmarksRo: string;
  gymExamplesRo: string;
  antiMovementCoreRo: string;
}

const PLANES_DATA: PlaneAxisSpec[] = [
  {
    id: 'sagittal',
    planeNameRo: 'Planul Sagital (Median)',
    axisNameRo: 'Axul Transversal (Medio-Lateral / Orizontal)',
    dividesRo: 'Împarte corpul în jumătate Stângă și jumătate Dreaptă.',
    movementsRo: 'Flexie / Extensie (umăr, cot, coloană, șold, genunchi) și Flexie dorsală / Flexie plantară (gleznă).',
    goniometryBenchmarksRo: 'Flexie umăr 180° • Flexie șold 120° (genunchi flectat) • Flexie genunchi 120–150° • Dorsiflexie gleznă 20–30°.',
    gymExamplesRo: 'Genuflexiune (Squat), Romanian Deadlift (RDL), Împins la piept cu priză îngustă, Flexii biceps, Ridicări pe vârfuri.',
    antiMovementCoreRo: 'Vector Core: Anti-Extensie (Plank, Dead Bug, Ab-Wheel Roll-out).',
  },
  {
    id: 'frontal',
    planeNameRo: 'Planul Frontal (Coronal)',
    axisNameRo: 'Axul Sagital (Antero-Posterior)',
    dividesRo: 'Împarte corpul în partea Anterioară (ventrală) și partea Posterioară (dorsală).',
    movementsRo: 'Abducție / Adducție (umăr, șold), Înclinare laterală (coloană), Elevație / Depresie scapulară, Inversie / Eversie.',
    goniometryBenchmarksRo: 'Abducție umăr 180° (0–60° GH, 60–120° scapulo-toracic, 120–180° trunchi) • Abducție activă șold 45°.',
    gymExamplesRo: 'Ridicări laterale cu gantere (deltoid acromial), Tracțiuni cu priză largă, Fandări laterale (Cossack Squat), Abducții șold.',
    antiMovementCoreRo: 'Vector Core: Anti-Flexie Laterală (Side Plank, Suitcase Carry cu o singură ganteră).',
  },
  {
    id: 'transverse',
    planeNameRo: 'Planul Transversal (Orizontal / Axial)',
    axisNameRo: 'Axul Longitudinal (Vertical / Cranio-Caudal)',
    dividesRo: 'Împarte corpul în segmentul Superior (cranial) și segmentul Inferior (caudal).',
    movementsRo: 'Rotație internă / Rotație externă (umăr, șold), Pronație / Supinație (antebraț), Abducție / Adducție orizontală, Rotație axială trunchi.',
    goniometryBenchmarksRo: 'Rotație externă șold 60° / internă 30–40° • Rotație axială genunchi (doar flectat la 90°): RE 40° / RI 30°.',
    gymExamplesRo: 'Fluturări la cabluri pentru pectorali, Reverse Pec-Deck, Rotații externe coafa rotatorilor, Woodchoppers la cablu.',
    antiMovementCoreRo: 'Vector Core: Anti-Rotație (Pallof Press, Renegade Row, Bird-Dog).',
  },
];

export function AnatomicalPlanesAxesDiagram({
  theme = 'auto',
  className = '',
}: BaseDiagramProps) {
  const [selectedPlane, setSelectedPlane] = useState<PlaneKey>('all');

  const activeSpecs = useMemo(
    () => (selectedPlane === 'all' ? PLANES_DATA : PLANES_DATA.filter((p) => p.id === selectedPlane)),
    [selectedPlane]
  );

  const showSag = selectedPlane === 'all' || selectedPlane === 'sagittal';
  const showFront = selectedPlane === 'all' || selectedPlane === 'frontal';
  const showTrans = selectedPlane === 'all' || selectedPlane === 'transverse';

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Planurile și Axele Anatomice de Mișcare (Sistem Ortogonal 3D)</h3>
          <p className="sl-diagram-subtitle">
            Regula kinesiologică fundamentală: orice mișcare de rotație articulară se desfășoară ÎNTR-UN PLAN și ÎN JURUL AXULUI PERPENDICULAR pe acel plan
          </p>
        </div>

        <div className="sl-toolbar">
          <button type="button" className="sl-btn" data-active={selectedPlane === 'all'} onClick={() => setSelectedPlane('all')}>
            Toate Planurile (3D)
          </button>
          <button type="button" className="sl-btn" data-active={selectedPlane === 'sagittal'} onClick={() => setSelectedPlane('sagittal')}>
            Plan Sagital + Ax Transversal
          </button>
          <button type="button" className="sl-btn" data-active={selectedPlane === 'frontal'} onClick={() => setSelectedPlane('frontal')}>
            Plan Frontal + Ax Sagital
          </button>
          <button type="button" className="sl-btn" data-active={selectedPlane === 'transverse'} onClick={() => setSelectedPlane('transverse')}>
            Plan Transversal + Ax Longitudinal
          </button>
        </div>
      </div>

      <svg viewBox="0 0 880 500" className="sl-svg-stage" role="img" aria-label="Diagramă izometrică a celor 3 planuri anatomice și a celor 3 axe perpendiculare de mișcare">
        {/* Background Coordinate Grid Hint */}
        <ellipse cx={330} cy={438} rx={155} ry={28} fill="none" stroke="var(--sl-grid)" strokeWidth={1.5} />

        {/* === FRONTAL PLANE (Back sheet behind/through body: cyan) === */}
        <g
          opacity={showFront ? 1 : 0.12}
          onClick={() => setSelectedPlane('frontal')}
          style={{ cursor: 'pointer' }}
        >
          <polygon
            points="210,58 450,58 450,434 210,434"
            fill="var(--sl-cyan-soft)"
            stroke="var(--sl-cyan)"
            strokeWidth={selectedPlane === 'frontal' ? 2.6 : 1.6}
          />
          <text x={220} y={78} fill="var(--sl-cyan)" fontSize={11} fontWeight={800}>
            PLANUL FRONTAL (CORONAL)
          </text>
          <text x={220} y={93} fill="var(--sl-cyan)" fontSize={9.6} fontWeight={600}>
            Abducție ↔ Adducție
          </text>
        </g>

        {/* === HUMAN FIGURE IN ANATOMICAL POSITION (Centered at x=330, y=250) === */}
        <g aria-hidden="true">
          {/* Head & Neck */}
          <circle cx={330} cy={102} r={20} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />
          <rect x={323} y={122} width={14} height={16} rx={4} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
          {/* Torso & Pelvis */}
          <path d="M 292 138 L 368 138 L 356 262 L 304 262 Z" fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />
          {/* Arms in Anatomical Supination (palms forward, slight abduction) */}
          <line x1={292} y1={144} x2={252} y2={264} stroke="var(--sl-bone-stroke)" strokeWidth={10} strokeLinecap="round" />
          <line x1={368} y1={144} x2={408} y2={264} stroke="var(--sl-bone-stroke)" strokeWidth={10} strokeLinecap="round" />
          <circle cx={248} cy={274} r={7} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
          <circle cx={412} cy={274} r={7} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
          {/* Legs */}
          <line x1={314} y1={262} x2={308} y2={416} stroke="var(--sl-bone-stroke)" strokeWidth={13} strokeLinecap="round" />
          <line x1={346} y1={262} x2={352} y2={416} stroke="var(--sl-bone-stroke)" strokeWidth={13} strokeLinecap="round" />
          <ellipse cx={304} cy={424} rx={12} ry={6} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
          <ellipse cx={356} cy={424} rx={12} ry={6} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
        </g>

        {/* === TRANSVERSE PLANE (Horizontal isometric slice at waist y=250: emerald) === */}
        <g
          opacity={showTrans ? 1 : 0.12}
          onClick={() => setSelectedPlane('transverse')}
          style={{ cursor: 'pointer' }}
        >
          <polygon
            points="168,266 300,214 492,234 360,286"
            fill="var(--sl-emerald-soft)"
            stroke="var(--sl-emerald)"
            strokeWidth={selectedPlane === 'transverse' ? 2.6 : 1.8}
          />
          <text x={178} y={304} fill="var(--sl-emerald)" fontSize={11} fontWeight={800}>
            PLANUL TRANSVERSAL (ORIZONTAL)
          </text>
          {/* Longitudinal (Vertical) Axis */}
          <line x1={330} y1={26} x2={330} y2={472} stroke="var(--sl-emerald)" strokeWidth={2.6} strokeDasharray="6 3" />
          <circle cx={330} cy={250} r={5} fill="var(--sl-emerald)" />
          <path d="M 314 48 C 322 38, 338 38, 346 48" fill="none" stroke="var(--sl-emerald)" strokeWidth={2} />
          <text x={352} y={40} fill="var(--sl-emerald)" fontSize={10.5} fontWeight={700}>
            Ax Longitudinal (Rotații RI / RE)
          </text>
        </g>

        {/* === SAGITTAL PLANE (Isometric anteroposterior vertical slice through midline x=330: rose) === */}
        <g
          opacity={showSag ? 1 : 0.12}
          onClick={() => setSelectedPlane('sagittal')}
          style={{ cursor: 'pointer' }}
        >
          <polygon
            points="330,44 396,86 396,456 330,414"
            fill="var(--sl-rose-soft)"
            stroke="var(--sl-rose)"
            strokeWidth={selectedPlane === 'sagittal' ? 2.6 : 1.8}
          />
          <text x={404} y={114} fill="var(--sl-rose)" fontSize={11} fontWeight={800}>
            PLANUL SAGITAL
          </text>
          <text x={404} y={129} fill="var(--sl-rose)" fontSize={9.6} fontWeight={600}>
            Flexie ↔ Extensie
          </text>
          {/* Transverse (Medio-Lateral) Axis perpendicular to Sagittal Plane */}
          <line x1={124} y1={250} x2={536} y2={250} stroke="var(--sl-rose)" strokeWidth={2.6} strokeDasharray="6 3" />
          <text x={122} y={240} fill="var(--sl-rose)" fontSize={10.5} fontWeight={700}>
            Ax Transversal (Medio-Lateral)
          </text>
        </g>

        {/* === SAGITTAL AXIS (Antero-Posterior — perpendicular to Frontal Plane: cyan) === */}
        <g opacity={showFront ? 1 : 0.12}>
          <line x1={264} y1={196} x2={418} y2={316} stroke="var(--sl-cyan)" strokeWidth={2.6} strokeDasharray="5 3" />
          <circle cx={418} cy={316} r={4.5} fill="var(--sl-cyan)" />
          <text x={426} y={322} fill="var(--sl-cyan)" fontSize={10.5} fontWeight={700}>
            Ax Sagital (Antero-Posterior)
          </text>
        </g>

        {/* === RIGHT-SIDE QUICK-REFERENCE LEGEND CARDS IN SVG === */}
        <g transform="translate(562, 46)">
          <rect x={0} y={0} width={296} height={408} rx={12} fill="var(--sl-surface-alt)" stroke="var(--sl-border)" strokeWidth={1.3} />
          <text x={16} y={28} fill="var(--sl-text)" fontSize={11.5} fontWeight={800}>
            CO CORESPONDENȚĂ PLAN ⊥ AX (ANC)
          </text>

          {/* Card 1 */}
          <rect x={14} y={44} width={268} height={106} rx={8} fill="var(--sl-surface)" stroke="var(--sl-rose)" strokeWidth={1.5} />
          <text x={24} y={64} fill="var(--sl-rose)" fontSize={10.5} fontWeight={800}>
            1. Plan Sagital ⊥ Ax Transversal
          </text>
          <text x={24} y={82} fill="var(--sl-text)" fontSize={9.6}>
            • Mișcări: Flexie / Extensie / Dorsiflexie
          </text>
          <text x={24} y={98} fill="var(--sl-muted)" fontSize={9.4}>
            • Sală: Squat, RDL, Flexii Biceps, Calf Raise
          </text>
          <text x={24} y={114} fill="var(--sl-rose)" fontSize={9.4} fontWeight={600}>
            • Core: Anti-Extensie (Plank / Dead Bug)
          </text>

          {/* Card 2 */}
          <rect x={14} y={162} width={268} height={106} rx={8} fill="var(--sl-surface)" stroke="var(--sl-cyan)" strokeWidth={1.5} />
          <text x={24} y={182} fill="var(--sl-cyan)" fontSize={10.5} fontWeight={800}>
            2. Plan Frontal ⊥ Ax Sagital
          </text>
          <text x={24} y={200} fill="var(--sl-text)" fontSize={9.6}>
            • Mișcări: Abducție / Adducție / Înclinare lat.
          </text>
          <text x={24} y={216} fill="var(--sl-muted)" fontSize={9.4}>
            • Sală: Ridicări laterale, Tracțiuni, Cossack
          </text>
          <text x={24} y={232} fill="var(--sl-cyan)" fontSize={9.4} fontWeight={600}>
            • Core: Anti-Flexie Laterală (Side Plank)
          </text>

          {/* Card 3 */}
          <rect x={14} y={280} width={268} height={112} rx={8} fill="var(--sl-surface)" stroke="var(--sl-emerald)" strokeWidth={1.5} />
          <text x={24} y={300} fill="var(--sl-emerald)" fontSize={10.5} fontWeight={800}>
            3. Plan Transversal ⊥ Ax Longitudinal
          </text>
          <text x={24} y={318} fill="var(--sl-text)" fontSize={9.6}>
            • Mișcări: Rotație RI / RE, Pronație / Supinație
          </text>
          <text x={24} y={334} fill="var(--sl-muted)" fontSize={9.4}>
            • Sală: Fluturări cablu, Reverse Fly, Woodchop
          </text>
          <text x={24} y={350} fill="var(--sl-emerald)" fontSize={9.4} fontWeight={600}>
            • Core: Anti-Rotație (Pallof Press / Renegade)
          </text>
        </g>
      </svg>

      <div className="sl-inspector" aria-live="polite">
        {activeSpecs.map((spec) => (
          <div key={spec.id} style={{ marginBottom: activeSpecs.length > 1 ? 8 : 0 }}>
            <strong>{spec.planeNameRo}</strong> ↔ <strong>{spec.axisNameRo}:</strong> {spec.dividesRo}{' '}
            <span style={{ color: 'var(--sl-muted)' }}>({spec.goniometryBenchmarksRo})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AnatomicalPlanesAxesDiagram;
