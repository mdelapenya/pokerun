/**
 * EnemySprites.js - Generates enemy sprite sheets.
 *
 * Each enemy has: walk/fly (4 frames), hurt (1 frame), die (2 frames).
 * Sprite sheets are horizontal strips of 32x32 frames.
 */

import {
  createCanvas, createSpriteSheet, drawPixel, drawRect,
  drawCircle, drawEllipse, drawLine, drawTriangle,
  darken, lighten, clearCanvas, hexToRGBA
} from './SpriteGenerator.js';

const SIZE = 32;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeHurt(drawFn, opts = {}) {
  const c = createCanvas(SIZE, SIZE);
  const ctx = c.getContext('2d');
  drawFn(ctx, { ...opts, frame: 0 });
  // Flash white pixels scattered
  for (let i = 0; i < 8; i++) {
    drawPixel(ctx, 10 + (i * 3) % 14, 8 + (i * 5) % 16, '#FFFFFF');
  }
  return createSpriteSheet([c], SIZE, SIZE);
}

function makeDie(drawFn, opts = {}) {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    if (i === 0) {
      drawFn(ctx, { ...opts, frame: 0 });
      // Partial fade - scattered pixels
      for (let y = 0; y < SIZE; y += 2) {
        for (let x = 0; x < SIZE; x += 2) {
          ctx.clearRect(x, y, 1, 1);
        }
      }
    } else {
      // Just a few remaining particles
      for (let p = 0; p < 6; p++) {
        const px = 10 + (p * 7) % 14;
        const py = 8 + (p * 5) % 16;
        drawPixel(ctx, px, py, '#AAAAAA');
        drawPixel(ctx, px + 1, py, '#888888');
      }
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// forest_bug - green caterpillar/beetle
// ---------------------------------------------------------------------------

function drawForestBug(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const green = '#4CAF50';
  const darkGreen = '#2E7D32';
  const lightGreen = '#81C784';
  const outline = '#1B5E20';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 20;
  const segOff = [0, 1, 0, -1][frame % 4];

  // Body segments (caterpillar)
  for (let s = 0; s < 5; s++) {
    const sx = cx - 8 + s * 4;
    const sy = cy + (s % 2 === 0 ? segOff : -segOff);
    drawEllipse(ctx, sx, sy, 3, 3, outline);
    drawEllipse(ctx, sx, sy, 2, 2, s === 0 ? lightGreen : green);
    // Legs
    drawRect(ctx, sx - 1, sy + 3, 1, 2, darkGreen);
    drawRect(ctx, sx + 1, sy + 3, 1, 2, darkGreen);
  }

  // Head (first segment)
  const hx = cx - 8;
  const hy = cy + segOff;
  drawEllipse(ctx, hx, hy, 3, 3, lightGreen);
  drawPixel(ctx, hx - 1, hy - 1, black);
  drawPixel(ctx, hx + 1, hy - 1, black);
  // Antennae
  drawPixel(ctx, hx - 2, hy - 4, darkGreen);
  drawPixel(ctx, hx - 1, hy - 3, darkGreen);
  drawPixel(ctx, hx + 2, hy - 4, darkGreen);
  drawPixel(ctx, hx + 1, hy - 3, darkGreen);
}

function generateForestBug() {
  const walkFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawForestBug(c.getContext('2d'), { frame: i });
    walkFrames.push(c);
  }
  return {
    walk: createSpriteSheet(walkFrames, SIZE, SIZE),
    hurt: makeHurt(drawForestBug),
    die: makeDie(drawForestBug),
  };
}

// ---------------------------------------------------------------------------
// forest_bird - brown/red bird
// ---------------------------------------------------------------------------

function drawForestBird(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const brown = '#795548';
  const darkBrown = '#4E342E';
  const red = '#D32F2F';
  const cream = '#FFF9C4';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 16;
  const wingAngle = [0, -3, -5, -3][frame % 4];

  // Body
  drawEllipse(ctx, cx, cy, 6, 5, darkBrown);
  drawEllipse(ctx, cx, cy, 5, 4, brown);

  // Breast
  drawEllipse(ctx, cx, cy + 1, 3, 3, red);

  // Wings
  drawTriangle(ctx, cx - 5, cy - 1, cx - 12, cy + wingAngle, cx - 5, cy + 3, darkBrown);
  drawTriangle(ctx, cx + 5, cy - 1, cx + 12, cy + wingAngle, cx + 5, cy + 3, darkBrown);
  drawTriangle(ctx, cx - 5, cy, cx - 10, cy + wingAngle + 1, cx - 5, cy + 2, brown);
  drawTriangle(ctx, cx + 5, cy, cx + 10, cy + wingAngle + 1, cx + 5, cy + 2, brown);

  // Head
  drawCircle(ctx, cx, cy - 5, 3, darkBrown);
  drawCircle(ctx, cx, cy - 5, 2, brown);

  // Eyes
  drawPixel(ctx, cx - 1, cy - 6, black);
  drawPixel(ctx, cx + 1, cy - 6, black);
  drawPixel(ctx, cx - 1, cy - 7, '#FFFFFF');

  // Beak
  drawTriangle(ctx, cx - 1, cy - 4, cx, cy - 2, cx + 1, cy - 4, '#FF8F00');

  // Tail
  drawTriangle(ctx, cx - 2, cy + 4, cx, cy + 8, cx + 2, cy + 4, darkBrown);
}

function generateForestBird() {
  const flyFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawForestBird(c.getContext('2d'), { frame: i });
    flyFrames.push(c);
  }
  return {
    walk: createSpriteSheet(flyFrames, SIZE, SIZE),
    hurt: makeHurt(drawForestBird),
    die: makeDie(drawForestBird),
  };
}

