// Lumen Harvest — tuning constants and palette. One clear job: every number
// that shapes how the game feels lives here, so balancing never touches logic.
export const ARENA_W = 1280;
export const ARENA_H = 800;

export const PLAYER_RADIUS = 16;
export const PLAYER_SPEED = 340;
export const PLAYER_ACCEL = 2600;
export const PLAYER_FRICTION = 6.5;

export const DASH_SPEED = 900;
export const DASH_TIME = 0.16;
export const DASH_COOLDOWN = 1.1;
export const DASH_INVULN = 0.25;

export const START_LIVES = 3;
export const HIT_INVULN = 1.6;
export const MOTE_VALUE = 10;
export const NEAR_MISS_VALUE = 15;
export const NEAR_MISS_RADIUS = 52;
export const WAVE_CLEAR_BONUS = 150;

export const COLORS = {
  bgTop: '#141838',
  bgBottom: '#0b0d1f',
  mote: '#ffd75e',
  moteCore: '#fff3b0',
  wisp: '#ff4d6d',
  wispCore: '#ff8fa3',
  spark: '#ff9f1c',
  orbiter: '#c77dff',
  player: '#7ef0ff',
  playerCore: '#e8fdff',
  hud: '#f4f6ff',
  hudDim: '#9aa3c7',
  banner: '#ffd75e',
  danger: '#ff4d6d',
};

export function waveSpec(wave) {
  // Escalation a player can read: more wisps, faster, new kinds, bigger quota.
  return {
    quota: 8 + wave * 4,
    wisps: Math.min(3 + wave * 2, 26),
    wispSpeed: 62 + wave * 9,
    spawnInterval: Math.max(0.55, 1.5 - wave * 0.09),
    chasers: wave >= 2 ? Math.min(wave - 1, 6) : 0,
    orbiters: wave >= 3 ? Math.min(wave - 2, 5) : 0,
    sparks: wave >= 4 ? Math.min((wave - 3) * 2, 8) : 0,
  };
}
