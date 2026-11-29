import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const ASSET_PATHS = {
  character: '/assets/characters/character.glb',
  animations: '/assets/animations/character-animations.glb',
  envModel: '/assets/environments/model.glb',
  envModel1: '/assets/environments/model1.glb',
  envModel2: '/assets/environments/model2.glb',
} as const;

export type AssetKey = keyof typeof ASSET_PATHS;

export interface AssetInspectionReport {
  key: AssetKey;
  path: string;
  status: 'pending' | 'loaded' | 'missing_fallback' | 'error_fallback';
  message: string;
  meshCount: number;
  vertexCount: number;
  boneNames: string[];
  clipNames: string[];
  dimensions: [number, number, number] | null;
  groundOffsetY: number;
  skeletonCompatible?: boolean;
  compatibilityPercent?: number;
}

export interface LoadedCharacterBundle {
  scene: THREE.Group | null;
  clips: Record<string, THREE.AnimationClip>;
  usingFallbackCharacter: boolean;
  usingFallbackAnimations: boolean;
  characterReport: AssetInspectionReport;
  animationsReport: AssetInspectionReport;
}

export interface LoadedEnvironmentBundle {
  scene: THREE.Group | null;
  report: AssetInspectionReport;
}

const loader = new GLTFLoader();
const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
loader.setDRACOLoader(draco);

const inspectionRegistry = new Map<AssetKey, AssetInspectionReport>();
const bundlePromiseCache = new Map<string, Promise<unknown>>();
const diagnosticListeners = new Set<() => void>();

export function subscribeAssetDiagnostics(listener: () => void): () => void {
  diagnosticListeners.add(listener);
  return () => {
    diagnosticListeners.delete(listener);
  };
}

export function useAssetDiagnostics(): AssetInspectionReport[] {
  const [reports, setReports] = useState<AssetInspectionReport[]>(getAllInspectionReports);

  useEffect(() => {
    setReports(getAllInspectionReports());
    return subscribeAssetDiagnostics(() => {
      setReports(getAllInspectionReports());
    });
  }, []);

  return reports;
}

export function getAllInspectionReports(): AssetInspectionReport[] {
  return (Object.keys(ASSET_PATHS) as AssetKey[]).map((key) => {
    return (
      inspectionRegistry.get(key) ?? {
        key,
        path: ASSET_PATHS[key],
        status: 'pending',
        message: 'Not yet inspected',
        meshCount: 0,
        vertexCount: 0,
        boneNames: [],
        clipNames: [],
        dimensions: null,
        groundOffsetY: 0,
      }
    );
  });
}

function setReport(report: AssetInspectionReport): void {
  inspectionRegistry.set(report.key, report);
  diagnosticListeners.forEach((fn) => fn());
}

/**
 * Fetches binary GLB and verifies the GLTF magic bytes (0x46546C67 / "glTF")
 * or JSON glTF header so Vite SPA HTML fallbacks never fail mysteriously.
 */
async function fetchValidatedGltfBuffer(
  url: string
): Promise<{ ok: true; buffer: ArrayBuffer } | { ok: false; reason: string; missing: boolean }> {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      return { ok: false, reason: `HTTP ${res.status}`, missing: res.status === 404 };
    }
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      return {
        ok: false,
        reason: 'Asset file not found in public/assets (HTML fallback received)',
        missing: true,
      };
    }

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength < 12) {
      return { ok: false, reason: 'Empty or truncated asset file', missing: true };
    }

    const view = new Uint8Array(buffer, 0, 4);
    const isGlbMagic =
      view[0] === 0x67 && view[1] === 0x6c && view[2] === 0x54 && view[3] === 0x46; // "glTF"
    const firstChar = String.fromCharCode(view[0]);
    const isGltfJson = firstChar === '{';

    if (!isGlbMagic && !isGltfJson) {
      return {
        ok: false,
        reason: 'File is not a valid GLB/GLTF binary',
        missing: true,
      };
    }

    return { ok: true, buffer };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'Network error',
      missing: true,
    };
  }
}

