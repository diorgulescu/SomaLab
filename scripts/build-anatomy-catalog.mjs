#!/usr/bin/env node
/**
 * Builds the structured 3D anatomy catalog `src/data/anatomy-catalog.json`
 * from `public/models/anatomy.glb` using `scripts/extract-glb-nodes.mjs`.
 *
 * Groups all 826 3D mesh objects into:
 *   - `muscles` (true skeletal muscles)
 *   - `bones`   (true osteological bones)
 *   - `other`   (cartilages, teeth, aponeuroses/tendons/fibrous structures, synovial bursae, tendon sheaths)
 *
 * Preserves the exact `.glb` mesh node name (`meshName`) as primary key.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractNodesAndMeshes } from './extract-glb-nodes.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * Three.js PropertyBinding.sanitizeNodeName equivalent, useful when matching
 * runtime `THREE.Mesh.name` if Three.js sanitizes periods/spaces.
 */
function sanitizeThreeNodeName(name) {
  return name.replace(/\s/g, '_').replace(/[\[\].:/]/g, '');
}

function fixWikiUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const openCount = (trimmed.match(/\(/g) || []).length;
  const closeCount = (trimmed.match(/\)/g) || []).length;
  if (openCount > closeCount) {
    return trimmed + ')'.repeat(openCount - closeCount);
  }
  return trimmed;
}

/**
 * Complete dictionary of all 434 unique anatomical base structures in `anatomy.glb`.
 * Format: [group, subCategory, region, subRegion, baseNameRo, nameLatin, nameEnOverride?]
 */
