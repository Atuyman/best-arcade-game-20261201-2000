// Entities: the player moth, glow-motes, ember wisps, particles and floating
// score text. Pure state + movement; drawing lives in render.js.
import {
  ARENA_W, ARENA_H, PLAYER_RADIUS, PLAYER_SPEED, PLAYER_ACCEL,
  PLAYER_FRICTION, DASH_SPEED, DASH_TIME, DASH_COOLDOWN, DASH_INVULN,
  HIT_INVULN, MOTE_VALUE, NEAR_MISS_VALUE, NEAR_MISS_RADIUS, WAVE_CLEAR_BONUS,
} from './config.js';
import { pickRng, pickInt } from './random.js';

export function createPlayer() {
  return {
    x: ARENA_W / 2,
    y: ARENA_H / 2 + 120,
    vx: 0,
    vy: 0,
    radius: PLAYER_RADIUS,
    face: -Math.PI / 2,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 0,
    dashDirY: -1,
    invuln: 0,
    trail: [],
  };
}

export function createMote(rng, y) {
  return {
    x: pickRng(rng, 40, ARENA_W - 40),
    y: y ?? pickRng(rng, -30, -10),
    vy: pickRng(rng, 34, 66),
    sway: pickRng(rng, 0.6, 1.8),
    phase: rng() * Math.PI * 2,
    radius: 9,
    value: MOTE_VALUE,
    pulse: rng() * Math.PI * 2,
  };
}

export function createWisp(rng, spec, kind) {
  const edge = pickInt(rng, 0, 3);
  let x = 0;
  let y = 0;
  if (edge === 0) { x = pickRng(rng, 0, ARENA_W); y = -24; }
  if (edge === 1) { x = ARENA_W + 24; y = pickRng(rng, 0, ARENA_H); }
  if (edge === 2) { x = pickRng(rng, 0, ARENA_W); y = ARENA_H + 24; }
  if (edge === 3) { x = -24; y = pickRng(rng, 0, ARENA_H); }
  const speed = spec.wispSpeed * pickRng(rng, 0.85, 1.25);
  return {
    kind: kind || 'ember',
    x,
    y,
    vx: 0,
    vy: 0,
    speed,
    radius: kind === 'spark' ? 11 : 15,
    angle: rng() * Math.PI * 2,
    orbit: pickRng(rng, 90, 170),
    orbitSpeed: pickRng(rng, 1.2, 2.2) * (rng() < 0.5 ? -1 : 1),
    wobble: rng() * Math.PI * 2,
    nearMissed: false,
    seed: rng() * 1000,
  };
}

export function createParticles(x, y, color, count, speed) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.3 + Math.random() * 0.7);
    parts.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
  return parts;
}

export function createFloatText(x, y, text, color) {
  return { x, y, text, color, life: 0.9, maxLife: 0.9 };
}

