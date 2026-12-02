// NOVA NET — the game itself: states, spawning, collisions, scoring,
// waves, lives and the game-over screen. Rendering lives in render.js;
// this file decides what happens, frame by frame.

import {
  COLORS,
  DRONE,
  ENERGY,
  LIVES_START,
  MINE,
  ORB,
  ORBS_PER_WAVE,
  VIEW,
  comboMultiplier,
  mineChance,
  spawnIntervalSeconds,
} from './config.js';
import { Bolt, Drone, Floater, Mine, Orb, Particle } from './entities.js';
import { clamp, mulberry32, range } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAYING = 'playing';
export const STATE_OVER = 'over';

export class Game {
  constructor(sounds) {
    this.sounds = sounds;
    this.rng = Math.random;
    this.state = STATE_TITLE;
    this.time = 0;
    this.score = 0;
    this.best = 0;
    this.lives = LIVES_START;
    this.wave = 1;
    this.combo = 0;
    this.orbsBanked = 0;
    this.energy = ENERGY.start;
    this.energyTimer = 0;
    this.spawnTimer = 0;
    this.shake = 0;
    this.lastDeniedAt = -10;
    this.waveBanner = 0;
    this.waveBannerText = '';
    this.drone = new Drone();
    this.orbs = [];
    this.mines = [];
    this.bolts = [];
    this.particles = [];
    this.floaters = [];
    this.messages = [];
    this.stars = this.buildStars();
  }

