/**
 * UISprites.js - Generates UI element sprites.
 *
 * Heart icons (full, half, empty) 16x16
 * Coin/collectible icon 16x16
 * Star icon 16x16
 * Arrow icons for menus
 * Button backgrounds
 * Frame/border pieces for dialog boxes
 */

import {
  createCanvas, drawPixel, drawRect, drawCircle, drawEllipse,
  drawLine, drawTriangle, darken, lighten
} from './SpriteGenerator.js';

// ---------------------------------------------------------------------------
// Heart icons (16x16)
// ---------------------------------------------------------------------------

function drawHeartShape(ctx, color, outlineColor) {
  const outline = outlineColor || darken(color, 0.4);
  // Heart shape using pixel grid
  const heart = [
    '..XXXX..XXXX..',
    '.XXXXXXXX XXXX.',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    '.XXXXXXXXXXXXXX.',
    '..XXXXXXXXXXXX..',
    '...XXXXXXXXXX...',
    '....XXXXXXXX....',
    '.....XXXXXX.....',
    '......XXXX......',
    '.......XX.......',
  ];

  // Offset to center in 16x16
  const ox = 0;
  const oy = 1;

  for (let y = 0; y < heart.length; y++) {
    for (let x = 0; x < heart[y].length; x++) {
      if (heart[y][x] === 'X') {
        const isEdge =
          y === 0 || y === heart.length - 1 ||
          x === 0 || x === heart[y].length - 1 ||
          heart[y - 1]?.[x] === '.' ||
          heart[y + 1]?.[x] === '.' ||
          heart[y][x - 1] === '.' ||
          heart[y][x + 1] === '.';

        drawPixel(ctx, ox + x, oy + y, isEdge ? outline : color);
      }
    }
  }

  // Highlight
  drawPixel(ctx, ox + 3, oy + 2, lighten(color, 0.4));
  drawPixel(ctx, ox + 4, oy + 2, lighten(color, 0.3));
  drawPixel(ctx, ox + 3, oy + 3, lighten(color, 0.2));
}

function generateHeartFull() {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  drawHeartShape(ctx, '#FF1744', '#B71C1C');
  return c;
}

function generateHeartHalf() {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  drawHeartShape(ctx, '#FF1744', '#B71C1C');
  // Clear right half and redraw as empty
  const ctx2 = c.getContext('2d');
  // Cover right side with gray
  const heart = [
    '..XXXX..XXXX..',
    '.XXXXXXXX XXXX.',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    '.XXXXXXXXXXXXXX.',
    '..XXXXXXXXXXXX..',
    '...XXXXXXXXXX...',
    '....XXXXXXXX....',
    '.....XXXXXX.....',
    '......XXXX......',
    '.......XX.......',
  ];
  const ox = 0;
  const oy = 1;
  const midX = 7;
  for (let y = 0; y < heart.length; y++) {
    for (let x = midX; x < heart[y].length; x++) {
      if (heart[y][x] === 'X') {
        const isEdge =
          y === 0 || y === heart.length - 1 ||
          heart[y - 1]?.[x] === '.' ||
          heart[y + 1]?.[x] === '.' ||
          heart[y][x + 1] === '.';
        drawPixel(ctx2, ox + x, oy + y, isEdge ? '#757575' : '#9E9E9E');
      }
    }
  }
  return c;
}

function generateHeartEmpty() {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  drawHeartShape(ctx, '#9E9E9E', '#616161');
  return c;
}

// ---------------------------------------------------------------------------
// Coin icon (16x16)
// ---------------------------------------------------------------------------

function generateCoin() {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  const gold = '#FFD600';
  const darkGold = '#FF8F00';
  const lightGold = '#FFFF00';
  const outline = '#8B6914';

  // Circle outline
  drawCircle(ctx, 8, 8, 6, outline);
  drawCircle(ctx, 8, 8, 5, gold);
  // Inner ring
  drawCircle(ctx, 8, 8, 4, darkGold);
  drawCircle(ctx, 8, 8, 3, gold);
  // Highlight
  drawPixel(ctx, 6, 5, lightGold);
  drawPixel(ctx, 6, 6, lightGold);
  drawPixel(ctx, 7, 5, lightGold);
  // $ or P symbol
  drawRect(ctx, 7, 5, 2, 6, outline);
  drawRect(ctx, 7, 5, 4, 2, outline);
  drawRect(ctx, 7, 8, 3, 1, outline);
  drawPixel(ctx, 10, 6, outline);
  drawPixel(ctx, 10, 7, outline);
  // Shine
  drawPixel(ctx, 4, 4, '#FFFFFF');
  drawPixel(ctx, 5, 3, '#FFFFFF');

  return c;
}

