'use client';

import React, { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';

export type MuscleRegion = 'cap-gat' | 'trunchi' | 'membru-superior' | 'membru-inferior';

export interface MuscleCallout {
  id: string;
  view: 'anterior' | 'posterior';
  sideCol: 'left' | 'right';
  labelRo: string;
  latinTerm: string;
  region: MuscleRegion;
  anchors: Array<{ x: number; y: number }>;
  labelY: number;
  antagonistId?: string;
  actionRo: string;
  gymExercisesRo: string;
  muscles3D: string[];
}

/**
 * All 36 superficial muscle labels extracted from `raw-materials/SISTEM MUSCULAR CU DENUMIRI.jpg`
 * (24 Anterior + 12 Posterior, including bifurcated Gastrocnemius leader line),
 * translated into Romanian + Terminologia Anatomica and bound to `src/data/anatomy-catalog.json`.
 */
export const SUPERFICIAL_MUSCLES: MuscleCallout[] = [
  // === ANTERIOR VIEW (24) ===
  { id: 'ant-orb-oculi', view: 'anterior', sideCol: 'left', labelRo: 'Orbicularul ochiului', latinTerm: 'M. orbicularis oculi', region: 'cap-gat', anchors: [{ x: 221, y: 56 }], labelY: 48, actionRo: 'Închiderea pleoapelor și protecția reflexă a globului ocular.', gymExercisesRo: 'Mușchi mimic (reper facial cranial).', muscles3D: ['Orbital part of orbicularis oculi.002'] },
  { id: 'ant-maseter', view: 'anterior', sideCol: 'right', labelRo: 'Maseter', latinTerm: 'M. masseter', region: 'cap-gat', anchors: [{ x: 242, y: 76 }], labelY: 56, actionRo: 'Ridicarea mandibulei în masticație; ocluzia influențează Sistemul Tonic Postural (STP).', gymExercisesRo: 'Evitarea încleștării excesive a maxilarului la serii maximale.', muscles3D: ['Superficial part of masseter'] },
  { id: 'ant-orb-oris', view: 'anterior', sideCol: 'left', labelRo: 'Orbicularul gurii', latinTerm: 'M. orbicularis oris', region: 'cap-gat', anchors: [{ x: 226, y: 84 }], labelY: 76, actionRo: 'Închiderea și proiectarea buzelor.', gymExercisesRo: 'Reglarea expirației cu rezistență (pursed-lip breathing) pe faza concentrică.', muscles3D: ['Orbicularis oris muscle'] },
  { id: 'ant-scm', view: 'anterior', sideCol: 'right', labelRo: 'Sternocleidomastoidian', latinTerm: 'M. sternocleidomastoideus', region: 'cap-gat', anchors: [{ x: 239, y: 108 }], labelY: 92, actionRo: 'Rotație contralaterală și flexie cervicală; mușchi inspirator accesor în efort intens.', gymExercisesRo: 'De evitat hiperactivarea compensatorie la Crunch abdominal!', muscles3D: ['Sternocleidomastoid muscle.002'] },
  { id: 'ant-deltoid', view: 'anterior', sideCol: 'left', labelRo: 'Deltoid (ant./acromial)', latinTerm: 'M. deltoideus', region: 'membru-superior', anchors: [{ x: 171, y: 142 }], labelY: 118, antagonistId: 'ant-latissimus', actionRo: 'Abducția brațului (0°–180° cu ritm scapulo-humeral) și flexia/RI (fascicul clavicular).', gymExercisesRo: 'Împins deasupra capului în plan scapular, ridicări laterale.', muscles3D: ['Clavicular part of deltoid muscle', 'Acromial part of deltoid muscle'] },
  { id: 'ant-pectoral', view: 'anterior', sideCol: 'right', labelRo: 'Pectoral mare', latinTerm: 'M. pectoralis major', region: 'trunchi', anchors: [{ x: 254, y: 158 }], labelY: 132, antagonistId: 'post-romboid', actionRo: 'Adducție orizontală, flexie și rotație internă a humerusului.', gymExercisesRo: 'Împins culcat/înclinat cu haltera sau gantere, fluturări la cabluri.', muscles3D: ['Sternocostal head of pectoralis major muscle.006', 'Clavicular head of pectoralis major muscle'] },
  { id: 'ant-latissimus', view: 'anterior', sideCol: 'left', labelRo: 'Marele dorsal (margine ant.)', latinTerm: 'M. latissimus dorsi', region: 'trunchi', anchors: [{ x: 192, y: 192 }], labelY: 156, antagonistId: 'ant-deltoid', actionRo: 'Extensia, adducția și rotația internă a brațului; depresia centurii scapulare.', gymExercisesRo: 'Tracțiuni la bară, helcometru la piept, pullover.', muscles3D: ['Latissimus dorsi muscle.002'] },
  { id: 'ant-dintat', view: 'anterior', sideCol: 'right', labelRo: 'Dințat anterior', latinTerm: 'M. serratus anterior', region: 'trunchi', anchors: [{ x: 264, y: 186 }], labelY: 170, antagonistId: 'post-romboid', actionRo: 'Protracția și rotația superioară a scapulei; lipește omoplatul de torace (previne scapula alata).', gymExercisesRo: 'Push-up Plus, Landmine Press, Wall Slides.', muscles3D: ['Serratus anterior muscle'] },
  { id: 'ant-biceps', view: 'anterior', sideCol: 'left', labelRo: 'Biceps brahial', latinTerm: 'M. biceps brachii', region: 'membru-superior', anchors: [{ x: 160, y: 196 }], labelY: 192, antagonistId: 'post-triceps', actionRo: 'Flexia cotului și supinația puternică a antebrațului (pârghie de gradul III).', gymExercisesRo: 'Flexii cu bara EZ, flexii alternative cu supinație, Incline DB Curl.', muscles3D: ['Long head of biceps brachii', 'Short head of biceps brachii'] },
  { id: 'ant-drept-abd', view: 'anterior', sideCol: 'right', labelRo: 'Drept abdominal', latinTerm: 'M. rectus abdominis', region: 'trunchi', anchors: [{ x: 242, y: 224 }], labelY: 212, actionRo: 'Flexia coloanei toracolombare, retroversia bazinului și anti-extensie lombară.', gymExercisesRo: 'Crunch la cablu, Reverse Crunch, Plank activ, Ab-Wheel / Ball Roll-out.', muscles3D: ['Rectus abdominis muscle'] },
  { id: 'ant-brahioradial', view: 'anterior', sideCol: 'left', labelRo: 'Brahioradial', latinTerm: 'M. brachioradialis', region: 'membru-superior', anchors: [{ x: 150, y: 252 }], labelY: 234, actionRo: 'Flexia cotului cu antebrațul în poziție neutră (semipronație).', gymExercisesRo: 'Flexii Ciocan (Hammer Curls), tracțiuni în priză neutră.', muscles3D: ['Brachioradialis muscle.002'] },
  { id: 'ant-flex-carpi', view: 'anterior', sideCol: 'left', labelRo: 'Flexor radial al carpului', latinTerm: 'M. flexor carpi radialis', region: 'membru-superior', anchors: [{ x: 155, y: 274 }], labelY: 266, actionRo: 'Flexia și abducția radială a pumnului; stabilizarea încheieturii la prize grele.', gymExercisesRo: 'Menținerea încheieturii neutre la Bench Press și Farmer Walk.', muscles3D: ['Flexor carpi radialis'] },
  { id: 'ant-tfl', view: 'anterior', sideCol: 'left', labelRo: 'Tensor al fasciei lata', latinTerm: 'M. tensor fasciae latae', region: 'membru-inferior', anchors: [{ x: 190, y: 298 }], labelY: 298, actionRo: 'Abducție, flexie și rotație internă a șoldului; tensionează tractul iliotibial.', gymExercisesRo: 'Evaluat în Testul Thomas (deviația în abducție a coapsei).', muscles3D: ['Gluteus minimus muscle'] },
  { id: 'ant-pectineu', view: 'anterior', sideCol: 'right', labelRo: 'Pectineu', latinTerm: 'M. pectineus', region: 'membru-inferior', anchors: [{ x: 248, y: 304 }], labelY: 258, actionRo: 'Adducția și flexia coapsei pe bazin.', gymExercisesRo: 'Copenhagen Plank, adducții controlate, genuflexiune Sumo.', muscles3D: ['Pectineus muscle.001'] },
  { id: 'ant-add-long', view: 'anterior', sideCol: 'right', labelRo: 'Adductor lung', latinTerm: 'M. adductor longus', region: 'membru-inferior', anchors: [{ x: 245, y: 332 }], labelY: 292, antagonistId: 'post-glut-med', actionRo: 'Adducția coapsei și asistarea extensiei șoldului din flexie adâncă.', gymExercisesRo: 'Genuflexiuni adânci, fandări laterale (Cossack Squat), adducții la aparat.', muscles3D: ['Adductor longus.002'] },
  { id: 'ant-gracilis', view: 'anterior', sideCol: 'right', labelRo: 'Gracilis', latinTerm: 'M. gracilis', region: 'membru-inferior', anchors: [{ x: 239, y: 358 }], labelY: 326, actionRo: 'Singurul adductor biarticular (adducție șold + flexie și rotație internă genunchi).', gymExercisesRo: 'Stabilizator medial al genunchiului (complexul pes anserinus).', muscles3D: ['Gracilis muscle.002'] },
  { id: 'ant-croitor', view: 'anterior', sideCol: 'left', labelRo: 'Croitor (Sartorius)', latinTerm: 'M. sartorius', region: 'membru-inferior', anchors: [{ x: 204, y: 344 }], labelY: 334, actionRo: 'Cel mai lung mușchi din corp (biarticular): flexie, abducție și RE șold + flexie genunchi.', gymExercisesRo: 'Mobilizator în lanțurile flexoare ale membrului inferior.', muscles3D: ['Sartorius muscle'] },
  { id: 'ant-drept-fem', view: 'anterior', sideCol: 'left', labelRo: 'Drept femural', latinTerm: 'M. rectus femoris', region: 'membru-inferior', anchors: [{ x: 204, y: 374 }], labelY: 368, antagonistId: 'post-biceps-fem', actionRo: 'Capul biarticular al cvadricepsului: extensia genunchiului + flexia șoldului.', gymExercisesRo: 'Leg Extension cu spătar înclinat, Sissy Squat controlat, Squat.', muscles3D: ['Rectus femoris muscle'] },
  { id: 'ant-vast-lat', view: 'anterior', sideCol: 'left', labelRo: 'Vast lateral', latinTerm: 'M. vastus lateralis', region: 'membru-inferior', anchors: [{ x: 192, y: 396 }], labelY: 402, antagonistId: 'post-biceps-fem', actionRo: 'Cel mai voluminos cap monoarticular al cvadricepsului: extensia pură a genunchiului.', gymExercisesRo: 'Genuflexiune (Front/Back Squat), Hack Squat, Leg Press.', muscles3D: ['Vastus lateralis muscle'] },
  { id: 'ant-vast-med', view: 'anterior', sideCol: 'right', labelRo: 'Vast medial', latinTerm: 'M. vastus medialis', region: 'membru-inferior', anchors: [{ x: 244, y: 414 }], labelY: 392, antagonistId: 'post-semitend', actionRo: 'Extensia genunchiului și centrarea medială a rotulei (fibrele oblice VMO).', gymExercisesRo: 'Split Squat cu flexie completă a genunchiului, Step-down controlat.', muscles3D: ['Vastus medialis muscle'] },
  { id: 'ant-fibular-lung', view: 'anterior', sideCol: 'left', labelRo: 'Fibular (peronier) lung', latinTerm: 'M. fibularis longus', region: 'membru-inferior', anchors: [{ x: 196, y: 488 }], labelY: 468, actionRo: 'Eversia (pronația) piciorului și flexie plantară; susține bolta transversală.', gymExercisesRo: 'Ridicări pe vârfuri cu presiune pe baza halucelui, echilibru unipodal.', muscles3D: ['Fibularis longus muscle'] },
  { id: 'ant-tibial-ant', view: 'anterior', sideCol: 'right', labelRo: 'Tibial anterior', latinTerm: 'M. tibialis anterior', region: 'membru-inferior', anchors: [{ x: 253, y: 488 }], labelY: 464, antagonistId: 'post-gastro', actionRo: 'Flexia dorsală și inversia (supinația) piciorului; controlează contactul călcâiului în mers.', gymExercisesRo: 'Tibialis Raises la perete / aparat (inhibă reciproc tricepsul sural în PNF).', muscles3D: ['Tibialis anterior muscle.004'] },
  { id: 'ant-ext-dig', view: 'anterior', sideCol: 'left', labelRo: 'Extensor lung al degetelor', latinTerm: 'M. extensor digitorum longus', region: 'membru-inferior', anchors: [{ x: 201, y: 516 }], labelY: 508, actionRo: 'Extensia degetelor II–V și dorsiflexia gleznei.', gymExercisesRo: 'Stabilizator anterior al scoabei gleznei în Squat și mers pe pantă.', muscles3D: ['Extensor digitorum longus.010'] },
  { id: 'ant-solear', view: 'anterior', sideCol: 'right', labelRo: 'Solear (margine ant.-med.)', latinTerm: 'M. soleus', region: 'membru-inferior', anchors: [{ x: 246, y: 526 }], labelY: 522, antagonistId: 'ant-tibial-ant', actionRo: 'Flexor plantar monoarticular (~80%+ fibre lente Tip I); pompa venoasă periferică.', gymExercisesRo: 'Ridicări pe vârfuri din așezat (Seated Calf Raise cu genunchiul la 90°).', muscles3D: ['Soleus muscle'] },

  // === POSTERIOR VIEW (12) ===
  { id: 'post-trapez', view: 'posterior', sideCol: 'left', labelRo: 'Trapez (3 fascicule)', latinTerm: 'M. trapezius', region: 'trunchi', anchors: [{ x: 672, y: 126 }], labelY: 88, antagonistId: 'ant-pectoral', actionRo: 'Elevație (descendent), retracție (transvers), depresie și rotație superioară scapulă (ascendent).', gymExercisesRo: 'Ramat orizontal cu priză medie, Face-Pull, Y-Raises pe bancă înclinată.', muscles3D: ['Descending part of trapezius muscle', 'Transverse part of trapezius muscle', 'Ascending part of trapezius muscle.002'] },
  { id: 'post-deltoid', view: 'posterior', sideCol: 'right', labelRo: 'Deltoid (fascicul spinal/post.)', latinTerm: 'M. deltoideus (pars spinalis)', region: 'membru-superior', anchors: [{ x: 748, y: 146 }], labelY: 118, antagonistId: 'ant-pectoral', actionRo: 'Extensia, abducția orizontală și rotația externă a humerusului.', gymExercisesRo: 'Reverse Pec-Deck, fluturări posterioare la cabluri sau din aplecat.', muscles3D: ['Scapular spinal part of deltoid muscle'] },
  { id: 'post-romboid', view: 'posterior', sideCol: 'left', labelRo: 'Romboid mare', latinTerm: 'M. rhomboideus major', region: 'trunchi', anchors: [{ x: 672, y: 160 }], labelY: 146, antagonistId: 'ant-pectoral', actionRo: 'Retracția (adducția) și rotația inferioară a scapulei; esențial în corecția atitudinii cifotice.', gymExercisesRo: 'Ramat cu pieptul sprijinit (Chest-Supported Row), Scapular Retractions.', muscles3D: ['Rhomboid major muscle'] },
  { id: 'post-triceps', view: 'posterior', sideCol: 'left', labelRo: 'Triceps brahial (3 capete)', latinTerm: 'M. triceps brachii', region: 'membru-superior', anchors: [{ x: 620, y: 196 }], labelY: 194, antagonistId: 'ant-biceps', actionRo: 'Extensia cotului (toate 3 capetele); extensia și adducția umărului (capul lung biarticular).', gymExercisesRo: 'Extensii la helcometru, Skullcrushers, extensii overhead cu cablul.', muscles3D: ['Long head of triceps brachii', 'Lateral head of triceps brachii', 'Medial head of triceps brachii'] },
  { id: 'post-latissimus', view: 'posterior', sideCol: 'right', labelRo: 'Marele dorsal (vedere post.)', latinTerm: 'M. latissimus dorsi', region: 'trunchi', anchors: [{ x: 718, y: 204 }], labelY: 186, actionRo: 'Extensia sagitală și adducția frontală a brațului; stabilizează fascia toracolombară în RDL.', gymExercisesRo: 'Tracțiuni, helcometru cu priză neutră, ramat unilateral cu gantera la șold.', muscles3D: ['Latissimus dorsi muscle.005'] },
  { id: 'post-glut-med', view: 'posterior', sideCol: 'left', labelRo: 'Fesier mijlociu', latinTerm: 'M. gluteus medius', region: 'membru-inferior', anchors: [{ x: 656, y: 274 }], labelY: 266, antagonistId: 'ant-add-long', actionRo: 'Abducția coapsei și menținerea orizontală a bazinului în sprijin unipodal (previne valgusul dinamic!).', gymExercisesRo: 'Split Squat bulgăresc, abducții la cablu din stând, Monster Walk.', muscles3D: ['Gluteus medius muscle.002'] },
  { id: 'post-glut-max', view: 'posterior', sideCol: 'right', labelRo: 'Fesier mare', latinTerm: 'M. gluteus maximus', region: 'membru-inferior', anchors: [{ x: 714, y: 304 }], labelY: 296, actionRo: 'Principalul extensor și rotator extern al șoldului; retroversor puternic al bazinului.', gymExercisesRo: 'Hip Thrust, Romanian Deadlift, fandări adânci / Step-up pe cutie.', muscles3D: ['Gluteus maximus muscle.005'] },
  { id: 'post-biceps-fem', view: 'posterior', sideCol: 'left', labelRo: 'Biceps femural', latinTerm: 'M. biceps femoris', region: 'membru-inferior', anchors: [{ x: 656, y: 376 }], labelY: 368, antagonistId: 'ant-drept-fem', actionRo: 'Ischiogambier lateral: extensia șoldului (cap lung) + flexia și rotația externă a genunchiului.', gymExercisesRo: 'Romanian Deadlift (alungire proximală) + Seated Leg Curl (flexie genunchi).', muscles3D: ['Long head of biceps femoris', 'Short head of biceps femoris'] },
  { id: 'post-semitend', view: 'posterior', sideCol: 'right', labelRo: 'Semitendinos', latinTerm: 'M. semitendinosus', region: 'membru-inferior', anchors: [{ x: 706, y: 372 }], labelY: 360, antagonistId: 'ant-vast-med', actionRo: 'Ischiogambier medial biarticular: extensia șoldului + flexia și rotația internă a tibiei.', gymExercisesRo: 'Nordic Hamstring Curl, Seated / Lying Leg Curl, RDL.', muscles3D: ['Semitendinosus muscle.001'] },
  { id: 'post-semimemb', view: 'posterior', sideCol: 'right', labelRo: 'Semimembranos', latinTerm: 'M. semimembranosus', region: 'membru-inferior', anchors: [{ x: 702, y: 404 }], labelY: 402, actionRo: 'Ischiogambier medial profund: extensia șoldului, flexia genunchiului și stabilizarea capsulei posterioare.', gymExercisesRo: 'Good Morning cu bară de siguranță, RDL, Leg Curl.', muscles3D: ['Semimembranosus muscle.001'] },
  { id: 'post-gastro', view: 'posterior', sideCol: 'left', labelRo: 'Gastrocnemian (2 capete)', latinTerm: 'M. gastrocnemius', region: 'membru-inferior', anchors: [{ x: 656, y: 476 }, { x: 672, y: 478 }], labelY: 476, antagonistId: 'ant-tibial-ant', actionRo: 'Biarticular (predominant fibre rapide): flexia plantară puternică cu genunchiul extins + flexia genunchiului.', gymExercisesRo: 'Standing Calf Raise / Calf Press cu genunchiul extins (pârghie gr. II).', muscles3D: ['Medial head of gastrocnemius', 'Lateral head of gastrocnemius'] },
  { id: 'post-fib-scurt', view: 'posterior', sideCol: 'right', labelRo: 'Fibular (peronier) scurt', latinTerm: 'M. fibularis brevis', region: 'membru-inferior', anchors: [{ x: 724, y: 526 }], labelY: 518, actionRo: 'Eversia piciorului; protejează dinamic glezna împotriva entorsei prin inversie.', gymExercisesRo: 'Propriocepție unipodală pe sol și ridicări pe vârfuri controlate.', muscles3D: ['Fibularis brevis muscle.002'] },
];

/** Vector muscular body render reused by both MuscularSystemDiagram and MuscularQuizDiagram */
export function MuscularSilhouetteSVG({ cx, isPosterior }: { cx: number; isPosterior: boolean }) {
  return (
    <g aria-hidden="true">
      {/* Head & Neck */}
      <ellipse cx={cx} cy={66} rx={22} ry={27} fill="var(--sl-silhouette)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.5} />
      <rect x={cx - 11} y={91} width={22} height={24} rx={5} fill="var(--sl-muscle-dim)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.2} />

      {/* Trapezius / Shoulders */}
      <path
        d={`M ${cx - 12} 106 L ${cx - 64} 130 Q ${cx - 78} 140 ${cx - 72} 162 L ${cx - 50} 158 L ${cx} 122 L ${cx + 50} 158 L ${cx + 72} 162 Q ${cx + 78} 140 ${cx + 64} 130 L ${cx + 12} 106 Z`}
        fill="var(--sl-muscle-fill)"
        fillOpacity={0.78}
        stroke="var(--sl-muscle-stroke)"
        strokeWidth={1.2}
      />

      {/* Torso (Pectorals + Abs vs Rhomboids + Lats) */}
      <path
        d={`M ${cx - 50} 136 L ${cx + 50} 136 L ${cx + 38} 266 L ${cx - 38} 266 Z`}
        fill="var(--sl-silhouette)"
        stroke="var(--sl-silhouette-stroke)"
        strokeWidth={1.3}
      />
      {!isPosterior ? (
        <>
          {/* Pectorals */}
          <path d={`M ${cx - 48} 136 Q ${cx - 24} 180 ${cx - 3} 170 L ${cx - 3} 136 Z`} fill="var(--sl-muscle-fill)" fillOpacity={0.82} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          <path d={`M ${cx + 48} 136 Q ${cx + 24} 180 ${cx + 3} 170 L ${cx + 3} 136 Z`} fill="var(--sl-muscle-fill)" fillOpacity={0.82} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          {/* Rectus Abdominis 6-pack */}
          <rect x={cx - 19} y={174} width={38} height={92} rx={8} fill="var(--sl-muscle-fill)" fillOpacity={0.75} stroke="var(--sl-muscle-stroke)" strokeWidth={1.1} />
          <line x1={cx} y1={174} x2={cx} y2={266} stroke="var(--sl-surface)" strokeWidth={1.4} />
          {[196, 218, 240].map((ay) => (
            <line key={ay} x1={cx - 18} y1={ay} x2={cx + 18} y2={ay} stroke="var(--sl-surface)" strokeWidth={1.3} />
          ))}
        </>
      ) : (
        <>
          {/* Trapezius kite + Latissimus V-taper */}
          <polygon points={`${cx},104 ${cx - 42},142 ${cx},202 ${cx + 42},142`} fill="var(--sl-muscle-fill)" fillOpacity={0.84} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          <polygon points={`${cx - 46},162 ${cx - 6},198 ${cx - 22},264 ${cx - 38},264`} fill="var(--sl-muscle-fill)" fillOpacity={0.7} stroke="var(--sl-muscle-stroke)" strokeWidth={1.1} />
          <polygon points={`${cx + 46},162 ${cx + 6},198 ${cx + 22},264 ${cx + 38},264`} fill="var(--sl-muscle-fill)" fillOpacity={0.7} stroke="var(--sl-muscle-stroke)" strokeWidth={1.1} />
        </>
      )}

      {/* Arms (Biceps/Triceps + Forearms) */}
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <ellipse cx={cx + dir * 68} cy={196} rx={13} ry={34} transform={`rotate(${dir * -7} ${cx + dir * 68} 196)`} fill="var(--sl-muscle-fill)" fillOpacity={0.8} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          <ellipse cx={cx + dir * 77} cy={268} rx={11} ry={38} transform={`rotate(${dir * -8} ${cx + dir * 77} 268)`} fill="var(--sl-muscle-fill)" fillOpacity={0.68} stroke="var(--sl-muscle-stroke)" strokeWidth={1.1} />
          <ellipse cx={cx + dir * 85} cy={322} rx={9} ry={16} fill="var(--sl-silhouette)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.2} />
        </g>
      ))}

      {/* Pelvis / Glutes */}
      {isPosterior ? (
        <>
          <ellipse cx={cx - 22} cy={296} rx={22} ry={28} fill="var(--sl-muscle-fill)" fillOpacity={0.84} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          <ellipse cx={cx + 22} cy={296} rx={22} ry={28} fill="var(--sl-muscle-fill)" fillOpacity={0.84} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
        </>
      ) : (
        <path d={`M ${cx - 38} 266 L ${cx + 38} 266 L ${cx + 42} 312 L ${cx} 322 L ${cx - 42} 312 Z`} fill="var(--sl-muscle-dim)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.2} />
      )}

      {/* Thighs (Quads / Hamstrings) & Lower Legs (Gastrocnemius / Soleus / Tibialis) */}
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <ellipse cx={cx + dir * 25} cy={376} rx={21} ry={62} fill="var(--sl-muscle-fill)" fillOpacity={0.8} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          <line x1={cx + dir * 25} y1={322} x2={cx + dir * 25} y2={428} stroke="var(--sl-surface)" strokeOpacity={0.65} strokeWidth={1.3} />
          {/* Knee */}
          <ellipse cx={cx + dir * 24} cy={444} rx={13} ry={11} fill="var(--sl-silhouette)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.2} />
          {/* Calf / Shin */}
          <ellipse cx={cx + dir * 24} cy={504} rx={16} ry={52} fill="var(--sl-muscle-fill)" fillOpacity={0.78} stroke="var(--sl-muscle-stroke)" strokeWidth={1.2} />
          {isPosterior && (
            <line x1={cx + dir * 24} y1={460} x2={cx + dir * 24} y2={504} stroke="var(--sl-surface)" strokeOpacity={0.8} strokeWidth={1.4} />
          )}
          {/* Foot */}
          <ellipse cx={cx + dir * 25} cy={578} rx={12} ry={16} fill="var(--sl-silhouette)" stroke="var(--sl-silhouette-stroke)" strokeWidth={1.2} />
        </g>
      ))}
    </g>
  );
}

