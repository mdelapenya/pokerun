/**
 * PokéRun - Monster Platformer
 * Main entry point - wires together the engine, SDK, and content
 */

import Game, { GameState } from './engine/Game.js';
import { INTERNAL_WIDTH, INTERNAL_HEIGHT } from './engine/renderer/Renderer.js';
import { AssetManager } from './tools/sprite-generator/AssetManager.js';
import { MonsterFactory } from './sdk/MonsterFactory.js';
import { AbilitySystem } from './sdk/AbilitySystem.js';
import { EnemyFactory } from './sdk/EnemyFactory.js';
import { BossFactory } from './sdk/BossFactory.js';
import { PlayerMonster } from './sdk/PlayerMonster.js';

// Loading screen helpers
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const loadingScreen = document.getElementById('loading-screen');

function updateLoading(progress, text) {
    loadingBar.style.width = `${progress}%`;
    loadingText.textContent = text;
}

// World definitions order
const WORLDS = [
    'greenleaf_forest',
    'mystic_coast',
    'coral_depths',
    'crystal_peaks',
    'shadow_ruins',
    'radiant_grove',
    'solar_volcano',
    'frozen_castle'
];

const WORLD_LEVEL_PREFIXES = {
    greenleaf_forest: 'forest',
    mystic_coast: 'coast',
    coral_depths: 'ocean',
    crystal_peaks: 'peaks',
    shadow_ruins: 'ruins',
    radiant_grove: 'grove',
    solar_volcano: 'volcano',
    frozen_castle: 'castle'
};

const STARTERS = ['spark_mouse', 'leaf_dino', 'aqua_turtle', 'flame_lizard'];

