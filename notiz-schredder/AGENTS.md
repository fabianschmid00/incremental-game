# Notiz-Schredder – guide for agents

Read `../AGENTS.md` first (rules for the whole collection). This file covers only this game.

An incremental (idle/clicker) game: tap a note to shred it, buy shredders that shred per second,
buy upgrades, graduate for permanent diplomas. Optional multiplayer room with friends.
The game keeps running while the app is closed: on return it adds the missed time at full rate.

## Files

| File | Content |
|---|---|
| `index.html` | All pages and modals. Bottom nav switches `.page` sections. |
| `css/style.css` | Design. The fixed app layout (no page scroll, bottom nav) is the block near "app layout". |
| `js/data.js` | **All content and numbers**: notes, shredders, upgrades, trophies, jokes. Most changes go here. |
| `js/game.js` | Logic and UI. One IIFE. State `S` (saved) and derived values `G` (not saved). |
| `js/net.js` | Multiplayer over public MQTT brokers. API: `Net.on/host/join/send/leave`. |
| `js/pwa.js` | Service worker registration, install button, first-visit install guide. |
| `sw.js` | Network-first service worker. Cache name `notiz-schredder-vN`. |
| `tools/balance-sim.js` | Balance simulation. Run after every change to prices or production. |

## State and save

- `S` is saved as JSON in localStorage key `noteshredder-save-v1` (old key, do not rename).
  `freshState()` lists all fields. `mergeSave()` fills missing fields of old saves: add a default there
  for every new field.
- `S.stats` holds counters for trophies and the statistics list. New counters: add them to
  `freshState().stats`; old saves get them through `mergeSave`.
- `recompute()` derives `G.sps`, `G.click`, `G.mult`, `G.crit` from `S`. Call it after a purchase.
- `gain(n)` is the only way to add Schnipsel (it updates `shreds`, `runTotal`, `allTotal`).
- Time away: `catchUp(seconds)` runs on start (`S.lastSave`) and in `frame()` when the wall clock
  jumped (hidden page). It also records `S.stats.longestAway`.

## Content (`js/data.js`)

| Array | Format | Notes |
|---|---|---|
| `NOTE_LIBRARY` | `{ subject, title, text }` | School notes. `DHBW_NOTES` are pushed into it. |
| `DHBW_NOTES` | `{ subject, lecturer?, title, text }` | Study notes and class chat inside jokes (`subject: "Klassenchat"`). |
| `MASTER_NOTES` | same | Rare (MASTER_CHANCE), 4× bonus. Based on the owner's TUM master notes. |
| `SUBJECT_COLORS` | `subject: "#hex"` | Paper colour. Add a colour for every new subject. |
| `SHREDDERS` | `{ id, name, icon, baseCost, cps, desc }` | Never change an `id` (saves use it). Each gets 4 tier upgrades automatically. |
| `UPGRADES` | `{ id, name, icon, cost, type, value, desc }` | `type`: `click`, `clickMult`, `clickSps`, `critChance`, `friendBonus`, `globalMult`, `shredderMult`. |
| `ACHIEVEMENTS` | `{ id, name, desc, check(s, g) }` | `check` gets `S` and `G`. Never reuse a removed `id`. |
| `QUIPS`, `OWN_QUIPS`, `IPAD_QUIPS`, `MEME_QUIPS` | strings | Short jokes after a shred. |
| `IPAD_NOTES` | `{ title, text }` | Rare iPad event (IPAD_CHANCE), 25× bonus. |
| `CHAT_LINES` | strings | Fake class chat toasts every 70–180 s. |
| `MEMES` | `{ file, title }` | Meme images in `memes/`. **Empty on purpose**: the owner removed all images. Do not add images without asking. |

An upgrade shows in the shop when the lifetime total reaches 40 % of its cost.
A shredder shows when the total reaches 50 % of its base cost.

## Balance

Constants at the top of `js/game.js`: `COST_GROWTH = 1.18` (price factor per unit), `DIPLOMA_BASE = 1e11`
(diplomas = floor(sqrt(allTotal / DIPLOMA_BASE)), each +10 % production).

Because the game runs 24/7, prices are set for a pace of days, not minutes. Target pace without diplomas,
for a player who opens the game 5 times a day:

| Time | Milestone |
|---|---|
| First 20 min | Hausaufgaben-Hund |
| Day 1 | Büroschredder, Partikelschnitt, Häcksler |
| Day 3–4 | Erschöpfte Lehrkraft, first diploma possible |
| Day 7–9 | Papier-Schwarzes-Loch |
| Day 14–18 | Sommerferien (last shredder) |

Check it with `node tools/balance-sim.js 25`. A new `globalMult` upgrade makes the whole game faster:
price it so that the pace stays in the table.

## Multiplayer (`js/net.js`)

- Brokers (WebSocket, tried in order): shiftr.io (port 443), EMQX, HiveMQ. Only shiftr.io works
  behind strict firewalls.
- Topics: `notiz-schredder/v2/<ROOM>/all`, `/host`, `/to/<playerId>`. Room code: 6 characters.
  Invite link: `#room=<ROOM>&b=<brokerIndex>`.
- The host is authoritative for the player list and the exam boss. If the host is silent for 8 s or
  sends `gone`, the player who joined earliest takes over.
- Message types: `hello`, `info`, `players`, `feed`, `chat`, `gift`, `boss`, `bossHit`, `bossEnd`, `gone`.
  Clients clean every incoming string (`cleanStr`, `cleanNote`). Keep that for new message types.
- Anyone with the room code can read the chat. Never send private data.

## Test

```sh
node ../tools/check.js            # whole collection, must pass
node tools/balance-sim.js 25      # after balance changes
```

For a feature test, write a short Playwright script in a scratch folder (not in the repo). Useful tricks:
set `localStorage["welcome-seen"] = "1"` to skip the install guide; to force a rare note, set its
`*_CHANCE` constant to 1 in a copy of `data.js` and restore it afterwards.
