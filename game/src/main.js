// NOVA NET — bootstrap and the main loop. Wires the canvas, the input,
// the sound bank and the game together, then steps the game at the display
// rate. A ?shot=<scene>&seed=<n> URL stages a screenshot scene instead
// of the title screen; played normally the game starts on the title.

import { VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { stageShot } from './shots.js';
import { Game } from './world.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const sounds = new SoundBank();
const input = new Input(canvas);
const game = new Game(sounds);
const renderer = new Renderer(canvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
  stageShot(game, shot, seed);
}

let last = performance.now();

// A handle for play-testing from the console: __novaNet.game.
window.__novaNet = { game };

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(input, dt);
  renderer.draw(game);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
