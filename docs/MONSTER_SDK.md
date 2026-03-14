# Monster SDK - Plugin Ecosystem Guide

PokéRun uses a declarative JSON-based system for all game content. You can add new monsters, enemies, bosses, abilities, and worlds without modifying engine code.

## Architecture

```
content/
  monsters/     <- Playable characters (JSON)
  enemies/      <- Enemy types (JSON)
  bosses/       <- Boss definitions (JSON)
  abilities/    <- Attack abilities (JSON)
  worlds/       <- World definitions (JSON)
  levels/       <- Level tile maps (JSON)

tools/
  sprite-generator/  <- Procedural sprite generation (JS)
```

The engine loads all content from `content/` via `fetch()`. The sprite generator in `tools/` creates the visual assets at runtime.

## Adding a New Playable Monster

Create `content/monsters/your_monster.json`:

```json
{
  "id": "thunder_cat",
  "name": "Thunder Cat",
  "type": "electric",
  "description": "A fast electric feline",
  "stats": {
    "speed": 8,
    "jump": 7,
    "health": 5,
    "attack": 3
  },
  "abilities": ["electric_bolt"],
  "sprites": {
    "idle": { "frames": 4, "frameTime": 150, "sheet": "thunder_cat" },
    "run": { "frames": 4, "frameTime": 100, "sheet": "thunder_cat" },
    "jump": { "frames": 2, "frameTime": 200, "sheet": "thunder_cat" },
    "attack": { "frames": 3, "frameTime": 80, "sheet": "thunder_cat" },
    "hurt": { "frames": 1, "frameTime": 300, "sheet": "thunder_cat" }
  },
  "color": "#FFD700"
}
```

### Stats Reference

| Stat | Range | Effect |
|------|-------|--------|
| speed | 1-10 | Movement speed (multiplied by 0.5) |
| jump | 1-10 | Jump height (formula: `-(jump * 1.4 + 4)`) |
| health | 1-10 | Hit points (displayed as hearts) |
| attack | 1-10 | Projectile damage |

### Registering the Monster

1. Add the JSON file to `content/monsters/`
2. Add the monster ID to the `STARTERS` array in `main.js`
3. Add sprite generation in `tools/sprite-generator/PlayerSprites.js`
4. Or set `"color"` for fallback rectangle rendering

## Adding a New Enemy

Create `content/enemies/your_enemy.json`:

```json
{
  "id": "fire_imp",
  "name": "Fire Imp",
  "environment": "lava",
  "stats": {
    "health": 3,
    "speed": 3,
    "damage": 1,
    "scoreValue": 150
  },
  "behavior": {
    "type": "chase",
    "chaseRange": 150,
    "patrolDistance": 100
  },
  "sprites": {
    "idle": { "frames": 2, "frameTime": 200, "sheet": "fire_imp" },
    "walk": { "frames": 4, "frameTime": 120, "sheet": "fire_imp" }
  },
  "color": "#FF6D00",
  "drops": []
}
```

### Behavior Types

| Type | Description |
|------|-------------|
| `patrol` | Walks back and forth within `patrolDistance` |
| `chase` | Pursues player within `chaseRange`, patrols otherwise |
| `fly` | Sinusoidal flying pattern (uses `amplitude`, `frequency`) |
| `jump` | Walks and periodically jumps (uses `jumpInterval`) |
| `stationary` | Stays in place, can shoot (uses `shootInterval`) |

### Behavior Config Options

```json
{
  "type": "fly",
  "patrolDistance": 120,
  "amplitude": 40,
  "frequency": 2,
  "chaseRange": 200,
  "jumpInterval": 2,
  "shootInterval": 2
}
```

### Registering the Enemy

1. Add the JSON file to `content/enemies/`
2. Add the ID to `ALL_ENEMY_IDS` in `sdk/EnemyFactory.js`
3. Reference it in level files under `entities`
4. Add sprite generation in `tools/sprite-generator/EnemySprites.js`

## Adding a New Boss

Create `content/bosses/your_boss.json`:

```json
{
  "id": "magma_titan",
  "name": "Magma Titan",
  "element": "fire",
  "health": 50,
  "size": 64,
  "phases": [
    {
      "name": "Lava Rain",
      "attacks": ["projectile_barrage", "ground_pound"],
      "attackDuration": 2500
    },
    {
      "name": "Eruption",
      "attacks": ["dash_attack", "projectile_barrage", "ground_pound"],
      "attackDuration": 2000
    }
  ],
  "vulnerabilityWindow": 2000,
  "sprites": {
    "idle": { "frames": 4, "frameTime": 150, "sheet": "magma_titan" },
    "attack": { "frames": 4, "frameTime": 80, "sheet": "magma_titan" }
  },
  "color": "#FF3D00"
}
```

### Attack Patterns

| Pattern | Description |
|---------|-------------|
| `projectile_barrage` / `lightning_barrage` | Fires projectiles at the player |
| `dash_attack` / `dive_attack` | Charges at the player's position |
| `ground_pound` / `whirlpool` | Jumps up and slams down with shockwave |
| `summon` | Spawns minion enemies |
| `heal_phase` | Boss slowly regenerates health |

### Phase System

Bosses transition between phases based on health percentage. With 2 phases, the second activates at 50% health. With 3 phases, they activate at 66% and 33%.

The boss cycles through: **idle** (1s) -> **attacking** (attackDuration) -> **vulnerable** (vulnerabilityWindow ms).

Player can only damage the boss during the **vulnerable** window (boss flashes) or by stomping from above.

### Registering the Boss

