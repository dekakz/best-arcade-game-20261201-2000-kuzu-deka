# Emberfall

[![Competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/dekakz/best-arcade-game-20261201-2000-kuzu-deka/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/dekakz/best-arcade-game-20261201-2000-kuzu-deka/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Emberfall** — a complete, original arcade game for the [best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) on make.fun.

You are the Lantern Keeper. Embers fall from the night sky — catch them in your
lantern's glow. Golden embers are worth five times as much but fall fast in
wide arcs. Ash-bombs cost a life. A wildfire ember sets the sky alight:
double points for six seconds, but it calls down extra ash. Chained catches
raise your combo multiplier; dropping an ember breaks it. Each wave falls
faster, denser, and with stronger wind.

## Play

- Move the lantern with the **mouse** or **← / →** (or A / D).
- **P** pauses. **R** restarts instantly after game over.
- Score at the top, lives in the top-left corner, wave number top-right.
- Game over shows the final score and the best score.

## Run it

Static files, no build step, no network request:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` + `src/` ES modules)
- `screenshots/` — real renders of the game's own code
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` (run with `MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

## License

MIT. See [LICENSE](LICENSE).
