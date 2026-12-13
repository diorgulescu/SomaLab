'use client';

import { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';

export type LeverClassId = 1 | 2 | 3;

interface LeverSpec {
  leverClass: LeverClassId;
  roman: 'I' | 'II' | 'III';
  orderCode: string;
  nicknameRo: string;
  mechanicalAdvantageRo: string;
  anatomicalTitleRo: string;
  fulcrumRo: string;
  forceRo: string;
  resistanceRo: string;
  gymApplicationRo: string;
  muscles3D: string[];
  bones3D: string[];
}

const LEVER_SPECS: LeverSpec[] = [
  {
    leverClass: 1,
    roman: 'I',
    orderCode: 'F — S — R',
    nicknameRo: 'Pârghia de Echilibru',
    mechanicalAdvantageRo: 'AM = d_F / d_R ≈ 1 (echilibru postural sau inversare direcție)',
    anatomicalTitleRo: 'Extensia capului pe coloană (Articulația Atlanto-Occipitală)',
    fulcrumRo: 'S (Sprijin): Articulația dintre condilii occipitali și Atlas (C1).',
    forceRo: 'F (Forța activă): Extensorii cervicali (Splenius capitis / Trapez) pe occipital posterior.',
    resistanceRo: 'R (Rezistența): Greutatea masivului facial anterior de axul C1 (~4,5–5 kg).',
    gymApplicationRo: 'În sală: Extensia cotului deasupra capului / Skullcrushers (S = articulația cotului, F = inserția tricepsului pe olecran posterior, R = gantera în mână).',
    muscles3D: ['Splenius capitis muscle', 'Long head of triceps brachii'],
    bones3D: ['Occipital bone', 'Atlas (C1)', 'Ulna.002'],
  },
  {
    leverClass: 2,
    roman: 'II',
    orderCode: 'S — R — F',
    nicknameRo: 'Pârghia de Forță (Roabă)',
    mechanicalAdvantageRo: 'AM = d_F / d_R > 1 (brațul forței d_F > brațul rezistenței d_R → avantaj mecanic!)',
    anatomicalTitleRo: 'Ridicarea pe vârfuri în ortostatism (Standing Calf Raise)',
    fulcrumRo: 'S (Sprijin): Capetele oaselor metatarsiene și falangele în contact cu solul.',
    forceRo: 'F (Forța activă): Tracțiunea Tricepsului Sural (Gastrocnemius + Soleus) prin tendonul lui Ahile pe Calcaneu (d_F mare).',
    resistanceRo: 'R (Rezistența): Masa întregului corp + haltera transmisă vertical prin Tibie și Astragal/Talus (între S și F!).',
    gymApplicationRo: 'Explică de ce chiar și un începător poate ridica pe vârfuri greutatea întregului corp + 60–100 kg la aparatul de gambe, deși mușchiul are volum moderat!',
    muscles3D: ['Medial head of gastrocnemius', 'Soleus muscle'],
    bones3D: ['Calcaneus', 'Talus', 'Tibia.002', 'First metatarsal bone.002'],
  },
  {
    leverClass: 3,
    roman: 'III',
    orderCode: 'S — F — R',
    nicknameRo: 'Pârghia de Viteză și Amplitudine (Cea mai frecventă în corpul uman)',
    mechanicalAdvantageRo: 'AM = d_F / d_R < 1 (d_F ≈ 4 cm << d_R ≈ 35 cm → dezavantaj mecanic ~1:8,75, dar cursă distală mare!)',
    anatomicalTitleRo: 'Flexia antebrațului cu ganteră (Biceps Curl)',
    fulcrumRo: 'S (Sprijin): Articulația humeroulnară a cotului.',
    forceRo: 'F (Forța activă): Inserția tendonului Bicepsului Brahial pe tuberozitatea radială (la doar ~4 cm distal de cot!).',
    resistanceRo: 'R (Rezistența): Greutatea ganterei în palmă (~35 cm de cot) + greutatea antebrațului.',
    gymApplicationRo: 'Pentru a ține izometric o ganteră de 15 kg la 90° flexie a cotului, bicepsul trebuie să genereze intern peste ~130 kgf (~1280 N) de tensiune în tendon!',
    muscles3D: ['Long head of biceps brachii', 'Brachialis muscle.002'],
    bones3D: ['Humerus.002', 'Radius.002', 'Ulna.002'],
  },
];

export function BiomechanicalLeversDiagram({
  theme = 'auto',
  className = '',
  onSelectMeshes3D,
}: BaseDiagramProps) {
  const [selectedClass, setSelectedClass] = useState<LeverClassId>(3);
  const [dumbbellKg, setDumbbellKg] = useState<number>(14);
  const [elbowAngleDeg, setElbowAngleDeg] = useState<number>(90);

  const activeSpec = useMemo(
    () => LEVER_SPECS.find((l) => l.leverClass === selectedClass) ?? LEVER_SPECS[2],
    [selectedClass]
  );

  // Live torque physics for Class III Elbow Lever simulator
  const elbowPhysics = useMemo(() => {
    const g = 9.81;
    const dF_m = 0.04; // 4 cm biceps insertion from elbow axis
    const dR_max_m = 0.35; // 35 cm elbow-to-dumbbell center
    const forearmMassKg = 1.6;
    const forearmCom_m = 0.15;
    // Angle theta measured from vertical hanging arm (0 deg = hanging down, 90 deg = horizontal forearm)
    const rad = (elbowAngleDeg * Math.PI) / 180;
    const sinTheta = Math.sin(rad);
    const effectiveArmCm = dR_max_m * sinTheta * 100;
    const externalTorqueNm =
      dumbbellKg * g * (dR_max_m * sinTheta) + forearmMassKg * g * (forearmCom_m * sinTheta);
    // Required perpendicular muscle force at 4 cm insertion
    const requiredBicepsN = externalTorqueNm / dF_m;
    const requiredBicepsKgf = requiredBicepsN / g;

    return {
      effectiveArmCm: effectiveArmCm.toFixed(1),
      externalTorqueNm: externalTorqueNm.toFixed(1),
      requiredBicepsN: Math.round(requiredBicepsN),
      requiredBicepsKgf: requiredBicepsKgf.toFixed(1),
      rad,
    };
  }, [dumbbellKg, elbowAngleDeg]);

  const handleSelectClass = (lv: LeverSpec) => {
    setSelectedClass(lv.leverClass);
    if (onSelectMeshes3D) {
      onSelectMeshes3D([...lv.muscles3D, ...lv.bones3D], `Pârghie Gradul ${lv.roman}`);
    }
  };

  // Forearm endpoint coordinates for live SVG simulator (elbow pivot at x=730, y=224)
  const pivotX = 720;
  const pivotY = 236;
  const forearmLenPx = 112;
  const handX = pivotX + Math.sin(elbowPhysics.rad) * forearmLenPx;
  const handY = pivotY + Math.cos(elbowPhysics.rad) * forearmLenPx;
  const insX = pivotX + Math.sin(elbowPhysics.rad) * 20;
  const insY = pivotY + Math.cos(elbowPhysics.rad) * 20;

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Pârghiile Biomecanice de Gradul I, II și III (S = Sprijin • F = Forță • R = Rezistență)</h3>
          <p className="sl-diagram-subtitle">
            Comparație mecanică și anatomică + Simulator dinamic de cuplu articular (M = F × d) pentru pârghia de gradul III
          </p>
        </div>

        <div className="sl-toolbar">
          {LEVER_SPECS.map((lv) => (
            <button
              key={lv.leverClass}
              type="button"
              className="sl-btn"
              data-active={selectedClass === lv.leverClass}
              onClick={() => handleSelectClass(lv)}
            >
              Gradul {lv.roman} ({lv.orderCode})
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 940 430" className="sl-svg-stage" role="img" aria-label="Pârghiile biomecanice de gradul I, II și III în corpul uman și simulatorul de flexie a cotului">
        <defs>
          <marker id="sl-lv-f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-emerald)" />
          </marker>
          <marker id="sl-lv-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-rose)" />
          </marker>
        </defs>

        {/* === PANEL 1: CLASS I LEVER (F - S - R) === */}
        <g
          onClick={() => handleSelectClass(LEVER_SPECS[0])}
          style={{ cursor: 'pointer' }}
          opacity={selectedClass === 1 ? 1 : 0.78}
        >
          <rect
            x={16}
            y={16}
            width={196}
            height={398}
            rx={12}
            fill="var(--sl-surface-alt)"
            stroke={selectedClass === 1 ? 'var(--sl-cyan)' : 'var(--sl-border)'}
            strokeWidth={selectedClass === 1 ? 2.4 : 1.2}
          />
          <text x={114} y={40} textAnchor="middle" fill="var(--sl-text)" fontSize={11.5} fontWeight={800}>
            GRADUL I (F — S — R)
          </text>
          <text x={114} y={56} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.5}>
            Echilibru • Cap pe Atlas (C1)
          </text>

          {/* Anatomical Skull on C1 Pivot */}
          <ellipse cx={120} cy={142} rx={36} ry={32} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
          <rect x={107} y={174} width={14} height={44} rx={4} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
          {/* Fulcrum S at C1 */}
          <polygon points="114,172 104,190 124,190" fill="var(--sl-cyan)" />
          {/* Force F (posterior neck extensors pulling down) */}
          <line x1={82} y1={154} x2={82} y2={208} stroke="var(--sl-emerald)" strokeWidth={3} markerEnd="url(#sl-lv-f)" />
          {/* Resistance R (anterior facial weight pulling down) */}
          <line x1={152} y1={158} x2={152} y2={208} stroke="var(--sl-rose)" strokeWidth={3} markerEnd="url(#sl-lv-r)" />

          {/* Mechanical Schematic Bar */}
          <line x1={38} y1={304} x2={190} y2={304} stroke="var(--sl-text)" strokeWidth={4} strokeLinecap="round" />
          <polygon points="114,306 102,328 126,328" fill="var(--sl-cyan)" />
          <text x={114} y={344} textAnchor="middle" fill="var(--sl-cyan)" fontSize={11} fontWeight={800}>
            S (Sprijin)
          </text>
          <line x1={54} y1={304} x2={54} y2={352} stroke="var(--sl-emerald)" strokeWidth={3.2} markerEnd="url(#sl-lv-f)" />
          <text x={54} y={370} textAnchor="middle" fill="var(--sl-emerald)" fontSize={11} fontWeight={800}>
            F
          </text>
          <line x1={174} y1={304} x2={174} y2={352} stroke="var(--sl-rose)" strokeWidth={3.2} markerEnd="url(#sl-lv-r)" />
          <text x={174} y={370} textAnchor="middle" fill="var(--sl-rose)" fontSize={11} fontWeight={800}>
            R
          </text>
          <text x={114} y={396} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.5} fontWeight={600}>
            Sprijinul este CENTRAL
          </text>
        </g>

        {/* === PANEL 2: CLASS II LEVER (S - R - F) === */}
        <g
          onClick={() => handleSelectClass(LEVER_SPECS[1])}
          style={{ cursor: 'pointer' }}
          opacity={selectedClass === 2 ? 1 : 0.78}
        >
          <rect
            x={224}
            y={16}
            width={196}
            height={398}
            rx={12}
            fill="var(--sl-surface-alt)"
            stroke={selectedClass === 2 ? 'var(--sl-cyan)' : 'var(--sl-border)'}
            strokeWidth={selectedClass === 2 ? 2.4 : 1.2}
          />
          <text x={322} y={40} textAnchor="middle" fill="var(--sl-text)" fontSize={11.5} fontWeight={800}>
            GRADUL II (S — R — F)
          </text>
          <text x={322} y={56} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.5}>
            Forță (AM &gt; 1) • Ridicări pe vârfuri
          </text>

          {/* Anatomical Foot / Calf Raise */}
          <line x1={250} y1={214} x2={394} y2={214} stroke="var(--sl-border-strong)" strokeWidth={2} />
          {/* Foot bone profile tilted up on metatarsals */}
          <path d="M 272 210 L 332 184 L 372 178 L 372 194 L 272 212 Z" fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />
          {/* Tibia bearing body weight R onto Talus */}
          <line x1={330} y1={104} x2={330} y2={182} stroke="var(--sl-bone-fill)" strokeWidth={12} strokeLinecap="round" />
          <line x1={330} y1={104} x2={330} y2={182} stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
          <line x1={330} y1={134} x2={330} y2={182} stroke="var(--sl-rose)" strokeWidth={3.2} markerEnd="url(#sl-lv-r)" />
          {/* Achilles tendon pulling Calcaneus UP (F) */}
          <line x1={368} y1={178} x2={368} y2={114} stroke="var(--sl-emerald)" strokeWidth={3.2} markerEnd="url(#sl-lv-f)" />
          {/* Fulcrum S at Metatarsal heads */}
          <polygon points="272,212 262,228 282,228" fill="var(--sl-cyan)" />

          {/* Mechanical Schematic Bar */}
          <line x1={246} y1={304} x2={398} y2={304} stroke="var(--sl-text)" strokeWidth={4} strokeLinecap="round" />
          <polygon points="258,306 246,328 270,328" fill="var(--sl-cyan)" />
          <text x={258} y={344} textAnchor="middle" fill="var(--sl-cyan)" fontSize={11} fontWeight={800}>
            S
          </text>
          <line x1={322} y1={304} x2={322} y2={352} stroke="var(--sl-rose)" strokeWidth={3.2} markerEnd="url(#sl-lv-r)" />
          <text x={322} y={370} textAnchor="middle" fill="var(--sl-rose)" fontSize={11} fontWeight={800}>
            R (Central)
          </text>
          <line x1={384} y1={304} x2={384} y2={256} stroke="var(--sl-emerald)" strokeWidth={3.2} markerEnd="url(#sl-lv-f)" />
          <text x={384} y={248} textAnchor="middle" fill="var(--sl-emerald)" fontSize={11} fontWeight={800}>
            F (d_F mare)
          </text>
          <text x={322} y={396} textAnchor="middle" fill="var(--sl-emerald)" fontSize={9.5} fontWeight={700}>
            Avantaj mecanic: d_F &gt; d_R
          </text>
        </g>

        {/* === PANEL 3: CLASS III LEVER + LIVE INTERACTIVE TORQUE SIMULATOR === */}
        <g
          onClick={() => handleSelectClass(LEVER_SPECS[2])}
          style={{ cursor: 'pointer' }}
        >
          <rect
            x={432}
            y={16}
            width={492}
            height={398}
            rx={12}
            fill="var(--sl-surface-alt)"
            stroke={selectedClass === 3 ? 'var(--sl-cyan)' : 'var(--sl-border)'}
            strokeWidth={selectedClass === 3 ? 2.4 : 1.2}
          />
          <text x={678} y={40} textAnchor="middle" fill="var(--sl-text)" fontSize={12} fontWeight={800}>
            GRADUL III (S — F — R) • SIMULATOR DE CUPLU LA FLEXIA COTULUI
          </text>
          <text x={678} y={57} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.6}>
            Viteză &amp; Amplitudine (AM &lt; 1: d_F = 4 cm vs. d_R max = 35 cm) — 90% din articulațiile corpului
          </text>

          {/* Left side of Panel 3: Classic Mechanical Schematic Bar */}
          <line x1={454} y1={304} x2={618} y2={304} stroke="var(--sl-text)" strokeWidth={4} strokeLinecap="round" />
          <polygon points="466,306 454,328 478,328" fill="var(--sl-cyan)" />
          <text x={466} y={344} textAnchor="middle" fill="var(--sl-cyan)" fontSize={11} fontWeight={800}>
            S (Cot)
          </text>
          <line x1={496} y1={304} x2={496} y2={252} stroke="var(--sl-emerald)" strokeWidth={3.2} markerEnd="url(#sl-lv-f)" />
          <text x={504} y={244} textAnchor="middle" fill="var(--sl-emerald)" fontSize={10.5} fontWeight={800}>
            F (4 cm)
          </text>
          <line x1={604} y1={304} x2={604} y2={354} stroke="var(--sl-rose)" strokeWidth={3.2} markerEnd="url(#sl-lv-r)" />
          <text x={604} y={370} textAnchor="middle" fill="var(--sl-rose)" fontSize={10.5} fontWeight={800}>
            R (35 cm)
          </text>

          {/* Readout Box */}
          <rect x={450} y={84} width={200} height={134} rx={10} fill="var(--sl-surface)" stroke="var(--sl-border)" strokeWidth={1.3} />
          <text x={462} y={106} fill="var(--sl-muted)" fontSize={9.6} fontWeight={700}>
            TELEMETRIE BIOMECANICĂ LIVE:
          </text>
          <text x={462} y={128} fill="var(--sl-text)" fontSize={10.4}>
            • Unghi flexie cot: <tspan fontWeight={700}>{elbowAngleDeg}°</tspan>
          </text>
          <text x={462} y={148} fill="var(--sl-cyan)" fontSize={10.4}>
            • Braț moment d_R·sinθ: <tspan fontWeight={700}>{elbowPhysics.effectiveArmCm} cm</tspan>
          </text>
          <text x={462} y={168} fill="var(--sl-rose)" fontSize={10.4}>
            • Cuplu extern: <tspan fontWeight={700}>{elbowPhysics.externalTorqueNm} N·m</tspan>
          </text>
          <text x={462} y={192} fill="var(--sl-emerald)" fontSize={10.8} fontWeight={800}>
            Forță internă Biceps:
          </text>
          <text x={462} y={209} fill="var(--sl-emerald)" fontSize={11.2} fontWeight={800}>
            {elbowPhysics.requiredBicepsN} N (~{elbowPhysics.requiredBicepsKgf} kgf!)
          </text>

          {/* Right side of Panel 3: Live Rotating Arm SVG */}
          {/* Shoulder & Humerus (vertical) */}
          <circle cx={pivotX} cy={106} r={11} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
          <line x1={pivotX} y1={116} x2={pivotX} y2={pivotY} stroke="var(--sl-bone-fill)" strokeWidth={13} strokeLinecap="round" />
          <line x1={pivotX} y1={116} x2={pivotX} y2={pivotY} stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />

          {/* Biceps Muscle Belly + Tendon to Radial Tuberosity (insX, insY) */}
          <path
            d={`M ${pivotX + 4} 118 Q ${pivotX + 26} 174 ${insX} ${insY}`}
            fill="none"
            stroke="var(--sl-emerald)"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.85}
          />

          {/* Rotating Forearm (Radius/Ulna) */}
          <line x1={pivotX} y1={pivotY} x2={handX} y2={handY} stroke="var(--sl-bone-fill)" strokeWidth={11} strokeLinecap="round" />
          <line x1={pivotX} y1={pivotY} x2={handX} y2={handY} stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />

          {/* Perpendicular Moment Arm dashed indicator (from pivot horizontally to gravity vector of dumbbell) */}
          <line x1={pivotX} y1={pivotY} x2={handX} y2={pivotY} stroke="var(--sl-cyan)" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={handX} y1={pivotY} x2={handX} y2={handY} stroke="var(--sl-border-strong)" strokeWidth={1} strokeDasharray="2 2" />

          {/* Elbow Fulcrum S */}
          <circle cx={pivotX} cy={pivotY} r={7} fill="var(--sl-cyan)" stroke="var(--sl-surface)" strokeWidth={1.5} />
          <text x={pivotX - 18} y={pivotY + 4} textAnchor="end" fill="var(--sl-cyan)" fontSize={11} fontWeight={800}>
            S
          </text>

          {/* Force Vector F at insertion */}
          <line x1={insX} y1={insY} x2={pivotX + 10} y2={insY - 38} stroke="var(--sl-emerald)" strokeWidth={2.8} markerEnd="url(#sl-lv-f)" />

          {/* Dumbbell & Gravity Vector R at Hand */}
          <rect x={handX - 12} y={handY - 7} width={24} height={14} rx={4} fill="var(--sl-text)" />
          <line x1={handX} y1={handY + 8} x2={handX} y2={handY + 52} stroke="var(--sl-rose)" strokeWidth={3} markerEnd="url(#sl-lv-r)" />
          <text x={handX + 8} y={handY + 34} fill="var(--sl-rose)" fontSize={10.2} fontWeight={800}>
            R = {dumbbellKg} kg
          </text>
        </g>
      </svg>

      {/* Live Sliders for Class III Lever Simulator */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 18,
          alignItems: 'center',
          marginTop: 12,
          padding: '10px 14px',
          background: 'var(--sl-surface)',
          border: '1px solid var(--sl-border)',
          borderRadius: 10,
          fontSize: '0.82rem',
        }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <span>Greutate Ganteră (R): <strong>{dumbbellKg} kg</strong></span>
          <input
            type="range"
            min={2}
            max={30}
            step={1}
            value={dumbbellKg}
            onChange={(e) => {
              setSelectedClass(3);
              setDumbbellKg(Number(e.target.value));
            }}
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <span>Unghi Flexie Cot (0° jos → 90° orizontal → 135° sus): <strong>{elbowAngleDeg}°</strong></span>
          <input
            type="range"
            min={15}
            max={135}
            step={5}
            value={elbowAngleDeg}
            onChange={(e) => {
              setSelectedClass(3);
              setElbowAngleDeg(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className="sl-inspector" aria-live="polite">
        <div style={{ marginBottom: 4 }}>
          <span className="sl-badge" style={{ background: 'var(--sl-cyan-soft)', color: 'var(--sl-cyan)' }}>
            Pârghie Gradul {activeSpec.roman} ({activeSpec.orderCode})
          </span>
          <strong>{activeSpec.anatomicalTitleRo}</strong> — <em>{activeSpec.nicknameRo}</em> ({activeSpec.mechanicalAdvantageRo})
        </div>
        <div>
          • <strong>{activeSpec.fulcrumRo}</strong> | • <strong>{activeSpec.forceRo}</strong> | • <strong>{activeSpec.resistanceRo}</strong>
        </div>
        <div style={{ marginTop: 4, color: 'var(--sl-muted)' }}>{activeSpec.gymApplicationRo}</div>
      </div>
    </div>
  );
}

export default BiomechanicalLeversDiagram;
