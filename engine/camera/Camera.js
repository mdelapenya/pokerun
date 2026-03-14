/**
 * Scrolling camera with smooth lerp following, deadzone, bounds clamping,
 * and screen shake effect.
 */

import { INTERNAL_WIDTH, INTERNAL_HEIGHT } from '../renderer/Renderer.js';

export default class Camera {
    constructor() {
        // Position (top-left corner of the viewport in world coords)
        this.x = 0;
        this.y = 0;

        // Target position (where the camera wants to be)
        this.targetX = 0;
        this.targetY = 0;

        // Smooth follow speed (0 = no follow, 1 = instant snap)
        this.lerpSpeed = 0.1;

        // Viewport size (matches internal render resolution)
        this.viewWidth = INTERNAL_WIDTH;
        this.viewHeight = INTERNAL_HEIGHT;

        // Level bounds
        this.levelWidth = INTERNAL_WIDTH;
        this.levelHeight = INTERNAL_HEIGHT;

        // Deadzone: player can move this many pixels from center before camera follows
        this.deadzoneX = 30;
        this.deadzoneY = 20;

        // Screen shake
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
    }

    /**
     * Set the level bounds for camera clamping.
     * @param {number} width - Level width in pixels.
     * @param {number} height - Level height in pixels.
     */
    setBounds(width, height) {
        this.levelWidth = width;
        this.levelHeight = height;
    }

    /**
     * Immediately snap the camera to center on a position.
     * @param {number} x - World X.
     * @param {number} y - World Y.
     */
    snapTo(x, y) {
        this.x = x - this.viewWidth / 2;
        this.y = y - this.viewHeight / 2;
        this.targetX = this.x;
        this.targetY = this.y;
        this._clamp();
    }

    /**
     * Update the camera to follow a target entity.
     * @param {Entity} target - Entity with x, y, width, height.
     * @param {number} [dt=1] - Delta time.
     */
    follow(target, dt = 1) {
        const centerX = target.x + target.width / 2;
        const centerY = target.y + target.height / 2;

        // Desired camera position (target centered)
        const desiredX = centerX - this.viewWidth / 2;
        const desiredY = centerY - this.viewHeight / 2;

        // Deadzone: only move if target is outside the deadzone
        const currentCenterX = this.targetX + this.viewWidth / 2;
        const currentCenterY = this.targetY + this.viewHeight / 2;

        const diffX = centerX - currentCenterX;
        const diffY = centerY - currentCenterY;

        if (Math.abs(diffX) > this.deadzoneX) {
            this.targetX = desiredX;
        }
        if (Math.abs(diffY) > this.deadzoneY) {
            this.targetY = desiredY;
        }

        // Lerp toward target
        const speed = this.lerpSpeed * dt;
        this.x += (this.targetX - this.x) * speed;
        this.y += (this.targetY - this.y) * speed;

        // Clamp to level bounds
        this._clamp();

        // Apply screen shake
        this._updateShake(dt);
    }

    /**
     * Trigger a screen shake effect.
     * @param {number} intensity - Max pixel offset (e.g. 4).
     * @param {number} duration - Duration in frames (e.g. 15).
     */
    shake(intensity = 4, duration = 15) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
        this.shakeTimer = duration;
    }

    /**
     * Get the final camera position including shake offset.
     * @returns {{ x: number, y: number }}
     */
    getPosition() {
        return {
            x: Math.round(this.x + this.shakeOffsetX),
            y: Math.round(this.y + this.shakeOffsetY),
        };
    }

    /**
     * Apply the camera transform to a renderer.
     * @param {Renderer} renderer
     */
    applyTo(renderer) {
        const pos = this.getPosition();
        renderer.setCamera(pos.x, pos.y);
    }

    // ─── Internal ──────────────────────────────────────────────────

    /**
     * Clamp camera position within level bounds.
     */
    _clamp() {
        const maxX = Math.max(0, this.levelWidth - this.viewWidth);
        const maxY = Math.max(0, this.levelHeight - this.viewHeight);

        this.x = Math.max(0, Math.min(this.x, maxX));
        this.y = Math.max(0, Math.min(this.y, maxY));
        this.targetX = Math.max(0, Math.min(this.targetX, maxX));
        this.targetY = Math.max(0, Math.min(this.targetY, maxY));
    }

    /**
     * Update the screen shake effect.
     * @param {number} dt
     */
    _updateShake(dt) {
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            const ratio = this.shakeTimer / this.shakeDuration;
            const magnitude = this.shakeIntensity * ratio;
            this.shakeOffsetX = (Math.random() * 2 - 1) * magnitude;
            this.shakeOffsetY = (Math.random() * 2 - 1) * magnitude;
        } else {
            this.shakeOffsetX = 0;
            this.shakeOffsetY = 0;
        }
    }
}