// ---------------------------------------------------------------------------
// cave_bat - purple bat
// ---------------------------------------------------------------------------

function drawCaveBat(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const purple = '#7B1FA2';
  const darkPurple = '#4A148C';
  const lightPurple = '#CE93D8';
  const black = '#1A1A1A';
  const red = '#FF1744';

  const cx = 16;
  const cy = 16;
  const wingUp = [0, -4, -6, -4][frame % 4];

  // Wings
  for (let w = 0; w < 8; w++) {
    const wingH = Math.max(1, 6 - Math.floor(w / 2));
    drawRect(ctx, cx - 6 - w, cy + wingUp + w * 0.3, 1, wingH, purple);
    drawRect(ctx, cx + 6 + w, cy + wingUp + w * 0.3, 1, wingH, purple);
  }
  // Wing membrane detail
  drawLine(ctx, cx - 5, cy + 1, cx - 12, cy + wingUp + 3, darkPurple);
  drawLine(ctx, cx + 5, cy + 1, cx + 12, cy + wingUp + 3, darkPurple);

  // Body
  drawEllipse(ctx, cx, cy, 5, 5, darkPurple);
  drawEllipse(ctx, cx, cy, 4, 4, purple);

  // Ears
  drawTriangle(ctx, cx - 3, cy - 4, cx - 4, cy - 8, cx - 1, cy - 4, purple);
  drawTriangle(ctx, cx + 1, cy - 4, cx + 4, cy - 8, cx + 3, cy - 4, purple);
  drawPixel(ctx, cx - 3, cy - 6, lightPurple);
  drawPixel(ctx, cx + 3, cy - 6, lightPurple);

  // Eyes
  drawRect(ctx, cx - 3, cy - 2, 2, 2, red);
  drawRect(ctx, cx + 1, cy - 2, 2, 2, red);
  drawPixel(ctx, cx - 3, cy - 2, '#FFFFFF');
  drawPixel(ctx, cx + 1, cy - 2, '#FFFFFF');

  // Fangs
  drawPixel(ctx, cx - 1, cy + 2, '#FFFFFF');
  drawPixel(ctx, cx + 1, cy + 2, '#FFFFFF');

  // Feet
  drawPixel(ctx, cx - 2, cy + 5, darkPurple);
  drawPixel(ctx, cx + 2, cy + 5, darkPurple);
}

