# Lumen Harvest — an original arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Atuyman/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Atuyman/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original 2D arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). You are Pip, a little lantern-moth harvesting falling glow-motes while ember wisps hunt you. Chain pickups to raise your combo, brush past wisps for near-miss bonuses, and dash through danger — one rule learned in ten seconds, a hundred waves to master.

## How to play

Serve `game/` with any static server (or `node serve.ts`) and open it in desktop Chrome. No network requests, no build step.

- **Move:** WASD / arrow keys, or hold the mouse button to steer toward the cursor
- **Dash:** SPACE — a short burst with a brief shield (1.1s cooldown)
- **Pause:** P · **Sound:** M · **Restart after game over:** R or click

## Harvest

- Motes drift down from the top of the arena. Catch them to score: every 4 in a row raises your combo multiplier, up to x8.
- A wisp that brushes past without touching you pays a CLOSE! bonus — risk is rewarded.
- Touching a wisp costs a life and resets your combo. You have 3 lives; a dash makes you briefly untouchable.
- Collect the wave's quota of motes to clear the wave and earn a bonus. Each wave adds more wisps, faster ones, and new kinds: chasers, then orbiters, then fast sparks.
- Game over shows your final score, the wave you reached, and your best combo.

## Entry

- `main.ts` — the Node 22 program that hands the game in (copies `game/` and `screenshots/`, writes `dossier.json` with `vendor/makefun-game.ts`).
- `game/` — the playable game, static files only.
- `screenshots/` — four real renders of the game (action, title, late wave, game over).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Run it locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## License

MIT — see [LICENSE](LICENSE).
