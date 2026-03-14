/**
 * BossSprites.js - Generates boss sprite sheets.
 *
 * Bosses are 64x64 pixels. Each needs: idle (4 frames), attack (4 frames), hurt (2 frames).
 * Sprite sheets are horizontal strips of 64x64 frames.
 */

import {
  createCanvas, createSpriteSheet, drawPixel, drawRect,
  drawCircle, drawEllipse, drawLine, drawTriangle,
  darken, lighten, clearCanvas
} from './SpriteGenerator.js';

const SIZE = 64;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeHurtFrames(drawFn) {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawFn(ctx, { frame: 0 });
    // Flash effect
    if (i === 0) {
      for (let y = 0; y < SIZE; y += 3) {
        for (let x = 0; x < SIZE; x += 3) {
          drawPixel(ctx, x, y, '#FFFFFF');
        }
      }
    } else {
      for (let y = 1; y < SIZE; y += 3) {
        for (let x = 1; x < SIZE; x += 3) {
          drawPixel(ctx, x, y, '#FF0000');
        }
      }
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// thunder_phoenix - large yellow bird with electric aura
// ---------------------------------------------------------------------------

function drawThunderPhoenix(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const yellow = '#FFD600';
  const darkYellow = '#F9A825';
  const orange = '#FF8F00';
  const white = '#FFFFFF';
  const black = '#1A1A1A';
  const electric = '#FFFF00';

  const cx = 32;
  const cy = 30;
  const wingAngle = [0, -4, -8, -4][frame % 4];

  // Electric aura
  for (let a = 0; a < 8; a++) {
    const angle = (a / 8) * Math.PI * 2 + frame * 0.3;
    const r = attacking ? 28 : 24;
    const ax = cx + Math.cos(angle) * r;
    const ay = cy + Math.sin(angle) * r;
    drawPixel(ctx, ax, ay, electric);
    drawPixel(ctx, ax + 1, ay, yellow);
  }

  // Wings (spread)
  // Left wing
  for (let w = 0; w < 20; w++) {
    const wy = cy - 2 + wingAngle + w * 0.2;
    const wh = Math.max(1, 8 - Math.floor(w / 3));
    drawRect(ctx, cx - 8 - w, wy - wh / 2, 2, wh, darkYellow);
    drawRect(ctx, cx - 8 - w, wy - wh / 2 + 1, 1, wh - 2, yellow);
  }
  // Right wing
  for (let w = 0; w < 20; w++) {
    const wy = cy - 2 + wingAngle + w * 0.2;
    const wh = Math.max(1, 8 - Math.floor(w / 3));
    drawRect(ctx, cx + 7 + w, wy - wh / 2, 2, wh, darkYellow);
    drawRect(ctx, cx + 7 + w, wy - wh / 2 + 1, 1, wh - 2, yellow);
  }

  // Tail feathers
  for (let t = 0; t < 5; t++) {
    const tx = cx - 2 + t;
    drawRect(ctx, tx, cy + 10, 2, 12 + (t % 2) * 3, darkYellow);
    drawRect(ctx, tx, cy + 12, 1, 8, orange);
  }

  // Body
  drawEllipse(ctx, cx, cy, 10, 10, orange);
  drawEllipse(ctx, cx, cy, 9, 9, yellow);
  drawEllipse(ctx, cx, cy - 2, 6, 5, lighten(yellow, 0.3));

  // Head
  drawEllipse(ctx, cx, cy - 12, 6, 6, orange);
  drawEllipse(ctx, cx, cy - 12, 5, 5, yellow);

  // Crest
  drawTriangle(ctx, cx - 2, cy - 18, cx, cy - 24, cx + 2, cy - 18, orange);
  drawTriangle(ctx, cx - 4, cy - 17, cx - 3, cy - 22, cx - 1, cy - 17, darkYellow);
  drawTriangle(ctx, cx + 1, cy - 17, cx + 3, cy - 22, cx + 4, cy - 17, darkYellow);

  // Eyes
  drawRect(ctx, cx - 4, cy - 14, 3, 3, white);
  drawRect(ctx, cx - 3, cy - 13, 2, 2, black);
  drawPixel(ctx, cx - 4, cy - 14, white);
  drawRect(ctx, cx + 1, cy - 14, 3, 3, white);
  drawRect(ctx, cx + 2, cy - 13, 2, 2, black);
  drawPixel(ctx, cx + 1, cy - 14, white);

  // Beak
  drawTriangle(ctx, cx - 2, cy - 10, cx, cy - 6, cx + 2, cy - 10, orange);
  drawTriangle(ctx, cx - 1, cy - 10, cx, cy - 7, cx + 1, cy - 10, '#FF6D00');

  // Attack: lightning bolts
  if (attacking) {
    for (let b = 0; b < 3; b++) {
      const bx = cx - 10 + b * 10;
      const by = cy + 20;
      for (let s = 0; s < 6; s++) {
        const xOff = (s % 2 === 0) ? -2 : 2;
        drawRect(ctx, bx + xOff, by + s * 2, 3, 2, electric);
        drawPixel(ctx, bx + xOff + 1, by + s * 2, white);
      }
    }
  }

  // Feet/talons
  drawRect(ctx, cx - 5, cy + 8, 2, 3, orange);
  drawRect(ctx, cx + 3, cy + 8, 2, 3, orange);
  drawPixel(ctx, cx - 6, cy + 10, darkYellow);
  drawPixel(ctx, cx + 4, cy + 10, darkYellow);
}

function generateThunderPhoenix() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawThunderPhoenix(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawThunderPhoenix(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawThunderPhoenix),
  };
}

// ---------------------------------------------------------------------------
// storm_dragon - white/blue dragon
// ---------------------------------------------------------------------------

function drawStormDragon(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const white = '#ECEFF1';
  const blue = '#42A5F5';
  const darkBlue = '#1565C0';
  const lightBlue = '#BBDEFB';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 32;
  const breathe = [0, 1, 2, 1][frame % 4];

  // Tail - long sweeping
  for (let t = 0; t < 16; t++) {
    const tx = cx + 10 + t;
    const ty = cy + 8 + Math.sin(t * 0.4 + frame * 0.5) * 4;
    const size = Math.max(1, 4 - Math.floor(t / 4));
    drawEllipse(ctx, tx, ty, size, size, darkBlue);
    drawEllipse(ctx, tx, ty, Math.max(1, size - 1), Math.max(1, size - 1), blue);
  }

  // Wings
  const wingFlap = [0, -3, -6, -3][frame % 4];
  // Left wing
  drawTriangle(ctx, cx - 6, cy - 4, cx - 24, cy - 16 + wingFlap, cx - 6, cy + 6, darkBlue);
  drawTriangle(ctx, cx - 6, cy - 2, cx - 20, cy - 12 + wingFlap, cx - 6, cy + 4, blue);
  drawLine(ctx, cx - 6, cy - 2, cx - 18, cy - 10 + wingFlap, lightBlue);
  drawLine(ctx, cx - 6, cy + 1, cx - 16, cy - 4 + wingFlap, lightBlue);
  // Right wing
  drawTriangle(ctx, cx + 6, cy - 4, cx + 24, cy - 16 + wingFlap, cx + 6, cy + 6, darkBlue);
  drawTriangle(ctx, cx + 6, cy - 2, cx + 20, cy - 12 + wingFlap, cx + 6, cy + 4, blue);
  drawLine(ctx, cx + 6, cy - 2, cx + 18, cy - 10 + wingFlap, lightBlue);

  // Body
  drawEllipse(ctx, cx, cy + 2, 10, 12 + breathe, darkBlue);
  drawEllipse(ctx, cx, cy + 2, 9, 11 + breathe, blue);

  // Belly scales
  drawEllipse(ctx, cx, cy + 4, 5, 7, lightBlue);
  for (let s = 0; s < 5; s++) {
    drawLine(ctx, cx - 3, cy + s * 2, cx + 3, cy + s * 2, white);
  }

  // Neck
  drawEllipse(ctx, cx - 2, cy - 10, 5, 6, darkBlue);
  drawEllipse(ctx, cx - 2, cy - 10, 4, 5, blue);

  // Head
  drawEllipse(ctx, cx - 2, cy - 18, 7, 5, darkBlue);
  drawEllipse(ctx, cx - 2, cy - 18, 6, 4, blue);

  // Horns
  drawTriangle(ctx, cx - 6, cy - 22, cx - 8, cy - 28, cx - 4, cy - 22, white);
  drawTriangle(ctx, cx + 2, cy - 22, cx + 4, cy - 28, cx + 4, cy - 22, white);

  // Eyes
  drawRect(ctx, cx - 5, cy - 19, 3, 2, '#FFFFFF');
  drawPixel(ctx, cx - 4, cy - 18, '#E3F2FD');
  drawPixel(ctx, cx - 5, cy - 19, '#FFFFFF');
  drawRect(ctx, cx + 1, cy - 19, 3, 2, '#FFFFFF');
  drawPixel(ctx, cx + 2, cy - 18, '#E3F2FD');

  // Snout
  drawEllipse(ctx, cx - 2, cy - 15, 3, 2, lightBlue);
  drawPixel(ctx, cx - 3, cy - 15, black);
  drawPixel(ctx, cx - 1, cy - 15, black);

  // Arms
  drawRect(ctx, cx - 8, cy + 2, 3, 6, blue);
  drawRect(ctx, cx + 6, cy + 2, 3, 6, blue);
  // Claws
  drawPixel(ctx, cx - 8, cy + 7, white);
  drawPixel(ctx, cx + 7, cy + 7, white);

  // Legs
  drawRect(ctx, cx - 6, cy + 12, 4, 6, blue);
  drawRect(ctx, cx + 2, cy + 12, 4, 6, blue);
  drawRect(ctx, cx - 7, cy + 17, 5, 2, darkBlue);
  drawRect(ctx, cx + 1, cy + 17, 5, 2, darkBlue);

  // Attack: wind/storm breath
  if (attacking) {
    for (let b = 0; b < 12; b++) {
      const bx = cx - 10 - b * 2;
      const by = cy - 14 + Math.sin(b + frame) * 3;
      drawCircle(ctx, bx, by, 2, lightBlue);
      drawPixel(ctx, bx, by, white);
    }
    // Swirl particles
    for (let p = 0; p < 6; p++) {
      const angle = (p / 6) * Math.PI * 2 + frame;
      const px = cx - 20 + Math.cos(angle) * 6;
      const py = cy - 14 + Math.sin(angle) * 6;
      drawPixel(ctx, px, py, '#FFFFFF');
    }
  }
}

function generateStormDragon() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawStormDragon(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawStormDragon(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawStormDragon),
  };
}

