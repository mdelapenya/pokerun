/**
 * UI system for HUD, menus, dialog boxes, transitions, and boss health bars.
 * Draws directly on the renderer's internal buffer (screen coordinates, no camera offset).
 */

import { INTERNAL_WIDTH, INTERNAL_HEIGHT } from '../renderer/Renderer.js';

export default class UI {
    constructor() {
        // Screen transition
        this.fadeAlpha = 0;          // 0 = fully visible, 1 = fully black
        this.fadeTarget = 0;
        this.fadeSpeed = 0.03;
        this.fadeDone = true;

        // Dialog box
        this.dialogText = '';
        this.dialogVisible = false;
        this.dialogCharIndex = 0;    // Typewriter progress
        this.dialogCharTimer = 0;
        this.dialogCharSpeed = 2;    // Frames per character

        // HUD flash effect
        this.healthFlash = 0;
    }

    // ─── HUD ──────────────────────────────────────────────────────

    /**
     * Draw the in-game HUD: hearts, score, world/level.
     * @param {Renderer} renderer
     * @param {object} data
     * @param {number} data.health
     * @param {number} data.maxHealth
     * @param {number} data.score
     * @param {string} data.worldName
     */
    drawHUD(renderer, { health, maxHealth, score, coins, lives, worldName }) {
        const startX = 4;
        const startY = 4;
        const ctx = renderer.ctx;

        // Hearts (pixel art heart shape)
        const heartSpacing = 11;
        for (let i = 0; i < maxHealth; i++) {
            const x = startX + i * heartSpacing;
            const filled = i < health;
            const flash = filled && this.healthFlash > 0 && Math.floor(this.healthFlash * 4) % 2 === 0;

            if (filled) {
                const c = flash ? '#ffffff' : '#ff3333';
                const h = flash ? '#ffaaaa' : '#ff8888';
                // Heart shape: two bumps on top, pointed bottom
                ctx.fillStyle = c;
                ctx.fillRect(x + 1, startY, 2, 1);     // left bump
                ctx.fillRect(x + 5, startY, 2, 1);     // right bump
                ctx.fillRect(x, startY + 1, 4, 1);     // left top
                ctx.fillRect(x + 4, startY + 1, 4, 1); // right top
                ctx.fillRect(x, startY + 2, 8, 1);     // full width
                ctx.fillRect(x + 1, startY + 3, 6, 1); // narrowing
                ctx.fillRect(x + 2, startY + 4, 4, 1);
                ctx.fillRect(x + 3, startY + 5, 2, 1); // point
                // Highlight
                ctx.fillStyle = h;
                ctx.fillRect(x + 1, startY + 1, 2, 1);
                ctx.fillRect(x + 1, startY + 2, 1, 1);
            } else {
                // Empty heart outline
                ctx.fillStyle = '#444444';
                ctx.fillRect(x + 1, startY, 2, 1);
                ctx.fillRect(x + 5, startY, 2, 1);
                ctx.fillRect(x, startY + 1, 1, 1);
                ctx.fillRect(x + 3, startY + 1, 2, 1);
                ctx.fillRect(x + 7, startY + 1, 1, 1);
                ctx.fillRect(x, startY + 2, 1, 1);
                ctx.fillRect(x + 7, startY + 2, 1, 1);
                ctx.fillRect(x + 1, startY + 3, 1, 1);
                ctx.fillRect(x + 6, startY + 3, 1, 1);
                ctx.fillRect(x + 2, startY + 4, 1, 1);
                ctx.fillRect(x + 5, startY + 4, 1, 1);
                ctx.fillRect(x + 3, startY + 5, 2, 1);
            }
        }

        // Lives (next to hearts)
        const livesX = startX + maxHealth * heartSpacing + 4;
        ctx.fillStyle = '#FFD700';
        // Small player icon
        ctx.fillRect(livesX, startY + 1, 5, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(livesX + 3, startY + 2, 1, 1);
        renderer.drawText(`x${lives || 0}`, livesX + 7, startY, '#FFD700', 7, 'left');

        // Coin with sprite
        const coinX = livesX + 28;
        this._drawCoinIcon(ctx, coinX, startY);
        renderer.drawText(`x${coins || 0}`, coinX + 10, startY, '#FFD700', 7, 'left');

        // Score
        renderer.drawText(`${score}`, INTERNAL_WIDTH - 4, 4, '#ffffff', 8, 'right');

        // World name
        renderer.drawText(worldName || '', INTERNAL_WIDTH / 2, 4, '#aaaaaa', 7, 'center');

        // Tick health flash
        if (this.healthFlash > 0) {
            this.healthFlash -= 0.05;
        }
    }

    /**
     * Trigger a health flash effect (call when player takes damage).
     */
    flashHealth() {
        this.healthFlash = 1;
    }

    // ─── Boss health bar ──────────────────────────────────────────

    /**
     * Draw a boss health bar at the top of the screen.
     * @param {Renderer} renderer
     * @param {string} name - Boss name.
     * @param {number} health
     * @param {number} maxHealth
     */
    drawBossHealthBar(renderer, name, health, maxHealth) {
        const barWidth = 200;
        const barHeight = 6;
        const x = (INTERNAL_WIDTH - barWidth) / 2;
        const y = 16;

        renderer.drawText(name, INTERNAL_WIDTH / 2, 8, '#ff4444', 7, 'center');
        renderer.drawHealthBar(x, y, barWidth, barHeight, health / maxHealth, '#ff4444', '#222222');
    }

    // ─── Menus ────────────────────────────────────────────────────

    /**
     * Draw a generic menu screen.
     * @param {Renderer} renderer
     * @param {string} title
     * @param {string[]} options
     * @param {number} selectedIndex
     * @param {string} [subtitle='']
     */
    drawMenu(renderer, title, options, selectedIndex, subtitle = '') {
        // Dim background
        renderer.drawScreenRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, 'rgba(0,0,0,0.7)');

        // Title
        renderer.drawText(title, INTERNAL_WIDTH / 2, 60, '#ffffff', 12, 'center');

        // Subtitle
        if (subtitle) {
            renderer.drawText(subtitle, INTERNAL_WIDTH / 2, 80, '#888888', 7, 'center');
        }

        // Options
        const startY = 110;
        const spacing = 18;
        for (let i = 0; i < options.length; i++) {
            const y = startY + i * spacing;
            const selected = i === selectedIndex;
            const color = selected ? '#ffff00' : '#aaaaaa';
            const prefix = selected ? '> ' : '  ';
            renderer.drawText(prefix + options[i], INTERNAL_WIDTH / 2, y, color, 8, 'center');
        }
    }

