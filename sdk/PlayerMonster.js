/**
 * PlayerMonster - Player-controlled monster for the 2D platformer.
 * Works with the engine's Physics, Collision, and Renderer systems.
 */

import Projectile from '../engine/Projectile.js';

export class PlayerMonster {
    /**
     * @param {object} definition - Monster JSON definition
     * @param {object} sprites - { idle, run, jump, attack, hurt } sprite sheet canvases
     * @param {AbilitySystem} abilitySystem - For creating projectiles
     * @param {function} onProjectile - Callback when a projectile is spawned
     */
    constructor(definition, sprites, abilitySystem, onProjectile) {
        this.id = definition.id;
        this.name = definition.name;
        this.type = definition.type;
        this.color = definition.color || '#FFFFFF';

        // Spatial
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.width = 28;
        this.height = 28;
        this.facingRight = true;
        this.grounded = false;

        // Stats (from JSON 1-10 scale)
        this.moveSpeed = definition.stats.speed * 0.5;
        this.jumpForce = -(definition.stats.jump * 1.4 + 4);
        this.maxHealth = definition.stats.health;
        this.health = this.maxHealth;
        this.attackPower = definition.stats.attack;

        // State
        this.active = true;
        this.alive = true;
        this.invulnerable = false;
        this.invulnFrames = 0;
        this.visible = true;
        this.crawling = false;
        this.standingHeight = 28;
        this.crawlHeight = 16;

        // Animation
        this.sprites = sprites || {};
        this.animState = 'idle';
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.spriteSize = 32;

        // Ability
        this.abilitySystem = abilitySystem;
        this.abilityIds = definition.abilities || [];
        this.attackCooldown = 0;
        this.attackCooldownMax = 15;
        this.onProjectile = onProjectile;

        // Jump buffering (press jump slightly before landing and it still works)
        this.jumpBufferTimer = 0;
        this.jumpBufferMax = 8; // frames
        // Coyote time (can still jump briefly after walking off a ledge)
        this.coyoteTimer = 0;
        this.coyoteMax = 6; // frames

        // Death
        this.deathTimer = 0;
    }

    handleInput(input, dt) {
        if (!this.alive) return;

        // Crawl
        const wantsCrawl = input.isPressed('down') && this.grounded;
        if (wantsCrawl && !this.crawling) {
            this.crawling = true;
            // Shrink hitbox, keep feet on ground
            this.y += this.standingHeight - this.crawlHeight;
            this.height = this.crawlHeight;
        } else if (!wantsCrawl && this.crawling) {
            this.crawling = false;
            // Restore hitbox
            this.y -= this.standingHeight - this.crawlHeight;
            this.height = this.standingHeight;
        }

        // Movement (slower when crawling)
        const speed = this.crawling ? this.moveSpeed * 0.4 : this.moveSpeed;
        if (input.isPressed('left')) {
            this.vx = -speed;
            this.facingRight = false;
        } else if (input.isPressed('right')) {
            this.vx = speed;
            this.facingRight = true;
        }

        // Jump buffer: remember jump press for a few frames
        if (input.isJustPressed('jump')) {
            this.jumpBufferTimer = this.jumpBufferMax;
        }
        if (this.jumpBufferTimer > 0) {
            this.jumpBufferTimer--;
        }

        // Coyote time: allow jumping briefly after leaving ground
        if (this.grounded) {
            this.coyoteTimer = this.coyoteMax;
        }
        if (this.coyoteTimer > 0) {
            this.coyoteTimer--;
        }

        // Execute jump if buffer active AND (grounded or coyote time)
        const canJump = this.grounded || this.coyoteTimer > 0;
        if (this.jumpBufferTimer > 0 && canJump && !this.crawling) {
            this.vy = this.jumpForce;
            this.grounded = false;
            this.jumpBufferTimer = 0;
            this.coyoteTimer = 0;
        }

        // Attack
        if (input.isJustPressed('attack') && this.attackCooldown <= 0) {
            this.attack();
        }
    }

    attack() {
        this.animState = 'attack';
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.attackCooldown = this.attackCooldownMax;

        // Create projectile
        if (this.onProjectile) {
            const dir = this.facingRight ? 1 : -1;
            const proj = new Projectile({
                x: this.x + (this.facingRight ? this.width + 2 : -14),
                y: this.y + this.height / 2 - 6,
                vx: 5 * dir,
                vy: 0,
                width: 14,
                height: 12,
                damage: this.attackPower,
                lifetime: 90,
                owner: this,
                color: this.color
            });
            this.onProjectile(proj);
        }
    }

