import * as THREE from 'three';

function addPaperNoise(ctx: CanvasRenderingContext2D, w: number, h: number, intensity = 6) {
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * intensity;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function drawBrewnsEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  // Stylized geometric twin-leaf / coffee bean mark seen on brewns cups
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.55);
  ctx.quadraticCurveTo(size * 0.48, -size * 0.15, size * 0.12, size * 0.52);
  ctx.quadraticCurveTo(-size * 0.05, size * 0.15, 0, -size * 0.55);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-size * 0.12, -size * 0.12);
  ctx.quadraticCurveTo(-size * 0.45, size * 0.18, -size * 0.08, size * 0.55);
  ctx.quadraticCurveTo(size * 0.02, size * 0.22, -size * 0.12, -size * 0.12);
  ctx.fill();
  ctx.restore();
}

export function createCupLabelTexture(volumeText = '250 ML'): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm matte off-white paper cup base
  ctx.fillStyle = '#EFECE5';
  ctx.fillRect(0, 0, w, h);
  addPaperNoise(ctx, w, h, 7);

  // Subtle shading gradient at seam
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.03)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.03)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Front print centered at x = w * 0.5 (plus subtle back print at x = 0 / w)
  const drawFace = (cx: number) => {
    ctx.save();
    ctx.fillStyle = '#14110F';
    ctx.textAlign = 'center';

    // Brand wordmark
    ctx.font = '700 66px "Arial Narrow", "Impact", sans-serif';
    ctx.fillText('brewns', cx, 175);

    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText('®', cx + 98, 134);

    // Subtitle
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText('C O F F E E   H O U S E', cx, 204);

    // Middle motto
    ctx.fillStyle = '#2B2521';
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText('GOOD COFFEE', cx, 290);
    ctx.fillText('GOOD MOOD', cx, 312);

    // Bottom spec row
    ctx.fillStyle = '#3B342F';
    ctx.font = '500 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(volumeText, cx - 108, 424);

    drawBrewnsEmblem(ctx, cx, 417, 22, '#1B1815');

    ctx.textAlign = 'right';
    ctx.fillText('BREWED', cx + 108, 410);
    ctx.fillText('DAILY', cx + 108, 426);
    ctx.restore();
  };

  drawFace(w * 0.5);

  // Minimalist back-side print (split across UV seam x=0 and x=w)
  const drawBack = (cx: number) => {
    ctx.save();
    ctx.fillStyle = '#1B1815';
    ctx.textAlign = 'center';
    drawBrewnsEmblem(ctx, cx, 215, 28, '#1B1815');
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText('CAREFULLY SOURCED', cx, 295);
    ctx.fillText('THOUGHTFULLY BREWED', cx, 315);
    ctx.fillStyle = '#4E4741';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText('SAN FRANCISCO · CA', cx, 420);
    ctx.restore();
  };
  drawBack(0);
  drawBack(w);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createBagLabelTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Tactile natural kraft/cotton pouch paper
  ctx.fillStyle = '#F2EDE2';
  ctx.fillRect(0, 0, w, h);
  addPaperNoise(ctx, w, h, 9);

  // Top crimp horizontal subtle fold lines
  ctx.fillStyle = 'rgba(0,0,0,0.035)';
  ctx.fillRect(0, 68, w, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(0, 72, w, 3);

  // Brand lockup
  ctx.fillStyle = '#14110F';
  ctx.textAlign = 'center';
  ctx.font = '700 112px "Arial Narrow", "Impact", sans-serif';
  ctx.fillText('brewns', w * 0.5, 295);

  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('®', w * 0.5 + 165, 228);

  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.fillText('C O F F E E   H O U S E', w * 0.5, 342);

  // Brush script "slow roast"
  ctx.save();
  ctx.translate(w * 0.5, 535);
  ctx.rotate(-0.075);
  ctx.fillStyle = '#1A1613';
  ctx.font = '600 185px "Caveat", cursive';
  ctx.textAlign = 'center';
  ctx.fillText('slow', -88, -22);
  ctx.fillText('roast', 54, 118);
  ctx.restore();

  // Lower typographic grid
  const gx = 84;
  const gw = w - 168;
  const gy = 800;
  const gh = 450;

  ctx.strokeStyle = 'rgba(20,17,15,0.22)';
  ctx.lineWidth = 2;

  // Top border
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx + gw, gy);
  ctx.stroke();

  // Vertical divider
  ctx.beginPath();
  ctx.moveTo(gx + gw * 0.54, gy);
  ctx.lineTo(gx + gw * 0.54, gy + gh);
  ctx.stroke();

  // Horizontal bottom divider
  const midY = gy + 325;
  ctx.beginPath();
  ctx.moveTo(gx, midY);
  ctx.lineTo(gx + gw, midY);
  ctx.stroke();

  // Second vertical divider in bottom bar
  ctx.beginPath();
  ctx.moveTo(gx + gw * 0.25, midY);
  ctx.lineTo(gx + gw * 0.25, gy + gh);
  ctx.stroke();

  // Left cell copy
  ctx.fillStyle = '#2A2521';
  ctx.textAlign = 'left';
  ctx.font = '500 23px "IBM Plex Mono", monospace';
  const leftLines = [
    'CRAFT ROASTED IN',
    'SMALL BATCHES.',
    'DESIGNED FOR CLEAN',
    'SWEETNESS, BALANCED',
    'ACIDITY AND A',
    'SMOOTH FINISH.',
  ];
  leftLines.forEach((line, idx) => {
    ctx.fillText(line, gx + 18, gy + 58 + idx * 42);
  });

  // Right cell copy
  const rx = gx + gw * 0.54 + 28;
  ctx.fillStyle = '#6A6158';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText('FLAVOR NOTES', rx, gy + 58);

  ctx.fillStyle = '#1E1A17';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ['CARAMEL', 'BROWN SUGAR', 'ROASTED ALMOND'].forEach((note, idx) => {
    ctx.fillText(note, rx, gy + 114 + idx * 44);
  });

  // Bottom strip
  ctx.fillStyle = '#24201C';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('340 G', gx + 20, midY + 70);
  ctx.fillText('WHOLE BEAN', gx + gw * 0.25 + 24, midY + 70);
  ctx.fillText('ROASTED IN', rx, midY + 52);
  ctx.fillText('COPENHAGEN', rx, midY + 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createIcedCupDecalTexture(darkText = true): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const color = darkText ? '#14110F' : '#F4F1EA';
  const cx = w * 0.5;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = '700 64px "Arial Narrow", "Impact", sans-serif';
  ctx.fillText('brewns', cx, 240);

  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('®', cx + 95, 200);

  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('C O F F E E   H O U S E', cx, 268);

  drawBrewnsEmblem(ctx, cx, 365, 24, color);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createIcedDrinkLiquidTexture(variant: 'latte' | 'matcha'): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'matcha') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#4E7A27');
    grad.addColorStop(0.35, '#6C9A3C');
    grad.addColorStop(0.65, '#C9D6AE');
    grad.addColorStop(1, '#EBE8DC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Marbled oat milk and ceremonial matcha swirls
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const x = Math.random() * w;
      const y = h * 0.22 + Math.random() * h * 0.65;
      const rx = 20 + Math.random() * 65;
      const ry = 10 + Math.random() * 28;
      ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0
          ? `rgba(242, 239, 228, ${0.18 + Math.random() * 0.25})`
          : `rgba(74, 118, 36, ${0.18 + Math.random() * 0.28})`;
      ctx.fill();
    }
  } else {
    // Iced Latte espresso & milk cascading swirl
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#5F3219');
    grad.addColorStop(0.3, '#8D5834');
    grad.addColorStop(0.68, '#C89E76');
    grad.addColorStop(1, '#E5D5BE');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      const x = Math.random() * w;
      const y = h * 0.15 + Math.random() * h * 0.72;
      const rx = 18 + Math.random() * 70;
      const ry = 10 + Math.random() * 34;
      ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0
          ? `rgba(244, 232, 212, ${0.16 + Math.random() * 0.25})`
          : `rgba(82, 39, 16, ${0.15 + Math.random() * 0.25})`;
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createCoffeeSurfaceTexture(variant: 'espresso' | 'latte'): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  if (variant === 'espresso') {
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.5);
    grad.addColorStop(0, '#D4914A');
    grad.addColorStop(0.45, '#A96126');
    grad.addColorStop(0.85, '#683412');
    grad.addColorStop(1, '#3D1C08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Tiger striping & micro crema bubbles
    for (let i = 0; i < 160; i++) {
      const r = Math.random() * size * 0.44;
      const a = Math.random() * Math.PI * 2;
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.arc(bx, by, 1.5 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(235, 185, 118, 0.38)' : 'rgba(65, 28, 8, 0.28)';
      ctx.fill();
    }
  } else {
    // Rich latte crema base
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
    grad.addColorStop(0, '#C78E57');
    grad.addColorStop(0.65, '#9F6637');
    grad.addColorStop(1, '#754420');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Microfoam rosetta heart leaves
    ctx.fillStyle = '#F4ECE1';
    for (let i = 0; i < 6; i++) {
      const y = cy - 75 + i * 26;
      const w = 135 - i * 16;
      ctx.beginPath();
      ctx.ellipse(cx, y, w, 26 - i * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center Rosetta pull line
    ctx.strokeStyle = '#9E6334';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 120);
    ctx.lineTo(cx, cy + 90);
    ctx.stroke();

    // Heart tip
    ctx.fillStyle = '#F6EFE6';
    ctx.beginPath();
    ctx.arc(cx - 28, cy + 40, 36, 0, Math.PI * 2);
    ctx.arc(cx + 28, cy + 40, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCoffeeBeanTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#3D2010');
  grad.addColorStop(0.5, '#2A1409');
  grad.addColorStop(1, '#4B2814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  addPaperNoise(ctx, w, h, 14);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedSteelTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#50514F';
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric brushed metal sheen
  for (let i = 0; i < 400; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, i * 0.9, 0, Math.PI * 2);
    ctx.stroke();
  }
  addPaperNoise(ctx, size, size, 8);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createPlateStampTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAE7DF';
  ctx.fillRect(0, 0, size, size);
  addPaperNoise(ctx, size, size, 5);

  ctx.save();
  ctx.translate(size * 0.5, size * 0.84);
  ctx.fillStyle = '#2B2825';
  ctx.textAlign = 'center';
  ctx.font = '700 34px "Arial Narrow", "Impact", sans-serif';
  ctx.fillText('brewns', 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