    /**
     * Draw the pause overlay.
     * @param {Renderer} renderer
     */
    drawPauseScreen(renderer) {
        renderer.drawScreenRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, 'rgba(0,0,0,0.5)');
        renderer.drawText('PAUSED', INTERNAL_WIDTH / 2, INTERNAL_HEIGHT / 2 - 10, '#ffffff', 12, 'center');
        renderer.drawText('Press ESC or ENTER to resume', INTERNAL_WIDTH / 2, INTERNAL_HEIGHT / 2 + 10, '#888888', 7, 'center');
    }

    /**
     * Draw the game over screen.
     * @param {Renderer} renderer
     * @param {number} score
     */
    drawGameOverScreen(renderer, score, lives) {
        renderer.drawScreenRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, 'rgba(0,0,0,0.8)');
        renderer.drawText('GAME OVER', INTERNAL_WIDTH / 2, 90, '#ff3333', 14, 'center');
        renderer.drawText(`Score: ${score}`, INTERNAL_WIDTH / 2, 120, '#ffffff', 8, 'center');
        if (lives !== undefined && lives > 0) {
            renderer.drawText(`Lives remaining: ${lives}`, INTERNAL_WIDTH / 2, 140, '#FFD700', 7, 'center');
            renderer.drawText('Press ENTER to retry', INTERNAL_WIDTH / 2, 170, '#888888', 7, 'center');
        } else {
            renderer.drawText('No lives remaining!', INTERNAL_WIDTH / 2, 140, '#ff6666', 7, 'center');
            renderer.drawText('Press ENTER to start over', INTERNAL_WIDTH / 2, 170, '#888888', 7, 'center');
        }
    }

    /**
     * Draw the victory screen.
     * @param {Renderer} renderer
     * @param {string} worldName
     */
    drawVictoryScreen(renderer, worldName) {
        renderer.drawScreenRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, 'rgba(0,0,0,0.6)');
        renderer.drawText('VICTORY!', INTERNAL_WIDTH / 2, 90, '#ffdd00', 14, 'center');
        renderer.drawText(`${worldName} Complete`, INTERNAL_WIDTH / 2, 120, '#ffffff', 8, 'center');
        renderer.drawText('Press ENTER to continue', INTERNAL_WIDTH / 2, 160, '#888888', 7, 'center');
    }

    // ─── Dialog box ───────────────────────────────────────────────

    /**
     * Show a dialog box with typewriter text.
     * @param {string} text
     */
    showDialog(text) {
        this.dialogText = text;
        this.dialogVisible = true;
        this.dialogCharIndex = 0;
        this.dialogCharTimer = 0;
    }

    /**
     * Skip to end of typewriter, or close dialog if already done.
     * @returns {boolean} True if dialog was closed.
     */
    advanceDialog() {
        if (!this.dialogVisible) return false;

        if (this.dialogCharIndex < this.dialogText.length) {
            this.dialogCharIndex = this.dialogText.length;
            return false;
        }
        this.dialogVisible = false;
        return true;
    }

    /**
     * Update dialog typewriter.
     * @param {number} dt
     */
    updateDialog(dt) {
        if (!this.dialogVisible) return;
        if (this.dialogCharIndex >= this.dialogText.length) return;

        this.dialogCharTimer += dt;
        if (this.dialogCharTimer >= this.dialogCharSpeed) {
            this.dialogCharTimer -= this.dialogCharSpeed;
            this.dialogCharIndex++;
        }
    }

    /**
     * Draw the dialog box.
     * @param {Renderer} renderer
     */
    drawDialog(renderer) {
        if (!this.dialogVisible) return;

        const boxX = 16;
        const boxY = INTERNAL_HEIGHT - 60;
        const boxW = INTERNAL_WIDTH - 32;
        const boxH = 48;

        // Box background
        renderer.drawScreenRect(boxX, boxY, boxW, boxH, 'rgba(0,0,0,0.85)');
        // Border
        renderer.ctx.strokeStyle = '#ffffff';
        renderer.ctx.lineWidth = 1;
        renderer.ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Text (with word wrap)
        const visibleText = this.dialogText.substring(0, this.dialogCharIndex);
        const maxCharsPerLine = Math.floor((boxW - 12) / 5); // rough estimate at 7px font
        const lines = this._wrapText(visibleText, maxCharsPerLine);

        for (let i = 0; i < Math.min(lines.length, 3); i++) {
            renderer.drawText(lines[i], boxX + 6, boxY + 6 + i * 12, '#ffffff', 7, 'left');
        }

        // Blinking cursor when fully displayed
        if (this.dialogCharIndex >= this.dialogText.length) {
            const blink = Math.floor(Date.now() / 400) % 2 === 0;
            if (blink) {
                renderer.drawText('v', boxX + boxW - 12, boxY + boxH - 12, '#ffffff', 7, 'left');
            }
        }
    }

    // ─── Screen transitions ───────────────────────────────────────

    /**
     * Start a fade to black.
     * @param {function} [onComplete] - Called when fully faded.
     */
    fadeOut(onComplete = null) {
        this.fadeTarget = 1;
        this.fadeDone = false;
        this._fadeCallback = onComplete;
    }

    /**
     * Start a fade from black.
     * @param {function} [onComplete] - Called when fully visible.
     */
    fadeIn(onComplete = null) {
        this.fadeTarget = 0;
        this.fadeDone = false;
        this._fadeCallback = onComplete;
    }

    /**
     * Update the fade effect.
     * @param {number} dt
     */
    updateFade(dt) {
        if (this.fadeDone) return;

        if (this.fadeAlpha < this.fadeTarget) {
            this.fadeAlpha = Math.min(this.fadeTarget, this.fadeAlpha + this.fadeSpeed * dt);
        } else if (this.fadeAlpha > this.fadeTarget) {
            this.fadeAlpha = Math.max(this.fadeTarget, this.fadeAlpha - this.fadeSpeed * dt);
        }

        if (Math.abs(this.fadeAlpha - this.fadeTarget) < 0.01) {
            this.fadeAlpha = this.fadeTarget;
            this.fadeDone = true;
            if (this._fadeCallback) {
                this._fadeCallback();
                this._fadeCallback = null;
            }
        }
    }

    /**
     * Draw the fade overlay.
     * @param {Renderer} renderer
     */
    drawFade(renderer) {
        if (this.fadeAlpha <= 0) return;
        renderer.setAlpha(this.fadeAlpha);
        renderer.drawScreenRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, '#000000');
        renderer.resetAlpha();
    }

    // ─── Helpers ──────────────────────────────────────────────────

    /**
     * Basic word wrap.
     * @param {string} text
     * @param {number} maxChars
     * @returns {string[]}
     */
    _wrapText(text, maxChars) {
        const words = text.split(' ');
        const lines = [];
        let line = '';

        for (const word of words) {
            if (line.length + word.length + 1 > maxChars && line.length > 0) {
                lines.push(line);
                line = word;
            } else {
                line = line ? line + ' ' + word : word;
            }
        }
        if (line) lines.push(line);
        return lines;
    }

    /**
     * Draw a pixel-art coin icon at screen coords.
     */
    _drawCoinIcon(ctx, x, y) {
        // Outer circle
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x + 2, y, 4, 1);
        ctx.fillRect(x + 1, y + 1, 6, 1);
        ctx.fillRect(x, y + 2, 8, 1);
        ctx.fillRect(x, y + 3, 8, 1);
        ctx.fillRect(x, y + 4, 8, 1);
        ctx.fillRect(x + 1, y + 5, 6, 1);
        ctx.fillRect(x + 2, y + 6, 4, 1);
        // Highlight
        ctx.fillStyle = '#FFF176';
        ctx.fillRect(x + 2, y + 1, 2, 1);
        ctx.fillRect(x + 1, y + 2, 2, 1);
        ctx.fillRect(x + 1, y + 3, 1, 1);
        // Dollar sign
        ctx.fillStyle = '#C8A600';
        ctx.fillRect(x + 3, y + 1, 2, 1);
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.fillRect(x + 3, y + 3, 2, 1);
        ctx.fillRect(x + 5, y + 4, 1, 1);
        ctx.fillRect(x + 3, y + 5, 2, 1);
    }
}
