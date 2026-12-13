import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBagLabelTexture,
  createBrushedSteelTexture,
  createCoffeeBeanTexture,
  createCoffeeSurfaceTexture,
  createCupLabelTexture,
  createIcedCupDecalTexture,
  createIcedDrinkLiquidTexture,
  createPlateStampTexture,
} from './textures';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function afterDraw(renderer: THREE.WebGLRenderer, cb: () => void): number {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    return window.setTimeout(cb, 80);
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      window.setTimeout(cb, 80);
    }
  };
  return window.setTimeout(poll, 5);
}

export function createStudioRenderer(
  width: number,
  height: number,
  isSoftwareGl: boolean,
  alpha = true,
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
  return envTex;
}

export function addThreePointLighting(scene: THREE.Scene, warm = true): void {
  const key = new THREE.DirectionalLight(warm ? 0xfff0dd : 0xffffff, 2.1);
  key.position.set(4.5, 6.2, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 25;
  const d = 4;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const hemi = new THREE.HemisphereLight(0xf6efe7, 0x2c1b12, 0.95);
  scene.add(hemi);

  const rim = new THREE.DirectionalLight(0xffcda3, 1.35);
  rim.position.set(-4.5, 3.2, -3.5);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xdce6f5, 0.55);
  fill.position.set(-3.5, 1.5, 4.0);
  scene.add(fill);
}

/**
 * Composite 7-part 3D To-Go Cup ("brewns COFFEE HOUSE")
 */
export function createBrewnsCup(volumeText = '250 ML'): THREE.Group {
  const group = new THREE.Group();
  const cupTex = createCupLabelTexture(volumeText);

  // 1. Tapered paper cup body with bottom skirt & rolled top lip
  const cupProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.48, 0.1),
    new THREE.Vector2(0.64, 1.72),
    new THREE.Vector2(0.665, 1.75),
    new THREE.Vector2(0.65, 1.79),
    new THREE.Vector2(0.61, 1.77),
    new THREE.Vector2(0.58, 1.68),
  ];
  const cupGeo = new THREE.LatheGeometry(cupProfile, 56);
  const cupPaperMat = new THREE.MeshStandardMaterial({
    color: 0xefece5,
    roughness: 0.84,
    metalness: 0.02,
  });
  const cupMesh = new THREE.Mesh(cupGeo, cupPaperMat);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  group.add(cupMesh);

  // 2. Printed label sleeve mapped cleanly onto tapered wall
  const labelGeo = new THREE.CylinderGeometry(0.638, 0.483, 1.58, 56, 1, true);
  // Rotate so front of texture faces +Z
  labelGeo.rotateY(-Math.PI * 0.5);
  const labelMat = new THREE.MeshStandardMaterial({
    map: cupTex,
    roughness: 0.82,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.9;
  group.add(labelMesh);

  // 3. Recessed bottom foot disc
  const baseGeo = new THREE.CylinderGeometry(0.455, 0.455, 0.02, 48);
  const baseMesh = new THREE.Mesh(baseGeo, cupPaperMat);
  baseMesh.position.y = 0.03;
  group.add(baseMesh);

  // 4. Contoured dark espresso-black sip lid (multi-tiered Lathe profile)
  const lidProfile = [
    new THREE.Vector2(0.67, 1.69),
    new THREE.Vector2(0.695, 1.71),
    new THREE.Vector2(0.695, 1.81),
    new THREE.Vector2(0.67, 1.84),
    new THREE.Vector2(0.645, 1.88),
    new THREE.Vector2(0.62, 1.98),
    new THREE.Vector2(0.58, 2.02),
    new THREE.Vector2(0.51, 2.02),
    new THREE.Vector2(0.49, 1.95),
    new THREE.Vector2(0.22, 1.93),
    new THREE.Vector2(0.0, 1.93),
  ];
  const lidGeo = new THREE.LatheGeometry(lidProfile, 56);
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x171514,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.castShadow = true;
  group.add(lidMesh);

  // 5. Raised sip spout collar
  const spoutGeo = new THREE.BoxGeometry(0.2, 0.06, 0.12);
  const spout = new THREE.Mesh(spoutGeo, lidMat);
  spout.position.set(0, 2.02, 0.54);
  group.add(spout);

  // 6. Recessed sip opening slit
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x060505 });
  const sipHoleGeo = new THREE.CapsuleGeometry(0.018, 0.07, 4, 8);
  sipHoleGeo.rotateZ(Math.PI * 0.5);
  const sipHole = new THREE.Mesh(sipHoleGeo, holeMat);
  sipHole.position.set(0, 2.052, 0.55);
  group.add(sipHole);

  // 7. Tiny air vent hole in recessed lid deck
  const ventGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.02, 12);
  const vent = new THREE.Mesh(ventGeo, holeMat);
  vent.position.set(0, 1.936, -0.22);
  group.add(vent);

  return group;
}