// ---------------------------------------------------------------------------
// ocean_titan - deep blue whale/fish
// ---------------------------------------------------------------------------

function drawOceanTitan(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const deepBlue = '#0D47A1';
  const blue = '#1565C0';
  const lightBlue = '#42A5F5';
  const belly = '#90CAF9';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 32;
  const sway = [0, 1, 0, -1][frame % 4];

  // Tail fin
  drawTriangle(ctx, cx + 18, cy + sway, cx + 28, cy - 10 + sway, cx + 28, cy + 10 + sway, deepBlue);
  drawTriangle(ctx, cx + 19, cy + sway, cx + 26, cy - 8 + sway, cx + 26, cy + 8 + sway, blue);

  // Body - massive whale shape
  drawEllipse(ctx, cx, cy, 22, 14, deepBlue);
  drawEllipse(ctx, cx, cy, 21, 13, blue);

  // Belly
  drawEllipse(ctx, cx, cy + 4, 16, 8, belly);

  // Belly lines
  for (let l = 0; l < 6; l++) {
    drawLine(ctx, cx - 12 + l * 2, cy + 2, cx - 12 + l * 2, cy + 10, lightBlue);
  }

  // Dorsal fin
  drawTriangle(ctx, cx - 2, cy - 13, cx + 4, cy - 20, cx + 8, cy - 13, deepBlue);
  drawTriangle(ctx, cx, cy - 13, cx + 4, cy - 18, cx + 7, cy - 13, blue);

  // Pectoral fins
  drawTriangle(ctx, cx - 10, cy + 4, cx - 18, cy + 10 + sway, cx - 10, cy + 10, deepBlue);
  drawTriangle(ctx, cx + 10, cy + 4, cx + 18, cy + 10 - sway, cx + 10, cy + 10, deepBlue);

  // Eye
  drawCircle(ctx, cx - 14, cy - 4, 4, white);
  drawCircle(ctx, cx - 14, cy - 4, 3, '#263238');
  drawCircle(ctx, cx - 14, cy - 4, 1, lightBlue);
  drawPixel(ctx, cx - 15, cy - 5, white);

  // Mouth
  drawLine(ctx, cx - 20, cy + 1, cx - 10, cy + 3, deepBlue);

  // Barnacles / markings
  drawPixel(ctx, cx - 5, cy - 8, lightBlue);
  drawPixel(ctx, cx + 5, cy - 6, lightBlue);
  drawPixel(ctx, cx + 10, cy - 3, lightBlue);
  drawCircle(ctx, cx - 8, cy - 10, 1, belly);

  // Attack: massive water column
  if (attacking) {
    for (let w = 0; w < 20; w++) {
      const wx = cx - 22 - Math.floor(w / 4);
      const wy = cy - 10 + w;
      const width = 4 + Math.sin(w * 0.5 + frame) * 2;
      drawRect(ctx, wx - width, wy, width * 2, 1, lightBlue);
      if (w % 3 === 0) drawPixel(ctx, wx, wy, white);
    }
    // Splash at top
    for (let s = 0; s < 5; s++) {
      drawPixel(ctx, cx - 24 + s * 2, cy - 12 - s, belly);
    }
  }
}

