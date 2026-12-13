import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  addThreePointLighting,
  createBrewnsCup,
  createCinnamonRoll,
  createIcedDrinkCup,
  createOpenCup,
  createOverheadTableScene,
  createSlowRoastBag,
  detectSoftwareWebGL,
} from './models';

export type SnapshotKey =
  | 'espresso'
  | 'latte'
  | 'iced_matcha'
  | 'cinnamon_roll'
  | 'iced_latte'
  | 'slow_roast'
  | 'matcha_tiramisu'
  | 'overhead_table';

export type StudioSnapshotMap = Record<SnapshotKey, string>;

let cachedSnapshots: StudioSnapshotMap | null = null;

function createSoftShadowCanvas(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(18, 12, 8, 0.36)');
  grad.addColorStop(0.5, 'rgba(18, 12, 8, 0.14)');
  grad.addColorStop(1, 'rgba(18, 12, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function generateStudioSnapshots(): StudioSnapshotMap {
  if (cachedSnapshots) return cachedSnapshots;

  const isSoftwareGl = detectSoftwareWebGL();
  const width = 640;
  const height = 640;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const shadowTex = createSoftShadowCanvas();
  const shadowPlaneGeo = new THREE.PlaneGeometry(2.6, 2.6);
  shadowPlaneGeo.rotateX(-Math.PI * 0.5);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });

  const renderProduct = (
    buildFn: () => THREE.Object3D,
    camPos: [number, number, number],
    lookAt: [number, number, number],
    fov = 30,
    withShadow = true,
  ): string => {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    addThreePointLighting(scene, false);

    const obj = buildFn();
    scene.add(obj);

    if (withShadow) {
      const shadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
      shadow.position.y = -0.01;
      scene.add(shadow);
    }

    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 40);
    camera.position.set(...camPos);
    camera.lookAt(...lookAt);

    renderer.setClearColor(0x000000, 0);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        if (m.geometry !== shadowPlaneGeo) m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else if (m.material !== shadowPlaneMat) {
          m.material.dispose();
        }
      }
    });

    return url;
  };

  // 1. Espresso
  const espresso = renderProduct(
    () => createOpenCup('espresso'),
    [0, 1.55, 3.05],
    [0, 0.62, 0],
    31,
  );

  // 2. Latte
  const latte = renderProduct(
    () => createOpenCup('latte'),
    [0, 1.85, 3.45],
    [0, 0.85, 0],
    31,
  );

  // 3. Iced Matcha
  const iced_matcha = renderProduct(
    () => createIcedDrinkCup('matcha', isSoftwareGl),
    [0, 1.55, 4.15],
    [0, 1.05, 0],
    31,
  );

  // 4. Cinnamon Roll
  const cinnamon_roll = renderProduct(
    () => createCinnamonRoll(),
    [0, 1.85, 3.35],
    [0, 0.28, 0],
    32,
  );

  // 5. Iced Latte (for Clock center)
  const iced_latte = renderProduct(
    () => createIcedDrinkCup('latte', isSoftwareGl),
    [0, 1.45, 4.15],
    [0, 1.05, 0],
    30,
    false,
  );

  // 6. Slow Roast Bag
  const slow_roast = renderProduct(
    () => {
      const g = createSlowRoastBag();
      g.rotation.y = -0.24;
      return g;
    },
    [0, 1.55, 4.9],
    [0, 1.25, 0],
    32,
  );

  // 7. Matcha Tiramisu slice solo
  const matcha_tiramisu = renderProduct(
    () => {
      const g = new THREE.Group();
      const pGeo = new THREE.CylinderGeometry(1.1, 0.9, 0.08, 48);
      const pMesh = new THREE.Mesh(
        pGeo,
        new THREE.MeshStandardMaterial({ color: 0xeae7df, roughness: 0.35 }),
      );
      pMesh.position.y = 0.04;
      g.add(pMesh);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.16, 0.84),
        new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.85 }),
      );
      base.position.y = 0.16;
      g.add(base);
      const cream = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.18, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xf4efe3, roughness: 0.42 }),
      );
      cream.position.y = 0.32;
      g.add(cream);
      const dust = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.05, 0.86),
        new THREE.MeshStandardMaterial({ color: 0x3b6a24, roughness: 0.96 }),
      );
      dust.position.y = 0.43;
      g.add(dust);
      g.rotation.y = 0.55;
      return g;
    },
    [0, 1.65, 3.25],
    [0, 0.25, 0],
    30,
  );

  // 8. Overhead Tabletop ("COFFEE FOR RIGHT NOW") rendered at 1440x900
  renderer.setSize(1440, 900);
  const tableScene = new THREE.Scene();
  tableScene.background = new THREE.Color(0x0b0a09);
  tableScene.environment = envTex;

  const tKey = new THREE.DirectionalLight(0xfff1e0, 2.4);
  tKey.position.set(-4.0, 7.5, -2.5);
  tKey.castShadow = true;
  tKey.shadow.mapSize.set(1024, 1024);
  const td = 5;
  tKey.shadow.camera.left = -td;
  tKey.shadow.camera.right = td;
  tKey.shadow.camera.top = td;
  tKey.shadow.camera.bottom = -td;
  tKey.shadow.bias = -0.0005;
  tableScene.add(tKey);

  const tHemi = new THREE.HemisphereLight(0xd8dcd6, 0x161412, 0.7);
  tableScene.add(tHemi);

  const tableGroup = createOverheadTableScene();
  tableScene.add(tableGroup);

  const tCam = new THREE.PerspectiveCamera(34, 1440 / 900, 0.1, 30);
  tCam.position.set(0.1, 5.2, 2.45);
  tCam.lookAt(0, 0.05, 0.05);

  renderer.setClearColor(0x0b0a09, 1);
  renderer.render(tableScene, tCam);
  const overhead_table = renderer.domElement.toDataURL('image/jpeg', 0.9);

  tableScene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.geometry.dispose();
      if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
      else m.material.dispose();
    }
  });

  // Dispose shared resources
  shadowPlaneGeo.dispose();
  shadowPlaneMat.dispose();
  shadowTex.dispose();
  envTex.dispose();
  renderer.dispose();

  // Keep reference to createBrewnsCup clean for tree-shaking safety
  void createBrewnsCup;

  cachedSnapshots = {
    espresso,
    latte,
    iced_matcha,
    cinnamon_roll,
    iced_latte,
    slow_roast,
    matcha_tiramisu,
    overhead_table,
  };
  return cachedSnapshots;
}
