'use client';

import { useMemo, useState } from 'react';
import { type BaseDiagramProps, DIAGRAM_THEME_CSS } from './diagramTheme';

export type SkeletalDivision = 'axial' | 'apendicular';
export type SkeletalKind = 'bone' | 'landmark';
export type SkeletalViewMode = 'both' | 'anterior' | 'posterior';

export interface SkeletalCallout {
  id: string;
  view: 'anterior' | 'posterior';
  sideCol: 'left' | 'right';
  labelRo: string;
  latinTerm: string;
  division: SkeletalDivision;
  kind: SkeletalKind;
  anchorX: number;
  anchorY: number;
  labelY: number;
  noteRo: string;
  bones3D: string[];
}

/**
 * All 55 osteological callouts extracted from `raw-materials/FIGURA 1 1 SISTEMUL OSOS.jpg`
 * (28 Aspect Anterior + 27 Aspect Posterior), normalized to Terminologia Anatomica (TA2)
 * with OCR typos corrected (Ilion, Trohanterul mare, Coaste false) and bony processes marked.
 */
const SKELETAL_CALLOUTS: SkeletalCallout[] = [
  // === ASPECT ANTERIOR — LEFT COLUMN (14) ===
  { id: 'ant-frontal', view: 'anterior', sideCol: 'left', labelRo: 'Os frontal', latinTerm: 'Os frontale', division: 'axial', kind: 'bone', anchorX: 222, anchorY: 54, labelY: 54, noteRo: 'Os plat al neurocraniului; formează fruntea și plafonul orbitelor.', bones3D: ['Frontal bone'] },
  { id: 'ant-zigomatic', view: 'anterior', sideCol: 'left', labelRo: 'Os zigomatic', latinTerm: 'Os zygomaticum', division: 'axial', kind: 'bone', anchorX: 212, anchorY: 74, labelY: 82, noteRo: 'Osul pometului; articulează cu frontalul, maxilarul și temporalul.', bones3D: ['Zygomatic bone'] },
  { id: 'ant-clavicula', view: 'anterior', sideCol: 'left', labelRo: 'Claviculă', latinTerm: 'Clavicula', division: 'apendicular', kind: 'bone', anchorX: 196, anchorY: 130, labelY: 118, noteRo: 'Singura punte osoasă directă între centura scapulară și scheletul axial (stern).', bones3D: ['Clavicle'] },
  { id: 'ant-spata', view: 'anterior', sideCol: 'left', labelRo: 'Spată (Scapulă)', latinTerm: 'Scapula', division: 'apendicular', kind: 'bone', anchorX: 183, anchorY: 152, labelY: 150, noteRo: 'Os plat triunghiular postero-lateral toracic; oferă cavitatea glenoidă pentru humerus.', bones3D: ['Scapula.002'] },
  { id: 'ant-humerus', view: 'anterior', sideCol: 'left', labelRo: 'Humerus', latinTerm: 'Humerus', division: 'apendicular', kind: 'bone', anchorX: 164, anchorY: 196, labelY: 194, noteRo: 'Os lung al brațului; inserție deltoid, pectoral mare, marele dorsal.', bones3D: ['Humerus.002'] },
  { id: 'ant-ulna', view: 'anterior', sideCol: 'left', labelRo: 'Ulnă (Cubitus)', latinTerm: 'Ulna', division: 'apendicular', kind: 'bone', anchorX: 162, anchorY: 258, labelY: 244, noteRo: 'Osul medial al antebrațului în poziție anatomică; formează balamaua trohleară a cotului.', bones3D: ['Ulna.002'] },
  { id: 'ant-radius', view: 'anterior', sideCol: 'left', labelRo: 'Radius', latinTerm: 'Radius', division: 'apendicular', kind: 'bone', anchorX: 147, anchorY: 274, labelY: 276, noteRo: 'Osul lateral al antebrațului; pivotează peste ulnă în pronație/supinație (inserție biceps).', bones3D: ['Radius.002'] },
  { id: 'ant-carpiene', view: 'anterior', sideCol: 'left', labelRo: 'Oase carpiene (8)', latinTerm: 'Ossa carpi', division: 'apendicular', kind: 'bone', anchorX: 142, anchorY: 318, labelY: 312, noteRo: '8 oase scurte dispuse pe două rânduri la încheietura mâinii.', bones3D: ['Scaphoid bone', 'Capitate bone'] },
  { id: 'ant-metacarpiene', view: 'anterior', sideCol: 'left', labelRo: 'Oase metacarpiene (5)', latinTerm: 'Ossa metacarpi', division: 'apendicular', kind: 'bone', anchorX: 138, anchorY: 334, labelY: 344, noteRo: 'Scheletul palmei (I–V); prizele de haltere se aliniază diagonal peste baza lor.', bones3D: ['First metacarpal bone', 'Third metacarpal bone'] },
  { id: 'ant-femur', view: 'anterior', sideCol: 'left', labelRo: 'Femur', latinTerm: 'Femur', division: 'apendicular', kind: 'bone', anchorX: 204, anchorY: 382, labelY: 384, noteRo: 'Cel mai lung și rezistent os tubular al corpului; unghiul col-diafiză ~125°.', bones3D: ['Femur.002'] },
  { id: 'ant-tibie', view: 'anterior', sideCol: 'left', labelRo: 'Tibie', latinTerm: 'Tibia', division: 'apendicular', kind: 'bone', anchorX: 209, anchorY: 492, labelY: 472, noteRo: 'Osul portant medial al gambei; tuberozitatea tibială primește tendonul rotulian.', bones3D: ['Tibia.002'] },
  { id: 'ant-peroneu', view: 'anterior', sideCol: 'left', labelRo: 'Peroneu (Fibulă)', latinTerm: 'Fibula', division: 'apendicular', kind: 'bone', anchorX: 196, anchorY: 510, labelY: 506, noteRo: 'Os lateral subțire pentru inserții musculare (biceps femural, fibulari) și stabilizarea maleolei externe.', bones3D: ['Fibula.002'] },
  { id: 'ant-tarsiene', view: 'anterior', sideCol: 'left', labelRo: 'Oase tarsiene (7)', latinTerm: 'Ossa tarsi', division: 'apendicular', kind: 'bone', anchorX: 205, anchorY: 572, labelY: 548, noteRo: '7 oase (talus, calcaneu, navicular, cuboid, 3 cuneiforme) care susțin bolta plantară.', bones3D: ['Talus', 'Navicular bone'] },
  { id: 'ant-metatarsiene', view: 'anterior', sideCol: 'left', labelRo: 'Oase metatarsiene (5)', latinTerm: 'Ossa metatarsi', division: 'apendicular', kind: 'bone', anchorX: 201, anchorY: 586, labelY: 582, noteRo: 'Capetele metatarsienelor I și V + calcaneul formează trepiedul plantar de sprijin la Squat.', bones3D: ['First metatarsal bone.002', 'Fifth metatarsal bone.002'] },

  // === ASPECT ANTERIOR — RIGHT COLUMN (14) ===
  { id: 'ant-temporal', view: 'anterior', sideCol: 'right', labelRo: 'Os temporal', latinTerm: 'Os temporale', division: 'axial', kind: 'bone', anchorX: 247, anchorY: 66, labelY: 54, noteRo: 'Adăpostește aparatul vestibular al echilibrului (STP) și procesul mastoidian (inserție SCM).', bones3D: ['Temporal bone'] },
  { id: 'ant-maxilar', view: 'anterior', sideCol: 'right', labelRo: 'Os maxilar', latinTerm: 'Maxilla', division: 'axial', kind: 'bone', anchorX: 238, anchorY: 82, labelY: 82, noteRo: 'Masivul facial superior.', bones3D: ['Maxilla'] },
  { id: 'ant-mandibula', view: 'anterior', sideCol: 'right', labelRo: 'Mandibulă', latinTerm: 'Mandibula', division: 'axial', kind: 'bone', anchorX: 235, anchorY: 98, labelY: 110, noteRo: 'Singurul os mobil al craniului (articulația temporo-mandibulară influențează STP).', bones3D: ['Mandible'] },
  { id: 'ant-coaste', view: 'anterior', sideCol: 'right', labelRo: 'Coaste adevărate (I–VII)', latinTerm: 'Costae verae', division: 'axial', kind: 'bone', anchorX: 266, anchorY: 162, labelY: 144, noteRo: 'Primele 7 perechi articulate direct cu sternul prin cartilaje costale.', bones3D: ['First rib', 'Fifth rib'] },
  { id: 'ant-stern', view: 'anterior', sideCol: 'right', labelRo: 'Stern', latinTerm: 'Sternum', division: 'axial', kind: 'bone', anchorX: 230, anchorY: 170, labelY: 174, noteRo: 'Manubriu + corp + apendice xifoid; reper pentru împins la piept și compresii RCP 30:2.', bones3D: ['Manubrium of sternum', 'Body of sternum'] },
  { id: 'ant-flotante', view: 'anterior', sideCol: 'right', labelRo: 'Coaste fluctuante (2: XI–XII)', latinTerm: 'Costae fluctuantes', division: 'axial', kind: 'bone', anchorX: 258, anchorY: 214, labelY: 204, noteRo: '2 perechi (XI și XII) libere anterior, fără atașare sternală.', bones3D: ['Eleventh rib', 'Twelfth rib'] },
  { id: 'ant-coloana', view: 'anterior', sideCol: 'right', labelRo: 'Coloană vertebrală', latinTerm: 'Columna vertebralis', division: 'axial', kind: 'bone', anchorX: 230, anchorY: 232, labelY: 234, noteRo: '33–34 vertebre; axul portant central cu indice de rezistență Delmas R = N² + 1 = 10.', bones3D: ['Vertebra L3'] },
  { id: 'ant-ilion', view: 'anterior', sideCol: 'right', labelRo: 'Ilion (Os coxal)', latinTerm: 'Os ilium', division: 'apendicular', kind: 'bone', anchorX: 266, anchorY: 262, labelY: 264, noteRo: 'Corecție OCR („ILLUM” în planșa brută): aripa iliacă oferă SIAS și creasta iliacă pentru pliul suprailiac.', bones3D: ['Hip bone.002'] },
  { id: 'ant-sacrum', view: 'anterior', sideCol: 'right', labelRo: 'Os sacrum', latinTerm: 'Os sacrum', division: 'axial', kind: 'bone', anchorX: 230, anchorY: 282, labelY: 294, noteRo: '5 vertebre sacrale sudate; închide inelul pelvin prin articulațiile sacroiliace.', bones3D: ['Sacrum'] },
  { id: 'ant-coccis', view: 'anterior', sideCol: 'right', labelRo: 'Os coccis', latinTerm: 'Os coccygis', division: 'axial', kind: 'bone', anchorX: 230, anchorY: 304, labelY: 324, noteRo: '4–5 vertebre vestigiale; inserție planșeu pelvin și gluteus maximus.', bones3D: ['Coccyx'] },
  { id: 'ant-rotula', view: 'anterior', sideCol: 'right', labelRo: 'Rotulă (Patelă)', latinTerm: 'Patella', division: 'apendicular', kind: 'bone', anchorX: 253, anchorY: 444, labelY: 432, noteRo: 'Cel mai mare os sesamoid; mărește brațul momentului cvadricepsului în extensia genunchiului.', bones3D: ['Patella'] },
  { id: 'ant-falanga1', view: 'anterior', sideCol: 'right', labelRo: 'Prima falangă (proximală)', latinTerm: 'Phalanx proximalis pedis', division: 'apendicular', kind: 'bone', anchorX: 256, anchorY: 590, labelY: 520, noteRo: 'Articulația metatarso-falangiană este punctul de sprijin (S) în pârghia de gr. II la ridicări pe vârfuri.', bones3D: ['Proximal phalanx of first finger of foot'] },
  { id: 'ant-falanga2', view: 'anterior', sideCol: 'right', labelRo: 'A doua falangă (medie)', latinTerm: 'Phalanx media pedis', division: 'apendicular', kind: 'bone', anchorX: 262, anchorY: 594, labelY: 552, noteRo: 'Falanga intermediară a degetelor II–V (halucele are doar 2 falange).', bones3D: ['Middle phalanx of second finger of foot'] },
  { id: 'ant-falanga3', view: 'anterior', sideCol: 'right', labelRo: 'A treia falangă (distală)', latinTerm: 'Phalanx distalis pedis', division: 'apendicular', kind: 'bone', anchorX: 266, anchorY: 598, labelY: 584, noteRo: 'Falanga unghială terminală.', bones3D: ['Distal phalanx of second finger of foot'] },

  // === ASPECT POSTERIOR — LEFT COLUMN (14) ===
  { id: 'post-occipital', view: 'posterior', sideCol: 'left', labelRo: 'Osul occipital', latinTerm: 'Os occipitale', division: 'axial', kind: 'bone', anchorX: 682, anchorY: 78, labelY: 52, noteRo: 'Baza posterioară a craniului; origine trapez descendent și inserție extensori cervicali (pârghie gr. I).', bones3D: ['Occipital bone'] },
  { id: 'post-atlas', view: 'posterior', sideCol: 'left', labelRo: 'Osul Atlas (C1)', latinTerm: 'Atlas (C1)', division: 'axial', kind: 'bone', anchorX: 686, anchorY: 98, labelY: 80, noteRo: 'Prima vertebră cervicală; susține condilii occipitali (flexie/extensie cap „DA”).', bones3D: ['Atlas (C1)'] },
  { id: 'post-acromion', view: 'posterior', sideCol: 'left', labelRo: 'Acromion (reper scapulă)', latinTerm: 'Acromion scapulae', division: 'apendicular', kind: 'landmark', anchorX: 622, anchorY: 134, labelY: 110, noteRo: 'Notă anatomică: proces osos lateral al scapulei (nu os separat!); plafonul spațiului subacromial.', bones3D: ['Scapula.002'] },
  { id: 'post-spina-scap', view: 'posterior', sideCol: 'left', labelRo: 'Spina scapulei', latinTerm: 'Spina scapulae', division: 'apendicular', kind: 'landmark', anchorX: 650, anchorY: 146, labelY: 140, noteRo: 'Creastă posterioară a scapulei care separă fosa supraspinoasă de cea infraspinoasă.', bones3D: ['Scapula.002'] },
  { id: 'post-spata', view: 'posterior', sideCol: 'left', labelRo: 'Spată (unghi inferior)', latinTerm: 'Angulus inferior scapulae', division: 'apendicular', kind: 'bone', anchorX: 654, anchorY: 174, labelY: 170, noteRo: 'Reperul palpabil pentru măsurarea pliului cutanat subscapular la 45°.', bones3D: ['Scapula.002'] },
  { id: 'post-epicondil', view: 'posterior', sideCol: 'left', labelRo: 'Epicondil lateral humeral', latinTerm: 'Epicondylus lateralis humeri', division: 'apendicular', kind: 'landmark', anchorX: 608, anchorY: 234, labelY: 204, noteRo: 'Originea comună a extensorilor antebrațului (locul epicondilitei laterale).', bones3D: ['Humerus.002'] },
  { id: 'post-olecran', view: 'posterior', sideCol: 'left', labelRo: 'Olecran (reper ulnă)', latinTerm: 'Olecranon ulnae', division: 'apendicular', kind: 'landmark', anchorX: 618, anchorY: 240, labelY: 236, noteRo: 'Apofiza proximală a ulnei (vârful cotului) — inserția tendonului tricepsului brahial.', bones3D: ['Ulna.002'] },
  { id: 'post-epitrohlee', view: 'posterior', sideCol: 'left', labelRo: 'Epitrohlee (epicondil medial)', latinTerm: 'Epicondylus medialis humeri', division: 'apendicular', kind: 'landmark', anchorX: 627, anchorY: 236, labelY: 268, noteRo: 'Apofiza medială a humerusului — originea comună a flexorilor carpi și pronatorului rotund.', bones3D: ['Humerus.002'] },
  { id: 'post-trohanter', view: 'posterior', sideCol: 'left', labelRo: 'Trohanterul mare', latinTerm: 'Trochanter major femoris', division: 'apendicular', kind: 'landmark', anchorX: 644, anchorY: 306, labelY: 304, noteRo: 'Corecție OCR („TROHANDER MARE”): inserție gluteus medius/minimus și reperul reglării șeii la bicicletă!', bones3D: ['Femur.002'] },
  { id: 'post-col-femur', view: 'posterior', sideCol: 'left', labelRo: 'Colul (gâtul) femurului', latinTerm: 'Collum femoris', division: 'apendicular', kind: 'landmark', anchorX: 656, anchorY: 298, labelY: 338, noteRo: 'Transmite greutatea trunchiului de la acetabul la diafiza femurală; zonă vulnerabilă în osteoporoză.', bones3D: ['Femur.002'] },
  { id: 'post-ischion', view: 'posterior', sideCol: 'left', labelRo: 'Ischion (tuberozitate)', latinTerm: 'Tuber ischiadicum', division: 'apendicular', kind: 'landmark', anchorX: 668, anchorY: 312, labelY: 372, noteRo: 'Originea comună a tuturor celor 3 mușchi ischiogambieri biarticulari.', bones3D: ['Hip bone.002'] },
  { id: 'post-diafiza-fem', view: 'posterior', sideCol: 'left', labelRo: 'Extremitate distală femur', latinTerm: 'Extremitas distalis femoris', division: 'apendicular', kind: 'landmark', anchorX: 660, anchorY: 424, labelY: 424, noteRo: 'Originea celor două capete ale gastrocnemianului deasupra condililor.', bones3D: ['Femur.002'] },
  { id: 'post-astragal', view: 'posterior', sideCol: 'left', labelRo: 'Astragal (Talus)', latinTerm: 'Talus', division: 'apendicular', kind: 'bone', anchorX: 668, anchorY: 568, labelY: 540, noteRo: 'Formează scoaba talocrurală cu tibia și fibula (dorsiflexie / flexie plantară).', bones3D: ['Talus'] },
  { id: 'post-calcaneu', view: 'posterior', sideCol: 'left', labelRo: 'Calcaneu', latinTerm: 'Calcaneus', division: 'apendicular', kind: 'bone', anchorX: 668, anchorY: 586, labelY: 576, noteRo: 'Osul călcâiului; primește tendonul calcanean (Ahile) al tricepsului sural.', bones3D: ['Calcaneus'] },

  // === ASPECT POSTERIOR — RIGHT COLUMN (13) ===
  { id: 'post-parietal', view: 'posterior', sideCol: 'right', labelRo: 'Osul parietal', latinTerm: 'Os parietale', division: 'axial', kind: 'bone', anchorX: 702, anchorY: 54, labelY: 52, noteRo: 'Os pereche al bolții craniene.', bones3D: ['Parietal bone'] },
  { id: 'post-epistrofeu', view: 'posterior', sideCol: 'right', labelRo: 'Epistrofeu (Axis / C2)', latinTerm: 'Axis (C2)', division: 'axial', kind: 'bone', anchorX: 690, anchorY: 106, labelY: 82, noteRo: 'A doua vertebră cervicală (dintele axisului permite rotația capului „NU”).', bones3D: ['Axis (C2)'] },
  { id: 'post-cervicale', view: 'posterior', sideCol: 'right', labelRo: 'Vertebre cervicale (7: C1–C7)', latinTerm: 'Vertebrae cervicales', division: 'axial', kind: 'bone', anchorX: 690, anchorY: 118, labelY: 114, noteRo: '7 vertebre; curbură fiziologică în lordoză cervicală.', bones3D: ['Vertebra C4', 'Vertebra C7'] },
  { id: 'post-cap-humerus', view: 'posterior', sideCol: 'right', labelRo: 'Capul humerusului', latinTerm: 'Caput humeri', division: 'apendicular', kind: 'landmark', anchorX: 748, anchorY: 144, labelY: 148, noteRo: 'Sferă articulată în glena scapulară (enartroză centrată dinamic de coafa rotatorilor).', bones3D: ['Humerus.003'] },
  { id: 'post-toracice', view: 'posterior', sideCol: 'right', labelRo: 'Vertebre toracice (12: T1–T12)', latinTerm: 'Vertebrae thoracicae', division: 'axial', kind: 'bone', anchorX: 690, anchorY: 180, labelY: 182, noteRo: '12 vertebre articulate cu coastele; curbură fiziologică în cifoză toracică.', bones3D: ['Vertebra T6', 'Vertebra T12'] },
  { id: 'post-coasta-falsa', view: 'posterior', sideCol: 'right', labelRo: 'Coaste false (3: VIII–X)', latinTerm: 'Costae spuriae', division: 'axial', kind: 'bone', anchorX: 724, anchorY: 206, labelY: 216, noteRo: 'Corecție OCR („COASTA FALEA”): perechile VIII–X se unesc cartilaginos cu coasta VII.', bones3D: ['Eighth rib', 'Tenth rib'] },
  { id: 'post-lombare', view: 'posterior', sideCol: 'right', labelRo: 'Vertebre lombare (5: L1–L5)', latinTerm: 'Vertebrae lumbales', division: 'axial', kind: 'bone', anchorX: 690, anchorY: 242, labelY: 250, noteRo: '5 vertebre masive în lordoză lombară; suportă presiunea intradiscală maximă la Squat/Deadlift.', bones3D: ['Vertebra L1', 'Vertebra L5'] },
  { id: 'post-sacru', view: 'posterior', sideCol: 'right', labelRo: 'Osul sacru (vedere post.)', latinTerm: 'Os sacrum', division: 'axial', kind: 'bone', anchorX: 690, anchorY: 284, labelY: 286, noteRo: 'Creasta sacrală mediană oferă origine fasciei toracolombare și erectorilor spinali.', bones3D: ['Sacrum'] },
  { id: 'post-falanga-m1', view: 'posterior', sideCol: 'right', labelRo: 'Falangă proximală (mână)', latinTerm: 'Phalanx proximalis manus', division: 'apendicular', kind: 'bone', anchorX: 778, anchorY: 344, labelY: 334, noteRo: 'Baza degetelor mâinii; esențială în priza hook-grip și forța de strângere.', bones3D: ['Proximal phalanx of third finger of hand'] },
  { id: 'post-falanga-m2', view: 'posterior', sideCol: 'right', labelRo: 'Falangă medie (mână)', latinTerm: 'Phalanx media manus', division: 'apendicular', kind: 'bone', anchorX: 782, anchorY: 356, labelY: 366, noteRo: 'Segmentul mijlociu al degetelor II–V ale mâinii.', bones3D: ['Middle phalanx of third finger of hand'] },
  { id: 'post-falanga-m3', view: 'posterior', sideCol: 'right', labelRo: 'Falangă distală (mână)', latinTerm: 'Phalanx distalis manus', division: 'apendicular', kind: 'bone', anchorX: 785, anchorY: 366, labelY: 398, noteRo: 'Segmentul terminal al degetelor mâinii.', bones3D: ['Distal phalanx of third finger of hand'] },
  { id: 'post-condil-lat', view: 'posterior', sideCol: 'right', labelRo: 'Condil lateral al femurului', latinTerm: 'Condylus lateralis femoris', division: 'apendicular', kind: 'landmark', anchorX: 718, anchorY: 440, labelY: 454, noteRo: 'Articulează cu platoul tibial lateral și meniscul extern; previne luxarea laterală a rotulei.', bones3D: ['Femur.003'] },
  { id: 'post-condil-med', view: 'posterior', sideCol: 'right', labelRo: 'Condil medial al femurului', latinTerm: 'Condylus medialis femoris', division: 'apendicular', kind: 'landmark', anchorX: 702, anchorY: 444, labelY: 490, noteRo: 'Coborât mai distal datorită oblicității femurale (valgus fiziologic 10–15°).', bones3D: ['Femur.003'] },
];