function generateCaveBat() {
  const flyFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawCaveBat(c.getContext('2d'), { frame: i });
    flyFrames.push(c);
  }
  return {
    walk: createSpriteSheet(flyFrames, SIZE, SIZE),
    hurt: makeHurt(drawCaveBat),
    die: makeDie(drawCaveBat),
  };
}

// ---------------------------------------------------------------------------
// cave_rock - gray golem
// ---------------------------------------------------------------------------

function drawCaveRock(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const gray = '#757575';
  const darkGray = '#424242';
  const lightGray = '#BDBDBD';
  const outline = '#212121';

  const cx = 16;
  const cy = 18;

  // Body - blocky rock shape
  drawRect(ctx, cx - 8, cy - 6, 16, 14, outline);
  drawRect(ctx, cx - 7, cy - 5, 14, 12, gray);
  drawRect(ctx, cx - 6, cy - 4, 6, 4, lightGray);
  drawRect(ctx, cx + 1, cy + 2, 4, 3, darkGray);
  drawRect(ctx, cx - 5, cy + 3, 3, 2, darkGray);

  // Head top is jagged
  drawRect(ctx, cx - 6, cy - 8, 4, 3, gray);
  drawRect(ctx, cx + 2, cy - 8, 4, 3, gray);
  drawRect(ctx, cx - 2, cy - 10, 4, 4, gray);
  drawPixel(ctx, cx - 1, cy - 10, darkGray);

  // Glowing eyes - pulsing
  const eyeColors = ['#FF6D00', '#FFAB00', '#FFD600', '#FFAB00'];
  const eyeColor = eyeColors[frame % 4];
  drawRect(ctx, cx - 5, cy - 3, 3, 2, '#1A1A1A');
  drawRect(ctx, cx + 2, cy - 3, 3, 2, '#1A1A1A');
  drawRect(ctx, cx - 4, cy - 2, 1, 1, eyeColor);
  drawRect(ctx, cx + 3, cy - 2, 1, 1, eyeColor);

  // Arms - rocky protrusions
  drawRect(ctx, cx - 10, cy - 2, 3, 6, darkGray);
  drawRect(ctx, cx + 8, cy - 2, 3, 6, darkGray);

  // Feet
  drawRect(ctx, cx - 7, cy + 7, 5, 3, darkGray);
  drawRect(ctx, cx + 2, cy + 7, 5, 3, darkGray);

  // Cracks
  drawLine(ctx, cx - 3, cy - 4, cx + 1, cy + 1, outline);
  drawPixel(ctx, cx + 2, cy - 1, outline);
}

function generateCaveRock() {
  const walkFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawCaveRock(c.getContext('2d'), { frame: i });
    walkFrames.push(c);
  }
  return {
    walk: createSpriteSheet(walkFrames, SIZE, SIZE),
    hurt: makeHurt(drawCaveRock),
    die: makeDie(drawCaveRock),
  };
}

// ---------------------------------------------------------------------------
// water_fish - blue fish
// ---------------------------------------------------------------------------

