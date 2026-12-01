// Rendering: background, entities and the HUD. One clear job: everything the
// player sees, drawn from game state — no logic lives here.
import { ARENA_W, ARENA_H, COLORS } from './config.js';
import { comboMultiplier } from './entities.js';

function drawBackground(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA_H);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  // Drifting starfield, cheap and readable behind play.
  ctx.fillStyle = 'rgba(244, 246, 255, 0.35)';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173.3) % ARENA_W;
    const sy = ((i * 97.7) % ARENA_H + time * (6 + (i % 5))) % ARENA_H;
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = 0.12 + 0.25 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawMote(ctx, m) {
  const pulse = 1 + 0.18 * Math.sin(m.pulse);
  const r = m.radius * pulse;
  const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r * 2.6);
  glow.addColorStop(0, 'rgba(255, 215, 94, 0.55)');
  glow.addColorStop(1, 'rgba(255, 215, 94, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.mote;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.moteCore;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawWisp(ctx, w, time) {
  const color = w.kind === 'spark' ? COLORS.spark : w.kind === 'orbiter' ? COLORS.orbiter : COLORS.wisp;
  const core = w.kind === 'spark' ? '#ffd166' : w.kind === 'orbiter' ? '#e0aaff' : COLORS.wispCore;
  const flicker = 1 + 0.12 * Math.sin(time * 9 + w.seed);
  const glow = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.radius * 2.4);
  glow.addColorStop(0, color + 'cc');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius * 2.4 * flicker, 0, Math.PI * 2);
  ctx.fill();
  // Jagged ember body: a spiky ring reads as danger at a glance.
  ctx.fillStyle = color;
  ctx.beginPath();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + time * 1.5;
    const rr = i % 2 === 0 ? w.radius * flicker : w.radius * 0.55;
    const px = w.x + Math.cos(a) * rr;
    const py = w.y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius * 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: two dark dots that read as a face at a glance.
  ctx.fillStyle = '#1b1030';
  ctx.beginPath();
  ctx.arc(w.x - 4, w.y - 2, 2.2, 0, Math.PI * 2);
  ctx.arc(w.x + 4, w.y - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, p, time) {
  for (const t of p.trail) {
    ctx.globalAlpha = (t.life / 0.22) * 0.35;
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(t.x, t.y, p.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Blink while invulnerable so every death has a visible reason.
  if (p.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.6);
  glow.addColorStop(0, 'rgba(126, 240, 255, 0.5)');
  glow.addColorStop(1, 'rgba(126, 240, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 2.6, 0, Math.PI * 2);
  ctx.fill();
  // A little lantern-moth: round body, two wings, bright core.
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.face);
  ctx.fillStyle = COLORS.player;
  const flap = Math.sin(time * 14) * 0.35;
  ctx.beginPath();
  ctx.ellipse(-2, -p.radius * 0.9, p.radius * 0.9, p.radius * 0.45 * (1 + flap), -0.5, 0, Math.PI * 2);
  ctx.ellipse(-2, p.radius * 0.9, p.radius * 0.9, p.radius * 0.45 * (1 + flap), 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, p.radius * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.playerCore;
  ctx.beginPath();
  ctx.arc(p.radius * 0.25, 0, p.radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloats(ctx, floats) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px system-ui, sans-serif';
  for (const f of floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  ctx.textAlign = 'center';
  // Score across the top, big enough to read when the sheet shrinks it.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('S C O R E', ARENA_W / 2, 34);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(String(game.score).padStart(6, '0'), ARENA_W / 2, 76);
  const mult = comboMultiplier(game.streak);
  if (game.streak >= 4) {
    ctx.fillStyle = COLORS.banner;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(`COMBO x${mult}  ·  ${game.streak} IN A ROW`, ARENA_W / 2, 104);
  }
  // Wave number, top-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('WAVE', 28, 34);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(String(game.wave), 28, 72);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`COLLECT ${game.collected}/${game.spec.quota}`, 28, 100);
  // Lives / credits, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('LIVES', ARENA_W - 28, 34);
  ctx.font = '32px system-ui, sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < game.lives ? '♥' : '♡';
  ctx.fillStyle = game.lives === 1 ? COLORS.danger : COLORS.wisp;
  ctx.fillText(hearts, ARENA_W - 28, 72);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`DASH ${game.player.dashCooldown <= 0 ? 'READY' : '···'}`, ARENA_W - 28, 100);
}

function drawBanner(ctx, banner) {
  const a = Math.min(1, banner.timer * 2);
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(banner.text, ARENA_W / 2, ARENA_H / 2 - 10);
  if (banner.sub) {
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(banner.sub, ARENA_W / 2, ARENA_H / 2 + 32);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, game, time) {
  ctx.fillStyle = 'rgba(11, 13, 31, 0.45)';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center';
  const bob = Math.sin(time * 2) * 6;
  ctx.fillStyle = COLORS.banner;
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('LUMEN', ARENA_W / 2, 250 + bob);
  ctx.fillStyle = COLORS.player;
  ctx.fillText('HARVEST', ARENA_W / 2, 350 + bob);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Catch the falling glow. Dodge the ember wisps.', ARENA_W / 2, 420);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Move — WASD / arrows, or hold the mouse', ARENA_W / 2, 480);
  ctx.fillText('Dash — SPACE (brief shield)  ·  Pause — P  ·  Sound — M', ARENA_W / 2, 512);
  ctx.fillText('Chain pickups to raise your combo. Near misses pay for risk.', ARENA_W / 2, 544);
  ctx.fillStyle = game.bestScore > 0 ? COLORS.hudDim : COLORS.hud;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(
    game.bestScore > 0 ? `BEST SCORE ${game.bestScore}` : 'PRESS ENTER OR CLICK TO PLAY',
    ARENA_W / 2, 620,
  );
  if (game.bestScore > 0) {
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('PRESS ENTER OR CLICK TO PLAY', ARENA_W / 2, 656);
  }
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(11, 13, 31, 0.72)';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('GAME OVER', ARENA_W / 2, 260);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('F I N A L   S C O R E', ARENA_W / 2, 340);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText(String(game.finalScore), ARENA_W / 2, 440);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`WAVE REACHED ${game.wave}   ·   BEST COMBO x${comboMultiplier(game.bestStreak)}   ·   MOTES ${game.totalCollected}`, ARENA_W / 2, 510);
  if (game.finalScore >= game.bestScore && game.finalScore > 0) {
    ctx.fillStyle = COLORS.banner;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', ARENA_W / 2, 560);
  }
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', ARENA_W / 2, 630);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(11, 13, 31, 0.6)';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('PAUSED', ARENA_W / 2, ARENA_H / 2);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Press P to resume', ARENA_W / 2, ARENA_H / 2 + 44);
}

export function render(ctx, game, time) {
  ctx.save();
  if (game.shake > 0) {
    const mag = game.shake * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, time);
  for (const m of game.motes) drawMote(ctx, m);
  for (const w of game.wisps) drawWisp(ctx, w, time);
  if (game.state !== 'title') drawPlayer(ctx, game.player, time);
  drawParticles(ctx, game.particles);
  drawFloats(ctx, game.floats);
  ctx.restore();

  if (game.state === 'title') {
    drawTitle(ctx, game, time);
    return;
  }
  drawHud(ctx, game);
  if (game.banner) drawBanner(ctx, game.banner);
  if (game.state === 'over') drawGameOver(ctx, game);
  if (game.state === 'paused') drawPaused(ctx);
}
