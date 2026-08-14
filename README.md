# BW2-Nuzlocke — Live-Tracker (Solo-Nuzlocke)

Live-Anzeige eines **Solo-Nuzlockes** in Pokémon Schwarz 2: Team, PC-Box,
aktueller Gegner (folgt automatisch dem Kampf), Encounter, Routen und Orden —
direkt aus dem laufenden Spiel.

**Live:** https://fayde420.github.io/BW2-Nuzlocke/  (Passwort erforderlich)

## Schnellstart: Tracker-Starter

Ein Programm für alles — **kein Python nötig**:

**[⬇ BW2-Tracker-Starter.exe herunterladen](https://github.com/Fayde420/BW2-Nuzlocke/releases/latest/download/BW2-Tracker-Starter.exe)**

Modus wählen, ROM wählen, **Starten** — es öffnet BizHawk mit Lua und
übernimmt die Übertragung selbst. Die Einrichtung steht auf der
[Release-Seite](https://github.com/Fayde420/BW2-Nuzlocke/releases/latest).

Die Schritte unten brauchst du nur, wenn du es lieber von Hand machst.

## Tracker einrichten
Du brauchst: **BizHawk** (melonDS-Core), dein **BW2-ROM**, **Python 3**.

1. Den Ordner **`tracker/`** herunterladen.
2. *(Meist überflüssig — nur prüfen!)* Beim Laden des Lua-Skripts zeigt die
   BizHawk-Konsole `state.json → <Ordner>`. Zeigt sie **deinen tracker-Ordner**,
   ist nichts weiter zu tun. Nur falls dort ein falscher Pfad steht: einmalig
   festlegen (Pfad anpassen!) und danach CMD **und** BizHawk neu starten:
   ```cmd
   setx AUTOTRACKER_DIR "C:\Pfad\zum\tracker"
   ```
3. BizHawk → ROM laden → **Tools → Lua Console** → `live_team.lua` laden.
4. Bridge starten: **`start_solo.bat`**  (= `python bridge.py`).
5. Diese Seite öffnen (Passwort eingeben) — die Daten erscheinen live.

## Hinweise
- Firebase-DB ist offen (kein Login) — URL nicht breit teilen.
- BW2-ROM & BizHawk sind nicht enthalten.
