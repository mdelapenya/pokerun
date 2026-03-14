/**
 * Projectile class for fireballs, enemy bullets, boss attacks, etc.
 * Extends the Entity concept with lifetime, owner tracking, and collision callbacks.
 */
import Entity from './Entity.js';

export default class Projectile extends Entity {
    /**
     * @param {object} config
     * @param {number} config.x - Spawn X.
     * @param {number} config.y - Spawn Y.
     * @param {number} config.vx - Horizontal velocity.
     * @param {number} config.vy - Vertical velocity (default 0).
     * @param {number} config.damage - Damage dealt on hit.
     * @param {Entity|null} config.owner - Entity that fired this (immune to self-hit).
     * @param {number} config.lifetime - Frames before auto-destroy (default 180 = 3s).
     * @param {number} config.width - Hitbox width (default 8).
     * @param {number} config.height - Hitbox height (default 8).
     * @param {function|null} config.onHit - Callback when hitting an entity: (target, projectile) => void.
     */
    constructor({
        x = 0,
        y = 0,
        vx = 0,
        vy = 0,
        damage = 1,
        owner = null,
        lifetime = 180,
        width = 8,
        height = 8,
        onHit = null,
        color = '#ffff00',
    } = {}) {
        super(x, y, width, height);

        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.owner = owner;
        this.lifetime = lifetime;
        this.maxLifetime = lifetime;
        this.onHit = onHit;

        this.type = 'projectile';
        this.color = color;

        // Projectiles don't have health mechanics
        this.health = 1;
        this.maxHealth = 1;
        this.invulnDuration = 0;
    }

    /**
     * Update: move and tick lifetime.
     * @param {number} dt - Delta time.
     */
    update(dt) {
        if (!this.active) return;

        // Move
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Tick lifetime
        this.lifetime -= dt;
        if (this.lifetime <= 0) {
            this.destroy();
        }

        // Update animation
        if (this.animationController) {
            this.animationController.update(dt);
        }
    }

    /**
     * Called when this projectile hits an entity.
     * @param {Entity} target - The entity that was hit.
     */
    hit(target) {
        if (!this.active) return;
        if (target === this.owner) return; // No self-damage

        if (this.onHit) {
            this.onHit(target, this);
        }

        target.takeDamage(this.damage);
        this.destroy();
    }

    /**
     * Check if a given entity is a valid hit target.
     * @param {Entity} entity
     * @returns {boolean}
     */
    canHit(entity) {
        return (
            this.active &&
            entity.active &&
            entity.alive &&
            entity !== this.owner
        );
    }

    /**
     * Remove this projectile from play.
     */
    destroy() {
        this.active = false;
        this.alive = false;
    }

    /**
     * Draw the projectile.
     * @param {Renderer} renderer
     */
    draw(renderer) {
        if (!this.active) return;

        if (this.animationController && this.sprite) {
            const frame = this.animationController.getCurrentFrame();
            renderer.drawSprite(
                this.sprite,
                frame.x,
                frame.y,
                frame.width,
                frame.height,
                this.x,
                this.y,
                this.width,
                this.height,
                this.vx < 0
            );
        } else {
            const cx = this.x + this.width / 2;
            const cy = this.y + this.height / 2;
            const color = this.color || '#ffff00';

            // Outer glow
            renderer.drawCircle(cx, cy, this.width / 2 + 2, '#ffffff');
            // Main body
            renderer.drawCircle(cx, cy, this.width / 2, color);
            // Bright core
            renderer.drawCircle(cx, cy, this.width / 4, '#ffffff');

            // Trail particles behind projectile
            const trailDir = this.vx > 0 ? -1 : 1;
            for (let i = 1; i <= 3; i++) {
                const tx = cx + trailDir * i * 5;
                const ty = cy + (Math.random() - 0.5) * 3;
                const r = Math.max(1, this.width / 4 - i);
                renderer.drawCircle(tx, ty, r, color);
            }
        }
    }
}
