import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  addThreePointLighting,
  afterDraw,
  applyStudioEnvironment,
  createBrewnsCup,
  createSlowRoastBag,
  createStudioRenderer,
  detectSoftwareWebGL,
} from '../three/models';

interface Hero3DCanvasProps {
  focusTarget: 'cup' | 'bag';
  onSelectObject: (target: 'cup' | 'bag') => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  focusTarget,
  onSelectObject,
  scrollProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focusTarget);
  const onSelectRef = useRef(onSelectObject);

  useEffect(() => {
    focusRef.current = focusTarget;
  }, [focusTarget]);

  useEffect(() => {
    onSelectRef.current = onSelectObject;
  }, [onSelectObject]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 620;

    const renderer = createStudioRenderer(width, height, isSoftwareGl, true);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);
    addThreePointLighting(scene, true);

    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 40);
    camera.position.set(0, 1.48, 6.4);
    camera.lookAt(0, 1.15, 0);

    // Build 3D Cup (foreground left) & Slow Roast Bag (midground right)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const cupGroup = createBrewnsCup('250 ML');
    cupGroup.position.set(-0.78, 0.02, 0.85);
    cupGroup.rotation.set(0.04, -1.50, -0.04);
    cupGroup.scale.setScalar(0.95);
    stageGroup.add(cupGroup);

    const bagGroup = createSlowRoastBag();
    bagGroup.position.set(0.92, -0.02, -0.25);
    bagGroup.rotation.set(0.03, -0.22, 0.02);
    bagGroup.scale.setScalar(1.04);
    stageGroup.add(bagGroup);

    // Subtle soft studio contact shadow under objects
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d')!;
    const sgrad = sctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    sgrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    sgrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.25)');
    sgrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;

    const shadowGeo = new THREE.PlaneGeometry(4.8, 2.8);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0.1, -0.04, 0.35);
    stageGroup.add(shadowMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer & drag state
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragRotation = 0;
    let targetDragRotation = 0;
    let dragMoved = false;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 4) dragMoved = true;
        targetDragRotation = Math.max(-0.65, Math.min(0.65, dx * 0.004));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX - targetDragRotation / 0.004;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const cupHits = raycaster.intersectObject(cupGroup, true);
        const bagHits = raycaster.intersectObject(bagGroup, true);
        if (cupHits.length > 0) {
          onSelectRef.current('cup');
        } else if (bagHits.length > 0) {
          onSelectRef.current('bag');
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const onContextLost = (e: Event) => e.preventDefault();
    dom.addEventListener('webglcontextlost', onContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const scrollP = scrollProgressRef.current;

      // Damped drag & focus transitions
      dragRotation = THREE.MathUtils.damp(dragRotation, targetDragRotation, 6, delta);
      if (!isDragging) {
        targetDragRotation = THREE.MathUtils.damp(targetDragRotation, 0, 2.2, delta);
      }

      const cupFocused = focusRef.current === 'cup';
      const targetCupZ = cupFocused ? 1.15 : 0.85;
      const targetCupScale = cupFocused ? 1.01 : 0.94;
      const targetBagZ = cupFocused ? -0.42 : -0.05;
      const targetBagScale = cupFocused ? 1.0 : 1.08;

      cupGroup.position.z = THREE.MathUtils.damp(cupGroup.position.z, targetCupZ, 5, delta);
      const nextCupScale = THREE.MathUtils.damp(cupGroup.scale.x, targetCupScale, 5, delta);
      cupGroup.scale.setScalar(nextCupScale);

      bagGroup.position.z = THREE.MathUtils.damp(bagGroup.position.z, targetBagZ, 5, delta);
      const nextBagScale = THREE.MathUtils.damp(bagGroup.scale.x, targetBagScale, 5, delta);
      bagGroup.scale.setScalar(nextBagScale);

      // Subtle breathing float + scroll parallax
      cupGroup.position.y = 0.04 + Math.sin(elapsed * 1.4) * 0.03 + scrollP * 0.45;
      bagGroup.position.y = -0.02 + Math.cos(elapsed * 1.15) * 0.025 + scrollP * 0.25;

      // Pointer tilt + drag
      const targetStageRotY = pointerX * 0.14 + dragRotation + scrollP * 0.25;
      const targetStageRotX = -pointerY * 0.06 - scrollP * 0.12;
      stageGroup.rotation.y = THREE.MathUtils.damp(stageGroup.rotation.y, targetStageRotY, 4.5, delta);
      stageGroup.rotation.x = THREE.MathUtils.damp(stageGroup.rotation.x, targetStageRotX, 4.5, delta);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        frameId = afterDraw(renderer, tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointerup', onPointerUp);

      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentElement === container) {
        container.removeChild(dom);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D brewns coffee cup and slow roast bag"
    />
  );
};
