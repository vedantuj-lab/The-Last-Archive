import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../../systems/GameStore';
import { RELICS } from '../../data/forumKingdomData';

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _currentTarget = new THREE.Vector3(0, 1.3, 27);
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();

export const ThirdPersonCamera: React.FC = () => {
  const {
    state,
    activeModal,
    restorationCinematicActive,
    restorationStage,
    cameraRecenterCounter,
    playerTransformRef,
  } = useGame();

  const { gl, camera, scene } = useThree();

  const yawRef = useRef(0); // Camera azimuth behind character
  const pitchRef = useRef(0.28); // Elevated slightly above character for wide framing
  const distRef = useRef(6.2); // Expands follow distance so character occupies ~12% screen height
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const initializedRef = useRef(false);

  // Recenter camera behind character when requested
  useEffect(() => {
    if (cameraRecenterCounter > 0) {
      yawRef.current = playerTransformRef.current.yaw + Math.PI;
      pitchRef.current = 0.36;
    }
  }, [cameraRecenterCounter, playerTransformRef]);

  // Mouse orbit drag & wheel zoom
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (state.screen !== 'playing' || activeModal || restorationCinematicActive) return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current -= dx * 0.0065;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dy * 0.005,
        0.12,
        1.12
      );
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (state.screen !== 'playing' || activeModal || restorationCinematicActive) return;
      distRef.current = THREE.MathUtils.clamp(
        distRef.current + e.deltaY * 0.004,
        3.6,
        10.8
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [activeModal, gl.domElement, restorationCinematicActive, state.screen]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    // 1. Main Menu / Intro / Map / Ending: dramatic slow orbit around Final Archive Core or Entry Plinth
    if (state.screen === 'menu' || state.screen === 'intro' || state.screen === 'map') {
      const angle = t * 0.14;
      _desiredPos.set(Math.sin(angle) * 14, 6.2, -45 + Math.cos(angle) * 14);
      _desiredTarget.set(0, 2.5, -45);
      camera.position.lerp(_desiredPos, 1 - Math.exp(-3 * dt));
      _currentTarget.lerp(_desiredTarget, 1 - Math.exp(-3 * dt));
      camera.lookAt(_currentTarget);
      return;
    }

    // 2. Restoration Cinematic Choreography
    if (restorationCinematicActive) {
      const stageAngle = t * 0.35;
      if (restorationStage <= 2) {
        // Focus closely on Central Archive Core activating
        _desiredPos.set(Math.sin(stageAngle) * 7.5, 3.8, -45 + Math.cos(stageAngle) * 7.5);
        _desiredTarget.set(0, 3.0, -45);
      } else if (restorationStage <= 4) {
        // Sweep upward as energy erupts
        _desiredPos.set(Math.sin(stageAngle) * 13, 8.2, -45 + Math.cos(stageAngle) * 13);
        _desiredTarget.set(0, 2.8, -45);
      } else {
        // Pull back to reveal the restored civilization
        _desiredPos.set(0, 15.5, -18);
        _desiredTarget.set(0, 2.0, -45);
      }
      camera.position.lerp(_desiredPos, 1 - Math.exp(-2.6 * dt));
      _currentTarget.lerp(_desiredTarget, 1 - Math.exp(-3.2 * dt));
      camera.lookAt(_currentTarget);
      return;
    }

    // 3. Relic Close-Up Inspection Shot
    if (activeModal && activeModal.type === 'relic') {
      const relic = RELICS.find((r) => r.id === activeModal.relicId);
      if (relic) {
        _desiredTarget.set(relic.position[0], relic.position[1] + 0.3, relic.position[2]);
        _desiredPos.set(
          relic.position[0] + Math.sin(t * 0.45) * 2.3,
          relic.position[1] + 1.15,
          relic.position[2] + Math.cos(t * 0.45) * 2.3
        );
        camera.position.lerp(_desiredPos, 1 - Math.exp(-5 * dt));
        _currentTarget.lerp(_desiredTarget, 1 - Math.exp(-6 * dt));
        camera.lookAt(_currentTarget);
        return;
      }
    }

    // 4. Standard Third-Person Follow Camera with Raycast Spring-Arm Collision
    const pt = playerTransformRef.current;
    _rayOrigin.set(pt.x, pt.y + 1.38, pt.z);

    const rawHorizDist = Math.cos(pitchRef.current) * distRef.current;
    const rawVertDist = Math.sin(pitchRef.current) * distRef.current;

    const rawCamX = pt.x + Math.sin(yawRef.current) * rawHorizDist;
    const rawCamZ = pt.z + Math.cos(yawRef.current) * rawHorizDist;
    const rawCamY = Math.max(0.85, pt.y + 1.45 + rawVertDist);

    _desiredPos.set(rawCamX, rawCamY, rawCamZ);
    _rayDir.subVectors(_desiredPos, _rayOrigin).normalize();

    _raycaster.set(_rayOrigin, _rayDir);
    _raycaster.far = distRef.current;

    const intersects = _raycaster.intersectObjects(scene.children, true);
    let effectiveDist = distRef.current;

    for (let i = 0; i < intersects.length; i++) {
      const hit = intersects[i];
      if (
        hit.object &&
        hit.object.type === 'Mesh' &&
        !hit.object.name.includes('character') &&
        !hit.object.name.includes('relic') &&
        !hit.object.name.includes('particle')
      ) {
        if (hit.distance < effectiveDist) {
          effectiveDist = Math.max(1.8, hit.distance - 0.35);
          break;
        }
      }
    }

    // Recalculate camera position using raycast effective distance
    const effHorizDist = Math.cos(pitchRef.current) * effectiveDist;
    const effVertDist = Math.sin(pitchRef.current) * effectiveDist;

    const camX = pt.x + Math.sin(yawRef.current) * effHorizDist;
    const camZ = pt.z + Math.cos(yawRef.current) * effHorizDist;
    const camY = Math.max(0.85, pt.y + 1.45 + effVertDist);

    const clampedX = THREE.MathUtils.clamp(camX, -37.5, 37.5);
    const clampedZ = THREE.MathUtils.clamp(camZ, -59.5, 38.5);

    _desiredPos.set(clampedX, camY, clampedZ);
    _desiredTarget.set(pt.x, pt.y + 1.38, pt.z);

    if (!initializedRef.current) {
      camera.position.copy(_desiredPos);
      _currentTarget.copy(_desiredTarget);
      initializedRef.current = true;
    } else {
      const posLambda = 1 - Math.exp(-12 * dt);
      const targetLambda = 1 - Math.exp(-14 * dt);
      camera.position.lerp(_desiredPos, posLambda);
      _currentTarget.lerp(_desiredTarget, targetLambda);
    }

    camera.lookAt(_currentTarget);
  });

  return null;
};
