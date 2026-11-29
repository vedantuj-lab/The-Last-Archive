import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  INVESTIGATIONS,
  PUZZLES,
  RELICS,
  WALKABLE_ZONES,
} from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';
import { EnvironmentModelSlot } from './EnvironmentModelSlot';

const floorMaterial = new THREE.MeshStandardMaterial({
  color: '#0d1320',
  roughness: 0.78,
  metalness: 0.28,
});

const wallMaterial = new THREE.MeshStandardMaterial({
  color: '#111827',
  roughness: 0.65,
  metalness: 0.45,
});

function createHoloTexture(
  title: string,
  lines: string[],
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(7, 12, 22, 0.92)';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 26px "Chakra Petch", sans-serif';
  ctx.fillText(title, 26, 48);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
  ctx.font = '20px "JetBrains Mono", monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 26, 94 + idx * 36);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const FloatingParticles: React.FC<{
  count: number;
  restored: boolean;
}> = ({ count, restored }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 76;
      arr[i * 3 + 1] = 0.5 + Math.random() * 11;
      arr[i * 3 + 2] = -60 + Math.random() * 98;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = clock.elapsedTime * 0.012;
    pointsRef.current.position.y = Math.sin(clock.elapsedTime * 0.35) * 0.35;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={restored ? '#67e8f9' : '#38bdf8'}
        size={0.14}
        transparent
        opacity={restored ? 0.8 : 0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

const UniqueRelicArtifact: React.FC<{
  id: string;
  highlighted: boolean;
}> = ({ id, highlighted }) => {
  const meshRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 1.1;
      meshRef.current.position.y = 1.38 + Math.sin(t * 2.2) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 0.9;
      ringRef.current.rotation.z = t * 0.7;
    }
  });

  const emissiveMult = highlighted ? 2.4 : 1.2;

  if (id === 'forgotten_thread') {
    // Glowing Golden Data Scroll / Ribbon
    return (
      <group ref={meshRef}>
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.52, 16]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={emissiveMult}
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.32, 0.035, 12, 32]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.8} />
        </mesh>
      </group>
    );
  }

  if (id === 'broken_avatar') {
    // Fractured Holographic Bust / Crystalline Prism
    return (
      <group ref={meshRef}>
        <mesh castShadow>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#a855f7"
            emissive="#9333ea"
            emissiveIntensity={emissiveMult}
            roughness={0.15}
            metalness={0.9}
          />
        </mesh>
        <mesh ref={ringRef}>
          <torusGeometry args={[0.5, 0.025, 10, 28]} />
          <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={2.0} />
        </mesh>
      </group>
    );
  }

  if (id === 'archived_conversation') {
    // Crystalline Conversation Diamond
    return (
      <group ref={meshRef}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={emissiveMult}
            roughness={0.1}
            metalness={0.95}
          />
        </mesh>
      </group>
    );
  }

  if (id === 'lost_moderator_log') {
    // Armored Dark Server Drive with Glowing Red/Gold Core
    return (
      <group ref={meshRef}>
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.42, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.2} />
        </mesh>
      </group>
    );
  }

  // final_community_post: Radiant Golden Memory Cube with Orbiting Energy Rings
  return (
    <group ref={meshRef}>
      <mesh castShadow>
        <boxGeometry args={[0.36, 0.36, 0.36]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={emissiveMult}
          roughness={0.18}
          metalness={0.9}
        />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.52, 0.025, 12, 32]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
};

const RelicPedestal: React.FC<{
  id: string;
  name: string;
  position: [number, number, number];
  collected: boolean;
  highlighted: boolean;
}> = ({ id, name, position, collected, highlighted }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.7;
    }
  });

  const color = collected ? '#10b981' : highlighted ? '#fde047' : '#f59e0b';

  return (
    <group position={[position[0], 0, position[2]]} name={`relic_${name}`}>
      {/* Stone & steel plinth */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.72, 0.84, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.05, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={collected ? 0.5 : highlighted ? 2.2 : 1.1}
        />
      </mesh>

      {/* Proximity floor ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.95, 1.12, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={collected ? 0.25 : highlighted ? 0.9 : 0.45}
        />
      </mesh>

      {/* Floating Unique 3D Relic Artifact */}
      {!collected && (
        <group>
          <UniqueRelicArtifact id={id} highlighted={highlighted} />
          <pointLight
            position={[0, 1.5, 0]}
            color="#fbbf24"
            intensity={highlighted ? 4.2 : 2.2}
            distance={7}
          />
        </group>
      )}
    </group>
  );
};

