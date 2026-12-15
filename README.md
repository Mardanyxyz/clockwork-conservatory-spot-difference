# The Clockwork Conservatory — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mardanyxyz/clockwork-conservatory-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mardanyxyz/clockwork-conservatory-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![License: MIT](https://img.shields.io/badge/license-MIT-ffb703)](./LICENSE)
[![No build step](https://img.shields.io/badge/build-none%20(static%20files)-2a9d8f)](#play-it)
[![Offline](https://img.shields.io/badge/network-none%20required-e4572e)](#play-it)

A hand-painted spot-the-difference game built for make.fun's
**[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)**
bounty ($100 in USDC, 50 paid places).

Two pictures sit side by side. One of them has been quietly tampered with.
Click every difference — on **either** panel — before the clock runs out.
Four scenes, thirty differences, one very smug butterfly.

![The Dawn Glasshouse, mid-hunt: three differences circled, four still to find](screenshots/1-glasshouse.jpg)

## The scenes

1. **The Dawn Glasshouse** — sunflowers, a sleeping cat, a clock that lies.
2. **The Deep-Sea Observatory** — an octopus in a sailor hat guards the treasure.
3. **The Alpine Night Market** — cocoa, gifts and one very patient owl.
4. **The Robot Repair Shop** — one cheerful patient, forty-two happy customers.

Every scene is painted procedurally on canvas (no image files), animated
gently, and differs in fair, varied ways: colours, missing objects, numbers
on signs, a needle's position, a moon's phase, a tool swapped on a pegboard.

## How to play

- **Mouse / touch:** click a difference on Panel A or Panel B.
- **Keyboard:** arrow keys (or WASD) aim the reticle, `Enter` marks,
  `Tab` switches panel, `H` hint, `P`/`Esc` pause, `M` mute, `R` restart.
- Found differences get numbered rings on **both** panels; the HUD counter
  always shows how many remain.
- Wrong clicks cost 5 seconds and 50 points and break your combo.
  Hints (3 per scene) pulse a ring around a hiding difference for 75 points.
- Finish a scene for a time bonus and a star rating; finish all four for
  the tour trophy. Best score is kept in `localStorage`.
- Sound is synthesised with WebAudio — chimes, buzzes and a fanfare,
  no audio files.

## Play it

The game is plain static files under `game/` with no build step and no
network requests:

```sh
node serve.ts        # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

## Repository layout

| Path | What it is |
| --- | --- |
| `game/index.html` | Page shell, HUD, overlays and styling |
| `game/src/game.js` | Game state, input, timer, scoring, markers, confetti |
| `game/src/scenes-a.js` | Glasshouse + observatory paintings and their differences |
| `game/src/scenes-b.js` | Night market + robot shop paintings and their differences |
| `game/src/draw-helpers.js` | Shared canvas painting helpers |
| `game/src/audio.js` | Procedural WebAudio sounds |
| `main.ts` | Entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The make.fun kit library, unchanged |
| `screenshots/` | Real browser renders of the game (first is the cover) |
| `shots.json` | Which posed states the screenshots capture |

## Verify the entry locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/game/`, `out/screenshots/` and `out/dossier.json` exactly
as the grader's run does, deterministically.

## License

[MIT](./LICENSE)