function drawWaterFish(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const blue = '#2196F3';
  const darkBlue = '#1565C0';
  const lightBlue = '#64B5F6';
  const white = '#FFFFFF';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 16;
  const swimOff = [0, 1, 0, -1][frame % 4];

  // Tail fin
  drawTriangle(ctx, cx + 6, cy, cx + 12, cy - 4 + swimOff, cx + 12, cy + 4 + swimOff, darkBlue);
  drawTriangle(ctx, cx + 7, cy, cx + 11, cy - 3 + swimOff, cx + 11, cy + 3 + swimOff, blue);

  // Body
  drawEllipse(ctx, cx, cy, 8, 5, darkBlue);
  drawEllipse(ctx, cx, cy, 7, 4, blue);

  // Top fin
  drawTriangle(ctx, cx - 2, cy - 4, cx, cy - 8 + swimOff, cx + 2, cy - 4, darkBlue);
  drawTriangle(ctx, cx - 1, cy - 4, cx, cy - 7 + swimOff, cx + 1, cy - 4, blue);

  // Belly
  drawEllipse(ctx, cx, cy + 1, 5, 2, lightBlue);

  // Eye
  drawCircle(ctx, cx - 4, cy - 1, 2, white);
  drawPixel(ctx, cx - 4, cy - 1, black);
  drawPixel(ctx, cx - 5, cy - 2, white);

  // Mouth
  drawPixel(ctx, cx - 7, cy, darkBlue);
  drawPixel(ctx, cx - 7, cy + 1, darkBlue);

  // Scales pattern
  for (let s = 0; s < 3; s++) {
    drawPixel(ctx, cx + s * 3, cy - 1, lightBlue);
    drawPixel(ctx, cx + 1 + s * 3, cy + 1, lightBlue);
  }

  // Bottom fin
  drawTriangle(ctx, cx + 1, cy + 4, cx + 3, cy + 6 - swimOff, cx + 4, cy + 4, darkBlue);
}

function generateWaterFish() {
  const swimFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawWaterFish(c.getContext('2d'), { frame: i });
    swimFrames.push(c);
  }
  return {
    walk: createSpriteSheet(swimFrames, SIZE, SIZE),
    hurt: makeHurt(drawWaterFish),
    die: makeDie(drawWaterFish),
  };
}

// ---------------------------------------------------------------------------
// water_jelly - translucent jellyfish
// ---------------------------------------------------------------------------

function drawWaterJelly(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const jellyBlue = '#42A5F5';
  const jellyLight = '#BBDEFB';
  const jellyDark = '#1E88E5';
  const outline = '#0D47A1';

  const cx = 16;
  const cy = 12;
  const pulse = [0, 1, 2, 1][frame % 4];

  // Bell / dome
  drawEllipse(ctx, cx, cy, 7 + pulse, 6 - pulse, outline);
  drawEllipse(ctx, cx, cy, 6 + pulse, 5 - pulse, jellyBlue);
  drawEllipse(ctx, cx, cy - 1, 3, 2, jellyLight);

  // Bottom rim
  drawRect(ctx, cx - 6 - pulse, cy + 5 - pulse, 12 + pulse * 2, 2, jellyDark);

  // Eyes
  drawPixel(ctx, cx - 2, cy, '#FFFFFF');
  drawPixel(ctx, cx + 2, cy, '#FFFFFF');
  drawPixel(ctx, cx - 2, cy + 1, '#1A1A1A');
  drawPixel(ctx, cx + 2, cy + 1, '#1A1A1A');

  // Tentacles
  const tentLen = 8 + pulse;
  for (let t = 0; t < 5; t++) {
    const tx = cx - 4 + t * 2;
    for (let ty = 0; ty < tentLen; ty++) {
      const xOff = Math.sin((ty + frame) * 0.8) * 1.5;
      const alpha = 1 - ty / (tentLen + 2);
      if (alpha > 0.2) {
        drawPixel(ctx, tx + xOff, cy + 6 + ty, alpha > 0.6 ? jellyBlue : jellyLight);
      }
    }
  }

  // Glow dots
  drawPixel(ctx, cx - 3, cy + 2, jellyLight);
  drawPixel(ctx, cx + 3, cy + 2, jellyLight);
}

function generateWaterJelly() {
  const swimFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawWaterJelly(c.getContext('2d'), { frame: i });
    swimFrames.push(c);
  }
  return {
    walk: createSpriteSheet(swimFrames, SIZE, SIZE),
    hurt: makeHurt(drawWaterJelly),
    die: makeDie(drawWaterJelly),
  };
}

