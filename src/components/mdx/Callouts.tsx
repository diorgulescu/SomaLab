import React from 'react';

export interface CalloutProps {
  title?: string;
  children: React.ReactNode;
}

export function PracticeBridge({ title, children }: CalloutProps) {
  return (
    <aside className="not-prose my-7 rounded-xl border border-emerald-500/40 bg-emerald-500/[0.07] dark:bg-emerald-500/[0.08] p-5 shadow-sm">
      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          PracticeBridge • Sală → Știință
        </span>
        {title && (
          <h4 className="m-0 text-sm font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h4>
        )}
      </div>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200 [&_strong]:font-semibold [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_code]:rounded [&_code]:bg-emerald-950/10 dark:[&_code]:bg-slate-900/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-emerald-800 dark:[&_code]:text-emerald-300 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
        {children}
      </div>
    </aside>
  );
}

export function SafetyAlert({ title, children }: CalloutProps) {
  return (
    <aside className="not-prose my-7 rounded-xl border border-rose-500/45 bg-rose-500/[0.07] dark:bg-rose-500/[0.09] p-5 shadow-sm">
      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-md bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
          SafetyAlert • Red Flags &amp; Limite Legale ANC
        </span>
        {title && (
          <h4 className="m-0 text-sm font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h4>
        )}
      </div>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200 [&_strong]:font-semibold [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_code]:rounded [&_code]:bg-rose-950/10 dark:[&_code]:bg-slate-900/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-rose-800 dark:[&_code]:text-rose-300 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5">
        {children}
      </div>
    </aside>
  );
}
