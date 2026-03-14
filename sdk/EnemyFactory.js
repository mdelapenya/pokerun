/**
 * EnemyFactory - Loads enemy definitions from JSON and creates Enemy instances.
 */
import { Enemy } from './Enemy.js';

const CONTENT_BASE = 'content/enemies';

const ALL_ENEMY_IDS = [
    'forest_bug', 'forest_bird', 'cave_bat', 'cave_rock',
    'water_fish', 'water_jelly', 'mountain_goat', 'lava_snake',
    'ice_wolf', 'ghost_wisp'
];

export class EnemyFactory {
    constructor(assetManager) {
        this.cache = new Map();
        this.assetManager = assetManager;
    }

    async preloadAll() {
        await Promise.all(ALL_ENEMY_IDS.map(id => this._loadDef(id)));
    }

    async _loadDef(id) {
        if (this.cache.has(id)) return this.cache.get(id);
        try {
            const resp = await fetch(`${CONTENT_BASE}/${id}.json`);
            if (!resp.ok) return null;
            const def = await resp.json();
            this.cache.set(id, def);
            return def;
        } catch (e) {
            console.warn(`Could not load enemy ${id}:`, e);
            return null;
        }
    }

    /**
     * Create an enemy instance at position.
     * @param {string} id
     * @param {number} x
     * @param {number} y
     * @param {object} sprites - sprite sheets from asset manager
     * @returns {Enemy|null}
     */
    create(id, x, y, sprites) {
        const def = this.cache.get(id);
        if (!def) {
            console.warn(`Enemy definition not found: ${id}`);
            return null;
        }
        const enemy = new Enemy(def, sprites);
        enemy.spawn(x, y);
        return enemy;
    }
}
