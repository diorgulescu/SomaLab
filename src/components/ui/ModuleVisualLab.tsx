'use client';

import { useState } from 'react';
import { Box, ChevronDown, ChevronUp, Cpu } from 'lucide-react';
import AnatomyViewer from '../three/AnatomyViewer';
import {
  AnatomicalPlanesAxesDiagram,
  BiomechanicalLeversDiagram,
  MetabolicPathwaysDiagram,
  MuscularQuizDiagram,
  MuscularSystemDiagram,
  SkeletalSystemDiagram,
} from '../diagrams';
import PhysiologyChartViewer, { type SomaChartJson } from '../charts/PhysiologyChartViewer';

import energyContinuumJson from '../../data/charts/energy-systems-continuum.json';
import forceVelocityJson from '../../data/charts/force-velocity-curve.json';
import sarcomereLengthJson from '../../data/charts/sarcomere-length-tension.json';
import intensityZonesJson from '../../data/charts/intensity-zones-1rm.json';
import supercompensationJson from '../../data/charts/supercompensation-curve.json';

interface ModuleVisualLabProps {
  moduleNumber: number;
  muscles3D: string[];
  bones3D: string[];
}

export function ModuleVisualLab({ moduleNumber, muscles3D, bones3D }: ModuleVisualLabProps) {
  const [show3D, setShow3D] = useState<boolean>(true);
  const [selectedFrom2D, setSelectedFrom2D] = useState<string | undefined>(undefined);
  const [activeTabM01, setActiveTabM01] = useState<'muscles' | 'quiz' | 'skeleton'>('muscles');

  const handleSync2Dto3D = (meshNames: string[]) => {
    if (meshNames.length > 0) {
      setSelectedFrom2D(meshNames[0]);
      setShow3D(true);
    }
  };

  return (
    <section className="my-7 space-y-6">
      {/* Collapsible 3D Anatomy Context Viewer */}
      <div className="rounded-2xl border border-sky-500/30 bg-sky-500/[0.04] p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Box className="h-4 w-4 text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-300">
              Laborator 3D Contextual — Modulul {String(moduleNumber).padStart(2, '0')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShow3D((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400"
          >
            {show3D ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Restrânge Viewer-ul 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Deschide Viewer-ul 3D ({muscles3D.length + bones3D.length} structuri)</span>
              </>
            )}
          </button>
        </div>

        {show3D && (
          <div className="mt-3">
            <AnatomyViewer
              highlightMuscles3D={muscles3D}
              highlightBones3D={bones3D}
              initialSelectedMesh={selectedFrom2D}
              heightClass="h-[440px]"
              compact
              title={`Structuri 3D Evidențiate — Modulul M${String(moduleNumber).padStart(2, '0')}`}
            />
          </div>
        )}
      </div>

      {/* Module-Specific Interactive SVG Diagrams & Physiological Charts */}
      {moduleNumber === 0 && (
        <div className="space-y-5">
          <AnatomicalPlanesAxesDiagram />
        </div>
      )}

      {moduleNumber === 1 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
              <Cpu className="h-4 w-4" />
              <span>Planșe Vectoriale Interactive (Clic pe orice reper sincronizează modelul 3D!)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTabM01('muscles')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeTabM01 === 'muscles'
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                Sistem Muscular (36)
              </button>
              <button
                type="button"
                onClick={() => setActiveTabM01('quiz')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeTabM01 === 'quiz'
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                Planșa Mută (1–10)
              </button>
              <button
                type="button"
                onClick={() => setActiveTabM01('skeleton')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeTabM01 === 'skeleton'
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                Sistemul Osos (55)
              </button>
            </div>
          </div>

          {activeTabM01 === 'muscles' && <MuscularSystemDiagram onSelectMeshes3D={handleSync2Dto3D} />}
          {activeTabM01 === 'quiz' && <MuscularQuizDiagram onSelectMeshes3D={handleSync2Dto3D} />}
          {activeTabM01 === 'skeleton' && <SkeletalSystemDiagram onSelectMeshes3D={handleSync2Dto3D} />}

          <PhysiologyChartViewer chart={sarcomereLengthJson as unknown as SomaChartJson} />
        </div>
      )}

      {moduleNumber === 2 && (
        <div className="space-y-5">
          <MetabolicPathwaysDiagram />
          <PhysiologyChartViewer chart={energyContinuumJson as unknown as SomaChartJson} />
        </div>
      )}

      {moduleNumber === 3 && (
        <div className="space-y-5">
          <PhysiologyChartViewer chart={forceVelocityJson as unknown as SomaChartJson} />
          <PhysiologyChartViewer chart={sarcomereLengthJson as unknown as SomaChartJson} />
        </div>
      )}

      {moduleNumber === 4 && (
        <div className="space-y-5">
          <AnatomicalPlanesAxesDiagram />
          <BiomechanicalLeversDiagram onSelectMeshes3D={handleSync2Dto3D} />
        </div>
      )}

      {moduleNumber === 6 && (
        <div className="space-y-5">
          <PhysiologyChartViewer chart={supercompensationJson as unknown as SomaChartJson} />
          <PhysiologyChartViewer chart={intensityZonesJson as unknown as SomaChartJson} />
        </div>
      )}

      {moduleNumber === 7 && (
        <div className="space-y-5">
          <PhysiologyChartViewer chart={intensityZonesJson as unknown as SomaChartJson} />
        </div>
      )}
    </section>
  );
}

export default ModuleVisualLab;
