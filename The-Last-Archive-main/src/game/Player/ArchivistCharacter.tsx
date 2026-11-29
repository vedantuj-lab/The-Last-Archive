import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  INVESTIGATIONS,
  OBSTACLE_BOXES,
  PUZZLES,
  RELICS,
  WALKABLE_ZONES,
} from '../../data/forumKingdomData';
import { useGame, InteractableTarget } from '../../systems/GameStore';
import { audioManager } from '../../audio/AudioManager';
import {
  LoadedCharacterBundle,
  loadCharacterAndAnimations,
} from '../Assets/AssetLoader';

const PLAYER_RADIUS = 0.48;
const WALK_SPEED = 4.8;
const RUN_SPEED = 8.4;
const JUMP_VELOCITY = 6.2;
const GRAVITY = 18.0;

// Pre-allocated math helpers (zero GC inside useFrame)
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function isInsideWalkable(x: number, z: number): boolean {
  // Outer perimeter limits for 5-sector continuous open world
  if (z > 35.2 || z < -85.2) return false;
  if (x < -36.2 || x > 36.2) return false;

  // Sector 1 (Forgotten Forum): x in [-14.5, 14.5], z in [10.0, 35.2]
  if (z >= 10.0) {
    return x >= -14.5 && x <= 14.5;
  }

  // Sector 2 (Member Gallery): x in [-36.2, -10.5], z in [-14.5, 12.0]
  // Sector 3 (Discussion Hall): x in [10.5, 36.2], z in [-14.5, 12.0]
  // Central Junction / Spine: x in [-12.5, 12.5], z in [-35.0, 12.0]
  if (z >= -35.0) {
    if (x >= -12.5 && x <= 12.5) return true;
    if (x <= -10.5 && z >= -14.5 && z <= 12.0) return true;
    if (x >= 10.5 && z >= -14.5 && z <= 12.0) return true;
    // Sector 4 (Moderator Room): x in [-28.5, -4.0], z in [-35.0, -14.0]
    if (x >= -28.5 && x <= -4.0 && z >= -35.0 && z <= -14.0) return true;
    return false;
  }

  // Sector 5 (Final Archive Sanctum & Bridge): x in [-14.5, 14.5], z in [-85.2, -35.0]
  return x >= -14.5 && x <= 14.5;
}

function hitsObstacle(x: number, z: number): boolean {
  for (let i = 0; i < OBSTACLE_BOXES.length; i++) {
    const o = OBSTACLE_BOXES[i];
    if (
      x >= o.minX - PLAYER_RADIUS &&
      x <= o.maxX + PLAYER_RADIUS &&
      z >= o.minZ - PLAYER_RADIUS &&
      z <= o.maxZ + PLAYER_RADIUS
    ) {
      return true;
    }
  }
  return false;
}

function canStandAt(x: number, z: number): boolean {
  return isInsideWalkable(x, z) && !hitsObstacle(x, z);
}

/**
 * Articulated 10-part procedural Archivist fallback rig used only if
 * /assets/characters/character.glb cannot be loaded.
 */
