# PokéRun - Monster Platformer

A retro 2D side-scrolling platform game built entirely in vanilla JavaScript with HTML5 Canvas. All pixel art sprites are procedurally generated at runtime.

## Quick Start

```bash
npm start
# or
node server.js
```

Then open **http://localhost:8080** in your browser.

## Controls

| Action | Keys |
|--------|------|
| Move | Arrow Keys / WASD |
| Jump | Arrow Up / W / Space / X |
| Attack | Z |
| Pause | Escape / P |
| Mute | M |
| Select | Enter |
| Gamepad | Standard layout supported |

## Game Overview

Choose from 4 starter monsters and travel through 8 worlds based on classic regions. Each world has 3 normal levels and a boss fight against a legendary creature.

### Starter Monsters

| Monster | Type | Special |
|---------|------|---------|
| Spark Mouse | Electric | Fast, electric bolt |
| Leaf Dino | Plant | Tanky, vine whip |
| Aqua Turtle | Water | Balanced, water shot |
| Flame Lizard | Fire | Strong attack, fire blast |

### Worlds

1. **Greenleaf Forest** (Kanto) - Boss: Thunder Phoenix
2. **Mystic Coast** (Johto) - Boss: Storm Dragon
3. **Coral Depths** (Hoenn) - Boss: Ocean Titan
4. **Crystal Peaks** (Sinnoh) - Boss: Time Wyrm
5. **Shadow Ruins** (Unova) - Boss: Dark Dragon
6. **Radiant Grove** (Kalos) - Boss: Life Deer
7. **Solar Volcano** (Alola) - Boss: Sun Lion
8. **Frozen Castle** (Galar) - Boss: Sword Wolf

## Architecture

```
pokerun/
  engine/          # Core game engine
    physics/       # 2D platform physics
    renderer/      # Canvas renderer with parallax
    animation/     # Sprite animation system
    collision/     # AABB collision detection
    camera/        # Smooth camera with screen shake
    input/         # Keyboard + gamepad input
    audio/         # Web Audio procedural SFX
    ui/            # HUD, menus, dialogs
  sdk/             # Monster SDK
    PlayerMonster  # Player-controlled monster
    Enemy          # Enemy AI with behaviors
    Boss           # Multi-phase boss fights
    AbilitySystem  # Projectile/melee abilities
    Factories      # JSON-based entity creation
  content/         # Game content (JSON definitions)
    monsters/      # 4 starter monsters
    abilities/     # Attack abilities
    enemies/       # 10 enemy types
    bosses/        # 8 legendary bosses
    worlds/        # 8 world definitions
    levels/        # 32 level maps
  tools/
    sprite-generator/  # Procedural pixel art
  index.html       # Entry point
  main.js          # Game initialization
  server.js        # Development server
```

### Monster SDK

New monsters can be added by creating JSON definition files:

```json
{
  "id": "my_monster",
  "name": "My Monster",
  "type": "fire",
  "stats": { "speed": 7, "jump": 6, "health": 5, "attack": 4 },
  "abilities": ["fire_blast"],
  "color": "#FF5722"
}
```

Enemies, bosses, abilities, and worlds are all defined via JSON. See `content/` for examples.

## Technical Details

- **Rendering**: 400x300 internal resolution, displayed at 800x600 (2x pixel-perfect scaling)
- **Physics**: Fixed timestep (60fps), gravity, friction, one-way platforms
- **Audio**: Procedurally generated retro sound effects via Web Audio API
- **Sprites**: All art generated at runtime using Canvas API pixel drawing
- **No dependencies**: Pure vanilla JavaScript, no build step required

## Deployment

The game is entirely static files. Deploy to any static hosting:

```bash
# GitHub Pages, Netlify, Vercel, etc.
# Just upload all files as-is
```

## License

MIT