function generateOceanTitan() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawOceanTitan(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawOceanTitan(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawOceanTitan),
  };
}

// ---------------------------------------------------------------------------
// time_wyrm - dark blue/steel armored dragon
// ---------------------------------------------------------------------------

function drawTimeWyrm(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const steel = '#607D8B';
  const darkSteel = '#37474F';
  const lightSteel = '#90A4AE';
  const darkBlue = '#1A237E';
  const accent = '#7C4DFF';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 32;
  const breathe = [0, 1, 0, -1][frame % 4];

  // Tail - armored segments
  for (let t = 0; t < 10; t++) {
    const tx = cx + 12 + t * 2;
    const ty = cy + 6 + Math.sin(t * 0.5 + frame * 0.4) * 3;
    const size = Math.max(2, 5 - Math.floor(t / 2));
    drawEllipse(ctx, tx, ty, size, size, darkSteel);
    drawEllipse(ctx, tx, ty, size - 1, size - 1, steel);
    if (t % 3 === 0) drawPixel(ctx, tx, ty - size, accent);
  }

  // Body - armored
  drawEllipse(ctx, cx, cy, 12, 14 + breathe, darkSteel);
  drawEllipse(ctx, cx, cy, 11, 13 + breathe, steel);

  // Armor plates
  for (let p = 0; p < 5; p++) {
    const py = cy - 8 + p * 4;
    drawRect(ctx, cx - 6, py, 12, 3, darkSteel);
    drawRect(ctx, cx - 5, py + 1, 10, 1, lightSteel);
  }

  // Belly
  drawEllipse(ctx, cx, cy + 4, 6, 6, darkBlue);

  // Neck
  drawRect(ctx, cx - 4, cy - 14, 8, 8, darkSteel);
  drawRect(ctx, cx - 3, cy - 13, 6, 6, steel);

  // Head - angular, armored
  drawRect(ctx, cx - 6, cy - 22, 12, 8, darkSteel);
  drawRect(ctx, cx - 5, cy - 21, 10, 6, steel);

  // Head crest
  drawTriangle(ctx, cx - 6, cy - 22, cx - 8, cy - 28, cx - 2, cy - 22, darkSteel);
  drawTriangle(ctx, cx + 2, cy - 22, cx + 8, cy - 28, cx + 6, cy - 22, darkSteel);
  drawPixel(ctx, cx - 6, cy - 26, accent);
  drawPixel(ctx, cx + 6, cy - 26, accent);

  // Eyes - glowing purple
  drawRect(ctx, cx - 4, cy - 20, 3, 2, accent);
  drawPixel(ctx, cx - 4, cy - 20, white);
  drawRect(ctx, cx + 1, cy - 20, 3, 2, accent);
  drawPixel(ctx, cx + 1, cy - 20, white);

  // Clock gear on chest
  drawCircle(ctx, cx, cy + 2, 4, darkBlue);
  drawCircleOutline(ctx, cx, cy + 2, 3, accent);
  // Clock hands
  const angle1 = frame * 0.8;
  const angle2 = frame * 0.3;
  drawLine(ctx, cx, cy + 2, cx + Math.cos(angle1) * 2, cy + 2 + Math.sin(angle1) * 2, white);
  drawLine(ctx, cx, cy + 2, cx + Math.cos(angle2) * 3, cy + 2 + Math.sin(angle2) * 3, lightSteel);

  // Arms
  drawRect(ctx, cx - 10, cy - 2, 3, 8, steel);
  drawRect(ctx, cx + 8, cy - 2, 3, 8, steel);
  drawPixel(ctx, cx - 10, cy + 5, accent);
  drawPixel(ctx, cx + 9, cy + 5, accent);

  // Legs
  drawRect(ctx, cx - 6, cy + 12, 4, 8, steel);
  drawRect(ctx, cx + 3, cy + 12, 4, 8, steel);
  drawRect(ctx, cx - 7, cy + 18, 5, 3, darkSteel);
  drawRect(ctx, cx + 2, cy + 18, 5, 3, darkSteel);

  // Attack: time distortion
  if (attacking) {
    for (let r = 0; r < 4; r++) {
      const radius = 8 + r * 5 + frame * 2;
      drawCircleOutline(ctx, cx - 12, cy - 18, radius, accent);
    }
    // Floating numbers
    drawPixel(ctx, cx - 20, cy - 24, white);
    drawPixel(ctx, cx - 8, cy - 28, accent);
  }
}

