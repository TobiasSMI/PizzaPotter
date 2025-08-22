# PizzaPotter

Kleine, thematische Demo-App zum Bestellen von (magischen) Pizzen. Optimiert für Mobile und mit ein paar Spielereien (Schnatz / Bonus‑Targets).

Kurzübersicht
- Startseite (`/`): Name eingeben.
- Bestellseite (`/order`): Pizza belegen (vorausgewählte Standardzutaten; Edit-Modus erhält vorherige Auswahl).
- Danke‑Seite (`/thanks`): Bestellübersicht + Schnatz‑/Bonus‑Targets (während der Wartezeit Punkte sammeln).
- Bäckerseite (`/baker`): Admin‑Ansicht (PIN-Login) mit Löschen/Reset‑Funktionen.

Wichtige Features
- In-Memory orders: Bestellungen werden im Server‑Speicher gehalten (kein DB).
- Editierbare Bestellungen: Auf der Danke‑Seite "Bestellung bearbeiten" öffnet die Bestellseite mit vorausgewählten Zutaten.
- Schnatz (Snitch): zufällig fliegende Spielobjekte; Klick gibt Punkte (POST `/snitch`, Standard +100).
- Bonus‑Targets: goldene Ziele auf der Danke‑Seite; Klick gibt Bonuspunkte (+50).
- Snitch-Punkte werden im Cookie `snitchPoints` gespeichert; die App zeigt die Punkte in mehreren Views.
- Bäcker‑Login per PIN: POST `/baker-login` (PIN: `1412`) — setzt Cookie `customerName=Potter`.
- Bäcker‑Aktionen (nur Potter):
	- Einzelne Bestellung löschen: POST `/baker/delete` (id)
	- Alle Bestellungen löschen: POST `/baker/deleteAll`
	- Schnatz‑Zähler zurücksetzen: POST `/baker/resetSnitch`

Wichtige Cookies
- `customerName` — aktueller Benutzername (verwendet zur Baker‑Erkennung).
- `lastOrder` — id der zuletzt erstellten Bestellung (für Edit/Thanks).
- `snitchPoints` — akkumulierte Punkte vom Schnatz/Targets.

Entwicklungs-Installation
1. Node.js (empfohlen LTS) installieren
2. Im Projektordner ausführen:

```powershell
npm install
npm start
```

Öffnen: http://localhost:3000

Hinweise für Entwickler
- Datei `server.js` enthält die Routen und eine kleine Hilfsfunktion zur deutschen Datumsformatierung.
- Spiel‑ und UI‑Logik sind in `static/animations.js` (Snitch, Bonus Targets, Toasts).
- Styling in `static/style.css` — stark auf Mobile optimiert.
- Bilder/Assets liegen unter `static/`.

Design- und UX‑Details
- Mobile-first Layout: größere Touch‑Flächen, responsive Grid für Toppings.
- Call-to-Action (Bestellen) ist prominent gestaltet.
- Emojis werden für schnelle Icons genutzt; können leicht durch SVGs ersetzt werden.

Bekannte Einschränkungen
- Alle Daten sind flüchtig (Server‑Neustart = alle Bestellungen weg).
- Cookies sind die einzige clientseitige Persistenz für Namen/Points; keine Auth/Session‑Sicherheit.

Änderungen / ToDo (optional)
- Persistenz (Datei/DB) für Orders hinzufügen.
- Hochwertige SVG‑Icons statt Emojis.
- Soundeffekte/Confetti beim Treffer (kleine Assets hinzufügen).

Support
Wenn du Verbesserungen möchtest (z. B. Persistenz, SVG‑Icons, Sound), sag kurz welche Funktion — ich implementiere sie gern.
