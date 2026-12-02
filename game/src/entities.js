// NOVA NET — the things that fly: the salvage drone, drifting salvage
// orbs, volatile mines, the drone's bolts, and the sparks and score
// floaters that sell every hit. Pure data plus one update step each.

import { BULLET, DRONE, MINE, ORB, VIEW } from './config.js';
import { clamp, distance, range } from './random.js';

/** The player's salvage drone: a little net-rigged skiff. */
export class Drone {
  constructor() {
    this.x = VIEW.width / 2;
    this.y = VIEW.height - 130;
    this.radius = DRONE.radius;
    this.invulnerableUntil = 0;
    this.tilt = 0;
    this.thrust = 0;
  }

  get invulnerable() {
    return this.invulnerableUntil > 0;
  }

  /** Steer with keys, or chase the mouse when it is over the canvas. */
  steer(input, dt) {
    const speed = DRONE.speed;
    let mx = 0;
    let my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      this.x += (mx / len) * speed * dt;
      this.y += (my / len) * speed * dt;
      this.tilt += ((mx / len) * 0.35 - this.tilt) * Math.min(1, dt * 12);
      this.thrust = 1;
    } else if (input.mouse.inside) {
      const tx = clamp(input.mouse.x, this.radius, VIEW.width - this.radius);
      const ty = clamp(input.mouse.y, this.radius, VIEW.height - this.radius);
      const dx = tx - this.x;
      const dy = ty - this.y;
      const k = Math.min(1, DRONE.mouseFollow * dt);
      this.x += dx * k;
      this.y += dy * k;
      this.tilt += (clamp(dx * 0.0016, -0.35, 0.35) - this.tilt) * Math.min(1, dt * 10);
      this.thrust = Math.min(1, Math.hypot(dx, dy) / 120);
    } else {
      this.thrust = 0;
    }
    this.x = clamp(this.x, this.radius, VIEW.width - this.radius);
    this.y = clamp(this.y, this.radius, VIEW.height - this.radius);
    if (this.invulnerableUntil > 0) this.invulnerableUntil -= dt;
  }
}

/** A salvage orb: gold, spinning, worth points times the combo. */
export class Orb {
  constructor(x, y, fallSpeed, rng) {
    this.kind = 'orb';
    this.x = x;
    this.y = y;
    this.radius = ORB.radius;
    this.fallSpeed = fallSpeed;
    this.spin = range(rng, 0, Math.PI * 2);
    this.spinSpeed = range(rng, 1.5, 3.5);
    this.wobble = range(rng, 0, Math.PI * 2);
    this.wobbleSpeed = range(rng, 0.8, 1.6);
    this.baseX = x;
  }

  update(dt) {
    this.y += this.fallSpeed * dt;
    this.spin += this.spinSpeed * dt;
    this.wobble += this.wobbleSpeed * dt;
    this.x = this.baseX + Math.sin(this.wobble) * 22;
  }

  get offBottom() {
    return this.y - this.radius > VIEW.height;
  }

  hits(drone) {
    return distance(this.x, this.y, drone.x, drone.y) < this.radius + drone.radius - 4;
  }
}

/** A volatile mine: red, spiked, pulsing. Touch it and lose a life. */
export class Mine {
  constructor(x, y, fallSpeed, rng) {
    this.kind = 'mine';
    this.x = x;
    this.y = y;
    this.radius = MINE.radius;
    this.fallSpeed = fallSpeed;
    this.drift = range(rng, -MINE.drift, MINE.drift);
    this.phase = range(rng, 0, Math.PI * 2);
    this.pulseSpeed = range(rng, 3, 5);
  }

  update(dt) {
    this.y += this.fallSpeed * dt;
    this.x += this.drift * dt;
    this.phase += this.pulseSpeed * dt;
    if (this.x < this.radius || this.x > VIEW.width - this.radius) {
      this.drift = -this.drift;
      this.x = clamp(this.x, this.radius, VIEW.width - this.radius);
    }
  }

  get offBottom() {
    return this.y - this.radius > VIEW.height;
  }

  /** Radius of the pulsing danger ring the renderer draws around a mine. */
  dangerRingRadius() {
    return this.radius * (1 + Math.sin(this.phase) * 0.12) + 9 + Math.sin(this.phase) * 3;
  }

  hits(drone) {
    return distance(this.x, this.y, drone.x, drone.y) < this.radius + drone.radius - 6;
  }
}

/** A bolt the drone fires upward to crack mines open. */
export class Bolt {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = BULLET.radius;
    this.speed = BULLET.speed;
  }

  update(dt) {
    this.y -= this.speed * dt;
  }

  get offTop() {
    return this.y + this.radius < 0;
  }

  hits(mine) {
    return distance(this.x, this.y, mine.x, mine.y) < this.radius + mine.radius;
  }
}

/** One spark of a burst: position, velocity, life, colour, size. */
export class Particle {
  constructor(x, y, vx, vy, life, color, size) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    this.size = size;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 1 - 2.2 * dt;
    this.vy *= 1 - 2.2 * dt;
    this.life -= dt;
  }

  get alive() {
    return this.life > 0;
  }

  get alpha() {
    return Math.max(0, this.life / this.maxLife);
  }
}

/** A score number that floats up and fades where something was caught. */
export class Floater {
  constructor(x, y, text, color) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 1.1;
    this.maxLife = 1.1;
  }

  update(dt) {
    this.y -= 42 * dt;
    this.life -= dt;
  }

  get alive() {
    return this.life > 0;
  }

  get alpha() {
    return Math.max(0, this.life / this.maxLife);
  }
}
