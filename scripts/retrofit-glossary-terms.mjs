import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const glossaryPath = path.join(root, 'src', 'data', 'glossary.json');
const lessonsDir = path.join(root, 'src', 'content', 'lessons');

const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
const validGlossaryIds = new Set(glossary.map((g) => g.id));

/**
 * Curated surface-form dictionary mapping each glossary `id` to exact Romanian
 * canonical and inflected forms appearing in lessons 01..12, avoiding ambiguous everyday words.
 */
const EXTRA_VARIANTS_BY_ID = {
  'pozitia-anatomica': [
    'poziția anatomică de referință',
    'poziției anatomice de referință',
    'poziția anatomică',
    'poziției anatomice',
    'ortostatism',
  ],
  'anterior-posterior': ['antero-posterior', 'anterior', 'anterioară', 'posterior', 'posterioară'],
  'superior-inferior': ['cranio-caudal', 'superior', 'superioară', 'inferior', 'inferioară'],
  'medial-lateral': ['medial', 'medială', 'lateral', 'laterală'],
  'proximal-distal': ['proximal', 'proximală', 'distal', 'distală'],
  'superficial-profund': ['superficial', 'superficiali', 'superficială', 'profund', 'profunzi', 'profundă'],
  'ipsilateral-contralateral': ['ipsilateral', 'ipsilaterală', 'contralateral', 'contralaterală'],
  'unilateral-bilateral': ['unilateral', 'unilaterale', 'unilaterală', 'bilateral', 'bilaterale', 'bilaterală'],
  'axial-apendicular': ['scheletul axial', 'scheletului axial', 'scheletul apendicular', 'scheletului apendicular'],
  'planul-sagital': ['planul sagital', 'plan sagital', 'planului sagital', 'medio-sagital'],
  'planul-frontal': ['planul frontal', 'plan frontal', 'planului frontal', 'plan coronal'],
  'planul-transvers': ['planul transvers', 'plan transvers', 'planului transvers', 'plan orizontal'],
  'axa-medio-laterala': ['axa medio-laterală', 'axei medio-laterale', 'axa transversală', 'ax transversal'],
  'axa-antero-posterioara': ['axa antero-posterioară', 'axei antero-posterioare', 'axa sagitală'],
  'axa-longitudinala': ['axa longitudinală', 'axei longitudinale', 'ax longitudinal'],
  'planul-scapular': ['planul scapular', 'plan scapular', 'scaption'],
  'decubit-dorsal-ventral': ['decubit dorsal', 'decubit ventral'],
  'palmar-plantar-dorsal': ['fascia plantară', 'aponevroza plantară', 'fața palmară', 'fața plantară'],

  flexie: ['flexia', 'flexie', 'flexiei'],
  'extensie-hiperextensie': ['hiperextensie', 'hiperextensia', 'extensia', 'extensie', 'extensiei'],
  abductie: ['abducția', 'abducție', 'abducției'],
  adductie: ['adducția', 'adducție', 'adducției'],
  'abductie-adductie-orizontala': [
    'adducție orizontală',
    'adducția orizontală',
    'abducție orizontală',
    'abducția orizontală',
  ],
  'rotatie-interna-externa': [
    'rotație externă',
    'rotația externă',
    'rotație internă',
    'rotația internă',
    'rotatori externi',
    'rotatori interni',
  ],
  circumductie: ['circumducție', 'circumducția'],
  'pronatie-supinatie': ['pronație', 'pronația', 'supinație', 'supinația', 'supinată', 'pronată'],
  dorsiflexie: ['dorsiflexia', 'dorsiflexie', 'dorsiflexiei'],
  'flexie-plantara': ['flexie plantară', 'flexia plantară', 'flexiei plantare'],
  'inversie-eversie': ['inversie', 'inversia', 'eversie', 'eversia'],
  'anteversie-retroversie-pelvina': [
    'anteversie pelvină',
    'anteversia pelvină',
    'retroversie pelvină',
    'retroversia pelvină',
    'anteversie',
    'retroversie',
    'butt wink',
  ],
  'elevatie-depresie-scapulara': [
    'elevație scapulară',
    'depresie scapulară',
    'elevația scapulei',
    'depresia scapulei',
  ],
  'protractie-retractie-scapulara': [
    'retracție scapulară',
    'retracția scapulară',
    'protracție scapulară',
    'protracția scapulară',
    'retracția omoplaților',
    'protracția omoplaților',
  ],
  'rotatie-superioara-inferioara-scapula': [
    'rotație superioară',
    'rotația superioară',
    'rotație inferioară',
    'rotația inferioară',
  ],
  'inclinare-laterala': ['înclinare laterală', 'înclinarea laterală', 'lateroflexie', 'anti-înclinare laterală'],
  'rotatie-axiala-coloana': ['rotație axială', 'rotația axială', 'anti-rotație'],
  'opozitie-repozitie-police': ['opoziția policelui', 'opoziție'],
  'deviatie-radiala-ulnara': ['deviație radială', 'deviație ulnară'],
  'nutatie-contranutatie': ['nutație', 'nutația', 'contranutație'],
  'valgus-varus': ['valgus dinamic', 'genu valgum', 'genu varum', 'valgus', 'varus'],

  'origine-musculara': ['originea musculară', 'origine musculară', 'originea'],
  'insertie-musculara': ['inserția musculară', 'inserție musculară', 'inserția', 'inserție'],
  'tendon-aponevroza': ['aponevroză', 'aponevroza', 'tendoanele', 'tendoane', 'tendonul', 'tendon'],
  ligament: ['ligamentele', 'ligamente', 'ligamentul', 'ligament'],
  'fascie-miofascie': ['miofascial', 'miofascială', 'fascia toraco-lombară', 'epimisium', 'fascia', 'fascie'],
  'cartilaj-articular-hialin': [
    'cartilajul articular hialin',
    'cartilaj articular hialin',
    'cartilajul hialin',
    'cartilaj hialin',
    'cartilajul articular',
  ],
  'fibrocartilaj-menisc-disc': [
    'discurile intervertebrale',
    'discul intervertebral',
    'disc intervertebral',
    'fibrocartilaj',
    'meniscurile',
    'menisc',
  ],
  'articulatie-sinoviala-diartroza': [
    'diartrozelor sinoviale',
    'articulațiile sinoviale',
    'articulație sinovială',
    'diartroze',
    'diartroză',
  ],
  'bursa-sinoviala': ['bursa subacromială', 'bursă sinovială', 'burse sinoviale', 'bursită'],
  sarcomer: ['sarcomerului', 'sarcomerelor', 'sarcomerogeneză', 'sarcomerele', 'sarcomere', 'sarcomer'],
  'miofibrile-actina-miozina': ['miofibrilele', 'miofibrile', 'actomiozinice', 'miozină', 'miozina', 'actină', 'actina'],
  'fibre-musculare-tip-i-si-ii': ['fibrele Tip I', 'fibre Tip I', 'fibrele Tip II', 'fibre Tip II', 'Tip IIa', 'Tip IIx'],
  'agonist-motor-primar': ['agonistul', 'agoniști', 'agonist', 'motor primar'],
  antagonist: ['antagonistul', 'antagoniști', 'antagonist'],
  sinergist: ['sinergiști', 'sinergistul', 'sinergist'],
  'stabilizator-fixator': ['stabilizatori', 'stabilizator', 'fixatori', 'fixator'],
  'muschi-mono-vs-biarticular': ['biarticulari', 'biarticular', 'monoarticulari', 'monoarticular'],
  'coafa-rotatorilor': ['coafa rotatorilor', 'coafei rotatorilor', 'manșeta rotatorilor'],
  'cilindrul-core-pressione-intraabdominala': [
    'presiunea intra-abdominală',
    'presiunii intra-abdominale',
    'bracing',
  ],
  'cifoza-lordoza-scolioza': ['hipercifoză', 'hiperlordoză', 'lordoză', 'lordoza', 'cifoză', 'cifoza', 'scolioză', 'scolioza'],
  'osteoblast-osteocit-osteoclast': [
    'Legea lui Wolff',
    'Legii lui Wolff',
    'remodelare osoasă',
    'osteoblaste',
    'osteoclaste',
    'osteocite',
  ],
  'unghi-penatie': ['unghi de penație', 'unghiul de penație', 'multipenat', 'penat', 'fusiform'],

  'atp-adenozin-trifosfat': ['adenozin-trifosfatul', 'adenozin trifosfat', 'hidroliza ATP'],
  'fosfocreatina-sistem-atp-cp': ['fosfocreatină', 'fosfocreatina', 'sistemul fosfagenelor', 'sistemul fosfagen', 'creatinkinaza'],
  'glicoliza-anaeroba-aeroba': ['glicoliza anaerobă', 'glicoliză anaerobă', 'glicoliză rapidă', 'glicoliza', 'glicoliză'],
  'lactat-vs-acid-lactic': ['Naveta Lactatului', 'Lactate Shuttle', 'anion lactat', 'lactatul', 'lactat'],
  'glicogen-muscular-hepatic': ['glicogenul intramuscular', 'glicogenului muscular', 'glicogenul', 'glicogen'],
  'ciclul-krebs': ['Ciclul Krebs', 'ciclul Krebs', 'ciclului Krebs', 'ciclul acidului citric'],
  'fosforilare-oxidativa': ['fosforilarea oxidativă', 'fosforilare oxidativă'],
  'beta-oxidare-lipoliza': ['beta-oxidarea', 'beta-oxidare', 'lipoliza', 'lipoliză'],
  'gluconeogeneza-ciclul-cori': ['Ciclul Cori', 'ciclul Cori', 'gluconeogeneza', 'gluconeogeneză'],
  'vo2max-consum-maxim-oxigen': ['consumul maxim de oxigen', 'VO₂max', 'VO2max'],
  'prag-lactat-lt1-lt2': ['pragul lactat', 'prag ventilator', 'pragul ventilator', 'MLSS', 'OBLA'],
  'epoc-datoria-de-oxigen': ['datorie de oxigen', 'datoria de oxigen', 'EPOC'],
  'unitate-motorie': ['unitățile motorii', 'unități motorii', 'unitatea motorie', 'unitate motorie'],
  'principiul-marimii-henneman': ['principiul mărimii al lui Henneman', 'principiul mărimii', 'Henneman'],
  'frecventa-descarcare-rate-coding': ['rate coding', 'codarea frecvenței', 'tetanos complet'],
  'fus-neuromuscular-reflex-miotatic': ['fusul neuromuscular', 'fusuri neuromusculare', 'fus neuromuscular', 'reflexul miotatic', 'reflex miotatic'],
  'organ-tendinos-golgi': ['organul tendinos Golgi', 'organele tendinoase Golgi', 'inhibiție autogenă', 'inhibiția autogenă'],
  'hipertrofie-miofibrilară-vs-sarcoplasmatică': [],
  'hipertrofie-miofibrilara-vs-sarcoplasmatica': [
    'hipertrofie miofibrilară',
    'hipertrofia miofibrilară',
    'hipertrofie sarcoplasmatică',
    'forță miofibrilară',
  ],
  'celule-satelit-mionuclei': ['celulele satelit', 'celule satelit', 'domeniu mionuclear'],
  'debit-cardiac-volum-bataie': ['debitul cardiac', 'debit cardiac', 'volumul-bătaie', 'volum-bătaie'],
  'manevra-valsalva-tensiune-arteriala': ['manevra Valsalva', 'manevrei Valsalva', 'Valsalva'],
  'doms-febra-musculara': ['febra musculară cu debut întârziat', 'febra musculară', 'DOMS'],

  'brat-al-momentului': ['brațul momentului', 'braț al momentului', 'brațul forței', 'brațul rezistenței'],
  'cuplu-de-forte-moment-articular': ['cuplu de forțe', 'cuplul de forțe', 'cuplu articular', 'momentul forței'],
  'parghii-biomecanice-i-ii-iii': ['pârghii de gradul', 'pârghie de gradul', 'pârghii pasive', 'pârghiile'],
  'curba-forta-rezistenta': ['profilul de rezistență', 'curba de forță'],
  'insuficienta-activa': ['insuficiența activă', 'insuficiență activă'],
  'insuficienta-pasiva': ['insuficiența pasivă', 'insuficiență pasivă'],
  'contractie-concentrica': ['contracție concentrică', 'faza concentrică', 'concentrică', 'concentric'],
  'contractie-excentrica': ['contracție excentrică', 'faza excentrică', 'excentrică', 'excentric'],
  'contractie-izometrica': ['contracție izometrică', 'izometrică', 'izometric'],
  'ciclul-intindere-scurtare-ssc': ['ciclul întindere–scurtare', 'ciclul întindere-scurtare', 'pliometrie', 'pliometric'],
  'lant-cinetic-inchis-deschis': ['lanț cinetic închis', 'lanț cinetic deschis', 'lanț închis', 'lanț deschis'],
  'ritm-scapulo-humeral': ['ritmul scapulo-humeral', 'ritm scapulo-humeral'],
  '1rm-repetare-maximala': ['repetare maximală', '1RM'],
  'rir-repetari-in-rezerva': ['repetări în rezervă', 'RIR'],
  'rpe-rata-efortului-perceput': ['efortului perceput', 'efortul perceput', 'scala Borg', 'RPE'],
  'volum-intensitate-frecventa': ['tonajul', 'tonaj', 'volumul de antrenament'],
  'tempo-executie-tut': ['timp sub tensiune', 'timpul sub tensiune', 'tempo'],
  'supracompensare-sra': ['supracompensarea', 'supracompensare', 'supercompensarea', 'supercompensare'],
  'supraincarcare-progresiva': ['supraîncărcarea progresivă', 'supraîncărcare progresivă'],
  'periodizare-macro-mezo-microciclu': ['periodizarea', 'periodizare', 'macrociclu', 'mezociclu', 'microciclu', 'deload'],
  'tensiune-mecanica-stres-metabolic': ['tensiunea mecanică', 'tensiune mecanică', 'stresul metabolic', 'stres metabolic'],
  'regresie-progresie-cueing': ['cueing', 'regresie', 'regresia'],
};

