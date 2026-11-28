# Wishes

Geschenkfinder, Wichtel-Auslosung, Wunschzettel und Geschenkplaner als Web-App (PWA).
Kein Server, kein Konto, kein Build-Schritt: Der Ordner `app/` ist die fertige Website.

## Was drin ist

| Bereich | Datei / Route |
|---|---|
| App (Start, Finder, Wichteln, Wunschzettel, Menschen, Hilfe) | `index.html`, `js/app.js`, `css/app.css` |
| Vorschlags-Engine und Partner-Links | `js/engine.js` (nutzt die Ideen-Datenbank `js/db.js`) |
| **Partner-IDs (Amazon, Awin)** | `js/config.js` |
| 8 Ratgeber-Seiten für Google, Pinterest und Videos | `geschenke/*.html` (erzeugt) |
| Impressum, Datenschutz, Werbehinweis | `impressum.html`, `datenschutz.html`, `werbehinweis.html` (erzeugt) |
| Generator für Ratgeber- und Rechtsseiten | `tools/build-pages.mjs` |

## Vor dem Veröffentlichen (Pflicht)

1. **Impressum und Datenschutz ausfüllen:** In `tools/build-pages.mjs` im Abschnitt `LEGAL` die Platzhalter in eckigen Klammern ersetzen (Name, Anschrift, E-Mail, Hosting-Anbieter) und die roten Hinweiskästen entfernen. Datenschutztext von einer fachkundigen Stelle prüfen lassen.
2. **Partner-IDs eintragen** in `js/config.js`:
   - `amazonTag`: deine Tracking-ID aus Amazon PartnerNet (z. B. `wishes-21`)
   - `awinAffId`: deine Awin-Publisher-ID (Zahl), sobald Jochen Schweizer/Thalia dich angenommen haben
3. **Seiten neu erzeugen** (im Ordner `app/`):
   ```
   SITE_URL=https://deine-domain.de node tools/build-pages.mjs
   ```
   In PowerShell: `$env:SITE_URL='https://deine-domain.de'; node tools/build-pages.mjs`
4. In `sw.js` die Versionsnummer (`giftmind2-v1`) bei jeder Änderung erhöhen, damit Nutzer die neue Version bekommen.

## Veröffentlichen (kostenlos)

Am einfachsten mit **Cloudflare Pages** oder **Netlify** (beide haben einen Gratis-Tarif):
1. Konto anlegen.
2. „Deploy manually“ bzw. „Drag and drop“ wählen und den Ordner `app/` hochladen.
3. Eigene Domain verbinden (Domain ca. 10–15 €/Jahr).

Lokal testen: im Ordner `app/` `npx http-server -p 5566 -c-1 .` und `http://localhost:5566/` öffnen.

## Wie die Wichtel-Links funktionieren

Beim Auslosen speichert die App die Runde nur auf dem Gerät des Organisators. Jeder Teilnehmer-Link enthält Rundenname, Datum, Budget, den eigenen Namen und den Namen der gezogenen Person – leicht verschleiert (nicht im Klartext lesbar), aber **nicht kryptografisch geheim**. Für Familien- und Büro-Wichteln reicht das; wer den Link entschlüsseln will, könnte es.

## Kanal-Tracking

Geteilte Links tragen `?src=wichteln`. Weitere Kanäle: Link mit `?src=tiktok` oder `?src=pinterest` teilen und in `config.js` unter `amazonTagsByChannel` eine eigene Amazon-Tracking-ID je Kanal eintragen. So siehst du in PartnerNet, welcher Kanal Umsatz bringt.

## Messwerte (Stand 27.11.2026, lokal gemessen)

- Lighthouse (mobil): siehe Bericht `../reports/GiftMind Nachtbericht.md`

## Design „Geschenkpapier“ (seit 28.11.2026)

- Farben, Muster und Abstände stehen als Variablen oben in `css/app.css` (Flaschengrün, Tomatenrot, Rosa, Buttergelb).
- Schrift: Bricolage Grotesque (freie OFL-Lizenz), liegt in `fonts/` und wird nicht von Google geladen.
- App-Icons neu erzeugen: `node tools/gen-icons.mjs` (ohne Zusatzpakete).
- Die Entwürfe der Designrichtungen liegen auf der Design-Leinwand „Wishes – drei Designrichtungen“.