  /** Three parallax star layers, seeded once so the sky never flickers. */
  buildStars() {
    const rng = mulberry32(20261201);
    const layers = [];
    for (let layer = 0; layer < 3; layer++) {
      const stars = [];
      const count = 46 + layer * 30;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: rng() * VIEW.width,
          y: rng() * VIEW.height,
          size: 0.6 + layer * 0.7 + rng() * 0.9,
          twinkle: rng() * Math.PI * 2,
          speed: 6 + layer * 14,
        });
      }
      layers.push(stars);
    }
    return layers;
  }

  /** Start a fresh run from the title screen. */
  startRun() {
    this.state = STATE_PLAYING;
    this.score = 0;
    this.lives = LIVES_START;
    this.wave = 1;
    this.combo = 0;
    this.orbsBanked = 0;
    this.energy = ENERGY.start;
    this.energyTimer = 0;
    this.spawnTimer = 0.6;
    this.shake = 0;
    this.drone = new Drone();
    this.orbs = [];
    this.mines = [];
    this.bolts = [];
    this.particles = [];
    this.floaters = [];
    this.messages = [];
    this.showWaveBanner();
    this.sounds.waveStart(1);
  }

  showWaveBanner() {
    this.waveBanner = 2.2;
    this.waveBannerText = `WAVE ${this.wave}`;
  }

  /** One frame of game logic. dt is seconds, capped by the caller. */
  update(input, dt) {
    this.time += dt;
    this.updateStars(dt);
    this.updateParticles(dt);
    this.updateFloaters(dt);
    if (this.waveBanner > 0) this.waveBanner -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.4);

    if (this.state === STATE_TITLE) {
      this.drone.y = VIEW.height - 130 + Math.sin(this.time * 1.4) * 8;
      if (input.consume('Space') || input.consume('Enter') || input.consumeClick()) {
        this.sounds.unlock();
        this.startRun();
      }
      input.endFrame();
      return;
    }

    if (this.state === STATE_OVER) {
      if (input.consume('KeyR') || input.consume('Space') || input.consume('Enter') || input.consumeClick()) {
        this.sounds.unlock();
        this.startRun();
      }
      input.endFrame();
      return;
    }

    // --- playing ---
    if (input.consume('KeyP') || input.consume('Escape')) {
      this.state = STATE_TITLE;
      return;
    }
    this.drone.steer(input, dt);
    this.regenEnergy(dt);
    this.spawn(dt);
    this.updateOrbs(dt);
    this.updateMines(dt);
    this.updateBolts(dt);
    this.tryFire(input);
    input.endFrame();
  }

  updateStars(dt) {
    for (const layer of this.stars) {
      for (const star of layer) {
        star.y += star.speed * dt;
        star.twinkle += dt * 2;
        if (star.y > VIEW.height + 2) {
          star.y = -2;
          star.x = Math.random() * VIEW.width;
        }
      }
    }
  }

  regenEnergy(dt) {
    if (this.energy >= ENERGY.max) return;
    this.energyTimer += dt;
    if (this.energyTimer >= ENERGY.regenSeconds) {
      this.energyTimer = 0;
      this.energy += 1;
    }
  }

  spawn(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    this.spawnTimer = spawnIntervalSeconds(this.wave);
    const x = range(this.rng, 40, VIEW.width - 40);
    if (this.rng() < mineChance(this.wave)) {
      const speed = range(this.rng, MINE.fallMin, MINE.fallMax) + this.wave * MINE.fallPerWave;
      this.mines.push(new Mine(x, -30, speed, this.rng));
    } else {
      const speed = range(this.rng, ORB.fallMin, ORB.fallMax) + this.wave * ORB.fallPerWave;
      this.orbs.push(new Orb(x, -30, speed, this.rng));
    }
  }

  updateOrbs(dt) {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.update(dt);
      if (orb.offBottom) {
        // A salvage orb that slips past breaks the combo: chase them.
        this.orbs.splice(i, 1);
        if (this.combo > 0) {
          this.combo = 0;
          this.addMessage('Salvage lost — combo broken!');
        }
        continue;
      }
      if (orb.hits(this.drone)) {
        this.orbs.splice(i, 1);
        this.collectOrb(orb);
      }
    }
  }

  collectOrb(orb) {
    this.combo += 1;
    const points = ORB.basePoints * comboMultiplier(this.combo);
    this.score += points;
    this.orbsBanked += 1;
    if (this.energy < ENERGY.max) this.energy += 1;
    this.burst(orb.x, orb.y, COLORS.gold, 12, 160);
    this.floaters.push(new Floater(orb.x, orb.y - 18, `+${points}`, COLORS.goldCore));
    if (this.combo >= 3) {
      this.floaters.push(new Floater(orb.x, orb.y - 42, `COMBO x${comboMultiplier(this.combo)}`, COLORS.gold));
    }
    this.sounds.collect(this.combo);
    if (this.orbsBanked >= ORBS_PER_WAVE) {
      this.orbsBanked = 0;
      this.wave += 1;
      this.showWaveBanner();
      this.sounds.waveStart(this.wave);
      this.addMessage(`Wave ${this.wave} — the field thickens!`);
    }
  }

  updateMines(dt) {
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const mine = this.mines[i];
      mine.update(dt);
      if (mine.offBottom) {
        this.mines.splice(i, 1);
        continue;
      }
      if (!this.drone.invulnerable && mine.hits(this.drone)) {
        this.mines.splice(i, 1);
        this.hitMine(mine);
      }
    }
  }

  hitMine(mine) {
    this.lives -= 1;
    this.combo = 0;
    this.shake = 1;
    this.burst(mine.x, mine.y, COLORS.mineRed, 26, 260);
    this.burst(this.drone.x, this.drone.y, COLORS.droneBody, 14, 200);
    this.drone.invulnerableUntil = DRONE.invulnerableSeconds;
    this.sounds.hurt();
    this.sounds.explosion();
    if (this.lives <= 0) {
      this.endRun();
    } else {
      this.addMessage(`Hull hit! ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left.`);
    }
  }

  updateBolts(dt) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const bolt = this.bolts[i];
      bolt.update(dt);
      if (bolt.offTop) {
        this.bolts.splice(i, 1);
        continue;
      }
      for (let j = this.mines.length - 1; j >= 0; j--) {
        const mine = this.mines[j];
        if (bolt.hits(mine)) {
          this.mines.splice(j, 1);
          this.bolts.splice(i, 1);
          this.crackMine(mine);
          break;
        }
      }
    }
  }

  crackMine(mine) {
    const points = MINE.basePoints * comboMultiplier(Math.max(this.combo, 1));
    this.score += points;
    this.burst(mine.x, mine.y, COLORS.mineRed, 22, 240);
    this.floaters.push(new Floater(mine.x, mine.y - 18, `+${points}`, COLORS.mineCore));
    this.sounds.explosion();
  }

  tryFire(input) {
    const wantFire = input.fireHeld || input.consumeClick();
    if (!wantFire) return;
    if (this.energy < 1) {
      // Dry fire: a quiet buzz, throttled, so the player learns the cost.
      if (this.time - this.lastDeniedAt >= ENERGY.deniedCooldownSeconds) {
        this.lastDeniedAt = this.time;
        this.sounds.denied();
        this.floaters.push(new Floater(this.drone.x, this.drone.y - 40, 'NO ENERGY', COLORS.hudDim));
      }
      return;
    }
    this.energy -= 1;
    this.bolts.push(new Bolt(this.drone.x, this.drone.y - DRONE.radius - 6));
    this.sounds.shoot();
  }

  endRun() {
    this.state = STATE_OVER;
    this.best = Math.max(this.best, this.score);
    this.shake = 1;
    this.sounds.gameOver();
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = this.rng() * Math.PI * 2;
      const vel = range(this.rng, speed * 0.3, speed);
      this.particles.push(
        new Particle(
          x,
          y,
          Math.cos(angle) * vel,
          Math.sin(angle) * vel,
          range(this.rng, 0.35, 0.8),
          color,
          range(this.rng, 2, 5),
        ),
      );
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(dt);
      if (!p.alive) this.particles.splice(i, 1);
    }
  }

  updateFloaters(dt) {
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.update(dt);
      if (!f.alive) this.floaters.splice(i, 1);
    }
  }

  addMessage(text) {
    this.messages.push({ text, at: this.time });
    if (this.messages.length > 3) this.messages.shift();
  }

  /** Recent messages, newest last, still on screen. */
  visibleMessages() {
    return this.messages.filter((m) => this.time - m.at < 4);
  }
}
