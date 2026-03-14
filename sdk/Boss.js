/**
 * Boss - Large boss entity with multi-phase attack patterns.
 */
import Projectile from '../engine/Projectile.js';

export class Boss {
    constructor(definition, sprites) {
        this.id = definition.id;
        this.name = definition.name || definition.id;
        this.element = definition.element;
        this.color = definition.color || '#FF0000';

        // Spatial (bosses are 64x64)
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.width = definition.size || 64;
        this.height = definition.size || 64;
        this.facingRight = false;

        // Health
        this.maxHealth = definition.health || 40;
        this.health = this.maxHealth;

        // Phases
        this.phases = definition.phases || [];
        this.currentPhaseIndex = 0;

        // Attack state machine
        this.attackState = 'idle'; // idle | attacking | vulnerable
        this.attackTimer = 0;
        this.attackPatternIndex = 0;

        // Sprites
        this.sprites = sprites || {};
        this.spriteSize = 64;
        this.frameIndex = 0;
        this.frameTimer = 0;

        // State
        this.active = true;
        this.alive = true;
        this.visible = true;
        this.deathTimer = 0;

        // Pending projectiles for the game loop to spawn
        this.pendingProjectiles = [];

        // Movement for patterns
        this.originX = 0;
        this.originY = 0;
        this.dashTarget = null;
    }

    spawn(x, y) {
        this.x = x;
        this.y = y;
        this.originX = x;
        this.originY = y;
    }

    update(dt, player) {
        if (!this.alive) {
            this.deathTimer++;
            this.visible = Math.floor(this.deathTimer / 4) % 2 === 0;
            if (this.deathTimer > 120) {
                this.active = false;
            }
            return;
        }

        if (!player) return;

        // Face player
        this.facingRight = player.x > this.x + this.width / 2;

        // Phase transitions based on health percentage
        const healthPct = this.health / this.maxHealth;
        const newPhase = Math.min(
            this.phases.length - 1,
            Math.floor((1 - healthPct) * this.phases.length)
        );
        if (newPhase > this.currentPhaseIndex) {
            this.currentPhaseIndex = newPhase;
            this.attackState = 'idle';
            this.attackTimer = 0;
        }

        // State machine
        this.attackTimer++;

        switch (this.attackState) {
            case 'idle':
                // Bob gently
                this.y = this.originY + Math.sin(this.attackTimer * 0.05) * 5;
                if (this.attackTimer > 90) {
                    this.attackState = 'attacking';
                    this.attackTimer = 0;
                }
                break;

            case 'attacking':
                this._executeAttack(player);
                if (this.attackTimer > 120) {
                    this.attackState = 'vulnerable';
                    this.attackTimer = 0;
                    this.vx = 0;
                    this.vy = 0;
                    this.dashTarget = null;
                }
                break;

            case 'vulnerable':
                // Flash to indicate vulnerability
                this.visible = Math.floor(this.attackTimer / 6) % 2 === 0;
                if (this.attackTimer > 90) {
                    this.attackState = 'idle';
                    this.attackTimer = 0;
                    this.visible = true;
                    this.attackPatternIndex = (this.attackPatternIndex + 1) % Math.max(1, this.phases.length);
                }
                break;
        }

        // Animate
        this.frameTimer++;
        if (this.frameTimer > 10) {
            this.frameTimer = 0;
            this.frameIndex++;
        }
    }