// ---------------------------------------------------------------------------
// Star icon (16x16)
// ---------------------------------------------------------------------------

function generateStar() {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  const yellow = '#FFD600';
  const darkYellow = '#FF8F00';
  const lightYellow = '#FFFF00';

  // Star shape
  const star = [
    '.......XX.......',
    '......XXXX......',
    '.....XXXXXX.....',
    '....XXXXXXXX....',
    'XXXXXXXXXXXXXXXX',
    '.XXXXXXXXXXXXXX.',
    '..XXXXXXXXXXXX..',
    '...XXXXXXXXXX...',
    '...XXXXXXXXXX...',
    '..XXXX....XXXX..',
    '..XXX......XXX..',
    '.XXX........XXX.',
    '.XX..........XX.',
  ];

  const ox = 0;
  const oy = 1;
  for (let y = 0; y < star.length; y++) {
    for (let x = 0; x < star[y].length; x++) {
      if (star[y][x] === 'X') {
        const isEdge =
          y === 0 || y === star.length - 1 ||
          star[y - 1]?.[x] === '.' ||
          star[y + 1]?.[x] === '.' ||
          star[y][x - 1] === '.' ||
          star[y][x + 1] === '.';

        drawPixel(ctx, ox + x, oy + y, isEdge ? darkYellow : yellow);
      }
    }
  }

  // Highlight
  drawPixel(ctx, 7, 3, lightYellow);
  drawPixel(ctx, 7, 4, lightYellow);
  drawPixel(ctx, 3, 6, lightYellow);

  return c;
}

// ---------------------------------------------------------------------------
// Arrow icons (16x16 each: up, down, left, right)
// ---------------------------------------------------------------------------

function generateArrow(direction) {
  const c = createCanvas(16, 16);
  const ctx = c.getContext('2d');
  const color = '#FFFFFF';
  const shadow = '#BDBDBD';

  switch (direction) {
    case 'up':
      drawTriangle(ctx, 8, 2, 2, 10, 14, 10, color);
      drawRect(ctx, 6, 10, 5, 4, color);
      drawTriangle(ctx, 8, 3, 3, 10, 5, 10, shadow);
      break;
    case 'down':
      drawTriangle(ctx, 2, 5, 14, 5, 8, 13, color);
      drawRect(ctx, 6, 2, 5, 4, color);
      drawTriangle(ctx, 3, 5, 5, 5, 8, 12, shadow);
      break;
    case 'left':
      drawTriangle(ctx, 2, 8, 10, 2, 10, 14, color);
      drawRect(ctx, 10, 6, 4, 5, color);
      drawTriangle(ctx, 3, 8, 10, 3, 10, 5, shadow);
      break;
    case 'right':
      drawTriangle(ctx, 13, 8, 5, 2, 5, 14, color);
      drawRect(ctx, 2, 6, 4, 5, color);
      drawTriangle(ctx, 12, 8, 5, 3, 5, 5, shadow);
      break;
  }

  return c;
}

// ---------------------------------------------------------------------------
// Button backgrounds
// ---------------------------------------------------------------------------

function generateButton(width, height, color) {
  const c = createCanvas(width, height);
  const ctx = c.getContext('2d');
  const darkColor = darken(color, 0.3);
  const lightColor = lighten(color, 0.2);

  // Outer border
  drawRect(ctx, 0, 0, width, height, darkColor);
  // Inner fill
  drawRect(ctx, 1, 1, width - 2, height - 2, color);
  // Top highlight
  drawRect(ctx, 1, 1, width - 2, 2, lightColor);
  // Left highlight
  drawRect(ctx, 1, 1, 2, height - 2, lightColor);
  // Bottom shadow
  drawRect(ctx, 1, height - 3, width - 2, 2, darkColor);
  // Right shadow
  drawRect(ctx, width - 3, 1, 2, height - 2, darkColor);

  return c;
}