/**
 * Composite 5-part 3D Gusseted Coffee Bag ("brewns slow roast")
 */
export function createSlowRoastBag(): THREE.Group {
  const group = new THREE.Group();
  const bagTex = createBagLabelTexture();

  // 1. Sculpted gusseted pouch body with realistic roast fill curve & pinched top
  const wSegs = 20;
  const hSegs = 28;
  const dSegs = 8;
  const bodyGeo = new THREE.BoxGeometry(1.62, 2.48, 0.86, wSegs, hSegs, dSegs);
  const pos = bodyGeo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalize Y from 0 (bottom) to 1 (top)
    const ny = (y + 1.24) / 2.48;

    // Taper thickness toward top crimped seal
    const topPinch = ny > 0.72 ? Math.pow((ny - 0.72) / 0.28, 1.4) : 0;
    z *= 1 - topPinch * 0.88;

    // Subtle organic bulge in middle-lower pouch belly
    const belly = Math.sin(ny * Math.PI) * 0.11;
    if (Math.abs(z) > 0.08) {
      z += Math.sign(z) * belly * (1 - Math.abs(x / 0.85) * 0.45);
    }

    // Subtle side gusset inward fold
    if (Math.abs(x) > 0.72 && Math.abs(z) < 0.14) {
      x *= 0.91;
    }

    // Slight top ear flare at sealed edge
    if (ny > 0.88) {
      x *= 1 + (ny - 0.88) * 0.32;
    }

    pos.setXYZ(i, x, y, z);
  }
  bodyGeo.computeVertexNormals();

  const kraftMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd1,
    roughness: 0.88,
    metalness: 0.02,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: bagTex,
    roughness: 0.84,
    metalness: 0.02,
  });

  // Box face order: +x, -x, +y, -y, +z (front), -z (back)
  const bagMesh = new THREE.Mesh(bodyGeo, [
    kraftMat,
    kraftMat,
    kraftMat,
    kraftMat,
    frontMat,
    kraftMat,
  ]);
  bagMesh.position.y = 1.24;
  bagMesh.castShadow = true;
  bagMesh.receiveShadow = true;
  group.add(bagMesh);

  // 2. Top heat-sealed crimp ridge
  const sealGeo = new THREE.BoxGeometry(1.68, 0.12, 0.08);
  const sealMat = new THREE.MeshStandardMaterial({
    color: 0xe8e1d4,
    roughness: 0.9,
    metalness: 0.02,
  });
  const seal = new THREE.Mesh(sealGeo, sealMat);
  seal.position.y = 2.5;
  group.add(seal);

  // 3. Subtle embossed side seam ribs
  const seamGeo = new THREE.CylinderGeometry(0.015, 0.018, 2.38, 12);
  const seamLeft = new THREE.Mesh(seamGeo, sealMat);
  seamLeft.position.set(-0.79, 1.22, 0.39);
  seamLeft.rotation.z = 0.01;
  group.add(seamLeft);

  const seamRight = new THREE.Mesh(seamGeo, sealMat);
  seamRight.position.set(0.79, 1.22, 0.39);
  seamRight.rotation.z = -0.01;
  group.add(seamRight);

  // 4. Minimalist circular degassing valve button on upper front
  const valveGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.018, 24);
  valveGeo.rotateX(Math.PI * 0.5);
  const valveMat = new THREE.MeshStandardMaterial({
    color: 0xded7ca,
    roughness: 0.55,
    metalness: 0.05,
  });
  const valve = new THREE.Mesh(valveGeo, valveMat);
  valve.position.set(0, 1.88, 0.33);
  group.add(valve);

  return group;
}

/**
 * Composite 6-part 3D Iced Drink Cup (Iced Latte / Iced Matcha)
 */