function SkeletonFigureSVG({ cx, isPosterior }: { cx: number; isPosterior: boolean }) {
  return (
    <g aria-hidden="true">
      {/* Skull */}
      <ellipse cx={cx} cy={66} rx={24} ry={29} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />
      {!isPosterior ? (
        <>
          {/* Orbits, nasal aperture & mandible */}
          <circle cx={cx - 9} cy={66} r={5} fill="var(--sl-surface-alt)" stroke="var(--sl-bone-stroke)" strokeWidth={1.1} />
          <circle cx={cx + 9} cy={66} r={5} fill="var(--sl-surface-alt)" stroke="var(--sl-bone-stroke)" strokeWidth={1.1} />
          <polygon points={`${cx},72 ${cx - 3},80 ${cx + 3},80`} fill="var(--sl-surface-alt)" stroke="var(--sl-bone-stroke)" strokeWidth={1} />
          <path d={`M ${cx - 16} 84 Q ${cx} 105 ${cx + 16} 84`} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
        </>
      ) : (
        <path d={`M ${cx - 18} 76 Q ${cx} 84 ${cx + 18} 76`} fill="none" stroke="var(--sl-bone-stroke)" strokeWidth={1.2} />
      )}

      {/* Vertebral Column C1 -> L5 */}
      <rect x={cx - 6} y={96} width={12} height={172} rx={4} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
      {[106, 118, 132, 148, 164, 180, 196, 212, 228, 244, 258].map((vy) => (
        <line key={vy} x1={cx - 6} y1={vy} x2={cx + 6} y2={vy} stroke="var(--sl-bone-stroke)" strokeWidth={1} />
      ))}

      {/* Ribcage */}
      <ellipse cx={cx} cy={176} rx={40} ry={46} fill="var(--sl-bone-fill)" fillOpacity={0.65} stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
      {[144, 156, 168, 180, 192, 204, 214].map((ry, i) => (
        <path
          key={ry}
          d={`M ${cx - 36 + i * 1.5} ${ry} Q ${cx} ${ry + (isPosterior ? -5 : 7)} ${cx + 36 - i * 1.5} ${ry}`}
          fill="none"
          stroke="var(--sl-bone-stroke)"
          strokeWidth={1.2}
        />
      ))}

      {/* Sternum (anterior) or Scapulae + Spine of Scapula (posterior) */}
      {!isPosterior ? (
        <rect x={cx - 5} y={134} width={10} height={62} rx={3} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
      ) : (
        <>
          <polygon points={`${cx - 18},134 ${cx - 54},132 ${cx - 38},182`} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
          <polygon points={`${cx + 18},134 ${cx + 54},132 ${cx + 38},182`} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
          <line x1={cx - 19} y1={145} x2={cx - 58} y2={135} stroke="var(--sl-bone-stroke)" strokeWidth={2} />
          <line x1={cx + 19} y1={145} x2={cx + 58} y2={135} stroke="var(--sl-bone-stroke)" strokeWidth={2} />
        </>
      )}

      {/* Clavicles */}
      <path d={`M ${cx - 6} 133 Q ${cx - 34} 124 ${cx - 62} 135`} fill="none" stroke="var(--sl-bone-stroke)" strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M ${cx + 6} 133 Q ${cx + 34} 124 ${cx + 62} 135`} fill="none" stroke="var(--sl-bone-stroke)" strokeWidth={3.5} strokeLinecap="round" />

      {/* Pelvis, Sacrum & Coccyx */}
      <path
        d={`M ${cx - 12} 266 C ${cx - 52} 248, ${cx - 52} 302, ${cx - 20} 314 L ${cx} 306 L ${cx + 20} 314 C ${cx + 52} 302, ${cx + 52} 248, ${cx + 12} 266 Z`}
        fill="var(--sl-bone-fill)"
        stroke="var(--sl-bone-stroke)"
        strokeWidth={1.6}
      />
      <polygon points={`${cx - 11},268 ${cx + 11},268 ${cx + 5},298 ${cx},308 ${cx - 5},298`} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />

      {/* Upper Limbs (Humerus, Radius, Ulna, Hand) */}
      {[-1, 1].map((dir) => {
        const sx = cx + dir * 62;
        const ex = cx + dir * 72;
        const wx = cx + dir * 86;
        return (
          <g key={dir}>
            <circle cx={sx} cy={142} r={8} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
            <line x1={sx} y1={148} x2={ex} y2={236} stroke="var(--sl-bone-fill)" strokeWidth={9} strokeLinecap="round" />
            <line x1={sx} y1={148} x2={ex} y2={236} stroke="var(--sl-bone-stroke)" strokeWidth={1.6} />
            <ellipse cx={ex} cy={238} rx={9} ry={5} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
            {/* Ulna (medial) & Radius (lateral) */}
            <line x1={ex - dir * 3} y1={242} x2={wx - dir * 4} y2={314} stroke="var(--sl-bone-stroke)" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={ex + dir * 4} y1={242} x2={wx + dir * 4} y2={314} stroke="var(--sl-bone-stroke)" strokeWidth={3.2} strokeLinecap="round" />
            {/* Carpals, Metacarpals, Phalanges */}
            <rect x={wx - 8} y={314} width={16} height={10} rx={3} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.2} />
            {[-5, -2, 1, 4, 7].map((off) => (
              <line key={off} x1={wx + off} y1={324} x2={wx + off * 1.25} y2={366} stroke="var(--sl-bone-stroke)" strokeWidth={1.7} strokeLinecap="round" />
            ))}
          </g>
        );
      })}

      {/* Lower Limbs (Femur, Patella, Tibia, Fibula, Tarsus/Foot) */}
      {[-1, 1].map((dir) => {
        const hx = cx + dir * 34;
        const kx = cx + dir * 24;
        const ax = cx + dir * 23;
        return (
          <g key={dir}>
            {/* Femoral head, neck, greater trochanter & shaft */}
            <circle cx={cx + dir * 28} cy={298} r={7} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
            <circle cx={cx + dir * 44} cy={306} r={6} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
            <line x1={hx + dir * 6} y1={306} x2={kx} y2={440} stroke="var(--sl-bone-fill)" strokeWidth={11} strokeLinecap="round" />
            <line x1={hx + dir * 6} y1={306} x2={kx} y2={440} stroke="var(--sl-bone-stroke)" strokeWidth={1.7} />
            {/* Femoral condyles / Patella */}
            <ellipse cx={kx} cy={444} rx={12} ry={8} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
            {!isPosterior && <circle cx={kx} cy={444} r={5.5} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />}
            {/* Tibia (medial) & Fibula (lateral) */}
            <line x1={kx - dir * 3} y1={452} x2={ax - dir * 3} y2={566} stroke="var(--sl-bone-stroke)" strokeWidth={5.2} strokeLinecap="round" />
            <line x1={kx + dir * 7} y1={456} x2={ax + dir * 6} y2={568} stroke="var(--sl-bone-stroke)" strokeWidth={2.4} strokeLinecap="round" />
            {/* Talus, Calcaneus & Metatarsals/Phalanges */}
            <ellipse cx={ax} cy={574} rx={9} ry={7} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.4} />
            {isPosterior ? (
              <rect x={ax - 7} y={576} width={14} height={16} rx={4} fill="var(--sl-bone-fill)" stroke="var(--sl-bone-stroke)" strokeWidth={1.5} />
            ) : (
              <path
                d={`M ${ax - 7} 576 L ${ax + 7} 576 L ${ax + dir * 18} 598 L ${ax - dir * 6} 598 Z`}
                fill="var(--sl-bone-fill)"
                stroke="var(--sl-bone-stroke)"
                strokeWidth={1.4}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export function SkeletalSystemDiagram({
  theme = 'auto',
  className = '',
  onSelectMeshes3D,
}: BaseDiagramProps) {
  const [viewMode, setViewMode] = useState<SkeletalViewMode>('both');
  const [divisionFilter, setDivisionFilter] = useState<'all' | SkeletalDivision | 'landmarks'>('all');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>('post-trohanter');

  const filteredCallouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SKELETAL_CALLOUTS.filter((c) => {
      if (viewMode !== 'both' && c.view !== viewMode) return false;
      if (divisionFilter === 'axial' && c.division !== 'axial') return false;
      if (divisionFilter === 'apendicular' && c.division !== 'apendicular') return false;
      if (divisionFilter === 'landmarks' && c.kind !== 'landmark') return false;
      if (q && !c.labelRo.toLowerCase().includes(q) && !c.latinTerm.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [viewMode, divisionFilter, searchQuery]);

  const selectedCallout = useMemo(
    () => SKELETAL_CALLOUTS.find((c) => c.id === selectedId) ?? SKELETAL_CALLOUTS[0],
    [selectedId]
  );

  const handleSelect = (item: SkeletalCallout) => {
    setSelectedId(item.id);
    if (onSelectMeshes3D) {
      onSelectMeshes3D(item.bones3D, item.labelRo);
    }
  };

  const viewBox =
    viewMode === 'anterior'
      ? '0 0 460 625'
      : viewMode === 'posterior'
      ? '460 0 460 625'
      : '0 0 920 625';

  return (
    <div className={`sl-diagram-root ${className}`.trim()} data-sl-theme={theme}>
      <style>{DIAGRAM_THEME_CSS}</style>

      <div className="sl-diagram-header">
        <div>
          <h3 className="sl-diagram-title">Figura 1.1 — Sistemul Osos Uman (55 Repere Osteologice)</h3>
          <p className="sl-diagram-subtitle">
            Reconstrucție vectorială interactivă (Schelet Axial vs. Apendicular &amp; Apofize Palpabile • Terminologia Anatomica)
          </p>
        </div>

        <div className="sl-toolbar">
          <button type="button" className="sl-btn" data-active={viewMode === 'both'} onClick={() => setViewMode('both')}>
            Ambele Vederi
          </button>
          <button type="button" className="sl-btn" data-active={viewMode === 'anterior'} onClick={() => setViewMode('anterior')}>
            Anterior (28)
          </button>
          <button type="button" className="sl-btn" data-active={viewMode === 'posterior'} onClick={() => setViewMode('posterior')}>
            Posterior (27)
          </button>
          <button type="button" className="sl-btn" data-active={!showLabels} onClick={() => setShowLabels((s) => !s)}>
            {showLabels ? 'Ascunde Etichete (Test)' : 'Afișează Etichete'}
          </button>
        </div>
      </div>

      <div className="sl-toolbar" style={{ marginBottom: 12 }}>
        <button type="button" className="sl-btn" data-active={divisionFilter === 'all'} onClick={() => setDivisionFilter('all')}>
          Toate (55)
        </button>
        <button type="button" className="sl-btn" data-active={divisionFilter === 'axial'} onClick={() => setDivisionFilter('axial')}>
          Schelet Axial
        </button>
        <button type="button" className="sl-btn" data-active={divisionFilter === 'apendicular'} onClick={() => setDivisionFilter('apendicular')}>
          Schelet Apendicular
        </button>
        <button type="button" className="sl-btn" data-active={divisionFilter === 'landmarks'} onClick={() => setDivisionFilter('landmarks')}>
          Apofize / Repere Articulare
        </button>
        <input
          type="search"
          className="sl-input"
          placeholder="Caută os sau reper (ex. trohanter, L5)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Caută structură osoasă"
        />
      </div>

      <svg viewBox={viewBox} className="sl-svg-stage" role="img" aria-label="Diagrama interactivă a sistemului osos anterior și posterior">
        {/* View Headers */}
        {(viewMode === 'both' || viewMode === 'anterior') && (
          <g>
            <text x={230} y={22} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
              ASPECT ANTERIOR
            </text>
            <SkeletonFigureSVG cx={230} isPosterior={false} />
          </g>
        )}

        {viewMode === 'both' && (
          <line x1={460} y1={16} x2={460} y2={608} stroke="var(--sl-border)" strokeDasharray="4 4" strokeWidth={1.2} />
        )}

        {(viewMode === 'both' || viewMode === 'posterior') && (
          <g>
            <text x={690} y={22} textAnchor="middle" fill="var(--sl-text)" fontSize={13} fontWeight={700}>
              ASPECT POSTERIOR
            </text>
            <SkeletonFigureSVG cx={690} isPosterior={true} />
          </g>
        )}

        {/* Interactive Leader Lines & Labels */}
        {filteredCallouts.map((item) => {
          const isSelected = item.id === selectedCallout.id;
          const baseX = item.view === 'anterior' ? 0 : 460;
          const labelX = item.sideCol === 'left' ? baseX + 12 : baseX + 448;
          const elbowX = item.sideCol === 'left' ? baseX + 132 : baseX + 328;
          const textAnchor = item.sideCol === 'left' ? 'start' : 'end';
          const accent =
            item.kind === 'landmark'
              ? 'var(--sl-amber)'
              : item.division === 'axial'
              ? 'var(--sl-cyan)'
              : 'var(--sl-emerald)';

          return (
            <g
              key={item.id}
              onClick={() => handleSelect(item)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(item)}
              tabIndex={0}
              role="button"
              aria-label={`${item.labelRo} (${item.latinTerm})`}
              style={{ cursor: 'pointer' }}
            >
              <polyline
                points={`${labelX === baseX + 12 ? elbowX - 6 : elbowX + 6},${item.labelY - 3} ${elbowX},${item.labelY - 3} ${item.anchorX},${item.anchorY}`}
                fill="none"
                stroke={isSelected ? accent : 'var(--sl-border-strong)'}
                strokeWidth={isSelected ? 1.9 : 1}
                strokeOpacity={isSelected ? 1 : 0.72}
              />
              <circle
                cx={item.anchorX}
                cy={item.anchorY}
                r={isSelected ? 4.8 : 3.1}
                fill={accent}
                stroke="var(--sl-surface)"
                strokeWidth={1.2}
              />
              <text
                x={labelX}
                y={item.labelY}
                textAnchor={textAnchor}
                fontSize={10.2}
                fontWeight={isSelected ? 700 : 500}
                fill={isSelected ? accent : 'var(--sl-text)'}
              >
                {showLabels || isSelected ? item.labelRo : '• • • (clic pt. verificare)'}
              </text>
            </g>
          );
        })}
      </svg>

      {selectedCallout && (
        <div className="sl-inspector" aria-live="polite">
          <div style={{ marginBottom: 4 }}>
            <span
              className="sl-badge"
              style={{
                background: selectedCallout.division === 'axial' ? 'var(--sl-cyan-soft)' : 'var(--sl-emerald-soft)',
                color: selectedCallout.division === 'axial' ? 'var(--sl-cyan)' : 'var(--sl-emerald)',
              }}
            >
              Schelet {selectedCallout.division}
            </span>
            <span
              className="sl-badge"
              style={{
                background: selectedCallout.kind === 'landmark' ? 'var(--sl-amber-soft)' : 'var(--sl-violet-soft)',
                color: selectedCallout.kind === 'landmark' ? 'var(--sl-amber)' : 'var(--sl-violet)',
              }}
            >
              {selectedCallout.kind === 'landmark' ? 'Apofiză / Reper Osos' : 'Os Individual'}
            </span>
            <strong>{selectedCallout.labelRo}</strong>{' '}
            <span style={{ color: 'var(--sl-muted)' }}>({selectedCallout.latinTerm})</span>
          </div>
          <div>{selectedCallout.noteRo}</div>
          <div style={{ marginTop: 6, fontSize: '0.76rem', color: 'var(--sl-muted)' }}>
            Chei 3D asociate (<code>bones3D</code>): <code>{selectedCallout.bones3D.join(', ')}</code>
          </div>
        </div>
      )}
    </div>
  );
}

export default SkeletalSystemDiagram;
