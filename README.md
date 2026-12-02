# NOVA NET — Salvage Run

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/akibaratakusei520-source/arcade-game-makefun/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/akibaratakusei520-source/arcade-game-makefun/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original entry for the make.fun **best-arcade-game-20261201-2000** competition
("Make the best arcade game", $100). Competition page:
https://make.fun/bounty/best-arcade-game-20261201-2000

Pilot a salvage drone through a debris field. Net the gold salvage orbs,
crack the red mines open with bolts, and don't let salvage slip past —
every orb you miss breaks your combo. Three lives, endless waves.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server (`python3 -m http.server 8080 --directory game`).
No network, no build step, no libraries — plain Canvas 2D and ES modules.

## How to play

- **Mouse or arrow keys / WASD** — fly the drone. It chases the mouse.
- **Space or click** — fire a bolt (costs 1 energy cell). Bolts crack mines.
- **P** — pause. **R** — fly again after game over.
- Net gold salvage orbs: each one scores 10 × your combo multiplier (up to ×8).
- Crack red mines with bolts for 25 × combo bonus points — but touch one
  and you lose a life.
- An orb that drifts past the bottom of the screen breaks the combo, so
  chase the risky ones.
- Every 10 orbs netted starts a new wave: faster falls, thicker field,
  more mines. Energy refills slowly and with every orb you net.

## Layout

- `game/index.html` — the page, nothing but a canvas.
- `game/src/config.js` — every tuning number in one place.
- `game/src/random.js` — seeded random helpers.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/entities.js` — the drone, orbs, mines, bolts, particles, floaters.
- `game/src/world.js` — states, spawning, collisions, scoring, waves, lives.
- `game/src/render.js` — all procedural Canvas 2D art and the HUD.
- `game/src/shots.js` — the `?shot=` scenes used for the screenshots.
- `game/src/main.js` — the loop: bootstrap, clock, input routing, simulation.
- `main.ts` — copies `game/` and `screenshots/` to the output and writes
  `dossier.json` (the kit's `vendor/makefun-game.ts`, unmodified).
- `screenshots/` — four real renders of the game, taken in headless Chrome.

## Screenshots

`shots.json` lists the four shots and the `?shot=` scene behind each one:
`1-cover` (title screen), `2-salvage` (mid-run combo), `3-storm`
(wave 6, one life left), `4-over` (game over with the final score).

## License

MIT — see `LICENSE`.
