/**
 * Canvas2D cinematic finishing.
 *
 * This is deliberately a rendering-only layer.  It never reads or writes game
 * state: light, weather, contact shadows and surface grain are visual cues.
 * The game is not three.js, so the expensive GPU passes are translated into
 * cached procedural tiles and small, bounded Canvas2D draws.
 */
import { hexA } from './art.js';
import { drawCharacter } from './characters.js';

const TAU = Math.PI * 2;
const stores = new WeakMap();

export function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Make a canvas without adding a runtime dependency or requiring document. */
export function makeSurface(ctx, w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  // @napi-rs/canvas exposes CanvasElement as ctx.canvas.constructor.  This
  // keeps the offline art harness on exactly the same code path as the game.
  const C = ctx && ctx.canvas && ctx.canvas.constructor;
  if (typeof C === 'function') {
    try {
      return new C(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
    } catch (_) {
      /* fall through to the direct-draw fallback */
    }
  }
  return null;
}

function storeFor(ctx) {
  const key = ctx.canvas || ctx;
  let store = stores.get(key);
  if (!store) {
    store = new Map();
    stores.set(key, store);
  }
  return store;
}

function patternFor(ctx, tile, kind, size) {
  const store = storeFor(ctx);
  const key = `pattern:${kind}:${size}`;
  if (store.has(key)) return store.get(key);
  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) store.set(key, pattern);
  return pattern;
}

function texture(ctx, kind, size = 128) {
  const store = storeFor(ctx);
  const key = `${kind}:${size}`;
  if (store.has(key)) return store.get(key);
  const c = makeSurface(ctx, size, size);
  if (!c) return null;
  const g = c.getContext('2d');
  const random = rng(kind.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 17, 91) + size);
  g.clearRect(0, 0, size, size);

  if (kind === 'grain') {
    const image = g.createImageData(size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.floor(90 + random() * 150);
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = 30 + Math.floor(random() * 35);
    }
    g.putImageData(image, 0, 0);
  } else if (kind === 'wood') {
    for (let i = 0; i < 34; i++) {
      const x = random() * size;
      g.strokeStyle = `rgba(${random() > 0.5 ? '255,225,170' : '45,22,12'},${0.08 + random() * 0.16})`;
      g.lineWidth = 0.5 + random() * 1.8;
      g.beginPath();
      g.moveTo(x, -4);
      for (let y = 0; y <= size + 8; y += 8) {
        g.lineTo(x + Math.sin(y * 0.09 + i) * (1.5 + random() * 2), y);
      }
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = random() * size, y = random() * size;
      g.strokeStyle = 'rgba(40,20,10,0.16)';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, y, 3 + random() * 7, 1 + random() * 3, random(), 0, TAU);
      g.stroke();
    }
  } else if (kind === 'metal') {
    for (let i = 0; i < 42; i++) {
      const y = random() * size;
      g.strokeStyle = `rgba(${random() > 0.45 ? '235,245,255' : '20,28,45'},${0.06 + random() * 0.16})`;
      g.lineWidth = 0.4 + random() * 1.1;
      g.beginPath();
      g.moveTo(random() * size * 0.4, y);
      g.lineTo(size * (0.45 + random() * 0.55), y + (random() - 0.5) * 3);
      g.stroke();
    }
  } else if (kind === 'soil' || kind === 'stone') {
    for (let i = 0; i < 190; i++) {
      const x = random() * size, y = random() * size;
      const r = 0.4 + random() * 2.2;
      g.fillStyle = random() > 0.48 ? `rgba(235,220,180,${0.05 + random() * 0.16})` : `rgba(10,18,20,${0.06 + random() * 0.18})`;
      g.beginPath();
      g.ellipse(x, y, r, r * (0.35 + random() * 0.7), random() * TAU, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = random() * size, y = random() * size;
      g.strokeStyle = 'rgba(15,20,22,0.16)';
      g.lineWidth = 0.7 + random();
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (random() - 0.5) * 24, y + random() * 18);
      g.lineTo(x + (random() - 0.5) * 35, y + random() * 30);
      g.stroke();
    }
  } else if (kind === 'skin') {
    for (let i = 0; i < 90; i++) {
      const x = random() * size, y = random() * size;
      g.fillStyle = random() > 0.5 ? 'rgba(255,255,210,0.10)' : 'rgba(20,65,25,0.10)';
      g.beginPath();
      g.ellipse(x, y, 0.5 + random() * 2, 0.4 + random() * 1.4, random() * TAU, 0, TAU);
      g.fill();
    }
  } else if (kind === 'cloth') {
    for (let i = 0; i < size; i += 3) {
      g.strokeStyle = i % 6 ? 'rgba(255,255,255,0.055)' : 'rgba(20,25,35,0.055)';
      g.lineWidth = 0.55;
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, size); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(size, i); g.stroke();
    }
  }
  store.set(key, c);
  return c;
}

