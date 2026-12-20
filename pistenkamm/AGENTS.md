# Pistenkamm – guide for agents

Read `../AGENTS.md` first (rules for the whole collection). This file covers only this game.

An incremental game about grooming ski slopes. The player swipes over a canvas slope with a tool
(first a comb). Skiers wear the slope down, staff grooms it, lifts bring skiers. The game keeps
running while the app is closed: on return it adds the missed time at the steady-state rate.

## Files

| File | Content |
|---|---|
| `index.html` | Header, pages (`.page`), bottom nav, one generic modal. |
| `css/style.css` | Design. Fixed app layout: header, `.app` page area, bottom nav. |
| `js/data.js` | **All content and numbers**: slopes, tools, staff, lifts, upgrades, obstacles, jokes, trophies. |
| `js/icons.js` | Drawn SVG icons for tools, staff and lifts without a fitting emoji (`ICONS[id]`). The emoji in `data.js` is the fallback. No tractor or truck emoji for a snow groomer. |
| `js/economy.js` | **All money and quality formulas.** Shared by the game and the balance simulation. |
| `js/game.js` | Slope simulation, canvas drawing, input, shop UI, save. One IIFE. |
| `js/pwa.js` | Service worker registration and install button. |
| `sw.js` | Network-first service worker. Cache name `pistenkamm-vN`. |
| `tools/balance-sim.js` | Balance simulation. Run it after every change to prices or power. |

## Core model

- The slope is a grid of `COLS × ROWS` (9 × 15) cells. Each cell has a quality `q` from -1 (grass,
  after Föhn) to 1 (perfect corduroy). `G.quality` is the mean of `max(0, q)`.
- Units: wear `W` and staff power `P` are "cells per second" for the whole slope.
  Staff adds `P/N · (1 - q)` per cell and second. Skier sprites remove `W · q` in total
  (each pass removes `W / (spriteRate · ROWS) · q`). So the steady quality is `P / (P + W)`
  (`E.steadyQ`).
- **Every opened slope has its own lifts, staff, rating and snow** (`S.pisten[id]`). All opened slopes
  earn money all the time. The shown slope runs live (sprites); the others run in `stepSlope()` once a
  second with `E.ageSlope` (exact solution of `dq/dt = (P/N)(1 - q) - (W/N) q`) and pay by their mean
  quality. `catchUp()` runs all slopes for the time away, in growing steps.
- Most economy functions take a view of one slope: `E.view(S, i)`. `E.totalIdle(S)` is the idle income
  of all slopes; reward floors use it.
- `haerte` of a slope divides tool and staff power. `preis` multiplies lift prices on that slope.
  Staff costs the same everywhere.
- Boosts and events act only on the shown slope.
- Income: skiers per second (`E.skierRate`, from lifts and the rating) × ticket × `0.2 + 0.8 q`.
  Rating 1–5 follows the quality of each finished run.
- Active rewards (whole run, grooming, obstacles, rescue, flakes, inspection) are worth at least
  some seconds of idle income (`reward()`, `E.bahnBonus`, `E.groomValue`), so swiping stays useful.
- Visible skiers are capped (`MAX_SPRITES_PER_S`). Above that, one sprite is a group (`×n` label).
- Staff sprites are only decoration.

## State and save

- `S` is saved as JSON in `pistenkamm:save-v1`. `freshState()` lists all fields. `mergeSave()` fills
  missing fields of old saves: add a default there for every new field. Never rename the key.
- `S.pisten[id] = { lifte, personal, rating, q }` for every opened slope. `q` is the snow as integers
  (`q × 100`). In memory, `grid` holds the shown slope and `cells[id]` the others.
- Saves before version 6 had shared `lifte`, `personal`, `rating`, `grid` and `grids`. `mergeSave()`
  moves them to the slope that was shown, and deletes the old fields.
- Never reset or refresh a slope on a switch: then players switch back and forth to farm grooming money.
- No reward may make a bad slope pay more than a good one. Rescue tips are `RESCUE_SHARE` (0.3) of the
  ticket the fallen skiers did not pay (× `rescueMult`, at most 1.5). Do not give rescues an
  idle-income floor: a bumpy slope makes many falls, and the tips would beat a groomed slope.
- `recompute()` derives `G` from `S` and the active boosts. Call it after a purchase.
- `gain(n)` is the only way to add money.
- Events, obstacles and golden flakes only spawn while the slope page is open.

## Content (`js/data.js`)

Never change an `id` (saves use it). Never reuse a removed trophy `id`.

| Array | Notes |
|---|---|
| `PISTEN` | Levels. `ticket`, `wear` (cells/s), `haerte`, `preis` (lift price factor), `cost`. |
| `WERKZEUGE` | Bought in order. `power` (quality per cell swiped), `radius` (cells), `laut` (sounds). |
| `PERSONAL`, `LIFTE` | Bought many times, price × `COST_GROWTH` (1.18) per unit. |
| `UPGRADES` | `type` list is in the comment above the array. `req` gates by tool or slope. |
| `HINDERNISSE`, `RETTUNG`, `BEWERTUNGEN`, `BEWERTER`, `FUNK`, `KAMM_SPRUECHE` | Jokes. |
| `EREIGNISSE`, `FLOCKEN_BONI` | Texts. The logic is in `startEvent()` / `catchFlake()` in game.js. |

## Balance

Target pace for a player who opens the game 5 times a day (check with `node tools/balance-sim.js 25`):

| Time | Milestone |
|---|---|
| First session | Familienabfahrt |
| Day 1 | Rote Piste |
| Day 1.5 | Schwarze Piste |
| Day 4 | Buckelpiste, first golden flake possible (`FLAKE_BASE = 1e14`) |
| Day 8 | Gletscher |
| Day 12–14 | Weltcup, last tool |

A new slope starts with no lifts, so its first lifts are cheap again. `ticket / preis` sets how much
better a lift is on a higher slope (now 1.5 per slope). A big `ticketMult` or `liftMult` upgrade speeds
up every slope at once: price it so the pace stays in the table.

## Test

```sh
node ../tools/check.js            # whole collection, must pass
node tools/balance-sim.js 25      # after balance changes
```

For a feature test, write a Playwright script in a scratch folder. `window.__pistenkamm` exposes
`S`, `G`, `grid`, `cells`, `setPiste`, `catchUp`, `startEvent`, `spawnFlake`, `spawnObstacle`, `crash` and more. Set `welcome: true` in a save
to skip the help dialog.
