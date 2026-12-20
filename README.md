# 🎮 Spielesammlung

Kleine Browserspiele für die Lerngruppe. Kein Login, kein Server, kein Build-Schritt.

**Start:** https://fabianschmid00.github.io/spielesammlung/

| Spiel | Ordner | Beschreibung |
|---|---|---|
| 📝✂️ Notiz-Schredder | [`notiz-schredder/`](notiz-schredder/) | Incremental-Game über das Schreddern von Lernnotizen. Mit Mehrspieler. |
| 🏔️⛷️ Pistenkamm | [`pistenkamm/`](pistenkamm/) | Incremental-Game: Skipisten präparieren, vom Taschenkamm bis zum Pistenlaser. |
| 🕵️🔴 Imposter | [`imposter/`](imposter/) | Partyspiel: Alle kennen das Wort, nur der Imposter nicht. |
| 🕶️🗺️ Spion | [`spion/`](spion/) | Partyspiel: Alle kennen den Ort, nur der Spion nicht. |

Jedes Spiel lässt sich einzeln zum Home-Bildschirm hinzufügen (Android und iPhone).
Jedes Spiel speichert nur im eigenen Browser.

## Neues Spiel hinzufügen

1. Ordner `vorlage/` kopieren und umbenennen (zum Beispiel `formel-memory/`).
2. Im neuen Ordner Name, `ID` in `game.js` und `CACHE` in `sw.js` anpassen.
3. Das Spiel in `spiele.json` eintragen. Die Startseite zeigt es dann automatisch.
4. `node tools/check.js` ausführen.

Die genauen Regeln stehen in [`AGENTS.md`](AGENTS.md). Die Datei ist für KI-Agenten geschrieben,
gilt aber genauso für Menschen.

## Lokal starten

```sh
python3 -m http.server 8000
```

Dann <http://localhost:8000/> öffnen.

## Prüfen und veröffentlichen

```sh
node tools/check.js                       # prüft alle Spiele (Dateien und Browser)
node tools/bump-version.js <ordner>       # nach jeder Änderung an einem Spiel
```

Jeder Push auf `main` startet den GitHub-Workflow. Er prüft alle Spiele und veröffentlicht
die Seite nur, wenn alle Prüfungen bestehen.
