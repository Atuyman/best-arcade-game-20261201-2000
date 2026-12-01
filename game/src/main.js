// Lumen Harvest — boot, state machine and the fixed-step game loop.
// One clear job: own the game object and drive it; rules live in entities.js
// and waves.js, drawing in render.js, sound in audio.js.
import { ARENA_W, ARENA_H, START_LIVES, waveSpec } from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import {
  createPlayer, movePlayer, moveMote, moveWisp, resolveContacts,
} from './entities.js';
import { createDirector, retargetDirector, updateDirector } from './waves.js';
import { createSfx } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261202');
const shot = params.get('shot');

const sfx = createSfx();
const input = createInput(canvas);

const game = {
  state: 'title', // title | play | paused | over
  rng: makeRng(seed),
  player: createPlayer(),
  motes: [],
  wisps: [],
  particles: [],
  floats: [],
  score: 0,
  finalScore: 0,
  bestScore: 0,
  lives: START_LIVES,
  wave: 1,
  spec: waveSpec(1),
  collected: 0,
  totalCollected: 0,
  streak: 0,
  bestStreak: 0,
  time: 0,
  shake: 0,
  banner: null,
  director: null,
  shotReady: false,
};
game.director = createDirector(1);

function resetGame() {
  game.state = 'play';
  game.rng = makeRng((seed + Date.now() % 100000) >>> 0);
  game.player = createPlayer();
  game.motes = [];
  game.wisps = [];
  game.particles = [];
  game.floats = [];
  game.score = 0;
  game.finalScore = 0;
  game.lives = START_LIVES;
  game.wave = 1;
  game.spec = waveSpec(1);
  game.collected = 0;
  game.totalCollected = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.shake = 0;
  game.banner = { text: 'WAVE 1', sub: 'Catch the glow — dodge the embers', timer: 1.6 };
  game.director = createDirector(1);
}

function update(dt) {
  const inp = input.poll();
  sfx.setMuted(inp.mute);

  if (game.state === 'title') {
    if (inp.anyKey || inp.mouseDown) {
      sfx.unlock();
      sfx.start();
      resetGame();
    }
    return;
  }
  if (game.state === 'over') {
    if (inp.restart || inp.anyKey) {
      sfx.start();
      resetGame();
    }
    return;
  }
  if (inp.pause) {
    game.state = game.state === 'paused' ? 'play' : 'paused';
  }
  if (game.state === 'paused') return;

  game.time += dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.banner) {
    game.banner.timer -= dt;
    if (game.banner.timer <= 0) game.banner = null;
  }

  movePlayer(game.player, inp, dt);
  updateDirector(game.director, game, dt);
  for (const m of game.motes) moveMote(m, dt, game.time);
  for (const w of game.wisps) moveWisp(w, game.player, dt, game.time);
  game.motes = game.motes.filter((m) => m.y < ARENA_H + 30);
  game.wisps = game.wisps.filter(
    (w) => w.x > -80 && w.x < ARENA_W + 80 && w.y > -80 && w.y < ARENA_H + 80,
  );

  const beforeWave = game.wave;
  resolveContacts(game, sfx);
  if (game.wave !== beforeWave) {
    game.spec = waveSpec(game.wave);
    retargetDirector(game.director, game.wave);
  }

  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const f of game.floats) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  game.floats = game.floats.filter((f) => f.life > 0);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else if (!game.shotReady) update(0); // staged scenes animate via settle(), not input
  render(ctx, game, game.time);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(game, shot);
  window.__shotReady = true;
  // Keep the staged scene breathing: drift motes/wisps without player input.
  const tick = () => {
    if (game.state !== 'title') game.time += 1 / 60;
    for (const m of game.motes) moveMote(m, 1 / 60, game.time);
    for (const w of game.wisps) moveWisp(w, game.player, 1 / 60, game.time);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
requestAnimationFrame(frame);