function generateButtonNormal() {
  return generateButton(64, 20, '#424242');
}

function generateButtonHover() {
  return generateButton(64, 20, '#616161');
}

function generateButtonPressed() {
  return generateButton(64, 20, '#303030');
}

// ---------------------------------------------------------------------------
// Frame / border pieces for dialog boxes (each 8x8)
// ---------------------------------------------------------------------------

function generateFramePiece(type) {
  const c = createCanvas(8, 8);
  const ctx = c.getContext('2d');
  const border = '#5D4037';
  const fill = '#3E2723';
  const highlight = '#8D6E63';
  const inner = '#1A1A2E';

  drawRect(ctx, 0, 0, 8, 8, inner);

  switch (type) {
    case 'top_left':
      drawRect(ctx, 0, 0, 8, 3, border);
      drawRect(ctx, 0, 0, 3, 8, border);
      drawRect(ctx, 3, 3, 5, 5, inner);
      drawPixel(ctx, 1, 1, highlight);
      drawLine(ctx, 0, 2, 8, 2, highlight);
      drawLine(ctx, 2, 0, 2, 8, highlight);
      break;
    case 'top':
      drawRect(ctx, 0, 0, 8, 3, border);
      drawLine(ctx, 0, 2, 8, 2, highlight);
      break;
    case 'top_right':
      drawRect(ctx, 0, 0, 8, 3, border);
      drawRect(ctx, 5, 0, 3, 8, border);
      drawRect(ctx, 0, 3, 5, 5, inner);
      drawLine(ctx, 0, 2, 8, 2, highlight);
      drawLine(ctx, 5, 0, 5, 8, fill);
      break;
    case 'left':
      drawRect(ctx, 0, 0, 3, 8, border);
      drawLine(ctx, 2, 0, 2, 8, highlight);
      break;
    case 'right':
      drawRect(ctx, 5, 0, 3, 8, border);
      drawLine(ctx, 5, 0, 5, 8, fill);
      break;
    case 'bottom_left':
      drawRect(ctx, 0, 5, 8, 3, border);
      drawRect(ctx, 0, 0, 3, 8, border);
      drawRect(ctx, 3, 0, 5, 5, inner);
      drawLine(ctx, 2, 0, 2, 8, highlight);
      drawLine(ctx, 0, 5, 8, 5, fill);
      break;
    case 'bottom':
      drawRect(ctx, 0, 5, 8, 3, border);
      drawLine(ctx, 0, 5, 8, 5, fill);
      break;
    case 'bottom_right':
      drawRect(ctx, 0, 5, 8, 3, border);
      drawRect(ctx, 5, 0, 3, 8, border);
      drawRect(ctx, 0, 0, 5, 5, inner);
      drawLine(ctx, 0, 5, 8, 5, fill);
      drawLine(ctx, 5, 0, 5, 8, fill);
      break;
    case 'center':
      // Already filled with inner
      break;
  }

  return c;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all UI sprites.
 * Returns an object with all UI elements as canvases.
 */
export function generateUISprites() {
  return {
    heart_full: generateHeartFull(),
    heart_half: generateHeartHalf(),
    heart_empty: generateHeartEmpty(),
    coin: generateCoin(),
    star: generateStar(),
    arrow_up: generateArrow('up'),
    arrow_down: generateArrow('down'),
    arrow_left: generateArrow('left'),
    arrow_right: generateArrow('right'),
    button_normal: generateButtonNormal(),
    button_hover: generateButtonHover(),
    button_pressed: generateButtonPressed(),
    frame_top_left: generateFramePiece('top_left'),
    frame_top: generateFramePiece('top'),
    frame_top_right: generateFramePiece('top_right'),
    frame_left: generateFramePiece('left'),
    frame_right: generateFramePiece('right'),
    frame_bottom_left: generateFramePiece('bottom_left'),
    frame_bottom: generateFramePiece('bottom'),
    frame_bottom_right: generateFramePiece('bottom_right'),
    frame_center: generateFramePiece('center'),
  };
}