function drawCircleOutline(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let a = 0; a < 360; a += 15) {
    const rad = (a * Math.PI) / 180;
    ctx.fillRect(Math.floor(cx + Math.cos(rad) * r), Math.floor(cy + Math.sin(rad) * r), 1, 1);
  }
}

function generateTimeWyrm() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawTimeWyrm(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawTimeWyrm(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawTimeWyrm),
  };
}

// ---------------------------------------------------------------------------
// dark_dragon - black dragon with blue lightning accents
// ---------------------------------------------------------------------------

function drawDarkDragon(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const black = '#212121';
  const darkGray = '#424242';
  const gray = '#616161';
  const lightning = '#448AFF';
  const lightningGlow = '#82B1FF';
  const white = '#FFFFFF';
  const red = '#FF1744';

  const cx = 32;
  const cy = 32;
  const wingFlap = [0, -4, -8, -4][frame % 4];

  // Wings - large, dark
  // Left
  for (let w = 0; w < 22; w++) {
    const wy = cy - 6 + wingFlap + w * 0.3;
    const wh = Math.max(1, 10 - Math.floor(w / 3));
    drawRect(ctx, cx - 8 - w, wy - wh / 2, 2, wh, black);
    if (w % 5 === 0) drawPixel(ctx, cx - 8 - w, wy, lightning);
  }
  // Right
  for (let w = 0; w < 22; w++) {
    const wy = cy - 6 + wingFlap + w * 0.3;
    const wh = Math.max(1, 10 - Math.floor(w / 3));
    drawRect(ctx, cx + 7 + w, wy - wh / 2, 2, wh, black);
    if (w % 5 === 0) drawPixel(ctx, cx + 7 + w, wy, lightning);
  }

  // Tail
  for (let t = 0; t < 14; t++) {
    const tx = cx + 10 + t;
    const ty = cy + 10 + Math.sin(t * 0.3 + frame * 0.4) * 4;
    const size = Math.max(1, 5 - Math.floor(t / 3));
    drawEllipse(ctx, tx, ty, size, size, black);
    if (t % 4 === 0) drawPixel(ctx, tx, ty - 1, lightning);
  }
  // Tail spike
  drawTriangle(ctx, cx + 23, cy + 8, cx + 28, cy + 6, cx + 24, cy + 12, darkGray);

  // Body
  drawEllipse(ctx, cx, cy + 2, 11, 14, black);
  drawEllipse(ctx, cx, cy + 2, 10, 13, darkGray);

  // Lightning veins on body
  drawLine(ctx, cx - 6, cy - 4, cx - 2, cy + 4, lightning);
  drawLine(ctx, cx + 3, cy - 2, cx + 6, cy + 6, lightning);
  drawPixel(ctx, cx, cy, lightningGlow);

  // Belly
  drawEllipse(ctx, cx, cy + 6, 6, 6, gray);

  // Neck
  drawEllipse(ctx, cx, cy - 12, 6, 8, black);
  drawEllipse(ctx, cx, cy - 12, 5, 7, darkGray);

  // Head
  drawEllipse(ctx, cx, cy - 20, 8, 6, black);
  drawEllipse(ctx, cx, cy - 20, 7, 5, darkGray);

  // Horns - curved
  drawRect(ctx, cx - 7, cy - 24, 2, 6, gray);
  drawRect(ctx, cx - 8, cy - 27, 2, 4, gray);
  drawPixel(ctx, cx - 9, cy - 27, lightning);
  drawRect(ctx, cx + 5, cy - 24, 2, 6, gray);
  drawRect(ctx, cx + 6, cy - 27, 2, 4, gray);
  drawPixel(ctx, cx + 7, cy - 27, lightning);

  // Eyes - menacing red
  drawRect(ctx, cx - 5, cy - 21, 4, 2, red);
  drawPixel(ctx, cx - 5, cy - 21, white);
  drawRect(ctx, cx + 1, cy - 21, 4, 2, red);
  drawPixel(ctx, cx + 1, cy - 21, white);

  // Mouth
  drawRect(ctx, cx - 4, cy - 16, 8, 2, black);
  drawRect(ctx, cx - 3, cy - 15, 6, 1, '#B71C1C');

  // Arms
  drawRect(ctx, cx - 10, cy, 3, 10, darkGray);
  drawRect(ctx, cx + 8, cy, 3, 10, darkGray);
  // Claws
  for (let cl = 0; cl < 3; cl++) {
    drawPixel(ctx, cx - 10 + cl, cy + 9, lightning);
    drawPixel(ctx, cx + 8 + cl, cy + 9, lightning);
  }

  // Legs
  drawRect(ctx, cx - 7, cy + 14, 5, 7, darkGray);
  drawRect(ctx, cx + 3, cy + 14, 5, 7, darkGray);
  drawRect(ctx, cx - 8, cy + 19, 6, 3, black);
  drawRect(ctx, cx + 2, cy + 19, 6, 3, black);

  // Attack: blue lightning blast
  if (attacking) {
    for (let b = 0; b < 15; b++) {
      const bx = cx - 8 - b * 2;
      const by = cy - 16 + Math.sin(b + frame * 2) * 3;
      drawRect(ctx, bx, by, 3, 2, lightning);
      drawPixel(ctx, bx + 1, by, white);
    }
    drawCircle(ctx, cx - 30, cy - 16, 3, lightningGlow);
    drawCircle(ctx, cx - 30, cy - 16, 1, white);
  }
}