const ANATOMY_DICTIONARY = {
  // ======================== BONES: HEAD & NECK ========================
  'Parietal bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul parietal', 'Os parietale'],
  'Frontal bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul frontal', 'Os frontale'],
  'Occipital bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul occipital', 'Os occipitale'],
  'Sphenoid bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul sfenoid', 'Os sphenoidale'],
  'Temporal bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul temporal', 'Os temporale'],
  'Ethmoid bone': ['bones', 'bone', 'cap și gât', 'craniu (neurocraniu)', 'Osul etmoid', 'Os ethmoidale'],
  'Inferior nasal concha bone': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Cornetul nazal inferior', 'Concha nasalis inferior'],
  'Lacrimal bone': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Osul lacrimal', 'Os lacrimale'],
  'Nasal bone': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Osul nazal', 'Os nasale'],
  'Maxilla': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Maxila (osul maxilar)', 'Maxilla'],
  'Palatine bone': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Osul palatin', 'Os palatinum'],
  'Zygomatic bone': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Osul zigomatic', 'Os zygomaticum'],
  'Vomer': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Vomerul', 'Vomer'],
  'Mandible': ['bones', 'bone', 'cap și gât', 'craniu (viscerocraniu)', 'Mandibula', 'Mandibula'],
  'Hyoid bone': ['bones', 'bone', 'cap și gât', 'gât (regiunea hioidiană)', 'Osul hioid', 'Os hyoideum'],
  'Malleus': ['bones', 'bone', 'cap și gât', 'urechea medie (oscioare auditive)', 'Ciocanul (maleus)', 'Malleus'],
  'Incus': ['bones', 'bone', 'cap și gât', 'urechea medie (oscioare auditive)', 'Nicovala (incus)', 'Incus'],
  'Stapes': ['bones', 'bone', 'cap și gât', 'urechea medie (oscioare auditive)', 'Scărița (stapes)', 'Stapes'],

  // ======================== OTHER: TEETH ========================
  'Upper medial incisor': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Incisivul central superior', 'Dens incisivus medialis superior'],
  'Upper lateral incisor': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Incisivul lateral superior', 'Dens incisivus lateralis superior'],
  'Upper canine': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Caninul superior', 'Dens caninus superior'],
  'Upper first premolar': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Primul premolar superior', 'Dens premolaris primus superior'],
  'Upper second premolar': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Al doilea premolar superior', 'Dens premolaris secundus superior'],
  'Upper first molar tooth': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Primul molar superior', 'Dens molaris primus superior'],
  'Upper second molar tooth': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Al doilea molar superior', 'Dens molaris secundus superior'],
  'Lower medial incisor': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Incisivul central inferior', 'Dens incisivus medialis inferior'],
  'Lower lateral incisor': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Incisivul lateral inferior', 'Dens incisivus lateralis inferior'],
  'Lower canine': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Caninul inferior', 'Dens caninus inferior'],
  'Lower first premolar': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Primul premolar inferior', 'Dens premolaris primus inferior'],
  'Lower second premolar': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Al doilea premolar inferior', 'Dens premolaris secundus inferior'],
  'Lower first molar tooth': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Primul molar inferior', 'Dens molaris primus inferior'],
  'Lower second molar tooth': ['other', 'tooth', 'cap și gât', 'cavitatea bucală (dentiție)', 'Al doilea molar inferior', 'Dens molaris secundus inferior'],

  // ======================== OTHER: NASAL & LARYNGEAL CARTILAGES ========================
  'Major alar cartilage': ['other', 'cartilage', 'cap și gât', 'cartilaje nazale', 'Cartilajul alar mare', 'Cartilago alaris major'],
  'Lateral process of nasal septal cartilage': ['other', 'cartilage', 'cap și gât', 'cartilaje nazale', 'Procesul lateral al cartilajului septului nazal', 'Processus lateralis cartilaginis septi nasi'],
  'Nasal septal cartilage': ['other', 'cartilage', 'cap și gât', 'cartilaje nazale', 'Cartilajul septului nazal', 'Cartilago septi nasi'],
  'Thyroid cartilage': ['other', 'cartilage', 'cap și gât', 'laringe (cartilaje laringiene)', 'Cartilajul tiroid', 'Cartilago thyroidea'],
  'Cricoid cartilage': ['other', 'cartilage', 'cap și gât', 'laringe (cartilaje laringiene)', 'Cartilajul cricoid', 'Cartilago cricoidea'],
  'Arytenoid cartilage': ['other', 'cartilage', 'cap și gât', 'laringe (cartilaje laringiene)', 'Cartilajul aritenoid', 'Cartilago arytenoidea'],
  'Corniculate cartilage': ['other', 'cartilage', 'cap și gât', 'laringe (cartilaje laringiene)', 'Cartilajul corniculat (Santorini)', 'Cartilago corniculata'],

  // ======================== BONES: VERTEBRAL COLUMN ========================
  'Atlas (C1)': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C1 (Atlas)', 'Atlas (Vertebra cervicalis I)'],
  'Axis (C2)': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C2 (Axis / Epistrofeu)', 'Axis (Vertebra cervicalis II)'],
  'Vertebra C3': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C3', 'Vertebra cervicalis III'],
  'Vertebra C4': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C4', 'Vertebra cervicalis IV'],
  'Vertebra C5': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C5', 'Vertebra cervicalis V'],
  'Vertebra C6': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C6', 'Vertebra cervicalis VI'],
  'Vertebra C7': ['bones', 'bone', 'cap și gât', 'coloană vertebrală cervicală', 'Vertebra cervicală C7 (vertebra proeminentă)', 'Vertebra cervicalis VII (Vertebra prominens)'],

  'Vertebra T1': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T1', 'Vertebra thoracica I'],
  'Vertebra T2': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T2', 'Vertebra thoracica II'],
  'Vertebra T3': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T3', 'Vertebra thoracica III'],
  'Vertebra T4': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T4', 'Vertebra thoracica IV'],
  'Vertebra T5': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T5', 'Vertebra thoracica V'],
  'Vertebra T6': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T6', 'Vertebra thoracica VI'],
  'Vertebra T7': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T7', 'Vertebra thoracica VII'],
  'Vertebra T8': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T8', 'Vertebra thoracica VIII'],
  'Vertebra T9': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T9', 'Vertebra thoracica IX'],
  'Vertebra T10': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T10', 'Vertebra thoracica X'],
  'Vertebra T11': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T11', 'Vertebra thoracica XI'],
  'Vertebra T12': ['bones', 'bone', 'trunchi', 'coloană vertebrală toracală', 'Vertebra toracală T12', 'Vertebra thoracica XII'],

  'Vertebra L1': ['bones', 'bone', 'trunchi', 'coloană vertebrală lombară', 'Vertebra lombară L1', 'Vertebra lumbalis I'],
  'Vertebra L2': ['bones', 'bone', 'trunchi', 'coloană vertebrală lombară', 'Vertebra lombară L2', 'Vertebra lumbalis II'],
  'Vertebra L3': ['bones', 'bone', 'trunchi', 'coloană vertebrală lombară', 'Vertebra lombară L3', 'Vertebra lumbalis III'],
  'Vertebra L4': ['bones', 'bone', 'trunchi', 'coloană vertebrală lombară', 'Vertebra lombară L4', 'Vertebra lumbalis IV'],
  'Vertebra L5': ['bones', 'bone', 'trunchi', 'coloană vertebrală lombară', 'Vertebra lombară L5', 'Vertebra lumbalis V'],
  'Sacrum': ['bones', 'bone', 'trunchi', 'coloană vertebrală sacro-coccigiană', 'Osul sacru', 'Os sacrum'],
  'Coccyx': ['bones', 'bone', 'trunchi', 'coloană vertebrală sacro-coccigiană', 'Coccisul', 'Os coccygis'],

  // ======================== BONES & CARTILAGES: THORACIC CAGE ========================
  'First rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta I (adevărată)', 'Costa prima (I)'],
  'Second rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a II-a (adevărată)', 'Costa secunda (II)'],
  'Third rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a III-a (adevărată)', 'Costa tertia (III)'],
  'Fourth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a IV-a (adevărată)', 'Costa quarta (IV)'],
  'Fifth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a V-a (adevărată)', 'Costa quinta (V)'],
  'Sixth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a VI-a (adevărată)', 'Costa sexta (VI)'],
  'Seventh rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a VII-a (adevărată)', 'Costa septima (VII)'],
  'Eighth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a VIII-a (falsă)', 'Costa octava (VIII)'],
  'Ninth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a IX-a (falsă)', 'Costa nona (IX)'],
  'Tenth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a X-a (falsă)', 'Costa decima (X)'],
  'Eleventh rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a XI-a (flotantă)', 'Costa undecima (XI)'],
  'Twelfth rib': ['bones', 'bone', 'trunchi', 'cutia toracică', 'Coasta a XII-a (flotantă)', 'Costa duodecima (XII)'],

  'Manubrium of sternum': ['bones', 'bone', 'trunchi', 'cutia toracică (stern)', 'Manubriul sternal', 'Manubrium sterni'],
  'Body of sternum': ['bones', 'bone', 'trunchi', 'cutia toracică (stern)', 'Corpul sternului', 'Corpus sterni'],
  'Xiphoid process': ['bones', 'bone', 'trunchi', 'cutia toracică (stern)', 'Procesul xifoid al sternului', 'Processus xiphoideus'],

  'Costal cartilage of first rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei I', 'Cartilago costalis I'],
  'Costal cartilage of second rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a II-a', 'Cartilago costalis II'],
  'Costal cartilage of third rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a III-a', 'Cartilago costalis III'],
  'Costal cartilage of fourth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a IV-a', 'Cartilago costalis IV'],
  'Costal cartilage of fifth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a V-a', 'Cartilago costalis V'],
  'Costal cartilage of sixth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a VI-a', 'Cartilago costalis VI'],
  'Costal cartilage of seventh rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a VII-a', 'Cartilago costalis VII'],
  'Costal cartilage of eighth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a VIII-a', 'Cartilago costalis VIII'],
  'Costal cartilage of ninth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a IX-a', 'Cartilago costalis IX'],
  'Costal cartilage of tenth rib': ['other', 'cartilage', 'trunchi', 'cutia toracică (cartilaje costale)', 'Cartilajul costal al coastei a X-a', 'Cartilago costalis X'],

  // ======================== BONES: UPPER LIMB ========================
  'Clavicle': ['bones', 'bone', 'membru superior', 'centura scapulară', 'Clavicula', 'Clavicula'],
  'Scapula': ['bones', 'bone', 'membru superior', 'centura scapulară', 'Scapula (omoplatul)', 'Scapula'],
  'Humerus': ['bones', 'bone', 'membru superior', 'braț', 'Humerusul', 'Humerus'],
  'Radius': ['bones', 'bone', 'membru superior', 'antebraț', 'Radiusul', 'Radius'],
  'Ulna': ['bones', 'bone', 'membru superior', 'antebraț', 'Ulna (cubitusul)', 'Ulna'],

  'Scaphoid bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul scafoid', 'Os scaphoideum'],
  'Lunate bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul semilunar', 'Os lunatum'],
  'Triquetrum bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul piramidal (triquetrum)', 'Os triquetrum'],
  'Pisiform bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul pisiform', 'Os pisiforme'],
  'Trapezium bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul trapez', 'Os trapezium'],
  'Trapezoid bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul trapezoid', 'Os trapezoideum'],
  'Capitate bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul capitat (osul mare)', 'Os capitatum'],
  'Hamate bone': ['bones', 'bone', 'membru superior', 'mână (carp)', 'Osul cu cârlig (hamat)', 'Os hamatum'],

  'First metacarpal bone': ['bones', 'bone', 'membru superior', 'mână (metacarp)', 'Osul metacarpian I', 'Os metacarpi I'],
  'Second metacarpal bone': ['bones', 'bone', 'membru superior', 'mână (metacarp)', 'Osul metacarpian II', 'Os metacarpi II'],
  'Third metacarpal bone': ['bones', 'bone', 'membru superior', 'mână (metacarp)', 'Osul metacarpian III', 'Os metacarpi III'],
  'Fourth metacarpal bone': ['bones', 'bone', 'membru superior', 'mână (metacarp)', 'Osul metacarpian IV', 'Os metacarpi IV'],
  'Fifth metacarpal bone': ['bones', 'bone', 'membru superior', 'mână (metacarp)', 'Osul metacarpian V', 'Os metacarpi V'],

  'Proximal phalanx of first finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga proximală a policelui (degetul I al mâinii)', 'Phalanx proximalis digiti I manus'],
  'Proximal phalanx of second finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga proximală a indexului (degetul II al mâinii)', 'Phalanx proximalis digiti II manus'],
  'Proximal phalanx of third finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga proximală a mediusului (degetul III al mâinii)', 'Phalanx proximalis digiti III manus'],
  'Proximal phalanx of fourth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga proximală a inelarului (degetul IV al mâinii)', 'Phalanx proximalis digiti IV manus'],
  'Proximal phalanx of fifth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga proximală a auricularului (degetul V al mâinii)', 'Phalanx proximalis digiti V manus'],

  'Middle phalanx of second finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga medie a indexului (degetul II al mâinii)', 'Phalanx media digiti II manus'],
  'Middle phalanx of third finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga medie a mediusului (degetul III al mâinii)', 'Phalanx media digiti III manus'],
  'Middle phalanx of fourth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga medie a inelarului (degetul IV al mâinii)', 'Phalanx media digiti IV manus'],
  'Middle phalanx of fifth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga medie a auricularului (degetul V al mâinii)', 'Phalanx media digiti V manus'],

  'Distal phalanx of first finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga distală a policelui (degetul I al mâinii)', 'Phalanx distalis digiti I manus'],
  'Distal phalanx of second finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga distală a indexului (degetul II al mâinii)', 'Phalanx distalis digiti II manus'],
  'Distal phalanx of third finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga distală a mediusului (degetul III al mâinii)', 'Phalanx distalis digiti III manus'],
  'Distal phalanx of fourth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga distală a inelarului (degetul IV al mâinii)', 'Phalanx distalis digiti IV manus'],
  'Distal phalanx of fifth finger of hand': ['bones', 'bone', 'membru superior', 'mână (falange)', 'Falanga distală a auricularului (degetul V al mâinii)', 'Phalanx distalis digiti V manus'],

  // ======================== BONES: LOWER LIMB ========================
  'Hip bone': ['bones', 'bone', 'membru inferior', 'centura pelvină', 'Osul coxal (iliac)', 'Os coxae'],
  'Femur': ['bones', 'bone', 'membru inferior', 'coapsă', 'Femurul', 'Femur'],
  'Patella': ['bones', 'bone', 'membru inferior', 'genunchi', 'Rotula (patela)', 'Patella'],
  'Tibia': ['bones', 'bone', 'membru inferior', 'gambă', 'Tibia', 'Tibia'],
  'Fibula': ['bones', 'bone', 'membru inferior', 'gambă', 'Fibula (peroneul)', 'Fibula'],

  'Talus': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Talusul (astragalul)', 'Talus'],
  'Calcaneus': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Calcaneul', 'Calcaneus'],
  'Navicular bone': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Osul navicular al piciorului', 'Os naviculare'],
  'Cuboid bone': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Osul cuboid', 'Os cuboideum'],
  'Medial cuneiform bone': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Osul cuneiform medial', 'Os cuneiforme mediale'],
  'Intermediate cuneiform bone': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Osul cuneiform intermediar', 'Os cuneiforme intermedium'],
  'Lateral cuneiform bone': ['bones', 'bone', 'membru inferior', 'picior (tars)', 'Osul cuneiform lateral', 'Os cuneiforme laterale'],

  'First metatarsal bone': ['bones', 'bone', 'membru inferior', 'picior (metatars)', 'Osul metatarsian I', 'Os metatarsi I'],
  'Second metatarsal bone': ['bones', 'bone', 'membru inferior', 'picior (metatars)', 'Osul metatarsian II', 'Os metatarsi II'],
  'Third metatarsal bone': ['bones', 'bone', 'membru inferior', 'picior (metatars)', 'Osul metatarsian III', 'Os metatarsi III'],
  'Fourth metatarsal bone': ['bones', 'bone', 'membru inferior', 'picior (metatars)', 'Osul metatarsian IV', 'Os metatarsi IV'],
  'Fifth metatarsal bone': ['bones', 'bone', 'membru inferior', 'picior (metatars)', 'Osul metatarsian V', 'Os metatarsi V'],

  'Proximal phalanx of first finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga proximală a halucelui (degetul I al piciorului)', 'Phalanx proximalis digiti I pedis'],
  'Proximal phalanx of second finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga proximală a degetului II al piciorului', 'Phalanx proximalis digiti II pedis'],
  'Proximal phalanx of third finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga proximală a degetului III al piciorului', 'Phalanx proximalis digiti III pedis'],
  'Proximal phalanx of fourth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga proximală a degetului IV al piciorului', 'Phalanx proximalis digiti IV pedis'],
  'Proximal phalanx of fifth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga proximală a degetului V al piciorului', 'Phalanx proximalis digiti V pedis'],

  'Middle phalanx of second finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga medie a degetului II al piciorului', 'Phalanx media digiti II pedis'],
  'Middle phalanx of third finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga medie a degetului III al piciorului', 'Phalanx media digiti III pedis'],
  'Middle phalanx of fourth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga medie a degetului IV al piciorului', 'Phalanx media digiti IV pedis'],
  'Middle phalanx of fifth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga medie a degetului V al piciorului', 'Phalanx media digiti V pedis'],

  'Distal phalanx of first finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga distală a halucelui (degetul I al piciorului)', 'Phalanx distalis digiti I pedis'],
  'Distal phalanx of second finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga distală a degetului II al piciorului', 'Phalanx distalis digiti II pedis'],
  'Distal phalanx of third finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga distală a degetului III al piciorului', 'Phalanx distalis digiti III pedis'],
  'Distal phalanx of fourth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga distală a degetului IV al piciorului', 'Phalanx distalis digiti IV pedis'],
  'Distal phalanx of fifth finger of foot': ['bones', 'bone', 'membru inferior', 'picior (falange)', 'Falanga distală a degetului V al piciorului', 'Phalanx distalis digiti V pedis'],

  'Sesamoid bones of foot': ['bones', 'bone', 'membru inferior', 'picior (haluce)', 'Oasele sesamoide ale piciorului', 'Ossa sesamoidea pedis'],

  // ======================== MUSCLES & FIBROUS STRUCTURES: HEAD & NECK ========================
  'Lateral rectus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul drept lateral al globului ocular', 'Musculus rectus lateralis bulbi'],
  'Medial rectus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul drept medial al globului ocular', 'Musculus rectus medialis bulbi'],
  'Superior rectus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul drept superior al globului ocular', 'Musculus rectus superior bulbi'],
  'Inferior rectus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul drept inferior al globului ocular', 'Musculus rectus inferior bulbi'],
  'Superior oblique muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul oblic superior al globului ocular', 'Musculus obliquus superior bulbi'],
  'Inferior oblique muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul oblic inferior al globului ocular', 'Musculus obliquus inferior bulbi'],
  'Levator palpebrae superioris': ['muscles', 'skeletal_muscle', 'cap și gât', 'orbită (mușchi extraoculari)', 'Mușchiul ridicător al pleoapei superioare', 'Musculus levator palpebrae superioris'],
  'Common tendinous ring': ['other', 'tendon', 'cap și gât', 'orbită (formațiuni tendinoase)', 'Inelul tendinos comun (Zinn)', 'Anulus tendineus communis'],
  'Inferior tarsus': ['other', 'fibrous_structure', 'cap și gât', 'pleoape (formațiuni fibroase)', 'Tarsul palpebral inferior', 'Tarsus inferior'],
  'Superior tarsus': ['other', 'fibrous_structure', 'cap și gât', 'pleoape (formațiuni fibroase)', 'Tarsul palpebral superior', 'Tarsus superior'],
  'Trochlea of superior oblique muscle': ['other', 'fibrous_structure', 'cap și gât', 'orbită (formațiuni fibrocartilaginoase)', 'Trohleea mușchiului oblic superior', 'Trochlea musculi obliqui superioris'],

  'Frontalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față și scalp (mușchii mimicii)', 'Mușchiul frontal (pântecele frontal al occipitofrontalului)', 'Venter frontalis musculi occipitofrontalis'],
  'Occipitalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față și scalp (mușchii mimicii)', 'Mușchiul occipital (pântecele occipital al occipitofrontalului)', 'Venter occipitalis musculi occipitofrontalis'],
  'Epicranial aponeurosis': ['other', 'aponeurosis', 'cap și gât', 'scalp (aponevroze)', 'Aponevroza epicraniană (galea aponeurotică)', 'Galea aponeurotica (Aponeurosis epicranialis)'],
  'Temporoparietalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față și scalp (mușchii mimicii)', 'Mușchiul temporoparietal', 'Musculus temporoparietalis'],
  'Nasalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul nazal', 'Musculus nasalis'],
  'Orbital part of orbicularis oculi': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul orbicular al ochiului – partea orbitală', 'Musculus orbicularis oculi (pars orbitalis)'],
  'Palpebral part of orbicularis oculi': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul orbicular al ochiului – partea palpebrală', 'Musculus orbicularis oculi (pars palpebralis)'],
  'Orbicularis oris muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul orbicular al gurii', 'Musculus orbicularis oris'],
  'Zygomaticus major muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul zigomatic mare', 'Musculus zygomaticus major'],
  'Zygomaticus minor muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul zigomatic mic', 'Musculus zygomaticus minor'],
  'Corrugator supercilii': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul sprâncenos (corrugator supercilii)', 'Musculus corrugator supercilii'],
  'Depressor anguli oris': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul coborâtor al unghiului gurii', 'Musculus depressor anguli oris'],
  'Depressor labii inferioris': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul coborâtor al buzei inferioare', 'Musculus depressor labii inferioris'],
  'Levator anguli oris': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul ridicător al unghiului gurii', 'Musculus levator anguli oris'],
  'Levator labii superioris': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul ridicător al buzei superioare', 'Musculus levator labii superioris'],
  'Levator nasolabialis': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul ridicător al buzei superioare și al aripii nasului', 'Musculus levator labii superioris alaeque nasi'],
  'Procerus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul procerus (piramidal al nasului)', 'Musculus procerus'],
  'Risorius muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul rizorius', 'Musculus risorius'],
  'Depressor septi nasi': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul coborâtor al septului nazal', 'Musculus depressor septi nasi'],
  'Mentalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul mentonier', 'Musculus mentalis'],
  'Bucinator': ['muscles', 'skeletal_muscle', 'cap și gât', 'față (mușchii mimicii)', 'Mușchiul buccinator', 'Musculus buccinator'],

  'Superficial part of masseter': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul maseter – partea superficială', 'Musculus masseter (pars superficialis)'],
  'Deep part of masseter': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul maseter – partea profundă', 'Musculus masseter (pars profunda)'],
  'Temporalis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul temporal', 'Musculus temporalis'],
  'Medial pterygoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul pterigoidian medial', 'Musculus pterygoideus medialis'],
  'Inferior head of lateral pterygoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul pterigoidian lateral – capul inferior', 'Musculus pterygoideus lateralis (caput inferius)'],
  'Superior head of lateral pterygoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'mușchi masticatori', 'Mușchiul pterigoidian lateral – capul superior', 'Musculus pterygoideus lateralis (caput superius)'],

  'Hyoglossus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'limbă (mușchi extrinseci)', 'Mușchiul hioglos', 'Musculus hyoglossus'],
  'Genioglossus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'limbă (mușchi extrinseci)', 'Mușchiul genioglos', 'Musculus genioglossus'],
  'Palatopharyngeus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'văl palatin și faringe', 'Mușchiul palatofaringian', 'Musculus palatopharyngeus'],
  'Superior pharyngeal constrictor': ['muscles', 'skeletal_muscle', 'cap și gât', 'faringe', 'Mușchiul constrictor superior al faringelui', 'Musculus constrictor pharyngis superior'],
  'Middle pharyngeal constrictor': ['muscles', 'skeletal_muscle', 'cap și gât', 'faringe', 'Mușchiul constrictor mijlociu al faringelui', 'Musculus constrictor pharyngis medius'],
  'Inferior pharyngeal constrictor': ['muscles', 'skeletal_muscle', 'cap și gât', 'faringe', 'Mușchiul constrictor inferior al faringelui', 'Musculus constrictor pharyngis inferior'],
  'Stylopharyngeus muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'faringe', 'Mușchiul stilofaringian', 'Musculus stylopharyngeus'],

  'Oblique part of cricothyroid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul cricotiroidian – partea oblică', 'Musculus cricothyroideus (pars obliqua)'],
  'Straight part of cricothyroid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul cricotiroidian – partea dreaptă', 'Musculus cricothyroideus (pars recta)'],
  'External part of thyro-arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul tiroaritenoidian – partea externă', 'Musculus thyroarytenoideus (pars externa)'],
  'Thyro-epiglottic part of thyro-arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul tiroepiglotic (partea tiroepiglotică a tiroaritenoidianului)', 'Musculus thyroarytenoideus (pars thyroepiglottica)'],
  'Ary-epiglottic part of oblique arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul ariepiglotic (partea ariepiglotică a aritenoidianului oblic)', 'Musculus arytenoideus obliquus (pars aryepiglottica)'],
  'Transverse arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul aritenoidian transvers', 'Musculus arytenoideus transversus'],
  'Lateral crico-arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul cricoaritenoidian lateral', 'Musculus cricoarytenoideus lateralis'],
  'Posterior crico-arytenoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'laringe', 'Mușchiul cricoaritenoidian posterior', 'Musculus cricoarytenoideus posterior'],

  'Platysma': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (regiunea anterolaterală)', 'Mușchiul platisma (pielos al gâtului)', 'Platysma'],
  'Sternocleidomastoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (regiunea anterolaterală)', 'Mușchiul sternocleidomastoidian', 'Musculus sternocleidomastoideus'],
  'Anterior belly of digastric muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi suprahioidieni)', 'Mușchiul digastric – pântecele anterior', 'Musculus digastricus (venter anterior)'],
  'Posterior belly of digastric muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi suprahioidieni)', 'Mușchiul digastric – pântecele posterior', 'Musculus digastricus (venter posterior)'],
  'Intermediate tendon of digastric muscle': ['other', 'tendon', 'cap și gât', 'gât (tendoane suprahioidiene)', 'Tendonul intermediar al mușchiului digastric', 'Tendo intermedius musculi digastrici'],
  'Mylohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi suprahioidieni)', 'Mușchiul milohioidian', 'Musculus mylohyoideus'],
  'Stylohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi suprahioidieni)', 'Mușchiul stilohioidian', 'Musculus stylohyoideus'],
  'Geniohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi suprahioidieni)', 'Mușchiul geniohioidian', 'Musculus geniohyoideus'],
  'Omohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi infrahioidieni)', 'Mușchiul omohioidian', 'Musculus omohyoideus'],
  'Sternohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi infrahioidieni)', 'Mușchiul sternohioidian', 'Musculus sternohyoideus'],
  'Sternothyroid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi infrahioidieni)', 'Mușchiul sternotiroidian', 'Musculus sternothyroideus'],
  'Thyrohyoid muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi infrahioidieni)', 'Mușchiul tirohioidian', 'Musculus thyrohyoideus'],

  'Scalenus anterior muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi scaleni și prevertebrali)', 'Mușchiul scalen anterior', 'Musculus scalenus anterior'],
  'Scalenus medius muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi scaleni și prevertebrali)', 'Mușchiul scalen mijlociu', 'Musculus scalenus medius'],
  'Scalenus posterior muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi scaleni și prevertebrali)', 'Mușchiul scalen posterior', 'Musculus scalenus posterior'],
  'Longus capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi prevertebrali)', 'Mușchiul lung al capului', 'Musculus longus capitis'],
  'Longus colli muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi prevertebrali)', 'Mușchiul lung al gâtului', 'Musculus longus colli'],
  'Rectus anterior capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi craniovertebrali)', 'Mușchiul drept anterior al capului', 'Musculus rectus capitis anterior'],
  'Rectus lateralis capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'gât (mușchi craniovertebrali)', 'Mușchiul drept lateral al capului', 'Musculus rectus capitis lateralis'],
  'Obliquus inferior capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (mușchi suboccipitali)', 'Mușchiul oblic inferior al capului', 'Musculus obliquus capitis inferior'],
  'Obliquus superior capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (mușchi suboccipitali)', 'Mușchiul oblic superior al capului', 'Musculus obliquus capitis superior'],
  'Rectus posterior major capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (mușchi suboccipitali)', 'Mușchiul drept posterior mare al capului', 'Musculus rectus capitis posterior major'],
  'Rectus posterior minor capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (mușchi suboccipitali)', 'Mușchiul drept posterior mic al capului', 'Musculus rectus capitis posterior minor'],
  'Splenius capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (spate cervical)', 'Mușchiul splenius al capului', 'Musculus splenius capitis'],
  'Splenius colli muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (spate cervical)', 'Mușchiul splenius al gâtului', 'Musculus splenius cervicis'],

  // ======================== MUSCLES & FIBROUS STRUCTURES: TRUNK ========================
  'Iliocostalis lumborum muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul iliocostal lombar', 'Musculus iliocostalis lumborum'],
  'Iliocostalis thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul iliocostal toracal', 'Musculus iliocostalis thoracis'],
  'Iliocostalis colli muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul iliocostal cervical', 'Musculus iliocostalis cervicis'],
  'Longissimus thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul longissimus toracal', 'Musculus longissimus thoracis'],
  'Longissimus colli muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul longissimus cervical', 'Musculus longissimus cervicis'],
  'Longissimus capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (erector spinae)', 'Mușchiul longissimus al capului', 'Musculus longissimus capitis'],
  'Spinalis thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (erector spinae)', 'Mușchiul spinal toracal', 'Musculus spinalis thoracis'],
  'Spinalis colli muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (erector spinae)', 'Mușchiul spinal cervical', 'Musculus spinalis cervicis'],
  'Spinalis capitis muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (erector spinae)', 'Mușchiul spinal al capului', 'Musculus spinalis capitis'],

  'Multifidus colli muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'coloană cervicală (transversospinali)', 'Mușchiul multifid cervical', 'Musculus multifidus cervicis'],
  'Multifidus thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (transversospinali)', 'Mușchiul multifid toracal', 'Musculus multifidus thoracis'],
  'Multifidus lumborum muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (transversospinali)', 'Mușchiul multifid lombar', 'Musculus multifidus lumborum'],
  'Semispinalis thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (transversospinali)', 'Mușchiul semispinal toracal', 'Musculus semispinalis thoracis'],
  'Semispinalis colli muscle': ['muscles', 'skeletal_muscle', 'cap și gât', 'ceafă (transversospinali)', 'Mușchiul semispinal cervical', 'Musculus semispinalis cervicis'],
  'Rotatores': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (transversospinali)', 'Mușchii rotatori vertebrali', 'Musculi rotatores'],
  'Interspinales colli muscles': ['muscles', 'skeletal_muscle', 'cap și gât', 'coloană cervicală (interspinali)', 'Mușchii interspinoși cervicali', 'Musculi interspinales cervicis'],
  'Interspinales thoracis muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (interspinali)', 'Mușchii interspinoși toracali', 'Musculi interspinales thoracis'],
  'Interspinales lumborum muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (interspinali)', 'Mușchii interspinoși lombari', 'Musculi interspinales lumborum'],
  'Dorsal parts of lateral intertransversarii lumborum muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (intertransversari)', 'Mușchii intertransversari laterali lombari – fasciculele dorsale', 'Musculi intertransversarii laterales lumborum (partes dorsales)'],
  'Ventral parts of lateral intertransversarii lumborum muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'spate profund (intertransversari)', 'Mușchii intertransversari laterali lombari – fasciculele ventrale', 'Musculi intertransversarii laterales lumborum (partes ventrales)'],

  'Ascending part of trapezius muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul trapez – fasciculul ascendent (inferior)', 'Musculus trapezius (pars ascendens)'],
  'Transverse part of trapezius muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul trapez – fasciculul transvers (mijlociu)', 'Musculus trapezius (pars transversa)'],
  'Descending part of trapezius muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul trapez – fasciculul descendent (superior)', 'Musculus trapezius (pars descendens)'],
  'Levator scapulae': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superior și ceafă', 'Mușchiul ridicător al scapulei', 'Musculus levator scapulae'],
  'Rhomboid major muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul romboid mare', 'Musculus rhomboideus major'],
  'Rhomboid minor muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul romboid mic', 'Musculus rhomboideus minor'],
  'Latissimus dorsi muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate superficial', 'Mușchiul marele dorsal (latissimus dorsi)', 'Musculus latissimus dorsi'],
  'Serratus posterior superior muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate intermediar', 'Mușchiul dințat posterior și superior', 'Musculus serratus posterior superior'],
  'Serratus posterior inferior muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'spate intermediar', 'Mușchiul dințat posterior și inferior', 'Musculus serratus posterior inferior'],

  'Clavicular head of pectoralis major muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterior', 'Mușchiul pectoral mare – fasciculul clavicular', 'Musculus pectoralis major (pars clavicularis)'],
  'Sternocostal head of pectoralis major muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterior', 'Mușchiul pectoral mare – fasciculul sternocostal', 'Musculus pectoralis major (pars sternocostalis)'],
  '(Abdominal part of pectoralis major muscle)': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterior', 'Mușchiul pectoral mare – fasciculul abdominal', 'Musculus pectoralis major (pars abdominalis)'],
  'Pectoralis minor muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterior', 'Mușchiul pectoral mic', 'Musculus pectoralis minor'],
  'Subclavius muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterior', 'Mușchiul subclavicular', 'Musculus subclavius'],
  'Serratus anterior muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'torace anterolateral', 'Mușchiul dințat anterior', 'Musculus serratus anterior'],

  'Levatores longi costarum': ['muscles', 'skeletal_muscle', 'trunchi', 'torace profund', 'Mușchii ridicători lungi ai coastelor', 'Musculi levatores costarum longi'],
  'Levatores breves costarum': ['muscles', 'skeletal_muscle', 'trunchi', 'torace profund', 'Mușchii ridicători scurți ai coastelor', 'Musculi levatores costarum breves'],
  'External intercostal muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'perete toracic (intercostali)', 'Mușchii intercostali externi', 'Musculi intercostales externi'],
  'Internal intercostal muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'perete toracic (intercostali)', 'Mușchii intercostali interni', 'Musculi intercostales interni'],
  'Innermost intercostal muscles': ['muscles', 'skeletal_muscle', 'trunchi', 'perete toracic (intercostali)', 'Mușchii intercostali intimi', 'Musculi intercostales intimi'],
  'Transversus thoracis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'perete toracic profund', 'Mușchiul transvers al toracelui', 'Musculus transversus thoracis'],
  'Diaphragm': ['muscles', 'skeletal_muscle', 'trunchi', 'diafragmă', 'Diafragma toracică', 'Diaphragma'],

  'Rectus abdominis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen anterior', 'Mușchiul drept abdominal', 'Musculus rectus abdominis'],
  'External abdominal oblique muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen anterolateral', 'Mușchiul oblic extern abdominal', 'Musculus obliquus externus abdominis'],
  'Internal abdominal oblique muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen anterolateral', 'Mușchiul oblic intern abdominal', 'Musculus obliquus internus abdominis'],
  'Transversus abdominis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen profund', 'Mușchiul transvers abdominal', 'Musculus transversus abdominis'],
  'Pyramidalis muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen anterior', 'Mușchiul piramidal al abdomenului', 'Musculus pyramidalis'],
  'Quadratus lumborum muscle': ['muscles', 'skeletal_muscle', 'trunchi', 'abdomen posterior (lombar)', 'Mușchiul pătrat lombar', 'Musculus quadratus lumborum'],
  'Linea alba': ['other', 'aponeurosis', 'trunchi', 'abdomen anterior (aponevroze)', 'Linia albă abdominală', 'Linea alba'],

  // ======================== MUSCLES: UPPER LIMB ========================
  'Clavicular part of deltoid muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (centura scapulară)', 'Mușchiul deltoid – fasciculul clavicular (anterior)', 'Musculus deltoideus (pars clavicularis)'],
  'Acromial part of deltoid muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (centura scapulară)', 'Mușchiul deltoid – fasciculul acromial (lateral/mijlociu)', 'Musculus deltoideus (pars acromialis)'],
  'Scapular spinal part of deltoid muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (centura scapulară)', 'Mușchiul deltoid – fasciculul spinal (posterior)', 'Musculus deltoideus (pars spinalis)'],
  'Supraspinatus muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (coafa rotatorilor)', 'Mușchiul supraspinos', 'Musculus supraspinatus'],
  'Infraspinatus muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (coafa rotatorilor)', 'Mușchiul infraspinos', 'Musculus infraspinatus'],
  'Teres minor muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (coafa rotatorilor)', 'Mușchiul rotund mic', 'Musculus teres minor'],
  'Subscapularis muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (coafa rotatorilor)', 'Mușchiul subscapular', 'Musculus subscapularis'],
  'Teres major muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'umăr (regiunea scapulară)', 'Mușchiul rotund mare', 'Musculus teres major'],

  'Long head of biceps brachii': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja anterioară)', 'Mușchiul biceps brahial – capul lung', 'Musculus biceps brachii (caput longum)'],
  'Short head of biceps brachii': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja anterioară)', 'Mușchiul biceps brahial – capul scurt', 'Musculus biceps brachii (caput breve)'],
  'Brachialis muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja anterioară)', 'Mușchiul brahial', 'Musculus brachialis'],
  'Coracobrachialis muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja anterioară)', 'Mușchiul coracobrahial', 'Musculus coracobrachialis'],
  'Long head of triceps brachii': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja posterioară)', 'Mușchiul triceps brahial – capul lung', 'Musculus triceps brachii (caput longum)'],
  'Lateral head of triceps brachii': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja posterioară)', 'Mușchiul triceps brahial – capul lateral', 'Musculus triceps brachii (caput laterale)'],
  'Medial head of triceps brachii': ['muscles', 'skeletal_muscle', 'membru superior', 'braț (loja posterioară)', 'Mușchiul triceps brahial – capul medial', 'Musculus triceps brachii (caput mediale)'],
  'Anconeus muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'cot / antebraț posterior', 'Mușchiul anconeu', 'Musculus anconeus'],

  'Superficial head of pronator teres': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul rotund pronator – capul humeral (superficial)', 'Musculus pronator teres (caput humerale)'],
  'Deep head of pronator teres': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul rotund pronator – capul ulnar (profund)', 'Musculus pronator teres (caput ulnare)'],
  'Flexor carpi radialis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul flexor radial al carpului', 'Musculus flexor carpi radialis'],
  'Palmaris longus muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul palmar lung', 'Musculus palmaris longus'],
  'Humeral head of flexor carpi ulnaris': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul flexor ulnar al carpului – capul humeral', 'Musculus flexor carpi ulnaris (caput humerale)'],
  'Ulnar head of flexor carpi ulnaris': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul flexor ulnar al carpului – capul ulnar', 'Musculus flexor carpi ulnaris (caput ulnare)'],
  'Humero-ulnar head of flexor digitorum superficialis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul flexor superficial al degetelor – capul humeroulnar', 'Musculus flexor digitorum superficialis (caput humeroulnare)'],
  'Radial head of flexor digitorum superficialis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară)', 'Mușchiul flexor superficial al degetelor – capul radial', 'Musculus flexor digitorum superficialis (caput radiale)'],
  'Flexor digitorum profundus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară profundă)', 'Mușchiul flexor profund al degetelor', 'Musculus flexor digitorum profundus'],
  'Flexor pollicis longus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară profundă)', 'Mușchiul flexor lung al policelui', 'Musculus flexor pollicis longus'],
  'Pronator quadratus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja anterioară profundă)', 'Mușchiul pătrat pronator', 'Musculus pronator quadratus'],

  'Brachioradialis muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja laterală)', 'Mușchiul brahioradial', 'Musculus brachioradialis'],
  'Extensor carpi radialis longus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja laterală)', 'Mușchiul lung extensor radial al carpului', 'Musculus extensor carpi radialis longus'],
  'Extensor carpi radialis brevis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja laterală)', 'Mușchiul scurt extensor radial al carpului', 'Musculus extensor carpi radialis brevis'],
  'Supinator': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja laterală profundă)', 'Mușchiul supinator', 'Musculus supinator'],
  'Extensor digitorum': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară)', 'Mușchiul extensor al degetelor', 'Musculus extensor digitorum'],
  'Extensor digiti minimi': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară)', 'Mușchiul extensor al degetului mic', 'Musculus extensor digiti minimi'],
  'Humeral head of extensor carpi ulnaris': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară)', 'Mușchiul extensor ulnar al carpului – capul humeral', 'Musculus extensor carpi ulnaris (caput humerale)'],
  'Ulnar head of extensor carpi ulnaris': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară)', 'Mușchiul extensor ulnar al carpului – capul ulnar', 'Musculus extensor carpi ulnaris (caput ulnare)'],
  'Abductor pollicis longus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară profundă)', 'Mușchiul lung abductor al policelui', 'Musculus abductor pollicis longus'],
  'Extensor pollicis brevis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară profundă)', 'Mușchiul scurt extensor al policelui', 'Musculus extensor pollicis brevis'],
  'Extensor pollicis longus': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară profundă)', 'Mușchiul lung extensor al policelui', 'Musculus extensor pollicis longus'],
  'Extensor indicis': ['muscles', 'skeletal_muscle', 'membru superior', 'antebraț (loja posterioară profundă)', 'Mușchiul extensor al indexului', 'Musculus extensor indicis'],

  'Abductor pollicis brevis': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul scurt abductor al policelui', 'Musculus abductor pollicis brevis'],
  'Superficial head of flexor pollicis brevis': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul scurt flexor al policelui – capul superficial', 'Musculus flexor pollicis brevis (caput superficiale)'],
  'Deep head of flexor pollicis brevis': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul scurt flexor al policelui – capul profund', 'Musculus flexor pollicis brevis (caput profundum)'],
  'Opponens pollicis muscle': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul opozant al policelui', 'Musculus opponens pollicis'],
  'Oblique head of adductor pollicis': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul adductor al policelui – capul oblic', 'Musculus adductor pollicis (caput obliquum)'],
  'Transverse head of adductor pollicis': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența tenară)', 'Mușchiul adductor al policelui – capul transvers', 'Musculus adductor pollicis (caput transversum)'],
  'Abductor digiti minimi of hand': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența hipotenară)', 'Mușchiul abductor al degetului mic al mâinii', 'Musculus abductor digiti minimi manus'],
  'Flexor digiti minimi of hand': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența hipotenară)', 'Mușchiul scurt flexor al degetului mic al mâinii', 'Musculus flexor digiti minimi brevis manus'],
  'Opponens digiti minimi muscle of hand': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (eminența hipotenară)', 'Mușchiul opozant al degetului mic al mâinii', 'Musculus opponens digiti minimi manus'],
  'Lumbrical muscles of hand': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (loja palmară mijlocie)', 'Mușchii lombricali ai mâinii', 'Musculi lumbricales manus'],
  'Dorsal interossei muscles of hand': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (mușchi interosoși)', 'Mușchii interosoși dorsali ai mâinii', 'Musculi interossei dorsales manus'],
  'Palmar interossei muscles': ['muscles', 'skeletal_muscle', 'membru superior', 'mână (mușchi interosoși)', 'Mușchii interosoși palmari', 'Musculi interossei palmares'],

  // ======================== MUSCLES: LOWER LIMB ========================
  'Iliacus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (regiunea iliopsoas)', 'Mușchiul iliac', 'Musculus iliacus'],
  'Psoas major': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (regiunea iliopsoas)', 'Mușchiul psoas mare', 'Musculus psoas major'],
  'Gluteus maximus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold și regiunea fesieră', 'Mușchiul fesier mare (gluteus maximus)', 'Musculus gluteus maximus'],
  'Gluteus medius muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold și regiunea fesieră', 'Mușchiul fesier mijlociu (gluteus medius)', 'Musculus gluteus medius'],
  'Gluteus minimus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold și regiunea fesieră', 'Mușchiul fesier mic (gluteus minimus)', 'Musculus gluteus minimus'],
  'Piriformis muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul piriform', 'Musculus piriformis'],
  'Obturator internus': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul obturator intern', 'Musculus obturatorius internus'],
  'Obturator externus': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul obturator extern', 'Musculus obturatorius externus'],
  'Superior gemellus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul gemen superior', 'Musculus gemellus superior'],
  'Inferior gemellus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul gemen inferior', 'Musculus gemellus inferior'],
  'Quadratus femoris muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'șold (pelvitrohanterieni)', 'Mușchiul pătrat femural', 'Musculus quadratus femoris'],

  'Rectus femoris muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja anterioară – cvadriceps)', 'Mușchiul drept femural (cvadriceps femural)', 'Musculus rectus femoris'],
  'Vastus lateralis muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja anterioară – cvadriceps)', 'Mușchiul vast lateral (cvadriceps femural)', 'Musculus vastus lateralis'],
  'Vastus medialis muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja anterioară – cvadriceps)', 'Mușchiul vast medial (cvadriceps femural)', 'Musculus vastus medialis'],
  'Vastus intermedius muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja anterioară – cvadriceps)', 'Mușchiul vast intermediar (cvadriceps femural)', 'Musculus vastus intermedius'],
  'Sartorius muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja anterioară)', 'Mușchiul croitor (sartorius)', 'Musculus sartorius'],

  'Pectineus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja medială – adductori)', 'Mușchiul pectineu', 'Musculus pectineus'],
  'Adductor longus': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja medială – adductori)', 'Mușchiul adductor lung', 'Musculus adductor longus'],
  'Adductor brevis': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja medială – adductori)', 'Mușchiul adductor scurt', 'Musculus adductor brevis'],
  'Adductor magnus': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja medială – adductori)', 'Mușchiul adductor mare', 'Musculus adductor magnus'],
  'Gracilis muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja medială – adductori)', 'Mușchiul gracilis', 'Musculus gracilis'],

  'Long head of biceps femoris': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja posterioară – ischiogambieri)', 'Mușchiul biceps femural – capul lung', 'Musculus biceps femoris (caput longum)'],
  'Short head of biceps femoris': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja posterioară – ischiogambieri)', 'Mușchiul biceps femural – capul scurt', 'Musculus biceps femoris (caput breve)'],
  'Semitendinosus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja posterioară – ischiogambieri)', 'Mușchiul semitendinos', 'Musculus semitendinosus'],
  'Semimembranosus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'coapsă (loja posterioară – ischiogambieri)', 'Mușchiul semimembranos', 'Musculus semimembranosus'],

  'Tibialis anterior muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja anterioară)', 'Mușchiul tibial anterior', 'Musculus tibialis anterior'],
  'Extensor digitorum longus': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja anterioară)', 'Mușchiul extensor lung al degetelor piciorului', 'Musculus extensor digitorum longus'],
  'Extensor hallucis longus': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja anterioară)', 'Mușchiul extensor lung al halucelui', 'Musculus extensor hallucis longus'],
  'Fibularis tertius muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja anterioară)', 'Mușchiul fibular (peronier) al treilea', 'Musculus fibularis (peroneus) tertius'],
  'Fibularis longus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja laterală)', 'Mușchiul fibular (peronier) lung', 'Musculus fibularis (peroneus) longus'],
  'Fibularis brevis muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja laterală)', 'Mușchiul fibular (peronier) scurt', 'Musculus fibularis (peroneus) brevis'],

  'Lateral head of gastrocnemius': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară – triceps sural)', 'Mușchiul gastrocnemian – capul lateral', 'Musculus gastrocnemius (caput laterale)'],
  'Medial head of gastrocnemius': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară – triceps sural)', 'Mușchiul gastrocnemian – capul medial', 'Musculus gastrocnemius (caput mediale)'],
  'Soleus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară – triceps sural)', 'Mușchiul solear', 'Musculus soleus'],
  'Plantaris muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară)', 'Mușchiul plantar', 'Musculus plantaris'],
  'Popliteus muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'genunchi / gambă posterioară profundă', 'Mușchiul popliteu', 'Musculus popliteus'],
  'Tibialis posterior muscle': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară profundă)', 'Mușchiul tibial posterior', 'Musculus tibialis posterior'],
  'Flexor digitorum longus': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară profundă)', 'Mușchiul flexor lung al degetelor piciorului', 'Musculus flexor digitorum longus'],
  'Flexor hallucis longus': ['muscles', 'skeletal_muscle', 'membru inferior', 'gambă (loja posterioară profundă)', 'Mușchiul flexor lung al halucelui', 'Musculus flexor hallucis longus'],

  'Medial head of flexor hallucis brevis': ['muscles', 'skeletal_muscle', 'membru inferior', 'picior (regiunea plantară)', 'Mușchiul scurt flexor al halucelui – capul medial', 'Musculus flexor hallucis brevis (caput mediale)'],
  'Lateral head of flexor hallucis brevis': ['muscles', 'skeletal_muscle', 'membru inferior', 'picior (regiunea plantară)', 'Mușchiul scurt flexor al halucelui – capul lateral', 'Musculus flexor hallucis brevis (caput laterale)'],
  'Oblique head of adductor hallucis': ['muscles', 'skeletal_muscle', 'membru inferior', 'picior (regiunea plantară)', 'Mușchiul adductor al halucelui – capul oblic', 'Musculus adductor hallucis (caput obliquum)'],
  'Transverse head of adductor hallucis': ['muscles', 'skeletal_muscle', 'membru inferior', 'picior (regiunea plantară)', 'Mușchiul adductor al halucelui – capul transvers', 'Musculus adductor hallucis (caput transversum)'],

  // ======================== OTHER: SYNOVIAL BURSAE ========================
  'Subtendinous bursa of trapezius muscle': ['other', 'bursa', 'membru superior', 'centura scapulară (burse sinoviale)', 'Bursa subtendinoasă a mușchiului trapez', 'Bursa subtendinea musculi trapezii'],
  'Subcutaneous acromial bursa': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa subcutanată acromială', 'Bursa subcutanea acromialis'],
  'Subacromial bursa': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa subacromială', 'Bursa subacromialis'],
  'Subdeltoid bursa': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa subdeltoidiană', 'Bursa subdeltoidea'],
  'Coracobrachial bursa': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa mușchiului coracobrahial', 'Bursa musculi coracobrachialis'],
  'Subtendinous bursa of infraspinatus muscle': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa subtendinoasă a mușchiului infraspinos', 'Bursa subtendinea musculi infraspinati'],
  'Subtendinous bursa of teres major muscle': ['other', 'bursa', 'membru superior', 'umăr (burse sinoviale)', 'Bursa subtendinoasă a mușchiului rotund mare', 'Bursa subtendinea musculi teretis majoris'],
  'Subtendinous bursa of triceps brachii muscle': ['other', 'bursa', 'membru superior', 'cot (burse sinoviale)', 'Bursa subtendinoasă a mușchiului triceps brahial', 'Bursa subtendinea musculi tricipitis brachii'],
  'Bicipitoradial bursa': ['other', 'bursa', 'membru superior', 'cot (burse sinoviale)', 'Bursa bicipitoradială', 'Bursa bicipitoradialis'],

  'Subcutaneous trochanteric bursa': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa subcutanată trohanterică', 'Bursa subcutanea trochanterica'],
  'Trochanteric bursa of gluteus maximus muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa trohanterică a mușchiului fesier mare', 'Bursa trochanterica musculi glutei maximi'],
  'Trochanteric bursa of gluteus medius muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa trohanterică a mușchiului fesier mijlociu', 'Bursa trochanterica musculi glutei medii'],
  'Trochanteric bursa of gluteus minimus muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa trohanterică a mușchiului fesier mic', 'Bursa trochanterica musculi glutei minimi'],
  'Bursa of piriformis muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa mușchiului piriform', 'Bursa musculi piriformis'],
  'Sciatic bursa of obturator internus': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa ischiadică a mușchiului obturator intern', 'Bursa ischiadica musculi obturatorii interni'],
  'Subtendinous bursa of obturator internus': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa subtendinoasă a mușchiului obturator intern', 'Bursa subtendinea musculi obturatorii interni'],
  'Sciatic bursa of gluteus maximus muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa ischiadică a mușchiului fesier mare', 'Bursa ischiadica musculi glutei maximi'],
  'Intermuscular gluteal bursae': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursele intermusculare fesiere', 'Bursae intermusculares gluteales'],
  '(Iliopectineal bursa)': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa iliopectinee', 'Bursa iliopectinea'],
  'Subtendinous bursa of iliacus muscle': ['other', 'bursa', 'membru inferior', 'șold (burse sinoviale)', 'Bursa subtendinoasă iliacă', 'Bursa subtendinea iliaca'],
  'Superior bursa of biceps femoris muscle': ['other', 'bursa', 'membru inferior', 'șold / coapsă posterioară (burse sinoviale)', 'Bursa superioară a mușchiului biceps femural', 'Bursa musculi bicipitis femoris superior'],

  'Suprapatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa suprapatelară', 'Bursa suprapatellaris'],
  'Subcutaneous prepatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subcutanată prepatelară', 'Bursa subcutanea prepatellaris'],
  'Subfacial prepatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subfascială prepatelară', 'Bursa subfascialis prepatellaris'],
  'Subtendinous prepatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subtendinoasă prepatelară', 'Bursa subtendinea prepatellaris'],
  'Subcutaneous infrapatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subcutanată infrapatelară', 'Bursa subcutanea infrapatellaris'],
  'Deep infrapatellar bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa infrapatelară profundă', 'Bursa infrapatellaris profunda'],
  'Subcutaneous bursa of tuberosity of tibia': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subcutanată a tuberozității tibiale', 'Bursa subcutanea tuberositatis tibiae'],
  'Inferior subtendinous bursa of biceps femoris muscle': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subtendinoasă inferioară a mușchiului biceps femural', 'Bursa subtendinea musculi bicipitis femoris inferior'],
  'Subtendinous bursa of sartorius muscle': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa subtendinoasă a mușchiului croitor', 'Bursa subtendinea musculi sartorii'],
  'Anserine bursa': ['other', 'bursa', 'membru inferior', 'genunchi (burse sinoviale)', 'Bursa anserină (laba gâștei)', 'Bursa anserina'],
  'Medial subtendinous bursa of gastrocnemius muscle': ['other', 'bursa', 'membru inferior', 'genunchi / fosa poplitee (burse sinoviale)', 'Bursa subtendinoasă medială a mușchiului gastrocnemian', 'Bursa subtendinea musculi gastrocnemii medialis'],
  'Lateral subtendinous bursa of gastrocnemius muscle': ['other', 'bursa', 'membru inferior', 'genunchi / fosa poplitee (burse sinoviale)', 'Bursa subtendinoasă laterală a mușchiului gastrocnemian', 'Bursa subtendinea musculi gastrocnemii lateralis'],
  'Semimembranosus bursa': ['other', 'bursa', 'membru inferior', 'genunchi / fosa poplitee (burse sinoviale)', 'Bursa mușchiului semimembranos', 'Bursa musculi semimembranosi'],

  'Subcutaneous bursa of lateral malleolus': ['other', 'bursa', 'membru inferior', 'gleznă (burse sinoviale)', 'Bursa subcutanată a maleolei laterale', 'Bursa subcutanea malleoli lateralis'],
  'Subcutaneous bursa of medial malleolus': ['other', 'bursa', 'membru inferior', 'gleznă (burse sinoviale)', 'Bursa subcutanată a maleolei mediale', 'Bursa subcutanea malleoli medialis'],
  'Subtendinous bursa of tibialis anterior': ['other', 'bursa', 'membru inferior', 'gleznă și picior (burse sinoviale)', 'Bursa subtendinoasă a mușchiului tibial anterior', 'Bursa subtendinea musculi tibialis anterioris'],
  'Subcutaneous calcaneal bursa': ['other', 'bursa', 'membru inferior', 'călcâi (burse sinoviale)', 'Bursa subcutanată calcaneană', 'Bursa subcutanea calcanea'],
  'Subtendinous calcaneal bursa': ['other', 'bursa', 'membru inferior', 'călcâi (burse sinoviale)', 'Bursa tendonului calcanean (Ahile)', 'Bursa tendinis calcanei'],

  // ======================== OTHER: TENDON SHEATHS ========================
  'Intertubercular tendon sheath': ['other', 'tendon_sheath', 'membru superior', 'umăr (teci tendinoase)', 'Teaca sinovială intertuberculară (capul lung al bicepsului)', 'Vagina tendinis intertubercularis'],
  'Tendon sheath of flexor pollicis longus': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase)', 'Teaca sinovială a tendonului mușchiului flexor lung al policelui', 'Vagina tendinis musculi flexoris pollicis longi'],
  'Tendon sheath of flexor carpi radialis': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase)', 'Teaca sinovială a tendonului mușchiului flexor radial al carpului', 'Vagina tendinis musculi flexoris carpi radialis'],
  'Common flexor tendon sheath': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase)', 'Teaca sinovială comună a mușchilor flexori ai degetelor', 'Vagina communis tendinum musculorum flexorum'],
  'Synovial sheaths of digits of hand': ['other', 'tendon_sheath', 'membru superior', 'mână (teci tendinoase digitale)', 'Tecile sinoviale ale degetelor mâinii', 'Vaginae synoviales digitorum manus'],
  'Cruciform part of fibrous sheath of digit of hand': ['other', 'tendon_sheath', 'membru superior', 'mână (teci fibroase digitale)', 'Partea cruciformă a tecii fibroase a degetelor mâinii', 'Pars cruciformis vaginae fibrosae digitorum manus'],
  'Tendon sheath - abd': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a lungului abductor și scurtului extensor ai policelui', 'Vagina tendinum musculorum abductoris longi et extensoris pollicis brevis', 'Tendon Sheath of Abductor Pollicis Longus and Extensor Pollicis Brevis'],
  'Tendon sheath of extensors carpi radialis': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a extensorilor radiali ai carpului', 'Vagina tendinum musculorum extensorum carpi radialium'],
  'Tendon sheath of extensor pollicis longus': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a lungului extensor al policelui', 'Vagina tendinis musculi extensoris pollicis longi'],
  'Tendon sheath of extensor digitorum and extensor indicis': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a extensorului degetelor și extensorului indexului', 'Vagina tendinum musculorum extensoris digitorum et extensoris indicis'],
  'Tendon sheath of extensor digiti minimi manus': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a extensorului degetului mic', 'Vagina tendinis musculi extensoris digiti minimi brevis'],
  'Tendon sheath of extensor carpi ulnaris': ['other', 'tendon_sheath', 'membru superior', 'pumn și mână (teci tendinoase dorsale)', 'Teaca tendinoasă a extensorului ulnar al carpului', 'Vagina tendinis musculi extensoris carpi ulnaris'],

  'Tendon sheath of tibialis anterior': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului tibial anterior', 'Vagina tendinis musculi tibialis anterioris'],
  'Tendon sheath of extensor hallucis longus': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului extensor lung al halucelui', 'Vagina tendinis musculi extensoris hallucis longi'],
  'Tendon sheath of extensor digitorum longus': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului extensor lung al degetelor piciorului', 'Vagina tendinum musculi extensoris digitorum pedis longi'],
  'Tendon sheath of tibialis posterior muscle': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului tibial posterior', 'Vagina tendinis musculi tibialis posterioris'],
  'Tendon sheath of flexor digitorum longus': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului flexor lung al degetelor piciorului', 'Vagina tendinum musculi flexoris digitorum pedis longi'],
  'Tendon sheath of flexor hallucis longus': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca tendinoasă a mușchiului flexor lung al halucelui', 'Vagina tendinis musculi flexoris hallucis longi'],
  'Common tendon sheath of fibularis muscles': ['other', 'tendon_sheath', 'membru inferior', 'gleznă și picior (teci tendinoase)', 'Teaca comună a mușchilor fibulari (peronieri)', 'Vagina communis tendinum musculorum fibularium'],
  'Plantar tendon sheath of fibularis longus muscle': ['other', 'tendon_sheath', 'membru inferior', 'picior (teci tendinoase plantare)', 'Teaca plantară a tendonului mușchiului fibular lung', 'Vagina plantaris tendinis musculi fibularis longi'],
};

