/**
 * Audio system using the Web Audio API.
 * Procedurally generates retro-style sound effects -- no external files needed.
 */

export default class Audio {
    constructor() {
        /** @type {AudioContext|null} */
        this.ctx = null;

        /** Master gain node. */
        this.masterGain = null;

        /** Volume level 0..1. */
        this.volume = 0.5;

        /** Mute state. */
        this.muted = false;

        // Lazy-init on first user interaction (autoplay policy)
        this._initialized = false;
    }

    /**
     * Initialize the AudioContext. Must be called from a user gesture.
     */
    init() {
        if (this._initialized) return;

        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.ctx.destination);
            this._initialized = true;
        } catch (e) {
            console.warn('Web Audio API not available:', e);
        }
    }

    /**
     * Ensure context is running (resume if suspended by autoplay policy).
     */
    _ensureRunning() {
        if (!this._initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    /**
     * Set master volume.
     * @param {number} v - 0..1.
     */
    setVolume(v) {
        this.volume = Math.max(0, Math.min(1, v));
        if (this.masterGain) {
            this.masterGain.gain.value = this.muted ? 0 : this.volume;
        }
    }

    /**
     * Toggle mute.
     * @returns {boolean} New muted state.
     */
    toggleMute() {
        this.muted = !this.muted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.muted ? 0 : this.volume;
        }
        return this.muted;
    }

    /**
     * Play a named sound effect.
     * @param {string} name - One of: jump, attack, hit, collect, boss_hit, victory, death, menu_select.
     */
    play(name) {
        this._ensureRunning();
        if (!this.ctx || this.muted) return;

        const fn = this._effects[name];
        if (fn) {
            fn.call(this);
        }
    }

    // ─── Sound effect generators ──────────────────────────────────

    /** @private */
    get _effects() {
        return {
            jump: this._jump,
            attack: this._attack,
            hit: this._hit,
            collect: this._collect,
            boss_hit: this._bossHit,
            victory: this._victory,
            death: this._death,
            menu_select: this._menuSelect,
        };
    }

    /**
     * Helper: create an oscillator connected to master gain.
     * @param {string} type - 'sine', 'square', 'sawtooth', 'triangle'.
     * @param {number} freq - Starting frequency.
     * @param {number} duration - Seconds.
     * @param {number} [volume=0.3] - Gain for this sound.
     * @returns {{ osc: OscillatorNode, gain: GainNode }}
     */
    _tone(type, freq, duration, volume = 0.3) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = volume;
        osc.connect(gain);
        gain.connect(this.masterGain);
        const now = this.ctx.currentTime;
        osc.start(now);
        osc.stop(now + duration);
        return { osc, gain, now };
    }

    /**
     * Helper: noise burst.
     * @param {number} duration - Seconds.
     * @param {number} [volume=0.2]
     * @returns {{ source: AudioBufferSourceNode, gain: GainNode }}
     */
    _noise(duration, volume = 0.2) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(this.masterGain);
        const now = this.ctx.currentTime;
        source.start(now);
        source.stop(now + duration);
        return { source, gain, now };
    }

    /** Jump: short rising square tone. */
    _jump() {
        const { osc, gain, now } = this._tone('square', 250, 0.15, 0.2);
        osc.frequency.linearRampToValueAtTime(500, now + 0.1);
        gain.gain.linearRampToValueAtTime(0, now + 0.15);
    }

    /** Attack: quick noise burst with pitch. */
    _attack() {
        const { gain: ng, now: nn } = this._noise(0.08, 0.15);
        ng.gain.linearRampToValueAtTime(0, nn + 0.08);
        const { osc, gain, now } = this._tone('sawtooth', 300, 0.1, 0.15);
        osc.frequency.linearRampToValueAtTime(100, now + 0.1);
        gain.gain.linearRampToValueAtTime(0, now + 0.1);
    }

    /** Hit: low thump. */
    _hit() {
        const { osc, gain, now } = this._tone('sine', 150, 0.2, 0.3);
        osc.frequency.linearRampToValueAtTime(50, now + 0.15);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
    }

    /** Collect: happy two-note chime. */
    _collect() {
        const { osc: o1, gain: g1, now: n1 } = this._tone('square', 600, 0.15, 0.15);
        g1.gain.linearRampToValueAtTime(0, n1 + 0.15);
        // Second note slightly delayed
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o2.type = 'square';
        o2.frequency.value = 800;
        g2.gain.value = 0.15;
        o2.connect(g2);
        g2.connect(this.masterGain);
        o2.start(n1 + 0.1);
        o2.stop(n1 + 0.25);
        g2.gain.setValueAtTime(0.15, n1 + 0.1);
        g2.gain.linearRampToValueAtTime(0, n1 + 0.25);
    }

    /** Boss hit: heavy impact. */
    _bossHit() {
        const { osc, gain, now } = this._tone('sine', 100, 0.3, 0.4);
        osc.frequency.linearRampToValueAtTime(30, now + 0.25);
        gain.gain.linearRampToValueAtTime(0, now + 0.3);
        const { gain: ng, now: nn } = this._noise(0.15, 0.25);
        ng.gain.linearRampToValueAtTime(0, nn + 0.15);
    }

    /** Victory: ascending arpeggio. */
    _victory() {
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            const start = i * 0.12;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            gain.gain.value = 0;
            osc.connect(gain);
            gain.connect(this.masterGain);
            const now = this.ctx.currentTime;
            osc.start(now + start);
            osc.stop(now + start + 0.2);
            gain.gain.setValueAtTime(0.2, now + start);
            gain.gain.linearRampToValueAtTime(0, now + start + 0.2);
        });
    }

    /** Death: descending tone. */
    _death() {
        const { osc, gain, now } = this._tone('square', 400, 0.5, 0.25);
        osc.frequency.linearRampToValueAtTime(80, now + 0.4);
        gain.gain.linearRampToValueAtTime(0, now + 0.5);
    }

    /** Menu select: short click. */
    _menuSelect() {
        const { osc, gain, now } = this._tone('square', 800, 0.05, 0.15);
        gain.gain.linearRampToValueAtTime(0, now + 0.05);
    }
}
