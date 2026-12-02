/* Wishes – Vorschlags-Engine und Partner-Links.
   Regelbasiert (keine KI): wählt aus der kuratierten Datenbank in db.js passende Ideen
   nach Interessen, Budget, No-Gos und Last-Minute-Wunsch. */
(function () {
'use strict';

const DB = window.GIFTMIND_DB;
/* Themenfoto je Idee (js/images.js), bis Partner-Feeds echte Produktfotos liefern */
const IMG = window.WISHES_IMG || {};
const imgFor = (item) => item.img || (IMG[item.title] ? 'img/ideen/' + IMG[item.title] + '.webp' : '');
const CFG = window.GIFTMIND_CONFIG || {};

/* Erlebnisse: als Gutschein zum Ausdrucken sofort verschenkbar (Last-Minute) */
const EXPERIENCES = [
  { title: 'Kochkurs', price: 79, q: 'kochkurs', tags: ['Kochen', 'Backen'] },
  { title: 'Grillkurs', price: 89, q: 'grillkurs', tags: ['Grillen', 'Kochen'] },
  { title: 'Weinprobe für zwei', price: 59, q: 'weinprobe', tags: ['Wein'] },
  { title: 'Whisky-Tasting', price: 59, q: 'whisky tasting', tags: ['Whisky & Gin'] },
  { title: 'Bierbraukurs', price: 69, q: 'bier brauen', tags: ['Bier & Craft Beer'] },
  { title: 'Cocktailkurs', price: 59, q: 'cocktailkurs', tags: ['Cocktails'] },
  { title: 'Barista-Kurs', price: 69, q: 'barista', tags: ['Kaffee'] },
  { title: 'Wellness-Tag für zwei', price: 99, q: 'wellness für zwei', tags: ['Wellness', 'Beauty & Kosmetik'] },
  { title: 'Massage-Gutschein', price: 59, q: 'massage', tags: ['Wellness', 'Meditation & Achtsamkeit'] },
  { title: 'Fallschirm-Tandemsprung', price: 229, q: 'fallschirmsprung', tags: ['Sport', 'Reisen'] },
  { title: 'Rennwagen selbst fahren', price: 149, q: 'rennwagen fahren', tags: ['Autos & Motorrad'] },
  { title: 'Fotokurs', price: 89, q: 'fotokurs', tags: ['Fotografie'] },
  { title: 'Kletterkurs für Einsteiger', price: 69, q: 'kletterkurs', tags: ['Klettern', 'Sport'] },
  { title: 'Escape-Room-Abenteuer', price: 79, q: 'escape room', tags: ['Brettspiele', 'Gaming'] },
  { title: 'Kurzurlaub für zwei', price: 149, q: 'kurzurlaub für zwei', tags: ['Reisen'] },
  { title: 'Ballonfahrt', price: 199, q: 'ballonfahrt', tags: ['Reisen', 'Fotografie'] },
  { title: 'Töpferkurs', price: 59, q: 'töpferkurs', tags: ['Töpfern', 'Kunst', 'DIY & Handwerk'] },
  { title: 'Tanzkurs für zwei', price: 79, q: 'tanzkurs', tags: ['Tanzen'] },
  { title: 'Flugsimulator erleben', price: 99, q: 'flugsimulator', tags: ['Technik', 'Gaming'] },
  { title: 'Golf-Schnupperkurs', price: 79, q: 'golf schnupperkurs', tags: ['Golf'] },
  { title: 'Stand-up-Paddling-Kurs', price: 49, q: 'stand up paddling', tags: ['Wassersport'] },
  { title: 'Dinner in the Dark', price: 89, q: 'dinner in the dark', tags: ['Kochen', 'Theater & Kultur'] },
  { title: 'Krimidinner', price: 69, q: 'krimidinner', tags: ['Theater & Kultur', 'Brettspiele'] },
  { title: 'Reitstunde', price: 49, q: 'reiten', tags: ['Reiten', 'Haustiere', 'Pferde'] },
  /* Ausbau 02.12.2026 – Erlebnisse bringen mit 11 % die höchste Provision */
  { title: 'Kartfahren mit Freunden', price: 35, q: 'kartfahren', tags: ['Formel 1 & Motorsport', 'Autos & Motorrad'] },
  { title: 'Kanutour für zwei', price: 59, q: 'kanu', tags: ['Kajak & Kanu', 'Wassersport', 'Outdoor & Natur'] },
  { title: 'Pizzakurs', price: 59, q: 'pizzakurs', tags: ['Pizza backen', 'Italienisch kochen', 'Italien & Dolce Vita'] },
  { title: 'Sushi-Kurs', price: 79, q: 'sushi kurs', tags: ['Sushi', 'Asiatisch kochen', 'Japan'] },
  { title: 'Ring-Schmiedekurs für zwei', price: 149, q: 'ringe schmieden', tags: ['Schmuck', 'Hochzeit & Verlobung', 'Leder & Schmuck selber machen'] },
  { title: 'Parfum-Workshop: eigenen Duft mischen', price: 89, q: 'parfum workshop', tags: ['Parfum & Düfte', 'Beauty & Kosmetik'] },
  { title: 'Fotoshooting für Paare', price: 99, q: 'fotoshooting paar', tags: ['Hochzeit & Verlobung', 'Fotografie'] },
  { title: 'Bogenschießen-Kurs', price: 49, q: 'bogenschießen', tags: ['Outdoor & Natur', 'Bushcraft', 'Sport'] },
  { title: 'Alpaka-Wanderung', price: 45, q: 'alpaka wanderung', tags: ['Wandern', 'Haustiere', 'Outdoor & Natur'] },
  { title: 'Floating-Erlebnis', price: 69, q: 'floating', tags: ['Wellness', 'Meditation & Achtsamkeit', 'Sauna & Spa'] },
  { title: 'Messer schmieden', price: 199, q: 'schmieden', tags: ['DIY & Handwerk', 'Kochen', 'Holzarbeiten', 'Werkstatt & Werkzeug'] },
  { title: 'Hubschrauber-Rundflug', price: 199, q: 'hubschrauber rundflug', tags: ['Reisen', 'Drohnen', 'Städtereisen'] },
  { title: 'Survival-Training', price: 89, q: 'survival', tags: ['Bushcraft', 'Outdoor & Natur', 'Camping'] },
  { title: 'Graffiti-Workshop', price: 49, q: 'graffiti', tags: ['Graffiti & Street Art', 'Kunst'] },
  { title: 'Segway-Tour', price: 59, q: 'segway', tags: ['Städtereisen', 'Gadgets'] },
  { title: 'Kochkurs für Paare', price: 129, q: 'kochkurs für zwei', tags: ['Kochen', 'Hochzeit & Verlobung'] },
];

/* Ideen, die fast immer passen (wenn keine Interessen bekannt sind) */
const UNIVERSAL = [
  { title: 'Kuschelsocken aus Wolle', price: 14 }, { title: 'Thermobecher für unterwegs', price: 18 },
  { title: 'Gourmet-Salz-Set', price: 15 }, { title: 'Hochwertiges Notizbuch', price: 14 },
  { title: 'Handwärmer zum Aufladen', price: 22 }, { title: 'Partyspiel für Freunde', price: 15 },
  { title: 'Personalisierte Tasse', price: 16 }, { title: 'Duftkerze im Glas', price: 17 },
  { title: 'Fotobuch mit gemeinsamen Momenten', price: 30 }, { title: 'Kuscheldecke', price: 29 },
  { title: 'Feine Schokoladen-Auswahl', price: 12 }, { title: 'Mini-Bluetooth-Lautsprecher', price: 25 },
  { title: 'Tee-Probierset', price: 16 }, { title: 'Rätselbuch für Erwachsene', price: 10 },
  { title: 'Leselicht zum Klemmen', price: 13 }, { title: 'Pflanze im schönen Topf', price: 20 },
  { title: 'Handcreme-Set', price: 15 }, { title: 'Kartenspiel-Klassiker', price: 9 },
  { title: 'Popcorn-Kinoabend-Box', price: 19 }, { title: 'Schlüsselfinder', price: 25 },
  { title: 'Kleiner Gewürz-Adventskalender', price: 25 }, { title: 'Bambus-Brotbox', price: 16 },
];

/* Kleine Ideen bis 15 € je Interesse – damit auch Wichtel-Budgets passende Treffer bekommen */
const CHEAP = {
  Sport: [{ title: 'Sport-Handtuch aus Mikrofaser', price: 12 }, { title: 'Faszienball', price: 9 }, { title: 'Trinkflasche mit Zeitmarkierung', price: 14 }],
  Kochen: [{ title: 'Gewürzmischung im Glas', price: 7 }, { title: 'Kräutermühle', price: 12 }, { title: 'Silikon-Kochlöffel-Set', price: 14 }],
  Lesen: [{ title: 'Lesezeichen aus Leder', price: 8 }, { title: 'Klemm-Leselicht', price: 13 }, { title: 'Taschenbuch-Bestseller', price: 12 }],
  Technik: [{ title: 'Kabel-Organizer-Set', price: 10 }, { title: 'USB-C-Ladekabel geflochten', price: 12 }, { title: 'Handy-Ständer für den Schreibtisch', price: 13 }],
  Reisen: [{ title: 'Kofferanhänger aus Leder', price: 10 }, { title: 'Reise-Steckdosenadapter', price: 14 }, { title: 'Nackenkissen für unterwegs', price: 15 }],
  Musik: [{ title: 'Musik-Quiz-Kartenspiel', price: 13 }, { title: 'Plektren-Set', price: 8 }, { title: 'Kopfhörer-Halter für den Schreibtisch', price: 15 }],
  Smarthome: [{ title: 'Smarte Steckdose', price: 12 }, { title: 'Smarte LED-Lampe', price: 12 }, { title: 'Kabelkanal-Set zum Aufräumen', price: 10 }],
  Gaming: [{ title: 'Controller-Halterung', price: 12 }, { title: 'Gaming-Mauspad XXL', price: 15 }, { title: 'Pixel-Art-Tasse', price: 13 }],
  Mode: [{ title: 'Lustige Socken', price: 8 }, { title: 'Haarklammer-Set', price: 10 }, { title: 'Stoffbeutel mit Print', price: 12 }],
  Wellness: [{ title: 'Badebombe-Set', price: 9 }, { title: 'Schlafmaske aus Seide', price: 14 }, { title: 'Handcreme-Set', price: 13 }],
  Garten: [{ title: 'Samen-Set für Blumenwiese', price: 8 }, { title: 'Pflanzenstecker zum Beschriften', price: 9 }, { title: 'Insektenhotel klein', price: 15 }],
  Kaffee: [{ title: 'Kaffeebohnen aus kleiner Rösterei', price: 12 }, { title: 'Milchaufschäumer', price: 13 }],
  Tee: [{ title: 'Tee-Ei aus Edelstahl', price: 8 }, { title: 'Tee-Probierset', price: 14 }],
  Backen: [{ title: 'Ausstechformen-Set', price: 9 }, { title: 'Backpinsel-Set', price: 8 }],
  Fotografie: [{ title: 'Handy-Objektiv-Set', price: 15 }, { title: 'Mini-Stativ', price: 13 }],
  Brettspiele: [{ title: 'Kartenspiel-Klassiker', price: 10 }, { title: 'Würfel-Spiel für unterwegs', price: 12 }],
  Haustiere: [{ title: 'Leckerli-Beutel', price: 10 }, { title: 'Spielzeug für Hund oder Katze', price: 9 }],
  Zimmerpflanzen: [{ title: 'Mini-Kaktus im Topf', price: 8 }, { title: 'Pflanzensprüher', price: 10 }],
};

const BOOK_RE = /(buch|roman|bildband|manga|comic|lektüre|ratgeber)/i;
const NOT_BOOK_RE = /(fotobuch|buchstütze|buchständer|lesezeichen|tagebuch|skizzenbuch|notizbuch|buchlicht|hörbuch|gipfelbuch|fangbuch|gästebuch|lesebuch|hörbücher|buchumschlag|buchweizen|buchhülle|buchclip|kombucha|buchduft)/i;
const NOT_EXP_RE = /(set\b|-set|app|abo|pistole|roller|spinne|ball|online)/i;
const EXPERIENCE_RE = /(kurs|workshop|tasting|tickets|eintrittskarte|konzertkarte|ballett-karten|führung|erlebnis|weinprobe|seminar|massage|10er-karte|reitstunde|probetraining|schnupper)/i;

/* ---------- Partner-Links ---------- */
function channel() {
  try { return sessionStorage.getItem('gm-src') || ''; } catch (e) { return ''; }
}
function amazonUrl(q) {
  const ch = channel();
  const tag = (CFG.amazonTagsByChannel || {})[ch] || CFG.amazonTag;
  return 'https://www.amazon.de/s?k=' + encodeURIComponent(q) + (tag ? '&tag=' + encodeURIComponent(tag) : '');
}
/* Selbst eingefügte Amazon-Produktlinks: auf die reine Produktseite kürzen (Tracking und fremde Tags fallen weg)
   und unseren Partner-Tag anhängen. Andere Links bleiben unverändert. */
const ASIN_RE = /^(?:https?:\/\/)?(?:www\.|smile\.)?amazon\.de\/(?:[^?#]*?\/)?(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=[/?#]|$)/i;
function productUrl(u) {
  const m = ASIN_RE.exec(String(u || '').trim());
  if (!m) return u;
  const ch = channel();
  const tag = (CFG.amazonTagsByChannel || {})[ch] || CFG.amazonTag;
  return 'https://www.amazon.de/dp/' + m[1].toUpperCase() + (tag ? '?tag=' + encodeURIComponent(tag) : '');
}
/* Was steckt hinter einem gespeicherten Link? { kind: 'search' | 'product', shop } – für das Etikett in der Liste */
const SHOP_NAMES = [[/(^|\.)amazon\.de$|(^|\.)amzn\.(eu|to)$/, 'Amazon'], [/(^|\.)thalia\.de$/, 'Thalia'], [/(^|\.)jochen-schweizer\.de$/, 'Jochen Schweizer'], [/(^|\.)eventim\.de$/, 'Eventim'], [/(^|\.)google\.[a-z.]+$/, 'Google']];
function linkInfo(u) {
  if (!u) return null;
  let url;
  try { url = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u); } catch (e) { return null; }
  if (/(^|\.)awin1\.com$/.test(url.hostname) && url.searchParams.get('ued')) { try { url = new URL(url.searchParams.get('ued')); } catch (e) { /* bleibt */ } }
  const host = url.hostname.replace(/^www\./, '');
  const named = SHOP_NAMES.find(([re]) => re.test(host));
  const shop = named ? (named[1] === 'Google' && /^\/maps/.test(url.pathname) ? 'Google Maps' : named[1]) : host;
  const path = url.pathname;
  const search = (shop === 'Amazon' && /^\/s\/?$/.test(path) && url.searchParams.has('k')) ||
    (shop === 'Thalia' && /^\/suche/.test(path)) || (shop === 'Jochen Schweizer' && /^\/search/.test(path)) ||
    (shop === 'Eventim' && /^\/search/.test(path)) || /^Google/.test(shop);
  return { kind: search ? 'search' : 'product', shop, host };
}
/* Produktname aus einem Shop-Link ableiten (ohne Server: nur was im Link selbst steht).
   z. B. amazon.de/Bose-QuietComfort-Kopfhoerer/dp/B0… → „Bose QuietComfort Kopfhörer“. Liefert '' wenn nichts Lesbares drinsteckt. */
const UML_SKIP = /blue|true|glue|clue|queen|tuesday|value|issue|venue|shoe|toe|canoe|aloe|oboe|poet|phoen|goethe|michael|raphael|israel|aero|noel|duet|fluen|cruel|fuel|duel|suede|sequel|statue|rescue|league|tongue|vogue|uell|zuerst|puert|manuel|samuel|does|joe/i;
const umlaut = (w) => (UML_SKIP.test(w) ? w : w.replace(/([^aeiouqAEIOUQ]|^)(ae|oe|ue|Ae|Oe|Ue|AE|OE|UE)/g, (m, pre, v) => pre + ({ ae: 'ä', oe: 'ö', ue: 'ü', Ae: 'Ä', Oe: 'Ö', Ue: 'Ü', AE: 'Ä', OE: 'Ö', UE: 'Ü' })[v]));
const PATH_NOISE = /^(dp|gp|product|products|produkt|produkte|p|de|de-de|shop|home|artikel|artikeldetails|item|items|listing|detail|details|catalog|kategorie|c|s|www|html|index|amp)$/i;
const isIdTok = (t) => /^\d{4,}$/.test(t) || (/\d/.test(t) && /[a-z]/i.test(t) && t.length >= 6 && (t.match(/\d/g) || []).length >= 3) || /^[0-9a-f]{8,}$/i.test(t);
function nameFromUrl(u) {
  let url;
  try { url = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u); } catch (e) { return ''; }
  let best = []; const singles = [];
  url.pathname.split('/').forEach((seg) => {
    let s; try { s = decodeURIComponent(seg); } catch (e) { s = seg; }
    s = s.replace(/\.(html?|php|aspx?)$/i, '').replace(/^_+/, '');
    if (!s || PATH_NOISE.test(s)) return;
    let toks = s.split(/[-_+\s]+/).filter(Boolean);
    if (toks.length > 1 && /^[a-z]\d{1,3}$/i.test(toks[toks.length - 1]) && isIdTok(toks[toks.length - 2])) toks.pop();
    while (toks.length && isIdTok(toks[toks.length - 1])) toks.pop();
    while (toks.length && isIdTok(toks[0])) toks.shift();
    const words = toks.filter((t) => /[a-zäöüß]{3,}/i.test(t)).length;
    if (words === 1 && toks.length === 1 && /^[a-zäöüß]{4,}$/i.test(toks[0])) singles.push(toks[0]);
    if (words >= 2 && words > best.filter((t) => /[a-zäöüß]{3,}/i.test(t)).length) best = toks;
  });
  if (!best.length) best = singles.slice(-2);
  if (!best.length) return '';
  let out = '';
  for (const t of best.map(umlaut)) { if ((out + ' ' + t).trim().length > 60) break; out = (out + ' ' + t).trim(); }
  return out.charAt(0).toUpperCase() + out.slice(1);
}
function awin(merchantKey, url) {
  const mid = (CFG.awinMerchants || {})[merchantKey];
  if (!CFG.awinAffId || !mid) return url;
  return 'https://www.awin1.com/cread.php?awinmid=' + mid + '&awinaffid=' + encodeURIComponent(CFG.awinAffId) +
    (channel() ? '&clickref=' + encodeURIComponent(channel()) : '') + '&ued=' + encodeURIComponent(url);
}
/* Feste Link-Ziele für Ideen, bei denen die Suche nach dem Titel nichts Sinnvolles zeigt
   (Abos, Tickets, Erlebnisse, Dienste vor Ort). [Ziel, Suchbegriff]. Suchen geprüft am 29.11.2026, neue Erlebnisse am 02.12.2026.
   amazon/thalia/js = Partner-Shops, eventim = Tickets, near = Google Maps in der Nähe, web = Google-Suche. */
const LINK_FIX = {
  // Abos und digitale Geschenke → kaufbare Variante
  'Pflanzen-Überraschungsbox': ['amazon', 'Pflanzenüberraschung Set'],
  'Hörbuch des Lieblingsgenres': ['thalia', 'Hörbuch Bestseller'],
  'Jahresabo Literaturzeitschrift': ['amazon', 'Literaturzeitschrift'],
  'Geschenkkarte für Musik-Streaming': ['amazon', 'Apple Gift Card'],
  'Sprachkurs-Komplettpaket': ['amazon', 'Sprachkurs Komplett-Paket'],
  'Intensiv-Sprachkurs mit Audio': ['amazon', 'Power-Sprachkurs'],
  'Portugiesisch-Sprachkurs mit Audio': ['amazon', 'Sprachkurs Portugiesisch'],
  'Wein-Probierpaket': ['amazon', 'Weinpaket Probierpaket'],
  'Biere der Welt im Probierpaket': ['amazon', 'Bier Tasting Box'],
  'Gin-Probierbox mit 10 Sorten': ['amazon', 'Gin Tasting Set'],
  'Bio-Tee-Geschenkset': ['amazon', 'Bio Tee Geschenkset'],
  'Kaffee-Geschenkset von 9 Röstereien': ['amazon', 'Kaffee Geschenk-Set Röstereien'],
  'Netflix-Geschenkkarte': ['amazon', 'Netflix Geschenkkarte'],
  'Anime-Staffel auf Blu-ray': ['amazon', 'Anime Blu-ray Staffel'],
  'Terra-X-Doku auf Blu-ray': ['amazon', 'Terra X Blu-ray'],
  'Meditationsbuch mit Audio-CD': ['amazon', 'Meditation Buch mit CD'],
  'Kartenspiel zum Sprachenlernen': ['amazon', 'Kartenspiel Sprache lernen'],
  'Fußball-Magazin „11 Freunde“': ['amazon', '11 Freunde Zeitschrift'],
  'Kunstmagazin „art“': ['amazon', 'art Kunstmagazin'],
  'Kunstdruck-Set mit Klassikern': ['amazon', 'Kunstdruck Gemälde Poster'],
  'Lernbuch fürs Instrument': ['amazon', 'Instrument lernen Buch Anfänger'],
  'Fachbuch Programmieren': ['amazon', 'Programmieren lernen Buch'],
  'Spiele-Gutschein': ['amazon', 'PlayStation Store Guthaben'],
  'Guthabenkarte für den Lieblings-Store': ['amazon', 'Geschenkkarte'],
  'Kino-Gutschein für zwei': ['amazon', 'Kino Gutschein'],
  'Sternpatenschaft': ['amazon', 'Sterntaufe Geschenk'],
  'Tierportrait vom Foto': ['amazon', 'Tierportrait vom Foto personalisiert'],
  'Signierte Erstausgabe ihres Lieblingsautors': ['amazon', 'Signiertes Buch'],
  'Klassiker-Sammlung des Lieblingsregisseurs': ['amazon', 'Filmklassiker Collection Blu-ray'],
  'Modellauto des Traumwagens': ['amazon', 'Modellauto 1:18'],
  'Personalisierter Reiseführer': ['amazon', 'Reiseführer 2026'],
  'Fotobuch-Gutschein': ['web', 'Fotobuch Gutschein'],
  // Tickets
  'Konzertticket': ['eventim', 'Konzert'],
  'Karten für ein Klassik-Konzert': ['eventim', 'Klassik'],
  'Ballett-Karten': ['eventim', 'Ballett'],
  'Poetry-Slam-Abend': ['eventim', 'Poetry Slam'],
  'Tanzball-Abend (Karten)': ['eventim', 'Tanzball'],
  'Tanzabend mit Live-Band': ['eventim', 'Tanzabend'],
  'Theatergutschein für zwei': ['eventim', 'Theater'],
  // Erlebnisse
  'Wellness-Wochenende': ['js', 'wellness wochenende'],
  'Thermenbesuch für zwei': ['js', 'therme für zwei'],
  'Spa-Tag für zwei': ['js', 'wellness für zwei'],
  'Private-Spa-Stunde': ['js', 'private spa'],
  'Retreat-Wochenende': ['js', 'wellness wochenende'],
  'Yoga-Retreat-Tag': ['js', 'yoga'],
  'Personal-Training-Stunde': ['js', 'personal training'],
  'Fotoshooting mit Pferd': ['js', 'fotoshooting pferd'],
  'Fotoshooting im Stall': ['js', 'fotoshooting pferd'],
  'Tanz-Fotoshooting': ['js', 'fotoshooting'],
  'Fahrsicherheitstraining': ['js', 'fahrsicherheitstraining'],
  'Oldtimer-Tagesmiete': ['js', 'oldtimer fahren'],
  'Rennstrecken-Mitfahrt': ['js', 'renntaxi'],
  'Besuch beim Winzer mit Verkostung': ['js', 'weinprobe'],
  'Hüttenübernachtung für zwei': ['js', 'hüttenurlaub'],
  'Wochenende auf dem Campingplatz': ['js', 'glamping'],
  'Sprachreise-Wochenende': ['js', 'kurzurlaub für zwei'],
  'Arcade-Bar-Abend': ['js', 'virtual reality'],
  'Klangreise-Abend': ['js', 'klangschalen'],
  'Keramik-Bemal-Studio-Besuch': ['js', 'töpferkurs'],
  // Vor Ort
  'Planetariumsbesuch für zwei': ['near', 'Planetarium'],
  'Stadion-Tour': ['near', 'Stadionführung'],
  'Guiding-Tag mit Profi-Angler': ['near', 'Angelguide'],
  'Schreib-Retreat-Tag': ['near', 'Schreibwerkstatt'],
  'Mitgliedschaft in einer Schreibgruppe': ['near', 'Schreibwerkstatt'],
  'Boulderhallen-Gutschein': ['near', 'Boulderhalle'],
  'Greenfee-Gutschein': ['near', 'Golfplatz'],
  'Brennservice-Gutschein': ['near', 'Keramikwerkstatt Brennservice'],
  'Friseur- & Spa-Gutschein': ['near', 'Friseur'],
  'Museums-Jahreskarte': ['near', 'Museum'],
  'Laufanalyse im Fachgeschäft': ['near', 'Laufanalyse'],
  'Bike-Fitting-Termin': ['near', 'Bike Fitting'],
  'Skiservice-Gutschein': ['near', 'Skiservice'],
  'Körperanalyse mit Beratung': ['near', 'Körperanalyse'],
  'Professionelle Hautanalyse': ['near', 'Kosmetikstudio Hautanalyse'],
  'Tandem-Sprachcafé-Abend': ['near', 'Sprachcafé'],
  'Lesekreis-Mitgliedschaft': ['near', 'Buchhandlung Lesekreis'],
  'Strick-Nachmittag mit Gleichgesinnten': ['near', 'Strickcafé'],
  'Gutschein Sportgeschäft': ['near', 'Sportgeschäft'],
  'Künstlerbedarf-Gutschein': ['near', 'Künstlerbedarf'],
  'Archäologie-Mitmach-Tag': ['near', 'Archäologisches Museum'],
  'Startplatz für einen Volkslauf': ['web', 'Volkslauf Termine'],
  'Tageskarte fürs Skigebiet': ['web', 'Skigebiet Tageskarte online kaufen'],
  'Tagesausflug zum Mittelalter-Markt': ['web', 'Mittelaltermarkt Termine'],
  'Ticket für eine Entwickler-Konferenz': ['web', 'Entwicklerkonferenz Tickets'],
  // Erlebnisse, deren Titel bei Jochen Schweizer nichts findet
  'Kinogutschein': ['amazon', 'Kino Gutschein'],
  'SUP-Tageskurs': ['js', 'stand up paddling'],
  'Segeltörn-Schnuppertag': ['js', 'segeln'],
  'Acryl-Malkurs': ['js', 'malkurs'],
  'Atelier-Besuch mit Workshop': ['js', 'malkurs'],
  'Aquarell-Workshop': ['js', 'aquarell'],
  'Eintritt in den Kletterwald': ['js', 'hochseilgarten'],
  'Barista-Kurs für Einsteiger': ['js', 'barista'],
  'Italienischer Kochabend (Kurs)': ['js', 'kochkurs italienisch'],
  'Mobiler Barkeeper-Kurs': ['js', 'cocktailkurs'],
  'Tortendekorations-Kurs': ['js', 'tortenkurs'],
  'Smoker-Kurs': ['js', 'grillkurs'],
  'Konzert- oder Theaterkarten': ['eventim', 'Konzert'],
  'Tickets fürs Heimspiel': ['eventim', 'Fußball'],
  'Tickets für eine Lesung': ['eventim', 'Lesung'],
  'Musical-Tickets': ['eventim', 'Musical'],
  'Astrofotografie-Kurs': ['near', 'Sternwarte'],
  'Improtheater-Workshop': ['near', 'Improtheater Workshop'],
  'Nähkurs für Fortgeschrittene': ['near', 'Nähkurs'],
  'Zoo-Tageskarte': ['near', 'Zoo'],
  'Workshop: Möbel selber bauen': ['near', 'Holzwerkstatt Kurs'],
  'Workshop Salsa oder Bachata': ['near', 'Salsa Tanzkurs'],
  'Galerie-Führung für zwei': ['near', 'Galerie'],
  'Hundeschule-Schnupperkurs': ['near', 'Hundeschule'],
  'Skulptur-Workshop': ['near', 'Bildhauer Workshop'],
  'Stadionführung mit Museum': ['near', 'Stadionführung'],
  '10er-Karte für die Kletterhalle': ['near', 'Kletterhalle'],
  'Intensiv-Sprachkurs am Wochenende': ['near', 'Sprachschule'],
  'Mobility-Kurs': ['near', 'Mobility Training'],
  'Yoga-10er-Karte im Studio': ['near', 'Yogastudio'],
  'Museumsnacht-Tickets': ['web', 'Lange Nacht der Museen Tickets'],
  'Open-Air-Kino-Tickets': ['web', 'Open Air Kino Programm'],
  'Backstage-Führung': ['web', 'Backstage Führung Theater'],
  // Sonstige
  'Blind Date mit einem Buch': ['amazon', 'Blind Date mit einem Buch'],
  // Ausbau 02.12.2026: Tickets, Termine vor Ort und Erlebnisse mit kurzem Suchbegriff
  'Tickets für ein Darts-Turnier': ['eventim', 'Darts'],
  'Tickets für ein Handballspiel': ['eventim', 'Handball'],
  'Tickets für ein Eishockeyspiel': ['eventim', 'Eishockey'],
  'Tickets für ein K-Pop-Konzert': ['eventim', 'K-Pop'],
  'Besuch im Naturkundemuseum': ['near', 'Naturkundemuseum'],
  'Besuch auf einer Burg mit Führung': ['near', 'Burg Führung'],
  'Zauberworkshop für Kinder': ['near', 'Zauberkurs Kinder'],
  'Pilzwanderung mit Experten': ['web', 'Pilzwanderung Termine'],
  'Imker-Schnupperkurs': ['near', 'Imkerverein Schnupperkurs'],
  'Makramee-Workshop': ['near', 'Makramee Workshop'],
  'Kranzbinde-Workshop': ['near', 'Floristik Workshop'],
  'Barbier-Besuch': ['near', 'Barbershop'],
  'Maniküre im Studio': ['near', 'Nagelstudio'],
  'Friseur-Gutschein': ['near', 'Friseur'],
  'True-Crime-Stadtführung': ['near', 'Krimi Stadtführung'],
  'Japanischer Kochkurs': ['js', 'kochkurs'],
  'Blumen-Abo für einen Monat': ['amazon', 'Blumen Abo'],
  'Philosophie-Magazin im Abo': ['amazon', 'Philosophie Magazin'],
  'Finanz-Magazin im Abo': ['amazon', 'Finanzen Zeitschrift'],
  'Tickets für ein Rockkonzert': ['eventim', 'Rock'],
  'Tickets für ein Rap-Konzert': ['eventim', 'Rap'],
  'Tickets für ein Schlagerkonzert': ['eventim', 'Schlager'],
  'Konzertkarten für ein Streichquartett': ['eventim', 'Streichquartett'],
  'Ticket für eine Comic-Convention': ['web', 'Comic Con Tickets'],
  'Eintritt in die Eishalle': ['near', 'Eishalle'],
};
const enc = encodeURIComponent;
const JS_URL = (q) => awin('jochenschweizer', 'https://www.jochen-schweizer.de/search?q=' + enc(q));
const THALIA_URL = (q) => awin('thalia', 'https://www.thalia.de/suche?sq=' + enc(q));
function fixedLink(kind, q) {
  if (kind === 'amazon') return { url: amazonUrl(q), shop: 'Amazon' };
  if (kind === 'thalia') return { url: THALIA_URL(q), shop: 'Thalia' };
  if (kind === 'js') return { url: JS_URL(q), shop: 'Jochen Schweizer' };
  if (kind === 'eventim') {
    const paid = !!(CFG.awinAffId && (CFG.awinMerchants || {}).eventim);
    return { url: awin('eventim', 'https://www.eventim.de/search/?searchterm=' + enc(q)), shop: 'Eventim', local: !paid };
  }
  if (kind === 'near') return { url: 'https://www.google.com/maps/search/' + enc(q), shop: 'Google Maps', local: true };
  return { url: 'https://www.google.com/search?q=' + enc(q), shop: 'Google', local: true };
}
/* Liefert { url, shop } für eine Idee. Feste Ziele zuerst, dann Erlebnisse → Jochen Schweizer, Bücher → Thalia, sonst Amazon.
   local: true = kein Partner-Link (Tickets, Suche vor Ort oder im Web), also ohne „Anzeige“. */
const SELF_MADE_RE = /(lesestunden|radtour mit picknick)/i;
function linkFor(item) {
  const q = item.q || item.title;
  const fix = LINK_FIX[item.title];
  if (fix) return fixedLink(fix[0], fix[1]);
  if (SELF_MADE_RE.test(item.title)) return { url: '', shop: '', diy: true };
  if (item.experience || (EXPERIENCE_RE.test(item.title) && !NOT_EXP_RE.test(item.title))) {
    return { url: JS_URL(q), shop: 'Jochen Schweizer' };
  }
  if (BOOK_RE.test(item.title) && !NOT_BOOK_RE.test(item.title)) {
    return { url: THALIA_URL(q), shop: 'Thalia' };
  }
  return { url: amazonUrl(q), shop: 'Amazon' };
}

/* ---------- No-Gos ---------- */
function blockersFor(noGos) {
  const out = [];
  (noGos || []).forEach((tag) => {
    const f = DB.NOGO_FILTERS[tag];
    if (f) {
      (f.categories || []).forEach((c) => out.push({ cat: c }));
      (f.keywords || []).forEach((k) => out.push({ re: new RegExp(k, 'i') }));
    } else {
      String(tag).toLowerCase().replace(/^(keine?n?\s+|nichts\s+(mit|zum)\s+|nichts\s+|ohne\s+)/, '')
        .split(/\s+/).filter((w) => w.length >= 4)
        .forEach((w) => out.push({ re: new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    }
  });
  return out;
}
const blocked = (bl, item) => bl.some((b) => (b.cat && item.category === b.cat) || (b.re && b.re.test(item.title)));

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function verbFor(tag) { return DB.INTEREST_VERB[tag] || ('sich für ' + tag + ' begeistert'); }

/* ---------- Vorschläge ----------
   opts: { name, interests[], noGos[], budget (max €), lastMinute, count, exclude: Set<title> } */
/* Geschlecht (optional): 'f', 'm' oder '' – filtert eindeutig zugeordnete Ideen und gewichtet Hobbys */
const AFF = DB.INTEREST_AFFINITY || {};
const ONLY_F = /schmuck|make-up|nagel|haarklammer|kosmetikspiegel|seidenschal|lippen|ohrring|handtasche/i;
const ONLY_M = /manschett|krawatte|bart|rasier/i;
const ADULT_RE = new RegExp(DB.ADULT_RE, 'i');
const KID_NO_RE = new RegExp(DB.KID_NO_RE, 'i');
/* Alter (optional): Zahl oder Gruppe 'kid' (bis 12), 'teen' (13–17), 'young' (18–29), 'mid' (30–59), 'old' (ab 60) */
function ageGroup(a) {
  if (['kid', 'teen', 'young', 'mid', 'old'].includes(a)) return a;
  const n = Number(a); if (a === '' || a == null || !isFinite(n) || n < 0 || n > 120) return '';
  return n < 13 ? 'kid' : n < 18 ? 'teen' : n < 30 ? 'young' : n < 60 ? 'mid' : 'old';
}
const REL_LABEL = { partner: 'Für Verliebte', eltern: 'Für Eltern', grosseltern: 'Für Großeltern', kind: 'Für Kinder', kollegen: 'Für Kolleg:innen', freunde: 'Für Freund:innen' };
const KID_UNIVERSAL_RE = new RegExp(DB.KID_UNIVERSAL_RE || '^$', 'i');
const AGE_LABEL = { kid: 'Beliebt bei Kindern', teen: 'Beliebt bei Teens', old: 'Beliebt ab 60' };
const affinity = (tag, g, ag) => {
  const a = AFF[tag] || {};
  const k = ag === 'old' ? 'old' : (ag === 'kid' || ag === 'teen' || ag === 'young') ? 'young' : '';
  /* Kinder: eigenes Gewicht (kid), sonst wie „jung“ */
  const ka = ag === 'kid' && a.kid ? a.kid : (k && a[k]) || 1;
  return ((g && a[g]) || 1) * ka;
};
const ALL_INTERESTS = DB.INTEREST_OPTIONS.concat(DB.INTEREST_EXTRA);
/* Hobby-Baum aus db-hobbys.js: Kind → Eltern und Eltern → Kinder */
const PARENT = DB.INTEREST_PARENT || {};
const CHILDREN = DB.INTEREST_CHILDREN || {};
/* Beliebte Hobbys – mit Geschlecht passend sortiert */
function popularInterests(g, age) {
  const ag = ageGroup(age);
  if (!g && !ag) return DB.INTEREST_OPTIONS.slice();
  return ALL_INTERESTS.filter((t) => !((ag === 'kid' || ag === 'teen') && DB.ADULT_CATS.includes(t))).map((t, i) => ({ t, w: affinity(t, g, ag) + (i < DB.INTEREST_OPTIONS.length ? 0.15 : 0) - i * 0.001 }))
    .filter((x) => x.w >= 1).sort((a, b) => b.w - a.w).map((x) => x.t);
}
function suggest(opts) {
  const o = Object.assign({ name: '', interests: [], noGos: [], budget: 0, lastMinute: false, gender: '', age: '', rel: '', count: 6, exclude: new Set() }, opts);
  const g = o.gender === 'f' || o.gender === 'm' ? o.gender : '';
  /* Beziehung „Kind“ ohne Altersangabe: wie ein Kind behandeln */
  const ag = ageGroup(o.age) || (o.rel === 'kind' ? 'kid' : o.rel === 'grosseltern' ? 'old' : '');
  const minor = ag === 'kid' || ag === 'teen';
  const who = o.name ? o.name.trim() : 'die Person';
  const max = Number(o.budget) || 0;
  const bl = blockersFor(o.noGos);
  const fitsBudget = (p) => !max || p <= max;
  const cands = [];
  const seen = new Set();
  const interests = (o.interests || []).filter(Boolean);
  const push = (item, category, reason, extra) => {
    const key = item.title.toLowerCase();
    if (seen.has(key) || o.exclude.has(item.title)) return;
    const it = Object.assign({ title: item.title, price: item.price, category, reason, q: item.q }, imgFor(item) ? { img: imgFor(item) } : {}, extra || {});
    if (!fitsBudget(it.price) || blocked(bl, it)) return;
    if ((g === 'm' && ONLY_F.test(it.title)) || (g === 'f' && ONLY_M.test(it.title))) return;
    if (minor && (DB.ADULT_CATS.includes(category) || ADULT_RE.test(it.title))) return;
    if (ag === 'kid' && KID_NO_RE.test(it.title)) return;
    /* Kinder: ohne eigene Hobby-Wahl nur Kinder-Ideen, kindgerechte Hobbys und wenige Allrounder */
    if (ag === 'kid' && !interests.length && !(extra && (extra.agePick || extra.relPick)) && !(category === 'Allrounder' && KID_UNIVERSAL_RE.test(it.title))) return;
    seen.add(key);
    cands.push(it);
  };

  if (o.lastMinute) {
    EXPERIENCES.filter((e) => !interests.length || e.tags.some((t) => interests.includes(t)))
      .forEach((e) => push(e, e.tags[0], 'Gutschein zum Ausdrucken – heute noch verschenkbar', { experience: true, lastMinute: true }));
  }
  interests.forEach((tag) => {
    if (!DB.GIFT_POOL[tag] && !CHEAP[tag]) {
      /* Eigenes Hobby (z. B. „Pizza“): erst Ideen, die den Begriff enthalten, dann wirklich verwandte – keine Füller */
      const m = matchTerm(tag);
      m.exact.forEach((item) => push(item, tag, 'Passt zu „' + tag + '“', { hit: 2, experience: !!item.tags }));
      m.near.forEach((item) => push(item, tag, 'Passt zu „' + tag + '“', { hit: 1.5 }));
      m.tags.forEach((rt) => {
        shuffle((DB.GIFT_POOL[rt] || []).concat(CHEAP[rt] || [])).forEach((item) => push(item, rt, 'Verwandt mit „' + tag + '“', { hit: 1 }));
      });
      return;
    }
    shuffle((DB.GIFT_POOL[tag] || []).concat(CHEAP[tag] || [])).forEach((item) => push(item, tag, 'Weil ' + who + ' ' + verbFor(tag), { hit: 1 }));
    EXPERIENCES.filter((e) => e.tags.includes(tag)).forEach((e) => push(e, tag, 'Ein Erlebnis, weil ' + who + ' ' + verbFor(tag), { experience: true, lastMinute: true, hit: 1 }));
  });
  /* Hobby-Baum: Unterhobbys eines gewählten Hobbys (Technik → Smarthome, 3D-Druck …) und danach das Eltern-Hobby als Ergänzung */
  interests.forEach((tag) => {
    (CHILDREN[tag] || []).filter((c) => !interests.includes(c)).forEach((c) => {
      shuffle(DB.GIFT_POOL[c] || []).forEach((item) => push(item, c, 'Weil ' + who + ' ' + verbFor(tag), { hit: 1, fam: 0.8 }));
    });
  });
  interests.forEach((tag) => {
    const par = PARENT[tag]; if (!par || interests.includes(par)) return;
    shuffle(DB.GIFT_POOL[par] || []).forEach((item) => push(item, par, 'Passt zu ' + par + ', weil ' + who + ' ' + verbFor(tag), { hit: 1, fam: 0.5 }));
  });
  /* Hobbys gewählt, aber nichts passt: lieber keine Ideen als beliebige */
  if (interests.length && !cands.some((c) => c.hit)) return [];
  /* Beziehung: Ideen, die zu Partner/in oder Eltern passen, kommen nach oben */
  if (DB.REL_POOL && DB.REL_POOL[o.rel]) shuffle(DB.REL_POOL[o.rel]).forEach((item) => push(item, REL_LABEL[o.rel], REL_LABEL[o.rel], Object.assign({ soft: true, relPick: true }, item.experience ? { experience: true } : {})));
  /* Alter: Ideen, die in der Altersgruppe gut ankommen (ohne Hobbys mehr davon) */
  if (DB.AGE_POOL[ag]) shuffle(DB.AGE_POOL[ag]).forEach((item) => push(item, AGE_LABEL[ag], AGE_LABEL[ag], { soft: true, agePick: true }));
  /* Ohne Interessen: typische Hobbys fürs gewählte Geschlecht einstreuen */
  /* Kinder ohne Hobbys: dazu ein paar Ideen aus typischen Kinderwelten (Dinos, Weltraum, Basteln …) */
  if (ag === 'kid' && !interests.length) {
    shuffle(ALL_INTERESTS.filter((t) => (AFF[t] || {}).kid > 1.3)).slice(0, 5).forEach((tag) => {
      shuffle(DB.GIFT_POOL[tag] || []).slice(0, 2).forEach((item) => push(item, tag, 'Beliebt bei Kindern', { soft: true, agePick: true }));
    });
  }
  if ((g || ag) && !interests.length) {
    (ag === 'kid' ? [] : popularInterests(g, ag).filter((t) => affinity(t, g, ag) > 1)).slice(0, 6).forEach((tag) => {
      shuffle(DB.GIFT_POOL[tag] || []).slice(0, 3).forEach((item) => push(item, tag, g ? 'Beliebt bei ' + (g === 'f' ? 'Frauen' : 'Männern') : 'Beliebt in dem Alter', { soft: true }));
    });
  }
  /* Großes Budget (ab 100 €) oder „egal“: Erlebnisse aus dem Ratgeber dazunehmen */
  if (!o.lastMinute && (!max || max >= 100)) {
    EXPERIENCES.filter((e) => !interests.length || e.tags.some((t) => interests.includes(t)))
      .forEach((e) => push(e, 'Erlebnis', 'Ein Erlebnis zum Verschenken', { experience: true, soft: true }));
  }
  /* Allrounder nur ohne Hobbys – mit Hobbys wirken sie wie zufällige Füller */
  if (!interests.length) shuffle(UNIVERSAL).forEach((item) => push(item, 'Allrounder', max ? 'Passt fast immer – und bleibt im Budget' : 'Passt fast immer'));

  /* Ranking: Interessen zuerst, dann Nähe zum Budget (Budget gut ausschöpfen), etwas Zufall */
  const score = (it) => {
    let s = Math.random() * 0.6;
    if (it.hit === 2) s += 3.2; else if (it.hit === 1.5) s += 2.4;
    if (it.relPick) s += interests.length ? 1.8 : 3;
    else if (it.agePick) s += interests.length ? 1.4 : 2.2;
    else if (it.soft) s += 1 + (affinity(it.category, g, ag) - 1) * 2;
    else if (it.category !== 'Allrounder') s += 2 * (it.fam || 1) + (affinity(it.category, g, ag) - 1) * 0.5;
    if (o.lastMinute && it.lastMinute) s += 2.5;
    if (max) { const r = it.price / max; s += r >= 0.45 && r <= 1.1 ? 1 : r < 0.25 ? -0.6 : 0; }
    return s;
  };
  cands.forEach((c) => { c._s = score(c); });
  cands.sort((a, b) => b._s - a._s);

  /* Abwechslung: begrenzte Anzahl Ideen pro Kategorie (bei wenigen Interessen mehr pro Interesse) */
  /* Gewählte Hobbys zuerst und reichlich (sie passen am besten); Ideen aus Ober-/Unterhobbys nur als Ergänzung */
  const perLimit = interests.length <= 1 ? 12 : interests.length === 2 ? 6 : interests.length === 3 ? 4 : 3;
  const famLimit = interests.length <= 2 ? 3 : 2;
  /* Ober-/Unterhobbys insgesamt höchstens 6 Ideen, je Unterhobby 1 (wer „Sport“ mag, reitet nicht unbedingt) */
  let famN = 0; const famOk = (c) => !c.fam || (famN < 6 && (c.fam > 0.5 ? (perCat[c.category] || 0) < 1 : (perCat[c.category] || 0) < famLimit));
  const out = []; const perCat = {};
  for (const c of cands) {
    if ((perCat[c.category] || 0) >= (c.category === 'Allrounder' ? 2 : c.relPick ? (interests.length ? 5 : 8) : c.agePick ? (interests.length ? 3 : ag === 'kid' ? 20 : 6) : perLimit)) continue;
    if (!famOk(c)) continue;
    if (c.fam) famN++;
    perCat[c.category] = (perCat[c.category] || 0) + 1;
    const l = linkFor(c);
    out.push(Object.assign(c, l));
    if (out.length >= o.count) break;
  }
  if (out.length < o.count) {
    /* Auffüllen – aber keine weiteren Ideen aus dem Ober-Hobby (Darts → allgemeiner Sportkram passt nicht) */
    for (const c of cands) {
      if (out.includes(c)) continue;
      if (!famOk(c)) continue;
      if (c.fam) famN++;
      perCat[c.category] = (perCat[c.category] || 0) + 1;
      out.push(Object.assign(c, linkFor(c))); if (out.length >= o.count) break;
    }
  }
  return out;
}

/* Hobby-Suche: erst Buchstaben-Treffer, dann verwandte Hobbys */
const nrm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').trim();
const catOf = (v) => Object.keys(DB.INTEREST_CATS).find((k) => DB.INTEREST_CATS[k].includes(v)) || '';
const relWords = {};
ALL_INTERESTS.forEach((v) => { relWords[v] = (nrm(DB.INTEREST_RELATED[v] || '') + ' ' + nrm(catOf(v))).split(/[\s&]+/).filter(Boolean); });
/* Eigener Begriff → Ideen mit dem Begriff im Titel (exact), Schlagwort-Ideen (near) und verwandte Hobbys (tags) */
const stem = (n) => (n.length > 5 ? n.replace(/(en|er|e|n|s)$/, '') : n);
const ALL_ITEMS = [].concat(...Object.values(DB.GIFT_POOL), ...Object.values(CHEAP), EXPERIENCES,
  ...DB.ASSOCIATIONS.map((a) => a.ideas), ...Object.values(DB.REL_POOL || {}), ...Object.values(DB.AGE_POOL || {}), UNIVERSAL);
/* Schlagwort passt: Eingabe ist Anfang des Schlagworts (höchstens 3 Buchstaben fehlen, damit „Bart“ nicht „Bartender“ trifft) oder umgekehrt */
const keyHit = (keys, n) => keys.some((k) => { k = nrm(k); return (k.startsWith(n) && (n.length >= 5 || k.length - n.length <= 3)) || (n.length >= 4 && n.startsWith(k)); });
function matchTerm(q) {
  const n = nrm(q); const out = { exact: [], near: [], tags: [] }; if (n.length < 3) return out;
  const st = stem(n);
  const esc = st.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /* Erst am Wortanfang suchen („Börse“ ≠ „Geldbörse“), nur ohne Treffer auch mitten im Wort („Kaffee“ in „Filterkaffee“) */
  const reStart = new RegExp('(^|[^a-z])' + esc);
  const reAny = st.length >= 4 ? new RegExp(esc) : reStart;
  const seen = new Set();
  const hay = (it) => nrm(it.title + ' ' + (it.q || ''));
  const re = ALL_ITEMS.some((it) => reStart.test(hay(it))) ? reStart : reAny;
  ALL_ITEMS.forEach((it) => { const k = it.title.toLowerCase(); if (!seen.has(k) && re.test(hay(it))) { seen.add(k); out.exact.push(it); } });
  const words = n.split(/[\s,/&-]+/).filter((w) => w.length >= 3);
  const tags = new Set();
  DB.ASSOCIATIONS.forEach((a) => { if (words.some((w) => keyHit(a.keys, w))) { a.ideas.forEach((it) => { if (!seen.has(it.title.toLowerCase())) { seen.add(it.title.toLowerCase()); out.near.push(it); } }); tags.add(a.category); } });
  /* Verwandte Hobbys nur, wenn es keinen direkten Treffer gibt (sonst landet „Handball“ bei „Second Hand“) */
  words.forEach((w) => { const r = searchInterests(w); (r.direct.length ? r.direct : r.related).forEach((t) => tags.add(t)); });
  out.tags = [...tags].filter((t) => DB.GIFT_POOL[t] || CHEAP[t]);
  return out;
}
function searchInterests(q) {
  const n = nrm(q); if (!n) return { direct: [], related: [] };
  const tight = n.replace(/[\s-]/g, '');
  const a = ALL_INTERESTS.filter((v) => nrm(v).startsWith(n) || nrm(v).startsWith(tight));
  const b = ALL_INTERESTS.filter((v) => !a.includes(v) && nrm(v).includes(n));
  const direct = a.concat(b);
  const assoc = n.length < 3 ? [] : DB.ASSOCIATIONS.filter((a) => keyHit(a.keys, n)).map((a) => a.category);
  const related = n.length < 3 ? [] : ALL_INTERESTS.filter((v) => !direct.includes(v) && (assoc.includes(v) || relWords[v].some((w) => w.startsWith(n) || (n.length >= 4 && w.length >= 4 && n.startsWith(w)))));
  /* Unterhobbys eines Treffers zuerst (Technik → Smarthome, 3D-Druck …) */
  const kids = new Set(direct.flatMap((d) => CHILDREN[d] || []));
  related.sort((x, y) => (kids.has(y) ? 1 : 0) - (kids.has(x) ? 1 : 0));
  return { direct, related };
}

/* Knopftext für Links ohne Partner-Programm */
function localLabel(shop) { return shop === 'Google Maps' ? 'In der Nähe finden' : shop === 'Google' ? 'Im Web suchen' : 'Bei ' + shop + ' ansehen'; }
window.GiftEngine = { INTEREST_PARENT: PARENT, INTEREST_CHILDREN: CHILDREN, linkInfo, nameFromUrl, productUrl, localLabel, REL_LABEL, suggest, ageGroup, popularInterests, searchInterests, INTEREST_CATS: DB.INTEREST_CATS, linkFor, amazonUrl, ALL_INTERESTS, BASE_INTERESTS: DB.INTEREST_OPTIONS, NOGO_OPTIONS: DB.NOGO_OPTIONS, EXPERIENCES, UNIVERSAL };
})();
