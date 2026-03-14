/**
 * Sprite animation system.
 * Supports frame-based animations from horizontal sprite strips,
 * looping vs one-shot modes, and direction flipping.
 */

/**
 * A single animation definition.
 */
export class Animation {
    /**
     * @param {object} config
     * @param {string} config.name - Animation name (e.g. 'idle', 'run').
     * @param {number} config.frameWidth - Width of one frame in the spritesheet.
     * @param {number} config.frameHeight - Height of one frame in the spritesheet.
     * @param {number} config.frameCount - Number of frames.
     * @param {number} config.frameDuration - Ticks per frame (e.g. 8 = 8 game frames per anim frame).
     * @param {number} [config.row=0] - Row in the spritesheet (for multi-row sheets).
     * @param {number} [config.startFrame=0] - First frame index in the strip.
     * @param {boolean} [config.loop=true] - Whether to loop.
     */
    constructor({
        name,
        frameWidth,
        frameHeight,
        frameCount,
        frameDuration,
        row = 0,
        startFrame = 0,
        loop = true,
    }) {
        this.name = name;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.frameCount = frameCount;
        this.frameDuration = frameDuration;
        this.row = row;
        this.startFrame = startFrame;
        this.loop = loop;
    }

    /**
     * Get the source rect for a given frame index.
     * @param {number} frameIndex - 0-based index within this animation.
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    getFrame(frameIndex) {
        const clampedIndex = Math.min(frameIndex, this.frameCount - 1);
        return {
            x: (this.startFrame + clampedIndex) * this.frameWidth,
            y: this.row * this.frameHeight,
            width: this.frameWidth,
            height: this.frameHeight,
        };
    }
}

/**
 * Controls which animation is playing and advances frames.
 */
export default class AnimationController {
    constructor() {
        /** @type {Map<string, Animation>} */
        this.animations = new Map();

        /** @type {Animation|null} */
        this.current = null;

        /** Current frame index within the animation. */
        this.frameIndex = 0;

        /** Tick counter for frame timing. */
        this.timer = 0;

        /** True when a one-shot animation has finished. */
        this.finished = false;

        /** Callback fired when a one-shot animation finishes. */
        this.onFinish = null;
    }

    /**
     * Register an animation.
     * @param {Animation} animation
     * @returns {this}
     */
    add(animation) {
        this.animations.set(animation.name, animation);
        if (!this.current) {
            this.current = animation;
        }
        return this;
    }

    /**
     * Convenience: add multiple animations from a config array.
     * @param {object[]} configs - Array of Animation constructor configs.
     * @returns {this}
     */
    addMany(configs) {
        for (const cfg of configs) {
            this.add(new Animation(cfg));
        }
        return this;
    }

    /**
     * Switch to a named animation. Resets frame counter if different.
     * @param {string} name
     * @param {boolean} [force=false] - Restart even if already playing.
     */
    play(name, force = false) {
        const anim = this.animations.get(name);
        if (!anim) return;

        if (this.current === anim && !force && !this.finished) return;

        this.current = anim;
        this.frameIndex = 0;
        this.timer = 0;
        this.finished = false;
    }

    /**
     * Advance the animation clock.
     * @param {number} dt - Delta time (1 = one frame).
     */
    update(dt = 1) {
        if (!this.current || this.finished) return;

        this.timer += dt;

        if (this.timer >= this.current.frameDuration) {
            this.timer -= this.current.frameDuration;
            this.frameIndex++;

            if (this.frameIndex >= this.current.frameCount) {
                if (this.current.loop) {
                    this.frameIndex = 0;
                } else {
                    this.frameIndex = this.current.frameCount - 1;
                    this.finished = true;
                    if (this.onFinish) {
                        this.onFinish(this.current.name);
                    }
                }
            }
        }
    }

    /**
     * Get the current frame source rect.
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    getCurrentFrame() {
        if (!this.current) {
            return { x: 0, y: 0, width: 16, height: 16 };
        }
        return this.current.getFrame(this.frameIndex);
    }

    /**
     * Get the name of the currently playing animation.
     * @returns {string|null}
     */
    getCurrentName() {
        return this.current ? this.current.name : null;
    }

    /**
     * Check if the current animation has finished (one-shot).
     * @returns {boolean}
     */
    isFinished() {
        return this.finished;
    }
}
