import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const glossaryPath = path.join(root, 'src', 'data', 'glossary.json');
const catalogPath = path.join(root, 'src', 'data', 'anatomy-catalog.json');
const lessonsDir = path.join(root, 'src', 'content', 'lessons');

const errors = [];

// 1. Validate glossary.json structure & 3D mesh references
const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const allCatalogMeshes = new Set([
  ...Object.keys(catalog.muscles || {}),
  ...Object.keys(catalog.bones || {}),
  ...Object.keys(catalog.other || {}),
]);

const ALLOWED_CATEGORIES = new Set([
  'directii_si_plane',
  'miscari_articulare',
  'anatomie_musculo_scheletala',
  'fiziologie_si_metabolism',
  'biomecanica_si_metodica',
]);

if (glossary.length < 80 || glossary.length > 120) {
  errors.push(`glossary.json term count (${glossary.length}) outside required 80..120 range`);
}

const validIds = new Set();
for (const entry of glossary) {
  if (!entry.id || validIds.has(entry.id)) {
    errors.push(`Duplicate or missing glossary id: ${entry.id}`);
  }
  validIds.add(entry.id);

  if (!ALLOWED_CATEGORIES.has(entry.category)) {
    errors.push(`Invalid category "${entry.category}" on ${entry.id}`);
  }
  if (!entry.term || !entry.definition || !entry.gymTranslation) {
    errors.push(`Missing required text fields on ${entry.id}`);
  }
  for (const mesh of entry.relatedMeshNames || []) {
    if (!allCatalogMeshes.has(mesh)) {
      errors.push(`Invalid meshName "${mesh}" on glossary item ${entry.id}`);
    }
  }
}

// 2. Validate all MDX lessons (00..12) + pages/bibliografie.mdx
const lessonFiles = fs
  .readdirSync(lessonsDir)
  .filter((f) => f.endsWith('.mdx'))
  .sort();

let totalTermsWrapped = 0;

for (const file of lessonFiles) {
  const fullPath = path.join(lessonsDir, file);
  const raw = fs.readFileSync(fullPath, 'utf8');

  const fm = raw.match(/^(---\r?\n[\s\S]*?\r?\n---\r?\n)([\s\S]*)$/);
  if (!fm) {
    errors.push(`${file}: invalid YAML frontmatter block`);
    continue;
  }

  const frontmatter = fm[1];
  const body = fm[2];

  if (frontmatter.includes('<Term')) {
    errors.push(`${file}: <Term> found inside YAML frontmatter`);
  }

  // Check balanced <Term> opening and closing tags & no nesting
  if (/<Term\b[^>]*>(?:(?!<\/Term>)[\s\S])*<Term\b/.test(body)) {
    errors.push(`${file}: nested <Term> detected`);
  }

  const openTags = (body.match(/<Term\s+id="[^"]+">/g) || []).length;
  const closeTags = (body.match(/<\/Term>/g) || []).length;
  if (openTags !== closeTags) {
    errors.push(`${file}: unbalanced <Term> (${openTags}) vs </Term> (${closeTags})`);
  }

  const lines = body.split('\n');
  let inFence = false;
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence && line.includes('<Term')) {
      errors.push(`${file}:L${idx + 1}: <Term> inside fenced code block`);
    }
    if (/^\s*#{1,6}\s+/.test(line) && line.includes('<Term')) {
      errors.push(`${file}:L${idx + 1}: <Term> inside Markdown heading`);
    }
    const inlineCodes = line.match(/`[^`\n]+`/g) || [];
    for (const ic of inlineCodes) {
      if (ic.includes('<Term') || ic.includes('</Term>')) {
        errors.push(`${file}:L${idx + 1}: <Term> inside inline code span`);
      }
    }
  }

  const seenIds = new Set();
  const termRegex = /<Term\s+id="([^"]+)">([\s\S]*?)<\/Term>/g;
  let m;
  while ((m = termRegex.exec(body)) !== null) {
    const id = m[1];
    const inner = m[2];
    if (!validIds.has(id)) {
      errors.push(`${file}: unknown glossary id "${id}"`);
    }
    if (seenIds.has(id)) {
      errors.push(`${file}: duplicate <Term id="${id}"> (only first occurrence allowed)`);
    }
    if (!inner || /[*`|<>]/.test(inner)) {
      errors.push(`${file}: <Term id="${id}"> crosses Markdown/JSX token boundary: "${inner}"`);
    }
    seenIds.add(id);
    totalTermsWrapped += 1;
  }
}

if (errors.length > 0) {
  console.error('[SomaLab Validation FAILED]:');
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

console.log(
  `[SomaLab Validation OK] Verified ${glossary.length} glossary entries, ${lessonFiles.length} MDX lessons, and ${totalTermsWrapped} clean first-occurrence <Term> links with 0 errors.`
);