// Move the player from input intent; returns true while dashing.
export function movePlayer(player, input, dt) {
  let ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (ix === 0 && iy === 0 && input.mouseDown) {
    const dx = input.mouseX - player.x;
    const dy = input.mouseY - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 12) {
      ix = dx / d;
      iy = dy / d;
    }
  }
  const len = Math.hypot(ix, iy);
  if (len > 0) {
    ix /= len;
    iy /= len;
  }

  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.invuln > 0) player.invuln -= dt;

  if (input.dash && player.dashCooldown <= 0 && player.dashTimer <= 0) {
    player.dashTimer = DASH_TIME;
    player.dashCooldown = DASH_COOLDOWN;
    player.invuln = Math.max(player.invuln, DASH_INVULN);
    if (len > 0) {
      player.dashDirX = ix;
      player.dashDirY = iy;
    } else {
      player.dashDirX = Math.cos(player.face);
      player.dashDirY = Math.sin(player.face);
    }
  }

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.vx = player.dashDirX * DASH_SPEED;
    player.vy = player.dashDirY * DASH_SPEED;
    player.trail.push({ x: player.x, y: player.y, life: 0.22 });
  } else {
    player.vx += ix * PLAYER_ACCEL * dt;
    player.vy += iy * PLAYER_ACCEL * dt;
    const damp = Math.exp(-PLAYER_FRICTION * dt);
    player.vx *= damp;
    player.vy *= damp;
    const sp = Math.hypot(player.vx, player.vy);
    if (sp > PLAYER_SPEED) {
      player.vx = (player.vx / sp) * PLAYER_SPEED;
      player.vy = (player.vy / sp) * PLAYER_SPEED;
    }
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(player.radius, Math.min(ARENA_W - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(ARENA_H - player.radius, player.y));
  if (Math.hypot(player.vx, player.vy) > 20) {
    player.face = Math.atan2(player.vy, player.vx);
  }
  for (const t of player.trail) t.life -= dt;
  player.trail = player.trail.filter((t) => t.life > 0);
  return player.dashTimer > 0;
}

export function moveMote(mote, dt, time) {
  mote.y += mote.vy * dt;
  mote.x += Math.sin(time * mote.sway + mote.phase) * 22 * dt;
  mote.pulse += dt * 4;
}

export function moveWisp(wisp, player, dt, time) {
  const dx = player.x - wisp.x;
  const dy = player.y - wisp.y;
  const d = Math.hypot(dx, dy) || 1;
  if (wisp.kind === 'ember') {
    // Slow chaser with a wobble, so its path stays readable.
    const wob = Math.sin(time * 2 + wisp.wobble) * 0.5;
    const ax = dx / d;
    const ay = dy / d;
    wisp.vx = (ax * Math.cos(wob) - ay * Math.sin(wob)) * wisp.speed;
    wisp.vy = (ax * Math.sin(wob) + ay * Math.cos(wob)) * wisp.speed;
  } else if (wisp.kind === 'spark') {
    // Fast, straight, telegraphed: locks its line once and holds it.
    if (wisp.vx === 0 && wisp.vy === 0) {
      wisp.vx = (dx / d) * wisp.speed * 2.1;
      wisp.vy = (dy / d) * wisp.speed * 2.1;
    }
  } else {
    // Orbiter: circles the player, slowly closing in.
    wisp.angle += wisp.orbitSpeed * dt;
    wisp.orbit = Math.max(70, wisp.orbit - 14 * dt);
    const tx = player.x + Math.cos(wisp.angle) * wisp.orbit;
    const ty = player.y + Math.sin(wisp.angle) * wisp.orbit;
    wisp.vx = (tx - wisp.x) * 2.2;
    wisp.vy = (ty - wisp.y) * 2.2;
  }
  wisp.x += wisp.vx * dt;
  wisp.y += wisp.vy * dt;
}

// Resolve one frame of pickups, hits and near misses. Mutates game state.
export function resolveContacts(game, sfx) {
  const { player } = game;
  for (let i = game.motes.length - 1; i >= 0; i--) {
    const m = game.motes[i];
    const d = Math.hypot(m.x - player.x, m.y - player.y);
    if (d < m.radius + player.radius + 6) {
      game.motes.splice(i, 1);
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      const mult = comboMultiplier(game.streak);
      const pts = m.value * mult;
      game.score += pts;
      game.collected += 1;
      game.totalCollected += 1;
      game.particles.push(...createParticles(m.x, m.y, '#ffd75e', 10, 130));
      game.floats.push(createFloatText(m.x, m.y - 14, `+${pts}`, '#ffd75e'));
      sfx.pickup(mult);
      if (game.collected >= game.spec.quota) {
        game.wave += 1;
        game.score += WAVE_CLEAR_BONUS;
        game.collected = 0;
        game.banner = { text: `WAVE ${game.wave}`, sub: `+${WAVE_CLEAR_BONUS} WAVE BONUS`, timer: 1.6 };
        game.floats.push(createFloatText(player.x, player.y - 30, `WAVE CLEAR +${WAVE_CLEAR_BONUS}`, '#7ef0ff'));
        sfx.waveClear();
      }
    }
  }

  if (player.invuln > 0) return;
  for (const w of game.wisps) {
    const d = Math.hypot(w.x - player.x, w.y - player.y);
    if (d < w.radius + player.radius - 2) {
      game.lives -= 1;
      game.streak = 0;
      player.invuln = HIT_INVULN;
      player.vx = ((player.x - w.x) / (d || 1)) * 420;
      player.vy = ((player.y - w.y) / (d || 1)) * 420;
      game.shake = 0.35;
      game.particles.push(...createParticles(player.x, player.y, '#ff4d6d', 22, 260));
      game.floats.push(createFloatText(player.x, player.y - 26, 'HIT!', '#ff4d6d'));
      sfx.hit();
      if (game.lives <= 0) {
        game.state = 'over';
        game.finalScore = game.score;
        sfx.gameOver();
      }
      return;
    }
    // Near miss: a wisp that brushes past pays for the risk.
    if (!w.nearMissed && d < w.radius + player.radius + NEAR_MISS_RADIUS && d >= w.radius + player.radius - 2) {
      w.nearMissed = true;
      game.score += NEAR_MISS_VALUE;
      game.floats.push(createFloatText(player.x, player.y - 26, `CLOSE! +${NEAR_MISS_VALUE}`, '#ff9f1c'));
      sfx.nearMiss();
    }
  }
}

export function comboMultiplier(streak) {
  return Math.min(1 + Math.floor(streak / 4), 8);
}
