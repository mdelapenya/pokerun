/**
 * Enemy - Instance class for enemies in the 2D platformer.
 * Driven by a behaviour type loaded from JSON (patrol, chase, fly, jump, stationary).
 */
export class Enemy {
    constructor(definition, sprites) {
        this.id = definition.id;
        this.name = definition.name || definition.id;
        this.color = definition.color || '#FF0000';
        this.environment = definition.environment;

        // Spatial
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.width = 28;
        this.height = 28;
        this.facingRight = true;
        this.grounded = false;

        // Stats
        this.maxHealth = definition.stats.health;
        this.health = this.maxHealth;
        this.speed = definition.stats.speed * 0.4;
        this.damage = definition.stats.damage || 1;
        this.scoreValue = definition.stats.scoreValue || 50;

        // Behaviour
        const beh = definition.behavior;
        this.behavior = typeof beh === 'string' ? beh : beh.type;
        this.patrolDistance = (typeof beh === 'object' ? beh.patrolDistance : null) || 100;
        this.chaseRange = (typeof beh === 'object' ? beh.chaseRange : null) || 150;
        this.flyAmplitude = (typeof beh === 'object' ? beh.amplitude : null) || 30;
        this.flyFrequency = (typeof beh === 'object' ? beh.frequency : null) || 2;

        // AI state
        this.patrolOrigin = 0;
        this.patrolDirection = 1;
        this.aiTimer = 0;

        // Sprites
        this.sprites = sprites || {};
        this.spriteSize = 32;
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.animState = 'walk';

        // State
        this.active = true;
        this.alive = true;
        this.visible = true;
        this.deathTimer = 0;
    }

    spawn(x, y) {
        this.x = x;
        this.y = y;
        this.patrolOrigin = x;
    }

    update(dt) {
        if (!this.alive) {
            this.deathTimer++;
            this.visible = Math.floor(this.deathTimer / 3) % 2 === 0;
            if (this.deathTimer > 30) {
                this.active = false;
            }
            return;
        }
    }

    updateAI(player, dt) {
        if (!this.alive) return;
        this.aiTimer += dt / 60;

        switch (this.behavior) {
            case 'patrol':
                this._patrol();
                break;
            case 'chase':
                this._chase(player);
                break;
            case 'fly':
                this._fly();
                break;
            case 'stationary':
                this.vx = 0;
                break;
            default:
                this._patrol();
        }
    }

    _patrol() {
        this.vx = this.speed * this.patrolDirection;
        this.facingRight = this.patrolDirection > 0;
        if (Math.abs(this.x - this.patrolOrigin) >= this.patrolDistance) {
            this.patrolDirection *= -1;
        }
    }

    _chase(player) {
        if (!player) { this._patrol(); return; }
        const dx = player.x - this.x;
        if (Math.abs(dx) < this.chaseRange) {
            this.vx = Math.sign(dx) * this.speed * 1.5;
            this.facingRight = dx > 0;
        } else {
            this._patrol();
        }
    }

    _fly() {
        this.vx = this.speed * this.patrolDirection;
        this.vy = Math.sin(this.aiTimer * this.flyFrequency * Math.PI * 2) * 1.5;
        this.facingRight = this.patrolDirection > 0;
        if (Math.abs(this.x - this.patrolOrigin) >= this.patrolDistance) {
            this.patrolDirection *= -1;
        }
    }

    takeDamage(amount) {
        if (!this.alive) return;
        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.alive = false;
            this.deathTimer = 0;
        }
    }

    draw(renderer) {
        if (!this.active || !this.visible) return;

        // Animate
        this.frameTimer++;
        if (this.frameTimer > 8) {
            this.frameTimer = 0;
            this.frameIndex++;
        }

        const sheet = this.sprites ? this.sprites.walk : null;
        if (sheet) {
            const numFrames = Math.floor(sheet.width / this.spriteSize);
            const frame = this.frameIndex % Math.max(1, numFrames);
            const sx = frame * this.spriteSize;
            renderer.drawSprite(
                sheet, sx, 0, this.spriteSize, this.spriteSize,
                this.x - 2, this.y - 2, this.spriteSize, this.spriteSize,
                !this.facingRight
            );
        } else {
            // Fallback colored rectangle
            renderer.drawRect(this.x, this.y, this.width, this.height, this.color);
            // Eyes
            renderer.drawRect(this.x + 6, this.y + 8, 4, 4, '#FFFFFF');
            renderer.drawRect(this.x + 16, this.y + 8, 4, 4, '#FFFFFF');
        }

        // Health bar for enemies with more than 1 HP
        if (this.alive && this.maxHealth > 1 && this.health < this.maxHealth) {
            const barWidth = this.width;
            const ratio = this.health / this.maxHealth;
            renderer.drawRect(this.x, this.y - 5, barWidth, 3, '#333333');
            renderer.drawRect(this.x, this.y - 5, barWidth * ratio, 3, '#FF0000');
        }
    }
}
