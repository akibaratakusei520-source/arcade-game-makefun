// NOVA NET — tuning constants. One place holds every number the game
// balances on, so a wave or a score value changes here and nowhere else.

export const VIEW = { width: 1280, height: 800 };

export const DRONE = {
  radius: 18,
  // Keyboard thrust speed, pixels per second.
  speed: 560,
  // How fast the drone chases the mouse (1 = instant, smaller = heavier).
  mouseFollow: 14,
  // Seconds of blinking safety after a mine hit.
  invulnerableSeconds: 1.6,
};

export const ORB = {
  radius: 13,
  // Base points for one salvage orb, before the combo multiplier.
  basePoints: 10,
  // Fall speed range at wave 1, pixels per second.
  fallMin: 70,
  fallMax: 150,
  // Each wave adds this much fall speed.
  fallPerWave: 9,
};

export const MINE = {
  radius: 17,
  basePoints: 25,
  fallMin: 55,
  fallMax: 120,
  fallPerWave: 7,
  // Side-to-side drift amplitude, pixels per second.
  drift: 46,
};

export const BULLET = {
  radius: 4,
  speed: 980,
};

// Energy cells: shots cost one, salvage and slow regen refill them.
export const ENERGY = {
  max: 5,
  start: 3,
  regenSeconds: 5,
  // Seconds between "no energy" buzzes when the player keeps firing dry.
  deniedCooldownSeconds: 0.5,
};

// A wave ends after this many salvage orbs are netted.
export const ORBS_PER_WAVE = 10;

// Spawning: interval shrinks and the mine share grows as waves climb.
export function spawnIntervalSeconds(wave) {
  return Math.max(0.34, 1.05 - wave * 0.07);
}

export function mineChance(wave) {
  return Math.min(0.46, 0.16 + wave * 0.03);
}

// Combo multiplier caps here: a long streak still pays, just not forever.
export function comboMultiplier(combo) {
  return Math.min(combo, 8);
}

export const LIVES_START = 3;

export const COLORS = {
  backgroundTop: '#070b1e',
  backgroundBottom: '#12082b',
  nebulaA: 'rgba(88, 60, 220, 0.20)',
  nebulaB: 'rgba(20, 160, 190, 0.16)',
  nebulaC: 'rgba(220, 60, 140, 0.12)',
  hudText: '#eaf6ff',
  hudDim: '#8fa8c8',
  gold: '#ffd75e',
  goldCore: '#fff3b0',
  mineRed: '#ff4d6d',
  mineCore: '#ff8fa3',
  bullet: '#7df9ff',
  droneBody: '#37e0a0',
  droneTrim: '#b8ffe4',
  danger: '#ff5d73',
};