export function createIcedDrinkCup(
  variant: 'latte' | 'matcha',
  isSoftwareGl = false,
): THREE.Group {
  const group = new THREE.Group();

  // 1. Liquid swirl core
  const liquidTex = createIcedDrinkLiquidTexture(variant);
  const liquidGeo = new THREE.CylinderGeometry(0.56, 0.41, 1.48, 44);
  const liquidMat = new THREE.MeshStandardMaterial({
    map: liquidTex,
    roughness: 0.25,
    metalness: 0.02,
  });
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.position.y = 0.78;
  group.add(liquid);

  // 2. Top creamy foam / liquid meniscus
  const topDiscGeo = new THREE.CircleGeometry(0.555, 44);
  topDiscGeo.rotateX(-Math.PI * 0.5);
  const topColor = variant === 'matcha' ? 0x5c8c33 : 0xb8865c;
  const topDiscMat = new THREE.MeshStandardMaterial({
    color: topColor,
    roughness: 0.35,
  });
  const topDisc = new THREE.Mesh(topDiscGeo, topDiscMat);
  topDisc.position.y = 1.522;
  group.add(topDisc);

  // 3. Translucent ice cubes floating at the top
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf4f8,
    roughness: 0.12,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
    clearcoat: 1.0,
  });
  const iceGeo = new THREE.BoxGeometry(0.24, 0.22, 0.24);
  const iceOffsets = [
    [-0.18, 1.48, 0.14, 0.3, 0.4],
    [0.18, 1.5, 0.08, -0.25, 0.8],
    [-0.04, 1.53, -0.18, 0.4, -0.3],
    [0.08, 1.38, 0.24, -0.4, 0.2],
    [-0.22, 1.35, -0.05, 0.2, 0.6],
  ];
  iceOffsets.forEach(([x, y, z, rx, ry]) => {
    const cube = new THREE.Mesh(iceGeo, iceMat);
    cube.position.set(x, y, z);
    cube.rotation.set(rx, ry, 0.15);
    group.add(cube);
  });

  // 4. Outer clear cup shell with rolled lip
  const outerProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.425, 0.0),
    new THREE.Vector2(0.59, 1.72),
    new THREE.Vector2(0.615, 1.74),
    new THREE.Vector2(0.59, 1.76),
    new THREE.Vector2(0.57, 1.72),
  ];
  const outerGeo = new THREE.LatheGeometry(outerProfile, 48);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.28 : 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const outerCup = new THREE.Mesh(outerGeo, glassMat);
  outerCup.renderOrder = 2;
  group.add(outerCup);

  // 5. Printed brewns front decal
  const decalTex = createIcedCupDecalTexture(true);
  const decalGeo = new THREE.CylinderGeometry(0.578, 0.435, 1.45, 44, 1, true);
  decalGeo.rotateY(-Math.PI * 0.5);
  const decalMat = new THREE.MeshBasicMaterial({
    map: decalTex,
    transparent: true,
    depthWrite: false,
  });
  const decalMesh = new THREE.Mesh(decalGeo, decalMat);
  decalMesh.position.y = 0.85;
  decalMesh.renderOrder = 3;
  group.add(decalMesh);

  // 6. Angled matte black drinking straw
  const strawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.35, -0.05),
    new THREE.Vector3(0.18, 2.28, 0.04),
  ]);
  const strawGeo = new THREE.TubeGeometry(strawCurve, 8, 0.036, 16, false);
  const strawMat = new THREE.MeshStandardMaterial({
    color: 0x161413,
    roughness: 0.35,
    metalness: 0.05,
  });
  const straw = new THREE.Mesh(strawGeo, strawMat);
  group.add(straw);

  return group;
}

/**
 * Open Ceramic / Paper Cup with Crema or Latte Art (Espresso / Latte)
 */
