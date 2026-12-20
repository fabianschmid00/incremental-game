# 📝✂️ Notiz-Schredder

Ein Incremental-Game (Idle/Clicker) über das Schreddern deiner Lernnotizen. Allein oder mit Freunden.

**Spielen:** https://fabianschmid00.github.io/spielesammlung/notiz-schredder/

Teil der [Spielesammlung](../README.md).

## So spielst du

- **Tippe auf die Notiz** (oder drücke die `Leertaste`), um sie in den Schredder zu stopfen. Jeder Riss gibt Schnipsel.
  Eine fertige Notiz gibt einen Bonus.
- **Kaufe Schredder** (Gelangweilte Katze, Hausaufgaben-Hund, Sommerferien …). Sie machen jede Sekunde Schnipsel.
- **Kaufe Upgrades** für mehr Reißkraft, kritische Risse und Multiplikatoren.
- **Schreibe eigene Notizen** oder füge echte Vorlesungsnotizen ein. Eigene Notizen geben den 5-fachen Bonus.
- **Mach deinen Abschluss**, um neu zu starten. Jedes Diplom gibt für immer +10 % Produktion.
- Das Spiel **läuft weiter, wenn die App zu ist**. Beim nächsten Öffnen bekommst du alle Schnipsel für die Zeit.
- Manchmal liegt **kein Papier** im Schredder, sondern ein iPad. Das gibt den 25-fachen Bonus.

Viele Notizen und Prüfungen kommen aus dem Studiengang Mechatronik der DHBW Stuttgart (TMT19).
Die Namen der Dozierenden sind erfunden. Echte Namen kannst du in `js/data.js` eintragen.

## Mehrspieler

1. Eine Person klickt auf **Raum erstellen** und schickt den **Einladungslink** (oder den 6-stelligen Code).
2. Die anderen öffnen den Link, geben einen Namen ein und klicken auf **Beitreten**.

Im Raum gibt es:

- **Freundesbonus**: +10 % Produktion pro Person online.
- **Notizen werfen**: Wirf eine Notiz von deinem Stapel auf eine andere Person. Sie bekommt den 3-fachen Bonus.
- **Prüfungen**: Alle paar Minuten erscheint eine Klausur. Schreddert sie zusammen in 45 Sekunden.
- Aktivitäts-Feed und Chat.

Der Mehrspieler-Modus läuft über einen öffentlichen MQTT-Server (WebSocket auf Port 443, zuerst
`public.cloud.shiftr.io`, als Ersatz EMQX und HiveMQ). Der Server leitet nur kleine Nachrichten weiter.
Ein Spieler ist der Host und verwaltet die Spielerliste und die Prüfungen. Verlässt der Host den Raum,
übernimmt automatisch die Person, die als Nächstes beigetreten ist.

Hinweis: Der Server ist öffentlich. Wer den Raumcode kennt, kann mitlesen. Schreib also nichts Geheimes in den Chat.

## Auf dem Home-Bildschirm installieren

- **Android / Chrome / Edge:** Oben auf **📲 Installieren** tippen.
- **iPhone / iPad:** In Safari auf den Teilen-Button tippen und **Zum Home-Bildschirm** wählen.

Das Spiel startet dann wie eine App, im Vollbild. Allein spielen geht auch offline.

## Lokal starten

Im Hauptordner der Sammlung:

```sh
python3 -m http.server 8000
```

Dann <http://localhost:8000/notiz-schredder/> öffnen.

## Dateien

- `index.html`: Seitenaufbau
- `css/style.css`: Design
- `js/data.js`: Notizen, Schredder, Upgrades, Trophäen, Sprüche
- `js/game.js`: Spiellogik, Oberfläche, Speichern
- `js/net.js`: Mehrspieler über MQTT (der Host leitet Nachrichten an alle weiter)
- `js/pwa.js`, `sw.js`, `manifest.webmanifest`, `icons/`: Installation als App
- `vendor/mqtt.min.js`: MQTT.js 5 (MIT-Lizenz)
- `tools/balance-sim.js`: Simulation für Preise und Spieltempo
- `AGENTS.md`: Anleitung für KI-Agenten (Englisch)
