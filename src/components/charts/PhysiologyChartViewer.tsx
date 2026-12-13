'use client';

import { useMemo, useState } from 'react';

export interface ChartJsDataset {
  type?: 'line' | 'bar';
  label: string;
  data: Array<number | null>;
  borderColor?: string;
  backgroundColor?: string;
  borderDash?: number[];
  yAxisID?: string;
}

export interface SomaChartJson {
  chartId: string;
  title: string;
  moduleReference?: string;
  sources?: string[];
  chartJs: {
    type: 'line' | 'bar';
    data: {
      labels: string[];
      datasets: ChartJsDataset[];
    };
    options?: {
      scales?: {
        x?: { title?: { text?: string } };
        y?: { min?: number; max?: number; title?: { text?: string } };
        y1?: { min?: number; max?: number; title?: { text?: string } };
      };
    };
  };
}

interface PhysiologyChartViewerProps {
  chart: SomaChartJson;
}

export function PhysiologyChartViewer({ chart }: PhysiologyChartViewerProps) {
  const { labels, datasets } = chart.chartJs.data;
  const scales = chart.chartJs.options?.scales;
  const hasY1 = Boolean(scales?.y1);

  const [hiddenIndices, setHiddenIndices] = useState<number[]>([]);
  const [hoverIdx, setHoverIdx] = useState<number>(Math.floor(labels.length / 2));

  const yMin = scales?.y?.min ?? 0;
  const yMax = scales?.y?.max ?? 140;
  const y1Min = scales?.y1?.min ?? 0;
  const y1Max = scales?.y1?.max ?? 110;

  const W = 820;
  const H = 330;
  const padL = 56;
  const padR = hasY1 ? 56 : 24;
  const padT = 22;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xFor = (i: number) =>
    labels.length <= 1 ? padL + plotW / 2 : padL + (i / (labels.length - 1)) * plotW;

  const yFor = (val: number, axisId?: string) => {
    const min = axisId === 'y1' ? y1Min : yMin;
    const max = axisId === 'y1' ? y1Max : yMax;
    const clamped = Math.max(min, Math.min(max, val));
    return padT + plotH - ((clamped - min) / (max - min || 1)) * plotH;
  };

  const toggleSeries = (idx: number) => {
    setHiddenIndices((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const yTicks = useMemo(() => {
    const out: number[] = [];
    for (let k = 0; k <= 4; k++) {
      out.push(Math.round(yMin + ((yMax - yMin) * k) / 4));
    }
    return out;
  }, [yMin, yMax]);

  const barSeries = datasets
    .map((ds, idx) => ({ ds, idx }))
    .filter(({ ds, idx }) => (ds.type === 'bar' || chart.chartJs.type === 'bar') && ds.type !== 'line' && !hiddenIndices.includes(idx));

  return (
    <div className="my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="m-0 text-sm font-bold text-slate-900 dark:text-slate-100">{chart.title}</h4>
          {chart.sources && chart.sources[0] && (
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Sursă: {chart.sources[0]}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {datasets.map((ds, idx) => {
            const hidden = hiddenIndices.includes(idx);
            const color = ds.borderColor || '#38bdf8';
            return (
              <button
                key={ds.label}
                type="button"
                onClick={() => toggleSeries(idx)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-opacity ${
                  hidden
                    ? 'opacity-40 border-slate-300 dark:border-slate-700'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="truncate max-w-[190px]">{ds.label.split(' (')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block rounded-xl bg-slate-50/70 dark:bg-[#0b1120] border border-slate-200/80 dark:border-slate-800"
        role="img"
        aria-label={chart.title}
      >
        {/* Horizontal Grid & Left Y Ticks */}
        {yTicks.map((tv) => {
          const py = yFor(tv, 'y');
          return (
            <g key={tv}>
              <line x1={padL} y1={py} x2={W - padR} y2={py} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth={1} />
              <text x={padL - 8} y={py + 4} textAnchor="end" fontSize={10} className="fill-slate-500 font-mono">
                {tv}
              </text>
            </g>
          );
        })}

        {/* Bar Datasets (if mixed bar/line chart like intensity-zones-1rm.json) */}
        {barSeries.map(({ ds, idx }, bPos) => {
          const stepW = plotW / labels.length;
          const barW = Math.min(22, (stepW * 0.68) / Math.max(1, barSeries.length));
          const color = ds.borderColor || '#0284c7';
          return (
            <g key={idx}>
              {ds.data.map((val, i) => {
                if (val === null || val === undefined) return null;
                const cx = xFor(i);
                const offset = (bPos - (barSeries.length - 1) / 2) * (barW + 2);
                const topY = yFor(val, ds.yAxisID);
                const h = padT + plotH - topY;
                return (
                  <rect
                    key={i}
                    x={cx + offset - barW / 2}
                    y={topY}
                    width={barW}
                    height={Math.max(1, h)}
                    rx={3}
                    fill={color}
                    fillOpacity={0.72}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Line Datasets */}
        {datasets.map((ds, idx) => {
          if (hiddenIndices.includes(idx)) return null;
          const isBar = (ds.type === 'bar' || chart.chartJs.type === 'bar') && ds.type !== 'line';
          if (isBar) return null;

          const color = ds.borderColor || '#38bdf8';
          const pts: Array<{ x: number; y: number; val: number; i: number }> = [];
          ds.data.forEach((v, i) => {
            if (typeof v === 'number') {
              pts.push({ x: xFor(i), y: yFor(v, ds.yAxisID), val: v, i });
            }
          });
          if (!pts.length) return null;

          const pathD = pts.map((p, k) => `${k === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

          return (
            <g key={idx}>
              <path
                d={pathD}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeDasharray={ds.borderDash ? ds.borderDash.join(' ') : undefined}
              />
              {pts.map((p) => (
                <circle
                  key={p.i}
                  cx={p.x}
                  cy={p.y}
                  r={p.i === hoverIdx ? 5.5 : 3.2}
                  fill={color}
                  stroke="#0b1120"
                  strokeWidth={1.2}
                />
              ))}
            </g>
          );
        })}

        {/* Hover Vertical Crosshair & Interactive Hit Columns */}
        <line
          x1={xFor(hoverIdx)}
          y1={padT}
          x2={xFor(hoverIdx)}
          y2={padT + plotH}
          stroke="#38bdf8"
          strokeOpacity={0.45}
          strokeDasharray="3 3"
          strokeWidth={1.5}
        />

        {labels.map((lbl, i) => {
          const cx = xFor(i);
          const colW = plotW / Math.max(1, labels.length);
          const showTick = labels.length <= 12 || i % 2 === 0 || i === labels.length - 1;
          return (
            <g key={lbl + i}>
              {showTick && (
                <text
                  x={cx}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fontSize={9.6}
                  className="fill-slate-500 dark:fill-slate-400 font-mono"
                >
                  {lbl.length > 14 ? `${lbl.slice(0, 13)}…` : lbl}
                </text>
              )}
              <rect
                x={cx - colW / 2}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
              />
            </g>
          );
        })}

        {/* Axis Titles */}
        {scales?.x?.title?.text && (
          <text x={padL + plotW / 2} y={H - 8} textAnchor="middle" fontSize={10.5} className="fill-slate-500 font-semibold">
            {scales.x.title.text}
          </text>
        )}
      </svg>

      {/* Active Point Readout Bar */}
      <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 px-3 py-2 text-xs">
        <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
          Punct selectat: {labels[hoverIdx]}
        </span>
        {datasets.map((ds, idx) => {
          if (hiddenIndices.includes(idx)) return null;
          const val = ds.data[hoverIdx];
          if (val === null || val === undefined) return null;
          return (
            <span key={ds.label} className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ds.borderColor || '#38bdf8' }} />
              <span>{ds.label.split(' (')[0]}:</span>
              <strong className="font-mono">{val}</strong>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default PhysiologyChartViewer;
