/**
 * Level loading system.
 * Parses level JSON data into tile maps, entity spawn lists, collectibles, and checkpoints.
 *
 * Expected level JSON format:
 * {
 *   "name": "Grass Plains 1-1",
 *   "tileSize": 16,
 *   "width": 100,    // in tiles
 *   "height": 20,    // in tiles
 *   "layers": {
 *     "background": [[...]],
 *     "main": [[...]],
 *     "foreground": [[...]]
 *   },
 *   "enemies": [
 *     { "type": "goomba", "x": 320, "y": 176 },
 *     ...
 *   ],
 *   "collectibles": [
 *     { "type": "coin", "x": 160, "y": 128 },
 *     ...
 *   ],
 *   "checkpoints": [
 *     { "x": 800, "y": 160 },
 *     ...
 *   ],
 *   "playerStart": { "x": 32, "y": 176 },
 *   "boss": { "type": "king_goomba", "x": 1500, "y": 128 } | null,
 *   "oneWayRows": [12, 14],
 *   "music": "grass_theme"
 * }
 */

export default class LevelLoader {
    constructor() {
        /** @type {Map<string, object>} Cached raw level data by path/id. */
        this.cache = new Map();
    }

    /**
     * Load a level JSON file via fetch.
     * @param {string} url - Path to the JSON file.
     * @returns {Promise<object>} Parsed level data.
     */
    async load(url) {
        if (this.cache.has(url)) {
            return this.parse(this.cache.get(url));
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load level: ${url} (${response.status})`);
        }

        const raw = await response.json();
        this.cache.set(url, raw);
        return this.parse(raw);
    }

    /**
     * Parse raw level JSON into a structured level object.
     * @param {object} raw - Raw JSON data.
     * @returns {object} Parsed level.
     */
    parse(raw) {
        const tileSize = raw.tileSize || 16;
        const widthTiles = raw.width || 0;
        const heightTiles = raw.height || 0;

        // Support both formats:
        // Format 1: layers.main, layers.background, layers.foreground
        // Format 2: tiles (single 2D array used as main layer)
        let mainLayer;
        if (raw.layers && raw.layers.main) {
            mainLayer = this._parseLayer(raw.layers.main, widthTiles, heightTiles);
        } else if (raw.tiles) {
            mainLayer = this._parseLayer(raw.tiles, widthTiles, heightTiles);
        } else {
            mainLayer = this._parseLayer(null, widthTiles, heightTiles);
        }

        const level = {
            name: raw.name || 'Unnamed Level',
            tileSize,
            widthTiles,
            heightTiles,
            widthPixels: widthTiles * tileSize,
            heightPixels: heightTiles * tileSize,

            layers: {
                background: this._parseLayer(raw.layers?.background, widthTiles, heightTiles),
                main: mainLayer,
                foreground: this._parseLayer(raw.layers?.foreground, widthTiles, heightTiles),
            },

            // Support both 'enemies' and 'entities' keys
            entities: raw.entities || raw.enemies || [],

            collectibles: (raw.collectibles || []).map((c) => ({
                type: c.type || 'coin',
                x: c.x,
                y: c.y,
                ...c,
            })),

            checkpoints: (raw.checkpoints || []).map((cp) => ({
                x: cp.x,
                y: cp.y,
            })),

            playerSpawn: raw.playerSpawn || raw.playerStart || { x: 2, y: 15 },

            exit: raw.exit || null,

            boss: raw.boss || null,

            movingPlatforms: raw.movingPlatforms || [],

            oneWayRows: new Set(raw.oneWayRows || []),

            background: raw.background || null,

            music: raw.music || null,
        };

        // Build a collision lookup function for the main layer
        level.getTile = (col, row) => {
            if (row < 0 || row >= heightTiles || col < 0 || col >= widthTiles) {
                return 0;
            }
            return level.layers.main[row]?.[col] || 0;
        };

        return level;
    }

    /**
     * Parse a single tile layer, filling with zeros if missing.
     * @param {number[][]|number[]|undefined} data - 2D array, 1D array, or undefined.
     * @param {number} width - Expected tile columns.
     * @param {number} height - Expected tile rows.
     * @returns {number[][]}
     */
    _parseLayer(data, width, height) {
        if (!data) {
            // Create empty layer
            return Array.from({ length: height }, () => new Array(width).fill(0));
        }

        // If flat 1D array, convert to 2D
        if (Array.isArray(data) && !Array.isArray(data[0])) {
            const grid = [];
            for (let row = 0; row < height; row++) {
                grid.push(data.slice(row * width, (row + 1) * width));
            }
            return grid;
        }

        // Already 2D
        return data;
    }

    /**
     * Create a minimal test level for development.
     * @param {number} [widthTiles=50]
     * @param {number} [heightTiles=20]
     * @returns {object} Parsed level.
     */
    createTestLevel(widthTiles = 50, heightTiles = 20) {
        const tileSize = 16;
        const main = Array.from({ length: heightTiles }, () => new Array(widthTiles).fill(0));

        // Ground: fill bottom two rows with solid tiles
        for (let col = 0; col < widthTiles; col++) {
            main[heightTiles - 1][col] = 1;
            main[heightTiles - 2][col] = 1;
        }

        // A few floating platforms
        for (let col = 8; col < 13; col++) {
            main[heightTiles - 6][col] = 2;
        }
        for (let col = 16; col < 20; col++) {
            main[heightTiles - 8][col] = 2;
        }
        for (let col = 24; col < 30; col++) {
            main[heightTiles - 5][col] = 2;
        }

        // A gap in the ground
        for (let col = 20; col < 23; col++) {
            main[heightTiles - 1][col] = 0;
            main[heightTiles - 2][col] = 0;
        }

        return this.parse({
            name: 'Test Level',
            tileSize,
            width: widthTiles,
            height: heightTiles,
            layers: { main },
            enemies: [
                { type: 'basic', x: 200, y: (heightTiles - 3) * tileSize },
                { type: 'basic', x: 350, y: (heightTiles - 3) * tileSize },
            ],
            collectibles: [
                { type: 'coin', x: 150, y: (heightTiles - 4) * tileSize },
                { type: 'coin', x: 170, y: (heightTiles - 4) * tileSize },
                { type: 'coin', x: 280, y: (heightTiles - 7) * tileSize },
            ],
            checkpoints: [
                { x: 400, y: (heightTiles - 3) * tileSize },
            ],
            playerStart: { x: 32, y: (heightTiles - 3) * tileSize },
        });
    }
}
