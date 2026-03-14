/**
 * PlayerSprites.js - Generates the 4 player monster sprite sheets.
 *
 * Each monster has sprite sheets for: idle (4 frames), run (4 frames),
 * jump (2 frames), attack (3 frames), hurt (1 frame).
 * Sprite sheets are horizontal strips of 32x32 frames.
 */

import {
  createCanvas, createSpriteSheet, drawPixel, drawRect,
  drawCircle, drawEllipse, drawLine, drawTriangle,
  darken, lighten, clearCanvas
} from './SpriteGenerator.js';

const SIZE = 32;

// ---------------------------------------------------------------------------
// Spark Mouse (Pikachu-inspired)
// ---------------------------------------------------------------------------

function drawSparkMouseBase(ctx, opts = {}) {
  const { bobY = 0, lean = 0, armsUp = false, earsBack = false } = opts;
  const bodyColor = '#FFD700';
  const bodyDark = '#C8A600';
  const bodyLight = '#FFE44D';
  const outline = '#8B6914';
  const black = '#1A1A1A';
  const white = '#FFFFFF';
  const red = '#FF0000';

  const cx = 16 + lean;
  const cy = 17 + bobY;

  // Tail - lightning bolt
  const tailX = cx + 7;
  const tailY = cy - 4;
  drawRect(ctx, tailX, tailY, 2, 4, '#8B6914');
  drawRect(ctx, tailX + 2, tailY - 2, 3, 3, bodyColor);
  drawRect(ctx, tailX + 1, tailY - 4, 2, 3, bodyColor);
  drawRect(ctx, tailX + 3, tailY - 6, 3, 3, bodyColor);
  drawRect(ctx, tailX + 2, tailY - 5, 2, 2, bodyLight);

  // Body outline
  drawEllipse(ctx, cx, cy, 8, 7, outline);
  // Body fill
  drawEllipse(ctx, cx, cy, 7, 6, bodyColor);
  // Body highlight
  drawEllipse(ctx, cx - 1, cy - 1, 4, 3, bodyLight);

  // Belly
  drawEllipse(ctx, cx, cy + 2, 4, 3, bodyLight);

  // Ears
  const earSpread = earsBack ? 2 : 0;
  // Left ear
  drawTriangle(ctx, cx - 6, cy - 6, cx - 3 - earSpread, cy - 15, cx - 2, cy - 6, bodyColor);
  drawRect(ctx, cx - 4 - earSpread, cy - 14, 2, 3, black); // black tip
  // Right ear
  drawTriangle(ctx, cx + 2, cy - 6, cx + 3 + earSpread, cy - 15, cx + 6, cy - 6, bodyColor);
  drawRect(ctx, cx + 3 + earSpread, cy - 14, 2, 3, black); // black tip

  // Eyes
  drawRect(ctx, cx - 4, cy - 3, 2, 3, black);
  drawPixel(ctx, cx - 4, cy - 3, white);
  drawRect(ctx, cx + 2, cy - 3, 2, 3, black);
  drawPixel(ctx, cx + 2, cy - 3, white);

  // Nose
  drawPixel(ctx, cx, cy, black);

  // Mouth
  drawPixel(ctx, cx - 1, cy + 1, outline);
  drawPixel(ctx, cx + 1, cy + 1, outline);

  // Red cheeks
  drawCircle(ctx, cx - 5, cy + 1, 2, red);
  drawCircle(ctx, cx + 5, cy + 1, 2, red);

  // Arms
  if (armsUp) {
    drawRect(ctx, cx - 8, cy - 5, 2, 4, bodyColor);
    drawRect(ctx, cx + 7, cy - 5, 2, 4, bodyColor);
  } else {
    drawRect(ctx, cx - 8, cy - 1, 2, 4, bodyColor);
    drawRect(ctx, cx + 7, cy - 1, 2, 4, bodyColor);
  }

  // Feet
  drawRect(ctx, cx - 5, cy + 6, 3, 2, bodyDark);
  drawRect(ctx, cx + 2, cy + 6, 3, 2, bodyDark);
}