    _executeAttack(player) {
        const phase = this.phases[this.currentPhaseIndex];
        if (!phase) return;

        // Support both phase.attack (string) and phase.attacks (array)
        let attack;
        if (phase.attacks && Array.isArray(phase.attacks)) {
            attack = phase.attacks[this.attackPatternIndex % phase.attacks.length];
        } else {
            attack = phase.attack || 'dash_attack';
        }

        switch (attack) {
            case 'lightning_strike':
            case 'lightning_barrage':
            case 'fairy_barrage':
            case 'wind_blast':
            case 'tidal_wave':
            case 'time_beam':
            case 'solar_beam':
            case 'slash_barrage':
                // Fire projectiles periodically
                if (this.attackTimer % 15 === 0) {
                    const dir = this.facingRight ? 1 : -1;
                    const spread = (Math.random() - 0.5) * 4;
                    this.pendingProjectiles.push(new Projectile({
                        x: this.x + (this.facingRight ? this.width : -16),
                        y: this.y + this.height / 2 - 8 + spread * 10,
                        vx: dir * 5,
                        vy: spread,
                        damage: 2,
                        width: 12,
                        height: 12,
                        owner: this,
                        lifetime: 120,
                        color: this.color
                    }));
                }
                break;

            case 'dash_attack':
            case 'dive_attack':
                // Dash toward player
                if (!this.dashTarget) {
                    this.dashTarget = { x: player.x, y: player.y };
                }
                const dx = this.dashTarget.x - this.x;
                const dy = this.dashTarget.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > 5) {
                    this.x += (dx / dist) * 4;
                    this.y += (dy / dist) * 4;
                } else {
                    this.dashTarget = null;
                }
                break;

            case 'ground_pound':
            case 'whirlpool':
                // Jump up then slam
                if (this.attackTimer < 30) {
                    this.y -= 3;
                } else if (this.attackTimer < 60) {
                    this.y += 6;
                }
                // Shockwave projectiles at impact
                if (this.attackTimer === 60) {
                    for (let i = -2; i <= 2; i++) {
                        this.pendingProjectiles.push(new Projectile({
                            x: this.x + this.width / 2,
                            y: this.y + this.height,
                            vx: i * 3,
                            vy: -2,
                            damage: 2,
                            width: 10,
                            height: 10,
                            owner: this,
                            lifetime: 60,
                            color: this.color
                        }));
                    }
                }
                break;

            case 'summon':
                // Just idle during summon (enemies handled by game)
                break;

            case 'heal_phase':
                if (this.attackTimer % 10 === 0) {
                    this.health = Math.min(this.health + 0.5, this.maxHealth);
                }
                break;
        }
    }

    takeDamage(amount) {
        if (!this.alive) return;
        // Only take damage during vulnerable state (or always for more forgiving gameplay)
        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.alive = false;
            this.deathTimer = 0;
        }
    }

    draw(renderer) {
        if (!this.active || !this.visible) return;

        const sheet = this.sprites ? (this.sprites.idle || this.sprites.attack) : null;
        if (sheet) {
            const numFrames = Math.floor(sheet.width / this.spriteSize);
            const frame = this.frameIndex % Math.max(1, numFrames);
            const sx = frame * this.spriteSize;
            renderer.drawSprite(
                sheet, sx, 0, this.spriteSize, this.spriteSize,
                this.x, this.y, this.spriteSize, this.spriteSize,
                !this.facingRight
            );
        } else {
            // Fallback: large colored rectangle with pattern
            renderer.drawRect(this.x, this.y, this.width, this.height, this.color);
            renderer.drawRect(this.x + 8, this.y + 8, this.width - 16, this.height - 16, '#000000');
            renderer.drawRect(this.x + 12, this.y + 12, this.width - 24, this.height - 24, this.color);
            // Eyes
            renderer.drawRect(this.x + 16, this.y + 20, 8, 8, '#FFFFFF');
            renderer.drawRect(this.x + 36, this.y + 20, 8, 8, '#FFFFFF');
            renderer.drawRect(this.x + 18, this.y + 22, 4, 4, '#FF0000');
            renderer.drawRect(this.x + 38, this.y + 22, 4, 4, '#FF0000');
        }

        // Vulnerability indicator
        if (this.attackState === 'vulnerable') {
            renderer.drawRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4, 'rgba(255,255,0,0.3)');
        }
    }
}
