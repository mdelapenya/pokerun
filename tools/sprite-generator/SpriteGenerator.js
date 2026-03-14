/**
 * SpriteGenerator.js - Core sprite generation utilities
 * Provides helper functions for pixel-by-pixel drawing on HTML5 Canvas.
 * All sprites are procedurally generated at runtime.
 */

/**
 * Create a canvas of the given dimensions.
 * Prefers OffscreenCanvas when available, falls back to document.createElement.
 */
export function createCanvas(width, height) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

/**
 * Draw a single pixel (1x1 filled rectangle).
 */
export function drawPixel(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

/**
 * Draw a filled rectangle.
 */
export function drawRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

/**
 * Draw an outlined rectangle (1px border).
 */
export function drawOutlinedRect(ctx, x, y, w, h, fillColor, outlineColor) {
  drawRect(ctx, x, y, w, h, outlineColor);
  if (w > 2 && h > 2) {
    drawRect(ctx, x + 1, y + 1, w - 2, h - 2, fillColor);
  }
}

/**
 * Draw a filled circle using the midpoint algorithm.
 */
export function drawCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) {
        ctx.fillRect(Math.floor(cx + dx), Math.floor(cy + dy), 1, 1);
      }
    }
  }
}

/**
 * Draw a circle outline.
 */
export function drawCircleOutline(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = dx * dx + dy * dy;
      if (dist <= r * r && dist >= (r - 1) * (r - 1)) {
        ctx.fillRect(Math.floor(cx + dx), Math.floor(cy + dy), 1, 1);
      }
    }
  }
}

/**
 * Draw a filled ellipse.
 */
export function drawEllipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
        ctx.fillRect(Math.floor(cx + dx), Math.floor(cy + dy), 1, 1);
      }
    }
  }
}

/**
 * Draw a line between two points using Bresenham's algorithm.
 */
export function drawLine(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  x0 = Math.floor(x0);
  y0 = Math.floor(y0);
  x1 = Math.floor(x1);
  y1 = Math.floor(y1);
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

/**
 * Draw a filled triangle.
 */
export function drawTriangle(ctx, x0, y0, x1, y1, x2, y2, color) {
  ctx.fillStyle = color;
  const minY = Math.floor(Math.min(y0, y1, y2));
  const maxY = Math.floor(Math.max(y0, y1, y2));
  for (let y = minY; y <= maxY; y++) {
    let minX = Infinity;
    let maxX = -Infinity;
    const edges = [[x0, y0, x1, y1], [x1, y1, x2, y2], [x2, y2, x0, y0]];
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y && by >= y) || (by <= y && ay >= y)) {
        if (ay !== by) {
          const x = ax + (y - ay) * (bx - ax) / (by - ay);
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
        }
      }
    }
    if (minX <= maxX) {
      for (let x = Math.floor(minX); x <= Math.floor(maxX); x++) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

/**
 * Darken a hex color by a factor (0-1).
 */
export function darken(hex, factor) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const nr = Math.max(0, Math.floor(r * (1 - factor)));
  const ng = Math.max(0, Math.floor(g * (1 - factor)));
  const nb = Math.max(0, Math.floor(b * (1 - factor)));
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

/**
 * Lighten a hex color by a factor (0-1).
 */
export function lighten(hex, factor) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const nr = Math.min(255, Math.floor(r + (255 - r) * factor));
  const ng = Math.min(255, Math.floor(g + (255 - g) * factor));
  const nb = Math.min(255, Math.floor(b + (255 - b) * factor));
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

/**
 * Convert hex color to rgba string.
 */
export function hexToRGBA(hex, alpha = 1) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Create a sprite sheet by combining multiple frame canvases into a horizontal strip.
 */
export function createSpriteSheet(frames, frameWidth, frameHeight) {
  const sheet = createCanvas(frameWidth * frames.length, frameHeight);
  const ctx = sheet.getContext('2d');
  frames.forEach((frame, i) => {
    ctx.drawImage(frame, i * frameWidth, 0);
  });
  return sheet;
}

/**
 * Clear a canvas context.
 */
export function clearCanvas(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
}

/**
 * Mirror a canvas horizontally (useful for left/right facing sprites).
 */
export function mirrorCanvas(source) {
  const canvas = createCanvas(source.width, source.height);
  const ctx = canvas.getContext('2d');
  ctx.translate(source.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(source, 0, 0);
  return canvas;
}

/**
 * Apply a simple palette swap: replace one color with another across image data.
 */
export function paletteSwap(canvas, fromColor, toColor) {
  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const fr = parseInt(fromColor.slice(1, 3), 16);
  const fg = parseInt(fromColor.slice(3, 5), 16);
  const fb = parseInt(fromColor.slice(5, 7), 16);
  const tr = parseInt(toColor.slice(1, 3), 16);
  const tg = parseInt(toColor.slice(3, 5), 16);
  const tb = parseInt(toColor.slice(5, 7), 16);
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === fr && data[i + 1] === fg && data[i + 2] === fb) {
      data[i] = tr;
      data[i + 1] = tg;
      data[i + 2] = tb;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}
