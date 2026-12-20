# Spielesammlung – guide for agents

This repo is a collection of small browser games for one study group (DHBW Stuttgart, Mechatronik, TMT19).
GitHub Pages hosts it: https://fabianschmid00.github.io/spielesammlung/
Every push to `main` deploys automatically (`.github/workflows/pages.yml`), after `tools/check.js` passes.

## Hard rules

1. **No build step.** Plain HTML, CSS and JavaScript. No npm packages in the games. Put a third-party
   library as a file in `<game>/vendor/` with its license next to it.
2. **All UI text is German.** The humour is a feature: jokes on notes, upgrades, trophies and messages.
   Code comments and these docs are English.
3. **One folder per game.** A game uses only relative paths inside its folder (`css/style.css`, not
   `/css/style.css`). The only link out of the folder is `../` (back to the start page).
4. **All games share one origin** (`fabianschmid00.github.io`). So:
   - Every `localStorage` key starts with `<folder>:` (example: `mein-spiel:save-v1`).
     `tools/check.js` fails on other keys. Old keys of notiz-schredder are allowed in `LEGACY_KEYS`.
   - A service worker deletes only its own caches (`k.startsWith("<folder>-v")`).
   - A multiplayer topic or channel starts with the folder name.
5. **Cache version.** After you change any file of a game, run `node tools/bump-version.js <folder>`.
   It raises `CACHE` in `sw.js` and every `?v=` in `index.html`. Without it, phones keep old CSS/JS.
6. **Phones first.** Most players use the game as an installed app (Android and iPhone). Test the
   phone size. No double-tap zoom (`touch-action: manipulation`), respect `env(safe-area-inset-*)`,
   and declare `<meta name="color-scheme" content="dark light">` so Android does not force dark mode.
   On iPhone, use `apple-mobile-web-app-status-bar-style` `black` (or leave it out), never
   `black-translucent`: it blurs the header under the Dynamic Island and leaves a gap at the bottom.
   Block double-tap zoom on the whole page, not only on buttons (see `pistenkamm/js/game.js`).
7. **Saves never break.** Players have saves. When you add state, give it a default and merge old
   saves into it (see `mergeSave` in `notiz-schredder/js/game.js`). Never rename a save key.
   Exception: a game that is not on `main` yet has no players, so its save format can still change freely.
8. **Privacy.** The site is public. No phone numbers, emails, passwords, Zoom links or private
   chat messages. No photos or names of classmates. Lecturer names and nicknames are allowed (the
   owner said so). No pornographic images.
9. Do not commit screenshots or test output. `tools/out/` is in `.gitignore`.
10. **The owner's study only in notiz-schredder.** General study words are allowed in every game
    (Student, Uni, Mensa, Klausur, Semester, Professor). Specific references to the owner's study and the
    jokes of notiz-schredder belong only to `notiz-schredder/`: DHBW, Mechatronik, TMT19, the T1000 to
    T3000 modules, Theorie- and Praxisphase, the class chat, real lecturers and the lecturer names in
    `notiz-schredder/js/data.js`. `tools/check.js` fails on them in other games (`STUDY_WORDS`, plus
    every `lecturer` of `notiz-schredder/js/data.js`).

## Layout

```
index.html, start.css, start.js   start page; reads spiele.json and shows one card per game
spiele.json                       list of games (id = folder name, name, emoji, beschreibung, mehrspieler)
vorlage/                          minimal working game: copy it to start a new game
notiz-schredder/                  the incremental game (see notiz-schredder/AGENTS.md)
pistenkamm/                       ski slope grooming game (see pistenkamm/AGENTS.md)
imposter/                         pass-and-play word party game (one phone)
spion/                            pass-and-play location party game (one phone)
tools/check.js                    file and browser checks for every game (also runs in CI)
tools/bump-version.js             raises the cache version of one game
.github/workflows/pages.yml       check, then deploy to GitHub Pages
```

## Add a new game

1. Pick a folder name: lowercase, words with `-` (example: `formel-memory`).
2. `cp -r vorlage <folder>`.
3. In the new folder, replace every `vorlage` / `Neues Spiel` (`ID` in `game.js`, `CACHE` in `sw.js`,
   title, manifest name). Make new icons (`icons/icon-192.png`, `icons/icon-512.png`).
4. Add the game to `spiele.json`.
5. Write a short `README.md` in the folder (German, for players). If the game is not tiny, also add
   `<folder>/AGENTS.md` with its architecture, data format and balance rules.
6. Run the checks (below). Look at the screenshots in `tools/out/`.

## Change a game

1. Read `<folder>/AGENTS.md` first, if it exists.
2. Make the change. Keep the existing save compatible.
3. `node tools/bump-version.js <folder>`.
4. Run the checks.

## Check and run

```sh
python3 -m http.server 8000      # then open http://localhost:8000/
node tools/check.js              # must print "All checks passed"
```

`tools/check.js` needs Playwright with Chromium (`npm install` and `npx playwright install chromium`,
or a preinstalled Playwright). Without Playwright, it runs only the file checks.

## Deploy

Push to `main`. The workflow runs `tools/check.js` and deploys only when it passes. Check the result:
`gh api "repos/fabianschmid00/spielesammlung/actions/runs?branch=main&per_page=1"`.
The live URL of a game is `https://fabianschmid00.github.io/spielesammlung/<folder>/`.