export function createOpenCup(variant: 'espresso' | 'latte'): THREE.Group {
  const group = new THREE.Group();
  const isEspresso = variant === 'espresso';
  const height = isEspresso ? 1.15 : 1.62;
  const topR = isEspresso ? 0.54 : 0.61;
  const botR = isEspresso ? 0.39 : 0.44;

  const cupTex = createCupLabelTexture(isEspresso ? '60 ML' : '250 ML');
  const coffeeTex = createCoffeeSurfaceTexture(variant);

  // 1. Cup body
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(botR, 0),
    new THREE.Vector2(topR, height),
    new THREE.Vector2(topR + 0.025, height + 0.02),
    new THREE.Vector2(topR - 0.02, height + 0.035),
    new THREE.Vector2(topR - 0.04, height - 0.14),
    new THREE.Vector2(0, height - 0.14),
  ];
  const cupGeo = new THREE.LatheGeometry(profile, 48);
  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xefece5,
    roughness: 0.8,
  });
  const cup = new THREE.Mesh(cupGeo, cupMat);
  cup.castShadow = true;
  group.add(cup);

  // 2. Printed wrap
  const wrapGeo = new THREE.CylinderGeometry(topR - 0.004, botR + 0.008, height * 0.88, 48, 1, true);
  wrapGeo.rotateY(-Math.PI * 0.5);
  const wrapMat = new THREE.MeshStandardMaterial({
    map: cupTex,
    roughness: 0.8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const wrap = new THREE.Mesh(wrapGeo, wrapMat);
  wrap.position.y = height * 0.48;
  group.add(wrap);

  // 3. Coffee / Latte Art surface
  const surfaceGeo = new THREE.CircleGeometry(topR - 0.045, 48);
  surfaceGeo.rotateX(-Math.PI * 0.5);
  const surfaceMat = new THREE.MeshPhysicalMaterial({
    map: coffeeTex,
    roughness: 0.18,
    clearcoat: 0.65,
    clearcoatRoughness: 0.15,
  });
  const surface = new THREE.Mesh(surfaceGeo, surfaceMat);
  surface.position.y = height - 0.07;
  group.add(surface);

  return group;
}

/**
 * Composite 4-part 3D Cinnamon Roll on Ceramic Plate
 */
export function createCinnamonRoll(): THREE.Group {
  const group = new THREE.Group();

  // 1. Ceramic stoneware plate
  const plateProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.75, 0),
    new THREE.Vector2(1.12, 0.09),
    new THREE.Vector2(1.16, 0.13),
    new THREE.Vector2(1.12, 0.16),
    new THREE.Vector2(0.74, 0.06),
    new THREE.Vector2(0, 0.06),
  ];
  const plateGeo = new THREE.LatheGeometry(plateProfile, 56);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xdedad2,
    roughness: 0.45,
    metalness: 0.04,
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.receiveShadow = true;
  group.add(plate);

  // 2. Coiled golden brioche pastry spiral
  const spiralPoints: THREE.Vector3[] = [];
  const turns = 3.2;
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const radius = 0.06 + t * 0.62;
    const y = 0.36 - t * 0.14 + Math.sin(t * 28) * 0.015;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
  const doughGeo = new THREE.TubeGeometry(spiralCurve, 120, 0.145, 16, false);
  const doughMat = new THREE.MeshStandardMaterial({
    color: 0xb06c36,
    roughness: 0.72,
    metalness: 0.02,
  });
  const dough = new THREE.Mesh(doughGeo, doughMat);
  dough.castShadow = true;
  dough.receiveShadow = true;
  group.add(dough);

  // 3. Cinnamon sugar dark filling ribbon tucked along the spiral
  const cinPoints = spiralPoints.map(
    (p) => new THREE.Vector3(p.x * 0.96, p.y + 0.05, p.z * 0.96),
  );
  const cinCurve = new THREE.CatmullRomCurve3(cinPoints);
  const cinGeo = new THREE.TubeGeometry(cinCurve, 100, 0.065, 10, false);
  const cinMat = new THREE.MeshStandardMaterial({
    color: 0x4d2511,
    roughness: 0.85,
  });
  const cin = new THREE.Mesh(cinGeo, cinMat);
  group.add(cin);

  // 4. Glossy vanilla cream-cheese glaze drizzles
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f2ea,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });
  for (let d = 0; d < 6; d++) {
    const ang = (d / 6) * Math.PI * 2 + 0.3;
    const glazeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.08, 0.5, Math.sin(ang) * 0.08),
      new THREE.Vector3(Math.cos(ang + 0.25) * 0.35, 0.45, Math.sin(ang + 0.25) * 0.35),
      new THREE.Vector3(Math.cos(ang + 0.35) * 0.64, 0.29, Math.sin(ang + 0.35) * 0.64),
      new THREE.Vector3(Math.cos(ang + 0.4) * 0.74, 0.12, Math.sin(ang + 0.4) * 0.74),
    ]);
    const gGeo = new THREE.TubeGeometry(glazeCurve, 24, 0.055, 12, false);
    const gMesh = new THREE.Mesh(gGeo, glazeMat);
    group.add(gMesh);
  }

  return group;
}

/**
 * Sculpted Coffee Bean Geometry with natural center cleft for InstancedMesh
 */
export function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.14, 24, 18);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Elongate into coffee bean ovoid
    y *= 1.38;
    z *= 0.72;

    // Flatten bottom side and carve S-shaped crease on front (+Z)
    if (z > 0) {
      const creaseX = Math.sin(y * 12) * 0.015;
      const dist = Math.abs(x - creaseX);
      const cleft = Math.exp(-dist * dist * 160) * 0.065;
      z -= cleft;
    } else {
      z *= 0.55; // flatter belly
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createCoffeeBeanMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: createCoffeeBeanTexture(),
    roughness: 0.44,
    metalness: 0.04,
  });
}

