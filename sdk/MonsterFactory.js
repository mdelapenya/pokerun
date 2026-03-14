/**
 * MonsterFactory - Loads monster definitions from JSON.
 */

const CONTENT_BASE = 'content/monsters';
const ALL_MONSTER_IDS = ['spark_mouse', 'leaf_dino', 'aqua_turtle', 'flame_lizard'];

export class MonsterFactory {
    constructor(assetManager) {
        this.cache = new Map();
        this.assetManager = assetManager;
    }

    async preloadAll() {
        await Promise.all(ALL_MONSTER_IDS.map(id => this._loadDef(id)));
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
            console.warn(`Could not load monster ${id}:`, e);
            return null;
        }
    }

    getDef(id) {
        return this.cache.get(id);
    }
}
