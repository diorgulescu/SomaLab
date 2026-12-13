import rawCatalog from '../data/anatomy-catalog.json';

export interface AnatomyCatalogItem {
  meshName: string;
  nameRo: string;
  baseNameRo: string;
  nameLatin: string;
  nameEn: string;
  termLatinEn: string;
  region: string;
  subRegion?: string;
  side?: string;
  category: 'muscle' | 'bone' | 'other' | string;
  subCategory?: string;
  glbType?: string;
  threeSanitizedName: string;
  wikiUrl?: string;
}

export interface LessonRefSummary {
  slug: string;
  moduleNumber: number;
  moduleId: string;
  title: string;
}

/** Static map of the 12 SomaLab MDX lessons and their key 3D structures for instant bidirectional linking */
export const LESSON_SUMMARIES: Array<
  LessonRefSummary & { muscles: string[]; bones: string[] }
> = [
  {
    slug: '00-glosar-si-limbaj-anatomic',
    moduleNumber: 0,
    moduleId: 'M00',
    title: 'M00: Glosar și Limbaj Anatomic (Start)',
    muscles: [
      'Sternocostal head of pectoralis major muscle.006',
      'Latissimus dorsi muscle.002',
      'Acromial part of deltoid muscle',
      'Long head of biceps brachii',
      'Long head of triceps brachii',
      'Rectus abdominis muscle',
      'Transversus abdominis muscle',
      'Gluteus maximus muscle.002',
      'Gluteus medius muscle.002',
      'Rectus femoris muscle',
      'Vastus medialis muscle',
      'Vastus lateralis muscle',
      'Long head of biceps femoris',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Tibialis anterior muscle.004',
    ],
    bones: [
      'Clavicle',
      'Scapula.002',
      'Body of sternum',
      'Humerus.002',
      'Radius.002',
      'Ulna.002',
      'Vertebra T12',
      'Vertebra L5',
      'Sacrum',
      'Hip bone.002',
      'Femur.002',
      'Patella',
      'Tibia.002',
      'Calcaneus',
    ],
  },
  {
    slug: '01-anatomie-functionala-aparat-locomotor',
    moduleNumber: 1,
    moduleId: 'M01',
    title: 'M01: Anatomie Funcțională și Aparatul Locomotor',
    muscles: [
      'Sternocostal head of pectoralis major muscle.006',
      'Clavicular head of pectoralis major muscle',
      'Latissimus dorsi muscle.002',
      'Descending part of trapezius muscle',
      'Transverse part of trapezius muscle',
      'Ascending part of trapezius muscle.002',
      'Acromial part of deltoid muscle',
      'Supraspinatus muscle.002',
      'Infraspinatus muscle.002',
      'Subscapularis muscle.002',
      'Teres minor muscle.002',
      'Long head of biceps brachii',
      'Long head of triceps brachii',
      'Rectus abdominis muscle',
      'Gluteus maximus muscle.002',
      'Gluteus medius muscle.002',
      'Rectus femoris muscle',
      'Vastus lateralis muscle',
      'Vastus medialis muscle',
      'Long head of biceps femoris',
      'Semitendinosus muscle',
      'Semimembranosus muscle',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Tibialis anterior muscle.004',
    ],
    bones: [
      'Frontal bone',
      'Clavicle',
      'Scapula.002',
      'Body of sternum',
      'Humerus.002',
      'Radius.002',
      'Ulna.002',
      'Atlas (C1)',
      'Axis (C2)',
      'Vertebra T12',
      'Vertebra L5',
      'Sacrum',
      'Hip bone.002',
      'Femur.002',
      'Patella',
      'Tibia.002',
      'Fibula.002',
      'Talus',
      'Calcaneus',
    ],
  },
  {
    slug: '02-bioenergetica-si-metabolismul-efortului',
    moduleNumber: 2,
    moduleId: 'M02',
    title: 'M02: Bioenergetică și Metabolismul Efortului',
    muscles: [
      'Vastus lateralis muscle',
      'Rectus femoris muscle',
      'Gluteus maximus muscle.002',
      'Long head of biceps femoris',
      'Soleus muscle',
      'Medial head of gastrocnemius',
      'Diaphragm',
      'Sternocostal head of pectoralis major muscle.006',
    ],
    bones: ['Femur.002', 'Tibia.002', 'Hip bone.002', 'Body of sternum', 'Fifth rib'],
  },
  {
    slug: '03-fiziologia-efortului-control-neuromuscular-adaptari',
    moduleNumber: 3,
    moduleId: 'M03',
    title: 'M03: Fiziologia Efortului și Control Neuromuscular',
    muscles: [
      'Lateral rectus muscle',
      'Soleus muscle',
      'Lateral head of gastrocnemius',
      'Vastus lateralis muscle',
      'Lateral head of triceps brachii',
      'Diaphragm',
      'External intercostal muscles',
      'Internal intercostal muscles',
      'Sternocleidomastoid muscle.002',
      'Scalenus anterior muscle',
    ],
    bones: ['Body of sternum', 'Manubrium of sternum', 'First rib', 'Seventh rib', 'Vertebra T4', 'Vertebra L1', 'Femur.002'],
  },
  {
    slug: '04-biomecanica-aplicata-kinesiologie-posturologie',
    moduleNumber: 4,
    moduleId: 'M04',
    title: 'M04: Biomecanică Aplicată și Posturologie',
    muscles: [
      'Splenius capitis muscle',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Long head of biceps brachii',
      'Brachialis muscle.002',
      'Transversus abdominis muscle',
      'Multifidus lumborum muscle',
      'Longissimus thoracis muscle.054',
      'Iliocostalis lumborum muscle',
      'Quadratus lumborum muscle',
      'Psoas major',
      'Iliacus muscle',
      'Rectus femoris muscle',
      'Sartorius muscle',
      'Pectoralis minor muscle.006',
      'Serratus anterior muscle',
      'Rhomboid major muscle',
      'Infraspinatus muscle.002',
      'Subscapularis muscle.002',
    ],
    bones: ['Atlas (C1)', 'Vertebra C7', 'Vertebra T1', 'Vertebra T12', 'Vertebra L1', 'Vertebra L5', 'Sacrum', 'Coccyx', 'Scapula.002', 'Clavicle', 'Humerus.002', 'Ulna.002', 'Radius.002', 'Hip bone.002', 'Femur.002', 'Patella', 'Tibia.002', 'Talus', 'Calcaneus'],
  },
  {
    slug: '05-evaluarea-clientului-parq-anamneza-antropometrie',
    moduleNumber: 5,
    moduleId: 'M05',
    title: 'M05: Screening PAR-Q+, Anamneză și Antropometrie',
    muscles: [
      'Long head of biceps brachii',
      'Lateral head of triceps brachii',
      'Sternocostal head of pectoralis major muscle.006',
      'Rectus abdominis muscle',
      'External abdominal oblique muscle',
      'Gluteus maximus muscle.002',
      'Rectus femoris muscle',
      'Medial head of gastrocnemius',
    ],
    bones: ['Scapula.002', 'Hip bone.002', 'Humerus.002', 'Radius.002', 'Ulna.002', 'Femur.002', 'Patella'],
  },
  {
    slug: '06-teoria-principiile-si-periodizarea-antrenamentului',
    moduleNumber: 6,
    moduleId: 'M06',
    title: 'M06: Teoria, Principiile și Periodizarea Antrenamentului',
    muscles: [
      'Sternocostal head of pectoralis major muscle.006',
      'Latissimus dorsi muscle.002',
      'Acromial part of deltoid muscle',
      'Transverse part of trapezius muscle',
      'Gluteus maximus muscle.002',
      'Vastus lateralis muscle',
      'Long head of biceps femoris',
      'Transversus abdominis muscle',
    ],
    bones: ['Humerus.002', 'Scapula.002', 'Vertebra T6', 'Vertebra L3', 'Hip bone.002', 'Femur.002', 'Tibia.002'],
  },
  {
    slug: '07-tehnica-didactica-exercitiilor-forta-hipertrofie',
    moduleNumber: 7,
    moduleId: 'M07',
    title: 'M07: Tehnica Exercițiilor, Forță și Hipertrofie',
    muscles: [
      'Sternocostal head of pectoralis major muscle.006',
      'Clavicular head of pectoralis major muscle',
      'Latissimus dorsi muscle.002',
      'Rhomboid major muscle',
      'Transverse part of trapezius muscle',
      'Clavicular part of deltoid muscle',
      'Acromial part of deltoid muscle',
      'Scapular spinal part of deltoid muscle',
      'Long head of biceps brachii',
      'Short head of biceps brachii',
      'Brachioradialis muscle.002',
      'Long head of triceps brachii',
      'Lateral head of triceps brachii',
      'Medial head of triceps brachii',
      'Rectus femoris muscle',
      'Vastus lateralis muscle',
      'Vastus medialis muscle',
      'Long head of biceps femoris',
      'Semitendinosus muscle',
      'Gluteus maximus muscle.002',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Rectus abdominis muscle',
      'Iliocostalis lumborum muscle',
    ],
    bones: ['Clavicle', 'Scapula.002', 'Humerus.002', 'Radius.002', 'Ulna.002', 'Vertebra T12', 'Vertebra L5', 'Sacrum', 'Hip bone.002', 'Femur.002', 'Patella', 'Tibia.002', 'Calcaneus'],
  },
  {
    slug: '08-antrenament-functional-integrat-core-si-circuite',
    moduleNumber: 8,
    moduleId: 'M08',
    title: 'M08: Antrenament Funcțional (FST), Core și Circuite',
    muscles: [
      'Transversus abdominis muscle',
      'External abdominal oblique muscle',
      'Internal abdominal oblique muscle',
      'Rectus abdominis muscle',
      'Multifidus lumborum muscle',
      'Quadratus lumborum muscle',
      'Diaphragm',
      'Serratus anterior muscle',
      'Gluteus medius muscle.002',
      'Gluteus maximus muscle.002',
      'Psoas major',
      'Vastus medialis muscle',
      'Tibialis posterior muscle',
    ],
    bones: ['Vertebra T10', 'Vertebra L3', 'Vertebra L5', 'Sacrum', 'Hip bone.002', 'Scapula.002', 'Humerus.002', 'Femur.002', 'Tibia.002', 'Talus'],
  },
  {
    slug: '09-cardio-fitness-si-metodica-group-fitness',
    moduleNumber: 9,
    moduleId: 'M09',
    title: 'M09: Cardio Fitness și Group Fitness (HIIT / Tabata)',
    muscles: [
      'Diaphragm',
      'External intercostal muscles',
      'Rectus femoris muscle',
      'Vastus lateralis muscle',
      'Gluteus maximus muscle.002',
      'Long head of biceps femoris',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Tibialis anterior muscle.004',
      'Latissimus dorsi muscle.002',
      'Acromial part of deltoid muscle',
      'Medial head of flexor hallucis brevis.002',
    ],
    bones: ['Body of sternum', 'Fifth rib', 'Vertebra L4', 'Hip bone.002', 'Femur.002', 'Patella', 'Tibia.002', 'Calcaneus', 'First metatarsal bone.002'],
  },
  {
    slug: '10-mobilitate-articulara-flexibilitate-stretching',
    moduleNumber: 10,
    moduleId: 'M10',
    title: 'M10: Mobilitate, Flexibilitate și Stretching / PNF',
    muscles: [
      'Long head of biceps femoris',
      'Semitendinosus muscle',
      'Semimembranosus muscle',
      'Rectus femoris muscle',
      'Vastus lateralis muscle',
      'Psoas major',
      'Iliacus muscle',
      'Piriformis muscle',
      'Gluteus maximus muscle.002',
      'Adductor magnus.002',
      'Adductor longus.002',
      'Gracilis muscle.002',
      'Sternocostal head of pectoralis major muscle.006',
      'Pectoralis minor muscle.006',
      'Latissimus dorsi muscle.002',
      'Medial head of gastrocnemius',
      'Soleus muscle',
      'Tibialis anterior muscle.004',
    ],
    bones: ['Hip bone.002', 'Sacrum', 'Femur.002', 'Patella', 'Tibia.002', 'Calcaneus', 'Scapula.002', 'Clavicle', 'Humerus.002', 'Vertebra L5'],
  },
  {
    slug: '11-nutritie-de-baza-hidratare-suplimentatie-ergogenica',
    moduleNumber: 11,
    moduleId: 'M11',
    title: 'M11: Nutriție, Hidratare și Suplimentație Ergogenică',
    muscles: [
      'Superficial part of masseter',
      'Temporalis muscle.002',
      'Mylohyoid muscle',
      'Superior pharyngeal constrictor',
      'Diaphragm',
      'Rectus abdominis muscle',
      'Vastus lateralis muscle',
      'Gluteus maximus muscle.002',
      'Sternocostal head of pectoralis major muscle.006',
    ],
    bones: ['Mandible', 'Maxilla', 'Hyoid bone', 'Body of sternum', 'Hip bone.002', 'Femur.002'],
  },
  {
    slug: '12-ssm-prim-ajutor-legislatie-etica-marketing-fitness',
    moduleNumber: 12,
    moduleId: 'M12',
    title: 'M12: SSM, Prim Ajutor (BLS/AED), Legislație și Marketing',
    muscles: [
      'Diaphragm',
      'External intercostal muscles',
      'Sternocostal head of pectoralis major muscle.006',
      'Rectus abdominis muscle',
      'Sternocleidomastoid muscle.002',
      'Supraspinatus muscle.002',
      'Long head of biceps femoris',
      'Lateral head of gastrocnemius',
    ],
    bones: ['Body of sternum', 'Manubrium of sternum', 'Xiphoid process', 'Clavicle', 'Fifth rib', 'Sixth rib', 'Mandible', 'Atlas (C1)', 'Vertebra L5', 'Fibula.002', 'Talus'],
  },
];

