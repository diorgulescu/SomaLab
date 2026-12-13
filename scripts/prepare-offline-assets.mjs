import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

// 1. Ensure public/.nojekyll exists so GitHub Pages serves `/_astro/*` bundles properly
fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', '.nojekyll'), '', 'utf8');

// 2. Copy local Draco WASM/JS decoders from `three` into `public/draco/` for 100% offline WebGL decompression
const dracoSrc = path.join(root, 'node_modules', 'three', 'examples', 'jsm', 'libs', 'draco', 'gltf');
const dracoDest = path.join(root, 'public', 'draco');
if (fs.existsSync(dracoSrc)) {
  fs.mkdirSync(dracoDest, { recursive: true });
  for (const file of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
    const srcFile = path.join(dracoSrc, file);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(dracoDest, file));
    }
  }
  console.log('[SomaLab] Copied local Draco WASM/JS decoders to public/draco/');
}

// 3. Build deterministic client-side offline search index (`src/data/search-index.json`)
const lessonsDir = path.join(root, 'src', 'content', 'lessons');
const catalogPath = path.join(root, 'src', 'data', 'anatomy-catalog.json');
const casesPath = path.join(root, 'src', 'data', 'assessments', 'practical-cases.json');

const searchEntries = [];

// Index all 12 MDX lessons & their H2/H3 sections
if (fs.existsSync(lessonsDir)) {
  const mdxFiles = fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.mdx')).sort();
  for (const file of mdxFiles) {
    const slug = file.replace(/\.mdx$/, '');
    const raw = fs.readFileSync(path.join(lessonsDir, file), 'utf8');
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!fmMatch) continue;
    const yaml = fmMatch[1];
    const body = fmMatch[2];

    const title = (yaml.match(/^title:\s*"(.*)"/m) || [])[1] || slug;
    const modNum = Number((yaml.match(/^moduleNumber:\s*(\d+)/m) || [])[1] || 0);
    const ancComp = (yaml.match(/^ancCompetency:\s*"(.*)"/m) || [])[1] || '';

    const plainSnippet = body
      .replace(/^import\s+.*$/gm, ' ')
      .replace(/<\/?Term[^>]*>/g, '')
      .replace(/<\/?(PracticeBridge|SafetyAlert|GlossaryExplorer)[^>]*>/g, ' ')
      .replace(/[#|*`>-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 360);

    searchEntries.push({
      id: `lesson-${slug}`,
      kind: 'lectie',
      badge: `Modulul ${String(modNum).padStart(2, '0')}`,
      title,
      subtitle: ancComp,
      keywords: plainSnippet,
      href: `lectii/${slug}/`,
    });

    // Also index major ### subsections for deep technical lookup
    const headingRegex = /^###\s+(.+)$/gm;
    let hm;
    while ((hm = headingRegex.exec(body)) !== null) {
      const hTitle = hm[1].replace(/`/g, '').trim();
      searchEntries.push({
        id: `sec-${slug}-${searchEntries.length}`,
        kind: 'sectiune',
        badge: `M${String(modNum).padStart(2, '0')} • Secțiune`,
        title: hTitle,
        subtitle: title,
        keywords: `${hTitle} ${title}`,
        href: `lectii/${slug}/`,
      });
    }
  }
}

// Index unique 3D muscles & bones from anatomy-catalog.json
if (fs.existsSync(catalogPath)) {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const seenBase = new Set();

  for (const [groupKey, kindLabel] of [
    ['muscles', 'Mușchi 3D'],
    ['bones', 'Os 3D'],
  ]) {
    const dict = catalog[groupKey] || {};
    for (const item of Object.values(dict)) {
      const dedupKey = `${groupKey}:${item.baseNameRo || item.nameRo}`;
      if (seenBase.has(dedupKey)) continue;
      seenBase.add(dedupKey);
      searchEntries.push({
        id: `3d-${item.meshName}`,
        kind: 'atlas3d',
        badge: `${kindLabel} • ${item.region}`,
        title: item.baseNameRo || item.nameRo,
        subtitle: `${item.nameLatin || ''} / ${item.nameEn || ''}`,
        keywords: `${item.meshName} ${item.nameRo} ${item.nameLatin} ${item.nameEn} ${item.region} ${item.subRegion || ''}`,
        href: `atlas/?mesh=${encodeURIComponent(item.meshName)}`,
      });
    }
  }
}

// Index the 12 practical case studies
if (fs.existsSync(casesPath)) {
  const casesData = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  for (const c of casesData.cases || []) {
    searchEntries.push({
      id: `case-${c.id}`,
      kind: 'caz',
      badge: `Studiu de Caz #${c.caseNumber}`,
      title: c.title,
      subtitle: `${c.clientProfile.nameAndAge} — ${c.clientProfile.primaryGoal}`,
      keywords: `${c.title} ${c.clientProfile.parqAndMedicalNotes} ${c.clientProfile.mobilityAndPostureFindings}`,
      href: `cazuri-practice/?case=${encodeURIComponent(c.id)}`,
    });
  }
}

// Index glossary terms from src/data/glossary.json
const glossaryPath = path.join(root, 'src', 'data', 'glossary.json');
if (fs.existsSync(glossaryPath)) {
  const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
  for (const g of glossary) {
    searchEntries.push({
      id: `glossary-${g.id}`,
      kind: 'sectiune',
      badge: 'M00 • Glosar Anatomic',
      title: g.term,
      subtitle: g.gymTranslation.slice(0, 140),
      keywords: `${g.term} ${g.definition} ${g.gymTranslation} ${g.category}`,
      href: `lectii/00-glosar-si-limbaj-anatomic/?term=${encodeURIComponent(g.id)}`,
    });
  }
}

const outSearchPath = path.join(root, 'src', 'data', 'search-index.json');
fs.writeFileSync(outSearchPath, JSON.stringify(searchEntries, null, 2) + '\n', 'utf8');
console.log(`[SomaLab] Generated client search index (${searchEntries.length} items) at src/data/search-index.json`);