function generateDarkDragon() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawDarkDragon(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawDarkDragon(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawDarkDragon),
  };
}

// ---------------------------------------------------------------------------
// life_deer - pink/blue majestic deer with antlers
// ---------------------------------------------------------------------------

function drawLifeDeer(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const pink = '#F48FB1';
  const darkPink = '#C2185B';
  const lightPink = '#FCE4EC';
  const blue = '#81D4FA';
  const darkBlue = '#0288D1';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 34;
  const legOff = [0, 2, 0, -2][frame % 4];

  // Legs - graceful
  drawRect(ctx, cx - 8, cy + 6 + legOff, 2, 12, darkPink);
  drawRect(ctx, cx - 3, cy + 6 - legOff, 2, 12, darkPink);
  drawRect(ctx, cx + 3, cy + 6 + legOff, 2, 12, darkPink);
  drawRect(ctx, cx + 7, cy + 6 - legOff, 2, 12, darkPink);
  // Hooves
  drawRect(ctx, cx - 8, cy + 17, 2, 2, '#4E342E');
  drawRect(ctx, cx - 3, cy + 17, 2, 2, '#4E342E');
  drawRect(ctx, cx + 3, cy + 17, 2, 2, '#4E342E');
  drawRect(ctx, cx + 7, cy + 17, 2, 2, '#4E342E');

  // Tail
  drawEllipse(ctx, cx + 10, cy - 2, 3, 3, lightPink);

  // Body
  drawEllipse(ctx, cx, cy, 12, 8, darkPink);
  drawEllipse(ctx, cx, cy, 11, 7, pink);
  drawEllipse(ctx, cx, cy - 1, 7, 4, lightPink);

  // Diamond patterns on flank
  drawPixel(ctx, cx + 5, cy - 2, blue);
  drawPixel(ctx, cx + 4, cy - 3, blue);
  drawPixel(ctx, cx + 6, cy - 3, blue);
  drawPixel(ctx, cx + 5, cy - 4, blue);

  // Neck
  drawEllipse(ctx, cx - 5, cy - 10, 5, 8, darkPink);
  drawEllipse(ctx, cx - 5, cy - 10, 4, 7, pink);

  // Head
  drawEllipse(ctx, cx - 5, cy - 18, 5, 5, darkPink);
  drawEllipse(ctx, cx - 5, cy - 18, 4, 4, pink);

  // Ears
  drawTriangle(ctx, cx - 8, cy - 22, cx - 10, cy - 27, cx - 6, cy - 22, pink);
  drawTriangle(ctx, cx - 2, cy - 22, cx, cy - 27, cx + 2, cy - 22, pink);
  drawPixel(ctx, cx - 8, cy - 25, lightPink);
  drawPixel(ctx, cx, cy - 25, lightPink);

  // Antlers - grand, multi-branched
  // Left antler
  drawRect(ctx, cx - 8, cy - 27, 2, 8, blue);
  drawRect(ctx, cx - 10, cy - 30, 2, 5, blue);
  drawRect(ctx, cx - 12, cy - 32, 2, 3, blue);
  drawRect(ctx, cx - 6, cy - 29, 2, 3, blue);
  drawPixel(ctx, cx - 12, cy - 32, white);
  drawPixel(ctx, cx - 6, cy - 29, white);
  // Right antler
  drawRect(ctx, cx, cy - 27, 2, 8, blue);
  drawRect(ctx, cx + 2, cy - 30, 2, 5, blue);
  drawRect(ctx, cx + 4, cy - 32, 2, 3, blue);
  drawRect(ctx, cx - 2, cy - 29, 2, 3, blue);
  drawPixel(ctx, cx + 4, cy - 32, white);
  drawPixel(ctx, cx - 2, cy - 29, white);

  // Eyes
  drawRect(ctx, cx - 7, cy - 19, 2, 2, white);
  drawPixel(ctx, cx - 7, cy - 18, darkBlue);
  drawRect(ctx, cx - 3, cy - 19, 2, 2, white);
  drawPixel(ctx, cx - 3, cy - 18, darkBlue);

  // Nose
  drawPixel(ctx, cx - 6, cy - 15, black);
  drawPixel(ctx, cx - 4, cy - 15, black);

  // Gem on forehead
  drawCircle(ctx, cx - 5, cy - 21, 1, blue);
  drawPixel(ctx, cx - 5, cy - 22, white);

  // Attack: healing aura / nature energy
  if (attacking) {
    // Glowing antlers
    for (let g = 0; g < 8; g++) {
      const angle = (g / 8) * Math.PI * 2 + frame * 0.5;
      const gx = cx - 4 + Math.cos(angle) * (12 + frame * 2);
      const gy = cy - 28 + Math.sin(angle) * (8 + frame);
      drawPixel(ctx, gx, gy, white);
      drawPixel(ctx, gx + 1, gy, blue);
    }
    // Leaf particles
    for (let p = 0; p < 5; p++) {
      const px = cx - 15 + p * 6;
      const py = cy + 10 - frame * 2 - p * 3;
      drawPixel(ctx, px, py, '#66BB6A');
      drawPixel(ctx, px + 1, py - 1, '#81C784');
    }
  }
}