const byMeshName = new Map<string, AnatomyCatalogItem>();
const bySanitizedName = new Map<string, AnatomyCatalogItem>();
const allCatalogItems: AnatomyCatalogItem[] = [];

const catData = rawCatalog as unknown as {
  muscles: Record<string, AnatomyCatalogItem>;
  bones: Record<string, AnatomyCatalogItem>;
  other: Record<string, AnatomyCatalogItem>;
};

for (const dict of [catData.muscles, catData.bones, catData.other]) {
  for (const entry of Object.values(dict)) {
    byMeshName.set(entry.meshName, entry);
    if (entry.threeSanitizedName) {
      bySanitizedName.set(entry.threeSanitizedName, entry);
    }
    allCatalogItems.push(entry);
  }
}

export function resolveCatalogEntry(rawThreeName?: string | null): AnatomyCatalogItem | undefined {
  if (!rawThreeName) return undefined;
  return byMeshName.get(rawThreeName) ?? bySanitizedName.get(rawThreeName);
}

export function getAllCatalogItems(): AnatomyCatalogItem[] {
  return allCatalogItems;
}

export function getAssociatedLessonsForEntry(entry: AnatomyCatalogItem): LessonRefSummary[] {
  const targetBase = entry.baseNameRo;
  return LESSON_SUMMARIES.filter((ls) => {
    const allKeys = [...ls.muscles, ...ls.bones];
    return allKeys.some((k) => {
      if (k === entry.meshName) return true;
      const other = byMeshName.get(k);
      return other && other.baseNameRo === targetBase;
    });
  });
}
