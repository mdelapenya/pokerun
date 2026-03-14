/**
 * BossFactory - Loads boss definitions from JSON and creates Boss instances.
 */
import { Boss } from './Boss.js';

const CONTENT_BASE = 'content/bosses';

const ALL_BOSS_IDS = [
    'thunder_phoenix', 'storm_dragon', 'ocean_titan', 'time_wyrm',
    'dark_dragon', 'life_deer', 'sun_lion', 'sword_wolf'
];

export class BossFactory {
    constructor(assetManager) {
        this.cache = new Map();
        this.assetManager = assetManager;
    }

    async preloadAll() {
        await Promise.all(ALL_BOSS_IDS.map(id => this._loadDef(id)));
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
            console.warn(`Could not load boss ${id}:`, e);
            return null;
        }
    }

    /**
     * Create a boss instance.
     */
    create(id, x, y, sprites) {
        const def = this.cache.get(id);
        if (!def) {
            console.warn(`Boss definition not found: ${id}`);
            return null;
        }
        const boss = new Boss(def, sprites);
        boss.spawn(x, y);
        return boss;
    }
}