/**
 * Overhead Matcha Tiramisu & Cake Stainless Steel Table Scene ("COFFEE FOR RIGHT NOW")
 */
export function createOverheadTableScene(): THREE.Group {
  const group = new THREE.Group();

  // 1. Round brushed stainless steel café table
  const steelTex = createBrushedSteelTexture();
  const tableGeo = new THREE.CylinderGeometry(4.2, 4.2, 0.16, 64);
  const tableMat = new THREE.MeshStandardMaterial({
    map: steelTex,
    color: 0x848682,
    roughness: 0.36,
    metalness: 0.72,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.y = -0.08;
  table.receiveShadow = true;
  group.add(table);

  // 2. Two ceramic brewns plates
  const plateTex = createPlateStampTexture();
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex,
    roughness: 0.38,
    metalness: 0.03,
  });

  const makePlate = (x: number, z: number, rotY: number) => {
    const pGroup = new THREE.Group();
    const pProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.85, 0),
      new THREE.Vector2(1.25, 0.08),
      new THREE.Vector2(1.27, 0.12),
      new THREE.Vector2(1.22, 0.13),
      new THREE.Vector2(0.84, 0.04),
      new THREE.Vector2(0, 0.04),
    ];
    const pGeo = new THREE.LatheGeometry(pProfile, 48);
    const pMesh = new THREE.Mesh(pGeo, plateMat);
    pMesh.castShadow = true;
    pMesh.receiveShadow = true;
    pGroup.add(pMesh);
    pGroup.position.set(x, 0.01, z);
    pGroup.rotation.y = rotY;
    return pGroup;
  };

  const leftPlate = makePlate(-1.45, 0.15, -0.35);
  group.add(leftPlate);

  const rightPlate = makePlate(1.28, -0.15, 0.2);
  group.add(rightPlate);

  // 3. Left Plate: Dark Sesame / Matcha Triangular Cake Slice
  const sliceShape = new THREE.Shape();
  sliceShape.moveTo(-0.52, -0.34);
  sliceShape.lineTo(0.56, 0.02);
  sliceShape.lineTo(-0.34, 0.44);
  sliceShape.closePath();

  const sliceGeo = new THREE.ExtrudeGeometry(sliceShape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  sliceGeo.rotateX(-Math.PI * 0.5);
  const darkCakeMat = new THREE.MeshStandardMaterial({
    color: 0x1e211b,
    roughness: 0.78,
  });
  const darkSlice = new THREE.Mesh(sliceGeo, darkCakeMat);
  darkSlice.position.set(-1.48, 0.05, 0.18);
  darkSlice.castShadow = true;
  group.add(darkSlice);

  // Cream glaze cap on left cake
  const darkTopGeo = new THREE.ExtrudeGeometry(sliceShape, { depth: 0.06, bevelEnabled: false });
  darkTopGeo.rotateX(-Math.PI * 0.5);
  const darkTopMat = new THREE.MeshStandardMaterial({ color: 0x2c4223, roughness: 0.9 });
  const darkTop = new THREE.Mesh(darkTopGeo, darkTopMat);
  darkTop.position.set(-1.48, 0.43, 0.18);
  group.add(darkTop);

  // 4. Right Plate: Layered Matcha Tiramisu Square
  const tiraGroup = new THREE.Group();
  const baseCake = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.14, 0.84),
    new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.85 }),
  );
  baseCake.position.y = 0.07;
  baseCake.castShadow = true;
  tiraGroup.add(baseCake);

  const creamLayer = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.16, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xf4efe3, roughness: 0.45 }),
  );
  creamLayer.position.y = 0.22;
  creamLayer.castShadow = true;
  tiraGroup.add(creamLayer);

  const matchaDust = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.04, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x3b6a24, roughness: 0.96 }),
  );
  matchaDust.position.y = 0.32;
  matchaDust.castShadow = true;
  tiraGroup.add(matchaDust);

  tiraGroup.position.set(1.24, 0.05, -0.18);
  tiraGroup.rotation.y = 0.32;
  group.add(tiraGroup);

  // 5. Minimalist steel dessert fork beside right plate
  const forkMat = new THREE.MeshStandardMaterial({
    color: 0xc8cac6,
    roughness: 0.24,
    metalness: 0.88,
  });
  const forkHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.92), forkMat);
  forkHandle.position.set(2.2, 0.03, 0.45);
  forkHandle.rotation.y = -0.45;
  forkHandle.castShadow = true;
  group.add(forkHandle);

  return group;
}
