/**
 * Base Entity class for all game objects (players, enemies, NPCs, items).
 * Provides position, velocity, health, collision bounds, and lifecycle hooks.
 */
export default class Entity {
    constructor(x = 0, y = 0, width = 16, height = 16) {
        // Position
        this.x = x;
        this.y = y;

        // Velocity
        this.vx = 0;
        this.vy = 0;

        // Dimensions
        this.width = width;
        this.height = height;

        // Health
        this.health = 1;
        this.maxHealth = 1;

        // Direction: 1 = right, -1 = left
        this.facing = 1;

        // State
        this.active = true;
        this.alive = true;
        this.grounded = false;

        // Invulnerability frames (countdown in frames)
        this.invulnFrames = 0;
        this.invulnDuration = 60; // ~1 second at 60fps

        // Animation controller (assigned externally)
        this.animationController = null;

        // Sprite image (assigned externally)
        this.sprite = null;

        // Type tag for collision filtering
        this.type = 'entity';
    }

    /**
     * Axis-aligned bounding box for collision detection.
     */
    get bounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
        };
    }

    /**
     * Center point of the entity.
     */
    get centerX() {
        return this.x + this.width / 2;
    }

    get centerY() {
        return this.y + this.height / 2;
    }

    /**
     * Apply damage to this entity. Respects invulnerability frames.
     * @param {number} amount - Damage to apply.
     * @returns {boolean} True if damage was actually applied.
     */
    takeDamage(amount) {
        if (this.invulnFrames > 0 || !this.alive) {
            return false;
        }

        this.health = Math.max(0, this.health - amount);
        this.invulnFrames = this.invulnDuration;

        if (this.health <= 0) {
            this.die();
        }

        return true;
    }

    /**
     * Heal this entity.
     * @param {number} amount - Health to restore.
     */
    heal(amount) {
        if (!this.alive) return;
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    /**
     * Called when health reaches zero.
     */
    die() {
        this.alive = false;
        this.health = 0;
        if (this.animationController) {
            this.animationController.play('die');
        }
    }

    /**
     * Update entity state each frame.
     * @param {number} dt - Delta time (frame fraction, 1.0 = one frame at 60fps).
     */
    update(dt) {
        if (!this.active) return;

        // Tick invulnerability
        if (this.invulnFrames > 0) {
            this.invulnFrames -= dt;
            if (this.invulnFrames < 0) {
                this.invulnFrames = 0;
            }
        }

        // Update animation
        if (this.animationController) {
            this.animationController.update(dt);
        }
    }

    /**
     * Draw the entity via the renderer.
     * @param {Renderer} renderer - The game renderer.
     */
    draw(renderer) {
        if (!this.active) return;

        // Flicker when invulnerable
        if (this.invulnFrames > 0 && Math.floor(this.invulnFrames * 4) % 2 === 0) {
            return;
        }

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
                this.facing === -1
            );
        } else {
            // Fallback: draw a colored rectangle
            renderer.drawRect(this.x, this.y, this.width, this.height, '#ff00ff');
        }
    }
}