const InteractiveTerminal: React.FC<{
  position: [number, number, number];
  accent: string;
  completed: boolean;
  highlighted: boolean;
  rotationY?: number;
}> = ({ position, accent, completed, highlighted, rotationY = 0 }) => {
  const activeColor = completed ? '#10b981' : highlighted ? '#fde047' : accent;

  return (
    <group position={[position[0], 0, position[2]]} rotation={[0, rotationY, 0]}>
      {/* Base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.16, 0.9]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.7} />
      </mesh>
      {/* Angled Stand */}
      <mesh position={[0, 0.65, -0.1]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 1.15, 0.26]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Glowing Screen */}
      <mesh position={[0, 1.12, 0.08]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[0.88, 0.52, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 1.14, 0.125]} rotation={[-0.45, 0, 0]}>
        <planeGeometry args={[0.76, 0.4]} />
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={highlighted ? 2.0 : 1.1}
        />
      </mesh>
      {/* Floor Halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.9, 1.05, 28]} />
        <meshBasicMaterial
          color={activeColor}
          transparent
          opacity={highlighted ? 0.85 : 0.4}
        />
      </mesh>
    </group>
  );
};

const CentralArchiveCore: React.FC<{
  restored: boolean;
  cinematicActive: boolean;
  stage: number;
  highlighted: boolean;
}> = ({ restored, cinematicActive, stage, highlighted }) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);

  const isActivated = restored || (cinematicActive && stage >= 2);
  const coreColor = isActivated
    ? '#22d3ee'
    : highlighted
      ? '#fbbf24'
      : '#ef4444';

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const speedMult = cinematicActive ? 2.6 : 1.0;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.45 * speedMult;
      outerRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.75 * speedMult;
      innerRingRef.current.rotation.y = t * 0.35;
    }
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y = t * 0.8 * speedMult;
      const pulse = 1 + Math.sin(t * 3) * (cinematicActive ? 0.14 : 0.05);
      coreMeshRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 0, -45]}>
      {/* Multi-tiered Circular Altar Base */}
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.2, 3.8, 0.5, 24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.58, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.2, 24]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive={coreColor}
          emissiveIntensity={0.25}
          roughness={0.3}
          metalness={0.85}
        />
      </mesh>

      {/* Core Energy Crystal */}
      <mesh ref={coreMeshRef} position={[0, 2.8, 0]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={cinematicActive ? 3.2 : 1.7}
          roughness={0.12}
          metalness={0.9}
          wireframe={!isActivated}
        />
      </mesh>

      {/* Concentric Gyro Rings */}
      <mesh ref={outerRingRef} position={[0, 2.8, 0]}>
        <torusGeometry args={[2.15, 0.065, 12, 48]} />
        <meshStandardMaterial
          color={isActivated ? '#38bdf8' : '#a855f7'}
          emissive={isActivated ? '#22d3ee' : '#9333ea'}
          emissiveIntensity={1.6}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 2.8, 0]}>
        <torusGeometry args={[1.65, 0.05, 12, 40]} />
        <meshStandardMaterial
          color={isActivated ? '#10b981' : '#ef4444'}
          emissive={isActivated ? '#10b981' : '#dc2626'}
          emissiveIntensity={1.6}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Vertical Sky Beam on Restoration */}
      {isActivated && (
        <mesh position={[0, 12, 0]}>
          <cylinderGeometry args={[0.45, 1.35, 22, 20, 1, true]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={cinematicActive ? 0.36 : 0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      <pointLight
        position={[0, 3.6, 0]}
        color={coreColor}
        intensity={cinematicActive ? 14 : 6}
        distance={26}
      />
    </group>
  );
};

export const ForumKingdomWorld: React.FC = () => {
  const {
    state,
    nearestInteractable,
    restorationCinematicActive,
    restorationStage,
  } = useGame();

  const restored = state.forumRestored || (restorationCinematicActive && restorationStage >= 3);

  const holoTextures = useMemo(() => {
    return {
      forumSign: createHoloTexture(
        'FORUM KINGDOM // SECTOR 01',
        ['THREADS ARCHIVED: 1,420,918', 'STATUS: MEMORY CORRUPTED', 'WELCOME TO THE COMMONS'],
        restored ? '#10b981' : '#22d3ee'
      ),
      gallerySign: createHoloTexture(
        'MEMBER GALLERY // FOUNDERS',
        ['ARCHON_ZERO · MIRA_V · SOL', 'AVATAR SNAPSHOTS: 409', 'PRESERVATION PLEDGE ACTIVE'],
        '#a855f7'
      ),
      debateLeft: createHoloTexture(
        'MOTION A: SUNSET BOARDS',
        ['"Activity dropped 60%..."', '"Archive read-only mode?"', 'VOTE TALLY: INCOMPLETE'],
        '#38bdf8'
      ),
      debateRight: createHoloTexture(
        'MOTION B: DEFEND MIRRORS',
        ['"Records are being scrubbed!"', '"Do not surrender history!"', 'ALERT: OVERRIDE DETECTED'],
        restored ? '#10b981' : '#ef4444'
      ),
      modAlert: createHoloTexture(
        restored ? 'AUDIT RESTORED // CLEAN' : 'PURGE_HISTORY_CASCADE',
        [
          restored ? 'INTEGRITY: 100% VERIFIED' : '94.6% TABLES DROPPED',
          'ORIGIN: EXTERNAL_DIRECTIVE',
          restored ? 'LOCKS RELEASED' : 'QUORUM BYPASSED',
        ],
        restored ? '#10b981' : '#ef4444'
      ),
    };
  }, [restored]);

const StreetLightPost: React.FC<{ position: [number, number, number]; accentColor?: string }> = ({
  position,
  accentColor = '#22d3ee',
}) => {
  return (
    <group position={position}>
      {/* Light Pole */}
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 4.4, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Arm Extension */}
      <mesh position={[0.4, 4.2, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
        <boxGeometry args={[1.0, 0.08, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.9} />
      </mesh>
      {/* Light Fixture */}
      <mesh position={[0.8, 4.0, 0]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={2.5} />
      </mesh>
      <pointLight position={[0.8, 3.8, 0]} color={accentColor} intensity={2.2} distance={12} />
    </group>
  );
};

const CityPerimeterWall: React.FC = () => {
  return (
    <group>
      {/* North Wall */}
      <mesh position={[0, 6, -92]} castShadow receiveShadow>
        <boxGeometry args={[184, 12, 4]} />
        <meshStandardMaterial color="#0b1120" roughness={0.7} metalness={0.5} />
      </mesh>
      {/* South Wall */}
      <mesh position={[0, 6, 42]} castShadow receiveShadow>
        <boxGeometry args={[184, 12, 4]} />
        <meshStandardMaterial color="#0b1120" roughness={0.7} metalness={0.5} />
      </mesh>
      {/* West Wall */}
      <mesh position={[-92, 6, -25]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[138, 12, 4]} />
        <meshStandardMaterial color="#0b1120" roughness={0.7} metalness={0.5} />
      </mesh>
      {/* East Wall */}
      <mesh position={[92, 6, -25]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[138, 12, 4]} />
        <meshStandardMaterial color="#0b1120" roughness={0.7} metalness={0.5} />
      </mesh>
    </group>
  );
};

const WorldGround: React.FC<{ restored: boolean }> = ({ restored }) => {
  return (
    <group>
      {/* Continuous 180m x 180m Dark Metallic Cyber Terrain Floor */}
      <mesh position={[0, -0.22, -25]} receiveShadow>
        <boxGeometry args={[184, 0.4, 138]} />
        <meshStandardMaterial color="#0b1120" roughness={0.65} metalness={0.35} />
      </mesh>

      {/* Sidewalk Plazas for Districts */}
      {/* District 01 Forum Plaza Floor */}
      <mesh position={[0, -0.01, 12]} receiveShadow>
        <boxGeometry args={[32, 0.08, 36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.5} />
      </mesh>
      {/* District 02 Gallery Concourse Floor */}
      <mesh position={[-22, -0.01, -8]} receiveShadow>
        <boxGeometry args={[32, 0.08, 28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.5} />
      </mesh>
      {/* District 03 Discussion Hall Plaza Floor */}
      <mesh position={[22, -0.01, -8]} receiveShadow>
        <boxGeometry args={[32, 0.08, 28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.5} />
      </mesh>

      {/* Streetlamps outlining the city streetscape */}
      <StreetLightPost position={[-6, 0, 18]} accentColor="#22d3ee" />
      <StreetLightPost position={[6, 0, 18]} accentColor="#22d3ee" />
      <StreetLightPost position={[-20, 0, -2]} accentColor="#a855f7" />
      <StreetLightPost position={[20, 0, -2]} accentColor="#38bdf8" />
      <StreetLightPost position={[-14, 0, -24]} accentColor="#ef4444" />
      <StreetLightPost position={[0, 0, -42]} accentColor="#f59e0b" />

      {/* Perimeter City Walls */}
      <CityPerimeterWall />
    </group>
  );
};

const MainRoad: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  rotationY?: number;
  label?: string;
  accentColor?: string;
}> = ({ position, size, rotationY = 0, label, accentColor = '#22d3ee' }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Road Surface */}
      <mesh position={[0, -0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[size[0], 0.12, size[2]]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
      </mesh>
      {/* Raised Slate Curb Borders */}
      <mesh position={[-size[0] / 2 - 0.12, 0.02, 0]} castShadow>
        <boxGeometry args={[0.24, 0.2, size[2]]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[size[0] / 2 + 0.12, 0.02, 0]} castShadow>
        <boxGeometry args={[0.24, 0.2, size[2]]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Embedded Central Directional Arrow Strip */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.32, size[2] * 0.85]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
};

const FuturisticBridge: React.FC<{
  position: [number, number, number];
  length: number;
  width?: number;
  rotationY?: number;
  accentColor?: string;
}> = ({ position, length, width = 4.2, rotationY = 0, accentColor = '#38bdf8' }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bridge Deck */}
      <mesh position={[0, -0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.22, length]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Side Safety Railings */}
      <mesh position={[-width / 2 - 0.1, 0.45, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, length]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.9} />
      </mesh>
      <mesh position={[width / 2 + 0.1, 0.45, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, length]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.9} />
      </mesh>
      {/* Glowing Stanchion Lights */}
      {[-length / 3, 0, length / 3].map((z, idx) => (
        <group key={`stanchion_${idx}`} position={[0, 0.85, z]}>
          <mesh position={[-width / 2 - 0.1, 0, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[width / 2 + 0.1, 0, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const DirectionalSign: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  textLeft: string;
  textRight: string;
  accentColor?: string;
}> = ({ position, rotationY = 0, textLeft, textRight, accentColor = '#22d3ee' }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Sign Post */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 3.6, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Signboard Panel */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[2.8, 0.8, 0.1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
      </mesh>
      <mesh position={[0, 3.2, 0.06]}>
        <boxGeometry args={[2.6, 0.65, 0.02]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
};

const SecurityGate: React.FC<{
  position: [number, number, number];
  unlocked: boolean;
  label: string;
}> = ({ position, unlocked, label }) => {
  const laserColor = unlocked ? '#10b981' : '#ef4444';

  return (
    <group position={position}>
      {/* Left Gate Pillar */}
      <mesh position={[-2.4, 2.2, 0]} castShadow>
        <boxGeometry args={[0.6, 4.4, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Right Gate Pillar */}
      <mesh position={[2.4, 2.2, 0]} castShadow>
        <boxGeometry args={[0.6, 4.4, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Gate Top Arch */}
      <mesh position={[0, 4.2, 0]} castShadow>
        <boxGeometry args={[5.4, 0.5, 0.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
      </mesh>
      {/* Laser Barrier Beams (Active when locked, retracted when unlocked) */}
      {!unlocked && (
        <group position={[0, 2.0, 0]}>
          {[0.8, 1.6, 2.4, 3.2].map((y, idx) => (
            <mesh key={`laser_${idx}`} position={[0, y - 2.0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 4.2, 8]} />
              <meshBasicMaterial color={laserColor} />
            </mesh>
          ))}
          <pointLight color={laserColor} intensity={3.0} distance={6} />
        </group>
      )}
    </group>
  );
};

const ModularBuilding: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  accentColor?: string;
  label?: string;
  doorOffsetZ?: number;
}> = ({ position, size, accentColor = '#22d3ee', label, doorOffsetZ }) => {
  const doorZ = doorOffsetZ ?? size[2] / 2;
  return (
    <group position={position}>
      {/* Exterior Architectural Shell */}
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size[0], size[1], size[2]]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Entrance Door Frame Accent */}
      <mesh position={[0, 1.8, doorZ]}>
        <boxGeometry args={[3.2, 3.6, 0.25]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
      </mesh>
      {/* Interior Floor Slate */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[size[0] - 0.4, 0.2, size[2] - 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Interior Chamber Ambient Light */}
      <pointLight position={[0, size[1] - 0.5, 0]} color={accentColor} intensity={4.5} distance={size[0] * 1.5} />
    </group>
  );
};

  return (
    <group>
      {/* Continuous Dark Cyber Terrain Floor */}
      <WorldGround restored={restored} />

      {/* 3D Main Roads & Elevated Bridges Connecting All 5 Sectors */}
      {/* Main Road: Forgotten Forum (Sector 1) -> Central Junction */}
      <MainRoad position={[0, 0, 12]} size={[5.4, 0.12, 28]} accentColor="#22d3ee" />

      {/* Futuristic Bridge: Central Junction -> Member Gallery (Sector 2 West) */}
      <FuturisticBridge position={[-16, 0, 0]} length={18} rotationY={Math.PI / 2} accentColor="#a855f7" />

      {/* Futuristic Bridge: Central Junction -> Discussion Hall (Sector 3 East) */}
      <FuturisticBridge position={[16, 0, 0]} length={18} rotationY={Math.PI / 2} accentColor="#38bdf8" />

      {/* North-West Corridor Road: Central Junction -> Moderator Room (Sector 4) */}
      <MainRoad position={[-12, 0, -20]} size={[4.8, 0.12, 22]} rotationY={Math.PI / 4} accentColor="#ef4444" />

      {/* Central Sanctum Elevated Bridge: Central Junction -> Final Archive (Sector 5) */}
      <FuturisticBridge position={[0, 0, -48]} length={32} width={5.2} accentColor="#f59e0b" />

      {/* 3D Directional Signposts at Major Intersections */}
      <DirectionalSign
        position={[0, 0, 0]}
        textLeft="◄ MEMBER GALLERY"
        textRight="DISCUSSION HALL ►"
        accentColor="#22d3ee"
      />
      <DirectionalSign
        position={[-8, 0, -12]}
        rotationY={Math.PI / 4}
        textLeft="▲ MODERATOR ROOM"
        textRight="FINAL ARCHIVE ►"
        accentColor="#ef4444"
      />

      {/* Physical Security Laser Gates */}
      {/* Gate to Moderator Room (Unlocked after Mission 3 or Domino passage) */}
      <SecurityGate
        position={[-16, 0, -28]}
        unlocked={state.visitedLocations.includes('moderator_room') || state.dominoState.unlockedPassages.length > 0}
        label="MODERATOR ROOM GATE"
      />
      {/* Gate to Final Archive Sanctum (Unlocked after Timeline & Truth Engine) */}
      <SecurityGate
        position={[0, 0, -36]}
        unlocked={state.timelineCompleted && Boolean(state.truthEngineChoice)}
        label="FINAL ARCHIVE CORE GATE"
      />

      {/* ============================================================ */}
      {/* DISTRICT 01: FORGOTTEN FORUM (Community Archive Plaza)       */}
      {/* ============================================================ */}
      <group>
        {/* Walkable Community Archive Building */}
        <ModularBuilding position={[-18, 0, 18]} size={[12, 6, 12]} accentColor="#22d3ee" label="COMMUNITY ARCHIVE" />

        {/* Central Forum Meeting Square Pedestal */}
        <mesh position={[0, 0.15, 18]} castShadow receiveShadow>
          <boxGeometry args={[14, 0.3, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
        </mesh>

        {/* Digital Notice Monuments */}
        {[-6, 6].map((x, idx) => (
          <group key={`notice_${idx}`} position={[x, 0, 22]}>
            <mesh position={[0, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.4, 0.55, 3.6, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.85} />
            </mesh>
            <mesh position={[0, 3.4, 0]}>
              <boxGeometry args={[1.8, 1.2, 0.1]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}

        {/* Holographic Forum Signboard */}
        <mesh position={[0, 4.2, 11]}>
          <planeGeometry args={[6.4, 2.8]} />
          <meshBasicMaterial map={holoTextures.forumSign} transparent opacity={0.92} />
        </mesh>

        <pointLight position={[0, 5, 0]} color="#22d3ee" intensity={12} distance={24} />
      </group>

      {/* ============================================================ */}
      {/* SECTOR 2: MEMBER GALLERY (Spaceship Deck Kit model1.glb)    */}
      {/* ============================================================ */}
      <group>
        {/* Playable 1:1 Scale Environment: Spaceship Deck Kit (392 meshes) */}
        <EnvironmentModelSlot
          assetKey="envModel1"
          position={[-22, 0, -8]}
          scale={1.0}
          restored={restored}
        />

        {/* Floating Holographic Profile Frames */}
        {[
          { x: -31, z: -6, rot: 0.4 },
          { x: -31, z: 6, rot: -0.4 },
          { x: -18, z: -7.5, rot: -0.2 },
          { x: -18, z: 7.5, rot: 0.2 },
        ].map((p, idx) => (
          <group key={`profile_${idx}`} position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]}>
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.7, 0.85, 0.8, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.75} />
            </mesh>
            <mesh position={[0, 2.1, 0]}>
              <boxGeometry args={[1.4, 1.9, 0.08]} />
              <meshStandardMaterial
                color="#a855f7"
                emissive="#9333ea"
                emissiveIntensity={0.65}
                transparent
                opacity={0.75}
              />
            </mesh>
          </group>
        ))}

        <mesh position={[-34.5, 3.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[5.8, 2.6]} />
          <meshBasicMaterial map={holoTextures.gallerySign} transparent opacity={0.92} />
        </mesh>

        <pointLight position={[-24, 5.5, 0]} color="#a855f7" intensity={14} distance={24} />
      </group>

      {/* ============================================================ */}
      {/* SECTOR 3: DISCUSSION HALL (x: 12..36, z: -12..12)            */}
      {/* ============================================================ */}
      <group>
        {/* Debate Stage */}
        <mesh position={[31.2, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.9, 10.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
        </mesh>

        {/* Twin Giant Holographic Debate Screens */}
        <mesh position={[33.2, 3.7, -3.2]} rotation={[0, -Math.PI / 2 + 0.15, 0]}>
          <planeGeometry args={[5.2, 2.6]} />
          <meshBasicMaterial map={holoTextures.debateLeft} transparent opacity={0.92} />
        </mesh>
        <mesh position={[33.2, 3.7, 3.2]} rotation={[0, -Math.PI / 2 - 0.15, 0]}>
          <planeGeometry args={[5.2, 2.6]} />
          <meshBasicMaterial map={holoTextures.debateRight} transparent opacity={0.92} />
        </mesh>

        {/* Auditorium Tiered Benches (tilted when corrupted, leveled when restored) */}
        {[-6, -2, 2, 6].map((z, idx) => (
          <mesh
            key={`bench_${idx}`}
            position={[22, 0.32, z]}
            rotation={[0, 0, restored ? 0 : (idx % 2 === 0 ? 0.08 : -0.1)]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.3, 0.5, 3.2]} />
            <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.4} />
          </mesh>
        ))}

        <pointLight position={[24, 5.5, 0]} color="#38bdf8" intensity={14} distance={24} />
      </group>

      {/* ============================================================ */}
      {/* SECTOR 4: MODERATOR ROOM (x: -26..-6, z: -34..-16)           */}
      {/* ============================================================ */}
      <group>
        {/* Server Racks */}
        {[-28, -25, -22].map((z, idx) => (
          <group key={`rack_${idx}`} position={[-22.4, 0, z]}>
            <mesh position={[0, 1.75, 0]} castShadow>
              <boxGeometry args={[1.6, 3.5, 2.2]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
            </mesh>
            <mesh position={[0.82, 2.1, 0]}>
              <boxGeometry args={[0.04, 1.8, 1.4]} />
              <meshStandardMaterial
                color={restored ? '#10b981' : '#ef4444'}
                emissive={restored ? '#10b981' : '#ef4444'}
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        ))}

        {/* Security Pillar */}
        <mesh position={[-14, 1.8, -19.8]} castShadow>
          <boxGeometry args={[2.1, 3.6, 2.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.75} />
        </mesh>

        {/* Moderator Alert Hologram */}
        <mesh position={[-16, 3.8, -33.2]}>
          <planeGeometry args={[6.0, 2.6]} />
          <meshBasicMaterial map={holoTextures.modAlert} transparent opacity={0.94} />
        </mesh>

        <pointLight
          position={[-16, 4.8, -25]}
          color={restored ? '#10b981' : '#ef4444'}
          intensity={14}
          distance={22}
        />
      </group>

      {/* ============================================================ */}
      {/* SECTOR 5: FINAL ARCHIVE SANCTUM (Six-Port Hub model2.glb)   */}
      {/* ============================================================ */}
      <group>
        {/* Playable 1:1 Scale Grounded Sanctum Architecture: Six-Port Hub (181 meshes) */}
        <EnvironmentModelSlot
          assetKey="envModel2"
          position={[0, 0, -75.0]}
          scale={1.0}
          restored={restored}
        />

        {/* Sanctum Colonnade */}
        {[
          [-10.5, -39],
          [10.5, -39],
          [-10.5, -51],
          [10.5, -51],
        ].map(([x, z], i) => (
          <group key={`sanctum_col_${i}`} position={[x, 0, z]}>
            <mesh position={[0, 3.5, 0]} castShadow material={wallMaterial}>
              <cylinderGeometry args={[0.55, 0.75, 7, 8]} />
            </mesh>
            <mesh position={[0, 6.6, 0]}>
              <cylinderGeometry args={[0.7, 0.7, 0.25, 8]} />
              <meshStandardMaterial
                color={restored ? '#22d3ee' : '#a855f7'}
                emissive={restored ? '#22d3ee' : '#9333ea'}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}

        {/* Corrupted Red Energy Shards (vanish when restored!) */}
        {!restored &&
          [
            [-6, 2.2, -52],
            [6, 2.6, -52],
            [-8, 1.9, -40],
            [8, 2.1, -40],
          ].map(([x, y, z], i) => (
            <mesh key={`corrupt_${i}`} position={[x, y, z]} rotation={[0.4, i, 0.3]}>
              <tetrahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#dc2626"
                emissiveIntensity={1.8}
                roughness={0.2}
              />
            </mesh>
          ))}

        {/* Central Archive Core */}
        <CentralArchiveCore
          restored={state.forumRestored}
          cinematicActive={restorationCinematicActive}
          stage={restorationStage}
          highlighted={nearestInteractable?.id === 'central_archive_core'}
        />

        {/* Holographic Timeline Console */}
        <InteractiveTerminal
          position={[-6.8, 0, -45]}
          accent="#a855f7"
          completed={state.timelineCompleted}
          highlighted={nearestInteractable?.id === 'timeline_console'}
          rotationY={Math.PI / 2}
        />

        {/* Truth Engine Console */}
        <InteractiveTerminal
          position={[6.8, 0, -45]}
          accent="#f59e0b"
          completed={Boolean(state.truthEngineChoice)}
          highlighted={nearestInteractable?.id === 'truth_engine_console'}
          rotationY={-Math.PI / 2}
        />
      </group>

      {/* ============================================================ */}
      {/* ALL 5 COLLECTIBLE RELICS                                     */}
      {/* ============================================================ */}
      {RELICS.map((r) => (
        <RelicPedestal
          key={r.id}
          id={r.id}
          name={r.name}
          position={r.position}
          collected={state.collectedRelics.includes(r.id)}
          highlighted={nearestInteractable?.id === `relic_${r.id}`}
        />
      ))}

      {/* ============================================================ */}
      {/* ALL 3 INVESTIGATION TERMINALS                                */}
      {/* ============================================================ */}
      {INVESTIGATIONS.map((inv) => (
        <InteractiveTerminal
          key={inv.id}
          position={inv.position}
          accent="#38bdf8"
          completed={state.completedInvestigations.includes(inv.id)}
          highlighted={nearestInteractable?.id === `inv_${inv.id}`}
        />
      ))}

      {/* ============================================================ */}
      {/* ALL 3 PUZZLE TERMINALS                                       */}
      {/* ============================================================ */}
      {PUZZLES.map((p) => (
        <InteractiveTerminal
          key={p.id}
          position={p.position}
          accent="#22d3ee"
          completed={state.solvedPuzzles.includes(p.id)}
          highlighted={nearestInteractable?.id === `puzzle_${p.id}`}
        />
      ))}

      {/* Floating Dust & Digital Particles */}
      {state.graphicsSettings.particles && (
        <FloatingParticles
          count={state.graphicsSettings.quality === 'high' ? 450 : 180}
          restored={restored}
        />
      )}
    </group>
  );
};