// ---------------------------------------------------------------------------
// mountain_goat - brown goat
// ---------------------------------------------------------------------------

function drawMountainGoat(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const brown = '#795548';
  const darkBrown = '#4E342E';
  const lightBrown = '#A1887F';
  const cream = '#EFEBE9';
  const hornColor = '#D7CCC8';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 16;
  const legOff = [0, 2, 0, -2][frame % 4];

  // Legs
  drawRect(ctx, cx - 6, cy + 4 + legOff, 2, 6, darkBrown);
  drawRect(ctx, cx - 2, cy + 4 - legOff, 2, 6, darkBrown);
  drawRect(ctx, cx + 2, cy + 4 + legOff, 2, 6, darkBrown);
  drawRect(ctx, cx + 5, cy + 4 - legOff, 2, 6, darkBrown);
  // Hooves
  drawRect(ctx, cx - 6, cy + 9, 2, 1, black);
  drawRect(ctx, cx - 2, cy + 9, 2, 1, black);
  drawRect(ctx, cx + 2, cy + 9, 2, 1, black);
  drawRect(ctx, cx + 5, cy + 9, 2, 1, black);

  // Body
  drawEllipse(ctx, cx, cy + 1, 8, 5, darkBrown);
  drawEllipse(ctx, cx, cy + 1, 7, 4, brown);
  drawEllipse(ctx, cx + 1, cy, 4, 2, lightBrown);

  // Head
  drawEllipse(ctx, cx - 6, cy - 3, 4, 4, darkBrown);
  drawEllipse(ctx, cx - 6, cy - 3, 3, 3, brown);

  // Horns
  drawRect(ctx, cx - 8, cy - 7, 2, 4, hornColor);
  drawRect(ctx, cx - 9, cy - 8, 2, 2, hornColor);
  drawRect(ctx, cx - 4, cy - 7, 2, 4, hornColor);
  drawRect(ctx, cx - 3, cy - 8, 2, 2, hornColor);

  // Eyes
  drawRect(ctx, cx - 7, cy - 4, 2, 2, '#FFFFFF');
  drawPixel(ctx, cx - 7, cy - 3, black);

  // Nose/mouth
  drawPixel(ctx, cx - 9, cy - 1, black);

  // Beard
  drawRect(ctx, cx - 8, cy, 2, 3, cream);

  // Tail
  drawRect(ctx, cx + 7, cy - 2, 2, 3, brown);
}

function generateMountainGoat() {
  const walkFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawMountainGoat(c.getContext('2d'), { frame: i });
    walkFrames.push(c);
  }
  return {
    walk: createSpriteSheet(walkFrames, SIZE, SIZE),
    hurt: makeHurt(drawMountainGoat),
    die: makeDie(drawMountainGoat),
  };
}

// ---------------------------------------------------------------------------
// lava_snake - red/orange snake
// ---------------------------------------------------------------------------

