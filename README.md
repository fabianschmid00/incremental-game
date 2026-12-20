# 📝✂️ Note Shredder

An incremental (idle/clicker) game about shredding your study notes — alone or with friends.

## How to play

- **Click the note** (or press `Space`) to feed it into the shredder. Each tear gives shreds.
  A finished note gives a bonus.
- **Buy shredders** (Bored Cat, Office Shredder, Paper Black Hole, …). They make shreds every second.
- **Buy upgrades** for more tear power, critical tears and production multipliers.
- **Write your own notes** or paste real class notes. Your own notes give a 5× finish bonus.
  Tick "Split into one note per paragraph" to make many notes from one paste.
- **Graduate** to reset your run for diplomas. Each diploma gives +10% production forever.

## Multiplayer

1. One player clicks **Create room** and sends the **invite link** (or the 5-letter code).
2. Friends open the link, type a name and click **Join**.

In a room you get:

- **Friend bonus**: +10% production per online friend (upgrades increase this).
- **Throw notes**: send a note from your pile to a friend. They get a 3× bonus for shredding it.
- **Final Exams**: co-op boss notes appear every few minutes. Shred them together within 45 seconds.
  Everybody who helps gets a big reward.
- Activity feed and chat.

The multiplayer uses WebRTC through [PeerJS](https://peerjs.com). The public PeerJS server only
introduces the browsers to each other. After that, game data goes directly between the players.
The host's tab must stay open. Each player's progress is saved in their own browser.

## Hosting on GitHub Pages

The game is plain HTML, CSS and JavaScript. It needs no build step.

1. Merge this code into the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The workflow `.github/workflows/pages.yml` deploys the game on each push to `main`.

The game is then at `https://<your-user>.github.io/<repo-name>/`.

## Run locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Files

- `index.html` — page layout
- `css/style.css` — styles
- `js/data.js` — notes, shredders, upgrades, trophies
- `js/game.js` — game logic, UI, save system
- `js/net.js` — WebRTC multiplayer (host relays messages to all players)
- `vendor/peerjs.min.js` — PeerJS 1.5.5 (MIT license)
