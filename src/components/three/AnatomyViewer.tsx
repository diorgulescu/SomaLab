'use client';

import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Box, Eye, Layers, RotateCcw, Search, Sparkles } from 'lucide-react';
import {
  type AnatomyCatalogItem,
  getAllCatalogItems,
  getAssociatedLessonsForEntry,
  resolveCatalogEntry,
} from '../../lib/anatomyIndex';
import { withBase } from '../../lib/paths';

export type AnatomyLayerMode = 'muscles-opaque' | 'muscles-translucent' | 'skeleton-only';

export interface AnatomyViewerProps {
  /** Exact meshName keys from src/data/anatomy-catalog.json to highlight automatically (e.g. lesson frontmatter or quiz explanation) */
  highlightMuscles3D?: string[];
  /** Exact bone meshName keys from src/data/anatomy-catalog.json to highlight automatically */
  highlightBones3D?: string[];
  /** Initial layer mode */
  initialLayerMode?: AnatomyLayerMode;
  /** Optional initial selected meshName (e.g. from ?mesh= query parameter) */
  initialSelectedMesh?: string;
  /** Viewer canvas height CSS class */
  heightClass?: string;
  /** Compact layout for inline lesson / quiz panels */
  compact?: boolean;
  /** Title displayed in header */
  title?: string;
}

// Module-level GLTF template cache so switching lessons or quiz items reuses the decompressed scene instantly
let cachedSceneTemplate: THREE.Group | null = null;
let sceneLoadPromise: Promise<THREE.Group> | null = null;

