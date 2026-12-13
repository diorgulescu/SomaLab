'use client';

import { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';

export type MetabolicPathwayFilter = 'all' | 'atp-cp' | 'glycolysis' | 'ox-glucose' | 'ox-lipids';
export type EffortEffortPreset = 'sprint' | 'hypertrophy' | 'threshold' | 'fatmax';

interface EffortPresetConfig {
  id: EffortEffortPreset;
  labelRo: string;
  durationRo: string;
  qrValue: string;
  cpt1StatusRo: string;
  weights: { atpCp: number; glycolysis: number; oxGlucose: number; oxLipids: number };
  summaryRo: string;
}

const EFFORT_PRESETS: EffortPresetConfig[] = [
  {
    id: 'sprint',
    labelRo: 'Sprint / Forță 1–5RM (0–10 s)',
    durationRo: '0 – 10 secunde (@ >90% putere max.)',
    qrValue: 'N/A (alactacid non-steady-state)',
    cpt1StatusRo: 'Inactivă relativ (fluxul ATP cerut depășește de 10x viteza mitocondrială)',
    weights: { atpCp: 1.0, glycolysis: 0.45, oxGlucose: 0.12, oxLipids: 0.05 },
    summaryRo:
      'Creatinkinaza (CK) hidrolizează instantaneu PCr pentru a menține ATP constant pe miozină și SERCA. Creșterea AMP activează adenilatkinaza (AK) și pregătește PFK-1. În pauză, PCr se reface oxidativ cu T1/2 ≈ 30 s.',
  },
  {
    id: 'hypertrophy',
    labelRo: 'Set Hipertrofie / Tabata (30–60 s)',
    durationRo: '30 – 60 secunde (RIR 0–2 / interval intens)',
    qrValue: 'RER > 1,05 (tamponare bicarbonat H+)',
    cpt1StatusRo: 'INHIBATĂ de Malonil-CoA și pH scăzut (<6,7)',
    weights: { atpCp: 0.35, glycolysis: 1.0, oxGlucose: 0.45, oxLipids: 0.08 },
    summaryRo:
      'Glicoliza rapidă domină (PFK-1 la flux maxim: 2 ATP/glucoză, 3 ATP/glicogen). Piruvatul depășește PDH, iar LDH regenerează NAD+ producând Lactat (exportat prin MCT4 în Lactate Shuttle), în timp ce acumularea de H+ și Pi limitează cuplarea Ca2+ pe troponina C.',
  },
  {
    id: 'threshold',
    labelRo: 'Prag Anaerob VT2 / MLSS (~4 mmol/L)',
    durationRo: '10 – 45 minute (@ 80–88% FCmax)',
    qrValue: 'QR ≈ 0,95 – 1,00 (predominanță glucidică)',
    cpt1StatusRo: 'Parțial inhibată (Conceptul Crossover -> glucide >85%)',
    weights: { atpCp: 0.15, glycolysis: 0.65, oxGlucose: 1.0, oxLipids: 0.25 },
    summaryRo:
      'Echilibru maxim între producția glicolitică de lactat (fibre IIa) și reoxidarea lui mitocondrială prin MCT1 (fibre Tip I și miocard). Complexul PDH, Ciclul Krebs și ETC lucrează aproape de plafonul VO2 (~30–32 ATP / glucoză).',
  },
  {
    id: 'fatmax',
    labelRo: 'Zona 2 Aerobă / FatMax (60–68% FCmax)',
    durationRo: '30 – 120+ minute (Talk Test fluent, sub VT1)',
    qrValue: 'QR ≈ 0,76 – 0,82 (~60–75% lipide)',
    cpt1StatusRo: 'MAXIM ACTIVĂ (transport optim AGL prin naveta carnitinei CPT-I)',
    weights: { atpCp: 0.08, glycolysis: 0.18, oxGlucose: 0.55, oxLipids: 1.0 },
    summaryRo:
      'Lipoliza (ATGL/HSL) eliberează acizi grași liberi (palmitat C16) care traversează membrana mitocondrială prin CPT-I, intră în spirala Beta-Oxidării (8 Acetil-CoA) -> Ciclul Krebs -> ETC și F0F1-ATP-sintază (~106 ATP / palmitat), stimulând PGC-1alpha.',
  },
];

export function MetabolicPathwaysDiagram({
  theme = 'auto',
  className = '',
}: BaseDiagramProps) {
  const [pathwayFilter, setPathwayFilter] = useState<MetabolicPathwayFilter>('all');
  const [presetId, setPresetId] = useState<EffortEffortPreset>('hypertrophy');

  const activePreset = useMemo(
    () => EFFORT_PRESETS.find((p) => p.id === presetId) ?? EFFORT_PRESETS[0],
    [presetId]
  );

  const getOpacity = (target: Exclude<MetabolicPathwayFilter, 'all'>, weight: number) => {
    if (pathwayFilter !== 'all' && pathwayFilter !== target) return 0.18;
    return Math.max(0.32, Math.min(1, 0.35 + weight * 0.65));
  };

  const getStrokeWidth = (target: Exclude<MetabolicPathwayFilter, 'all'>, weight: number) => {
    if (pathwayFilter !== 'all') return pathwayFilter === target ? 4.2 : 1.4;
    return 1.6 + weight * 3.2;
  };

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Căile Metabolice Energetice: ATP-CP, Glicoliză &amp; Fosforilare Oxidativă</h3>
          <p className="sl-diagram-subtitle">
            Compartimentare Citosol vs. Mitocondrie • Enzime limitatoare (CK, PFK-1, LDH, PDH, CPT-I) și randament net în ATP
          </p>
        </div>

        <div className="sl-toolbar">
          <button type="button" className="sl-btn" data-active={pathwayFilter === 'all'} onClick={() => setPathwayFilter('all')}>
            Toate Căile
          </button>
          <button type="button" className="sl-btn" data-active={pathwayFilter === 'atp-cp'} onClick={() => setPathwayFilter('atp-cp')}>
            1. ATP-CP (Fosfagen)
          </button>
          <button type="button" className="sl-btn" data-active={pathwayFilter === 'glycolysis'} onClick={() => setPathwayFilter('glycolysis')}>
            2. Glicoliză &amp; Lactat
          </button>
          <button type="button" className="sl-btn" data-active={pathwayFilter === 'ox-glucose'} onClick={() => setPathwayFilter('ox-glucose')}>
            3A. Oxidativ Glucoză
          </button>
          <button type="button" className="sl-btn" data-active={pathwayFilter === 'ox-lipids'} onClick={() => setPathwayFilter('ox-lipids')}>
            3B. Beta-Oxidare AGL
          </button>
        </div>
      </div>

      <div className="sl-toolbar" style={{ marginBottom: 12 }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--sl-muted)', marginRight: 4 }}>
          Simulează Regimul de Efort:
        </span>
        {EFFORT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="sl-btn"
            data-active={presetId === p.id}
            onClick={() => {
              setPresetId(p.id);
              setPathwayFilter('all');
            }}
          >
            {p.labelRo}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 960 540" className="sl-svg-stage" role="img" aria-label="Schema căilor metabolice ATP-CP, glicoliză anaerobă și fosforilare oxidativă mitocondrială">
        <defs>
          <marker id="sl-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-amber)" />
          </marker>
          <marker id="sl-arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-rose)" />
          </marker>
          <marker id="sl-arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-cyan)" />
          </marker>
          <marker id="sl-arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sl-emerald)" />
          </marker>
        </defs>

        {/* === COMPARTMENT 1: CITOSOL / SARCOPLASMA === */}
        <rect x={16} y={16} width={452} height={508} rx={14} fill="var(--sl-surface-alt)" fillOpacity={0.55} stroke="var(--sl-border)" strokeWidth={1.5} />
        <text x={32} y={40} fill="var(--sl-text)" fontSize={12.5} fontWeight={700}>
          CITOSOL / SARCOPLASMĂ (ANAEROB — FĂRĂ O₂ DIRECT)
        </text>

        {/* === COMPARTMENT 2: MITOCONDRIE === */}
        <rect x={488} y={16} width={456} height={508} rx={28} fill="var(--sl-cyan-soft)" fillOpacity={0.45} stroke="var(--sl-cyan)" strokeWidth={1.8} strokeDasharray="6 3" />
        <rect x={504} y={54} width={424} height={456} rx={22} fill="var(--sl-surface)" fillOpacity={0.7} stroke="var(--sl-cyan)" strokeWidth={1.2} />
        <text x={516} y={40} fill="var(--sl-cyan)" fontSize={12.5} fontWeight={700}>
          MITOCONDRIE (FOSFORILARE OXIDATIVĂ — DEPENDENTĂ DE O₂)
        </text>

        {/* --- PATHWAY 1: ATP-CP (PHOSPHAGEN) --- */}
        <g opacity={getOpacity('atp-cp', activePreset.weights.atpCp)}>
          <rect x={32} y={58} width={250} height={96} rx={10} fill="var(--sl-surface)" stroke="var(--sl-amber)" strokeWidth={2} />
          <text x={46} y={78} fill="var(--sl-amber)" fontSize={11.5} fontWeight={700}>
            1. SISTEMUL FOSFAGEN (ATP-CP • 0–10 s)
          </text>
          <text x={46} y={98} fill="var(--sl-text)" fontSize={10.5} fontWeight={600}>
            PCr + ADP + H⁺ ↔ Cr + ATP
          </text>
          <text x={46} y={116} fill="var(--sl-muted)" fontSize={9.8}>
            Enzimă: Creatinkinază (CK) | + Miokinază (AK: 2ADP ↔ ATP+AMP)
          </text>
          <text x={46} y={134} fill="var(--sl-amber)" fontSize={10} fontWeight={700}>
            Randament: 1 ATP / 1 PCr • Resinteză T₁/₂ ≈ 30 s
          </text>

          {/* Flux arrow to Central ATP Pool */}
          <path
            d="M 282 106 L 348 106 L 348 394"
            fill="none"
            stroke="var(--sl-amber)"
            strokeWidth={getStrokeWidth('atp-cp', activePreset.weights.atpCp)}
            markerEnd="url(#sl-arr-amber)"
          />
        </g>

        {/* --- PATHWAY 2: ANAEROBIC GLYCOLYSIS & LACTATE SHUTTLE --- */}
        <g opacity={getOpacity('glycolysis', activePreset.weights.glycolysis)}>
          {/* Substrate Box */}
          <rect x={32} y={176} width={250} height={64} rx={10} fill="var(--sl-surface)" stroke="var(--sl-rose)" strokeWidth={1.8} />
          <text x={46} y={197} fill="var(--sl-rose)" fontSize={11} fontWeight={700}>
            Glucoză sanguină / Glicogen muscular
          </text>
          <text x={46} y={214} fill="var(--sl-muted)" fontSize={9.8}>
            Glicogen-fosforilază (Ca²⁺, Adrenalină) + Hexokinază
          </text>
          <text x={46} y={229} fill="var(--sl-text)" fontSize={9.8} fontWeight={600}>
            Investiție: -2 ATP (glucoză) / -1 ATP (glicogen)
          </text>

          {/* PFK-1 Step -> Pyruvate */}
          <line
            x1={157}
            y1={240}
            x2={157}
            y2={278}
            stroke="var(--sl-rose)"
            strokeWidth={getStrokeWidth('glycolysis', activePreset.weights.glycolysis)}
            markerEnd="url(#sl-arr-rose)"
          />
          <rect x={82} y={248} width={150} height={22} rx={6} fill="var(--sl-rose-soft)" stroke="var(--sl-rose)" strokeWidth={1.2} />
          <text x={157} y={263} textAnchor="middle" fill="var(--sl-rose)" fontSize={9.8} fontWeight={700}>
            Enzimă-cheie: PFK-1 (10 reacții)
          </text>

          {/* Pyruvate Hub */}
          <rect x={44} y={282} width={226} height={54} rx={10} fill="var(--sl-surface)" stroke="var(--sl-rose)" strokeWidth={2} />
          <text x={157} y={302} textAnchor="middle" fill="var(--sl-text)" fontSize={11} fontWeight={700}>
            2 Piruvat (3C) + 2 NADH + H⁺
          </text>
          <text x={157} y={321} textAnchor="middle" fill="var(--sl-rose)" fontSize={10.2} fontWeight={700}>
            Câștig net: +2 ATP (glucoză) / +3 ATP (glicogen)
          </text>

          {/* Glycolytic ATP arrow to ATP Pool */}
          <path
            d="M 270 316 L 326 316 L 326 394"
            fill="none"
            stroke="var(--sl-rose)"
            strokeWidth={getStrokeWidth('glycolysis', activePreset.weights.glycolysis)}
            markerEnd="url(#sl-arr-rose)"
          />

          {/* LDH -> Lactate + Lactate Shuttle */}
          <line
            x1={157}
            y1={336}
            x2={157}
            y2={394}
            stroke="var(--sl-rose)"
            strokeWidth={getStrokeWidth('glycolysis', activePreset.weights.glycolysis)}
            markerEnd="url(#sl-arr-rose)"
          />
          <rect x={84} y={348} width={146} height={22} rx={6} fill="var(--sl-rose-soft)" stroke="var(--sl-rose)" strokeWidth={1.2} />
          <text x={157} y={363} textAnchor="middle" fill="var(--sl-rose)" fontSize={9.6} fontWeight={700}>
            LDH (regenerează NAD⁺!)
          </text>

          <rect x={32} y={398} width={242} height={106} rx={10} fill="var(--sl-surface)" stroke="var(--sl-rose)" strokeWidth={1.8} />
          <text x={46} y={419} fill="var(--sl-rose)" fontSize={11} fontWeight={700}>
            2. GLICOLIZA ANAEROBĂ → LACTAT (10–120 s)
          </text>
          <text x={46} y={437} fill="var(--sl-text)" fontSize={10} fontWeight={600}>
            Anion Lactat + H⁺ (acidoza H⁺ frânează Tn-C &amp; PFK-1)
          </text>
          <text x={46} y={455} fill="var(--sl-muted)" fontSize={9.5}>
            • Export MCT4 → Naveta Lactatului (MCT1: fibre Tip I &amp; inimă)
          </text>
          <text x={46} y={472} fill="var(--sl-muted)" fontSize={9.5}>
            • ~25% Ciclul Cori hepatic (gluconeogeneză → glucoză)
          </text>
          <text x={46} y={490} fill="var(--sl-emerald)" fontSize={9.5} fontWeight={600}>
            ✓ Lactatul este combustibil oxidativ, NU cauza DOMS!
          </text>
        </g>

        {/* --- CENTRAL CONTRACTILE ATP POOL --- */}
        <rect x={288} y={398} width={166} height={106} rx={12} fill="var(--sl-surface)" stroke="var(--sl-text)" strokeWidth={2.2} />
        <text x={371} y={422} textAnchor="middle" fill="var(--sl-text)" fontSize={11.5} fontWeight={800}>
          POOL ATP MUSCULAR
        </text>
        <text x={371} y={440} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.6}>
          Stoc bazal: ~2,5 g/kg (~1–2 s)
        </text>
        <line x1={304} y1={450} x2={438} y2={450} stroke="var(--sl-border)" strokeWidth={1} />
        <text x={371} y={468} textAnchor="middle" fill="var(--sl-text)" fontSize={9.8} fontWeight={700}>
          → Miozin-ATPază (Forță)
        </text>
        <text x={371} y={486} textAnchor="middle" fill="var(--sl-text)" fontSize={9.8} fontWeight={700}>
          → Pompa SERCA (Ca²⁺)
        </text>

        {/* --- PATHWAY 3A: AEROBIC GLUCOSE -> PDH -> ACETYL-COA --- */}
        <g opacity={getOpacity('ox-glucose', activePreset.weights.oxGlucose)}>
          <path
            d="M 270 298 L 530 298 L 530 212 L 590 212"
            fill="none"
            stroke="var(--sl-cyan)"
            strokeWidth={getStrokeWidth('ox-glucose', activePreset.weights.oxGlucose)}
            markerEnd="url(#sl-arr-cyan)"
          />
          <rect x={370} y={272} width={126} height={22} rx={6} fill="var(--sl-cyan-soft)" stroke="var(--sl-cyan)" strokeWidth={1.2} />
          <text x={433} y={287} textAnchor="middle" fill="var(--sl-cyan)" fontSize={9.6} fontWeight={700}>
            Transport + PDH (CO₂)
          </text>
        </g>

        {/* --- PATHWAY 3B: LIPOLYSIS -> CPT-I -> BETA-OXIDATION --- */}
        <g opacity={getOpacity('ox-lipids', activePreset.weights.oxLipids)}>
          <rect x={522} y={70} width={388} height={82} rx={10} fill="var(--sl-surface)" stroke="var(--sl-emerald)" strokeWidth={1.9} />
          <text x={536} y={90} fill="var(--sl-emerald)" fontSize={11} fontWeight={700}>
            3B. LIPOLIZĂ &amp; BETA-OXIDAREA ACIZILOR GRAȘI (AGL / Palmitat C16)
          </text>
          <text x={536} y={108} fill="var(--sl-text)" fontSize={9.8} fontWeight={600}>
            Naveta Carnitinei: CPT-I / CPT-II (inhibată de Malonil-CoA la intensitate mare!)
          </text>
          <text x={536} y={125} fill="var(--sl-muted)" fontSize={9.6}>
            Spirala Beta-Oxidării în matrice: taie fragmente 2C → 8 Acetil-CoA + 7 NADH + 7 FADH₂
          </text>
          <text x={536} y={142} fill="var(--sl-emerald)" fontSize={10} fontWeight={700}>
            Randament complet Palmitat (C16): ~106 ATP net (QR = 0,70)
          </text>

          <line
            x1={716}
            y1={152}
            x2={716}
            y2={186}
            stroke="var(--sl-emerald)"
            strokeWidth={getStrokeWidth('ox-lipids', activePreset.weights.oxLipids)}
            markerEnd="url(#sl-arr-emerald)"
          />
        </g>

        {/* --- SHARED MITOCHONDRIAL HUB: ACETYL-COA -> KREBS -> ETC --- */}
        <g
          opacity={Math.max(
            getOpacity('ox-glucose', activePreset.weights.oxGlucose),
            getOpacity('ox-lipids', activePreset.weights.oxLipids)
          )}
        >
          {/* Acetyl-CoA Box */}
          <rect x={594} y={190} width={244} height={42} rx={9} fill="var(--sl-surface)" stroke="var(--sl-cyan)" strokeWidth={2} />
          <text x={716} y={210} textAnchor="middle" fill="var(--sl-text)" fontSize={11} fontWeight={800}>
            ACETIL-CoA (2C) — Nodul Mitocondrial
          </text>
          <text x={716} y={224} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.3}>
            Convergență: Glucide (PDH) + Acizi Grași (β-oxidare) + BCAA (3–10%)
          </text>

          <line x1={716} y1={232} x2={716} y2={256} stroke="var(--sl-cyan)" strokeWidth={2.5} markerEnd="url(#sl-arr-cyan)" />

          {/* Krebs / TCA Cycle Ring */}
          <ellipse cx={716} cy={314} rx={178} ry={54} fill="var(--sl-surface)" stroke="var(--sl-cyan)" strokeWidth={2.2} />
          <text x={716} y={296} textAnchor="middle" fill="var(--sl-cyan)" fontSize={11.5} fontWeight={800}>
            CICLUL KREBS / TCA (8 Reacții în Matrice)
          </text>
          <text x={716} y={315} textAnchor="middle" fill="var(--sl-text)" fontSize={10} fontWeight={600}>
            Oxaloacetat (4C) + Acetil-CoA → Citrat (6C) [Izocitrat-dehidrogenază]
          </text>
          <text x={716} y={334} textAnchor="middle" fill="var(--sl-muted)" fontSize={9.8}>
            Per Acetil-CoA: 3 NADH + 1 FADH₂ + 1 GTP (ATP) + 2 CO₂ expirat
          </text>

          <line x1={716} y1={368} x2={716} y2={396} stroke="var(--sl-cyan)" strokeWidth={2.8} markerEnd="url(#sl-arr-cyan)" />

          {/* Electron Transport Chain & Chemiosmosis */}
          <rect x={522} y={400} width={388} height={96} rx={12} fill="var(--sl-surface)" stroke="var(--sl-cyan)" strokeWidth={2.2} />
          <text x={538} y={422} fill="var(--sl-cyan)" fontSize={11.2} fontWeight={800}>
            LANȚUL TRANSPORTOR DE ELECTRONI (Complexele I–IV) &amp; CHEMIOSMOZA
          </text>
          <text x={538} y={441} fill="var(--sl-text)" fontSize={10} fontWeight={600}>
            NADH (~2,5 ATP) &amp; FADH₂ (~1,5 ATP) → Gradient H⁺ → Rotor F₀F₁-ATP-Sintază
          </text>
          <text x={538} y={459} fill="var(--sl-muted)" fontSize={9.7}>
            Acceptor final la Complexul IV: ½ O₂ + 2H⁺ + 2e⁻ → H₂O metabolică (VO₂max)
          </text>
          <text x={538} y={480} fill="var(--sl-cyan)" fontSize={10.2} fontWeight={700}>
            Randament Aerob Glucoză: ~30–32 ATP net (QR = 1,00) • Palmitat: ~106 ATP net
          </text>

          {/* Mitochondrial ATP delivery arrow to Central ATP Pool */}
          <path
            d="M 522 452 L 458 452"
            fill="none"
            stroke="var(--sl-cyan)"
            strokeWidth={getStrokeWidth(
              'ox-glucose',
              Math.max(activePreset.weights.oxGlucose, activePreset.weights.oxLipids)
            )}
            markerEnd="url(#sl-arr-cyan)"
          />
        </g>
      </svg>

      <div className="sl-inspector" aria-live="polite">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
          <span className="sl-badge" style={{ background: 'var(--sl-cyan-soft)', color: 'var(--sl-cyan)' }}>
            Durată: {activePreset.durationRo}
          </span>
          <span className="sl-badge" style={{ background: 'var(--sl-amber-soft)', color: 'var(--sl-amber)' }}>
            {activePreset.qrValue}
          </span>
          <span className="sl-badge" style={{ background: 'var(--sl-emerald-soft)', color: 'var(--sl-emerald)' }}>
            Naveta CPT-I: {activePreset.cpt1StatusRo}
          </span>
        </div>
        <div>{activePreset.summaryRo}</div>
      </div>
    </div>
  );
}

export default MetabolicPathwaysDiagram;
