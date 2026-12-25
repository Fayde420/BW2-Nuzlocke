# BW2-Nuzlocke — Live-Tracker (Solo-Nuzlocke)

Live-Anzeige einer **Solo-Nuzlocke** in Pokémon Schwarz 2: Teams, PC-Box,
aktueller Gegner, Encounter, Routen und Orden — direkt aus dem laufenden Spiel.

**Live:** https://fayde420.github.io/BW2-Nuzlocke/  (Passwort erforderlich)

![Solo-Nuzlocke](img/screenshot.png)

## Schnellstart: Tracker-Starter

Ein Programm für alles — **kein Python nötig**:

**[⬇ BW2-Tracker-Starter.exe herunterladen](https://github.com/Fayde420/BW2-Nuzlocke/releases/latest/download/BW2-Tracker-Starter.exe)**

Modus wählen, ROM wählen, **Starten** — es öffnet BizHawk mit dem Lua-Skript und
übernimmt die Übertragung selbst. Die Einrichtung steht auf der
[Release-Seite](https://github.com/Fayde420/BW2-Nuzlocke/releases/latest).

Du brauchst außerdem **BizHawk** (melonDS-Core) und dein eigenes ROM der
**deutschen Schwarzen Edition 2**; beides ist hier nicht enthalten.

## Was automatisch passiert

- **Encounter:** Die erste wilde Begegnung einer Route wird eingetragen, auch wenn
  gerade niemand die Website offen hat. Dupes und der Tutorial-Kampf auf Route 19
  zählen nicht.
- **Fang und Tod:** werden erkannt. Einmal K.o. bleibt tot, auch nach dem Heilen.
- **Orden** und Routen werden abgehakt.

Alles lässt sich von Hand korrigieren. Unbekannte Orte fragt die Website einmal ab.

**Runs:** Ein Klick in der Run-Übersicht zeigt einen Run nur an. Erst
**▶ Aktivieren** legt fest, in welchen Run der Tracker schreibt.

## Sonderbonbon-Cheat

Das Lua-Skript hält immer Sonderbonbons in der Medizin-Tasche bereit, damit man
nicht leveln muss. Sie bekommen einen eigenen Platz, andere Items bleiben
unberührt. Ohne Cheat spielen: im Tracker-Starter unter *Erweitert …* den Haken
entfernen oder in `live_team.lua` `CHEAT_RARE_CANDY` auf `false` setzen.

## Ohne den Tracker-Starter

Dafür brauchst du zusätzlich **Python 3**.

1. Den Ordner **`tracker/`** herunterladen (alle Dateien zusammen lassen).
2. In BizHawk das ROM laden, dann **Tools → Lua Console** → `live_team.lua`.
   Die Konsole zeigt `state.json → <Ordner>`. Steht dort nicht dein
   `tracker`-Ordner, einmalig festlegen und BizHawk neu starten:
   ```cmd
   setx AUTOTRACKER_DIR "C:\Pfad\zum\tracker"
   ```
3. Bridge starten: `start_solo.bat`.
4. Website öffnen — die Daten erscheinen live.

## Hinweise

- Inoffizielles Fanprojekt, nicht verbunden mit Nintendo, Game Freak oder The
  Pokémon Company. Daten und Bilder: [PokéAPI](https://pokeapi.co/).
