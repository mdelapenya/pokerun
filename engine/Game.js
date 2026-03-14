/**
 * Main Game class -- orchestrates the game loop, state machine, and all engine modules.
 *
 * Game states:
 *   CHARACTER_SELECT -> WORLD_MAP -> PLAYING <-> BOSS_FIGHT
 *                                       |           |
 *                                    PAUSED      PAUSED
 *                                       |           |
 *                                   GAME_OVER    VICTORY
 */

import Renderer, { INTERNAL_WIDTH, INTERNAL_HEIGHT } from './renderer/Renderer.js';
import Physics from './physics/Physics.js';
import Collision from './collision/Collision.js';
import Camera from './camera/Camera.js';
import Input from './input/Input.js';
import Audio from './audio/Audio.js';
import UI from './ui/UI.js';
import LevelLoader from './LevelLoader.js';

// ─── Game States ───────────────────────────────────────────────
export const GameState = Object.freeze({
    MENU:             'MENU',
    CHARACTER_SELECT: 'CHARACTER_SELECT',
    WORLD_MAP:        'WORLD_MAP',
    PLAYING:          'PLAYING',
    BOSS_FIGHT:       'BOSS_FIGHT',
    PAUSED:           'PAUSED',
    GAME_OVER:        'GAME_OVER',
    VICTORY:          'VICTORY',
});

export default class Game {
    /**
     * @param {HTMLCanvasElement} canvas - The display canvas element.
     */
    constructor(canvas) {
        // Core engine modules
        this.renderer = new Renderer(canvas);
        this.physics = new Physics();
        this.collision = new Collision(16);
        this.camera = new Camera();
        this.input = new Input();
        this.audio = new Audio();
        this.ui = new UI();
        this.levelLoader = new LevelLoader();

        // State machine
        this.state = GameState.MENU;
        this.previousState = null; // For returning from pause

        // Timing
        this.lastTime = 0;
        this.accumulator = 0;
        this.fixedStep = 1000 / 60; // 60 fps target
        this.running = false;

        // Game data
        this.score = 0;
        this.coins = 0;
        this.lives = 3;
        this.currentLevel = null;
        this.currentWorldName = '';

        // Entity lists (populated by game-specific code)
        this.player = null;
        this.enemies = [];
        this.projectiles = [];
        this.collectibles = [];
        this.boss = null;

        // Scene callbacks -- override these to wire game-specific logic
        /** @type {function|null} Called each fixed update during PLAYING/BOSS_FIGHT. */
        this.onUpdate = null;
        /** @type {function|null} Called each render frame during PLAYING/BOSS_FIGHT. */
        this.onDraw = null;
        /** @type {function|null} Called when state changes: (newState, oldState) => void. */
        this.onStateChange = null;
        /** @type {function|null} Called on CHARACTER_SELECT update. */
        this.onCharacterSelect = null;
        /** @type {function|null} Called on WORLD_MAP update. */
        this.onWorldMap = null;

        // Bind the loop
        this._loop = this._loop.bind(this);
    }

    // ─── Lifecycle ─────────────────────────────────────────────────

