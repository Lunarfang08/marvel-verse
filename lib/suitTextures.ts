import * as THREE from 'three';
import type { Suit3DSpec } from './suit3d';

export interface SuitTextureSet {
  torsoMap: THREE.CanvasTexture;
  maskMap: THREE.CanvasTexture;
  limbMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

const cache = new Map<string, SuitTextureSet>();

/** Draws a crisp tactical micro-hex weave onto a bump/roughness canvas for Insomniac-style fabric depth. */
function makeWeaveBumpTexture(pattern: 'hex' | 'scales' | 'carbon' | 'metal' | 'web'): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'hex') {
    const r = 8;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);
    ctx.strokeStyle = '#3c3c3c';
    ctx.lineWidth = 1.4;
    for (let row = -1; row < size / dy + 2; row++) {
      for (let col = -1; col < size / dx + 2; col++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 ? dy / 2 : 0);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const x = cx + (r - 1) * Math.cos(a);
          const y = cy + (r - 1) * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = '#9a9a9a';
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (pattern === 'scales') {
    ctx.strokeStyle = '#303030';
    ctx.lineWidth = 2;
    const r = 14;
    for (let y = 0; y < size + r; y += r * 0.85) {
      const offset = Math.floor(y / (r * 0.85)) % 2 ? r : 0;
      for (let x = -r; x < size + r; x += r * 2) {
        ctx.beginPath();
        ctx.arc(x + offset, y, r, 0, Math.PI);
        ctx.fillStyle = '#a4a4a4';
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (pattern === 'metal') {
    // Brushed armor panels + seam lines
    for (let y = 0; y < size; y += 2) {
      const v = 122 + ((y * 17) % 18);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 2);
    }
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 3;
    for (let i = 64; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  } else {
    // Tactical carbon / diagonal micro-rib
    ctx.strokeStyle = '#484848';
    ctx.lineWidth = 2;
    for (let i = -size; i < size * 2; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Draws crisp Spider-Man style radial/concentric webbing on a canvas region. */
function drawWebPattern(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, stroke: string, alpha = 0.55) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2.2;
  const spokes = 16;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.stroke();
  }
  for (let r = radius * 0.16; r <= radius; r += radius * 0.14) {
    ctx.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws the iconic Spider-Man 2099 Skull-Spider emblem onto the torso texture. */
function draw2099SkullSpider(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;

  // Skull cranium
  ctx.beginPath();
  ctx.ellipse(cx, cy - 18, 32, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cheekbones / fangs
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy + 4);
  ctx.lineTo(cx - 14, cy + 42);
  ctx.lineTo(cx - 4, cy + 20);
  ctx.lineTo(cx + 4, cy + 20);
  ctx.lineTo(cx + 14, cy + 42);
  ctx.lineTo(cx + 24, cy + 4);
  ctx.closePath();
  ctx.fill();

  // Dark skull eye sockets
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#090d1f';
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 18);
  ctx.lineTo(cx - 4, cy - 10);
  ctx.lineTo(cx - 16, cy - 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 20, cy - 18);
  ctx.lineTo(cx + 4, cy - 10);
  ctx.lineTo(cx + 16, cy - 2);
  ctx.closePath();
  ctx.fill();

  // Jagged spider legs sweeping across chest and shoulders
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const legs = [
    [[-24, -22], [-78, -52], [-118, -108]],
    [[-28, -8], [-92, -16], [-132, -50]],
    [[-26, 8], [-88, 28], [-126, 82]],
    [[-18, 22], [-66, 68], [-86, 134]],
  ];
  for (const side of [-1, 1]) {
    for (const pts of legs) {
      ctx.beginPath();
      ctx.moveTo(cx + pts[0][0] * side, cy + pts[0][1]);
      ctx.lineTo(cx + pts[1][0] * side, cy + pts[1][1]);
      ctx.lineTo(cx + pts[2][0] * side, cy + pts[2][1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draws a classic or symbiote Spider emblem onto the chest texture. */
function drawSpiderEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, bold = false) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = bold ? 9 : 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head + abdomen
  ctx.beginPath();
  ctx.ellipse(cx, cy - 18, bold ? 16 : 12, bold ? 18 : 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 20, bold ? 22 : 16, bold ? 34 : 26, 0, 0, Math.PI * 2);
  ctx.fill();

  const s = bold ? 1.3 : 1.0;
  const legs = [
    [[-12, -14], [-44 * s, -42 * s], [-68 * s, -86 * s]],
    [[-14, -4], [-58 * s, -16 * s], [-88 * s, -44 * s]],
    [[-14, 10], [-58 * s, 26 * s], [-84 * s, 68 * s]],
    [[-12, 24], [-44 * s, 58 * s], [-58 * s, 104 * s]],
  ];
  for (const side of [-1, 1]) {
    for (const pts of legs) {
      ctx.beginPath();
      ctx.moveTo(cx + pts[0][0] * side, cy + pts[0][1]);
      ctx.lineTo(cx + pts[1][0] * side, cy + pts[1][1]);
      ctx.lineTo(cx + pts[2][0] * side, cy + pts[2][1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function makeTorsoTexture(charId: string, spec: Suit3DSpec): THREE.CanvasTexture {
  const w = 1024;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Base suit color
  ctx.fillStyle = spec.primary;
  ctx.fillRect(0, 0, w, h);

  // Subtle anatomical muscle shading baked into albedo (pecs, abs, obliques, lats)
  const frontX = w * 0.5;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.10)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Secondary side panels (athletic V-taper seaming)
  ctx.fillStyle = spec.secondary;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.18);
  ctx.lineTo(w * 0.28, h * 0.24);
  ctx.lineTo(w * 0.34, h * 0.85);
  ctx.lineTo(0, h * 0.92);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h * 0.18);
  ctx.lineTo(w * 0.72, h * 0.24);
  ctx.lineTo(w * 0.66, h * 0.85);
  ctx.lineTo(w, h * 0.92);
  ctx.closePath();
  ctx.fill();

  // Sculpted pectoral & abdominal seam highlights
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 4;
  // Pecs
  ctx.beginPath();
  ctx.moveTo(frontX - 150, h * 0.36);
  ctx.quadraticCurveTo(frontX - 75, h * 0.43, frontX - 6, h * 0.38);
  ctx.moveTo(frontX + 150, h * 0.36);
  ctx.quadraticCurveTo(frontX + 75, h * 0.43, frontX + 6, h * 0.38);
  ctx.stroke();
  // Abs
  for (let row = 0; row < 3; row++) {
    const y = h * (0.49 + row * 0.095);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(frontX - 62, y, 54, 58);
    ctx.strokeRect(frontX + 8, y, 54, 58);
  }

  // Character-specific iconic suit graphics on chest
  if (charId === 'miguel-ohara') {
    draw2099SkullSpider(ctx, frontX, h * 0.35, spec.accent);
    // Glowing tech trim seams
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(frontX - 155, h * 0.16);
    ctx.lineTo(frontX - 95, h * 0.84);
    ctx.moveTo(frontX + 155, h * 0.16);
    ctx.lineTo(frontX + 95, h * 0.84);
    ctx.stroke();
  } else if (spec.emblem === 'spider') {
    const isSymbiote = spec.primary === '#0d0e12' || spec.primary === '#111217' || charId === 'venom';
    if (!isSymbiote) {
      drawWebPattern(ctx, frontX, h * 0.34, 240, '#0b0b0e', 0.45);
    }
    drawSpiderEmblem(ctx, frontX, h * 0.37, isSymbiote ? '#f8fafc' : spec.accent, isSymbiote || charId === 'miles-morales');
  } else if (charId === 'steve-rogers' || charId === 'sam-wilson') {
    // Classic Cap stripes on abdomen + white star on chest
    const stripeW = 36;
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = Math.abs(i) % 2 === 0 ? '#dc2626' : '#f1f5f9';
      ctx.fillRect(frontX + i * stripeW - stripeW / 2, h * 0.54, stripeW, h * 0.32);
    }
    // White chest star
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 58 : 24;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = frontX + Math.cos(a) * r;
      const y = h * 0.34 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (charId === 'logan') {
    // Classic Wolverine tiger stripes on sides
    ctx.fillStyle = '#111114';
    for (let i = 0; i < 4; i++) {
      const y = h * (0.34 + i * 0.11);
      ctx.beginPath();
      ctx.moveTo(frontX - 180, y);
      ctx.lineTo(frontX - 78, y + 18);
      ctx.lineTo(frontX - 180, y + 34);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frontX + 180, y);
      ctx.lineTo(frontX + 78, y + 18);
      ctx.lineTo(frontX + 180, y + 34);
      ctx.closePath();
      ctx.fill();
    }
  } else if (charId === 'tony-stark' || charId === 'riri-williams') {
    // Gold/secondary armor chestplate paneling
    ctx.strokeStyle = spec.secondary;
    ctx.lineWidth = 10;
    ctx.strokeRect(frontX - 165, h * 0.2, 330, 260);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(frontX - 170, h * 0.48);
    ctx.lineTo(frontX, h * 0.56);
    ctx.lineTo(frontX + 170, h * 0.48);
    ctx.stroke();
  } else if (charId === 'thor') {
    // Classic 6 Asgardian chest discs
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5;
    for (const sx of [-78, 78]) {
      for (const sy of [0.28, 0.44, 0.6]) {
        ctx.beginPath();
        ctx.arc(frontX + sx, h * sy, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (charId === 'tchalla' || charId === 'shuri') {
    // Wakandan vibranium necklace & kinetic circuit lines
    ctx.strokeStyle = spec.glow;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(frontX, h * 0.14, 130, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * 0.22;
      const x = frontX + Math.cos(a) * 130;
      const y = h * 0.14 + Math.sin(a) * 130;
      ctx.beginPath();
      ctx.moveTo(x - 8, y);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x, y + 34);
      ctx.closePath();
      ctx.fill();
    }
  } else if (spec.emblem === 'four') {
    ctx.fillStyle = '#0b0b0c';
    ctx.beginPath();
    ctx.arc(frontX, h * 0.35, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('4', frontX, h * 0.355);
  } else if (spec.emblem === 'x') {
    ctx.fillStyle = spec.accent;
    ctx.strokeStyle = '#0b0b0c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(frontX, h * 0.35, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#0b0b0c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(frontX - 34, h * 0.35 - 34);
    ctx.lineTo(frontX + 34, h * 0.35 + 34);
    ctx.moveTo(frontX + 34, h * 0.35 - 34);
    ctx.lineTo(frontX - 34, h * 0.35 + 34);
    ctx.stroke();
  } else if (charId === 'frank-castle') {
    // High-contrast Punisher skull on chest
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(frontX, h * 0.34, 82, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111216';
    ctx.beginPath();
    ctx.ellipse(frontX - 30, h * 0.34, 20, 26, 0.2, 0, Math.PI * 2);
    ctx.ellipse(frontX + 30, h * 0.34, 20, 26, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    for (let i = -2; i <= 1; i++) {
      ctx.fillRect(frontX + i * 26 + 4, h * 0.42, 16, 130);
    }
  } else if (charId === 'wade-wilson') {
    // Deadpool tactical chest harness & pouches
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(frontX - 180, h * 0.1);
    ctx.lineTo(frontX + 180, h * 0.85);
    ctx.moveTo(frontX + 180, h * 0.1);
    ctx.lineTo(frontX - 180, h * 0.85);
    ctx.stroke();
  }

  // Collar / trap trim
  ctx.fillStyle = spec.secondary;
  ctx.fillRect(0, 0, w, h * 0.08);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMaskTexture(charId: string, spec: Suit3DSpec): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = spec.primary;
  ctx.fillRect(0, 0, size, size);

  const fx = size * 0.5;
  const fy = size * 0.48;

  if (charId === 'miguel-ohara') {
    // Sharp 2099 crimson mask crest lines sweeping above eyes
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(fx - 72, fy - 18);
    ctx.lineTo(fx - 18, fy - 42);
    ctx.lineTo(fx, fy - 24);
    ctx.lineTo(fx + 18, fy - 42);
    ctx.lineTo(fx + 72, fy - 18);
    ctx.stroke();
  } else if (spec.emblem === 'spider') {
    const isSymbiote = spec.primary === '#0d0e12' || spec.primary === '#111217' || charId === 'venom';
    if (!isSymbiote) {
      drawWebPattern(ctx, fx, fy + 8, 175, '#0b0b0e', 0.48);
    }
  } else if (charId === 'tony-stark' || charId === 'riri-williams') {
    // Iconic Iron Man gold faceplate geometry
    ctx.fillStyle = spec.secondary;
    ctx.beginPath();
    ctx.moveTo(fx - 54, fy - 72);
    ctx.lineTo(fx + 54, fy - 72);
    ctx.lineTo(fx + 64, fy + 16);
    ctx.lineTo(fx + 42, fy + 76);
    ctx.lineTo(fx - 42, fy + 76);
    ctx.lineTo(fx - 64, fy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Mouth slit
    ctx.fillStyle = '#111114';
    ctx.fillRect(fx - 26, fy + 44, 52, 6);
  } else if (charId === 'wade-wilson') {
    // Deadpool black eye patches
    ctx.fillStyle = '#0b0b0e';
    ctx.beginPath();
    ctx.ellipse(fx - 40, fy, 30, 44, -0.2, 0, Math.PI * 2);
    ctx.ellipse(fx + 40, fy, 30, 44, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (charId === 'logan') {
    // Wolverine cowl side flares
    ctx.fillStyle = '#111114';
    ctx.beginPath();
    ctx.moveTo(fx - 95, fy - 45);
    ctx.lineTo(fx - 12, fy - 10);
    ctx.lineTo(fx - 90, fy + 25);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 95, fy - 45);
    ctx.lineTo(fx + 12, fy - 10);
    ctx.lineTo(fx + 90, fy + 25);
    ctx.closePath();
    ctx.fill();
  } else if (charId === 'victor-von-doom') {
    // Riveted iron faceplate grille
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 5;
    for (let x = fx - 36; x <= fx + 36; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, fy + 28);
      ctx.lineTo(x, fy + 68);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLimbTexture(spec: Suit3DSpec): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = spec.primary;
  ctx.fillRect(0, 0, size, size);
  // Tactical seam stripes & gauntlet cuff band
  ctx.fillStyle = spec.secondary;
  ctx.fillRect(0, size * 0.68, size, size * 0.32);
  ctx.fillStyle = spec.accent;
  ctx.fillRect(0, size * 0.66, size, 6);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getSuitTextures(charId: string, suitKey: string, spec: Suit3DSpec): SuitTextureSet {
  const existing = cache.get(suitKey);
  if (existing) return existing;

  const pattern =
    charId === 'steve-rogers' ? 'scales' : spec.metalness >= 0.72 ? 'metal' : 'hex';

  const torsoMap = makeTorsoTexture(charId, spec);
  const maskMap = makeMaskTexture(charId, spec);
  const limbMap = makeLimbTexture(spec);
  const bumpMap = makeWeaveBumpTexture(pattern);

  const set: SuitTextureSet = {
    torsoMap,
    maskMap,
    limbMap,
    bumpMap,
    dispose: () => {
      torsoMap.dispose();
      maskMap.dispose();
      limbMap.dispose();
      bumpMap.dispose();
    },
  };

  // Cap cache at 24 textures to keep VRAM super lean
  if (cache.size >= 24) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) {
      cache.get(oldestKey)?.dispose();
      cache.delete(oldestKey);
    }
  }
  cache.set(suitKey, set);
  return set;
}