function parseGltfBuffer(
  buffer: ArrayBuffer,
  basePath: string
): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> {
  return new Promise((resolve, reject) => {
    loader.parse(
      buffer,
      basePath,
      (gltf) => resolve({ scene: gltf.scene, animations: gltf.animations || [] }),
      (error) => reject(error)
    );
  });
}

function inspectSceneGeometry(root: THREE.Object3D): {
  meshCount: number;
  vertexCount: number;
  boneNames: string[];
  dimensions: [number, number, number];
  groundOffsetY: number;
} {
  let meshCount = 0;
  let vertexCount = 0;
  const boneSet = new Set<string>();

  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      meshCount += 1;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const posAttr = mesh.geometry?.getAttribute('position');
      if (posAttr) vertexCount += posAttr.count;

      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if ('envMapIntensity' in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.0;
          }
        }
      }
    }
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const skinned = obj as THREE.SkinnedMesh;
      skinned.skeleton?.bones.forEach((b) => boneSet.add(b.name));
    }
    if ((obj as THREE.Bone).isBone) {
      boneSet.add(obj.name);
    }
  });

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  if (!box.isEmpty()) {
    box.getSize(size);
  }

  return {
    meshCount,
    vertexCount,
    boneNames: Array.from(boneSet),
    dimensions: [
      Number(size.x.toFixed(2)),
      Number(size.y.toFixed(2)),
      Number(size.z.toFixed(2)),
    ],
    groundOffsetY: !box.isEmpty() ? -box.min.y : 0,
  };
}