function loadAnatomySceneOffline(): Promise<THREE.Group> {
  if (cachedSceneTemplate) return Promise.resolve(cachedSceneTemplate);
  if (sceneLoadPromise) return sceneLoadPromise;

  sceneLoadPromise = new Promise<THREE.Group>((resolve, reject) => {
    const dracoLoader = new DRACOLoader();
    // 100% local offline WASM Draco decoder copied into public/draco/
    dracoLoader.setDecoderPath(withBase('draco/'));

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      withBase('models/anatomy.glb'),
      (gltf) => {
        const root = gltf.scene;
        // Center and normalize model scale to ~2.1 units tall around origin (0,0,0)
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.15 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
        root.updateMatrixWorld(true);

        cachedSceneTemplate = root;
        resolve(root);
      },
      undefined,
      (err) => {
        sceneLoadPromise = null;
        reject(err);
      }
    );
  });

  return sceneLoadPromise;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  WebGLErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(err: Error): WebGLErrorBoundaryState {
    return { hasError: true, message: err?.message || 'Context WebGL indisponibil' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
          <p className="font-semibold text-rose-400">Randarea WebGL 3D nu a putut fi inițializată pe acest dispozitiv.</p>
          <p className="mt-1 opacity-80">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface SceneContentProps {
  template: THREE.Group;
  layerMode: AnatomyLayerMode;
  highlightedMusclesSet: Set<string>;
  highlightedBonesSet: Set<string>;
  selectedMeshName: string | null;
  onSelectEntry: (entry: AnatomyCatalogItem) => void;
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

function AnatomySceneContent({
  template,
  layerMode,
  highlightedMusclesSet,
  highlightedBonesSet,
  selectedMeshName,
  onSelectEntry,
  controlsRef,
}: SceneContentProps) {
  const pointerDownPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Clone hierarchy with independent materials per viewer instance (sharing BufferGeometries for zero RAM overhead)
  const { instanceGroup, meshRecords } = useMemo(() => {
    const cloned = template.clone(true);
    const records: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      entry?: AnatomyCatalogItem;
    }> = [];

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const entry =
          resolveCatalogEntry(mesh.name) ??
          resolveCatalogEntry(mesh.userData?.name) ??
          resolveCatalogEntry(mesh.parent?.name);

        const mat = new THREE.MeshStandardMaterial({
          roughness: entry?.category === 'bone' ? 0.55 : 0.48,
          metalness: 0.06,
          side: THREE.DoubleSide,
        });
        mesh.material = mat;
        mesh.userData.somalabEntry = entry;
        records.push({ mesh, mat, entry });
      }
    });

    return { instanceGroup: cloned, meshRecords: records };
  }, [template]);

  // Dispose per-instance materials on unmount
  useEffect(() => {
    return () => {
      for (const r of meshRecords) {
        r.mat.dispose();
      }
    };
  }, [meshRecords]);

  // Apply layer visibility & distinct highlight colors reactively
  useEffect(() => {
    for (const { mesh, mat, entry } of meshRecords) {
      const cat = entry?.category || 'other';
      const mName = entry?.meshName || '';

      const isSelected = Boolean(selectedMeshName && mName === selectedMeshName);
      const isHighlightedMuscle = highlightedMusclesSet.has(mName);
      const isHighlightedBone = highlightedBonesSet.has(mName);
      const isHighlighted = isSelected || isHighlightedMuscle || isHighlightedBone;

      // Visibility rules per layer
      if (layerMode === 'skeleton-only' && cat === 'muscle' && !isSelected) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;

      // Color & emissive styling
      if (isSelected) {
        mat.color.set('#fb7185'); // Vibrant Rose for active click selection
        mat.emissive.set('#be123c');
        mat.emissiveIntensity = 0.45;
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.depthWrite = true;
      } else if (isHighlightedMuscle) {
        mat.color.set('#38bdf8'); // Electric Cyan for lesson/quiz muscles3D
        mat.emissive.set('#0284c7');
        mat.emissiveIntensity = 0.38;
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.depthWrite = true;
      } else if (isHighlightedBone) {
        mat.color.set('#fbbf24'); // Bright Amber for lesson/quiz bones3D
        mat.emissive.set('#b45309');
        mat.emissiveIntensity = 0.34;
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.depthWrite = true;
      } else if (cat === 'muscle') {
        mat.color.set('#b93838');
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        if (layerMode === 'muscles-translucent') {
          mat.transparent = true;
          mat.opacity = 0.22;
          mat.depthWrite = false;
        } else {
          mat.transparent = false;
          mat.opacity = 1.0;
          mat.depthWrite = true;
        }
      } else if (cat === 'bone') {
        mat.color.set('#e5dec9');
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.depthWrite = true;
      } else {
        // Ligaments, articular cartilages, bursae
        mat.color.set('#94a3b8');
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        mat.transparent = layerMode === 'muscles-translucent';
        mat.opacity = layerMode === 'muscles-translucent' ? 0.35 : 0.85;
        mat.depthWrite = layerMode !== 'muscles-translucent';
      }

      // Render highlighted meshes cleanly above translucent layers
      mesh.renderOrder = isHighlighted ? 2 : cat === 'bone' ? 0 : 1;
      mat.needsUpdate = true;
    }
  }, [meshRecords, layerMode, highlightedMusclesSet, highlightedBonesSet, selectedMeshName]);

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      const dx = Math.abs(e.clientX - pointerDownPos.current.x);
      const dy = Math.abs(e.clientY - pointerDownPos.current.y);
      if (dx > 5 || dy > 5) return; // Ignore orbit drag gestures

      // Find first visible hit with a valid catalog entry
      const hit = e.intersections.find(
        (ix) => ix.object.visible && ix.object.userData?.somalabEntry
      );
      if (hit) {
        e.stopPropagation();
        onSelectEntry(hit.object.userData.somalabEntry as AnatomyCatalogItem);
      }
    },
    [onSelectEntry]
  );

  return (
    <>
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#f8fafc', '#1e293b', 0.65]} />
      <directionalLight position={[2.8, 3.2, 4.0]} intensity={1.25} />
      <directionalLight position={[-2.8, 1.5, -3.5]} intensity={0.75} />

      <primitive
        object={instanceGroup}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.55}
        maxDistance={4.8}
        target={[0, 0.05, 0]}
      />
    </>
  );
}

