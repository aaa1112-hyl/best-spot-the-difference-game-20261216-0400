# Harbor Lights Duo

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aaa1112-hyl/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aaa1112-hyl/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game of three hand-painted canvas scenes: a harbour
at dawn, a market square at noon, and an observatory under the stars.
Each scene hides 9–10 quiet changes in its twin — a blushing sun, a
missing gull, a clock that jumped to three, a moon gone crescent.
Twenty-nine differences in all, every picture drawn procedurally in
code, every sound synthesised with WebAudio. No assets, no network.

## How to play

- Click a difference in either picture. Found differences get a red
  ring and a tick badge on **both** panels, with a chime that climbs
  as your combo grows.
- Wrong guesses flash a red cross, shake the picture, and cost
  +5 seconds and 40 points.
- The big counter always shows how many differences remain; pips
  track your finds and dots track scene progress.
- Three hints per scene pulse a cyan ring near an unfound difference
  (60 points each). Finish a scene for a time bonus; best times are
  kept in `localStorage`.

Keyboard: arrow keys move a crosshair, **Enter** guesses, **Tab**
switches picture, **H** hints, **1–3** pick a scene, **R** restarts,
**N** jumps to the next scene.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or any static server over the `game/` folder, for example:

```sh
python3 -m http.server --directory game 8080
```

The hand-in program copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the stage and HUD
- `game/src/scenes.js` — scene catalogue and difference hotspots
- `game/src/paint.js` — procedural painters for the three scenes
- `game/src/state.js` — rules: scoring, penalties, hints, best times
- `game/src/audio.js` — generated WebAudio chimes and fanfares
- `game/src/main.js` — rendering, ring markers, input, shot modes
- `main.ts` — hand-in program; `serve.ts` — local static server
- `screenshots/` — real browser renders (`?shot=cover|play|night|win`)

<sub>Entered on [make.fun](https://make.fun/?ref=fhvxzr4c&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
