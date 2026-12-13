import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  addThreePointLighting,
  afterDraw,
  applyStudioEnvironment,
  createBrewnsCup,
  createCoffeeBeanGeometry,
  createCoffeeBeanMaterial,
  createStudioRenderer,
  detectSoftwareWebGL,
} from '../three/models';

interface Philosophy3DCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

interface BeanData {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  vel: THREE.Vector3;
  scale: number;
  phase: number;
}

const _dummy = new THREE.Object3D();

export const Philosophy3DCanvas: React.FC<Philosophy3DCanvasProps> = ({
  scrollProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 850;

    const renderer = createStudioRenderer(width, height, isSoftwareGl, true);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);
    addThreePointLighting(scene, true);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.5, 7.6);

    // 1. Instanced 3D Roasted Coffee Beans (36 tumbling beans across depth planes)
    const beanCount = 36;
    const beanGeo = createCoffeeBeanGeometry();
    const beanMat = createCoffeeBeanMaterial();
    const beansMesh = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
    beansMesh.frustumCulled = false;

    const beansData: BeanData[] = [];
    for (let i = 0; i < beanCount; i++) {
      const x = (Math.random() - 0.5) * 9.5;
      const y = (Math.random() - 0.5) * 5.8 + 0.5;
      const z = (Math.random() - 0.5) * 4.5 - 1.2;
      beansData.push({
        pos: new THREE.Vector3(x, y, z),
        rot: new THREE.Euler(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.4,
        ),
        scale: 0.72 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
      });
    }
    scene.add(beansMesh);

    // 2. Large foreground brewns cup rising and rotating on scroll (matching video 00:05 / 00:07 -> 00:09)
    const heroCup = createBrewnsCup('250 ML');
    heroCup.scale.setScalar(1.42);
    heroCup.position.set(-1.95, -2.5, 1.35);
    heroCup.rotation.set(0.22, -Math.PI * 1.05, -0.32);
    scene.add(heroCup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 850;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const dom = renderer.domElement;
    const onContextLost = (e: Event) => e.preventDefault();
    dom.addEventListener('webglcontextlost', onContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const scrollP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

      // Update floating coffee beans with scroll-driven drift + gentle swirl
      for (let i = 0; i < beanCount; i++) {
        const b = beansData[i];
        b.rot.x += b.vel.x * delta;
        b.rot.y += b.vel.y * delta;
        b.rot.z += b.vel.z * delta;

        const floatY = Math.sin(elapsed * 0.9 + b.phase) * 0.16;
        const scrollLift = scrollP * (1.45 + (i % 5) * 0.28);
        const swirlAngle = scrollP * 0.55 * (i % 2 === 0 ? 1 : -0.6);
        const bx = b.pos.x * Math.cos(swirlAngle) - b.pos.z * Math.sin(swirlAngle) * 0.25;

        _dummy.position.set(bx, b.pos.y + floatY + scrollLift - 0.75, b.pos.z);
        _dummy.rotation.set(
          b.rot.x + scrollP * 2.2,
          b.rot.y + scrollP * 3.1,
          b.rot.z + scrollP * 1.4,
        );
        _dummy.scale.setScalar(b.scale);
        _dummy.updateMatrix();
        beansMesh.setMatrixAt(i, _dummy.matrix);
      }
      beansMesh.instanceMatrix.needsUpdate = true;

      // Scroll-driven 3D cup trajectory & 360-degree hero rotation matching reference video:
      // 00:07 entry (tilted right, back/side turning in) ->
      // 00:08 mid-section (front brewns label faces viewer squarely beside copy) ->
      // 00:09 exit (tilts left/forward as it rises toward upper-left corner)
      const isNarrow = (container.clientWidth || 1200) < 768;
      const targetCupX = isNarrow
        ? THREE.MathUtils.lerp(0.15, -0.1, scrollP)
        : THREE.MathUtils.lerp(-2.05, -1.55, scrollP);
      const targetCupY = isNarrow
        ? THREE.MathUtils.lerp(-2.95, 1.15, scrollP)
        : THREE.MathUtils.lerp(-3.1, 1.2, scrollP);
      const targetCupZ = THREE.MathUtils.lerp(1.1, 1.55, Math.sin(scrollP * Math.PI));

      // Full 360-degree Y spin landing face-forward (0 rad) right at scrollP ~ 0.52
      const targetCupRotY = THREE.MathUtils.lerp(-Math.PI * 1.04, Math.PI * 0.96, scrollP);
      // Editorial Z tilt: tilts right on entry (-0.32) -> upright at center -> tilts left on exit (+0.26)
      const targetCupRotZ = THREE.MathUtils.lerp(-0.32, 0.28, scrollP);
      // Perspective X pitch: lid visible on entry (+0.24) -> level (+0.05) -> slight upward tilt (-0.16)
      const targetCupRotX = THREE.MathUtils.lerp(0.24, -0.16, scrollP);

      heroCup.position.x = THREE.MathUtils.damp(heroCup.position.x, targetCupX, 10, delta);
      heroCup.position.y = THREE.MathUtils.damp(heroCup.position.y, targetCupY, 10, delta);
      heroCup.position.z = THREE.MathUtils.damp(heroCup.position.z, targetCupZ, 10, delta);
      heroCup.rotation.x = THREE.MathUtils.damp(heroCup.rotation.x, targetCupRotX, 10, delta);
      heroCup.rotation.y = THREE.MathUtils.damp(heroCup.rotation.y, targetCupRotY, 10, delta);
      heroCup.rotation.z = THREE.MathUtils.damp(heroCup.rotation.z, targetCupRotZ, 10, delta);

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
      dom.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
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
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
};