export function AnatomyViewer({
  highlightMuscles3D = [],
  highlightBones3D = [],
  initialLayerMode,
  initialSelectedMesh,
  heightClass = 'h-[520px]',
  compact = false,
  title = 'Atlas Anatomic 3D Interactiv (Z-Anatomy • Draco)',
}: AnatomyViewerProps) {
  const hasAutoHighlights = highlightMuscles3D.length > 0 || highlightBones3D.length > 0;
  const defaultLayer: AnatomyLayerMode =
    initialLayerMode ?? (highlightBones3D.length > 0 ? 'muscles-translucent' : 'muscles-opaque');

  const [layerMode, setLayerMode] = useState<AnatomyLayerMode>(defaultLayer);
  const [template, setTemplate] = useState<THREE.Group | null>(cachedSceneTemplate);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<AnatomyCatalogItem | null>(null);
  const [filterQuery, setFilterQuery] = useState<string>('');
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Sync URL ?mesh= param or prop initialSelectedMesh
  useEffect(() => {
    let targetMesh = initialSelectedMesh;
    if (!targetMesh && typeof window !== 'undefined') {
      const urlMesh = new URLSearchParams(window.location.search).get('mesh');
      if (urlMesh) targetMesh = urlMesh;
    }
    if (targetMesh) {
      const resolved = resolveCatalogEntry(targetMesh);
      if (resolved) {
        setSelectedEntry(resolved);
        if (resolved.category === 'bone') {
          setLayerMode('muscles-translucent');
        }
      }
    }
  }, [initialSelectedMesh]);

  // Load offline GLB once
  useEffect(() => {
    let mounted = true;
    if (!cachedSceneTemplate) {
      loadAnatomySceneOffline()
        .then((grp) => {
          if (mounted) setTemplate(grp);
        })
        .catch((err) => {
          if (mounted) setLoadingError(err?.message || 'Eroare la încărcarea anatomy.glb');
        });
    }
    return () => {
      mounted = false;
    };
  }, []);

  const highlightedMusclesSet = useMemo(() => new Set(highlightMuscles3D), [highlightMuscles3D]);
  const highlightedBonesSet = useMemo(() => new Set(highlightBones3D), [highlightBones3D]);

  const highlightedEntries = useMemo(() => {
    const items: AnatomyCatalogItem[] = [];
    for (const key of [...highlightMuscles3D, ...highlightBones3D]) {
      const found = resolveCatalogEntry(key);
      if (found) items.push(found);
    }
    return items;
  }, [highlightMuscles3D, highlightBones3D]);

  const quickSearchMatches = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return [];
    return getAllCatalogItems()
      .filter(
        (it) =>
          it.nameRo.toLowerCase().includes(q) ||
          it.nameLatin.toLowerCase().includes(q) ||
          it.meshName.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [filterQuery]);

  const associatedLessons = useMemo(
    () => (selectedEntry ? getAssociatedLessonsForEntry(selectedEntry) : []),
    [selectedEntry]
  );

  const setCameraView = (view: 'front' | 'back' | 'reset') => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    ctrl.target.set(0, 0.05, 0);
    if (view === 'front' || view === 'reset') {
      ctrl.object.position.set(0, 0.15, 2.55);
    } else if (view === 'back') {
      ctrl.object.position.set(0, 0.15, -2.55);
    }
    ctrl.update();
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden shadow-sm">
      {/* Viewer Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/75 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-sky-400 shrink-0" />
          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{title}</span>
          {hasAutoHighlights && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-300">
              <Sparkles className="h-3 w-3" />
              {highlightMuscles3D.length} mușchi • {highlightBones3D.length} oase evidențiate
            </span>
          )}
        </div>

        {/* 3 Layer Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'muscles-opaque', label: 'Mușchi opaci' },
            { id: 'muscles-translucent', label: 'Semi-transparent' },
            { id: 'skeleton-only', label: 'Doar schelet' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setLayerMode(mode.id as AnatomyLayerMode)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                layerMode === mode.id
                  ? 'bg-sky-500 text-slate-950 shadow-sm'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sub-toolbar: Camera presets & quick structure search */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800/80 px-3.5 py-2 text-xs bg-white dark:bg-[#0e1526]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCameraView('front')}
            className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={() => setCameraView('back')}
            className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
          >
            Posterior
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedEntry(null);
              setCameraView('reset');
            }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
            title="Resetează camera și selecția"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        {!compact && (
          <div className="relative w-full sm:w-64">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Selectează mușchi/os în 3D..."
                className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 outline-none"
              />
            </div>
            {quickSearchMatches.length > 0 && (
              <div className="absolute right-0 top-9 z-20 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                {quickSearchMatches.map((item) => (
                  <button
                    key={item.meshName}
                    type="button"
                    onClick={() => {
                      setSelectedEntry(item);
                      if (item.category === 'bone' && layerMode === 'muscles-opaque') {
                        setLayerMode('muscles-translucent');
                      }
                      setFilterQuery('');
                    }}
                    className="w-full px-3 py-2 text-left text-xs hover:bg-sky-500/10"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{item.nameRo}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{item.meshName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3D WebGL Canvas Stage */}
      <div className={`relative w-full ${heightClass} bg-gradient-to-b from-slate-900 via-[#0b1120] to-[#070b14]`}>
        {!template && !loadingError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-slate-300">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
            <p className="font-mono text-xs">
              Se decomprimă offline <code className="text-sky-400">anatomy.glb</code> (Draco • 826 mesh-uri)...
            </p>
          </div>
        )}

        {loadingError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center text-xs text-rose-400">
            <p className="font-bold">Nu s-a putut încărca modelul 3D.</p>
            <p className="mt-1 opacity-80">{loadingError}</p>
          </div>
        )}

        {template && (
          <WebGLErrorBoundary>
            <Canvas
              camera={{ position: [0, 0.15, 2.55], fov: 40, near: 0.05, far: 25 }}
              dpr={[1, 2]}
            >
              <AnatomySceneContent
                template={template}
                layerMode={layerMode}
                highlightedMusclesSet={highlightedMusclesSet}
                highlightedBonesSet={highlightedBonesSet}
                selectedMeshName={selectedEntry?.meshName ?? null}
                onSelectEntry={setSelectedEntry}
                controlsRef={controlsRef}
              />
            </Canvas>
          </WebGLErrorBoundary>
        )}

        {/* Color Legend Overlay */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 flex flex-wrap gap-2 rounded-lg bg-slate-950/75 px-2.5 py-1.5 text-[10px] font-medium text-slate-300 backdrop-blur-sm border border-slate-800">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" /> Mușchi lecție/quiz
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" /> Os evidențiat
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#fb7185]" /> Selecție clic
          </span>
        </div>
      </div>

      {/* Highlighted Pills Bar (when inside a lesson or quiz explanation) */}
      {highlightedEntries.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 px-3.5 py-2.5">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Structuri 3D active în context (clic pentru inspecție):
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {highlightedEntries.map((item) => {
              const isSel = selectedEntry?.meshName === item.meshName;
              const isBone = item.category === 'bone';
              return (
                <button
                  key={item.meshName}
                  type="button"
                  onClick={() => {
                    setSelectedEntry(item);
                    if (isBone && layerMode === 'muscles-opaque') {
                      setLayerMode('muscles-translucent');
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    isSel
                      ? 'bg-rose-500 text-white'
                      : isBone
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
                      : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/25'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>{item.baseNameRo}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Structure Inspector Panel + Associated Lessons */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-3.5 text-xs">
        {selectedEntry ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span
                  className={`mr-2 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    selectedEntry.category === 'muscle'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : selectedEntry.category === 'bone'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                      : 'bg-slate-500/15 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {selectedEntry.category === 'muscle'
                    ? 'Mușchi Scheletic'
                    : selectedEntry.category === 'bone'
                    ? 'Structură Osoasă'
                    : 'Ligament / Cartilaj / Bursă'}
                </span>
                <strong className="text-sm text-slate-900 dark:text-white">{selectedEntry.nameRo}</strong>
              </div>
              <code className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-sky-600 dark:text-sky-300">
                meshName: "{selectedEntry.meshName}"
              </code>
            </div>

            <div className="mt-1.5 text-slate-600 dark:text-slate-300">
              <span>
                <strong>Terminologia Anatomica / EN:</strong> {selectedEntry.termLatinEn}
              </span>
              <span className="mx-2 text-slate-400">•</span>
              <span>
                <strong>Regiune:</strong> {selectedEntry.region}
                {selectedEntry.subRegion ? ` (${selectedEntry.subRegion})` : ''}
              </span>
            </div>

            {associatedLessons.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Lecții asociate:</span>
                {associatedLessons.map((ls) => (
                  <a
                    key={ls.slug}
                    href={withBase(`lectii/${ls.slug}/`)}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:border-sky-400"
                  >
                    {ls.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-slate-500 dark:text-slate-400">
            Dă clic direct pe orice mușchi sau os din modelul 3D (folosește <em>drag</em> pentru rotire și <em>scroll</em> pentru zoom) pentru a inspecta nomenclatura din <code>anatomy-catalog.json</code> și lecțiile asociate.
          </div>
        )}
      </div>
    </div>
  );
}

export default AnatomyViewer;
