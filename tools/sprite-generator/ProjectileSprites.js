/**
 * ProjectileSprites.js - Generates projectile sprite sheets.
 *
 * Player projectiles:
 *   electric_bolt: 12x12, 4 frames
 *   vine_whip: 48x16, 3 frames
 *   water_shot: 10x10, 4 frames
 *   fire_blast: 14x14, 4 frames
 *
 * Boss projectiles: various colored energy balls.
 * Sprite sheets are horizontal strips.
 */

import {
  createCanvas, createSpriteSheet, drawPixel, drawRect,
  drawCircle, drawEllipse, drawLine, drawTriangle,
  darken, lighten
} from './SpriteGenerator.js';

// ---------------------------------------------------------------------------
// electric_bolt - yellow lightning ball, 12x12, 4 frames
// ---------------------------------------------------------------------------

function generateElectricBolt() {
  const SIZE = 12;
  const frames = [];

  for (let f = 0; f < 4; f++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const cx = 6;
    const cy = 6;

    // Core glow
    drawCircle(ctx, cx, cy, 4, '#FFD600');
    drawCircle(ctx, cx, cy, 3, '#FFFF00');
    drawCircle(ctx, cx, cy, 1, '#FFFFFF');

    // Electric sparks radiating out (rotate by frame)
    for (let s = 0; s < 4; s++) {
      const angle = (s / 4) * Math.PI * 2 + f * 0.8;
      const sx = cx + Math.cos(angle) * 5;
      const sy = cy + Math.sin(angle) * 5;
      drawPixel(ctx, sx, sy, '#FFFF00');
      // Mid spark
      const mx = cx + Math.cos(angle) * 3;
      const my = cy + Math.sin(angle) * 3;
      drawPixel(ctx, mx, my, '#FFFFFF');
    }

    // Small zigzag lines
    const zOff = f % 2;
    drawPixel(ctx, cx - 3, cy - 1 + zOff, '#FFD600');
    drawPixel(ctx, cx - 2, cy + zOff, '#FFFF00');
    drawPixel(ctx, cx + 3, cy + 1 - zOff, '#FFD600');
    drawPixel(ctx, cx + 2, cy - zOff, '#FFFF00');

    frames.push(c);
  }

  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// vine_whip - green extending vine, 48x16, 3 frames
// ---------------------------------------------------------------------------

function generateVineWhip() {
  const W = 48;
  const H = 16;
  const frames = [];

  for (let f = 0; f < 3; f++) {
    const c = createCanvas(W, H);
    const ctx = c.getContext('2d');
    const vineLen = (f + 1) * 14;

    // Vine body
    for (let v = 0; v < vineLen; v++) {
      const vy = 8 + Math.sin(v * 0.4) * 2;
      const thickness = v < 4 ? 3 : v > vineLen - 4 ? 1 : 2;
      drawRect(ctx, v + 2, vy - Math.floor(thickness / 2), 2, thickness, '#2E7D32');
      drawPixel(ctx, v + 2, vy - Math.floor(thickness / 2), '#4CAF50');
    }

    // Small leaves along vine
    for (let l = 6; l < vineLen; l += 8) {
      const ly = 8 + Math.sin(l * 0.4) * 2;
      drawTriangle(ctx, l + 2, ly - 2, l + 5, ly - 4, l + 4, ly - 1, '#66BB6A');
      drawTriangle(ctx, l + 2, ly + 2, l + 5, ly + 4, l + 4, ly + 1, '#66BB6A');
    }

    // Leaf tip
    if (f >= 1) {
      const tipX = vineLen + 2;
      const tipY = 8 + Math.sin(vineLen * 0.4) * 2;
      drawTriangle(ctx, tipX, tipY - 1, tipX + 5, tipY - 3, tipX + 4, tipY + 2, '#81C784');
      drawTriangle(ctx, tipX + 1, tipY, tipX + 4, tipY - 2, tipX + 3, tipY + 1, '#A5D6A7');
    }

    // Particle leaves on full extension
    if (f === 2) {
      drawPixel(ctx, vineLen - 2, 3, '#81C784');
      drawPixel(ctx, vineLen + 1, 12, '#66BB6A');
      drawPixel(ctx, vineLen - 5, 13, '#A5D6A7');
    }

    frames.push(c);
  }

  return createSpriteSheet(frames, W, H);
}

// ---------------------------------------------------------------------------
// water_shot - blue water droplet, 10x10, 4 frames
// ---------------------------------------------------------------------------

function generateWaterShot() {
  const SIZE = 10;
  const frames = [];

  for (let f = 0; f < 4; f++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const cx = 5;
    const cy = 5;

    // Main droplet body
    drawCircle(ctx, cx, cy + 1, 3, '#1565C0');
    drawCircle(ctx, cx, cy + 1, 2, '#42A5F5');

    // Droplet top point
    drawTriangle(ctx, cx - 1, cy - 1, cx, cy - 4, cx + 1, cy - 1, '#42A5F5');
    drawPixel(ctx, cx, cy - 3, '#64B5F6');

    // Highlight
    drawPixel(ctx, cx - 1, cy, '#90CAF9');
    drawPixel(ctx, cx - 1, cy - 1, '#BBDEFB');

    // Splash particles (animate)
    const particleOff = f * 0.8;
    for (let p = 0; p < 3; p++) {
      const angle = (p / 3) * Math.PI * 2 + particleOff;
      const px = cx + Math.cos(angle) * (3 + f * 0.3);
      const py = cy + Math.sin(angle) * (3 + f * 0.3);
      drawPixel(ctx, px, py, '#90CAF9');
    }

    // Trailing drops
    if (f >= 2) {
      drawPixel(ctx, cx + 3, cy + 2, '#64B5F6');
      drawPixel(ctx, cx + 4, cy, '#BBDEFB');
    }

    frames.push(c);
  }

  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// fire_blast - orange flame ball, 14x14, 4 frames
// ---------------------------------------------------------------------------

function generateFireBlast() {
  const SIZE = 14;
  const frames = [];

  for (let f = 0; f < 4; f++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const cx = 7;
    const cy = 7;

    // Outer glow
    drawCircle(ctx, cx, cy, 6, '#BF360C');
    drawCircle(ctx, cx, cy, 5, '#FF5722');

    // Inner fire
    drawCircle(ctx, cx, cy, 3, '#FF9800');
    drawCircle(ctx, cx, cy, 2, '#FFD600');

    // Core
    drawCircle(ctx, cx, cy, 1, '#FFFFFF');

    // Flame tongues (animate)
    const tongues = [
      [cx, cy - 5], [cx - 4, cy - 3],
      [cx + 4, cy - 3], [cx - 3, cy + 3],
      [cx + 3, cy + 3], [cx, cy + 5],
    ];
    for (let t = 0; t < tongues.length; t++) {
      const [tx, ty] = tongues[(t + f) % tongues.length];
      drawPixel(ctx, tx, ty, '#FF9800');
      drawPixel(ctx, tx + (tx > cx ? 1 : -1), ty + (ty > cy ? 1 : -1), '#FFD600');
    }

    // Trailing embers
    const emberOff = f * 1.2;
    for (let e = 0; e < 4; e++) {
      const angle = (e / 4) * Math.PI * 2 + emberOff;
      const ex = cx + Math.cos(angle) * 6;
      const ey = cy + Math.sin(angle) * 6;
      if (ex >= 0 && ex < SIZE && ey >= 0 && ey < SIZE) {
        drawPixel(ctx, ex, ey, e % 2 === 0 ? '#FFD600' : '#FF9800');
      }
    }

    frames.push(c);
  }

  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Boss energy balls (16x16, 4 frames each)
// ---------------------------------------------------------------------------

function generateEnergyBall(color, glowColor, coreColor) {
  const SIZE = 16;
  const frames = [];

  for (let f = 0; f < 4; f++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const cx = 8;
    const cy = 8;

    // Outer glow
    drawCircle(ctx, cx, cy, 7, darken(color, 0.3));
    drawCircle(ctx, cx, cy, 6, color);

    // Inner glow
    drawCircle(ctx, cx, cy, 4, glowColor);

    // Core
    drawCircle(ctx, cx, cy, 2, coreColor);
    drawPixel(ctx, cx - 1, cy - 1, '#FFFFFF');

    // Orbiting particles
    for (let p = 0; p < 4; p++) {
      const angle = (p / 4) * Math.PI * 2 + f * 0.7;
      const px = cx + Math.cos(angle) * 6;
      const py = cy + Math.sin(angle) * 6;
      drawPixel(ctx, px, py, glowColor);
    }

    // Aura sparkles
    for (let s = 0; s < 3; s++) {
      const angle = (s / 3) * Math.PI * 2 + f * 1.2;
      const sx = cx + Math.cos(angle) * 5;
      const sy = cy + Math.sin(angle) * 5;
      drawPixel(ctx, sx, sy, coreColor);
    }

    frames.push(c);
  }

  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all projectile sprite sheets.
 * Returns an object keyed by projectile name.
 */
export function generateProjectileSprites() {
  return {
    // Player projectiles
    electric_bolt: generateElectricBolt(),
    vine_whip: generateVineWhip(),
    water_shot: generateWaterShot(),
    fire_blast: generateFireBlast(),

    // Boss projectiles
    boss_thunder: generateEnergyBall('#FFD600', '#FFFF00', '#FFFFFF'),
    boss_storm: generateEnergyBall('#90CAF9', '#E3F2FD', '#FFFFFF'),
    boss_ocean: generateEnergyBall('#1565C0', '#42A5F5', '#E3F2FD'),
    boss_time: generateEnergyBall('#7C4DFF', '#B388FF', '#E8EAF6'),
    boss_dark: generateEnergyBall('#212121', '#448AFF', '#82B1FF'),
    boss_life: generateEnergyBall('#F48FB1', '#FCE4EC', '#FFFFFF'),
    boss_sun: generateEnergyBall('#FF8F00', '#FFD600', '#FFFFFF'),
    boss_sword: generateEnergyBall('#607D8B', '#B0BEC5', '#ECEFF1'),
  };
}
