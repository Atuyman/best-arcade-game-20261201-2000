// Wave director: when to spawn motes and wisps, and what mix each wave gets.
// One clear job: pacing. The game loop asks it for spawns; it owns the timers.
import { waveSpec } from './config.js';
import { createMote, createWisp } from './entities.js';

export function createDirector(wave) {
  return {
    wave,
    spec: waveSpec(wave),
    moteTimer: 0,
    wispTimer: 1.2,
    spawnedWisps: 0,
  };
}

export function retargetDirector(director, wave) {
  director.wave = wave;
  director.spec = waveSpec(wave);
  director.spawnedWisps = 0;
  director.wispTimer = 1.0;
}

export function updateDirector(director, game, dt) {
  const { spec } = director;
  director.moteTimer -= dt;
  director.wispTimer -= dt;

  // Keep a steady field of motes to chase: top up toward the wave's quota.
  const wantMotes = Math.min(4 + Math.floor(spec.quota / 3), 12);
  if (director.moteTimer <= 0 && game.motes.length < wantMotes) {
    game.motes.push(createMote(game.rng));
    director.moteTimer = 0.5;
  }

  if (director.wispTimer <= 0 && director.spawnedWisps < spec.wisps) {
    let kind = 'ember';
    const chasersLeft = spec.chasers - game.wisps.filter((w) => w.kind === 'ember').length;
    const orbitersLeft = spec.orbiters - game.wisps.filter((w) => w.kind === 'orbiter').length;
    const sparksLeft = spec.sparks - game.wisps.filter((w) => w.kind === 'spark').length;
    if (orbitersLeft > 0 && game.rng() < 0.3) kind = 'orbiter';
    else if (sparksLeft > 0 && game.rng() < 0.35) kind = 'spark';
    else if (chasersLeft <= 0 && game.rng() < 0.5) kind = 'spark';
    game.wisps.push(createWisp(game.rng, spec, kind));
    director.spawnedWisps += 1;
    director.wispTimer = spec.spawnInterval;
  }
}
