/**
 * Collision detection and resolution for a 2D tile-based platformer.
 * Supports AABB overlap tests, tile collision, entity-vs-entity, and projectile hits.
 */

export default class Collision {
    /**
     * @param {number} tileSize - Size of one tile in pixels (default 16).
     */
    constructor(tileSize = 16) {
        this.tileSize = tileSize;
    }

    // ─── AABB helpers ──────────────────────────────────────────────

    /**
     * Test if two axis-aligned bounding boxes overlap.
     * Each box is { x, y, width, height }.
     * @param {object} a
     * @param {object} b
     * @returns {boolean}
     */
    overlaps(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    /**
     * Compute the overlap penetration vector between two AABBs.
     * Returns null if they don't overlap.
     * @param {object} a
     * @param {object} b
     * @returns {{ overlapX: number, overlapY: number } | null}
     */
    getOverlap(a, b) {
        const dx = (a.x + a.width / 2) - (b.x + b.width / 2);
        const dy = (a.y + a.height / 2) - (b.y + b.height / 2);

        const combinedHalfW = (a.width + b.width) / 2;
        const combinedHalfH = (a.height + b.height) / 2;

        const overlapX = combinedHalfW - Math.abs(dx);
        const overlapY = combinedHalfH - Math.abs(dy);

        if (overlapX <= 0 || overlapY <= 0) return null;

        return {
            overlapX: dx > 0 ? overlapX : -overlapX,
            overlapY: dy > 0 ? overlapY : -overlapY,
        };
    }

    // ─── Tile collision ────────────────────────────────────────────

    /**
     * Resolve an entity's position against a tile map.
     * Pushes the entity out of solid tiles and sets grounded flag.
     *
     * @param {Entity} entity - Must have x, y, width, height, vx, vy, grounded.
     * @param {function} getTile - (col, row) => tileId. Non-zero = solid.
     * @param {object} [options]
     * @param {Set} [options.oneWayRows] - Set of row indices that are one-way platforms.
     */
    resolve(entity, getTile, options = {}) {
        const ts = this.tileSize;
        const oneWayRows = options.oneWayRows || new Set();

        // Resolve horizontal first, then vertical (prevents corner sticking)
        this._resolveAxis(entity, getTile, ts, 'x', oneWayRows);
        this._resolveAxis(entity, getTile, ts, 'y', oneWayRows);
    }

    /**
     * Internal: resolve one axis of tile collision.
     */
    _resolveAxis(entity, getTile, ts, axis, oneWayRows) {
        const isX = axis === 'x';

        // Compute the tile range the entity occupies
        const left = Math.floor(entity.x / ts);
        const right = Math.floor((entity.x + entity.width - 1) / ts);
        const top = Math.floor(entity.y / ts);
        const bottom = Math.floor((entity.y + entity.height - 1) / ts);

        for (let row = top; row <= bottom; row++) {
            for (let col = left; col <= right; col++) {
                const tile = getTile(col, row);
                if (!tile || tile === 0) continue;

                const tileBox = {
                    x: col * ts,
                    y: row * ts,
                    width: ts,
                    height: ts,
                };

                if (!this.overlaps(entity.bounds || entity, tileBox)) continue;

                // One-way platform: only block when falling onto top
                if (oneWayRows.has(row)) {
                    if (entity.vy <= 0) continue; // moving up or stationary
                    const entityBottom = entity.y + entity.height;
                    // Only collide if entity bottom was above tile top last frame
                    if (entityBottom - entity.vy > tileBox.y + 2) continue;
                }

                const overlap = this.getOverlap(
                    entity.bounds || entity,
                    tileBox
                );
                if (!overlap) continue;

                if (isX) {
                    if (Math.abs(overlap.overlapX) < Math.abs(overlap.overlapY)) {
                        entity.x += overlap.overlapX;
                        entity.vx = 0;
                    }
                } else {
                    if (Math.abs(overlap.overlapY) <= Math.abs(overlap.overlapX)) {
                        entity.y += overlap.overlapY;
                        if (overlap.overlapY < 0) {
                            // Pushed upward = landed on top of tile
                            entity.grounded = true;
                        }
                        entity.vy = 0;
                    }
                }
            }
        }
    }

    // ─── Entity vs Entity ──────────────────────────────────────────

    /**
     * Check collision between two entities. Returns overlap or null.
     * @param {Entity} a
     * @param {Entity} b
     * @returns {{ overlapX: number, overlapY: number } | null}
     */
    checkEntities(a, b) {
        if (!a.active || !b.active) return null;
        const boundsA = a.bounds || a;
        const boundsB = b.bounds || b;
        if (!this.overlaps(boundsA, boundsB)) return null;
        return this.getOverlap(boundsA, boundsB);
    }

    /**
     * Push two entities apart along the minimum penetration axis.
     * @param {Entity} a
     * @param {Entity} b
     * @param {{ overlapX: number, overlapY: number }} overlap
     */
    separateEntities(a, b, overlap) {
        if (Math.abs(overlap.overlapX) < Math.abs(overlap.overlapY)) {
            const half = overlap.overlapX / 2;
            a.x += half;
            b.x -= half;
        } else {
            const half = overlap.overlapY / 2;
            a.y += half;
            b.y -= half;
        }
    }

    // ─── Projectile vs Entity ──────────────────────────────────────

    /**
     * Test a single projectile against an array of potential targets.
     * Calls projectile.hit(target) on the first valid collision.
     *
     * @param {Projectile} projectile
     * @param {Entity[]} targets
     * @returns {Entity|null} The entity that was hit, or null.
     */
    checkProjectile(projectile, targets) {
        if (!projectile.active) return null;

        for (const target of targets) {
            if (!projectile.canHit(target)) continue;
            if (this.overlaps(projectile.bounds || projectile, target.bounds || target)) {
                projectile.hit(target);
                return target;
            }
        }
        return null;
    }

    /**
     * Batch-check all projectiles against all targets.
     * @param {Projectile[]} projectiles
     * @param {Entity[]} targets
     */
    checkAllProjectiles(projectiles, targets) {
        for (const p of projectiles) {
            this.checkProjectile(p, targets);
        }
    }
}
