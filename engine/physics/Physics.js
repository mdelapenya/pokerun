/**
 * 2D platformer physics system.
 * Handles gravity, velocity integration, friction, and ground detection.
 */

const GRAVITY = 0.6;
const FRICTION = 0.85;
const MAX_FALL_SPEED = 12;

export { GRAVITY, FRICTION, MAX_FALL_SPEED };

export default class Physics {
    constructor() {
        this.gravity = GRAVITY;
        this.friction = FRICTION;
        this.maxFallSpeed = MAX_FALL_SPEED;
    }

    /**
     * Apply physics to a single entity for one frame step.
     * @param {Entity} entity - Must have x, y, vx, vy, grounded properties.
     * @param {number} dt - Delta time (1.0 = one frame).
     */
    applyTo(entity, dt = 1) {
        // Apply gravity
        entity.vy += this.gravity * dt;

        // Cap fall speed
        if (entity.vy > this.maxFallSpeed) {
            entity.vy = this.maxFallSpeed;
        }

        // Apply horizontal friction when grounded
        if (entity.grounded) {
            entity.vx *= this.friction;
        } else {
            // Slightly less friction in air for better control feel
            entity.vx *= 0.95;
        }

        // Snap small velocities to zero
        if (Math.abs(entity.vx) < 0.1) {
            entity.vx = 0;
        }

        // Integrate velocity into position
        entity.x += entity.vx * dt;
        entity.y += entity.vy * dt;

        // Reset grounded; collision system will re-set it
        entity.grounded = false;
    }

    /**
     * Apply physics to an array of entities.
     * @param {Entity[]} entities
     * @param {number} dt
     */
    updateAll(entities, dt = 1) {
        for (const entity of entities) {
            if (entity.active) {
                this.applyTo(entity, dt);
            }
        }
    }

    /**
     * Check if an entity is standing on a tile surface.
     * Useful as a secondary ground check beyond collision resolution.
     * @param {Entity} entity
     * @param {function} getTile - (col, row) => tileId function.
     * @param {number} tileSize
     * @returns {boolean}
     */
    isOnGround(entity, getTile, tileSize) {
        const bottom = entity.y + entity.height;
        const row = Math.floor(bottom / tileSize);
        const leftCol = Math.floor(entity.x / tileSize);
        const rightCol = Math.floor((entity.x + entity.width - 1) / tileSize);

        // Check tiles directly below the entity
        for (let col = leftCol; col <= rightCol; col++) {
            const tile = getTile(col, row);
            if (tile && tile > 0) {
                // Verify entity bottom aligns with tile top
                const tileTop = row * tileSize;
                if (Math.abs(bottom - tileTop) < 2) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Apply a jump impulse to an entity.
     * @param {Entity} entity
     * @param {number} force - Upward velocity (negative value).
     */
    jump(entity, force = -10) {
        if (entity.grounded) {
            entity.vy = force;
            entity.grounded = false;
        }
    }

    /**
     * Apply a horizontal impulse (knockback, dash, etc.).
     * @param {Entity} entity
     * @param {number} forceX
     * @param {number} forceY
     */
    impulse(entity, forceX, forceY = 0) {
        entity.vx += forceX;
        entity.vy += forceY;
    }
}