function drawLavaSnake(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const red = '#E53935';
  const darkRed = '#B71C1C';
  const orange = '#FF6D00';
  const yellow = '#FFD600';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 18;
  const slither = frame * 1.5;

  // Snake body - sinusoidal
  for (let s = 0; s < 20; s++) {
    const sx = cx - 10 + s;
    const sy = cy + Math.sin((s + slither) * 0.6) * 3;
    const size = s < 4 ? 3 : s > 16 ? 1 : 2;
    drawCircle(ctx, sx, sy, size, darkRed);
    drawCircle(ctx, sx, sy, Math.max(1, size - 1), red);
    // Pattern
    if (s % 4 === 0) {
      drawPixel(ctx, sx, sy - 1, orange);
    }
  }

  // Head
  const headY = cy + Math.sin(slither * 0.6) * 3;
  drawEllipse(ctx, cx - 10, headY, 3, 3, darkRed);
  drawEllipse(ctx, cx - 10, headY, 2, 2, red);

  // Eyes
  drawPixel(ctx, cx - 11, headY - 1, yellow);
  drawPixel(ctx, cx - 9, headY - 1, yellow);
  drawPixel(ctx, cx - 11, headY, black);
  drawPixel(ctx, cx - 9, headY, black);

  // Tongue
  const tongueOut = frame % 2 === 0;
  if (tongueOut) {
    drawRect(ctx, cx - 14, headY, 3, 1, '#FF1744');
    drawPixel(ctx, cx - 15, headY - 1, '#FF1744');
    drawPixel(ctx, cx - 15, headY + 1, '#FF1744');
  }

  // Underbelly glow
  for (let s = 2; s < 18; s += 3) {
    const sx = cx - 10 + s;
    const sy = cy + Math.sin((s + slither) * 0.6) * 3;
    drawPixel(ctx, sx, sy + 1, orange);
  }
}

function generateLavaSnake() {
  const walkFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawLavaSnake(c.getContext('2d'), { frame: i });
    walkFrames.push(c);
  }
  return {
    walk: createSpriteSheet(walkFrames, SIZE, SIZE),
    hurt: makeHurt(drawLavaSnake),
    die: makeDie(drawLavaSnake),
  };
}

// ---------------------------------------------------------------------------
// ice_wolf - white/blue wolf
// ---------------------------------------------------------------------------

function drawIceWolf(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const white = '#ECEFF1';
  const lightBlue = '#B3E5FC';
  const blue = '#4FC3F7';
  const darkBlue = '#0277BD';
  const black = '#1A1A1A';

  const cx = 16;
  const cy = 15;
  const legOff = [0, 2, 0, -2][frame % 4];

  // Tail
  drawTriangle(ctx, cx + 6, cy - 2, cx + 12, cy - 6, cx + 8, cy + 1, lightBlue);
  drawLine(ctx, cx + 7, cy - 1, cx + 11, cy - 5, white);

  // Legs
  drawRect(ctx, cx - 6, cy + 4 + legOff, 2, 6, lightBlue);
  drawRect(ctx, cx - 3, cy + 4 - legOff, 2, 6, lightBlue);
  drawRect(ctx, cx + 2, cy + 4 + legOff, 2, 6, lightBlue);
  drawRect(ctx, cx + 5, cy + 4 - legOff, 2, 6, lightBlue);
  // Paws
  drawRect(ctx, cx - 7, cy + 9, 3, 1, blue);
  drawRect(ctx, cx - 4, cy + 9, 3, 1, blue);
  drawRect(ctx, cx + 1, cy + 9, 3, 1, blue);
  drawRect(ctx, cx + 4, cy + 9, 3, 1, blue);

  // Body
  drawEllipse(ctx, cx, cy + 1, 8, 5, darkBlue);
  drawEllipse(ctx, cx, cy + 1, 7, 4, lightBlue);
  drawEllipse(ctx, cx, cy, 5, 3, white);

  // Head
  drawEllipse(ctx, cx - 7, cy - 2, 5, 4, darkBlue);
  drawEllipse(ctx, cx - 7, cy - 2, 4, 3, lightBlue);

  // Snout
  drawEllipse(ctx, cx - 10, cy, 2, 2, white);
  drawPixel(ctx, cx - 12, cy - 1, black); // nose

  // Ears
  drawTriangle(ctx, cx - 9, cy - 5, cx - 10, cy - 9, cx - 7, cy - 5, lightBlue);
  drawTriangle(ctx, cx - 5, cy - 5, cx - 4, cy - 9, cx - 3, cy - 5, lightBlue);
  drawPixel(ctx, cx - 9, cy - 7, blue);
  drawPixel(ctx, cx - 4, cy - 7, blue);

  // Eyes
  drawRect(ctx, cx - 8, cy - 3, 2, 2, '#FFFFFF');
  drawPixel(ctx, cx - 8, cy - 2, blue);
  drawRect(ctx, cx - 5, cy - 3, 2, 2, '#FFFFFF');
  drawPixel(ctx, cx - 5, cy - 2, blue);

  // Ice crystal accents
  drawPixel(ctx, cx - 2, cy - 3, blue);
  drawPixel(ctx, cx + 4, cy - 2, blue);
}

