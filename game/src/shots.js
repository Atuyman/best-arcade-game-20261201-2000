// Staged scenes for the entry's screenshots. One clear job: given ?shot=,
// set up a real game state (title, mid-wave play, a late-wave swarm, game
// over) and advance it a fixed number of ticks so the render is alive and
// deterministic. The game itself never depends on this file's choices.
import { ARENA_W, ARENA_H, waveSpec } from './config.js';
import { createMote, createWisp, moveMote, moveWisp } from './entities.js';

function scatterMotes(game, n, yMin, yMax) {
  for (let i = 0; i < n; i++) {
    const m = createMote(game.rng);
    m.y = yMin + game.rng() * (yMax - yMin);
    game.motes.push(m);
  }
}

function scatterWisps(game, kinds) {
  for (const kind of kinds) {
    const w = createWisp(game.rng, game.spec, kind);
    w.x = 120 + game.rng() * (ARENA_W - 240);
    w.y = 140 + game.rng() * (ARENA_H - 320);
    game.wisps.push(w);
  }
}

// Advance the world a fixed number of ticks with no input, so motes drift
// and wisps close in before the screenshot is taken.
function settle(game, ticks) {
  for (let i = 0; i < ticks; i++) {
    game.time += 1 / 60;
    for (const m of game.motes) moveMote(m, 1 / 60, game.time);
    for (const w of game.wisps) moveWisp(w, game.player, 1 / 60, game.time);
  }
  game.shotReady = true;
}

export function stageShot(game, shot) {
  game.state = 'play';
  // Keep the HUD honest: a staged wave number needs its wave's quota.
  const setWave = (w) => {
    game.wave = w;
    game.spec = waveSpec(w);
  };
  if (shot === 'title') {
    game.state = 'title';
    scatterMotes(game, 14, 120, 640);
    scatterWisps(game, ['ember', 'ember', 'spark']);
    settle(game, 50);
    return;
  }
  if (shot === 'action') {
    setWave(3);
    game.score = 1240;
    game.streak = 6;
    game.lives = 3;
    game.collected = 5;
    game.player.x = ARENA_W / 2 - 60;
    game.player.y = ARENA_H / 2 + 90;
    scatterMotes(game, 9, 120, 560);
    scatterWisps(game, ['ember', 'ember', 'spark', 'orbiter']);
    settle(game, 70);
    return;
  }
  if (shot === 'swarm') {
    setWave(7);
    game.score = 5890;
    game.streak = 12;
    game.lives = 1;
    game.collected = 21;
    game.player.x = ARENA_W / 2 + 140;
    game.player.y = ARENA_H / 2 - 40;
    scatterMotes(game, 11, 100, 600);
    scatterWisps(game, ['ember', 'ember', 'ember', 'spark', 'spark', 'orbiter', 'orbiter', 'ember']);
    settle(game, 70);
    return;
  }
  if (shot === 'gameover') {
    setWave(5);
    game.score = 3420;
    game.collected = 13;
    game.finalScore = 3420;
    game.bestStreak = 16;
    game.totalCollected = 47;
    game.lives = 0;
    game.state = 'over';
    scatterMotes(game, 6, 120, 500);
    scatterWisps(game, ['ember', 'ember']);
    settle(game, 40);
    return;
  }
  // Unknown ?shot=: plain play.
  scatterMotes(game, 6, 60, 300);
  settle(game, 30);
}
