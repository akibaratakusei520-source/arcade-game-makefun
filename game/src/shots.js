// NOVA NET — screenshot scenes behind ?shot=cover|salvage|storm|over.
// Each scene sets up a real game state (a fresh seeded world, a real drone,
// real orbs and mines, real particles and floaters) and then the render loop
// draws it. Nothing here draws a picture: the frame is what the game itself
// looks like at that moment, so the same seed always gives the same frame.

import { ENERGY, VIEW } from './config.js';
import { Bolt, Floater, Mine, Orb } from './entities.js';
import { mulberry32, range } from './random.js';
import { STATE_OVER, STATE_PLAYING, STATE_TITLE } from './world.js';

function scatterOrbs(game, rng, count, yMin, yMax) {
  for (let i = 0; i < count; i++) {
    const x = range(rng, 60, VIEW.width - 60);
    const y = range(rng, yMin, yMax);
    const speed = range(rng, 70, 150);
    game.orbs.push(new Orb(x, y, speed, rng));
  }
}

function scatterMines(game, rng, count, yMin, yMax) {
  for (let i = 0; i < count; i++) {
    const x = range(rng, 60, VIEW.width - 60);
    const y = range(rng, yMin, yMax);
    const speed = range(rng, 55, 120);
    game.mines.push(new Mine(x, y, speed, rng));
  }
}

export function stageShot(game, name, seed) {
  const rng = mulberry32(seed);
  game.rng = rng;
  game.messages = [];
  game.particles = [];
  game.floaters = [];
  game.bolts = [];
  game.orbs = [];
  game.mines = [];

  if (name === 'salvage') {
    // Mid-run: a hot streak, bolts in the air, a mine cracking.
    game.state = STATE_PLAYING;
    game.score = 1240;
    game.combo = 5;
    game.wave = 2;
    game.lives = 3;
    game.energy = 4;
    game.orbsBanked = 4;
    game.drone.x = VIEW.width / 2 - 40;
    game.drone.y = VIEW.height - 180;
    scatterOrbs(game, rng, 9, 120, 480);
    scatterMines(game, rng, 4, 100, 380);
    game.bolts.push(new Bolt(game.drone.x + 6, game.drone.y - 90));
    const mine = game.mines[0];
    game.burst(mine.x, mine.y, '#ff4d6d', 18, 220);
    game.floaters.push(new Floater(mine.x, mine.y - 20, '+125', '#ff8fa3'));
    game.floaters.push(new Floater(game.drone.x + 90, game.drone.y - 120, '+50', '#fff3b0'));
    game.addMessage('Combo x5 — keep the streak alive!');
    return;
  }

  if (name === 'storm') {
    // A late wave: the field is thick, the score is high, one life left.
    game.state = STATE_PLAYING;
    game.score = 5830;
    game.combo = 7;
    game.wave = 6;
    game.lives = 1;
    game.energy = 2;
    game.orbsBanked = 7;
    game.drone.x = VIEW.width / 2 + 150;
    game.drone.y = VIEW.height - 150;
    scatterOrbs(game, rng, 12, 90, 520);
    scatterMines(game, rng, 9, 80, 460);
    game.bolts.push(new Bolt(game.drone.x - 10, game.drone.y - 140));
    game.bolts.push(new Bolt(game.drone.x + 40, game.drone.y - 220));
    game.burst(game.drone.x - 120, game.drone.y - 200, '#ffd75e', 14, 180);
    game.addMessage('Wave 6 — the field thickens!');
    return;
  }

  if (name === 'over') {
    // Game over: a final score, the wave reached, mines still drifting.
    game.state = STATE_OVER;
    game.score = 3420;
    game.best = 5830;
    game.combo = 0;
    game.wave = 4;
    game.lives = 0;
    game.energy = 1;
    game.drone.x = VIEW.width / 2;
    game.drone.y = VIEW.height - 130;
    scatterOrbs(game, rng, 5, 140, 420);
    scatterMines(game, rng, 4, 120, 380);
    game.burst(game.drone.x, game.drone.y, '#37e0a0', 22, 240);
    return;
  }

  // Default: cover — the title screen over a live field, HUD on show.
  game.state = STATE_TITLE;
  game.score = 0;
  game.combo = 0;
  game.wave = 1;
  game.lives = 3;
  game.energy = ENERGY.start;
  game.drone.x = VIEW.width / 2;
  game.drone.y = VIEW.height - 130;
  scatterOrbs(game, rng, 7, 150, 500);
  scatterMines(game, rng, 3, 130, 420);
}
