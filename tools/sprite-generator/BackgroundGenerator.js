/**
 * BackgroundGenerator.js - Generates parallax background layers.
 *
 * 3 layers per theme (far, mid, near), each 800x300 pixels.
 * Themes: forest, water, ocean, mountain, ruins, fairy, lava, ice.
 */

import {
  createCanvas, drawPixel, drawRect, drawCircle, drawEllipse,
  drawLine, drawTriangle, darken, lighten
} from './SpriteGenerator.js';

const W = 800;
const H = 300;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Simple seeded pseudo-random for deterministic backgrounds. */
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawGradient(ctx, y0, y1, colorTop, colorBot) {
  const rT = parseInt(colorTop.slice(1, 3), 16);
  const gT = parseInt(colorTop.slice(3, 5), 16);
  const bT = parseInt(colorTop.slice(5, 7), 16);
  const rB = parseInt(colorBot.slice(1, 3), 16);
  const gB = parseInt(colorBot.slice(3, 5), 16);
  const bB = parseInt(colorBot.slice(5, 7), 16);

  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0);
    const r = Math.floor(rT + (rB - rT) * t);
    const g = Math.floor(gT + (gB - gT) * t);
    const b = Math.floor(bT + (bB - bT) * t);
    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    drawRect(ctx, 0, y, W, 1, hex);
  }
}

function drawCloud(ctx, x, y, w, h, color) {
  drawEllipse(ctx, x, y, w, h, color);
  drawEllipse(ctx, x - w * 0.6, y + 1, w * 0.6, h * 0.7, color);
  drawEllipse(ctx, x + w * 0.6, y + 1, w * 0.6, h * 0.7, color);
}

function drawMountainShape(ctx, x, peakY, baseY, width, color, snowColor) {
  drawTriangle(ctx, x - width / 2, baseY, x, peakY, x + width / 2, baseY, color);
  // Snow cap
  if (snowColor) {
    const snowH = (baseY - peakY) * 0.25;
    drawTriangle(ctx, x - width * 0.15, peakY + snowH, x, peakY, x + width * 0.15, peakY + snowH, snowColor);
  }
}

function drawTree(ctx, x, baseY, trunkH, crownR, trunkColor, crownColor, crownLight) {
  // Trunk
  drawRect(ctx, x - 1, baseY - trunkH, 3, trunkH, trunkColor);
  // Crown
  drawCircle(ctx, x, baseY - trunkH - crownR, crownR, crownColor);
  drawCircle(ctx, x - 1, baseY - trunkH - crownR - 1, Math.max(1, crownR - 2), crownLight);
}

function drawPineTree(ctx, x, baseY, h, color, colorDark) {
  // Trunk
  drawRect(ctx, x - 1, baseY - 4, 2, 4, '#5D4037');
  // Layers
  for (let layer = 0; layer < 3; layer++) {
    const ly = baseY - 4 - layer * Math.floor(h / 3);
    const lw = Math.floor(h * 0.6) - layer * 3;
    drawTriangle(ctx, x - lw, ly, x, ly - Math.floor(h / 3), x + lw, ly, colorDark);
    drawTriangle(ctx, x - lw + 1, ly, x, ly - Math.floor(h / 3) + 2, x + lw - 1, ly, color);
  }
}

// ---------------------------------------------------------------------------
// Forest theme
// ---------------------------------------------------------------------------

function forestFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  // Sky gradient
  drawGradient(ctx, 0, H, '#87CEEB', '#E8F5E9');
  // Clouds
  drawCloud(ctx, 100, 40, 30, 10, '#FFFFFF');
  drawCloud(ctx, 350, 30, 40, 12, '#FFFFFF');
  drawCloud(ctx, 600, 50, 25, 8, '#F5F5F5');
  drawCloud(ctx, 750, 25, 35, 10, '#FFFFFF');
  // Distant tree line
  const rng = seededRandom(42);
  for (let x = 0; x < W; x += 8) {
    const h = 30 + rng() * 40;
    drawRect(ctx, x, H - h, 8, h, '#66BB6A');
    drawRect(ctx, x + 1, H - h - 4, 6, 4, '#81C784');
  }
  return c;
}

function forestMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(77);
  // Distant trees - medium detail
  for (let i = 0; i < 20; i++) {
    const x = rng() * W;
    const h = 40 + rng() * 30;
    drawPineTree(ctx, x, H - 10, h, '#4CAF50', '#2E7D32');
  }
  // Ground line
  drawRect(ctx, 0, H - 10, W, 10, '#4CAF50');
  drawRect(ctx, 0, H - 12, W, 2, '#388E3C');
  return c;
}

function forestNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(123);
  // Large trees
  for (let i = 0; i < 8; i++) {
    const x = 40 + rng() * (W - 80);
    drawTree(ctx, x, H - 20, 60 + rng() * 30, 20 + rng() * 10,
      '#5D4037', '#388E3C', '#66BB6A');
  }
  // Falling leaves
  for (let i = 0; i < 30; i++) {
    const lx = rng() * W;
    const ly = rng() * H;
    drawPixel(ctx, lx, ly, ['#FFD600', '#FF6D00', '#4CAF50'][Math.floor(rng() * 3)]);
    drawPixel(ctx, lx + 1, ly, ['#FFEB3B', '#FF9800', '#81C784'][Math.floor(rng() * 3)]);
  }
  // Ground
  drawRect(ctx, 0, H - 20, W, 20, '#3E2723');
  drawRect(ctx, 0, H - 22, W, 3, '#4CAF50');
  return c;
}

// ---------------------------------------------------------------------------
// Water theme
// ---------------------------------------------------------------------------

function waterFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  drawGradient(ctx, 0, H * 0.5, '#87CEEB', '#B3E5FC');
  // Sky with clouds
  drawCloud(ctx, 120, 35, 35, 10, '#FFFFFF');
  drawCloud(ctx, 450, 20, 45, 12, '#FFFFFF');
  drawCloud(ctx, 680, 45, 30, 8, '#F5F5F5');
  // Distant water
  drawGradient(ctx, H * 0.5, H, '#4FC3F7', '#0288D1');
  return c;
}

function waterMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(55);
  // Distant waves
  for (let wave = 0; wave < 6; wave++) {
    const wy = 100 + wave * 30;
    for (let x = 0; x < W; x += 2) {
      const waveH = Math.sin(x * 0.03 + wave) * 4;
      drawRect(ctx, x, wy + waveH, 2, 2, wave % 2 === 0 ? '#29B6F6' : '#4FC3F7');
    }
  }
  // Distant rocks
  for (let i = 0; i < 4; i++) {
    const rx = 100 + rng() * 600;
    drawEllipse(ctx, rx, 140 + rng() * 40, 15, 8, '#607D8B');
    drawEllipse(ctx, rx, 138 + rng() * 40, 12, 5, '#78909C');
  }
  return c;
}

function waterNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(88);
  // Near rocks
  for (let i = 0; i < 5; i++) {
    const rx = rng() * W;
    const ry = H - 40 + rng() * 20;
    drawEllipse(ctx, rx, ry, 25 + rng() * 15, 15, '#546E7A');
    drawEllipse(ctx, rx - 3, ry - 3, 18 + rng() * 10, 10, '#78909C');
    // Moss
    drawRect(ctx, rx - 10, ry - 10, 8, 3, '#66BB6A');
  }
  // Splashing water
  for (let i = 0; i < 20; i++) {
    drawPixel(ctx, rng() * W, H - 60 + rng() * 40, '#E1F5FE');
  }
  // Shoreline
  drawRect(ctx, 0, H - 15, W, 15, '#FFE0B2');
  drawRect(ctx, 0, H - 18, W, 3, '#FFCC80');
  return c;
}

// ---------------------------------------------------------------------------
// Ocean theme
// ---------------------------------------------------------------------------

function oceanFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  drawGradient(ctx, 0, H, '#0D47A1', '#1A237E');
  // Light rays from above
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 130;
    for (let y = 0; y < H; y += 2) {
      const w = 2 + y * 0.05;
      ctx.fillStyle = `rgba(66,165,245,${0.1 - y * 0.0003})`;
      ctx.fillRect(x - w / 2, y, w, 2);
    }
  }
  return c;
}

function oceanMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(99);
  // Rock formations
  for (let i = 0; i < 6; i++) {
    const rx = rng() * W;
    const rh = 40 + rng() * 60;
    drawTriangle(ctx, rx - 20, H, rx, H - rh, rx + 20, H, '#263238');
    drawTriangle(ctx, rx - 15, H, rx + 2, H - rh + 10, rx + 15, H, '#37474F');
  }
  // Floating particles
  for (let i = 0; i < 30; i++) {
    drawPixel(ctx, rng() * W, rng() * H, '#4FC3F7');
  }
  return c;
}

function oceanNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(111);
  // Coral
  for (let i = 0; i < 8; i++) {
    const cx2 = rng() * W;
    const cy2 = H - 20 - rng() * 40;
    const color = ['#FF7043', '#FF5252', '#FF80AB', '#FFD54F'][Math.floor(rng() * 4)];
    // Coral branch
    for (let b = 0; b < 5; b++) {
      const bx = cx2 + (rng() - 0.5) * 20;
      const bh = 10 + rng() * 20;
      drawRect(ctx, bx, cy2 - bh, 3, bh, color);
      drawCircle(ctx, bx + 1, cy2 - bh, 3, lighten(color, 0.2));
    }
  }
  // Seaweed
  for (let i = 0; i < 12; i++) {
    const sx = rng() * W;
    for (let y = 0; y < 30; y++) {
      const xOff = Math.sin(y * 0.4) * 3;
      drawPixel(ctx, sx + xOff, H - y, '#2E7D32');
      drawPixel(ctx, sx + xOff + 1, H - y, '#4CAF50');
    }
  }
  // Sea floor
  drawRect(ctx, 0, H - 8, W, 8, '#1A237E');
  for (let x = 0; x < W; x += 6) {
    drawPixel(ctx, x, H - 9, '#283593');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Mountain theme
// ---------------------------------------------------------------------------

function mountainFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  drawGradient(ctx, 0, H, '#90CAF9', '#E3F2FD');
  // Distant mountain range
  const rng = seededRandom(33);
  for (let i = 0; i < 5; i++) {
    const mx = rng() * W;
    drawMountainShape(ctx, mx, 80 + rng() * 40, H, 200 + rng() * 100, '#B0BEC5', '#FFFFFF');
  }
  // Clouds
  drawCloud(ctx, 200, 30, 50, 15, '#FFFFFF');
  drawCloud(ctx, 550, 45, 40, 12, '#ECEFF1');
  return c;
}

function mountainMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(44);
  // Mid-distance peaks
  for (let i = 0; i < 4; i++) {
    const mx = rng() * W;
    drawMountainShape(ctx, mx, 60 + rng() * 50, H, 150 + rng() * 80, '#78909C', '#ECEFF1');
  }
  // Rocky ground
  drawRect(ctx, 0, H - 30, W, 30, '#607D8B');
  for (let i = 0; i < 15; i++) {
    const rx = rng() * W;
    drawEllipse(ctx, rx, H - 25, 8, 4, '#546E7A');
  }
  return c;
}

function mountainNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(55);
  // Near cliff edges
  drawTriangle(ctx, -50, H, 100, 40, 250, H, '#455A64');
  drawTriangle(ctx, 550, H, 700, 60, 850, H, '#455A64');
  // Rocks
  for (let i = 0; i < 10; i++) {
    const rx = rng() * W;
    const ry = H - 10 - rng() * 30;
    drawEllipse(ctx, rx, ry, 10 + rng() * 8, 6 + rng() * 4, '#546E7A');
    drawPixel(ctx, rx - 3, ry - 2, '#90A4AE');
  }
  // Snow particles
  for (let i = 0; i < 40; i++) {
    drawPixel(ctx, rng() * W, rng() * H, '#FFFFFF');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Ruins theme
// ---------------------------------------------------------------------------

function ruinsFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  drawGradient(ctx, 0, H, '#311B92', '#4A148C');
  // Stars
  const rng = seededRandom(66);
  for (let i = 0; i < 50; i++) {
    drawPixel(ctx, rng() * W, rng() * H * 0.6, '#FFFFFF');
  }
  // Moon
  drawCircle(ctx, 650, 50, 20, '#FFF9C4');
  drawCircle(ctx, 655, 48, 18, '#311B92'); // crescent
  return c;
}

function ruinsMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(77);
  // Distant pillars / columns
  for (let i = 0; i < 8; i++) {
    const px = 50 + rng() * (W - 100);
    const ph = 80 + rng() * 60;
    drawRect(ctx, px - 6, H - ph, 12, ph, '#424242');
    drawRect(ctx, px - 5, H - ph, 10, ph, '#616161');
    // Capital
    drawRect(ctx, px - 8, H - ph - 4, 16, 4, '#616161');
    drawRect(ctx, px - 8, H - ph - 6, 16, 2, '#757575');
    // Cracks
    if (rng() > 0.5) {
      drawLine(ctx, px, H - ph + 10, px + 3, H - ph + 40, '#424242');
    }
  }
  // Broken floor
  drawRect(ctx, 0, H - 15, W, 15, '#424242');
  for (let x = 0; x < W; x += 20) {
    drawLine(ctx, x, H - 15, x, H, '#37474F');
  }
  return c;
}

function ruinsNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(88);
  // Rubble / debris
  for (let i = 0; i < 15; i++) {
    const rx = rng() * W;
    const ry = H - 10 - rng() * 30;
    const size = 5 + rng() * 10;
    drawRect(ctx, rx, ry, size, size * 0.6, '#616161');
    drawRect(ctx, rx + 1, ry + 1, size - 2, size * 0.6 - 2, '#757575');
  }
  // Glowing runes on ground
  for (let i = 0; i < 6; i++) {
    const gx = rng() * W;
    drawPixel(ctx, gx, H - 18, '#7C4DFF');
    drawPixel(ctx, gx + 1, H - 18, '#B388FF');
    drawPixel(ctx, gx, H - 17, '#B388FF');
  }
  // Floating particles
  for (let i = 0; i < 20; i++) {
    drawPixel(ctx, rng() * W, rng() * H, '#CE93D8');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Fairy theme
// ---------------------------------------------------------------------------

function fairyFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  // Rainbow sky
  const colors = ['#FF8A80', '#FFD180', '#FFFF8D', '#B9F6CA', '#84FFFF', '#B388FF', '#FF80AB'];
  const bandH = Math.ceil(H / colors.length);
  for (let i = 0; i < colors.length; i++) {
    drawRect(ctx, 0, i * bandH, W, bandH, colors[i]);
  }
  // Soft clouds
  for (let i = 0; i < 8; i++) {
    drawCloud(ctx, 80 + i * 100, 30 + (i % 3) * 20, 30, 10, '#FFFFFF');
  }
  // Stars / sparkles
  const rng = seededRandom(111);
  for (let i = 0; i < 30; i++) {
    drawPixel(ctx, rng() * W, rng() * H * 0.4, '#FFFFFF');
  }
  return c;
}

function fairyMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(222);
  // Floating islands
  for (let i = 0; i < 4; i++) {
    const ix = 100 + rng() * (W - 200);
    const iy = 80 + rng() * 100;
    // Island bottom
    drawEllipse(ctx, ix, iy + 15, 30, 12, '#CE93D8');
    drawEllipse(ctx, ix, iy + 12, 28, 10, '#E1BEE7');
    // Island top
    drawEllipse(ctx, ix, iy, 28, 8, '#F48FB1');
    drawEllipse(ctx, ix, iy - 1, 24, 5, '#F8BBD0');
    // Little tree on island
    drawRect(ctx, ix - 1, iy - 14, 2, 8, '#8D6E63');
    drawCircle(ctx, ix, iy - 16, 5, '#E91E63');
    drawCircle(ctx, ix - 1, iy - 17, 3, '#F48FB1');
  }
  return c;
}

function fairyNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(333);
  // Sparkle particles everywhere
  for (let i = 0; i < 60; i++) {
    const sx = rng() * W;
    const sy = rng() * H;
    const color = ['#FFFFFF', '#FFD600', '#FF80AB', '#80D8FF'][Math.floor(rng() * 4)];
    drawPixel(ctx, sx, sy, color);
    if (rng() > 0.5) {
      drawPixel(ctx, sx + 1, sy, color);
      drawPixel(ctx, sx, sy + 1, color);
    }
  }
  // Mushrooms
  for (let i = 0; i < 6; i++) {
    const mx = rng() * W;
    const my = H - 10 - rng() * 20;
    drawRect(ctx, mx, my, 3, 8, '#FFFFFF');
    drawEllipse(ctx, mx + 1, my - 2, 6, 4, '#E91E63');
    drawPixel(ctx, mx - 1, my - 3, '#FFFFFF');
    drawPixel(ctx, mx + 3, my - 2, '#FFFFFF');
  }
  // Flower ground
  drawRect(ctx, 0, H - 6, W, 6, '#F48FB1');
  for (let x = 0; x < W; x += 8) {
    drawPixel(ctx, x, H - 7, '#FFFFFF');
    drawPixel(ctx, x + 4, H - 8, '#FFD600');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Lava theme
// ---------------------------------------------------------------------------

function lavaFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  drawGradient(ctx, 0, H, '#B71C1C', '#FF6D00');
  // Dark smoke clouds
  const rng = seededRandom(444);
  for (let i = 0; i < 10; i++) {
    drawCloud(ctx, rng() * W, rng() * H * 0.5, 40, 15, '#424242');
  }
  // Embers
  for (let i = 0; i < 40; i++) {
    drawPixel(ctx, rng() * W, rng() * H, rng() > 0.5 ? '#FFD600' : '#FF6D00');
  }
  return c;
}

function lavaMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(555);
  // Distant volcanoes
  for (let i = 0; i < 3; i++) {
    const vx = 100 + rng() * (W - 200);
    drawTriangle(ctx, vx - 80, H, vx, 40 + rng() * 40, vx + 80, H, '#212121');
    drawTriangle(ctx, vx - 70, H, vx, 50 + rng() * 40, vx + 70, H, '#424242');
    // Lava flow from top
    drawRect(ctx, vx - 3, 50, 6, 30, '#FF6D00');
    drawRect(ctx, vx - 2, 50, 4, 25, '#FFD600');
    // Smoke
    drawCircle(ctx, vx, 40, 12, '#616161');
    drawCircle(ctx, vx - 5, 30, 8, '#757575');
  }
  return c;
}

function lavaNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(666);
  // Lava pools
  for (let i = 0; i < 5; i++) {
    const lx = rng() * W;
    const ly = H - 20 + rng() * 10;
    drawEllipse(ctx, lx, ly, 30 + rng() * 20, 8, '#FF6D00');
    drawEllipse(ctx, lx, ly, 25 + rng() * 15, 5, '#FFD600');
    // Bubble
    drawCircle(ctx, lx + rng() * 10, ly - 3, 2, '#FFFF00');
  }
  // Dark rock ground
  drawRect(ctx, 0, H - 10, W, 10, '#1A1A1A');
  // Cracks with glow
  for (let x = 0; x < W; x += 30) {
    drawLine(ctx, x, H - 10, x + 15, H, '#FF6D00');
    drawPixel(ctx, x + 7, H - 5, '#FFD600');
  }
  // Floating embers
  for (let i = 0; i < 25; i++) {
    drawPixel(ctx, rng() * W, rng() * H, '#FFD600');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Ice theme
// ---------------------------------------------------------------------------

function iceFar() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  // Aurora sky
  drawGradient(ctx, 0, H * 0.3, '#0D47A1', '#1A237E');
  drawGradient(ctx, H * 0.3, H, '#1A237E', '#283593');
  // Aurora bands
  const rng = seededRandom(777);
  for (let band = 0; band < 3; band++) {
    const by = 30 + band * 25;
    const color = ['#69F0AE', '#40C4FF', '#E040FB'][band];
    for (let x = 0; x < W; x += 2) {
      const y = by + Math.sin(x * 0.01 + band * 2) * 15;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(x, y, 2, 4);
    }
  }
  ctx.globalAlpha = 1;
  // Stars
  for (let i = 0; i < 40; i++) {
    drawPixel(ctx, rng() * W, rng() * H * 0.4, '#FFFFFF');
  }
  return c;
}

function iceMid() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(888);
  // Distant glaciers
  for (let i = 0; i < 4; i++) {
    const gx = rng() * W;
    const gw = 80 + rng() * 60;
    const gh = 60 + rng() * 40;
    drawRect(ctx, gx - gw / 2, H - gh, gw, gh, '#B3E5FC');
    drawRect(ctx, gx - gw / 2 + 3, H - gh + 3, gw - 6, gh - 6, '#E1F5FE');
    // Ice cracks
    drawLine(ctx, gx - 10, H - gh + 10, gx + 5, H - 10, '#90CAF9');
    drawLine(ctx, gx + 15, H - gh + 5, gx, H - 20, '#90CAF9');
    // Top snow
    drawRect(ctx, gx - gw / 2, H - gh - 3, gw, 3, '#FFFFFF');
  }
  return c;
}

function iceNear() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = seededRandom(999);
  // Ice formations / crystals
  for (let i = 0; i < 6; i++) {
    const ix = rng() * W;
    const ih = 20 + rng() * 30;
    // Crystal shape
    drawTriangle(ctx, ix - 4, H - 5, ix, H - 5 - ih, ix + 4, H - 5, '#4FC3F7');
    drawTriangle(ctx, ix - 2, H - 5, ix, H - 5 - ih + 5, ix + 2, H - 5, '#B3E5FC');
    drawPixel(ctx, ix, H - 5 - ih + 2, '#FFFFFF');
  }
  // Snowflakes
  for (let i = 0; i < 50; i++) {
    drawPixel(ctx, rng() * W, rng() * H, '#FFFFFF');
  }
  // Frozen ground
  drawRect(ctx, 0, H - 5, W, 5, '#B3E5FC');
  drawRect(ctx, 0, H - 7, W, 2, '#E1F5FE');
  for (let x = 0; x < W; x += 10) {
    drawPixel(ctx, x, H - 8, '#FFFFFF');
  }
  return c;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all background layers for all themes.
 * Returns an object keyed by theme, each with { far, mid, near } canvases.
 */
export function generateBackgrounds() {
  return {
    forest: { far: forestFar(), mid: forestMid(), near: forestNear() },
    water: { far: waterFar(), mid: waterMid(), near: waterNear() },
    ocean: { far: oceanFar(), mid: oceanMid(), near: oceanNear() },
    mountain: { far: mountainFar(), mid: mountainMid(), near: mountainNear() },
    ruins: { far: ruinsFar(), mid: ruinsMid(), near: ruinsNear() },
    fairy: { far: fairyFar(), mid: fairyMid(), near: fairyNear() },
    lava: { far: lavaFar(), mid: lavaMid(), near: lavaNear() },
    ice: { far: iceFar(), mid: iceMid(), near: iceNear() },
  };
}
