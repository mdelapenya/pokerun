/**
 * TileSprites.js - Generates tileset sprites.
 *
 * Each tile is 16x16 pixels. Themes: forest, water, ocean, mountain,
 * ruins, fairy, lava, ice.
 * Tile types per theme: ground_top, ground_fill, platform, wall_left,
 * wall_right, decoration_1, decoration_2, spike.
 */

import {
  createCanvas, drawPixel, drawRect, drawCircle, drawEllipse,
  drawLine, drawTriangle, darken, lighten
} from './SpriteGenerator.js';

const TILE = 16;

// ---------------------------------------------------------------------------
// Theme color palettes
// ---------------------------------------------------------------------------

const PALETTES = {
  forest: {
    grass: '#4CAF50',
    grassLight: '#81C784',
    grassDark: '#2E7D32',
    dirt: '#795548',
    dirtLight: '#A1887F',
    dirtDark: '#4E342E',
    wood: '#8D6E63',
    woodDark: '#5D4037',
    accent: '#FFEB3B',
  },
  water: {
    grass: '#26A69A',
    grassLight: '#80CBC4',
    grassDark: '#00796B',
    dirt: '#FFE0B2',
    dirtLight: '#FFF3E0',
    dirtDark: '#FFB74D',
    wood: '#FF7043',
    woodDark: '#D84315',
    accent: '#E0F7FA',
  },
  ocean: {
    grass: '#1565C0',
    grassLight: '#42A5F5',
    grassDark: '#0D47A1',
    dirt: '#263238',
    dirtLight: '#37474F',
    dirtDark: '#1A1A2E',
    wood: '#4DD0E1',
    woodDark: '#00838F',
    accent: '#B2EBF2',
  },
  mountain: {
    grass: '#ECEFF1',
    grassLight: '#FFFFFF',
    grassDark: '#B0BEC5',
    dirt: '#78909C',
    dirtLight: '#90A4AE',
    dirtDark: '#546E7A',
    wood: '#607D8B',
    woodDark: '#455A64',
    accent: '#CFD8DC',
  },
  ruins: {
    grass: '#7E57C2',
    grassLight: '#B39DDB',
    grassDark: '#4527A0',
    dirt: '#616161',
    dirtLight: '#9E9E9E',
    dirtDark: '#424242',
    wood: '#5C6BC0',
    woodDark: '#303F9F',
    accent: '#D1C4E9',
  },
  fairy: {
    grass: '#F48FB1',
    grassLight: '#F8BBD0',
    grassDark: '#EC407A',
    dirt: '#CE93D8',
    dirtLight: '#E1BEE7',
    dirtDark: '#AB47BC',
    wood: '#FFD54F',
    woodDark: '#FFB300',
    accent: '#FFFFFF',
  },
  lava: {
    grass: '#212121',
    grassLight: '#424242',
    grassDark: '#1A1A1A',
    dirt: '#BF360C',
    dirtLight: '#E64A19',
    dirtDark: '#8B1A00',
    wood: '#FF6D00',
    woodDark: '#E65100',
    accent: '#FFD600',
  },
  ice: {
    grass: '#E3F2FD',
    grassLight: '#FFFFFF',
    grassDark: '#BBDEFB',
    dirt: '#90CAF9',
    dirtLight: '#B3E5FC',
    dirtDark: '#64B5F6',
    wood: '#4FC3F7',
    woodDark: '#0288D1',
    accent: '#E1F5FE',
  },
};

// ---------------------------------------------------------------------------
// Tile drawing functions
// ---------------------------------------------------------------------------

function drawGroundTop(palette) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  // Fill with dirt
  drawRect(ctx, 0, 0, TILE, TILE, palette.dirt);

  // Top grass layer (4px)
  drawRect(ctx, 0, 0, TILE, 4, palette.grass);
  // Grass blades on top edge
  for (let x = 0; x < TILE; x += 2) {
    const h = 1 + (x * 3 + 7) % 3;
    drawRect(ctx, x, 0, 1, h, palette.grassLight);
  }
  // Transition pixels
  for (let x = 0; x < TILE; x += 3) {
    drawPixel(ctx, x, 4, palette.grassDark);
  }
  // Dirt texture
  drawPixel(ctx, 3, 8, palette.dirtLight);
  drawPixel(ctx, 9, 6, palette.dirtLight);
  drawPixel(ctx, 12, 10, palette.dirtDark);
  drawPixel(ctx, 5, 13, palette.dirtDark);
  drawPixel(ctx, 1, 11, palette.dirtLight);

  return c;
}

