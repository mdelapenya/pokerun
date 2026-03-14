/**
 * AbilitySystem - Loads ability definitions from JSON and creates ability instances.
 */

const CONTENT_BASE = 'content/abilities';

/**
 * An active ability instance attached to a monster.
 */
export class AbilityInstance {
  constructor(definition) {
    this.id = definition.id;
    this.name = definition.name;
    this.type = definition.type;       // 'projectile' | 'melee' | 'area'
    this.element = definition.element;
    this.definition = definition;

    // Cooldown tracking (in ms)
    this.cooldown = definition.cooldown;
    this.cooldownRemaining = 0;
  }

  get ready() {
    return this.cooldownRemaining <= 0;
  }

  /**
   * Activate this ability – returns a descriptor the game can spawn.
   * @param {number} x - origin x
   * @param {number} y - origin y
   * @param {boolean} facingRight
   * @param {number} attackPower - monster's attack stat multiplier
   * @returns {object|null}
   */
  activate(x, y, facingRight, attackPower) {
    if (!this.ready) return null;

    this.cooldownRemaining = this.cooldown;

    switch (this.type) {
      case 'projectile':
        return this._createProjectile(x, y, facingRight, attackPower);
      case 'melee':
        return this._createMelee(x, y, facingRight, attackPower);
      case 'area':
        return this._createArea(x, y, attackPower);
      default:
        return null;
    }
  }

  /**
   * Tick cooldown timer.
   * @param {number} dt - delta time in seconds
   */
  updateCooldown(dt) {
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining -= dt * 1000; // convert s -> ms
      if (this.cooldownRemaining < 0) this.cooldownRemaining = 0;
    }
  }

  // ---- internal spawners ----

  _createProjectile(x, y, facingRight, attackPower) {
    const def = this.definition.projectile;
    const direction = facingRight ? 1 : -1;
    return {
      type: 'projectile',
      element: this.element,
      x,
      y,
      vx: def.speed * direction * 60,   // speed per second
      vy: 0,
      width: def.size,
      height: def.size,
      damage: def.damage * attackPower,
      lifetime: def.lifetime,            // ms
      sprite: def.sprite,
      color: def.color,
    };
  }

  _createMelee(x, y, facingRight, attackPower) {
    const def = this.definition.melee;
    const offsetX = facingRight ? 16 : -def.range;
    return {
      type: 'melee',
      element: this.element,
      x: x + offsetX,
      y: y - def.range / 4,
      width: def.range,
      height: def.range / 2,
      damage: def.damage * attackPower,
      duration: def.duration,            // ms
      sprite: def.sprite,
      color: def.color,
    };
  }

  _createArea(x, y, attackPower) {
    const def = this.definition.area;
    return {
      type: 'area',
      element: this.element,
      x: x - def.radius,
      y: y - def.radius,
      width: def.radius * 2,
      height: def.radius * 2,
      damage: def.damage * attackPower,
      duration: def.duration,
      sprite: def.sprite,
      color: def.color,
    };
  }
}

/**
 * AbilitySystem singleton-style loader & cache.
 */
const ALL_ABILITY_IDS = ['electric_bolt', 'vine_whip', 'water_shot', 'fire_blast'];

export class AbilitySystem {
  constructor(assetManager) {
    this.cache = new Map();
    this.assetManager = assetManager;
  }

  async preloadAll() {
    await Promise.all(ALL_ABILITY_IDS.map(id => this.loadAbility(id).catch(() => null)));
  }

  /**
   * Load an ability definition by id, returning an AbilityInstance.
   * @param {string} id
   * @returns {Promise<AbilityInstance>}
   */
  async loadAbility(id) {
    if (this.cache.has(id)) {
      // Return a fresh instance but reuse the cached definition
      return new AbilityInstance(this.cache.get(id));
    }

    const url = `${CONTENT_BASE}/${id}.json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ability "${id}": ${response.statusText}`);
    }

    const definition = await response.json();
    this.cache.set(id, definition);
    return new AbilityInstance(definition);
  }

  /**
   * Load multiple abilities at once.
   * @param {string[]} ids
   * @returns {Promise<AbilityInstance[]>}
   */
  async loadAbilities(ids) {
    return Promise.all(ids.map((id) => this.loadAbility(id)));
  }
}
