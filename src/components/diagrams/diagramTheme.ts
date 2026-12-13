export type DiagramThemeMode = 'auto' | 'light' | 'dark';

export interface BaseDiagramProps {
  /** Force 'light' or 'dark', or leave 'auto' to follow .dark / [data-theme="dark"] / prefers-color-scheme */
  theme?: DiagramThemeMode;
  /** Optional CSS class on outer container */
  className?: string;
  /** Optional callback fired with exact meshName keys from src/data/anatomy-catalog.json for 3D viewer sync */
  onSelectMeshes3D?: (meshNames: string[], labelRo: string) => void;
}

/**
 * Self-contained responsive CSS variables supporting Light & Dark modes
 * via OS media query, Tailwind `.dark`, `[data-theme="dark"]`, or explicit `data-sl-theme` attribute.
 */
export const DIAGRAM_THEME_CSS = `
.sl-diagram-root {
  --sl-bg: #f8fafc;
  --sl-surface: #ffffff;
  --sl-surface-alt: #f1f5f9;
  --sl-border: #cbd5e1;
  --sl-border-strong: #94a3b8;
  --sl-text: #0f172a;
  --sl-muted: #475569;
  --sl-grid: #e2e8f0;
  --sl-bone-fill: #efe9dc;
  --sl-bone-stroke: #475569;
  --sl-bone-highlight: #0284c7;
  --sl-muscle-fill: #dc2626;
  --sl-muscle-stroke: #7f1d1d;
  --sl-muscle-dim: #fca5a5;
  --sl-silhouette: #e2e8f0;
  --sl-silhouette-stroke: #94a3b8;
  --sl-cyan: #0284c7;
  --sl-cyan-soft: rgba(2, 132, 199, 0.14);
  --sl-emerald: #059669;
  --sl-emerald-soft: rgba(5, 150, 105, 0.14);
  --sl-amber: #d97706;
  --sl-amber-soft: rgba(217, 119, 6, 0.15);
  --sl-violet: #7c3aed;
  --sl-violet-soft: rgba(124, 58, 237, 0.14);
  --sl-rose: #e11d48;
  --sl-rose-soft: rgba(225, 29, 72, 0.14);

  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--sl-bg);
  color: var(--sl-text);
  border: 1px solid var(--sl-border);
  border-radius: 14px;
  padding: 16px;
  box-sizing: border-box;
  width: 100%;
}

@media (prefers-color-scheme: dark) {
  .sl-diagram-root[data-sl-theme="auto"] {
    --sl-bg: #0b1120;
    --sl-surface: #111827;
    --sl-surface-alt: #1e293b;
    --sl-border: #334155;
    --sl-border-strong: #64748b;
    --sl-text: #f1f5f9;
    --sl-muted: #94a3b8;
    --sl-grid: #1e293b;
    --sl-bone-fill: #d6d3c9;
    --sl-bone-stroke: #475569;
    --sl-bone-highlight: #38bdf8;
    --sl-muscle-fill: #ef4444;
    --sl-muscle-stroke: #fecaca;
    --sl-muscle-dim: #7f1d1d;
    --sl-silhouette: #1e293b;
    --sl-silhouette-stroke: #475569;
    --sl-cyan: #38bdf8;
    --sl-cyan-soft: rgba(56, 189, 248, 0.16);
    --sl-emerald: #34d399;
    --sl-emerald-soft: rgba(52, 211, 153, 0.16);
    --sl-amber: #fbbf24;
    --sl-amber-soft: rgba(251, 191, 36, 0.16);
    --sl-violet: #a78bfa;
    --sl-violet-soft: rgba(167, 139, 250, 0.16);
    --sl-rose: #fb7185;
    --sl-rose-soft: rgba(251, 113, 133, 0.16);
  }
}

.dark .sl-diagram-root[data-sl-theme="auto"],
[data-theme="dark"] .sl-diagram-root[data-sl-theme="auto"],
.sl-diagram-root[data-sl-theme="dark"] {
  --sl-bg: #0b1120;
  --sl-surface: #111827;
  --sl-surface-alt: #1e293b;
  --sl-border: #334155;
  --sl-border-strong: #64748b;
  --sl-text: #f1f5f9;
  --sl-muted: #94a3b8;
  --sl-grid: #1e293b;
  --sl-bone-fill: #d6d3c9;
  --sl-bone-stroke: #475569;
  --sl-bone-highlight: #38bdf8;
  --sl-muscle-fill: #ef4444;
  --sl-muscle-stroke: #fecaca;
  --sl-muscle-dim: #7f1d1d;
  --sl-silhouette: #1e293b;
  --sl-silhouette-stroke: #475569;
  --sl-cyan: #38bdf8;
  --sl-cyan-soft: rgba(56, 189, 248, 0.16);
  --sl-emerald: #34d399;
  --sl-emerald-soft: rgba(52, 211, 153, 0.16);
  --sl-amber: #fbbf24;
  --sl-amber-soft: rgba(251, 191, 36, 0.16);
  --sl-violet: #a78bfa;
  --sl-violet-soft: rgba(167, 139, 250, 0.16);
  --sl-rose: #fb7185;
  --sl-rose-soft: rgba(251, 113, 133, 0.16);
}

.sl-diagram-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.sl-diagram-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.sl-diagram-subtitle {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: var(--sl-muted);
}

.sl-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.sl-btn {
  appearance: none;
  border: 1px solid var(--sl-border);
  background: var(--sl-surface);
  color: var(--sl-text);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.sl-btn:hover {
  border-color: var(--sl-cyan);
}

.sl-btn[data-active="true"] {
  background: var(--sl-cyan-soft);
  border-color: var(--sl-cyan);
  color: var(--sl-cyan);
}

.sl-input {
  border: 1px solid var(--sl-border);
  background: var(--sl-surface);
  color: var(--sl-text);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 0.78rem;
  outline: none;
}

.sl-input:focus {
  border-color: var(--sl-cyan);
}

.sl-svg-stage {
  width: 100%;
  height: auto;
  display: block;
  background: var(--sl-surface);
  border: 1px solid var(--sl-border);
  border-radius: 10px;
}

.sl-inspector {
  margin-top: 12px;
  padding: 12px 14px;
  background: var(--sl-surface);
  border: 1px solid var(--sl-border);
  border-radius: 10px;
  font-size: 0.83rem;
  line-height: 1.45;
}

.sl-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  margin-right: 6px;
}
`;