async function init() {
    try {
        updateLoading(5, 'Initializing canvas...');
        const canvas = document.getElementById('game-canvas');

        // Generate assets
        updateLoading(10, 'Generating pixel art assets...');
        const assetManager = new AssetManager();
        await assetManager.generateAll((progress, message) => {
            updateLoading(10 + progress * 0.5, message);
        });

        // Initialize SDK factories
        updateLoading(65, 'Loading monster definitions...');
        const monsterFactory = new MonsterFactory(assetManager);
        const abilitySystem = new AbilitySystem(assetManager);
        const enemyFactory = new EnemyFactory(assetManager);
        const bossFactory = new BossFactory(assetManager);

        updateLoading(70, 'Loading abilities...');
        await abilitySystem.preloadAll();

        updateLoading(75, 'Loading monster data...');
        await monsterFactory.preloadAll();

        updateLoading(80, 'Loading enemy data...');
        await enemyFactory.preloadAll();

        updateLoading(85, 'Loading boss data...');
        await bossFactory.preloadAll();

        updateLoading(95, 'Preparing game...');

        // Create the game
        const game = new Game(canvas);

        // ── Save/Load progress ──
        function saveProgress() {
            try {
                const save = {
                    selectedCharacterIndex,
                    selectedWorldIndex,
                    currentLevelIndex,
                    selectedMonsterId,
                    worldsUnlocked,
                    score: game.score,
                    coins: game.coins,
                    lives: game.lives,
                };
                localStorage.setItem('pokerun_save', JSON.stringify(save));
            } catch (e) { /* ignore */ }
        }

        function loadProgress() {
            try {
                const raw = localStorage.getItem('pokerun_save');
                if (!raw) return null;
                return JSON.parse(raw);
            } catch (e) { return null; }
        }

        const savedGame = loadProgress();

        // ── Game state ──
        let selectedCharacterIndex = savedGame ? savedGame.selectedCharacterIndex : 0;
        let selectedWorldIndex = savedGame ? savedGame.selectedWorldIndex : 0;
        let currentLevelIndex = savedGame ? savedGame.currentLevelIndex : 0;
        let selectedMonsterId = savedGame ? savedGame.selectedMonsterId : null;
        let worldsUnlocked = savedGame ? savedGame.worldsUnlocked : 1;
        let worldData = {};
        let monsterDefs = {};

        // Load world definitions
        for (const wId of WORLDS) {
            try {
                const resp = await fetch(`content/worlds/${wId}.json`);
                worldData[wId] = await resp.json();
            } catch (e) {
                console.warn(`Could not load world ${wId}:`, e);
            }
        }

        // Load monster definitions
        for (const mId of STARTERS) {
            try {
                const resp = await fetch(`content/monsters/${mId}.json`);
                monsterDefs[mId] = await resp.json();
            } catch (e) {
                console.warn(`Could not load monster ${mId}:`, e);
            }
        }

        // ── Main Menu ──
        let menuSelection = 0;
        const hasSave = !!savedGame && !!savedGame.selectedMonsterId;

        game.onMenuSelect = (dt, g) => {
            if (hasSave) {
                if (g.input.isJustPressed('down') || g.input.isJustPressed('up')) {
                    menuSelection = menuSelection === 0 ? 1 : 0;
                    g.audio.play('menu_select');
                }
                if (g.input.isJustPressed('confirm') || g.input.isJustPressed('jump')) {
                    g.input.consume('confirm');
                    g.input.consume('jump');
                    g.audio.play('collect');
                    if (menuSelection === 0) {
                        // Continue - load directly into saved world+level
                        loadCurrentLevel(g);
                    } else {
                        // New Game
                        localStorage.removeItem('pokerun_save');
                        selectedCharacterIndex = 0;
                        selectedWorldIndex = 0;
                        currentLevelIndex = 0;
                        selectedMonsterId = null;
                        worldsUnlocked = 1;
                        g.score = 0;
                        g.coins = 0;
                        g.setState(GameState.CHARACTER_SELECT);
                    }
                }
            } else {
                if (g.input.isJustPressed('confirm') || g.input.isJustPressed('jump')) {
                    g.input.consume('confirm');
                    g.input.consume('jump');
                    g.audio.play('menu_select');
                    g.setState(GameState.CHARACTER_SELECT);
                }
            }
        };

        // ── Character Select ──
        game.onCharacterSelect = (dt, g) => {
            if (g.input.isJustPressed('right')) {
                selectedCharacterIndex = (selectedCharacterIndex + 1) % STARTERS.length;
                g.audio.play('menu_select');
            }
            if (g.input.isJustPressed('left')) {
                selectedCharacterIndex = (selectedCharacterIndex - 1 + STARTERS.length) % STARTERS.length;
                g.audio.play('menu_select');
            }
            if (g.input.isJustPressed('confirm') || g.input.isJustPressed('jump')) {
                g.input.consume('confirm');
                g.input.consume('jump');
                selectedMonsterId = STARTERS[selectedCharacterIndex];
                g.audio.play('collect');
                g.setState(GameState.WORLD_MAP);
            }
        };

        // ── World Map ──
        game.onWorldMap = (dt, g) => {
            if (g.input.isJustPressed('right')) {
                selectedWorldIndex = Math.min(selectedWorldIndex + 1, worldsUnlocked - 1);
                g.audio.play('menu_select');
            }
            if (g.input.isJustPressed('left')) {
                selectedWorldIndex = Math.max(selectedWorldIndex - 1, 0);
                g.audio.play('menu_select');
            }
            if (g.input.isJustPressed('confirm') || g.input.isJustPressed('jump')) {
                g.input.consume('confirm');
                g.input.consume('jump');
                currentLevelIndex = 0; // always start from level 1 when picking from world map
                g.audio.play('collect');
                saveProgress();
                loadCurrentLevel(g);
            }
        };

        // ── Load a level ──
        let isLoadingLevel = false;
        async function loadCurrentLevel(g) {
            if (isLoadingLevel) return; // prevent re-entry while loading
            isLoadingLevel = true;
            const worldId = WORLDS[selectedWorldIndex];
            const prefix = WORLD_LEVEL_PREFIXES[worldId];
            const world = worldData[worldId];

            if (!world) {
                console.error(`World ${worldId} not found`);
                return;
            }

            g.currentWorldName = world.name || worldId;

            // Determine level file
            let levelFile;
            if (currentLevelIndex >= 3) {
                levelFile = `${prefix}_boss`;
            } else {
                levelFile = `${prefix}_${currentLevelIndex + 1}`;
            }

            try {
                const level = await g.loadLevel(`content/levels/${levelFile}.json`);

                // Create player monster
                const monsterDef = monsterDefs[selectedMonsterId];
                const playerSprites = assetManager.getSprite('players', selectedMonsterId);
                const player = new PlayerMonster(monsterDef, playerSprites, abilitySystem, (proj) => {
                    g.spawnProjectile(proj);
                });

                // Set player spawn position
                if (level.playerSpawn) {
                    player.x = level.playerSpawn.x * level.tileSize;
                    player.y = level.playerSpawn.y * level.tileSize;
                } else {
                    player.x = 32;
                    player.y = 200;
                }

                g.player = player;

                // Spawn enemies
                if (level.entities) {
                    for (const entDef of level.entities) {
                        if (entDef.type === 'enemy') {
                            const enemySprites = assetManager.getSprite('enemies', entDef.id);
                            const enemy = enemyFactory.create(entDef.id, entDef.x * level.tileSize, entDef.y * level.tileSize, enemySprites);
                            if (enemy) {
                                g.enemies.push(enemy);
                            }
                        }
                    }
                }

                // Spawn collectibles
                if (level.collectibles) {
                    for (const col of level.collectibles) {
                        g.collectibles.push({
                            x: col.x * level.tileSize,
                            y: col.y * level.tileSize,
                            width: 12,
                            height: 12,
                            type: col.type || 'coin',
                            active: true,
                            _bobTimer: Math.random() * 6.28, // random phase
                            draw(renderer) {
                                if (!this.active) return;
                                this._bobTimer += 0.08;
                                const bob = Math.sin(this._bobTimer) * 2;
                                const ctx = renderer.ctx;
                                const sx = Math.round(this.x - renderer.cameraX);
                                const sy = Math.round(this.y - renderer.cameraY + bob);

                                if (this.type === 'coin') {
                                    // Spinning coin sprite
                                    const frame = Math.floor(this._bobTimer * 2) % 4;
                                    const w = [12, 8, 4, 8][frame]; // width changes for spin effect
                                    const ox = (12 - w) / 2;
                                    // Outer
                                    ctx.fillStyle = '#FFD700';
                                    ctx.fillRect(sx + ox + 1, sy, w - 2, 1);
                                    ctx.fillRect(sx + ox, sy + 1, w, 1);
                                    for (let r = 2; r < 10; r++) ctx.fillRect(sx + ox, sy + r, w, 1);
                                    ctx.fillRect(sx + ox, sy + 10, w, 1);
                                    ctx.fillRect(sx + ox + 1, sy + 11, w - 2, 1);
                                    // Highlight
                                    ctx.fillStyle = '#FFF176';
                                    ctx.fillRect(sx + ox + 1, sy + 2, Math.max(1, w / 3), 2);
                                    // Symbol
                                    if (w >= 8) {
                                        ctx.fillStyle = '#C8A600';
                                        ctx.fillRect(sx + ox + w / 2 - 1, sy + 3, 2, 1);
                                        ctx.fillRect(sx + ox + w / 2 - 2, sy + 4, 1, 1);
                                        ctx.fillRect(sx + ox + w / 2 - 1, sy + 5, 2, 1);
                                        ctx.fillRect(sx + ox + w / 2, sy + 6, 1, 1);
                                        ctx.fillRect(sx + ox + w / 2 - 1, sy + 7, 2, 1);
                                    }
                                    // Sparkle
                                    if (Math.floor(this._bobTimer * 3) % 5 === 0) {
                                        ctx.fillStyle = '#FFFFFF';
                                        ctx.fillRect(sx + ox - 2, sy - 1, 2, 2);
                                    }
                                } else {
                                    // Health pickup - heart shape
                                    ctx.fillStyle = '#FF4081';
                                    ctx.fillRect(sx + 1, sy, 4, 1);
                                    ctx.fillRect(sx + 7, sy, 4, 1);
                                    ctx.fillRect(sx, sy + 1, 6, 1);
                                    ctx.fillRect(sx + 6, sy + 1, 6, 1);
                                    for (let r = 2; r < 6; r++) ctx.fillRect(sx, sy + r, 12, 1);
                                    ctx.fillRect(sx + 1, sy + 6, 10, 1);
                                    ctx.fillRect(sx + 2, sy + 7, 8, 1);
                                    ctx.fillRect(sx + 3, sy + 8, 6, 1);
                                    ctx.fillRect(sx + 4, sy + 9, 4, 1);
                                    ctx.fillRect(sx + 5, sy + 10, 2, 1);
                                    // Highlight
                                    ctx.fillStyle = '#FF80AB';
                                    ctx.fillRect(sx + 2, sy + 1, 2, 2);
                                }
                            }
                        });
                    }
                }

                // Create exit flag marker
                if (level.exit && currentLevelIndex < 3) {
                    g._exitFlag = {
                        x: level.exit.x * level.tileSize,
                        y: level.exit.y * level.tileSize - 32,
                        width: 16,
                        height: 48,
                        bobTimer: 0,
                    };
                } else {
                    g._exitFlag = null;
                }

                // Spawn boss if boss level
                if (currentLevelIndex >= 3 && world.boss) {
                    const bossId = world.boss;
                    // Ensure boss definition is loaded
                    if (!bossFactory.cache.has(bossId)) {
                        await bossFactory._loadDef(bossId);
                    }
                    const bossSprites = assetManager.getSprite('bosses', bossId);
                    // Place boss in the center-top of the arena
                    const bossX = (level.widthTiles || level.width || 30) * level.tileSize / 2 - 32;
                    const bossY = 6 * level.tileSize; // row 6, above center
                    const boss = bossFactory.create(bossId, bossX, bossY, bossSprites);
                    if (boss) {
                        g.boss = boss;
                        g.setState(GameState.BOSS_FIGHT);
                    } else {
                        console.error('Failed to create boss:', bossId);
                        g.setState(GameState.PLAYING);
                    }
                } else {
                    g.setState(GameState.PLAYING);
                }

            } catch (err) {
                console.error('Failed to load level:', err);
                g.setState(GameState.WORLD_MAP);
            } finally {
                isLoadingLevel = false;
            }
        }

        // ── Game Update Hook ──
        game.onUpdate = (dt, g) => {
            if (!g.player || !g.player.active) return;

            // Player input
            g.player.handleInput(g.input, dt);

            // Collectible pickup
            for (const col of g.collectibles) {
                if (!col.active) continue;
                if (g.collision.overlaps(g.player, col)) {
                    col.active = false;
                    if (col.type === 'coin') {
                        g.coins = (g.coins || 0) + 1;
                        g.addScore(100);
                        g.audio.play('collect');
                        // Extra life every 100 coins
                        if (g.coins % 100 === 0) {
                            g.lives++;
                            g.audio.play('victory');
                        }
                    } else if (col.type === 'health') {
                        g.player.heal(1);
                        g.audio.play('collect');
                    }
                }
            }

            // Enemy collision with player
            for (const enemy of g.enemies) {
                if (!enemy.active || !enemy.alive) continue;
                if (g.collision.overlaps(g.player, enemy)) {
                    // Stomp detection: player is falling and player's center
                    // is above the enemy's vertical midpoint
                    const playerBottom = g.player.y + g.player.height;
                    const enemyMid = enemy.y + enemy.height * 0.5;
                    if (g.player.vy > 0 && playerBottom < enemyMid + 8) {
                        enemy.takeDamage(enemy.maxHealth); // Kill on stomp
                        g.player.vy = -8; // Bounce
                        g.addScore(enemy.scoreValue || 50);
                        g.audio.play('hit');
                    } else if (!g.player.invulnerable) {
                        g.player.takeDamage(1);
                        g.audio.play('hit');
                        // Knockback away from enemy
                        const knockDir = g.player.x < enemy.x ? -1 : 1;
                        g.player.vx = knockDir * 3;
                        g.player.vy = -4;
                    }
                }
            }

            // Boss collision
            if (g.boss && g.boss.active && g.boss.alive) {
                g.boss.update(dt, g.player);

                // Boss projectiles
                if (g.boss.pendingProjectiles) {
                    for (const proj of g.boss.pendingProjectiles) {
                        g.spawnProjectile(proj);
                    }
                    g.boss.pendingProjectiles = [];
                }

                // Player projectile hits boss
                for (const p of g.projectiles) {
                    if (p.owner === g.player && p.active && g.collision.overlaps(p, g.boss)) {
                        g.boss.takeDamage(p.damage);
                        p.active = false;
                        g.audio.play('boss_hit');
                        g.camera.shake(3, 10);
                    }
                }

                // Player-boss contact
                if (g.collision.overlaps(g.player, g.boss)) {
                    const playerBottom = g.player.y + g.player.height;
                    const bossMid = g.boss.y + g.boss.height * 0.4;
                    if (g.player.vy > 0 && playerBottom < bossMid) {
                        // Stomp the boss
                        g.boss.takeDamage(2);
                        g.player.vy = -10;
                        g.audio.play('boss_hit');
                        g.camera.shake(3, 10);
                    } else if (!g.player.invulnerable) {
                        // Boss damages player
                        g.player.takeDamage(2);
                        g.audio.play('hit');
                        const knockDir = g.player.x < g.boss.x ? -1 : 1;
                        g.player.vx = knockDir * 5;
                        g.player.vy = -5;
                    }
                }

                // Boss dead?
                if (!g.boss.alive) {
                    g.addScore(1000);
                    g.audio.play('victory');
                    // Unlock next world
                    if (selectedWorldIndex + 1 >= worldsUnlocked && worldsUnlocked < WORLDS.length) {
                        worldsUnlocked++;
                    }
                    saveProgress();
                    g.setState(GameState.VICTORY);
                }
            }

            // Clamp player within level bounds (prevent walking off edges)
            if (g.currentLevel) {
                if (g.player.x < 0) {
                    g.player.x = 0;
                    g.player.vx = 0;
                }
                const maxX = g.currentLevel.widthPixels - g.player.width;
                if (g.player.x > maxX) {
                    g.player.x = maxX;
                    g.player.vx = 0;
                }
            }

            // Check level exit (only in normal levels, not boss fights)
            if (g.currentLevel && g.currentLevel.exit && currentLevelIndex < 3) {
                const exit = g.currentLevel.exit;
                const exitX = exit.x * g.currentLevel.tileSize;
                const exitY = exit.y * g.currentLevel.tileSize;
                if (Math.abs(g.player.x - exitX) < 32 && Math.abs(g.player.y - exitY) < 32) {
                    currentLevelIndex++;
                    saveProgress();
                    loadCurrentLevel(g);
                }
            }

            // Enemy AI updates
            for (const enemy of g.enemies) {
                if (enemy.active && enemy.updateAI) {
                    enemy.updateAI(g.player, dt);
                }
            }
        };

        // ── Draw Hook ──
        game.onDraw = (state, g) => {
            if (state === GameState.MENU) {
                drawMainMenu(g);
            } else if (state === GameState.CHARACTER_SELECT) {
                drawCharacterSelect(g);
            } else if (state === GameState.WORLD_MAP) {
                drawWorldMap(g);
            } else if (state === GameState.PLAYING || state === GameState.BOSS_FIGHT) {
                drawExitFlag(g);
            }
        };

        function drawMainMenu(g) {
            g.renderer.setCamera(0, 0);
            g.renderer.clear('#0a0a2e');

            // Title
            g.renderer.drawText('POKERUN', INTERNAL_WIDTH / 2, 60, '#FFD700', 16, 'center');
            g.renderer.drawText('Monster Platformer', INTERNAL_WIDTH / 2, 85, '#888888', 7, 'center');

            if (hasSave) {
                const y = 140;
                // Continue option
                const contColor = menuSelection === 0 ? '#FFFFFF' : '#666666';
                const contPrefix = menuSelection === 0 ? '> ' : '  ';
                g.renderer.drawText(contPrefix + 'Continue', INTERNAL_WIDTH / 2, y, contColor, 9, 'center');

                // New Game option
                const newColor = menuSelection === 1 ? '#FFFFFF' : '#666666';
                const newPrefix = menuSelection === 1 ? '> ' : '  ';
                g.renderer.drawText(newPrefix + 'New Game', INTERNAL_WIDTH / 2, y + 22, newColor, 9, 'center');

                g.renderer.drawText('Up/Down to select, ENTER to confirm', INTERNAL_WIDTH / 2, 240, '#555555', 6, 'center');
            } else {
                g.renderer.drawText('Press ENTER to Start', INTERNAL_WIDTH / 2, 160, '#888888', 8, 'center');
            }

            // Controls hint
            g.renderer.drawText('Arrows: Move/Jump  Space: Attack  Z: Attack', INTERNAL_WIDTH / 2, 265, '#444444', 5, 'center');
            g.renderer.drawText('ESC: Pause  M: Mute', INTERNAL_WIDTH / 2, 278, '#444444', 5, 'center');
        }

        function drawExitFlag(g) {
            const flag = g._exitFlag;
            if (!flag) return;

            flag.bobTimer = (flag.bobTimer || 0) + 0.05;
            const bob = Math.sin(flag.bobTimer) * 2;

            const fx = flag.x;
            const fy = flag.y + bob;

            // Pole
            g.renderer.drawRect(fx + 2, fy, 2, flag.height, '#8B4513');

            // Flag triangle (waving)
            const waveOff = Math.sin(flag.bobTimer * 2) * 2;
            g.renderer.drawRect(fx + 4, fy + 2, 12, 3, '#FF4444');
            g.renderer.drawRect(fx + 4, fy + 5, 10 + waveOff, 3, '#FF4444');
            g.renderer.drawRect(fx + 4, fy + 8, 8 + waveOff, 3, '#FF4444');
            g.renderer.drawRect(fx + 4, fy + 11, 6, 2, '#FF4444');

            // Star on flag
            g.renderer.drawRect(fx + 6, fy + 5, 3, 3, '#FFD700');

            // Base
            g.renderer.drawRect(fx - 1, fy + flag.height - 4, 8, 4, '#654321');

            // "SAFE" text above flag (pulsing)
            const alpha = 0.5 + Math.sin(flag.bobTimer * 3) * 0.3;
            const oldAlpha = g.renderer.ctx.globalAlpha;
            g.renderer.ctx.globalAlpha = alpha;
            g.renderer.drawRect(fx - 4, fy - 12, 24, 10, 'rgba(0,0,0,0.6)');
            g.renderer.drawText('EXIT', fx + 8, fy - 11, '#FFFFFF', 6, 'center');
            g.renderer.ctx.globalAlpha = oldAlpha;
        }

        function drawCharacterSelect(g) {
            g.renderer.setCamera(0, 0);
            g.renderer.clear('#1a1a2e');
            g.renderer.drawText('CHOOSE YOUR MONSTER', INTERNAL_WIDTH / 2, 30, '#FFD700', 10, 'center');

            const cardWidth = 70;
            const totalWidth = STARTERS.length * cardWidth;
            const startX = (INTERNAL_WIDTH - totalWidth) / 2;

            STARTERS.forEach((id, i) => {
                const x = startX + i * cardWidth + cardWidth / 2;
                const y = 120;
                const isSelected = i === selectedCharacterIndex;
                const def = monsterDefs[id];

                // Card background
                const cardColor = isSelected ? '#333366' : '#222244';
                g.renderer.drawRect(x - 28, y - 40, 56, 100, cardColor);

                if (isSelected) {
                    // Selection border
                    g.renderer.drawRect(x - 30, y - 42, 60, 104, '#FFD700');
                    g.renderer.drawRect(x - 28, y - 40, 56, 100, cardColor);
                }

                // Monster sprite
                const sprite = assetManager.getSprite('players', id);
                if (sprite && sprite.idle) {
                    g.renderer.drawSprite(sprite.idle, 0, 0, 32, 32, x - 16, y - 30, 32, 32, false);
                } else {
                    // Fallback colored square
                    const colors = { spark_mouse: '#FFD700', leaf_dino: '#4CAF50', aqua_turtle: '#2196F3', flame_lizard: '#FF5722' };
                    g.renderer.drawRect(x - 12, y - 26, 24, 24, colors[id] || '#888');
                }

                // Name
                const name = def ? def.name : id;
                g.renderer.drawText(name, x, y + 20, isSelected ? '#FFFFFF' : '#888888', 6, 'center');

                // Stats
                if (def && isSelected) {
                    g.renderer.drawText(`SPD:${def.stats.speed} JMP:${def.stats.jump}`, x, y + 35, '#AAAAAA', 5, 'center');
                    g.renderer.drawText(`HP:${def.stats.health} ATK:${def.stats.attack}`, x, y + 45, '#AAAAAA', 5, 'center');
                }
            });

            g.renderer.drawText('< Arrow Keys to Select >', INTERNAL_WIDTH / 2, 250, '#666666', 6, 'center');
            g.renderer.drawText('ENTER to Confirm', INTERNAL_WIDTH / 2, 265, '#666666', 6, 'center');
        }

        function drawWorldMap(g) {
            g.renderer.setCamera(0, 0);
            g.renderer.clear('#0a0a1e');
            g.renderer.drawText('WORLD MAP', INTERNAL_WIDTH / 2, 20, '#FFD700', 10, 'center');

            WORLDS.forEach((wId, i) => {
                const world = worldData[wId];
                const x = 30 + (i % 4) * 90;
                const y = 60 + Math.floor(i / 4) * 100;
                const isSelected = i === selectedWorldIndex;
                const isUnlocked = i < worldsUnlocked;

                // World card
                const bg = isSelected ? '#334455' : (isUnlocked ? '#222244' : '#111122');
                g.renderer.drawRect(x - 5, y - 5, 80, 80, bg);

                if (isSelected) {
                    g.renderer.drawRect(x - 7, y - 7, 84, 84, '#FFD700');
                    g.renderer.drawRect(x - 5, y - 5, 80, 80, bg);
                }

                // World color indicator
                const themeColors = {
                    greenleaf_forest: '#4CAF50', mystic_coast: '#42A5F5',
                    coral_depths: '#00897B', crystal_peaks: '#78909C',
                    shadow_ruins: '#7E57C2', radiant_grove: '#EC407A',
                    solar_volcano: '#FF5722', frozen_castle: '#B3E5FC'
                };
                g.renderer.drawRect(x + 15, y + 5, 40, 30, isUnlocked ? (themeColors[wId] || '#555') : '#333');

                if (!isUnlocked) {
                    g.renderer.drawText('???', x + 35, y + 25, '#555555', 8, 'center');
                } else {
                    const name = world ? world.name : wId;
                    g.renderer.drawText(name, x + 35, y + 50, isSelected ? '#FFFFFF' : '#888888', 5, 'center');
                    g.renderer.drawText(world ? world.region : '', x + 35, y + 60, '#666666', 4, 'center');
                }
            });

            g.renderer.drawText('< Arrow Keys > ENTER to Play', INTERNAL_WIDTH / 2, 280, '#666666', 6, 'center');
        }

        // ── State Change Handler ──
        game.onStateChange = (newState, oldState) => {
            if (newState === GameState.PLAYING && oldState === GameState.GAME_OVER) {
                // Lose a life
                game.lives--;
                if (game.lives >= 0) {
                    // Restart current level
                    loadCurrentLevel(game);
                } else {
                    // No lives left - full reset
                    localStorage.removeItem('pokerun_save');
                    selectedCharacterIndex = 0;
                    selectedWorldIndex = 0;
                    currentLevelIndex = 0;
                    selectedMonsterId = null;
                    worldsUnlocked = 1;
                    game.score = 0;
                    game.coins = 0;
                    game.lives = 3;
                    game.setState(GameState.MENU);
                }
            }
            if (newState === GameState.WORLD_MAP && oldState === GameState.VICTORY) {
                // After beating a world, advance to the next unlocked world
                if (selectedWorldIndex < worldsUnlocked - 1) {
                    selectedWorldIndex = Math.min(selectedWorldIndex + 1, worldsUnlocked - 1);
                }
                game.input.consume('confirm');
                game.input.consume('jump');
            }
        };

        // All ready - start
        updateLoading(100, 'Starting game!');
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            // Restore from save
            if (savedGame) {
                game.score = savedGame.score || 0;
                game.coins = savedGame.coins || 0;
                game.lives = savedGame.lives !== undefined ? savedGame.lives : 3;
            }
            game.start();
        }, 500);

    } catch (error) {
        console.error('Failed to initialize game:', error);
        loadingText.textContent = `Error: ${error.message}`;
        loadingText.style.color = '#ff4444';
    }
}

init();