function generateLifeDeer() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawLifeDeer(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawLifeDeer(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawLifeDeer),
  };
}

// ---------------------------------------------------------------------------
// sun_lion - golden lion with sun mane
// ---------------------------------------------------------------------------

function drawSunLion(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const gold = '#FFB300';
  const darkGold = '#FF8F00';
  const lightGold = '#FFE082';
  const orange = '#FF6D00';
  const brown = '#795548';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 32;
  const legOff = [0, 2, 0, -2][frame % 4];

  // Tail
  drawLine(ctx, cx + 10, cy + 2, cx + 18, cy - 4, brown);
  drawLine(ctx, cx + 10, cy + 3, cx + 18, cy - 3, brown);
  drawCircle(ctx, cx + 18, cy - 5, 2, darkGold);

  // Legs
  drawRect(ctx, cx - 9, cy + 6 + legOff, 3, 10, brown);
  drawRect(ctx, cx - 3, cy + 6 - legOff, 3, 10, brown);
  drawRect(ctx, cx + 3, cy + 6 + legOff, 3, 10, brown);
  drawRect(ctx, cx + 8, cy + 6 - legOff, 3, 10, brown);
  // Paws
  drawRect(ctx, cx - 10, cy + 15, 4, 2, darkGold);
  drawRect(ctx, cx - 4, cy + 15, 4, 2, darkGold);
  drawRect(ctx, cx + 2, cy + 15, 4, 2, darkGold);
  drawRect(ctx, cx + 7, cy + 15, 4, 2, darkGold);

  // Body
  drawEllipse(ctx, cx, cy + 2, 12, 8, brown);
  drawEllipse(ctx, cx, cy + 2, 11, 7, gold);

  // Chest
  drawEllipse(ctx, cx - 4, cy + 2, 5, 5, lightGold);

  // Mane - sun-like rays
  const maneX = cx - 4;
  const maneY = cy - 10;
  for (let r = 0; r < 12; r++) {
    const angle = (r / 12) * Math.PI * 2 + frame * 0.15;
    const rx = maneX + Math.cos(angle) * 10;
    const ry = maneY + Math.sin(angle) * 10;
    drawLine(ctx, maneX, maneY, rx, ry, orange);
    drawLine(ctx, maneX + 1, maneY, rx + 1, ry, darkGold);
  }
  // Mane fill
  drawCircle(ctx, maneX, maneY, 8, orange);
  drawCircle(ctx, maneX, maneY, 7, darkGold);

  // Head
  drawEllipse(ctx, maneX, maneY, 6, 6, brown);
  drawEllipse(ctx, maneX, maneY, 5, 5, gold);

  // Eyes
  drawRect(ctx, maneX - 3, maneY - 2, 2, 2, white);
  drawPixel(ctx, maneX - 2, maneY - 1, '#FF6F00');
  drawPixel(ctx, maneX - 3, maneY - 2, white);
  drawRect(ctx, maneX + 1, maneY - 2, 2, 2, white);
  drawPixel(ctx, maneX + 2, maneY - 1, '#FF6F00');
  drawPixel(ctx, maneX + 1, maneY - 2, white);

  // Nose
  drawRect(ctx, maneX - 1, maneY + 1, 2, 1, black);

  // Mouth
  drawLine(ctx, maneX - 2, maneY + 3, maneX + 2, maneY + 3, brown);

  // Crown / sun symbol on forehead
  drawPixel(ctx, maneX, maneY - 4, white);
  drawPixel(ctx, maneX - 1, maneY - 3, lightGold);
  drawPixel(ctx, maneX + 1, maneY - 3, lightGold);

  // Attack: solar beam
  if (attacking) {
    for (let b = 0; b < 20; b++) {
      const bx = maneX - 8 - b * 2;
      const by = maneY + 2;
      const ySpread = Math.floor(b / 5);
      drawRect(ctx, bx, by - ySpread, 3, 1 + ySpread * 2, lightGold);
      if (b % 2 === 0) drawPixel(ctx, bx + 1, by, white);
    }
    // Sun flare around mouth
    drawCircle(ctx, maneX - 8, maneY + 2, 3, orange);
    drawCircle(ctx, maneX - 8, maneY + 2, 1, white);
  }
}

