import React, { Component, Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useGame } from '../../systems/GameStore';
import { ArchivistCharacter } from '../Player/ArchivistCharacter';
import { ThirdPersonCamera } from '../Camera/ThirdPersonCamera';
import { ForumKingdomWorld } from '../Environments/ForumKingdomWorld';

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#07090e] p-8 text-center">
          <div className="max-w-md rounded-xl border border-rose-500/30 bg-slate-900/90 p-6">
            <h2 className="font-display text-xl font-semibold text-rose-400">
              3D Scene Recovery Mode
            </h2>
            <p className="mt-2 text-sm text-slate-300">{this.state.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const CyberSkyDome: React.FC<{ restored: boolean }> = ({ restored }) => {
  return (
    <group>
      {/* Large inverted atmospheric sky dome */}
      <mesh>
        <sphereGeometry args={[180, 32, 32]} />
        <meshBasicMaterial
          color={restored ? '#07152a' : '#050811'}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Distant Horizon Holographic Grid Ring */}
      <mesh position={[0, 0, -35]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[115, 118, 64]} />
        <meshBasicMaterial
          color={restored ? '#10b981' : '#06b6d4'}
          transparent
          opacity={0.18}
        />
      </mesh>
    </group>
  );
};

const SceneEnvironmentRig: React.FC = () => {
  const { state, restorationCinematicActive, restorationStage } = useGame();
  const { gl, scene } = useThree();

  const restored =
    state.forumRestored || (restorationCinematicActive && restorationStage >= 3);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.45;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      envTarget.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = restored ? 0.72 : 0.42;
  }, [restored, scene]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onLost, false);
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
    };
  }, [gl]);

  useEffect(() => {
    const bgColor = restored ? '#071524' : '#060911';
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, restored ? 0.009 : 0.014);
  }, [restored, scene]);

  return (
    <>
      <CyberSkyDome restored={restored} />

      {/* Warm/Cool balanced 3-point lighting */}
      <hemisphereLight
        args={[restored ? '#67e8f9' : '#6366f1', '#090d16', restored ? 0.85 : 0.55]}
      />
      <directionalLight
        position={[18, 28, 16]}
        intensity={restored ? 1.85 : 1.15}
        color={restored ? '#e0f2fe' : '#bae6fd'}
        castShadow={state.graphicsSettings.shadows}
        shadow-mapSize-width={state.graphicsSettings.quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={state.graphicsSettings.quality === 'high' ? 2048 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-65}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight
        position={[-22, 16, -40]}
        intensity={0.55}
        color="#a855f7"
      />
    </>
  );
};

export const ArchiveWorld: React.FC = () => {
  const { state } = useGame();
  const [sceneReady, setSceneReady] = useState(false);

  const isSoftwareGl = useMemo(() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const rendererName = ext
        ? String(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL))
        : '';
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software/i.test(rendererName);
    } catch {
      return false;
    }
  }, []);

  return (
    <div className="relative h-full w-full bg-[#060911]">
      {!sceneReady && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#060911]/95">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
          <p className="mt-4 font-display text-sm tracking-widest text-cyan-300 uppercase">
            Initializing Forum Kingdom Archive
          </p>
        </div>
      )}

      <SceneErrorBoundary>
        <Canvas
          shadows={!isSoftwareGl && state.graphicsSettings.shadows}
          dpr={isSoftwareGl ? 1 : state.graphicsSettings.quality === 'high' ? [1, 2] : 1}
          camera={{ fov: 54, near: 0.1, far: 220, position: [0, 5, 35] }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={() => setSceneReady(true)}
        >
          <SceneEnvironmentRig />
          <Suspense fallback={null}>
            <ForumKingdomWorld />
            <ArchivistCharacter />
            <ThirdPersonCamera />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