function generateSparkMouseIdle() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const bobY = [0, -1, 0, 1][i];
    drawSparkMouseBase(ctx, { bobY });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateSparkMouseRun() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawSparkMouseBase(ctx, { lean: 1, bobY: [0, -1, 0, 1][i] });
    const cy = 23;
    const cx = 17;
    // Animated legs
    if (i % 2 === 0) {
      drawRect(ctx, cx - 6, cy + 1, 3, 3, '#C8A600');
      drawRect(ctx, cx + 3, cy - 1, 3, 3, '#C8A600');
    } else {
      drawRect(ctx, cx - 6, cy - 1, 3, 3, '#C8A600');
      drawRect(ctx, cx + 3, cy + 1, 3, 3, '#C8A600');
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateSparkMouseJump() {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawSparkMouseBase(ctx, { armsUp: true, earsBack: i === 1, bobY: -2 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateSparkMouseAttack() {
  const frames = [];
  for (let i = 0; i < 3; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawSparkMouseBase(ctx, {});
    // Glowing cheeks
    const cx = 16;
    const cy = 17;
    const glowColor = ['#FF4444', '#FFFF00', '#FFFFFF'][i];
    drawCircle(ctx, cx - 5, cy + 1, 3, glowColor);
    drawCircle(ctx, cx + 5, cy + 1, 3, glowColor);
    // Lightning bolt forward
    if (i >= 1) {
      const boltX = cx + 10;
      const boltLen = i === 2 ? 8 : 4;
      for (let j = 0; j < boltLen; j++) {
        const yOff = (j % 2 === 0) ? -1 : 1;
        drawRect(ctx, boltX + j, cy + yOff, 2, 1, '#FFFF00');
        drawPixel(ctx, boltX + j, cy + yOff - 1, '#FFFFFF');
      }
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateSparkMouseHurt() {
  const c = createCanvas(SIZE, SIZE);
  const ctx = c.getContext('2d');
  drawSparkMouseBase(ctx, { bobY: 2 });
  // Flash effect - red tint overlay pixels
  const cx = 16;
  const cy = 17;
  drawPixel(ctx, cx - 3, cy - 3, '#FF0000');
  drawPixel(ctx, cx + 3, cy - 3, '#FF0000');
  // Squinted eyes
  drawRect(ctx, cx - 4, cy - 2, 2, 1, '#1A1A1A');
  drawRect(ctx, cx + 2, cy - 2, 2, 1, '#1A1A1A');
  return createSpriteSheet([c], SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Leaf Dino (Bulbasaur-inspired)
// ---------------------------------------------------------------------------

function drawLeafDinoBase(ctx, opts = {}) {
  const { bobY = 0, bulbScale = 1, curl = false, legPhase = 0 } = opts;
  const bodyColor = '#4CAF50';
  const bodyDark = '#2E7D32';
  const bodyLight = '#81C784';
  const outline = '#1B5E20';
  const bulbColor = '#2E7D32';
  const bulbDark = '#1B5E20';
  const spotColor = '#388E3C';
  const eyeColor = '#FF6D00';
  const black = '#1A1A1A';
  const white = '#FFFFFF';

  const cx = 16;
  const cy = 18 + bobY;

  // Legs (four stubby)
  const legOff = [0, 2, -2, 0][legPhase % 4];
  drawRect(ctx, cx - 7, cy + 5 + legOff, 3, 4, bodyDark);
  drawRect(ctx, cx - 2, cy + 5 - legOff, 3, 4, bodyDark);
  drawRect(ctx, cx + 2, cy + 5 + legOff, 3, 4, bodyDark);
  drawRect(ctx, cx + 5, cy + 5 - legOff, 3, 4, bodyDark);

  // Body outline
  if (curl) {
    drawEllipse(ctx, cx, cy, 9, 8, outline);
    drawEllipse(ctx, cx, cy, 8, 7, bodyColor);
  } else {
    drawEllipse(ctx, cx, cy, 9, 7, outline);
    drawEllipse(ctx, cx, cy, 8, 6, bodyColor);
  }

  // Body highlight
  drawEllipse(ctx, cx - 2, cy - 1, 4, 3, bodyLight);

  // Spots
  drawCircle(ctx, cx - 4, cy + 1, 1, spotColor);
  drawCircle(ctx, cx + 3, cy - 1, 1, spotColor);
  drawCircle(ctx, cx + 1, cy + 3, 1, spotColor);

  // Bulb on back
  const bulbR = Math.floor(4 * bulbScale);
  drawEllipse(ctx, cx, cy - 7, bulbR + 1, bulbR, bulbDark);
  drawEllipse(ctx, cx, cy - 7, bulbR, bulbR - 1, bulbColor);
  // Bulb highlight
  if (bulbScale > 1) {
    drawPixel(ctx, cx - 1, cy - 9, bodyLight);
  }
  // Leaf on bulb
  drawTriangle(ctx, cx - 1, cy - 9 - bulbR, cx + 3, cy - 11 - bulbR, cx + 1, cy - 7 - bulbR, '#66BB6A');

  // Eyes
  drawRect(ctx, cx - 5, cy - 3, 3, 3, white);
  drawRect(ctx, cx - 4, cy - 2, 2, 2, eyeColor);
  drawPixel(ctx, cx - 4, cy - 2, black);

  drawRect(ctx, cx + 2, cy - 3, 3, 3, white);
  drawRect(ctx, cx + 3, cy - 2, 2, 2, eyeColor);
  drawPixel(ctx, cx + 3, cy - 2, black);

  // Mouth
  drawRect(ctx, cx - 1, cy + 1, 3, 1, outline);
}

function generateLeafDinoIdle() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const bulbScale = [1, 1.1, 1.2, 1.1][i];
    drawLeafDinoBase(ctx, { bulbScale, bobY: i === 2 ? -1 : 0 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateLeafDinoRun() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawLeafDinoBase(ctx, { legPhase: i, bobY: [0, -1, 0, 1][i] });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateLeafDinoJump() {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawLeafDinoBase(ctx, { curl: i === 1, bobY: -3 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateLeafDinoAttack() {
  const frames = [];
  for (let i = 0; i < 3; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawLeafDinoBase(ctx, { bulbScale: 1.3 });
    // Vine extending from bulb
    const vineLen = (i + 1) * 4;
    const vineY = 8;
    for (let v = 0; v < vineLen; v++) {
      const yOff = Math.sin(v * 0.8) * 2;
      drawRect(ctx, 20 + v, vineY + yOff, 2, 2, '#4CAF50');
      drawPixel(ctx, 20 + v, vineY + yOff - 1, '#81C784');
    }
    // Leaf at tip
    if (i >= 1) {
      drawTriangle(ctx, 20 + vineLen, vineY - 2, 20 + vineLen + 4, vineY, 20 + vineLen, vineY + 2, '#66BB6A');
    }
    // Leaf particles
    if (i === 2) {
      drawPixel(ctx, 26, 5, '#81C784');
      drawPixel(ctx, 28, 10, '#66BB6A');
      drawPixel(ctx, 24, 12, '#A5D6A7');
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateLeafDinoHurt() {
  const c = createCanvas(SIZE, SIZE);
  const ctx = c.getContext('2d');
  drawLeafDinoBase(ctx, { bobY: 2 });
  drawPixel(ctx, 12, 14, '#FF0000');
  drawPixel(ctx, 20, 14, '#FF0000');
  return createSpriteSheet([c], SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Aqua Turtle (Squirtle-inspired)
// ---------------------------------------------------------------------------

function drawAquaTurtleBase(ctx, opts = {}) {
  const { bobY = 0, shellWobble = 0, tuckShell = false, armPhase = 0 } = opts;
  const bodyColor = '#2196F3';
  const bodyDark = '#1565C0';
  const bodyLight = '#64B5F6';
  const shellColor = '#795548';
  const shellDark = '#4E342E';
  const shellLight = '#A1887F';
  const outline = '#0D47A1';
  const cream = '#FFF9C4';
  const black = '#1A1A1A';
  const white = '#FFFFFF';

  const cx = 16;
  const cy = 17 + bobY;

  // Tail
  drawRect(ctx, cx - 8, cy + 2, 3, 2, bodyColor);
  drawPixel(ctx, cx - 9, cy + 1, bodyLight);

  // Shell (on back)
  const shellOff = Math.floor(shellWobble);
  if (!tuckShell) {
    drawEllipse(ctx, cx + 1, cy + shellOff, 7, 6, shellDark);
    drawEllipse(ctx, cx + 1, cy + shellOff, 6, 5, shellColor);
    // Shell pattern
    drawLine(ctx, cx - 2, cy + shellOff, cx + 4, cy + shellOff, shellDark);
    drawLine(ctx, cx + 1, cy - 4 + shellOff, cx + 1, cy + 4 + shellOff, shellDark);
    drawPixel(ctx, cx + 1, cy - 2 + shellOff, shellLight);
    drawPixel(ctx, cx + 1, cy + 2 + shellOff, shellLight);
  }

  // Body
  if (tuckShell) {
    // Bigger shell, smaller head visible
    drawEllipse(ctx, cx, cy, 9, 8, shellDark);
    drawEllipse(ctx, cx, cy, 8, 7, shellColor);
    drawLine(ctx, cx - 4, cy, cx + 4, cy, shellDark);
    drawLine(ctx, cx, cy - 5, cx, cy + 5, shellDark);
    // Just head peeking
    drawEllipse(ctx, cx - 6, cy - 3, 3, 3, bodyColor);
    drawRect(ctx, cx - 7, cy - 4, 2, 2, black);
    drawPixel(ctx, cx - 7, cy - 4, white);
  } else {
    // Head
    drawEllipse(ctx, cx - 3, cy - 2, 5, 5, outline);
    drawEllipse(ctx, cx - 3, cy - 2, 4, 4, bodyColor);
    drawEllipse(ctx, cx - 3, cy - 3, 2, 2, bodyLight);

    // Eyes
    drawRect(ctx, cx - 5, cy - 4, 3, 3, white);
    drawRect(ctx, cx - 4, cy - 3, 2, 2, black);
    drawPixel(ctx, cx - 5, cy - 4, white);

    drawRect(ctx, cx - 1, cy - 4, 3, 3, white);
    drawRect(ctx, cx, cy - 3, 2, 2, black);
    drawPixel(ctx, cx - 1, cy - 4, white);

    // Mouth
    drawRect(ctx, cx - 4, cy + 1, 3, 1, outline);

    // Belly
    drawEllipse(ctx, cx - 3, cy + 2, 3, 2, cream);

    // Arms
    const armOff = [0, -1, 0, 1][armPhase % 4];
    drawRect(ctx, cx - 8, cy - 1 + armOff, 2, 3, bodyColor);
    drawRect(ctx, cx + 5, cy - 1 - armOff, 2, 3, bodyColor);

    // Feet
    drawRect(ctx, cx - 5, cy + 5, 3, 2, bodyDark);
    drawRect(ctx, cx, cy + 5, 3, 2, bodyDark);
  }
}

function generateAquaTurtleIdle() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const shellWobble = [0, 0.5, 0, -0.5][i];
    drawAquaTurtleBase(ctx, { shellWobble, bobY: i === 2 ? -1 : 0 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateAquaTurtleRun() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawAquaTurtleBase(ctx, { armPhase: i, bobY: [0, -1, 0, 1][i] });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateAquaTurtleJump() {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawAquaTurtleBase(ctx, { tuckShell: i === 1, bobY: -2 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateAquaTurtleAttack() {
  const frames = [];
  for (let i = 0; i < 3; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawAquaTurtleBase(ctx, {});
    // Water blast from mouth
    const blastLen = (i + 1) * 3;
    for (let b = 0; b < blastLen; b++) {
      const size = Math.max(1, 3 - Math.floor(b / 3));
      drawRect(ctx, 6 - b, 15, size, size, '#64B5F6');
      if (b % 2 === 0) {
        drawPixel(ctx, 6 - b, 14, '#BBDEFB');
      }
    }
    // Splash particles
    if (i >= 2) {
      drawPixel(ctx, 1, 12, '#90CAF9');
      drawPixel(ctx, 3, 17, '#BBDEFB');
      drawPixel(ctx, 0, 15, '#E3F2FD');
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateAquaTurtleHurt() {
  const c = createCanvas(SIZE, SIZE);
  const ctx = c.getContext('2d');
  drawAquaTurtleBase(ctx, { bobY: 2 });
  drawPixel(ctx, 10, 12, '#FF0000');
  drawPixel(ctx, 18, 12, '#FF0000');
  return createSpriteSheet([c], SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Flame Lizard (Charmander-inspired)
// ---------------------------------------------------------------------------

function drawFlameLizardBase(ctx, opts = {}) {
  const { bobY = 0, flameSize = 1, armPhase = 0, mouthOpen = false, lean = 0 } = opts;
  const bodyColor = '#FF5722';
  const bodyDark = '#BF360C';
  const bodyLight = '#FF8A65';
  const belly = '#FFF9C4';
  const outline = '#8B1A00';
  const eyeColor = '#00897B';
  const black = '#1A1A1A';
  const white = '#FFFFFF';

  const cx = 16 + lean;
  const cy = 16 + bobY;

  // Tail
  const tailX = cx + 6;
  const tailY = cy + 4;
  drawRect(ctx, tailX, tailY, 4, 2, bodyColor);
  drawRect(ctx, tailX + 3, tailY - 1, 3, 2, bodyColor);
  drawRect(ctx, tailX + 5, tailY - 2, 2, 2, bodyDark);
  // Flame on tail tip
  const fs = Math.ceil(flameSize * 2);
  drawEllipse(ctx, tailX + 7, tailY - 3, fs, fs + 1, '#FF9800');
  drawEllipse(ctx, tailX + 7, tailY - 4, Math.max(1, fs - 1), fs, '#FFEB3B');
  if (flameSize > 1) {
    drawPixel(ctx, tailX + 7, tailY - 5 - fs, '#FFFFFF');
  }

  // Body outline
  drawEllipse(ctx, cx, cy, 7, 8, outline);
  // Body fill
  drawEllipse(ctx, cx, cy, 6, 7, bodyColor);
  // Body highlight
  drawEllipse(ctx, cx - 1, cy - 2, 3, 3, bodyLight);

  // Belly
  drawEllipse(ctx, cx, cy + 2, 4, 4, belly);

  // Head
  drawEllipse(ctx, cx, cy - 7, 5, 4, outline);
  drawEllipse(ctx, cx, cy - 7, 4, 3, bodyColor);

  // Eyes
  drawRect(ctx, cx - 3, cy - 9, 2, 2, white);
  drawPixel(ctx, cx - 2, cy - 8, eyeColor);
  drawPixel(ctx, cx - 3, cy - 9, white);

  drawRect(ctx, cx + 1, cy - 9, 2, 2, white);
  drawPixel(ctx, cx + 2, cy - 8, eyeColor);
  drawPixel(ctx, cx + 1, cy - 9, white);

  // Nose
  drawPixel(ctx, cx - 1, cy - 6, outline);
  drawPixel(ctx, cx + 1, cy - 6, outline);

  // Mouth
  if (mouthOpen) {
    drawRect(ctx, cx - 2, cy - 5, 4, 2, outline);
    drawRect(ctx, cx - 1, cy - 4, 2, 1, '#FF0000');
  } else {
    drawRect(ctx, cx - 2, cy - 5, 4, 1, outline);
  }

  // Arms
  const armOff = [0, -1, 0, 1][armPhase % 4];
  drawRect(ctx, cx - 7, cy - 2 + armOff, 2, 4, bodyColor);
  drawPixel(ctx, cx - 7, cy + 1 + armOff, bodyDark);
  drawRect(ctx, cx + 6, cy - 2 - armOff, 2, 4, bodyColor);
  drawPixel(ctx, cx + 6, cy + 1 - armOff, bodyDark);

  // Legs
  drawRect(ctx, cx - 4, cy + 7, 3, 3, bodyColor);
  drawRect(ctx, cx - 5, cy + 9, 4, 1, bodyDark);
  drawRect(ctx, cx + 2, cy + 7, 3, 3, bodyColor);
  drawRect(ctx, cx + 1, cy + 9, 4, 1, bodyDark);
}

function generateFlameLizardIdle() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const flameSize = [1, 1.2, 1.4, 1.1][i];
    drawFlameLizardBase(ctx, { flameSize, bobY: i === 2 ? -1 : 0 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateFlameLizardRun() {
  const frames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawFlameLizardBase(ctx, { armPhase: i, lean: 1, bobY: [0, -2, 0, -1][i], flameSize: 1.3 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateFlameLizardJump() {
  const frames = [];
  for (let i = 0; i < 2; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    const flameSize = i === 1 ? 1.8 : 1.3;
    drawFlameLizardBase(ctx, { flameSize, bobY: -3 });
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateFlameLizardAttack() {
  const frames = [];
  for (let i = 0; i < 3; i++) {
    const c = createCanvas(SIZE, SIZE);
    const ctx = c.getContext('2d');
    drawFlameLizardBase(ctx, { mouthOpen: true, flameSize: 1.5 });
    // Fire breath
    const fireLen = (i + 1) * 4;
    for (let f = 0; f < fireLen; f++) {
      const ySpread = Math.floor(f / 3);
      drawRect(ctx, 8 - f, 10 - ySpread, 2, 1 + ySpread * 2, '#FF9800');
      if (f % 2 === 0) {
        drawRect(ctx, 8 - f, 10, Math.max(1, 2 - ySpread), 1, '#FFEB3B');
      }
    }
    if (i === 2) {
      drawPixel(ctx, 0, 8, '#FF5722');
      drawPixel(ctx, 2, 12, '#FF9800');
      drawPixel(ctx, 1, 10, '#FFEB3B');
    }
    frames.push(c);
  }
  return createSpriteSheet(frames, SIZE, SIZE);
}

function generateFlameLizardHurt() {
  const c = createCanvas(SIZE, SIZE);
  const ctx = c.getContext('2d');
  drawFlameLizardBase(ctx, { bobY: 2, flameSize: 0.5 });
  drawPixel(ctx, 12, 8, '#FF0000');
  drawPixel(ctx, 20, 8, '#FF0000');
  return createSpriteSheet([c], SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all player sprite sheets.
 * Returns an object keyed by monster name, each containing animation sheets.
 */
export function generatePlayerSprites() {
  return {
    spark_mouse: {
      idle: generateSparkMouseIdle(),
      run: generateSparkMouseRun(),
      jump: generateSparkMouseJump(),
      attack: generateSparkMouseAttack(),
      hurt: generateSparkMouseHurt(),
    },
    leaf_dino: {
      idle: generateLeafDinoIdle(),
      run: generateLeafDinoRun(),
      jump: generateLeafDinoJump(),
      attack: generateLeafDinoAttack(),
      hurt: generateLeafDinoHurt(),
    },
    aqua_turtle: {
      idle: generateAquaTurtleIdle(),
      run: generateAquaTurtleRun(),
      jump: generateAquaTurtleJump(),
      attack: generateAquaTurtleAttack(),
      hurt: generateAquaTurtleHurt(),
    },
    flame_lizard: {
      idle: generateFlameLizardIdle(),
      run: generateFlameLizardRun(),
      jump: generateFlameLizardJump(),
      attack: generateFlameLizardAttack(),
      hurt: generateFlameLizardHurt(),
    },
  };
}