function generateSunLion() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawSunLion(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawSunLion(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawSunLion),
  };
}

// ---------------------------------------------------------------------------
// sword_wolf - blue/steel wolf with blade features
// ---------------------------------------------------------------------------

function drawSwordWolf(ctx, opts = {}) {
  const { frame = 0, attacking = false } = opts;
  const steel = '#78909C';
  const darkSteel = '#455A64';
  const lightSteel = '#B0BEC5';
  const blue = '#1E88E5';
  const darkBlue = '#0D47A1';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 32;
  const cy = 32;
  const legOff = [0, 3, 0, -3][frame % 4];

  // Tail - blade-like
  drawTriangle(ctx, cx + 10, cy - 2, cx + 22, cy - 10, cx + 12, cy + 2, lightSteel);
  drawTriangle(ctx, cx + 11, cy - 1, cx + 20, cy - 8, cx + 12, cy + 1, steel);
  drawLine(ctx, cx + 11, cy, cx + 20, cy - 8, white);

  // Legs
  drawRect(ctx, cx - 9, cy + 6 + legOff, 3, 10, darkSteel);
  drawRect(ctx, cx - 3, cy + 6 - legOff, 3, 10, darkSteel);
  drawRect(ctx, cx + 3, cy + 6 + legOff, 3, 10, darkSteel);
  drawRect(ctx, cx + 8, cy + 6 - legOff, 3, 10, darkSteel);
  // Blade paws
  drawTriangle(ctx, cx - 10, cy + 14, cx - 8, cy + 18, cx - 6, cy + 14, lightSteel);
  drawTriangle(ctx, cx - 4, cy + 14, cx - 2, cy + 18, cx, cy + 14, lightSteel);
  drawTriangle(ctx, cx + 2, cy + 14, cx + 4, cy + 18, cx + 6, cy + 14, lightSteel);
  drawTriangle(ctx, cx + 7, cy + 14, cx + 9, cy + 18, cx + 11, cy + 14, lightSteel);

  // Body
  drawEllipse(ctx, cx, cy + 2, 12, 8, darkBlue);
  drawEllipse(ctx, cx, cy + 2, 11, 7, blue);

  // Armor plates
  drawRect(ctx, cx - 8, cy - 2, 16, 3, darkSteel);
  drawRect(ctx, cx - 7, cy - 1, 14, 1, lightSteel);

  // Belly
  drawEllipse(ctx, cx, cy + 4, 6, 4, lightSteel);

  // Neck
  drawEllipse(ctx, cx - 6, cy - 6, 6, 6, darkBlue);
  drawEllipse(ctx, cx - 6, cy - 6, 5, 5, blue);

  // Head - angular
  drawRect(ctx, cx - 14, cy - 14, 12, 10, darkBlue);
  drawRect(ctx, cx - 13, cy - 13, 10, 8, blue);

  // Blade crest on head
  drawTriangle(ctx, cx - 10, cy - 14, cx - 8, cy - 22, cx - 6, cy - 14, lightSteel);
  drawTriangle(ctx, cx - 9, cy - 14, cx - 8, cy - 20, cx - 7, cy - 14, steel);
  drawPixel(ctx, cx - 8, cy - 20, white);

  // Ears - blade-like
  drawTriangle(ctx, cx - 14, cy - 13, cx - 16, cy - 20, cx - 12, cy - 13, steel);
  drawTriangle(ctx, cx - 4, cy - 13, cx - 2, cy - 20, cx - 6, cy - 13, steel);
  drawLine(ctx, cx - 15, cy - 18, cx - 13, cy - 14, lightSteel);
  drawLine(ctx, cx - 3, cy - 18, cx - 5, cy - 14, lightSteel);

  // Eyes
  drawRect(ctx, cx - 12, cy - 12, 3, 2, white);
  drawPixel(ctx, cx - 11, cy - 11, blue);
  drawPixel(ctx, cx - 12, cy - 12, white);
  drawRect(ctx, cx - 7, cy - 12, 3, 2, white);
  drawPixel(ctx, cx - 6, cy - 11, blue);
  drawPixel(ctx, cx - 7, cy - 12, white);

  // Snout
  drawRect(ctx, cx - 15, cy - 10, 4, 4, steel);
  drawRect(ctx, cx - 14, cy - 9, 2, 2, lightSteel);
  drawPixel(ctx, cx - 15, cy - 9, black); // nose

  // Jaw blade
  drawTriangle(ctx, cx - 14, cy - 6, cx - 18, cy - 4, cx - 10, cy - 6, lightSteel);

  // Attack: blade slash
  if (attacking) {
    // Slash arc
    for (let s = 0; s < 10; s++) {
      const angle = -Math.PI * 0.4 + (s / 10) * Math.PI * 0.8;
      const r = 20 + frame * 3;
      const sx = cx - 14 + Math.cos(angle) * r;
      const sy = cy - 10 + Math.sin(angle) * r;
      drawRect(ctx, sx, sy, 3, 1, white);
      drawPixel(ctx, sx + 1, sy - 1, lightSteel);
    }
    // Impact sparks
    if (frame >= 2) {
      for (let sp = 0; sp < 4; sp++) {
        drawPixel(ctx, 4 + sp * 3, cy - 14 + sp * 2, white);
        drawPixel(ctx, 6 + sp * 2, cy - 10 - sp, lightSteel);
      }
    }
  }
}

function generateSwordWolf() {
  const idleFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawSwordWolf(c.getContext('2d'), { frame: i });
    idleFrames.push(c);
  }
  const attackFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawSwordWolf(c.getContext('2d'), { frame: i, attacking: true });
    attackFrames.push(c);
  }
  return {
    idle: createSpriteSheet(idleFrames, SIZE, SIZE),
    attack: createSpriteSheet(attackFrames, SIZE, SIZE),
    hurt: makeHurtFrames(drawSwordWolf),
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all boss sprite sheets.
 * Returns an object keyed by boss name, each containing animation sheets.
 */
export function generateBossSprites() {
  return {
    thunder_phoenix: generateThunderPhoenix(),
    storm_dragon: generateStormDragon(),
    ocean_titan: generateOceanTitan(),
    time_wyrm: generateTimeWyrm(),
    dark_dragon: generateDarkDragon(),
    life_deer: generateLifeDeer(),
    sun_lion: generateSunLion(),
    sword_wolf: generateSwordWolf(),
  };
}