const CASE_SENSITIVE_ACRONYMS = new Set(['1RM', 'RIR', 'RPE', 'EPOC', 'DOMS', 'MLSS', 'OBLA', 'VO2max', 'VO₂max']);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build flat candidate patterns sorted longest-first so specific multi-word terms win over single words
const candidatePatterns = [];

for (const entry of glossary) {
  const id = entry.id;
  if (!validGlossaryIds.has(id)) continue;

  const withoutTrailingParen = entry.term.replace(/\s*\([^()]*\)\s*$/, '').trim();
  const baseName = withoutTrailingParen.replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim();
  const autoParts = baseName
    .split(/\s*(?:\/|vs\.|↔|—|:)\s*/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);

  const manualParts = EXTRA_VARIANTS_BY_ID[id] || [];
  const allVariants = Array.from(new Set([...manualParts, ...autoParts]));

  for (const phrase of allVariants) {
    if (!phrase || phrase.length < 3) continue;
    const isCaseSensitive = CASE_SENSITIVE_ACRONYMS.has(phrase);
    const flags = isCaseSensitive ? 'u' : 'iu';
    const regex = new RegExp(
      `(?<![\\p{L}\\p{N}_-])${escapeRegex(phrase)}(?![\\p{L}\\p{N}_-])`,
      flags
    );
    candidatePatterns.push({
      id,
      phrase,
      length: phrase.length,
      regex,
    });
  }
}