const ProceduralArchivistRig: React.FC<{
  speedRef: React.MutableRefObject<number>;
  isRunningRef: React.MutableRefObject<boolean>;
  isGroundedRef: React.MutableRefObject<boolean>;
  actionAnim: string;
}> = ({ speedRef, isRunningRef, isGroundedRef, actionAnim }) => {
  const hipsRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const coatRef = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(0);

  const materials = useMemo(
    () => ({
      suit: new THREE.MeshStandardMaterial({
        color: '#1e293b',
        roughness: 0.72,
        metalness: 0.18,
      }),
      armor: new THREE.MeshStandardMaterial({
        color: '#334155',
        roughness: 0.34,
        metalness: 0.78,
      }),
      coat: new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.84,
        metalness: 0.1,
      }),
      visor: new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#06b6d4',
        emissiveIntensity: 1.6,
        roughness: 0.15,
        metalness: 0.9,
      }),
      goldTrim: new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#d97706',
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.85,
      }),
    }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = speedRef.current;
    const moving = speed > 0.25;
    const running = isRunningRef.current && moving;

    const rate = running ? 11.5 : moving ? 6.8 : 2.1;
    phaseRef.current += dt * rate;
    const p = phaseRef.current;

    const strideAmp = running ? 0.82 : moving ? 0.52 : 0;
    const armAmp = running ? 0.75 : moving ? 0.42 : 0;

    if (hipsRef.current) {
      const bob = moving
        ? Math.abs(Math.sin(p)) * (running ? 0.08 : 0.04)
        : Math.sin(p) * 0.015;
      hipsRef.current.position.y = 0.88 + (isGroundedRef.current ? bob : 0.04);
    }

    if (torsoRef.current) {
      const targetLean =
        actionAnim === 'restore'
          ? -0.18
          : running
            ? 0.22
            : moving
              ? 0.08
              : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.damp(
        torsoRef.current.rotation.x,
        targetLean,
        10,
        dt
      );
      torsoRef.current.rotation.y = moving ? Math.sin(p) * 0.07 : 0;
    }

    if (headRef.current) {
      headRef.current.rotation.y = moving
        ? Math.sin(p * 0.5) * 0.04
        : Math.sin(p * 0.7) * 0.08;
      headRef.current.rotation.x =
        actionAnim === 'investigate' ? -0.14 : Math.sin(p) * 0.025;
    }

    if (leftLegRef.current && rightLegRef.current) {
      const targetL = moving ? Math.sin(p) * strideAmp : 0;
      const targetR = moving ? -Math.sin(p) * strideAmp : 0;
      leftLegRef.current.rotation.x = THREE.MathUtils.damp(
        leftLegRef.current.rotation.x,
        targetL,
        14,
        dt
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.damp(
        rightLegRef.current.rotation.x,
        targetR,
        14,
        dt
      );
    }

    if (leftArmRef.current && rightArmRef.current) {
      let targetLArmX = moving ? -Math.sin(p) * armAmp : Math.sin(p) * 0.03;
      let targetRArmX = moving ? Math.sin(p) * armAmp : -Math.sin(p) * 0.03;
      let targetRArmZ = -0.12;
      let targetLArmZ = 0.12;

      if (actionAnim === 'interact' || actionAnim === 'investigate') {
        targetRArmX = -1.15;
        targetRArmZ = -0.22;
      } else if (actionAnim === 'discover' || actionAnim === 'restore') {
        targetRArmX = -1.75;
        targetLArmX = actionAnim === 'restore' ? -1.75 : targetLArmX;
        targetRArmZ = -0.35;
        targetLArmZ = 0.35;
      }

      leftArmRef.current.rotation.x = THREE.MathUtils.damp(
        leftArmRef.current.rotation.x,
        targetLArmX,
        12,
        dt
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(
        rightArmRef.current.rotation.x,
        targetRArmX,
        12,
        dt
      );
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(
        leftArmRef.current.rotation.z,
        targetLArmZ,
        10,
        dt
      );
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(
        rightArmRef.current.rotation.z,
        targetRArmZ,
        10,
        dt
      );
    }

    if (coatRef.current) {
      coatRef.current.rotation.x = running ? 0.35 : moving ? 0.16 : 0.04;
    }
  });

  return (
    <group>
      {/* Pelvis / Hips */}
      <group ref={hipsRef} position={[0, 0.88, 0]}>
        <mesh material={materials.armor} castShadow>
          <boxGeometry args={[0.34, 0.16, 0.22]} />
        </mesh>

        {/* Coat tail */}
        <mesh
          ref={coatRef}
          position={[0, -0.18, -0.11]}
          material={materials.coat}
          castShadow
        >
          <boxGeometry args={[0.38, 0.44, 0.05]} />
        </mesh>

        {/* Torso */}
        <group ref={torsoRef} position={[0, 0.12, 0]}>
          <mesh position={[0, 0.24, 0]} material={materials.suit} castShadow>
            <boxGeometry args={[0.4, 0.46, 0.24]} />
          </mesh>
          {/* Chestplate */}
          <mesh position={[0, 0.28, 0.02]} material={materials.armor} castShadow>
            <boxGeometry args={[0.42, 0.28, 0.25]} />
          </mesh>
          {/* Archivist chest core beacon */}
          <mesh position={[0, 0.3, 0.15]} material={materials.visor}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
          </mesh>
          {/* Backpack archive module */}
          <mesh position={[0, 0.26, -0.16]} material={materials.armor} castShadow>
            <boxGeometry args={[0.26, 0.32, 0.1]} />
          </mesh>
          <mesh position={[0, 0.36, -0.22]} material={materials.goldTrim}>
            <boxGeometry args={[0.14, 0.04, 0.03]} />
          </mesh>

          {/* Head + Hooded Helmet */}
          <group ref={headRef} position={[0, 0.56, 0]}>
            <mesh position={[0, 0.12, 0]} material={materials.armor} castShadow>
              <sphereGeometry args={[0.145, 18, 16]} />
            </mesh>
            {/* Glowing Visor */}
            <mesh position={[0, 0.12, 0.11]} material={materials.visor}>
              <boxGeometry args={[0.19, 0.065, 0.08]} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.27, 0.42, 0]}>
            <mesh position={[0, -0.15, 0]} material={materials.suit} castShadow>
              <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
            </mesh>
            <mesh position={[0, -0.4, 0.02]} material={materials.armor} castShadow>
              <capsuleGeometry args={[0.055, 0.24, 6, 10]} />
            </mesh>
          </group>

          {/* Right Arm + Glowing Wrist Archive Scanner */}
          <group ref={rightArmRef} position={[0.27, 0.42, 0]}>
            <mesh position={[0, -0.15, 0]} material={materials.suit} castShadow>
              <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
            </mesh>
            <mesh position={[0, -0.4, 0.02]} material={materials.armor} castShadow>
              <capsuleGeometry args={[0.055, 0.24, 6, 10]} />
            </mesh>
            <mesh position={[0.04, -0.38, 0.04]} material={materials.visor}>
              <boxGeometry args={[0.04, 0.1, 0.08]} />
            </mesh>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.11, -0.06, 0]}>
          <mesh position={[0, -0.22, 0]} material={materials.suit} castShadow>
            <capsuleGeometry args={[0.075, 0.3, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.58, 0]} material={materials.armor} castShadow>
            <capsuleGeometry args={[0.065, 0.3, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.78, 0.04]} material={materials.armor} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.11, -0.06, 0]}>
          <mesh position={[0, -0.22, 0]} material={materials.suit} castShadow>
            <capsuleGeometry args={[0.075, 0.3, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.58, 0]} material={materials.armor} castShadow>
            <capsuleGeometry args={[0.065, 0.3, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.78, 0.04]} material={materials.armor} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const ArchivistCharacter: React.FC = () => {
  const {
    state,
    activeModal,
    restorationCinematicActive,
    actionAnim,
    playerTransformRef,
    setNearestInteractable,
    triggerInteractable,
    syncPlayerLocation,
    openModal,
    recenterCamera,
  } = useGame();

  const characterGroupRef = useRef<THREE.Group>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const speedRef = useRef(0);
  const isRunningRef = useRef(false);
  const isGroundedRef = useRef(true);
  const velYRef = useRef(0);
  const currentLocomotionRef = useRef<'idle' | 'walking' | 'running'>('idle');
  const lastLocationCheckRef = useRef(0);
  const lastInteractCheckRef = useRef(0);
  const nearestRef = useRef<InteractableTarget | null>(null);

  const [bundle, setBundle] = useState<LoadedCharacterBundle | null>(null);

  // Attempt to load /assets/characters/character.glb and /assets/animations/character-animations.glb
  useEffect(() => {
    let mounted = true;
    loadCharacterAndAnimations().then((res) => {
      if (!mounted) return;
      if (res.scene) {
        res.scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            const lowerName = mesh.name.toLowerCase();

            // PBR Cyber-Archivist Suits & Metallic Armor
            if (lowerName.includes('eye') || lowerName.includes('visor') || lowerName.includes('head')) {
              mesh.material = new THREE.MeshStandardMaterial({
                color: '#0f172a',
                emissive: '#22d3ee',
                emissiveIntensity: 2.5,
                roughness: 0.15,
                metalness: 0.9,
              });
            } else if (lowerName.includes('armor') || lowerName.includes('plate') || lowerName.includes('chest')) {
              mesh.material = new THREE.MeshStandardMaterial({
                color: '#334155',
                roughness: 0.28,
                metalness: 0.85,
              });
            } else {
              mesh.material = new THREE.MeshStandardMaterial({
                color: '#1e293b',
                roughness: 0.65,
                metalness: 0.35,
              });
            }
          }
        });
      }
      setBundle(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // AnimationMixer for real GLB character + verified clips
  const mixerState = useMemo(() => {
    if (!bundle || !bundle.scene || bundle.usingFallbackAnimations) return null;
    const mixer = new THREE.AnimationMixer(bundle.scene);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const [key, clip] of Object.entries(bundle.clips)) {
      actions[key] = mixer.clipAction(clip);
    }
    if (actions.idle) {
      actions.idle.play();
    }
    return { mixer, actions };
  }, [bundle]);

  useEffect(() => {
    return () => {
      mixerState?.mixer.stopAllAction();
    };
  }, [mixerState]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      keysRef.current[e.code] = true;

      if (e.code === 'Escape') {
        if (activeModal) {
          openModal(null);
        } else if (state.screen === 'playing' && !restorationCinematicActive) {
          openModal({ type: 'pause' });
        }
        return;
      }

      if (state.screen !== 'playing' || activeModal || restorationCinematicActive) return;

      if (e.code === 'KeyE' && nearestRef.current) {
        e.preventDefault();
        triggerInteractable(nearestRef.current);
      } else if (e.code === 'KeyJ') {
        openModal({ type: 'journal' });
      } else if (e.code === 'KeyM') {
        openModal({ type: 'missions' });
      } else if (e.code === 'KeyR') {
        recenterCamera();
      } else if (e.code === 'Space' && isGroundedRef.current) {
        e.preventDefault();
        velYRef.current = JUMP_VELOCITY;
        isGroundedRef.current = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    activeModal,
    openModal,
    recenterCamera,
    restorationCinematicActive,
    state.screen,
    triggerInteractable,
  ]);

  // Build dynamic list of interactables
  const interactables = useMemo<InteractableTarget[]>(() => {
    const list: InteractableTarget[] = [];

    for (const r of RELICS) {
      if (!state.collectedRelics.includes(r.id)) {
        list.push({
          id: `relic_${r.id}`,
          kind: 'relic',
          label: `Inspect ${r.name}`,
          position: r.position,
          payload: r.id,
        });
      }
    }
    for (const inv of INVESTIGATIONS) {
      list.push({
        id: `inv_${inv.id}`,
        kind: 'investigation',
        label: state.completedInvestigations.includes(inv.id)
          ? `Review ${inv.title}`
          : `Examine ${inv.title}`,
        position: inv.position,
        payload: inv.id,
      });
    }
    for (const p of PUZZLES) {
      list.push({
        id: `puzzle_${p.id}`,
        kind: 'puzzle',
        label: state.solvedPuzzles.includes(p.id)
          ? `Review ${p.title}`
          : `Access ${p.title}`,
        position: p.position,
        payload: p.id,
      });
    }

    list.push({
      id: 'timeline_console',
      kind: 'timeline',
      label: state.timelineCompleted
        ? 'View Reconstructed Timeline'
        : 'Activate Holographic Timeline',
      position: [-6.8, 0, -45],
    });

    list.push({
      id: 'truth_engine_console',
      kind: 'truth_engine',
      label: state.truthEngineChoice
        ? 'Review Truth Engine Verdict'
        : 'Access Truth Engine',
      position: [6.8, 0, -45],
    });

    if (!state.forumRestored) {
      list.push({
        id: 'central_archive_core',
        kind: 'restore_core',
        label:
          state.timelineCompleted && state.truthEngineChoice
            ? 'Activate Central Archive Restoration'
            : 'Inspect Central Archive Core (Sealed)',
        position: [0, 0, -45],
      });
    }

    return list;
  }, [
    state.collectedRelics,
    state.completedInvestigations,
    state.forumRestored,
    state.solvedPuzzles,
    state.timelineCompleted,
    state.truthEngineChoice,
  ]);

  useFrame(({ camera, clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const grp = characterGroupRef.current;
    if (!grp) return;

    const pt = playerTransformRef.current;
    const controlsLocked =
      state.screen !== 'playing' || Boolean(activeModal) || restorationCinematicActive;

    // 1. Movement input (camera-relative)
    let inputX = 0;
    let inputZ = 0;
    if (!controlsLocked) {
      const k = keysRef.current;
      if (k['KeyW'] || k['ArrowUp']) inputZ += 1;
      if (k['KeyS'] || k['ArrowDown']) inputZ -= 1;
      if (k['KeyA'] || k['ArrowLeft']) inputX -= 1;
      if (k['KeyD'] || k['ArrowRight']) inputX += 1;
    }

    const hasMoveInput = inputX !== 0 || inputZ !== 0;
    const shiftHeld = Boolean(keysRef.current['ShiftLeft'] || keysRef.current['ShiftRight']);
    isRunningRef.current = hasMoveInput && shiftHeld;

    const targetSpeed = hasMoveInput ? (shiftHeld ? RUN_SPEED : WALK_SPEED) : 0;
    speedRef.current = THREE.MathUtils.damp(
      speedRef.current,
      targetSpeed,
      hasMoveInput ? 12 : 14,
      dt
    );
    pt.speed = speedRef.current;
    pt.isRunning = isRunningRef.current;

    if (hasMoveInput) {
      camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
      _camForward.normalize();
      _camRight.crossVectors(_camForward, _worldUp).normalize();

      _moveDir
        .set(0, 0, 0)
        .addScaledVector(_camForward, inputZ)
        .addScaledVector(_camRight, inputX)
        .normalize();

      const stepDist = speedRef.current * dt;
      const nextX = pt.x + _moveDir.x * stepDist;
      const nextZ = pt.z + _moveDir.z * stepDist;

      // Sliding collision resolution across X and Z axes independently
      if (canStandAt(nextX, nextZ)) {
        pt.x = nextX;
        pt.z = nextZ;
      } else if (canStandAt(nextX, pt.z)) {
        pt.x = nextX;
      } else if (canStandAt(pt.x, nextZ)) {
        pt.z = nextZ;
      }

      // Smoothly rotate character toward movement direction
      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      let diff = targetYaw - pt.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pt.yaw += diff * Math.min(1, dt * 12);

      if (isGroundedRef.current) {
        audioManager.playFootstep(shiftHeld);
      }
    }

    // 2. Vertical jump & ground clamping
    if (!isGroundedRef.current || velYRef.current !== 0) {
      velYRef.current -= GRAVITY * dt;
      pt.y += velYRef.current * dt;
      if (pt.y <= 0) {
        pt.y = 0;
        velYRef.current = 0;
        isGroundedRef.current = true;
      }
    }

    // Apply transform to character root
    grp.position.set(pt.x, pt.y, pt.z);
    grp.rotation.y = pt.yaw;

    // 3. GLB AnimationMixer state transitions (Idle / Walking / Running)
    if (mixerState) {
      mixerState.mixer.update(dt);
      const desiredState: 'idle' | 'walking' | 'running' =
        speedRef.current > WALK_SPEED + 1.2
          ? 'running'
          : speedRef.current > 0.35
            ? 'walking'
            : 'idle';

      if (desiredState !== currentLocomotionRef.current) {
        const prevAction = mixerState.actions[currentLocomotionRef.current];
        const nextAction =
          mixerState.actions[desiredState] || mixerState.actions.idle;
        if (nextAction && prevAction !== nextAction) {
          nextAction.reset().fadeIn(0.22).play();
          prevAction?.fadeOut(0.22);
        }
        currentLocomotionRef.current = desiredState;
      }
    }

    // 4. Periodic sector check & nearest interactable scan (throttled to ~10Hz)
    const elapsed = clock.elapsedTime;
    if (elapsed - lastLocationCheckRef.current > 0.2) {
      lastLocationCheckRef.current = elapsed;
      syncPlayerLocation(pt.x, pt.z);
    }

    if (elapsed - lastInteractCheckRef.current > 0.1) {
      lastInteractCheckRef.current = elapsed;
      let best: InteractableTarget | null = null;
      let bestDistSq = 3.2 * 3.2; // 3.2m interaction radius
      for (const item of interactables) {
        const dx = item.position[0] - pt.x;
        const dz = item.position[2] - pt.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = item;
        }
      }
      if (nearestRef.current?.id !== best?.id) {
        nearestRef.current = best;
        setNearestInteractable(best);
      }
    }
  });

  return (
    <group ref={characterGroupRef} position={[state.playerPosition[0], 0, state.playerPosition[2]]}>
      {bundle && bundle.scene ? (
        <group>
          <primitive object={bundle.scene} />
          {/* Subtle futuristic Archive wrist/shoulder beacon */}
          <mesh position={[0.24, 1.05, 0.12]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#06b6d4"
              emissiveIntensity={2}
            />
          </mesh>

          {/* Holographic scanner cone projection during character interactions */}
          {actionAnim !== 'none' && (
            <group position={[0, 1.1, 0.45]}>
              <mesh rotation={[Math.PI / 3.8, 0, 0]}>
                <coneGeometry args={[0.85, 1.8, 16, 1, true]} />
                <meshBasicMaterial
                  color={
                    actionAnim === 'discover'
                      ? '#fbbf24'
                      : actionAnim === 'restore'
                        ? '#10b981'
                        : '#22d3ee'
                  }
                  transparent
                  opacity={0.42}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              <pointLight
                color={
                  actionAnim === 'discover'
                    ? '#fbbf24'
                    : actionAnim === 'restore'
                      ? '#10b981'
                      : '#22d3ee'
                }
                intensity={4.0}
                distance={5.5}
              />
            </group>
          )}
        </group>
      ) : (
        <ProceduralArchivistRig
          speedRef={speedRef}
          isRunningRef={isRunningRef}
          isGroundedRef={isGroundedRef}
          actionAnim={actionAnim}
        />
      )}

      {/* Grounding contact shadow disc beneath character */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} depthWrite={false} />
      </mesh>
    </group>
  );
};