function buildCatalog() {
  const glbPath = path.join(ROOT_DIR, 'public', 'models', 'anatomy.glb');
  const extracted = extractNodesAndMeshes(glbPath);
  const meshNodes = extracted.nodes.filter((n) => n.meshIndex !== null);

  // Count occurrences per baseName to detect paired (left/right) vs median structures
  const baseCounts = new Map();
  for (const n of meshNodes) {
    const baseName = n.name.replace(/\.\d+$/, '');
    baseCounts.set(baseName, (baseCounts.get(baseName) || 0) + 1);
  }

  const unmapped = [];
  const muscles = {};
  const bones = {};
  const other = {};

  for (const n of meshNodes) {
    const meshName = n.name;
    const baseName = meshName.replace(/\.\d+$/, '');
    const def = ANATOMY_DICTIONARY[baseName];

    if (!def) {
      unmapped.push({ meshName, baseName });
      continue;
    }

    const [group, subCategory, region, subRegion, baseNameRo, nameLatin, nameEnOverride] = def;
    const isPaired = (baseCounts.get(baseName) || 1) > 1;
    const centerX = Array.isArray(n.center) ? n.center[0] : 0;

    // Anatomical coordinate system in anatomy.glb: +Y cranial, +Z anterior, +X anatomical left, -X anatomical right
    let side = 'median';
    if (isPaired) {
      side = centerX >= 0 ? 'stânga' : 'dreapta';
    }

    const nameRo = isPaired ? `${baseNameRo} (${side})` : baseNameRo;
    const rawEn =
      nameEnOverride ||
      n.extras?.nameDetail ||
      n.extras?.name ||
      baseName;
    const sideEn = side === 'stânga' ? 'Left' : side === 'dreapta' ? 'Right' : null;
    const nameEn = sideEn ? `${rawEn} (${sideEn})` : rawEn;

    const entry = {
      meshName,
      nameRo,
      baseNameRo,
      nameLatin,
      nameEn,
      termLatinEn: `${nameLatin} / ${rawEn}`,
      region,
      subRegion,
      side,
      category: group === 'muscles' ? 'muscle' : group === 'bones' ? 'bone' : subCategory,
      subCategory,
      glbType: n.extras?.type ?? null,
      glbMeshDataName: n.meshName,
      threeSanitizedName: sanitizeThreeNodeName(meshName),
      wikiUrl: fixWikiUrl(n.extras?.wikiLink),
    };

    if (group === 'muscles') {
      muscles[meshName] = entry;
    } else if (group === 'bones') {
      bones[meshName] = entry;
    } else {
      other[meshName] = entry;
    }
  }

  if (unmapped.length > 0) {
    console.error('Structuri nemapate detectate:', unmapped);
    process.exit(1);
  }

  const muscleCount = Object.keys(muscles).length;
  const boneCount = Object.keys(bones).length;
  const otherCount = Object.keys(other).length;

  const uniqueMuscles = new Set(Object.values(muscles).map((m) => m.baseNameRo)).size;
  const uniqueBones = new Set(Object.values(bones).map((b) => b.baseNameRo)).size;
  const uniqueOther = new Set(Object.values(other).map((o) => o.baseNameRo)).size;

  const catalog = {
    metadata: {
      project: 'SomaLab',
      sourceModel: 'public/models/anatomy.glb',
      upstreamDataset: 'Z-Anatomy / BodyParts3D (via hpfrei/body-anatomy-3d-viewer)',
      license: 'CC BY-SA 4.0',
      coordinateSystem: {
        up: '+Y (cranial)',
        forward: '+Z (anterior)',
        left: '+X (stânga anatomică)',
        right: '-X (dreapta anatomică)',
      },
      counts: {
        totalMeshes: muscleCount + boneCount + otherCount,
        muscles: muscleCount,
        bones: boneCount,
        other: otherCount,
        uniqueStructures: {
          muscles: uniqueMuscles,
          bones: uniqueBones,
          other: uniqueOther,
          total: uniqueMuscles + uniqueBones + uniqueOther,
        },
      },
      regions: ['cap și gât', 'trunchi', 'membru superior', 'membru inferior'],
    },
    muscles,
    bones,
    other,
  };

  const outPath = path.join(ROOT_DIR, 'src', 'data', 'anatomy-catalog.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

  console.log(`Catalogul anatomic a fost generat în: ${path.relative(ROOT_DIR, outPath)}`);
  console.log(JSON.stringify(catalog.metadata.counts, null, 2));
}

buildCatalog();