/** Fill the current path with a repeating, deterministic material tile. */
export function fillTexturedPath(ctx, pathFn, kind = 'grain', alpha = 0.18, size = 128) {
  const tile = texture(ctx, kind, size);
  if (!tile) return;
  const pattern = patternFor(ctx, tile, kind, size);
  if (!pattern) return;
  ctx.save();
  pathFn();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = pattern;
  // Fill the path itself.  A huge clipped rectangle is needlessly expensive
  // on software Canvas backends and can stall a GPU readback.
  ctx.fill();
  ctx.restore();
}

/** A small screen/world-space grain overlay; never a full-screen blur. */
export function drawFilmGrain(ctx, w, h, alpha = 0.025) {
  if (alpha <= 0) return;
  const tile = texture(ctx, 'grain', 128);
  if (!tile) return;
  const pattern = patternFor(ctx, tile, 'grain', 128);
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function drawContactShadow(ctx, x, y, rx, ry, alpha = 0.28, colour = '#10182a') {
  if (rx <= 0 || ry <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, hexA(colour, alpha));
  g.addColorStop(0.42, hexA(colour, alpha * 0.72));
  g.addColorStop(1, hexA(colour, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawSoftLight(ctx, x, y, r, colour, alpha = 0.12) {
  if (r <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(colour, alpha));
  g.addColorStop(0.35, hexA(colour, alpha * 0.45));
  g.addColorStop(1, hexA(colour, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function regionLight(regionId) {
  switch (regionId) {
    case 'star': return { key: '#ffd0a0', fill: '#5962a8', haze: '#5b2c83', sunX: 0.12, sunY: 0.18 };
    case 'illegal': return { key: '#ffc07a', fill: '#477b91', haze: '#9b4b62', sunX: 0.16, sunY: 0.22 };
    case 'clouds': return { key: '#ffd5a1', fill: '#7183bd', haze: '#a28ab7', sunX: 0.14, sunY: 0.2 };
    case 'wilds': return { key: '#ffe0a0', fill: '#4f9b9c', haze: '#75b9a5', sunX: 0.12, sunY: 0.18 };
    default: return { key: '#ffd59a', fill: '#4b8fa8', haze: '#73b9c1', sunX: 0.12, sunY: 0.18 };
  }
}

/** Directional atmospheric veil and a restrained, region-specific grade. */
function paintAtmosphere(ctx, w, h, regionId, t, quality = 1) {
  const light = regionLight(regionId);
  ctx.save();
  const side = ctx.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, hexA(light.key, 0.12));
  side.addColorStop(0.42, hexA(light.haze, 0.055));
  side.addColorStop(1, hexA(light.fill, 0.17));
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, w, h);
  const vertical = ctx.createLinearGradient(0, 0, 0, h);
  vertical.addColorStop(0, hexA(light.fill, 0.07));
  vertical.addColorStop(0.55, 'rgba(0,0,0,0)');
  vertical.addColorStop(1, hexA(light.haze, 0.13));
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // A low sun is the single key light.  Its position agrees with the warm
  // left rim on characters and with the right-hand contact shadows.
  const sx = w * light.sunX, sy = h * light.sunY;
  drawSoftLight(ctx, sx, sy, Math.max(w, h) * 0.34, light.key, quality >= 0.7 ? 0.11 : 0.055);

  if (quality >= 0.7) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const x = sx + (i - 1) * w * 0.055 + Math.sin(t * 0.08 + i) * 8;
      const g = ctx.createLinearGradient(x, sy, w * 0.72, h);
      g.addColorStop(0, hexA(light.key, 0.035));
      g.addColorStop(1, hexA(light.key, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 12, sy);
      ctx.lineTo(x + 12, sy);
      ctx.lineTo(w * 0.82 + i * 90, h);
      ctx.lineTo(w * 0.58 + i * 90, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawAtmosphere(ctx, w, h, regionId, t, quality = 1) {
  // Weather/light shafts are time-dependent; never cache this pass at t=0.
  paintAtmosphere(ctx, w, h, regionId, t, quality);
}

/** Light rain with all four cues: streaks, splashes, ripples and wet sheen. */
export function drawWeather(ctx, w, h, regionId, t, quality = 1) {
  if (quality < 0.4) return;
  const star = regionId === 'star';
  const count = Math.floor((star ? 16 : 24) * quality);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const speed = star ? 9 : 210 + hash01(i + 4) * 150;
    const range = w + 180;
    const x = ((hash01(i * 2.1) * range + t * (star ? 8 : -32)) % range + range) % range - 90;
    const y = ((hash01(i * 3.7 + 8) * h + t * speed) % (h + 120)) - 60;
    if (star) {
      ctx.globalAlpha = 0.12 + hash01(i) * 0.18;
      ctx.fillStyle = i % 3 ? '#d9c8ff' : '#ffe0a0';
      ctx.beginPath(); ctx.arc(x, y, 0.7 + hash01(i + 9) * 1.2, 0, TAU); ctx.fill();
    } else {
      ctx.globalAlpha = 0.10 + hash01(i + 2) * 0.10;
      ctx.strokeStyle = '#d5f4ff';
      ctx.lineWidth = 0.8 + hash01(i) * 0.7;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 18 + hash01(i + 5) * 12); ctx.stroke();
    }
  }
  if (!star && quality >= 0.7) {
    // Tiny impact rings are concentrated near the lower half, where wet
    // surfaces are visible, rather than turning the whole sky into rain noise.
    for (let i = 0; i < 5; i++) {
      const x = hash01(i * 8.3) * w;
      const y = h * (0.58 + hash01(i * 2.9) * 0.36);
      const phase = (t * 1.8 + i * 0.37) % 1;
      ctx.globalAlpha = (1 - phase) * 0.16;
      ctx.strokeStyle = '#d5f4ff';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, 3 + phase * 12, 1 + phase * 3, 0, 0, TAU); ctx.stroke();
    }
  }
  ctx.restore();

  if (!star) {
    ctx.save();
    const wet = ctx.createLinearGradient(0, h * 0.65, 0, h);
    wet.addColorStop(0, 'rgba(170,225,235,0)');
    wet.addColorStop(1, `rgba(170,225,235,${0.025 * quality})`);
    ctx.fillStyle = wet;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
    ctx.restore();
  }
}

/** Selective bloom: only emissive colours are allowed through this helper. */
export function drawBloom(ctx, x, y, r, colour, strength = 0.1) {
  const s = Math.max(0, Math.min(0.16, strength));
  if (s <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(colour, s));
  g.addColorStop(0.22, hexA(colour, s * 0.55));
  g.addColorStop(1, hexA(colour, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Final lens/colour finish.  Kept before HUD so text remains razor sharp. */
function paintLensFinish(ctx, w, h, regionId, quality = 1) {
  const light = regionLight(regionId);
  ctx.save();
  // Lift blacks just enough to retain detail; do not crush or whiten the image.
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = hexA(light.fill, quality >= 0.7 ? 0.045 : 0.018);
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'multiply';
  const directional = ctx.createLinearGradient(0, 0, w, 0);
  directional.addColorStop(0, 'rgba(255,239,214,1)');
  directional.addColorStop(0.46, 'rgba(225,228,232,1)');
  directional.addColorStop(1, 'rgba(155,170,200,1)');
  ctx.globalAlpha = quality >= 0.7 ? 0.24 : 0.10;
  ctx.fillStyle = directional;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  const edge = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.22, w * 0.5, h * 0.46, Math.max(w, h) * 0.72);
  edge.addColorStop(0, 'rgba(5,8,20,0)');
  edge.addColorStop(0.72, 'rgba(5,8,20,0.025)');
  edge.addColorStop(1, 'rgba(5,8,20,0.16)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  drawFilmGrain(ctx, w, h, quality >= 0.7 ? 0.022 : 0.009);
}

export function drawLensFinish(ctx, w, h, regionId, quality = 1) {
  paintLensFinish(ctx, w, h, regionId, quality);
}

/**
 * Draw an animated character through a tiny transparent surface.  source-atop
 * confines the warm key/cool fill grade to the character silhouette, avoiding
 * a full-frame offscreen render and preserving all existing animation code.
 */
export function drawLitCharacter(ctx, id, options, quality = 1) {
  // Keep the animation on the main canvas; allocating a surface per frame is
  // especially costly on software Canvas backends.
  drawCharacter(ctx, id, options);
}

/** A few slow, independent ambient cues keep a still frame alive. */
export function drawAmbientMotes(ctx, w, h, regionId, t, quality = 1) {
  if (quality < 0.65) return;
  const n = regionId === 'star' ? 14 : 8;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = (hash01(i * 4.2) * w + Math.sin(t * 0.11 + i) * 24 + w) % w;
    const y = (hash01(i * 7.1) * h + Math.cos(t * 0.09 + i * 2) * 16 + h) % h;
    const a = 0.05 + hash01(i + 3) * 0.08;
    ctx.globalAlpha = a;
    ctx.fillStyle = i % 4 === 0 ? '#ffe0a0' : '#c4f4ef';
    ctx.beginPath(); ctx.arc(x, y, 0.7 + hash01(i) * 1.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

export { TAU };
