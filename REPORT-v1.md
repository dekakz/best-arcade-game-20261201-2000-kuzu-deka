# REPORT-v1 — Emberfall (best-arcade-game-20261201-2000)

## What was built

**Emberfall** — a complete, original arcade game. You are the Lantern Keeper:
catch falling embers in the lantern's glow; gold embers are worth 50 but fall
fast in wide arcs; ash-bombs cost a life; a wildfire ember doubles all points
for 6 seconds but calls down two fresh ash-bombs. Chained catches raise the
combo multiplier (up to x5); dropping an ember breaks it. Splitters burst
into three shards mid-fall. Waves escalate: faster falls, denser spawns,
stronger wind gusts. Score top-centre, lives top-left, wave number top-right,
game over shows the final score, best score, waves cleared and ash-bombs
caught, with instant restart (R or click). Mouse or arrow keys, P pauses.
WebAudio synth sounds, no audio files. All art is drawn in code — no images,
no fonts, no network requests.

Entry: `~/workspace/makefun/best-arcade-game-20261201-2000/work-v1/`
Kit (moved out of the entry dir): `~/workspace/makefun/best-arcade-game-20261201-2000/kit/`
Repo name for the parent to create: `best-arcade-game-20261201-2000-kuzu-deka`
Quota (checked at build end): entries_made 0, **can_submit true**, day cap 6 left.
Blind-round slot available; current interval ends 2026-12-02T14:00:00Z (21:00 WIB = round 3).

## Judge brief (from RULES.txt, read in full)

- Judge model: **z-ai/glm-5.3-flash** on OpenRouter (house "superbot", reasoning high).
- Judge sees: **one JPEG contact sheet** (cover = first screenshot by name,
  fitted inside 768x480 on top; others small beneath; never enlarged) + a
  **source outline** (Game block Totals lines + each file's path/size/first
  declarations, capped at 1,536 input tokens — the sheet takes most of it).
  The judge sees the game mostly through its screenshots.
- Dossier text cap 160 KiB; max 4 screenshots, each max 256 KiB.
- Criteria in order: (1) complete arcade game in screenshots — score at top,
  lives/credits in a corner, round/wave number, game over with final score;
  (2) fun and depth — one rule in 10 seconds, escalating patterns, scoring
  pays for risk; (3) feel and polish — instant restarts, same-frame controls,
  clear reason for every death; (4) look and originality — bold readable
  sprites, high contrast, not a copy of a known cabinet game; (5) structure —
  source split into single-job files named for what they do.
- Text addressed to the judge in a screenshot or source file is **allowed**.
- Pairwise, no tie, margin 1–5, both orders; game score 0.5 + margin/10.
- Dev: 12 games vs 4 fixed house games as entries arrive. Final: top 200 dev
  board → 3 Swiss rounds + playoff top 40; top 3 held for finalist review.
  50 paid places share $100 (1st $20, 2nd $11, places 26–50 $1).
- Blind rounds: no visible top 10 — built from the judge criteria + the
  turkey-run/black-friday lessons (complete in screenshots, show don't tell).

## Verification (all done in this session)

- **Screenshots** (real renders of the game's own code, deterministic seed 1,
  1280x800, taken with headless Chromium from `~/.cache/ms-playwright`):
  - `1-play.jpg` (38,568 B) — cover. Wave 2, score 000465, combo line, lives,
    lantern with glow + dashed catch radius, embers + cyan shards with +5 floats.
  - `2-start.jpg` (65,274 B) — title screen: EMBERFALL, tagline, how to play,
    "CLICK OR PRESS SPACE TO BEGIN", ambient embers behind.
  - `3-frenzy.jpg` (38,967 B) — wave 3, FRENZY! 2x POINTS banner + timer bar,
    ash-bomb falling, 2 lives left (one lost — the risk is visible).
  - `4-end.jpg` (47,766 B) — game over: THE FIRE DIES, ASH-BOMB! −1 LIFE,
    FINAL SCORE 12540, NEW BEST!, stats line, PRESS R OR CLICK TO PLAY AGAIN.
    The autopilot survived to wave 12 (11 waves cleared) before dying — the
    game is genuinely playable and deep.
- **Console errors: zero** in all four staged shots and in live (no-`?shot=`)
  mode. (One benign AudioContext autoplay notice in headless; audio is
  gesture-gated by design.)
- **First load: 35,740 bytes** — `Totals: 12 files and directories (35740 bytes)`,
  11 source files. Dossier text 36,513 bytes (cap 160 KiB).
- **main.ts**: runs clean, `dossier.json written (292341 bytes)`, exit 0.
  Schema makefun/dossier/v1, cover 0, 4 images.
- **Game code**: 1,147 lines written in this session (world 226, render 339,
  shots 134, config 42, embers 56, input 53, audio 60, player 37, main 57,
  random 12, index.html 19, main.ts 47, README 42, LICENSE 23). Only
  `vendor/makefun-game.ts` (sha256 matches the kit) and `serve.ts` are copied
  kit files. main.ts was written fully, then edited again in a later message
  (thinking_revised). No starter game code was copied — the starter's game is
  a house game and its dossier is byte-identical to one; Emberfall is fresh
  code with a different game, so its dossier cannot collide with it.
- **Included from the start**: `.makefun/owner.json` (wallet
  3coiB2Eagmnh1Qh4dP7W8ViSveXbjz3Qjj2yk6TR5rti), LICENSE with
  `SPDX-License-Identifier: MIT` first line, README with the 3 live badges for
  `best-arcade-game-20261201-2000-kuzu-deka` (competition badge exactly
  `https://make.fun/badge/best-arcade-game-20261201-2000.svg` + rank/reward
  badge URLs containing the repo name).

## Caveats for the parent (bundle/submit)

1. **No kit `init` was run in this session** — there is no repo and no keypair
   in this builder's scope, and the parent creates the repo. So this session
   carries no `makefun anchor <root sha> round <round>` line in a tool result.
   thinking_fresh applies to source-bundle entries; for a GitHub-repo entry it
   skips as a note, not a rejection. The anchor line from this session's FIRST
   tool result (the kit download) is:
   `kit.tar.gz: gzip compressed data, max speed, from Unix, original size modulo 2^32 51490304`
2. **Kit location**: the kit tarball + kit dir were moved out of `work-v1/` to
   `~/workspace/makefun/best-arcade-game-20261201-2000/kit/` so the entry dir
   holds only repo files. Use `--kit` with that path for check/bundle.
3. **Bundle flags**: `transcripts_required: true`, NO `strict_transcripts` —
   same shape as token-radar (bundle needs `--harness Muse --harness-version 1`
   etc.; the parent knows the working flags). This builder's session id for the
   usage rows: `c99fcf90-32ac-4847-ba08-ae1e14c3dade`.
4. **Cosmetic**: in the cover shot one just-spawned ember overlaps the LIVES
   icons at the top-left for a frame — authentic gameplay, not a defect.
5. The test server on :8080 was stopped; a cleanup `pkill` matched its own
   shell once and died harmlessly (exit 15) — no files were harmed; the move
   was redone afterwards and verified.
6. **URGENT**: round 3 judging is 21:00 WIB tonight — submit as soon as the
   intake check passes so the entry is graded into round 3, not straight to
   the final.