export function MuscularSystemDiagram({
  theme = 'auto',
  className = '',
  onSelectMeshes3D,
}: BaseDiagramProps) {
  const [regionFilter, setRegionFilter] = useState<'all' | MuscleRegion>('all');
  const [showLatin, setShowLatin] = useState<boolean>(false);
  const [showAntagonistPair, setShowAntagonistPair] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<string>('ant-pectoral');

  const selectedMuscle = useMemo(
    () => SUPERFICIAL_MUSCLES.find((m) => m.id === selectedId) ?? SUPERFICIAL_MUSCLES[0],
    [selectedId]
  );

  const antagonistMuscle = useMemo(
    () =>
      showAntagonistPair && selectedMuscle.antagonistId
        ? SUPERFICIAL_MUSCLES.find((m) => m.id === selectedMuscle.antagonistId)
        : undefined,
    [selectedMuscle, showAntagonistPair]
  );

  const visibleMuscles = useMemo(
    () =>
      SUPERFICIAL_MUSCLES.filter(
        (m) => regionFilter === 'all' || m.region === regionFilter || m.id === antagonistMuscle?.id
      ),
    [regionFilter, antagonistMuscle]
  );

  const handleSelect = (m: MuscleCallout) => {
    setSelectedId(m.id);
    if (onSelectMeshes3D) {
      onSelectMeshes3D(m.muscles3D, m.labelRo);
    }
  };

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Atlasul Sistemului Muscular Superficial (36 Grupe &amp; Cupluri Agonist–Antagonist)</h3>
          <p className="sl-diagram-subtitle">
            Reconstrucție vectorială în limba română a planșei miologice (24 repere anterioare + 12 posterioare • sincronizată cu modelul 3D)
          </p>
        </div>

        <div className="sl-toolbar">
          <button type="button" className="sl-btn" data-active={!showLatin} onClick={() => setShowLatin(false)}>
            Etichete Română
          </button>
          <button type="button" className="sl-btn" data-active={showLatin} onClick={() => setShowLatin(true)}>
            Terminologia Anatomica
          </button>
          <button type="button" className="sl-btn" data-active={showAntagonistPair} onClick={() => setShowAntagonistPair((v) => !v)}>
            {showAntagonistPair ? 'Antagonist Evidențiat: ON' : 'Antagonist: OFF'}
          </button>
        </div>
      </div>

      <div className="sl-toolbar" style={{ marginBottom: 12 }}>
        <button type="button" className="sl-btn" data-active={regionFilter === 'all'} onClick={() => setRegionFilter('all')}>
          Toate Regiunile (36)
        </button>
        <button type="button" className="sl-btn" data-active={regionFilter === 'cap-gat'} onClick={() => setRegionFilter('cap-gat')}>
          Cap și Gât
        </button>
        <button type="button" className="sl-btn" data-active={regionFilter === 'trunchi'} onClick={() => setRegionFilter('trunchi')}>
          Trunchi &amp; Core
        </button>
        <button type="button" className="sl-btn" data-active={regionFilter === 'membru-superior'} onClick={() => setRegionFilter('membru-superior')}>
          Membru Superior
        </button>
        <button type="button" className="sl-btn" data-active={regionFilter === 'membru-inferior'} onClick={() => setRegionFilter('membru-inferior')}>
          Membru Inferior
        </button>
      </div>

      <svg viewBox="0 0 920 615" className="sl-svg-stage" role="img" aria-label="Atlasul vectorial al sistemului muscular anterior și posterior">
        <text x={230} y={22} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
          VEDERE ANTERIOARĂ (24)
        </text>
        <MuscularSilhouetteSVG cx={230} isPosterior={false} />

        <line x1={460} y1={16} x2={460} y2={600} stroke="var(--sl-border)" strokeDasharray="4 4" strokeWidth={1.2} />

        <text x={690} y={22} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
          VEDERE POSTERIOARĂ (12)
        </text>
        <MuscularSilhouetteSVG cx={690} isPosterior={true} />

        {visibleMuscles.map((m) => {
          const isAgonist = m.id === selectedMuscle.id;
          const isAntagonist = m.id === antagonistMuscle?.id;
          const baseX = m.view === 'anterior' ? 0 : 460;
          const labelX = m.sideCol === 'left' ? baseX + 10 : baseX + 450;
          const elbowX = m.sideCol === 'left' ? baseX + 136 : baseX + 324;
          const anchor = m.sideCol === 'left' ? 'start' : 'end';
          const color = isAgonist
            ? 'var(--sl-rose)'
            : isAntagonist
            ? 'var(--sl-cyan)'
            : 'var(--sl-text)';

          return (
            <g
              key={m.id}
              onClick={() => handleSelect(m)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(m)}
              tabIndex={0}
              role="button"
              aria-label={`${m.labelRo} (${m.latinTerm})`}
              style={{ cursor: 'pointer' }}
            >
              {m.anchors.map((pt, idx) => (
                <React.Fragment key={idx}>
                  <polyline
                    points={`${elbowX},${m.labelY - 3} ${pt.x},${pt.y}`}
                    fill="none"
                    stroke={isAgonist ? 'var(--sl-rose)' : isAntagonist ? 'var(--sl-cyan)' : 'var(--sl-border-strong)'}
                    strokeWidth={isAgonist || isAntagonist ? 2.1 : 1}
                    strokeDasharray={isAntagonist ? '4 2' : undefined}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isAgonist || isAntagonist ? 5 : 3.2}
                    fill={isAgonist ? 'var(--sl-rose)' : isAntagonist ? 'var(--sl-cyan)' : 'var(--sl-muscle-fill)'}
                    stroke="var(--sl-surface)"
                    strokeWidth={1.2}
                  />
                </React.Fragment>
              ))}
              <text
                x={labelX}
                y={m.labelY}
                textAnchor={anchor}
                fontSize={10.1}
                fontWeight={isAgonist || isAntagonist ? 700 : 500}
                fill={color}
              >
                {showLatin ? m.latinTerm : m.labelRo}
                {isAntagonist ? ' [Antagonist]' : ''}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="sl-inspector" aria-live="polite">
        <div style={{ marginBottom: 5 }}>
          <span className="sl-badge" style={{ background: 'var(--sl-rose-soft)', color: 'var(--sl-rose)' }}>
            Agonist Selectat
          </span>
          <strong>{selectedMuscle.labelRo}</strong>{' '}
          <span style={{ color: 'var(--sl-muted)' }}>({selectedMuscle.latinTerm})</span>
          {antagonistMuscle && (
            <span style={{ marginLeft: 10 }}>
              <span className="sl-badge" style={{ background: 'var(--sl-cyan-soft)', color: 'var(--sl-cyan)' }}>
                Antagonist Funcțional
              </span>
              <strong>{antagonistMuscle.labelRo}</strong>
            </span>
          )}
        </div>
        <div>
          <strong>Acțiune biomecanică:</strong> {selectedMuscle.actionRo}
        </div>
        <div style={{ marginTop: 3 }}>
          <strong>Exerciții reprezentative în sală:</strong> {selectedMuscle.gymExercisesRo}
        </div>
        <div style={{ marginTop: 6, fontSize: '0.76rem', color: 'var(--sl-muted)' }}>
          Chei 3D asociate (<code>muscles3D</code>): <code>{selectedMuscle.muscles3D.join(', ')}</code>
        </div>
      </div>
    </div>
  );
}

export default MuscularSystemDiagram;
