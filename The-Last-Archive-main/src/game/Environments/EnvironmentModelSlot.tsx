import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import {
  LoadedEnvironmentBundle,
  loadEnvironmentAsset,
} from '../Assets/AssetLoader';

interface EnvironmentModelSlotProps {
  assetKey: 'envModel' | 'envModel1' | 'envModel2';
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  restored?: boolean;
}

const FallbackForumMonument: React.FC<{ restored: boolean }> = ({ restored }) => {
  const accent = restored ? '#10b981' : '#22d3ee';
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.5, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[1.6, 2.1, 0.45]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.75, 0.25]}>
        <planeGeometry args={[1.25, 1.3]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={restored ? 1.5 : 0.9}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[-1.15, 1.4, 0]} castShadow>
        <boxGeometry args={[0.25, 2.4, 0.35]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.75} />
      </mesh>
      <mesh position={[1.15, 1.4, 0]} castShadow>
        <boxGeometry args={[0.25, 2.4, 0.35]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.75} />
      </mesh>
    </group>
  );
};

const FallbackGallerySpire: React.FC<{ restored: boolean }> = ({ restored }) => {
  const accent = restored ? '#38bdf8' : '#a855f7';
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.4, 1.7, 0.4, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.75} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <octahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial
          color="#1e1b4b"
          emissive={accent}
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>
      <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.25, 0.04, 10, 36]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.04, 0.16, 1.4, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
};

const FallbackSanctumArch: React.FC<{ restored: boolean }> = ({ restored }) => {
  const accent = restored ? '#22d3ee' : '#ef4444';
  return (
    <group>
      <mesh position={[-3.2, 2.6, 0]} castShadow>
        <boxGeometry args={[0.9, 5.2, 0.9]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.75} />
      </mesh>
      <mesh position={[3.2, 2.6, 0]} castShadow>
        <boxGeometry args={[0.9, 5.2, 0.9]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.75} />
      </mesh>
      <mesh position={[0, 5.4, 0]} castShadow>
        <boxGeometry args={[7.4, 0.75, 1.1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.85} />
      </mesh>
      <mesh position={[0, 5.4, 0.58]}>
        <boxGeometry args={[5.2, 0.16, 0.08]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
};

export const EnvironmentModelSlot: React.FC<EnvironmentModelSlotProps> = ({
  assetKey,
  position,
  rotationY = 0,
  scale = 1.0,
  restored = false,
}) => {
  const [bundle, setBundle] = useState<LoadedEnvironmentBundle | null>(null);

  useEffect(() => {
    let mounted = true;
    loadEnvironmentAsset(assetKey).then((res) => {
      if (mounted) setBundle(res);
    });
    return () => {
      mounted = false;
    };
  }, [assetKey]);

  const clonedScene = useMemo(() => {
    if (!bundle?.scene) return null;
    const cloned = bundle.scene.clone(true);
    if (scale !== 1.0) {
      cloned.scale.setScalar(scale);
    }
    return cloned;
  }, [bundle, scale]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {clonedScene ? (
        <primitive object={clonedScene} />
      ) : assetKey === 'envModel' ? (
        <FallbackForumMonument restored={restored} />
      ) : assetKey === 'envModel1' ? (
        <FallbackGallerySpire restored={restored} />
      ) : (
        <FallbackSanctumArch restored={restored} />
      )}
    </group>
  );
};