    update(dt) {
        if (!this.alive) {
            this.deathTimer++;
            this.visible = Math.floor(this.deathTimer / 3) % 2 === 0;
            if (this.deathTimer > 60) {
                this.active = false;
            }
            return;
        }

        // Invulnerability
        if (this.invulnerable) {
            this.invulnFrames--;
            this.visible = Math.floor(this.invulnFrames / 4) % 2 === 0;
            if (this.invulnFrames <= 0) {
                this.invulnerable = false;
                this.visible = true;
            }
        }

        // Attack cooldown
        if (this.attackCooldown > 0) this.attackCooldown--;

        // Animation state
        if (this.animState === 'attack') {
            this.frameTimer++;
            if (this.frameTimer > 15) {
                this.animState = 'idle';
                this.frameIndex = 0;
                this.frameTimer = 0;
            }
            return; // don't run general frame counter
        } else if (this.animState === 'hurt') {
            this.frameTimer++;
            if (this.frameTimer > 10) {
                this.animState = 'idle';
                this.frameIndex = 0;
                this.frameTimer = 0;
            }
            return;
        }

        // Determine animation from movement
        if (!this.grounded) {
            this.animState = 'jump';
        } else if (this.crawling) {
            this.animState = 'crawl';
        } else if (Math.abs(this.vx) > 0.3) {
            this.animState = 'run';
        } else {
            this.animState = 'idle';
        }

        // Animate sprite frames
        this.frameTimer += dt;
        const frameSpeed = this.crawling ? 10 : (this.animState === 'run' ? 6 : 8);
        if (this.frameTimer >= frameSpeed) {
            this.frameTimer -= frameSpeed;
            this.frameIndex++;
        }
    }

    takeDamage(amount) {
        if (this.invulnerable || !this.alive) return;
        this.health -= amount;
        this.animState = 'hurt';
        this.frameTimer = 0;

        if (this.health <= 0) {
            this.health = 0;
            this.die();
            return;
        }

        this.invulnerable = true;
        this.invulnFrames = 60;
    }

    die() {
        this.alive = false;
        this.deathTimer = 0;
    }

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    draw(renderer) {
        if (!this.visible) return;

        if (this.crawling) {
            this._drawCrawling(renderer);
            return;
        }

        // Try sprite sheet for current animation (fall back to 'idle')
        const sheet = this.sprites
            ? (this.sprites[this.animState] || this.sprites['run'] || this.sprites['idle'])
            : null;

        if (sheet) {
            const numFrames = Math.floor(sheet.width / this.spriteSize);
            const frame = this.frameIndex % Math.max(1, numFrames);
            const sx = frame * this.spriteSize;

            renderer.drawSprite(
                sheet,
                sx, 0, this.spriteSize, this.spriteSize,
                this.x - 2, this.y - 2,
                this.spriteSize, this.spriteSize,
                !this.facingRight
            );
        } else {
            // Fallback: colored rectangle
            renderer.drawRect(this.x, this.y, this.width, this.height, this.color);
            // Eyes
            const eyeX = this.facingRight ? this.x + 18 : this.x + 6;
            renderer.drawRect(eyeX, this.y + 8, 4, 4, '#FFFFFF');
            renderer.drawRect(eyeX + 1, this.y + 9, 2, 2, '#000000');
        }
    }

    _drawCrawling(renderer) {
        const sheet = this.sprites ? (this.sprites['run'] || this.sprites['idle']) : null;

        if (sheet) {
            // Draw the sprite squished horizontally (crawling)
            const numFrames = Math.floor(sheet.width / this.spriteSize);
            const frame = this.frameIndex % Math.max(1, numFrames);
            const sx = frame * this.spriteSize;

            // Use canvas transform to squish vertically
            const ctx = renderer.ctx;
            const screenX = Math.round(this.x - 2 - renderer.cameraX);
            const screenY = Math.round(this.y - renderer.cameraY);

            ctx.save();
            if (!this.facingRight) {
                ctx.translate(screenX + this.spriteSize, screenY);
                ctx.scale(-1, 0.55);
            } else {
                ctx.translate(screenX, screenY);
                ctx.scale(1, 0.55);
            }
            ctx.drawImage(
                sheet,
                sx, 0, this.spriteSize, this.spriteSize,
                0, 0, this.spriteSize, this.spriteSize
            );
            ctx.restore();
        } else {
            // Fallback: flat colored rectangle
            const darkerColor = this.color;
            renderer.drawRect(this.x, this.y, this.width + 6, this.height, darkerColor);
            // Eyes low
            const eyeX = this.facingRight ? this.x + this.width - 2 : this.x + 2;
            renderer.drawRect(eyeX, this.y + 4, 4, 3, '#FFFFFF');
            renderer.drawRect(eyeX + 1, this.y + 5, 2, 2, '#000000');
        }
    }
}