function drawGroundFill(palette) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  drawRect(ctx, 0, 0, TILE, TILE, palette.dirt);

  // Scattered texture
  for (let i = 0; i < 8; i++) {
    const x = (i * 7 + 3) % TILE;
    const y = (i * 5 + 2) % TILE;
    drawPixel(ctx, x, y, palette.dirtLight);
  }
  for (let i = 0; i < 5; i++) {
    const x = (i * 11 + 1) % TILE;
    const y = (i * 9 + 4) % TILE;
    drawPixel(ctx, x, y, palette.dirtDark);
  }

  // Small rocks
  drawRect(ctx, 2, 6, 2, 2, palette.dirtDark);
  drawRect(ctx, 10, 11, 3, 2, palette.dirtDark);
  drawPixel(ctx, 10, 11, palette.dirtLight);

  return c;
}

function drawPlatform(palette) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  // Main platform body (top half only for one-way feel)
  drawRect(ctx, 0, 2, TILE, 6, palette.wood);
  drawRect(ctx, 0, 0, TILE, 2, palette.woodDark);
  drawRect(ctx, 0, 2, TILE, 1, lighten(palette.wood, 0.2));

  // Wood grain / texture
  drawLine(ctx, 0, 4, TILE, 4, palette.woodDark);
  drawPixel(ctx, 4, 3, palette.woodDark);
  drawPixel(ctx, 10, 5, palette.woodDark);

  // Bottom edge
  drawRect(ctx, 0, 7, TILE, 1, palette.woodDark);

  // Support posts
  drawRect(ctx, 2, 8, 2, 8, palette.woodDark);
  drawRect(ctx, 12, 8, 2, 8, palette.woodDark);

  return c;
}

function drawWallLeft(palette) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  drawRect(ctx, 0, 0, TILE, TILE, palette.dirt);

  // Wall edge on left side (4px)
  drawRect(ctx, 0, 0, 4, TILE, palette.dirtDark);
  drawRect(ctx, 3, 0, 1, TILE, palette.dirtLight);

  // Brick pattern
  for (let y = 0; y < TILE; y += 4) {
    drawLine(ctx, 4, y, TILE, y, palette.dirtDark);
    const offset = (y / 4) % 2 === 0 ? 0 : 4;
    drawLine(ctx, 4 + offset, y, 4 + offset, y + 4, palette.dirtDark);
    drawLine(ctx, 4 + offset + 8, y, 4 + offset + 8, y + 4, palette.dirtDark);
  }

  // Texture
  drawPixel(ctx, 7, 2, palette.dirtLight);
  drawPixel(ctx, 13, 9, palette.dirtLight);

  return c;
}

function drawWallRight(palette) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  drawRect(ctx, 0, 0, TILE, TILE, palette.dirt);

  // Wall edge on right side
  drawRect(ctx, 12, 0, 4, TILE, palette.dirtDark);
  drawRect(ctx, 12, 0, 1, TILE, palette.dirtLight);

  // Brick pattern
  for (let y = 0; y < TILE; y += 4) {
    drawLine(ctx, 0, y, 12, y, palette.dirtDark);
    const offset = (y / 4) % 2 === 0 ? 0 : 4;
    drawLine(ctx, offset, y, offset, y + 4, palette.dirtDark);
    drawLine(ctx, offset + 8, y, offset + 8, y + 4, palette.dirtDark);
  }

  drawPixel(ctx, 3, 5, palette.dirtLight);
  drawPixel(ctx, 9, 12, palette.dirtLight);

  return c;
}

