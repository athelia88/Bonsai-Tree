# ZENITH – The Living Interface

Diese Version ist ein Frontend-Redesign der bestehenden API-Webseite. Die vorhandene Daten- und Formularlogik wurde nicht verändert.

## Unverändert erhalten

- Katzenbild: Cataas über `#catButton`, `#catImage`, `#catStatus`
- Bitcoin: Kraken-Ticker über `#bitcoinButton`, `#bitcoinOutput`
- Wetter: Open-Meteo und Highcharts über `#weatherButton`, `#weatherOutput`
- Ladestationen: geo.admin/BFE sowie PLZ- und Radiuslogik
- Karte: OpenStreetMap-Embed und Attribution
- Bewerbung: alle Feld-IDs, `name`-Attribute, Validierungsregeln, PDF-Prüfung und FormData
- Webhook: unverändert aus der bestehenden `Bewerbung.html`
- Bootstrap 5.3.8 und Highcharts 13.1.0

`app.js` und `Bewerbung.js` sind bytegleich mit den Ausgangsdateien.

## Neue Dateien

- `scene.css`: ZENITH-Designsystem, Liquid Glass, Szenen und responsive Darstellung
- `scene.js`: zentrale Szenensteuerung, Navigation, Fokusmanagement, Partikel und Parallax
- `assets/zenith-bonsai.png`: lokales Bonsai-Asset mit Alpha-Kanal

## Living-Bonsai-Erweiterung

- Interaktives golden-grünes Fortune Leaf direkt am Baum
- Organische Ablöse-, Wind- und Fluganimation bis zur Liquid-Glass-Karte
- 36 zufällige inspirierende, humorvolle und poetische Botschaften
- Touch-, Tastatur- und Escape-Bedienung der Glückskarte
- Automatische Wetteratmosphäre für Zürich über einen separaten, einmaligen Open-Meteo-Aufruf
- 15-Minuten-Cache innerhalb der Browsersitzung
- Wetterzustände: klar, bewölkt, Regen, Schnee und Gewitter
- Automatische Tagesphasen für `Europe/Zurich` mit Sonnenauf- und -untergang
- Wetterabhängige Windstärke des vorhandenen Bonsai-Layers
- Bestehende Blätter und Lichtpartikel bleiben unverändert erhalten
- Dekorative Wetteranimationen pausieren, wenn sie nicht aktiv oder der Tab ausgeblendet ist

## Bedienung

- Logo: zurück zur Startszene
- Navigation: öffnet den gewählten API-Ast
- Runder Schliessen-Button im Panel: zurück zur Startszene
- `Escape`: zurück zur Startszene
- Auf kleinen Displays öffnet sich die Navigation über den Menübutton

## Sicherung

Die sechs unveränderten Ausgangsdateien liegen zusätzlich unter `original-backup/`.

## Tatsächlich ausgeführte Prüfungen

- Syntaxprüfung von `app.js`, `Bewerbung.js` und `scene.js` mit `node --check`
- Prüfung auf doppelte HTML-IDs
- Abgleich aller von JavaScript abgefragten IDs mit den HTML-Dateien
- Hashvergleich: `app.js` und `Bewerbung.js` unverändert
- Kontrolle, dass der Webhook unverändert geblieben ist
- Kontrolle des PNG-Alpha-Kanals des Bonsai-Assets
- Live-Prüfung der neuen Open-Meteo-Antwort für Zürich inklusive Wettercode, Wind, Sonnenaufgang und Sonnenuntergang
- Kontrolle von 36 hinterlegten Glücksbotschaften
- Visueller Chrome-Render der Desktop-Startszene
- Visueller Chrome-Render eines geöffneten Katzen-Panels
- Visueller Chrome-Render der Bewerbungsseite

## Nicht automatisch ausgelöste Tests

Es wurden keine echten Formularwerte an den Webhook gesendet. Externe APIs wurden bei der Erstellung nicht mit Produktivdaten getestet. Chrome erzeugte in dieser Umgebung keinen Smartphone-Screenshot; die mobile Umsetzung wurde deshalb anhand der Breakpoints und DOM-Struktur geprüft. Diese Interaktionen und die mobile Ansicht sollten zusätzlich lokal über Live Server geprüft werden.

## Lokal starten

1. Den Ordner in VS Code öffnen.
2. `index.html` mit **Open with Live Server** starten.
3. Für eine vollständige Neuladung `Ctrl + F5` verwenden.

## Generiertes Asset

Das Bonsai-Bild wurde mit dem integrierten Bildgenerator als transparentes, fotorealistisches Website-Asset erstellt. Finale Prompt-Richtung: reifer japanischer Bonsai, skulpturaler Stamm, breite asymmetrische Krone, zurückhaltendes Mondlicht, Jade- und Goldakzente, transparenter Hintergrund, keine Schrift und keine Clipart.