function generateIceWolf() {
  const runFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawIceWolf(c.getContext('2d'), { frame: i });
    runFrames.push(c);
  }
  return {
    walk: createSpriteSheet(runFrames, SIZE, SIZE),
    hurt: makeHurt(drawIceWolf),
    die: makeDie(drawIceWolf),
  };
}

// ---------------------------------------------------------------------------
// ghost_wisp - purple translucent ghost
// ---------------------------------------------------------------------------

function drawGhostWisp(ctx, opts = {}) {
  const { frame = 0 } = opts;
  const purple = '#9C27B0';
  const lightPurple = '#CE93D8';
  const darkPurple = '#6A1B9A';
  const glow = '#E1BEE7';

  const cx = 16;
  const cy = 14;
  const floatY = [0, -2, -3, -2][frame % 4];

  // Wispy tail
  for (let t = 0; t < 8; t++) {
    const tx = cx + Math.sin((t + frame) * 0.7) * 2;
    const ty = cy + 6 + t + floatY;
    const size = Math.max(1, 4 - Math.floor(t / 2));
    drawEllipse(ctx, tx, ty, size, 1, t < 4 ? purple : lightPurple);
  }

  // Body
  drawEllipse(ctx, cx, cy + floatY, 7, 7, darkPurple);
  drawEllipse(ctx, cx, cy + floatY, 6, 6, purple);
  drawEllipse(ctx, cx - 1, cy - 2 + floatY, 3, 3, lightPurple);

  // Glow aura
  for (let a = 0; a < 6; a++) {
    const angle = (a / 6) * Math.PI * 2 + frame * 0.5;
    const ax = cx + Math.cos(angle) * 8;
    const ay = cy + Math.sin(angle) * 8 + floatY;
    drawPixel(ctx, ax, ay, glow);
  }

  // Eyes
  drawEllipse(ctx, cx - 3, cy - 1 + floatY, 2, 2, '#FFFFFF');
  drawPixel(ctx, cx - 3, cy - 1 + floatY, '#1A1A1A');
  drawEllipse(ctx, cx + 3, cy - 1 + floatY, 2, 2, '#FFFFFF');
  drawPixel(ctx, cx + 3, cy - 1 + floatY, '#1A1A1A');

  // Mouth
  drawRect(ctx, cx - 1, cy + 2 + floatY, 3, 2, darkPurple);
  drawPixel(ctx, cx, cy + 2 + floatY, '#1A1A1A');
}

function generateGhostWisp() {
  const floatFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    drawGhostWisp(c.getContext('2d'), { frame: i });
    floatFrames.push(c);
  }
  return {
    walk: createSpriteSheet(floatFrames, SIZE, SIZE),
    hurt: makeHurt(drawGhostWisp),
    die: makeDie(drawGhostWisp),
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all enemy sprite sheets.
 * Returns an object keyed by enemy name, each containing animation sheets.
 */
export function generateEnemySprites() {
  return {
    forest_bug: generateForestBug(),
    forest_bird: generateForestBird(),
    cave_bat: generateCaveBat(),
    cave_rock: generateCaveRock(),
    water_fish: generateWaterFish(),
    water_jelly: generateWaterJelly(),
    mountain_goat: generateMountainGoat(),
    lava_snake: generateLavaSnake(),
    ice_wolf: generateIceWolf(),
    ghost_wisp: generateGhostWisp(),
  };
}