function drawDecoration1(palette, theme) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  switch (theme) {
    case 'forest':
      // Small flower
      drawRect(ctx, 7, 6, 2, 8, palette.grassDark);
      drawCircle(ctx, 8, 5, 3, palette.accent);
      drawCircle(ctx, 8, 5, 1, '#FF5722');
      drawPixel(ctx, 5, 8, palette.grassLight);
      drawPixel(ctx, 10, 9, palette.grassLight);
      break;
    case 'water':
      // Coral branch
      drawRect(ctx, 7, 4, 2, 12, palette.wood);
      drawRect(ctx, 4, 3, 2, 6, palette.woodDark);
      drawRect(ctx, 10, 5, 2, 5, palette.woodDark);
      drawPixel(ctx, 7, 3, palette.accent);
      drawPixel(ctx, 4, 2, palette.accent);
      drawPixel(ctx, 11, 4, palette.accent);
      break;
    case 'ocean':
      // Seaweed
      for (let y = 0; y < 14; y++) {
        const x = 7 + Math.sin(y * 0.7) * 2;
        drawRect(ctx, x, 2 + y, 2, 1, palette.grassLight);
      }
      drawPixel(ctx, 7, 1, palette.accent);
      break;
    case 'mountain':
      // Small rock pile
      drawCircle(ctx, 8, 12, 4, palette.dirtDark);
      drawCircle(ctx, 6, 10, 3, palette.dirt);
      drawCircle(ctx, 10, 11, 2, palette.dirtLight);
      drawPixel(ctx, 7, 9, palette.grassLight);
      break;
    case 'ruins':
      // Broken pillar
      drawRect(ctx, 5, 4, 6, 12, palette.dirtLight);
      drawRect(ctx, 4, 4, 8, 2, palette.dirtDark);
      drawRect(ctx, 6, 6, 4, 2, palette.dirt);
      // Crack
      drawLine(ctx, 7, 8, 9, 14, palette.dirtDark);
      drawPixel(ctx, 8, 3, palette.accent);
      break;
    case 'fairy':
      // Mushroom
      drawRect(ctx, 7, 8, 2, 6, palette.accent);
      drawEllipse(ctx, 8, 7, 5, 3, palette.grassDark);
      drawEllipse(ctx, 8, 7, 4, 2, palette.grass);
      drawPixel(ctx, 6, 6, palette.accent);
      drawPixel(ctx, 10, 6, palette.accent);
      break;
    case 'lava':
      // Lava rock with glow
      drawCircle(ctx, 8, 10, 5, palette.grassDark);
      drawCircle(ctx, 8, 10, 3, palette.grass);
      // Glow cracks
      drawPixel(ctx, 6, 9, palette.accent);
      drawPixel(ctx, 10, 11, palette.accent);
      drawPixel(ctx, 8, 8, palette.wood);
      break;
    case 'ice':
      // Ice crystal
      drawRect(ctx, 7, 2, 2, 12, palette.wood);
      drawRect(ctx, 4, 5, 8, 2, palette.wood);
      drawPixel(ctx, 5, 4, palette.woodDark);
      drawPixel(ctx, 11, 4, palette.woodDark);
      drawPixel(ctx, 5, 7, palette.woodDark);
      drawPixel(ctx, 11, 7, palette.woodDark);
      drawPixel(ctx, 8, 1, palette.accent);
      break;
    default:
      drawCircle(ctx, 8, 8, 4, palette.accent);
  }

  return c;
}

