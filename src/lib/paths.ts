/**
 * Resolves relative app paths safely under both root ('/') and GitHub Pages subpath ('/SomaLab/').
 */
export function getBaseUrl(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function withBase(relativePath: string): string {
  const base = getBaseUrl();
  const clean = relativePath.replace(/^\/+/, '');
  return `${base}${clean}`;
}