    /**
     * Start the game loop.
     */
    start() {
        this.audio.init();
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this._loop);
    }

    /**
     * Stop the game loop.
     */
    stop() {
        this.running = false;
    }

    /**
     * Change game state.
     * @param {string} newState - One of GameState values.
     */
    setState(newState) {
        const oldState = this.state;
        this.previousState = oldState;
        this.state = newState;
        if (this.onStateChange) {
            this.onStateChange(newState, oldState);
        }
    }

    // ─── Main loop ─────────────────────────────────────────────────

    /**
     * Core game loop driven by requestAnimationFrame.
     * Uses a fixed timestep with accumulator for deterministic physics.
     * @param {number} timestamp
     */
    _loop(timestamp) {
        if (!this.running) return;

        const elapsed = timestamp - this.lastTime;
        this.lastTime = timestamp;

        // Cap elapsed to prevent spiral of death
        this.accumulator += Math.min(elapsed, 200);

        // Run exactly one update per frame (not tied to accumulator).
        // This ensures input is always processed once per frame and
        // the game runs at display refresh rate.
        this._update(1);

        // Render
        this._draw();

        // Clear edge-triggered input for next frame
        this.input.update();

        requestAnimationFrame(this._loop);
    }

    // ─── Update ────────────────────────────────────────────────────

    /**
     * Fixed-step update dispatch.
     * @param {number} dt - Always 1 (one frame).
     */
    _update(dt) {
        // Global: mute toggle
        if (this.input.isJustPressed('mute')) {
            this.audio.toggleMute();
        }

        // UI fade
        this.ui.updateFade(dt);

        switch (this.state) {
            case GameState.MENU:
                this._updateMenu(dt);
                break;

            case GameState.CHARACTER_SELECT:
                if (this.onCharacterSelect) {
                    this.onCharacterSelect(dt, this);
                }
                break;

            case GameState.WORLD_MAP:
                if (this.onWorldMap) {
                    this.onWorldMap(dt, this);
                }
                break;

            case GameState.PLAYING:
            case GameState.BOSS_FIGHT:
                this._updatePlaying(dt);
                break;

            case GameState.PAUSED:
                this._updatePaused(dt);
                break;

            case GameState.GAME_OVER:
                this._updateGameOver(dt);
                break;

            case GameState.VICTORY:
                this._updateVictory(dt);
                break;
        }
    }

    _updateMenu(dt) {
        // Menu selection is handled by onMenuSelect callback if set
        if (this.onMenuSelect) {
            this.onMenuSelect(dt, this);
            return;
        }
        if (this.input.isJustPressed('confirm') || this.input.isJustPressed('jump')) {
            this.input.consume('confirm');
            this.input.consume('jump');
            this.audio.play('menu_select');
            this.setState(GameState.CHARACTER_SELECT);
        }
    }

    _updatePlaying(dt) {
        // Pause
        if (this.input.isJustPressed('pause')) {
            this.input.consume('pause');
            this.setState(GameState.PAUSED);
            return;
        }

        // Dialog takes priority
        if (this.ui.dialogVisible) {
            this.ui.updateDialog(dt);
            if (this.input.isJustPressed('confirm') || this.input.isJustPressed('jump')) {
                this.ui.advanceDialog();
            }
            return;
        }

        // Game-specific update hook (processes input BEFORE physics)
        if (this.onUpdate) {
            this.onUpdate(dt, this);
        }

        // Physics for all active entities
        if (this.player && this.player.active) {
            this.physics.applyTo(this.player, dt);
        }
        this.physics.updateAll(this.enemies, dt);

        // Tile collision
        if (this.currentLevel && this.player) {
            this.collision.resolve(
                this.player,
                this.currentLevel.getTile,
                { oneWayRows: this.currentLevel.oneWayRows }
            );

            for (const enemy of this.enemies) {
                if (enemy.active) {
                    this.collision.resolve(enemy, this.currentLevel.getTile);
                }
            }
        }

        // Update projectiles and check tile collisions
        if (this.currentLevel) {
            const ts = this.currentLevel.tileSize;
            const getTile = this.currentLevel.getTile;
            for (const p of this.projectiles) {
                if (!p.active) continue;

                // Step the projectile in small increments to avoid tunneling
                const steps = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy)) / (ts * 0.5)));
                const svx = p.vx * dt / steps;
                const svy = p.vy * dt / steps;
                let destroyed = false;

                for (let s = 0; s < steps && !destroyed; s++) {
                    p.x += svx;
                    p.y += svy;

                    // Check all tile cells the projectile overlaps
                    const left = Math.floor(p.x / ts);
                    const right = Math.floor((p.x + p.width - 1) / ts);
                    const top = Math.floor(p.y / ts);
                    const bottom = Math.floor((p.y + p.height - 1) / ts);

                    for (let row = top; row <= bottom && !destroyed; row++) {
                        for (let col = left; col <= right && !destroyed; col++) {
                            const tile = getTile(col, row);
                            if (tile > 0) {
                                p.destroy();
                                destroyed = true;
                            }
                        }
                    }
                }

                // Tick lifetime (don't double-move since we moved manually above)
                p.lifetime -= dt;
                if (p.lifetime <= 0 && p.active) {
                    p.destroy();
                }

                if (p.animationController) {
                    p.animationController.update(dt);
                }
            }
        } else {
            for (const p of this.projectiles) {
                p.update(dt);
            }
        }
        this.projectiles = this.projectiles.filter((p) => p.active);

        // Projectile collisions
        this.collision.checkAllProjectiles(
            this.projectiles.filter((p) => p.owner === this.player),
            this.enemies
        );
        this.collision.checkAllProjectiles(
            this.projectiles.filter((p) => p.owner !== this.player),
            this.player ? [this.player] : []
        );

        // Update entities (animation, timers)
        if (this.player) this.player.update(dt);
        for (const e of this.enemies) e.update(dt);
        this.enemies = this.enemies.filter((e) => e.active);

        // Camera follow
        if (this.player) {
            this.camera.follow(this.player, dt);
        }

        // Check player death
        if (this.player && !this.player.alive) {
            this.audio.play('death');
            this.setState(GameState.GAME_OVER);
        }

        // Check falling off the level
        if (this.player && this.currentLevel) {
            if (this.player.y > this.currentLevel.heightPixels + 50) {
                this.player.die();
            }
        }
    }

    _updatePaused(dt) {
        if (this.input.isJustPressed('pause') || this.input.isJustPressed('confirm')) {
            this.input.consume('pause');
            this.input.consume('confirm');
            this.setState(this.previousState || GameState.PLAYING);
        }
    }

    _updateGameOver(dt) {
        if (this.input.isJustPressed('confirm')) {
            this.input.consume('confirm');
            this.audio.play('menu_select');
            // Reset will be handled by onStateChange callback
            this.setState(GameState.PLAYING);
        }
    }

    _updateVictory(dt) {
        if (this.input.isJustPressed('confirm')) {
            this.input.consume('confirm');
            this.audio.play('menu_select');
            this.setState(GameState.WORLD_MAP);
        }
    }

    // ─── Draw ──────────────────────────────────────────────────────

    /**
     * Render dispatch.
     */
    _draw() {
        this.renderer.clear('#1a1a2e');

        switch (this.state) {
            case GameState.MENU:
                if (this.onDraw) {
                    this.onDraw(this.state, this);
                } else {
                    this._drawMenu();
                }
                break;

            case GameState.CHARACTER_SELECT:
            case GameState.WORLD_MAP:
                if (this.onDraw) this.onDraw(this.state, this);
                break;

            case GameState.PLAYING:
            case GameState.BOSS_FIGHT:
                this._drawPlaying();
                break;

            case GameState.PAUSED:
                this._drawPlaying();
                this.ui.drawPauseScreen(this.renderer);
                break;

            case GameState.GAME_OVER:
                this._drawPlaying();
                this.ui.drawGameOverScreen(this.renderer, this.score, this.lives - 1);
                break;

            case GameState.VICTORY:
                this._drawPlaying();
                this.ui.drawVictoryScreen(this.renderer, this.currentWorldName);
                break;
        }

        // Fade overlay (always on top)
        this.ui.drawFade(this.renderer);

        // Flush to display canvas
        this.renderer.present();
    }

    _drawMenu() {
        this.renderer.drawText(
            'POKERUN',
            INTERNAL_WIDTH / 2, 80,
            '#ffdd00', 16, 'center'
        );
        this.renderer.drawText(
            'Press ENTER to Start',
            INTERNAL_WIDTH / 2, 160,
            '#888888', 8, 'center'
        );
    }

    _drawPlaying() {
        // Apply camera to renderer
        this.camera.applyTo(this.renderer);

        // Parallax backgrounds
        this.renderer.drawBackgrounds();

        // Tile layers
        if (this.currentLevel) {
            const lvl = this.currentLevel;
            if (this._tilesheet) {
                this.renderer.drawTileMap(
                    lvl.layers.background,
                    this._tilesheet,
                    lvl.tileSize,
                    this._tilesPerRow || 16
                );
                this.renderer.drawTileMap(
                    lvl.layers.main,
                    this._tilesheet,
                    lvl.tileSize,
                    this._tilesPerRow || 16
                );
            } else {
                // Fallback: draw solid tiles as colored rectangles
                this._drawTilesAsRects(lvl.layers.main, lvl.tileSize);
            }
        }

        // Collectibles
        for (const c of this.collectibles) {
            if (c.active) c.draw(this.renderer);
        }

        // Enemies
        for (const e of this.enemies) {
            e.draw(this.renderer);
        }

        // Player
        if (this.player) {
            this.player.draw(this.renderer);
        }

        // Boss
        if (this.boss && this.boss.active) {
            this.boss.draw(this.renderer);
        }

        // Projectiles
        for (const p of this.projectiles) {
            p.draw(this.renderer);
        }

        // Foreground tiles
        if (this.currentLevel && this._tilesheet) {
            this.renderer.drawTileMap(
                this.currentLevel.layers.foreground,
                this._tilesheet,
                this.currentLevel.tileSize,
                this._tilesPerRow || 16
            );
        }

        // Game-specific draw hook
        if (this.onDraw) {
            this.onDraw(this.state, this);
        }

        // HUD (drawn without camera offset)
        this.renderer.setCamera(0, 0);

        if (this.player) {
            this.ui.drawHUD(this.renderer, {
                health: this.player.health,
                maxHealth: this.player.maxHealth,
                score: this.score,
                coins: this.coins || 0,
                lives: this.lives || 0,
                worldName: this.currentWorldName,
            });
        }

        // Boss health bar
        if (this.state === GameState.BOSS_FIGHT && this.boss && this.boss.alive) {
            this.ui.drawBossHealthBar(
                this.renderer,
                this.boss.name || 'BOSS',
                this.boss.health,
                this.boss.maxHealth
            );
        }

        // Dialog
        this.ui.drawDialog(this.renderer);
    }

    /**
     * Fallback tile renderer when no tilesheet is loaded.
     * @param {number[][]} layer
     * @param {number} tileSize
     */
    _drawTilesAsRects(layer, tileSize) {
        const colors = {
            1: '#4a7a3f', // ground top (green)
            2: '#6b5a3f', // ground fill (dark brown)
            3: '#3a5a7f', // platform (blue)
            4: '#5a5a5a', // wall (gray)
            5: '#aa3333', // spike (red)
            6: '#2a4a2a', // decoration (dark green, subtle)
            8: '#2a4a6a', // water (dark blue)
            9: '#8a3a1a', // lava (dark red-orange)
        };

        const cam = this.camera.getPosition();
        const startCol = Math.max(0, Math.floor(cam.x / tileSize));
        const endCol = Math.min(
            layer[0] ? layer[0].length : 0,
            Math.ceil((cam.x + INTERNAL_WIDTH) / tileSize) + 1
        );
        const startRow = Math.max(0, Math.floor(cam.y / tileSize));
        const endRow = Math.min(
            layer.length,
            Math.ceil((cam.y + INTERNAL_HEIGHT) / tileSize) + 1
        );

        for (let row = startRow; row < endRow; row++) {
            if (!layer[row]) continue;
            for (let col = startCol; col < endCol; col++) {
                const tile = layer[row][col];
                if (!tile) continue;
                const color = colors[tile] || '#555555';
                this.renderer.drawRect(
                    col * tileSize,
                    row * tileSize,
                    tileSize,
                    tileSize,
                    color
                );
            }
        }
    }

    // ─── Level management ──────────────────────────────────────────

    /**
     * Load and initialize a level.
     * @param {string|object} levelData - URL string or raw level JSON object.
     */
    async loadLevel(levelData) {
        let level;
        if (typeof levelData === 'string') {
            level = await this.levelLoader.load(levelData);
        } else {
            level = this.levelLoader.parse(levelData);
        }

        this.currentLevel = level;
        this.camera.setBounds(level.widthPixels, level.heightPixels);
        this.collision.tileSize = level.tileSize;

        // Reset entity lists
        this.enemies = [];
        this.projectiles = [];
        this.collectibles = [];
        this.boss = null;

        return level;
    }

    /**
     * Set the tilesheet image for rendering.
     * @param {HTMLImageElement} image
     * @param {number} tilesPerRow
     */
    setTilesheet(image, tilesPerRow = 16) {
        this._tilesheet = image;
        this._tilesPerRow = tilesPerRow;
    }

    // ─── Helpers ──────────────────────────────────────────────────

    /**
     * Spawn a projectile and add it to the active list.
     * @param {Projectile} projectile
     */
    spawnProjectile(projectile) {
        this.projectiles.push(projectile);
    }

    /**
     * Add score points.
     * @param {number} points
     */
    addScore(points) {
        this.score += points;
    }

    /**
     * Get the canvas element.
     * @returns {HTMLCanvasElement}
     */
    get canvas() {
        return this.renderer.displayCanvas;
    }
}