function normalizeBoneName(name: string): string {
  return name
    .replace(/^mixamorig[:_]?/i, '')
    .replace(/^Armature\|/i, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

function checkAndRetargetClips(
  clips: THREE.AnimationClip[],
  characterBones: string[]
): {
  compatible: boolean;
  compatibilityPercent: number;
  mappedClips: Record<string, THREE.AnimationClip>;
} {
  if (clips.length === 0 || characterBones.length === 0) {
    return { compatible: false, compatibilityPercent: 0, mappedClips: {} };
  }

  const exactSet = new Set(characterBones);
  const normalizedMap = new Map<string, string>();
  for (const b of characterBones) {
    normalizedMap.set(normalizeBoneName(b), b);
  }

  let totalTracks = 0;
  let matchedTracks = 0;
  const retargetedClips: THREE.AnimationClip[] = [];

  for (const clip of clips) {
    const cloned = clip.clone();
    for (const track of cloned.tracks) {
      totalTracks += 1;
      const dotIdx = track.name.indexOf('.');
      if (dotIdx === -1) continue;
      const bonePart = track.name.slice(0, dotIdx);
      const propPart = track.name.slice(dotIdx);

      if (exactSet.has(bonePart)) {
        matchedTracks += 1;
      } else {
        const norm = normalizeBoneName(bonePart);
        const mapped = normalizedMap.get(norm);
        if (mapped) {
          track.name = `${mapped}${propPart}`;
          matchedTracks += 1;
        }
      }
    }
    retargetedClips.push(cloned);
  }

  const compatibilityPercent =
    totalTracks > 0 ? Math.round((matchedTracks / totalTracks) * 100) : 0;
  const compatible = compatibilityPercent >= 40;

  const mappedClips: Record<string, THREE.AnimationClip> = {};
  if (compatible) {
    for (const clip of retargetedClips) {
      const lower = clip.name.toLowerCase();
      if (lower.includes('idle')) mappedClips.idle = clip;
      else if (lower.includes('walk') || lower.includes('strut')) mappedClips.walking = clip;
      else if (lower.includes('run')) {
        if (!mappedClips.running) mappedClips.running = clip;
      } else if (lower.includes('interact') || lower.includes('use')) {
        mappedClips.interact = clip;
      }
    }
    // Fallback name mapping if clips have generic names
    if (!mappedClips.idle && retargetedClips[0]) mappedClips.idle = retargetedClips[0];
    if (!mappedClips.walking && retargetedClips[1]) mappedClips.walking = retargetedClips[1];
    if (!mappedClips.running && retargetedClips[2]) mappedClips.running = retargetedClips[2];
  }

  return { compatible, compatibilityPercent, mappedClips };
}

export function loadCharacterAndAnimations(): Promise<LoadedCharacterBundle> {
  const cacheKey = 'character_bundle';
  const existing = bundlePromiseCache.get(cacheKey);
  if (existing) return existing as Promise<LoadedCharacterBundle>;

  const promise = (async (): Promise<LoadedCharacterBundle> => {
    // 1. Inspect & Load character.glb
    const charFetch = await fetchValidatedGltfBuffer(ASSET_PATHS.character);
    let charScene: THREE.Group | null = null;
    let charBones: string[] = [];
    let embeddedClips: THREE.AnimationClip[] = [];
    let charReport: AssetInspectionReport;

    if (!charFetch.ok) {
      charReport = {
        key: 'character',
        path: ASSET_PATHS.character,
        status: charFetch.missing ? 'missing_fallback' : 'error_fallback',
        message: `${charFetch.reason} — using articulated procedural Archivist rig`,
        meshCount: 0,
        vertexCount: 0,
        boneNames: [],
        clipNames: [],
        dimensions: null,
        groundOffsetY: 0,
      };
      setReport(charReport);
    } else {
      try {
        const parsed = await parseGltfBuffer(charFetch.buffer, '/assets/characters/');
        charScene = parsed.scene;
        embeddedClips = parsed.animations;
        const stats = inspectSceneGeometry(charScene);
        charBones = stats.boneNames;

        // Normalize height to ~1.78m if dramatically scaled (e.g. Mixamo cm -> m)
        const height = stats.dimensions[1];
        if (height > 0.01 && (height > 4 || height < 0.6)) {
          const targetScale = 1.78 / height;
          charScene.scale.multiplyScalar(targetScale);
          const rescaled = inspectSceneGeometry(charScene);
          charScene.position.y += rescaled.groundOffsetY;
          charReport = {
            key: 'character',
            path: ASSET_PATHS.character,
            status: 'loaded',
            message: `Loaded & normalized to 1.78m (${stats.boneNames.length} bones)`,
            ...rescaled,
            clipNames: embeddedClips.map((c) => c.name),
          };
        } else {
          charScene.position.y += stats.groundOffsetY;
          charReport = {
            key: 'character',
            path: ASSET_PATHS.character,
            status: 'loaded',
            message: `Loaded (${stats.boneNames.length} bones, ${stats.meshCount} meshes)`,
            ...stats,
            clipNames: embeddedClips.map((c) => c.name),
          };
        }
        setReport(charReport);
      } catch (err) {
        charReport = {
          key: 'character',
          path: ASSET_PATHS.character,
          status: 'error_fallback',
          message: `Parse failed: ${err instanceof Error ? err.message : 'Unknown'}`,
          meshCount: 0,
          vertexCount: 0,
          boneNames: [],
          clipNames: [],
          dimensions: null,
          groundOffsetY: 0,
        };
        setReport(charReport);
      }
    }

    // 2. Inspect & Load character-animations.glb
    const animFetch = await fetchValidatedGltfBuffer(ASSET_PATHS.animations);
    let animReport: AssetInspectionReport;
    let finalClips: Record<string, THREE.AnimationClip> = {};
    let usingFallbackAnimations = true;

    if (!animFetch.ok) {
      animReport = {
        key: 'animations',
        path: ASSET_PATHS.animations,
        status: animFetch.missing ? 'missing_fallback' : 'error_fallback',
        message: `${animFetch.reason} — using procedural locomotion state machine`,
        meshCount: 0,
        vertexCount: 0,
        boneNames: [],
        clipNames: [],
        dimensions: null,
        groundOffsetY: 0,
        skeletonCompatible: false,
        compatibilityPercent: 0,
      };
      setReport(animReport);
    } else {
      try {
        const parsedAnim = await parseGltfBuffer(animFetch.buffer, '/assets/animations/');
        const animStats = inspectSceneGeometry(parsedAnim.scene);
        const allClips = [...parsedAnim.animations, ...embeddedClips];
        const compat = checkAndRetargetClips(allClips, charBones);

        finalClips = compat.mappedClips;
        usingFallbackAnimations = !compat.compatible;

        animReport = {
          key: 'animations',
          path: ASSET_PATHS.animations,
          status: compat.compatible ? 'loaded' : 'error_fallback',
          message: compat.compatible
            ? `Skeleton verified (${compat.compatibilityPercent}% bone match, ${allClips.length} clips)`
            : `Skeleton mismatch (${compat.compatibilityPercent}% match) — safe locomotion fallback active`,
          ...animStats,
          clipNames: allClips.map((c) => c.name),
          skeletonCompatible: compat.compatible,
          compatibilityPercent: compat.compatibilityPercent,
        };
        setReport(animReport);
      } catch (err) {
        animReport = {
          key: 'animations',
          path: ASSET_PATHS.animations,
          status: 'error_fallback',
          message: `Animation parse failed: ${err instanceof Error ? err.message : 'Unknown'}`,
          meshCount: 0,
          vertexCount: 0,
          boneNames: [],
          clipNames: [],
          dimensions: null,
          groundOffsetY: 0,
          skeletonCompatible: false,
          compatibilityPercent: 0,
        };
        setReport(animReport);
      }
    }

    return {
      scene: charScene,
      clips: finalClips,
      usingFallbackCharacter: !charScene,
      usingFallbackAnimations,
      characterReport: charReport,
      animationsReport: animReport,
    };
  })();

  bundlePromiseCache.set(cacheKey, promise);
  return promise;
}

export function loadEnvironmentAsset(
  key: 'envModel' | 'envModel1' | 'envModel2',
  targetHeight = 4.2
): Promise<LoadedEnvironmentBundle> {
  const existing = bundlePromiseCache.get(key);
  if (existing) return existing as Promise<LoadedEnvironmentBundle>;

  const path = ASSET_PATHS[key];
  const promise = (async (): Promise<LoadedEnvironmentBundle> => {
    const fetched = await fetchValidatedGltfBuffer(path);
    if (!fetched.ok) {
      const report: AssetInspectionReport = {
        key,
        path,
        status: fetched.missing ? 'missing_fallback' : 'error_fallback',
        message: `${fetched.reason} — using procedural cyber-archaeology landmark`,
        meshCount: 0,
        vertexCount: 0,
        boneNames: [],
        clipNames: [],
        dimensions: null,
        groundOffsetY: 0,
      };
      setReport(report);
      return { scene: null, report };
    }

    try {
      const parsed = await parseGltfBuffer(fetched.buffer, '/assets/environments/');
      const scene = parsed.scene;

      // Enable shadows, environment map intensity, and PBR materials across all GLB meshes
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              if ('envMapIntensity' in m) {
                (m as THREE.MeshStandardMaterial).envMapIntensity = 0.85;
              }
            }
          }
        }
      });

      // Ground bottom flush on y=0 at 1:1 true architectural scale
      scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(scene);
      if (!box.isEmpty()) {
        const center = box.getCenter(new THREE.Vector3());
        scene.position.x -= center.x;
        scene.position.z -= center.z;
        scene.position.y -= box.min.y;
      }

      const finalStats = inspectSceneGeometry(scene);
      const report: AssetInspectionReport = {
        key,
        path,
        status: 'loaded',
        message: `Loaded at 1:1 architectural scale (${finalStats.meshCount} meshes, ${finalStats.vertexCount.toLocaleString()} vertices)`,
        ...finalStats,
        clipNames: parsed.animations.map((c) => c.name),
      };
      setReport(report);
      return { scene, report };
    } catch (err) {
      const report: AssetInspectionReport = {
        key,
        path,
        status: 'error_fallback',
        message: `Parse failed: ${err instanceof Error ? err.message : 'Unknown'}`,
        meshCount: 0,
        vertexCount: 0,
        boneNames: [],
        clipNames: [],
        dimensions: null,
        groundOffsetY: 0,
      };
      setReport(report);
      return { scene: null, report };
    }
  })();

  bundlePromiseCache.set(key, promise);
  return promise;
}