1. Add the JSON file to `content/bosses/`
2. Add the ID to `ALL_BOSS_IDS` in `sdk/BossFactory.js`
3. Reference it in a world definition's `"boss"` field
4. Add sprite generation in `tools/sprite-generator/BossSprites.js`

## Adding a New Ability

Create `content/abilities/your_ability.json`:

```json
{
  "id": "ice_beam",
  "name": "Ice Beam",
  "type": "projectile",
  "element": "ice",
  "projectile": {
    "speed": 10,
    "damage": 3,
    "size": 12,
    "lifetime": 700,
    "sprite": "ice_beam",
    "color": "#B3E5FC"
  },
  "cooldown": 400
}
```

### Ability Types

| Type | Fields | Description |
|------|--------|-------------|
| `projectile` | speed, damage, size, lifetime, color | Fires a projectile |
| `melee` | range, damage, duration, color | Close-range attack |
| `area` | radius, damage, duration, color | Area effect |

## Adding a New World

Create `content/worlds/your_world.json`:

```json
{
  "id": "crystal_caves",
  "name": "Crystal Caves",
  "region": "Underground",
  "theme": "cave",
  "levels": [
    "caves_1",
    "caves_2",
    "caves_3"
  ],
  "boss": "crystal_golem",
  "enemies": ["cave_bat", "cave_rock"],
  "background": "bg_cave",
  "tileSet": "tiles_cave",
  "color": "#9C27B0"
}
```

### Registering the World

1. Add the world JSON to `content/worlds/`
2. Create 3 level files + 1 boss level in `content/levels/`
3. Add the world ID to the `WORLDS` array in `main.js`
4. Add the prefix mapping to `WORLD_LEVEL_PREFIXES` in `main.js`

## Creating Levels

Levels are tile maps in JSON format:

```json
{
  "id": "caves_1",
  "name": "Crystal Entry",
  "world": "crystal_caves",
  "width": 120,
  "height": 19,
  "tileSize": 16,
  "playerSpawn": { "x": 2, "y": 15 },
  "tiles": [
    [0, 0, 0, ...],
    ...
  ],
  "entities": [
    { "type": "enemy", "id": "cave_bat", "x": 25, "y": 10 }
  ],
  "collectibles": [
    { "type": "coin", "x": 10, "y": 14 },
    { "type": "health", "x": 50, "y": 12 }
  ],
  "checkpoints": [
    { "x": 60, "y": 15 }
  ],
  "exit": { "x": 118, "y": 15 },
  "background": "cave"
}
```

### Tile Codes

| Code | Type | Collision |
|------|------|-----------|
| 0 | Air | None |
| 1 | Ground top | Solid |
| 2 | Ground fill | Solid |
| 3 | Platform | Solid (one-way from below) |
| 4 | Wall | Solid |
| 5 | Spike | Solid (damages player) |
| 6 | Decoration | Non-solid |
| 8 | Water | Solid (visual) |
| 9 | Lava | Solid (damages player) |

### Level Design Rules

- **Max gap width**: 2 tiles (Leaf Dino can jump 2.5 tiles)
- **Max wall height**: 5 tiles without platforms (Leaf Dino jumps 6 tiles)
- **Player height**: ~2 tiles - passages need at least 3 rows of air
- **Ground level**: Typically row 16, with fill at rows 17-18
- **Exit**: Place at the far right, on ground level
- **Coins**: Must be in air tiles (not inside solid blocks)

## Sprite Generation

All sprites are generated procedurally in `tools/sprite-generator/`. Each generator module exports a function that returns canvas objects.

To add sprites for a new entity:

1. Add a drawing function in the appropriate module (PlayerSprites.js, EnemySprites.js, etc.)
2. The function should draw pixel art onto a 32x32 canvas (64x64 for bosses)
3. Return sprite sheets as horizontal strips (N frames x frameSize)
4. Register in AssetManager.js if adding a new category

### Example: Adding an Enemy Sprite

```javascript
// In tools/sprite-generator/EnemySprites.js

function drawMyEnemy(ctx, opts = {}) {
  const { frame = 0 } = opts;
  // Draw 32x32 pixel art
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(8, 8, 16, 16);
  // ... more pixel art
}

function generateMyEnemy() {
  const walkFrames = [];
  for (let i = 0; i < 4; i++) {
    const c = createCanvas(32, 32);
    drawMyEnemy(c.getContext('2d'), { frame: i });
    walkFrames.push(c);
  }
  return {
    walk: createSpriteSheet(walkFrames, 32, 32),
    hurt: makeHurt(drawMyEnemy),
    die: makeDie(drawMyEnemy),
  };
}

// Add to the generateEnemySprites() return object:
// my_enemy: generateMyEnemy(),
```

## Mod Pack Structure

A mod pack is a folder containing content overrides:

```
my_mod/
  monsters/
    new_monster.json
  enemies/
    new_enemy.json
  bosses/
    new_boss.json
  worlds/
    new_world.json
  levels/
    world_1.json
    world_2.json
    world_3.json
    world_boss.json
```

To install: copy the files into the corresponding `content/` directories.

## Contributing

1. Fork the repository
2. Create your content in the `content/` directory
3. Add sprite generation code if needed
4. Test that all levels are completable (use the level validator)
5. Submit a pull request

### Level Validator

Run the level validator to check for issues:

```bash
node -e "
const fs = require('fs');
// ... (see check_levels.js in project root)
"
```

This checks for:
- Gaps too wide for the weakest character
- Walls too tall to jump over
- Collectibles inside solid tiles
- Missing enemy definitions
- Blocked passages