function drawDecoration2(palette, theme) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  switch (theme) {
    case 'forest':
      // Small bush
      drawEllipse(ctx, 8, 10, 6, 4, palette.grassDark);
      drawEllipse(ctx, 8, 10, 5, 3, palette.grass);
      drawEllipse(ctx, 6, 9, 3, 2, palette.grassLight);
      break;
    case 'water':
      // Shell
      drawEllipse(ctx, 8, 10, 5, 4, '#FFF9C4');
      drawEllipse(ctx, 8, 10, 4, 3, '#FFE082');
      drawLine(ctx, 4, 10, 8, 7, '#FFB74D');
      drawLine(ctx, 6, 10, 8, 8, '#FFB74D');
      drawLine(ctx, 10, 10, 8, 7, '#FFB74D');
      break;
    case 'ocean':
      // Bubble cluster
      drawCircle(ctx, 6, 8, 3, palette.grassLight);
      drawCircle(ctx, 6, 8, 2, palette.grass);
      drawCircle(ctx, 11, 6, 2, palette.grassLight);
      drawCircle(ctx, 9, 12, 2, palette.grassLight);
      drawPixel(ctx, 5, 7, palette.accent);
      drawPixel(ctx, 10, 5, palette.accent);
      break;
    case 'mountain':
      // Snow tuft
      drawEllipse(ctx, 8, 12, 6, 3, palette.grassLight);
      drawEllipse(ctx, 8, 12, 5, 2, palette.grass);
      drawPixel(ctx, 6, 10, palette.accent);
      drawPixel(ctx, 10, 10, palette.accent);
      break;
    case 'ruins':
      // Rune symbol
      drawRect(ctx, 4, 4, 8, 8, palette.dirtDark);
      drawRect(ctx, 5, 5, 6, 6, palette.dirt);
      drawLine(ctx, 6, 6, 10, 10, palette.accent);
      drawLine(ctx, 10, 6, 6, 10, palette.accent);
      drawPixel(ctx, 8, 8, '#FFFFFF');
      break;
    case 'fairy':
      // Sparkle star
      drawPixel(ctx, 8, 4, palette.accent);
      drawPixel(ctx, 8, 12, palette.accent);
      drawPixel(ctx, 4, 8, palette.accent);
      drawPixel(ctx, 12, 8, palette.accent);
      drawLine(ctx, 6, 6, 10, 10, palette.grassLight);
      drawLine(ctx, 10, 6, 6, 10, palette.grassLight);
      drawCircle(ctx, 8, 8, 2, palette.grass);
      drawPixel(ctx, 8, 8, '#FFFFFF');
      break;
    case 'lava':
      // Flame vent
      drawRect(ctx, 5, 10, 6, 6, palette.grassDark);
      drawRect(ctx, 6, 8, 4, 4, palette.dirt);
      drawRect(ctx, 7, 5, 2, 4, palette.wood);
      drawPixel(ctx, 7, 4, palette.accent);
      drawPixel(ctx, 8, 3, palette.accent);
      break;
    case 'ice':
      // Snow pile
      drawEllipse(ctx, 8, 12, 6, 3, palette.grass);
      drawEllipse(ctx, 6, 10, 4, 3, palette.grassLight);
      drawEllipse(ctx, 10, 11, 3, 2, palette.grassLight);
      drawPixel(ctx, 5, 8, palette.accent);
      drawPixel(ctx, 11, 9, palette.accent);
      break;
    default:
      drawRect(ctx, 4, 4, 8, 8, palette.accent);
  }

  return c;
}

function drawSpike(palette, theme) {
  const c = createCanvas(TILE, TILE);
  const ctx = c.getContext('2d');

  // Base
  drawRect(ctx, 0, 12, TILE, 4, palette.dirtDark);

  // Spikes
  const spikeColor = theme === 'lava' ? '#FF6D00' : theme === 'ice' ? '#4FC3F7' : '#BDBDBD';
  const spikeDark = darken(spikeColor, 0.3);

  for (let s = 0; s < 4; s++) {
    const sx = 1 + s * 4;
    drawTriangle(ctx, sx, 12, sx + 2, 3, sx + 4, 12, spikeDark);
    drawTriangle(ctx, sx + 1, 12, sx + 2, 5, sx + 3, 12, spikeColor);
    // Highlight
    drawPixel(ctx, sx + 1, 8, lighten(spikeColor, 0.3));
  }

  // Hazard stripe on base
  for (let x = 0; x < TILE; x += 4) {
    drawRect(ctx, x, 12, 2, 2, palette.accent);
  }

  return c;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate all tile sprites for all themes.
 * Returns an object keyed by theme name, each containing tile canvases.
 */
export function generateTileSprites() {
  const result = {};

  for (const [theme, palette] of Object.entries(PALETTES)) {
    result[theme] = {
      ground_top: drawGroundTop(palette),
      ground_fill: drawGroundFill(palette),
      platform: drawPlatform(palette),
      wall_left: drawWallLeft(palette),
      wall_right: drawWallRight(palette),
      decoration_1: drawDecoration1(palette, theme),
      decoration_2: drawDecoration2(palette, theme),
      spike: drawSpike(palette, theme),
    };
  }

  return result;
}