candidatePatterns.sort((a, b) => b.length - a.length);

/**
 * Splits a single eligible line into protected tokens (inline code, JSX tags, existing <Term> spans,
 * Markdown links, bold/italic markers, table pipes) vs pure plain-text segments.
 */
const PROTECTED_TOKEN_REGEX =
  /(`[^`\n]+`|<Term\b[^>]*>[\s\S]*?<\/Term>|<\/?[A-Za-z][^>\n]*>|!?\[[^\]\n]*\]\([^)\n]*\)|\*\*\*|\*\*|\*|___?|~~|\|)/g;

function wrapPlainSegment(text, wrappedIds) {
  if (!text || !text.trim()) return text;

  // Find earliest / longest match among not-yet-wrapped glossary IDs
  for (const cand of candidatePatterns) {
    if (wrappedIds.has(cand.id)) continue;
    const m = cand.regex.exec(text);
    if (!m) continue;

    const start = m.index;
    const matchedText = m[0];
    const end = start + matchedText.length;

    wrappedIds.add(cand.id);

    const before = text.slice(0, start);
    const after = text.slice(end);

    // Recursively process `before` and `after` so other distinct terms in the same paragraph can match,
    // while `matchedText` inside `<Term>` is never touched again (zero nesting!).
    return `${wrapPlainSegment(before, wrappedIds)}<Term id="${cand.id}">${matchedText}</Term>${wrapPlainSegment(after, wrappedIds)}`;
  }

  return text;
}

function processLessonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');

  // 1. Separate YAML frontmatter untouched
  const fmMatch = raw.match(/^(---\r?\n[\s\S]*?\r?\n---\r?\n)([\s\S]*)$/);
  if (!fmMatch) {
    throw new Error(`Missing valid YAML frontmatter in ${filePath}`);
  }
  const frontmatter = fmMatch[1];
  let body = fmMatch[2];

  // Idempotency: strip any pre-existing <Term id="...">...</Term> wrappers back to exact inner text first
  body = body.replace(/<Term\s+id="[^"]+">([\s\S]*?)<\/Term>/g, '$1');

  const lines = body.split('\n');
  const wrappedIds = new Set();
  let inCodeFence = false;
  let inMultiLineJsxOpenTag = false;

  const outLines = lines.map((line) => {
    const trimmed = line.trim();

    // Toggle fenced code blocks (``` ... ```)
    if (/^```/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      return line;
    }
    if (inCodeFence) return line;

    // Track multi-line JSX opening tags (e.g. <Component\n prop="val"\n>)
    if (inMultiLineJsxOpenTag) {
      if (line.includes('>')) {
        inMultiLineJsxOpenTag = false;
      }
      return line;
    }
    if (/^\s*<[A-Za-z][^>]*$/.test(line)) {
      inMultiLineJsxOpenTag = true;
      return line;
    }

    // Skip empty lines, headings (#, ##, ###...), imports/exports, HR, and markdown table separator rows
    if (
      !trimmed ||
      /^\s*#{1,6}\s+/.test(line) ||
      /^\s*(import|export)\s+/.test(line) ||
      /^\s*---+\s*$/.test(line) ||
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(line)
    ) {
      return line;
    }

    // Split line into protected tokens and pure text chunks
    const parts = line.split(PROTECTED_TOKEN_REGEX);
    const transformed = parts.map((part, idx) => {
      // Odd indices in String.prototype.split with 1 capturing group are the captured protected tokens
      if (idx % 2 === 1) return part;
      return wrapPlainSegment(part, wrappedIds);
    });

    return transformed.join('');
  });

  const updated = frontmatter + outLines.join('\n');
  fs.writeFileSync(filePath, updated, 'utf8');
  return wrappedIds.size;
}

const files = fs
  .readdirSync(lessonsDir)
  .filter((f) => f.endsWith('.mdx') && !f.startsWith('00-'))
  .sort();

let totalWrapped = 0;
for (const file of files) {
  const fullPath = path.join(lessonsDir, file);
  const count = processLessonFile(fullPath);
  totalWrapped += count;
  console.log(`[SomaLab Retrofit] ${file}: wrapped ${count} unique first-occurrence glossary terms`);
}
console.log(`[SomaLab Retrofit] Done! Total <Term> tags across ${files.length} lessons: ${totalWrapped}`);
