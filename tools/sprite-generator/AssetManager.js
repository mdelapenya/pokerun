/**
 * AssetManager.js - Central asset management for all procedurally generated sprites.
 *
 * Orchestrates generation of all game assets and provides lookup methods.
 *
 * Categories: players, enemies, bosses, tiles, backgrounds, ui, projectiles
 */

import { generatePlayerSprites } from './PlayerSprites.js';
import { generateEnemySprites } from './EnemySprites.js';
import { generateBossSprites } from './BossSprites.js';
import { generateTileSprites } from './TileSprites.js';
import { generateBackgrounds } from './BackgroundGenerator.js';
import { generateUISprites } from './UISprites.js';
import { generateProjectileSprites } from './ProjectileSprites.js';

/**
 * @typedef {function(number, string): void} ProgressCallback
 * Called with (progressPercent, currentTaskLabel).
 */

export class AssetManager {
  constructor() {
    /** @type {Map<string, Map<string, any>>} category -> name -> canvas/sheet */
    this.assets = new Map();
    this.generated = false;
  }

  /**
   * Generate all game assets. Call once during loading.
   * @param {ProgressCallback} [onProgress] - optional progress callback
   */
  async generateAll(onProgress) {
    const report = (pct, label) => {
      if (typeof onProgress === 'function') {
        onProgress(pct, label);
      }
    };

    report(0, 'Generating player sprites...');
    const players = generatePlayerSprites();
    this.assets.set('players', this._flatten(players));

    report(15, 'Generating enemy sprites...');
    const enemies = generateEnemySprites();
    this.assets.set('enemies', this._flatten(enemies));

    report(30, 'Generating boss sprites...');
    const bosses = generateBossSprites();
    this.assets.set('bosses', this._flatten(bosses));

    report(50, 'Generating tile sprites...');
    const tiles = generateTileSprites();
    this.assets.set('tiles', this._flatten(tiles));

    report(65, 'Generating backgrounds...');
    const backgrounds = generateBackgrounds();
    this.assets.set('backgrounds', this._flatten(backgrounds));

    report(80, 'Generating UI sprites...');
    const ui = generateUISprites();
    this.assets.set('ui', this._toMap(ui));

    report(90, 'Generating projectile sprites...');
    const projectiles = generateProjectileSprites();
    this.assets.set('projectiles', this._toMap(projectiles));

    this.generated = true;
    report(100, 'All assets generated.');
  }

  /**
   * Get a sprite canvas by category and name.
   *
   * @param {string} category - e.g. 'players', 'enemies', 'tiles', 'ui'
   * @param {string} name - e.g. 'heart_full', 'forest.ground_top'
   * @returns {HTMLCanvasElement|OffscreenCanvas|null}
   */
  getSprite(category, name) {
    const cat = this.assets.get(category);
    if (!cat) return null;
    return cat.get(name) || null;
  }

  /**
   * Get a sprite sheet for an animated entity.
   *
   * @param {string} category - 'players', 'enemies', or 'bosses'
   * @param {string} name - entity name, e.g. 'spark_mouse'
   * @param {string} animation - animation name, e.g. 'idle', 'run'
   * @returns {HTMLCanvasElement|OffscreenCanvas|null}
   */
  getSpriteSheet(category, name, animation) {
    const key = `${name}.${animation}`;
    return this.getSprite(category, key);
  }

  /**
   * Check whether all assets have been generated.
   * @returns {boolean}
   */
  isReady() {
    return this.generated;
  }

  /**
   * List all asset keys in a category.
   * @param {string} category
   * @returns {string[]}
   */
  listAssets(category) {
    const cat = this.assets.get(category);
    if (!cat) return [];
    return Array.from(cat.keys());
  }

  /**
   * List all categories.
   * @returns {string[]}
   */
  listCategories() {
    return Array.from(this.assets.keys());
  }

  // -------------------------------------------------------------------------
  // Internal helpers
  // -------------------------------------------------------------------------

  /**
   * Convert a plain object to a Map.
   * @private
   */
  _toMap(obj) {
    const m = new Map();
    for (const [key, value] of Object.entries(obj)) {
      m.set(key, value);
    }
    return m;
  }

  /**
   * Flatten a nested object { groupName: { subName: canvas } }
   * into a flat Map with dotted keys: "groupName.subName" -> canvas.
   * @private
   */
  _flatten(obj) {
    const m = new Map();
    for (const [group, sub] of Object.entries(obj)) {
      if (sub && typeof sub === 'object' && !(sub instanceof HTMLCanvasElement) && typeof sub.getContext !== 'function') {
        // Store the group object itself for direct access
        m.set(group, sub);
        // Also store individual items with dotted keys
        for (const [name, value] of Object.entries(sub)) {
          m.set(`${group}.${name}`, value);
        }
      } else {
        m.set(group, sub);
      }
    }
    return m;
  }
}

/**
 * Convenience: create and populate an AssetManager.
 * @param {ProgressCallback} [onProgress]
 * @returns {Promise<AssetManager>}
 */
export async function createAssetManager(onProgress) {
  const manager = new AssetManager();
  await manager.generateAll(onProgress);
  return manager;
}
