#!/usr/bin/env node
/**
 * Reads the binary header and JSON chunk (Chunk 0) of a glTF 2.0 (.glb) file
 * without loading the binary geometry buffer, and extracts all `nodes` and `meshes`.
 *
 * Usage:
 *   node scripts/extract-glb-nodes.mjs [glbPath] [--out <outputJsonPath>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GLB_MAGIC = 0x46546c67; // "glTF" in ASCII (little-endian)
const GLB_VERSION = 2;
const CHUNK_TYPE_JSON = 0x4e4f534a; // "JSON" in ASCII (little-endian)

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export function readGlbJsonChunk(glbPath) {
  const fd = fs.openSync(glbPath, 'r');
  try {
    const headerBuf = Buffer.alloc(20);
    const bytesRead = fs.readSync(fd, headerBuf, 0, 20, 0);
    if (bytesRead < 20) {
      throw new Error(`Fișierul ${glbPath} este prea mic pentru a fi un GLB valid (${bytesRead} bytes).`);
    }

    const magic = headerBuf.readUInt32LE(0);
    const version = headerBuf.readUInt32LE(4);
    const totalLength = headerBuf.readUInt32LE(8);
    const chunk0Length = headerBuf.readUInt32LE(12);
    const chunk0Type = headerBuf.readUInt32LE(16);

    if (magic !== GLB_MAGIC) {
      throw new Error(`Header magic invalid în ${glbPath}: 0x${magic.toString(16)} (așteptat 0x46546c67 / "glTF").`);
    }
    if (version !== GLB_VERSION) {
      throw new Error(`Versiune GLB nesuportată: ${version} (așteptat ${GLB_VERSION}).`);
    }
    if (chunk0Type !== CHUNK_TYPE_JSON) {
      throw new Error(`Primul chunk nu este JSON: 0x${chunk0Type.toString(16)} (așteptat 0x4e4f534a / "JSON").`);
    }

    const jsonBuf = Buffer.alloc(chunk0Length);
    const jsonBytesRead = fs.readSync(fd, jsonBuf, 0, chunk0Length, 20);
    if (jsonBytesRead < chunk0Length) {
      throw new Error(`Chunk JSON trunchiat: citit ${jsonBytesRead} din ${chunk0Length} bytes.`);
    }

    const jsonText = jsonBuf.toString('utf8').trimEnd();
    const gltf = JSON.parse(jsonText);

    return {
      header: {
        magic: 'glTF',
        version,
        totalLength,
        jsonChunkLength: chunk0Length,
      },
      gltf,
    };
  } finally {
    fs.closeSync(fd);
  }
}

export function extractNodesAndMeshes(glbPath) {
  const { header, gltf } = readGlbJsonChunk(glbPath);

  const rawNodes = Array.isArray(gltf.nodes) ? gltf.nodes : [];
  const rawMeshes = Array.isArray(gltf.meshes) ? gltf.meshes : [];
  const rawAccessors = Array.isArray(gltf.accessors) ? gltf.accessors : [];

  const meshes = rawMeshes.map((mesh, index) => {
    const posIdx = mesh.primitives?.[0]?.attributes?.POSITION;
    const posAcc = typeof posIdx === 'number' ? rawAccessors[posIdx] : null;
    const center =
      posAcc?.min && posAcc?.max
        ? [0, 1, 2].map((axis) => Number(((posAcc.min[axis] + posAcc.max[axis]) / 2).toFixed(4)))
        : null;

    return {
      index,
      name: mesh.name ?? null,
      primitivesCount: Array.isArray(mesh.primitives) ? mesh.primitives.length : 0,
      center,
      extras: mesh.extras ?? null,
    };
  });

  const nodes = rawNodes.map((node, index) => {
    const linkedMesh = typeof node.mesh === 'number' ? meshes[node.mesh] ?? null : null;
    return {
      index,
      name: node.name ?? null,
      meshIndex: typeof node.mesh === 'number' ? node.mesh : null,
      meshName: linkedMesh ? linkedMesh.name : null,
      center: linkedMesh ? linkedMesh.center : node.translation ?? null,
      children: Array.isArray(node.children) ? node.children : [],
      translation: node.translation ?? null,
      extras: node.extras ?? linkedMesh?.extras ?? null,
    };
  });

  return {
    sourceFile: path.relative(ROOT_DIR, glbPath),
    header,
    asset: gltf.asset ?? {},
    extensionsUsed: gltf.extensionsUsed ?? [],
    counts: {
      nodes: nodes.length,
      nodesWithMesh: nodes.filter((n) => n.meshIndex !== null).length,
      meshes: meshes.length,
    },
    nodes,
    meshes,
  };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  let glbPath = path.join(ROOT_DIR, 'public', 'models', 'anatomy.glb');
  let outPath = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) {
      outPath = path.resolve(process.cwd(), args[i + 1]);
      i++;
    } else if (!args[i].startsWith('--')) {
      glbPath = path.resolve(process.cwd(), args[i]);
    }
  }

  return { glbPath, outPath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { glbPath, outPath } = parseCliArgs(process.argv);
  const extracted = extractNodesAndMeshes(glbPath);

  console.log(`=== GLB JSON Chunk Extractor ===`);
  console.log(`Fișier: ${extracted.sourceFile}`);
  console.log(
    `GLB v${extracted.header.version} | Total: ${(extracted.header.totalLength / (1024 * 1024)).toFixed(2)} MB | JSON Chunk: ${(extracted.header.jsonChunkLength / 1024).toFixed(1)} KB`
  );
  console.log(`Extensions: ${extracted.extensionsUsed.join(', ') || 'none'}`);
  console.log(
    `Total nodes: ${extracted.counts.nodes} (cu mesh atașat: ${extracted.counts.nodesWithMesh}) | Total meshes: ${extracted.counts.meshes}`
  );

  const nodeNames = extracted.nodes.map((n) => n.name).filter(Boolean);
  const meshNames = extracted.meshes.map((m) => m.name).filter(Boolean);
  console.log(`Denumiri nodes extrase: ${nodeNames.length} | Denumiri meshes extrase: ${meshNames.length}`);

  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(extracted, null, 2), 'utf8');
    console.log(`Datele complete au fost salvate în: ${outPath}`);
  } else {
    console.log('\nPrimele 10 nodes:');
    for (const n of extracted.nodes.slice(0, 10)) {
      console.log(`  [node ${n.index}] name="${n.name}" meshIndex=${n.meshIndex} meshName="${n.meshName}"`);
    }
    console.log('\nPrimele 10 meshes:');
    for (const m of extracted.meshes.slice(0, 10)) {
      console.log(`  [mesh ${m.index}] name="${m.name}" primitives=${m.primitivesCount}`);
    }
  }
}
