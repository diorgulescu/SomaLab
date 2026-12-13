import type { ReactNode } from 'react';

export interface TermProps {
  id: string;
  children: ReactNode;
}

export function Term({ id, children }: TermProps) {
  return (
    <span
      data-glossary-term={id}
      tabIndex={0}
      role="button"
      aria-haspopup="dialog"
      className="soma-term inline cursor-help border-b border-dashed border-sky-500/85 dark:border-sky-400/80 text-sky-900 dark:text-sky-200 hover:bg-sky-500/15 focus:bg-sky-500/20 focus:outline-none rounded-sm px-0.5 transition-colors"
    >
      {children}
    </span>
  );
}

export default Term;
