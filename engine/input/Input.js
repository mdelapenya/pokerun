/**
 * Input handler for keyboard and basic gamepad.
 * justPressed events fire for exactly one update cycle, then are cleared.
 */

const DEFAULT_KEY_MAP = {
    'ArrowLeft':  'left',
    'ArrowRight': 'right',
    'ArrowUp':    'jump',
    'ArrowDown':  'down',
    'Space':      'attack',
    'KeyZ':       'attack',
    'KeyX':       'jump',
    'KeyA':       'left',
    'KeyD':       'right',
    'KeyW':       'jump',
    'KeyS':       'down',
    'Enter':      'confirm',
    'Escape':     'pause',
    'KeyP':       'pause',
    'KeyM':       'mute',
};

export default class Input {
    constructor(keyMap = DEFAULT_KEY_MAP) {
        this.keyMap = keyMap;

        // Current frame state (read by game logic)
        this.pressed = new Set();
        this.justPressed = new Set();
        this.released = new Set();

        // Raw key state
        this._keysDown = new Set();

        // Gamepad
        this._gamepadPressed = new Set();
        this._gamepadPrevPressed = new Set();

        this._onKeyDown = this._onKeyDown.bind(this);
        this._onKeyUp = this._onKeyUp.bind(this);

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
    }

    /**
     * Call at the END of each frame to clear edge-triggered state.
     */
    update() {
        this.justPressed.clear();
        this.released.clear();
        this._justPressedConsumed = false;
        this._pollGamepad();
    }

    isPressed(action) {
        return this.pressed.has(action);
    }

    isJustPressed(action) {
        return this.justPressed.has(action);
    }

    isReleased(action) {
        return this.released.has(action);
    }

    /**
     * Remove an action from justPressed so it won't trigger again
     * in subsequent _update calls within the same frame.
     */
    consume(action) {
        this.justPressed.delete(action);
    }

    destroy() {
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup', this._onKeyUp);
    }

    // ─── Keyboard ───────────────────────────────────────────────

    _onKeyDown(e) {
        const action = this.keyMap[e.code];
        if (!action) return;
        e.preventDefault();

        if (!this._keysDown.has(e.code)) {
            this._keysDown.add(e.code);
            this.justPressed.add(action);
        }
        this.pressed.add(action);
    }

    _onKeyUp(e) {
        const action = this.keyMap[e.code];
        if (!action) return;
        e.preventDefault();

        this._keysDown.delete(e.code);

        const stillHeld = [...this._keysDown].some(
            (code) => this.keyMap[code] === action
        );
        if (!stillHeld) {
            this.pressed.delete(action);
            this.released.add(action);
        }
    }

    // ─── Gamepad ────────────────────────────────────────────────

    static GAMEPAD_MAP = {
        0:  'jump',
        1:  'attack',
        2:  'attack',
        3:  'confirm',
        9:  'pause',
        12: 'jump',
        13: 'down',
        14: 'left',
        15: 'right',
    };

    _pollGamepad() {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gamepads[0];
        if (!gp) return;

        this._gamepadPrevPressed = new Set(this._gamepadPressed);
        this._gamepadPressed.clear();

        for (let i = 0; i < gp.buttons.length; i++) {
            if (gp.buttons[i].pressed) {
                const action = Input.GAMEPAD_MAP[i];
                if (action) {
                    this._gamepadPressed.add(action);
                    this.pressed.add(action);
                    if (!this._gamepadPrevPressed.has(action)) {
                        this.justPressed.add(action);
                    }
                }
            }
        }

        if (gp.axes[0] < -0.3) {
            this._gamepadPressed.add('left');
            this.pressed.add('left');
        } else if (gp.axes[0] > 0.3) {
            this._gamepadPressed.add('right');
            this.pressed.add('right');
        }

        for (const action of this._gamepadPrevPressed) {
            if (!this._gamepadPressed.has(action) && !this._keysDown.size) {
                this.pressed.delete(action);
                this.released.add(action);
            }
        }
    }
}
