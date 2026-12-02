/* Wishes – Geschenk-Datenbank
   Hobbys, Geschenkideen, Schlagwort-Verknüpfungen und No-Go-Filter.
   Preise in Euro. Wird von js/app.js über window.GIFTMIND_DB gelesen. */
(function () {
'use strict';

/* Die 10 Basis-Interessen (werden im Formular zuerst angezeigt) */
const INTEREST_OPTIONS = ['Sport', 'Kochen', 'Lesen', 'Technik', 'Reisen', 'Musik', 'Gaming', 'Mode', 'Wellness', 'Garten'];

/* Alle weiteren Hobbys */
const INTEREST_EXTRA = [
  'Fotografie', 'Backen', 'Kaffee', 'Grillen', 'Wein', 'Bier & Craft Beer', 'Cocktails', 'Whisky & Gin', 'Tee',
  'Wandern', 'Laufen', 'Fitness', 'Yoga', 'Radfahren', 'Klettern', 'Fußball', 'Golf', 'Wintersport', 'Wassersport',
  'Angeln', 'Reiten', 'Tanzen', 'Camping', 'DIY & Handwerk', 'Nähen & Stricken', 'Malen & Zeichnen', 'Töpfern',
  'Zimmerpflanzen', 'Brettspiele', 'Lego & Modellbau', 'Filme & Serien', 'Anime & Manga', 'Haustiere',
  'Autos & Motorrad', 'Astronomie', 'Theater & Kultur', 'Beauty & Kosmetik', 'Meditation & Achtsamkeit',
  'Sprachen lernen', 'Geschichte', 'Schreiben', 'Programmieren', 'Kunst', 'Smarthome',
];

/* Verben für die Begründungen: „weil sie gerne …“ */
const INTEREST_VERB = {
  Kochen: 'kocht', Garten: 'gern gärtnert', Lesen: 'liest', Gaming: 'zockt', Musik: 'Musik liebt',
  Reisen: 'reist', Wellness: 'Auszeiten liebt', Sport: 'sportlich ist', Technik: 'Technik mag', Mode: 'auf Mode steht',
  Fotografie: 'fotografiert', Backen: 'backt', Kaffee: 'guten Kaffee liebt', Grillen: 'grillt',
  Wein: 'guten Wein schätzt', 'Bier & Craft Beer': 'gutes Bier schätzt', Cocktails: 'Cocktails mixt',
  'Whisky & Gin': 'edle Tropfen schätzt', Tee: 'Tee liebt', Wandern: 'wandert', Laufen: 'läuft',
  Fitness: 'trainiert', Yoga: 'Yoga macht', Radfahren: 'Rad fährt', Klettern: 'klettert',
  Fußball: 'Fußball liebt', Golf: 'Golf spielt', Wintersport: 'auf der Piste ist', Wassersport: 'am Wasser ist',
  Angeln: 'angelt', Reiten: 'reitet', Tanzen: 'tanzt', Camping: 'campt', 'DIY & Handwerk': 'gerne werkelt',
  'Nähen & Stricken': 'näht und strickt', 'Malen & Zeichnen': 'malt und zeichnet', Töpfern: 'töpfert',
  Zimmerpflanzen: 'Pflanzen liebt', Brettspiele: 'Spieleabende liebt', 'Lego & Modellbau': 'gerne baut',
  'Filme & Serien': 'Filme und Serien liebt', 'Anime & Manga': 'Anime schaut', Haustiere: 'Tiere liebt',
  'Autos & Motorrad': 'Benzin im Blut hat', Astronomie: 'die Sterne beobachtet', 'Theater & Kultur': 'Kultur liebt',
  'Beauty & Kosmetik': 'sich gerne pflegt', 'Meditation & Achtsamkeit': 'meditiert',
  'Sprachen lernen': 'Sprachen lernt', Geschichte: 'sich für Geschichte begeistert', Schreiben: 'schreibt',
  Programmieren: 'programmiert', Kunst: 'Kunst liebt', Smarthome: 'das Zuhause smart macht',
};

/* Gewichtung der Interessen-Vorschläge nach Alter/Geschlecht (dezent) */
const INTEREST_AFFINITY = {
  Gaming: { young: 1.5, old: 0.15, m: 1.2, f: 0.85 },
  Technik: { young: 1.2, old: 0.6, m: 1.2, f: 0.9 },
  Smarthome: { old: 0.7, m: 1.15 },
  Wein: { old: 1.2 }, 'Theater & Kultur': { old: 1.3 }, Brettspiele: { young: 1.15 }, 'Lego & Modellbau': { young: 1.2 },
  Garten: { young: 0.6, old: 1.5 },
  Wellness: { f: 1.3, m: 0.8 },
  Mode: { f: 1.3, m: 0.85 },
  Sport: { young: 1.2, old: 0.8 },
  Lesen: { old: 1.2 },
  Yoga: { f: 1.3, m: 0.8 },
  Backen: { f: 1.2 },
  Wandern: { old: 1.3 },
  'Filme & Serien': { young: 1.2 },
  Camping: { young: 1.2, old: 0.7 },
  'Anime & Manga': { young: 1.5, old: 0.2 },
  Fitness: { young: 1.3, old: 0.7 },
  Laufen: { young: 1.15 },
  Klettern: { young: 1.3, old: 0.5 },
  Golf: { old: 1.3, young: 0.7 },
  Geschichte: { old: 1.3 },
  'Beauty & Kosmetik': { f: 1.3, m: 0.7 },
  'Nähen & Stricken': { f: 1.3 },
  'Autos & Motorrad': { m: 1.3, f: 0.8 },
  Fußball: { m: 1.2 },
  Angeln: { m: 1.25, old: 1.1 },
  Töpfern: { f: 1.15 },
  Zimmerpflanzen: { young: 1.15, f: 1.15 },
  'Whisky & Gin': { m: 1.15 },
  Tee: { old: 1.1 },
  Programmieren: { young: 1.25, m: 1.15 },
  Wintersport: { young: 1.15, old: 0.8 },
  Tanzen: { f: 1.15 },
  'Theater & Kultur': { old: 1.2 },
  'Meditation & Achtsamkeit': { f: 1.15 },
  Wassersport: { young: 1.15 },
  'Lego & Modellbau': { young: 1.2 },
  Grillen: { m: 1.25 },
  Reiten: { f: 1.3, young: 1.15 },
  'Bier & Craft Beer': { m: 1.2, young: 1.1 },
  Cocktails: { young: 1.2 },
};

const NOGO_OPTIONS = [
  'Keine Süßigkeiten', 'Kein Alkohol', 'Keine Blumen',
  'Kein Parfum', 'Keine Gutscheine', 'Keine Deko',
  'Nichts zum Anziehen', 'Keine Bücher', 'Keine Technik',
  'Nichts mit Duft', 'Keine Staubfänger', 'Nichts Lautes',
];

/* No-Go ↔ Interesse: solche No-Gos werden seltener vorgeschlagen,
   wenn die Person das Interesse hat */
const NOGO_CONFLICT = {
  'Keine Bücher': ['Lesen', 'Schreiben', 'Geschichte'],
  'Keine Technik': ['Technik', 'Gaming', 'Programmieren', 'Fotografie'],
  'Nichts zum Anziehen': ['Mode'],
  'Kein Alkohol': ['Wein', 'Bier & Craft Beer', 'Whisky & Gin', 'Cocktails'],
  'Keine Blumen': ['Garten', 'Zimmerpflanzen'],
  'Nichts Lautes': ['Musik'],
  'Nichts mit Duft': ['Wellness', 'Beauty & Kosmetik'],
};

/* No-Go-Filter für die Vorschlags-Engine: Kategorien werden komplett
   ausgeschlossen, Keywords (Regex, case-insensitive) gegen Titel geprüft */
const NOGO_FILTERS = {
  'Keine Süßigkeiten': { keywords: ['schokolade', 'pralinen', 'süßigkeit', 'bonbon', 'fruchtgummi', 'keks', 'kandis', 'snackbox', 'snack-box'] },
  'Kein Alkohol': {
    categories: ['Wein', 'Bier & Craft Beer', 'Whisky & Gin', 'Cocktails'],
    keywords: ['wein', 'bier', 'whisky', 'gin', 'sekt', 'champagner', 'likör', 'rum', 'cocktail', 'spirituosen', 'aperitif', 'winzer', 'brauerei'],
  },
  'Keine Blumen': { keywords: ['blumen', 'strauß', 'rosen', 'orchidee'] },
  'Kein Parfum': { keywords: ['parfum', 'parfüm', 'eau de'] },
  'Keine Gutscheine': { keywords: ['gutschein', 'guthabenkarte', 'geschenkkarte'] },
  'Keine Deko': { keywords: ['deko', 'vase', 'windlicht', 'figur', 'skulptur', 'poster', 'kunstdruck', 'bilderrahmen', 'wandhalterung', 'kerze'] },
  'Nichts zum Anziehen': { keywords: ['shirt', 'socken', 'mütze', 'schal(?!e)', 'handschuh', 'gürtel', 'hose(?!n-)', 'bademantel', 'trikot', 'beanie', 'schuhe', 'kleid', 'schürze'] },
  'Keine Bücher': { keywords: ['buch', 'roman', 'lektüre', 'manga', 'bildband', 'literatur', 'comic'] },
  'Keine Technik': {
    categories: ['Technik', 'Programmieren'],
    keywords: ['smart', 'bluetooth', 'kabellos', 'elektr', 'digital', 'e-book', 'drohne', 'kopfhörer', 'lautsprecher', 'tracker', 'beamer', 'projektor', 'maschine', 'kamera'],
  },
  'Nichts mit Duft': { keywords: ['duft', 'aroma', 'räucher', 'parfum', 'parfüm', 'lavendel', 'saunaaufguss', 'kerze'] },
  'Keine Staubfänger': { keywords: ['figur', 'skulptur', 'deko', 'vase', 'sammel', 'modellauto', 'miniatur', 'poster'] },
  'Nichts Lautes': { keywords: ['lautsprecher', 'trommel', 'mikrofon', 'karaoke'] },
};

/* ===================== Geschenk-Katalog ===================== */
const GIFT_POOL = {
  Kochen: [
    { title: 'Gewürzset aus aller Welt', price: 28 }, { title: 'Kochbuch: Mediterrane Küche', price: 22 },
    { title: 'Scharfes Messer-Set', price: 65 }, { title: 'Kochkurs-Gutschein', price: 89 },
    { title: 'Kochschürze aus Leinen', price: 29, q: 'Kochschürze Leinen' }, { title: 'Multikocher', price: 120 },
    { title: 'Gusseiserne Pfanne', price: 49 }, { title: 'Pastamaschine', price: 45 },
    { title: 'Mörser aus Granit', price: 24 }, { title: 'Sous-vide-Stick', price: 79 },
    { title: 'Olivenöl-Probierset', price: 32 }, { title: 'Japanisches Santoku-Messer', price: 59 },
  ],
  Garten: [
    { title: 'Gartenschere-Set, hochwertig', price: 34 }, { title: 'Samen-Adventskalender', price: 18 },
    { title: 'Vogelhaus zum Aufhängen', price: 26 }, { title: 'Gartenhandschuhe', price: 15 },
    { title: 'Hochbeet-Bausatz', price: 75 }, { title: 'Gießkanne im Retro-Design', price: 24 },
    { title: 'Kräuterspirale-Bausatz', price: 42 }, { title: 'Insektenhotel aus Holz', price: 29 },
    { title: 'Werkzeug-Gürteltasche für den Garten', price: 22 }, { title: 'Solar-Gartenleuchten-Set', price: 35 },
    { title: 'Bonsai-Starterset', price: 39 }, { title: 'Regenmesser aus Kupfer', price: 19 },
  ],
  Lesen: [
    { title: 'Lesestunden-Gutschein', price: 15 }, { title: 'Klemmbares Buchlicht', price: 12 },
    { title: 'Jahresabo Literaturzeitschrift', price: 48 }, { title: 'Gemütliche Lesedecke', price: 32 },
    { title: 'Personalisiertes Lesezeichen', price: 8 }, { title: 'Hörbuch des Lieblingsgenres', price: 30 },
    { title: 'Blind Date mit einem Buch', price: 29 }, { title: 'Literarischer Wandkalender', price: 18 },
    { title: 'Buchstützen im Design', price: 28 }, { title: 'Socken „Bitte nicht stören, ich lese“', price: 12 },
    { title: 'Lesekissen mit Armlehnen', price: 34 },
  ],
  Gaming: [
    { title: 'Controller-Ladestation', price: 28 }, { title: 'Gaming-Headset', price: 55 },
    { title: 'Mauspad XXL', price: 19 }, { title: 'Spiele-Gutschein', price: 25 },
    { title: 'Ambient-Licht fürs Setup', price: 40 }, { title: 'Sammelfigur Lieblingsspiel', price: 35 },
    { title: 'Retro-Konsole Mini', price: 89 }, { title: 'Ergonomisches Sitzkissen fürs Zocken', price: 29 },
    { title: 'LED-Wandpanel-Set', price: 45 }, { title: 'Streaming-Mikrofon', price: 69 },
    { title: 'Handgelenk-Auflage für die Tastatur', price: 22 },
  ],
  Musik: [
    { title: 'Vinyl der Lieblingsband', price: 24 }, { title: 'Konzertticket', price: 65 },
    { title: 'Kabellose Kopfhörer', price: 89 }, { title: 'Plattenspieler-Reinigungsset', price: 20 },
    { title: 'Geschenkkarte für Musik-Streaming', price: 60 }, { title: 'Notenständer', price: 30 },
    { title: 'Vinyl-Wandhalterung', price: 18 }, { title: 'Song-Poster personalisiert', price: 25 },
    { title: 'Musik-Quiz-Spiel', price: 22 }, { title: 'Ukulele für Einsteiger', price: 45 },
    { title: 'Gehörschutz für Konzerte, Hi-Fi', price: 29 },
  ],
  Reisen: [
    { title: 'Reise-Fotobuch gestalten', price: 35 }, { title: 'Personalisierter Reiseführer', price: 18 },
    { title: 'Gepäck-Organizer-Set', price: 27 }, { title: 'Ergonomisches Reisekissen', price: 22 },
    { title: 'Kulturbeutel zum Aufhängen', price: 25, q: 'Kulturbeutel zum Aufhängen' }, { title: 'Weltkarte zum Freirubbeln', price: 25 },
    { title: 'Reisetagebuch mit Landkarten', price: 19 }, { title: 'Packing-Cubes-Set', price: 24 },
    { title: 'Universal-Reiseadapter', price: 21 }, { title: 'Digitale Kofferwaage', price: 13 },
    { title: 'Reise-Powerbank, ultraleicht', price: 28 }, { title: 'Reisehängematte', price: 32 },
  ],
  Wellness: [
    { title: 'Wellness-Wochenende', price: 120 }, { title: 'Massage-Gutschein', price: 60 },
    { title: 'Bio-Kosmetik-Set', price: 38 }, { title: 'Aromadiffuser', price: 32 },
    { title: 'Hochwertige Yogamatte', price: 45 }, { title: 'Saunaaufguss-Set', price: 20 },
    { title: 'Flauschiger Bademantel', price: 49 }, { title: 'Massagepistole', price: 79 },
    { title: 'Badebomben-Set', price: 18 }, { title: 'Wärmekissen mit Lavendel', price: 22 },
    { title: 'Thermenbesuch für zwei', price: 75 }, { title: 'Kopfmassage-Spinne', price: 9 },
  ],
  Sport: [
    { title: 'Fitness-Tracker', price: 70 }, { title: 'Isolierte Wasserflasche', price: 18 },
    { title: 'Gutschein Sportgeschäft', price: 30 }, { title: 'Foam Roller', price: 22 },
    { title: 'Funktionsshirt', price: 25 }, { title: 'Sporttasche', price: 40 },
    { title: 'Profi-Springseil', price: 17 }, { title: 'Sport-Kopfhörer', price: 55 },
    { title: 'Balance-Board', price: 39 }, { title: 'Sporthandtuch mit Gravur', price: 21 },
    { title: 'Widerstandsbänder-Set', price: 19 }, { title: 'Massageball-Set', price: 15 },
  ],
  Technik: [
    { title: 'Kabelloses Ladepad', price: 25 }, { title: 'Bluetooth-Lautsprecher', price: 45 },
    { title: 'Smart-Home-Stecker', price: 20 }, { title: 'Powerbank', price: 30 },
    { title: 'Tragbare SSD mit 1 TB', price: 89, q: 'Externe SSD 1TB' }, { title: 'E-Book-Reader', price: 110 },
    { title: 'Smarte Glühbirnen, 3er-Set', price: 35 }, { title: 'Kabel-Organizer-Set', price: 14 },
    { title: 'Mini-Beamer', price: 129 }, { title: 'Streaming-Stick 4K', price: 39 },
    { title: 'Bluetooth-Tracker für Schlüssel', price: 25 }, { title: 'Smarte Wetterstation', price: 55 },
  ],
  Smarthome: [
    { title: 'Smarte Steckdosen, 4er-Set', price: 30 }, { title: 'Smarter Lautsprecher mit Sprachassistent', price: 55 },
    { title: 'Smarte LED-Lampen mit Farbwechsel, 3er-Set', price: 35 }, { title: 'LED-Lichtstreifen mit App-Steuerung', price: 25 },
    { title: 'Smarter Heizkörper-Thermostat', price: 45 }, { title: 'Smarte Video-Türklingel', price: 89 },
    { title: 'Bewegungsmelder fürs Smarthome', price: 25 }, { title: 'Tür- und Fenstersensoren, 2er-Set', price: 28 },
    { title: 'Smarter Funk-Lichtschalter', price: 20 }, { title: 'Smartes Display mit Sprachassistent', price: 95 },
    { title: 'Saugroboter', price: 229 }, { title: 'Smarter Rauchmelder', price: 49 },
    { title: 'Smarte Innenkamera', price: 35 }, { title: 'Smarte Wetterstation mit App', price: 79 },
    { title: 'Smarthome-Zentrale mit Zigbee und Matter', price: 69 }, { title: 'Smartes Bewässerungssystem für Balkon und Garten', price: 65 },
    { title: 'Luftqualitäts-Sensor mit CO₂-Anzeige', price: 59 }, { title: 'Smarter Rollladen-Schalter', price: 39 },
    { title: 'Smartes Türschloss zum Nachrüsten', price: 149 }, { title: 'Infrarot-Fernbedienung fürs Smarthome', price: 22 },
    { title: 'Smarter Tastendruck-Roboter', price: 30 }, { title: 'Wassermelder mit App-Alarm', price: 24 },
    { title: 'Mini-PC für Home Assistant', price: 119 }, { title: 'Buch: Smarthome für Einsteiger', price: 25 },
  ],
  Mode: [
    { title: 'Seidenschal', price: 45 }, { title: 'Ledergürtel', price: 35 },
    { title: 'Schmuck-Set', price: 40 }, { title: 'Handgestrickte Mütze', price: 22 },
    { title: 'Sonnenbrille', price: 60 }, { title: 'Portemonnaie', price: 30 },
    { title: 'Kaschmir-Schal', price: 79 }, { title: 'Manschettenknöpfe', price: 35 },
    { title: 'Wollsocken im Geschenkkarton', price: 15 }, { title: 'Tote Bag aus Canvas', price: 19 },
    { title: 'Klassische Armbanduhr', price: 89 }, { title: 'Beanie aus Merinowolle', price: 27 },
  ],
  Fotografie: [
    { title: 'Kamera-Handgurt aus Leder', price: 29 }, { title: 'Fotobuch-Gutschein', price: 30 },
    { title: 'Flexibles Mini-Stativ', price: 24 }, { title: 'Objektiv-Tasse', price: 14 },
    { title: 'Fotokurs für Einsteiger', price: 79 }, { title: 'Sofortbildkamera', price: 69 },
    { title: 'Lightbox für Produktfotos', price: 35 }, { title: 'Kamerarucksack', price: 65 },
    { title: 'Galerie-Set aus Bilderrahmen', price: 28 }, { title: 'ND-Filter-Set', price: 42 },
  ],
  Backen: [
    { title: 'Springform-Set', price: 29 }, { title: 'Teigschaber-Set, Profi', price: 15 },
    { title: 'Backbuch: Brot backen', price: 24 }, { title: 'Ausstechformen-Sammlung', price: 18 },
    { title: 'Digitale Küchenwaage', price: 22 }, { title: 'Macarons-Backkurs', price: 69 },
    { title: 'Gärkörbchen für Brot', price: 19 }, { title: 'Silikon-Backmatte', price: 13 },
    { title: 'Tortenheber personalisiert', price: 21 }, { title: 'Echte Bourbon-Vanille', price: 16 },
    { title: 'Verstellbarer Backrahmen', price: 15, q: 'Backrahmen verstellbar' },
  ],
  Kaffee: [
    { title: 'French Press aus Glas', price: 32 }, { title: 'Handmühle mit Keramikmahlwerk', price: 45 },
    { title: 'Espressotassen-Set', price: 26 }, { title: 'Latte-Art-Kännchen', price: 19 },
    { title: 'Kaffee-Probierset aus Röstereien', price: 24 }, { title: 'Cold-Brew-Karaffe', price: 29 },
    { title: 'Hochwertiger Thermobecher', price: 27 }, { title: 'Kaffee-Weltkarte als Poster', price: 18 },
    { title: 'Mokkakanne für den Herd', price: 25 }, { title: 'Barista-Milchkännchen & Thermometer', price: 22 },
  ],
  Grillen: [
    { title: 'Digitales Grillthermometer', price: 25 }, { title: 'Grillhandschuhe aus Leder', price: 29 },
    { title: 'Burgerpresse aus Gusseisen', price: 19 }, { title: 'Räucherchips-Set', price: 16 },
    { title: 'Grillzange mit Gravur', price: 24 }, { title: 'Pizzastein für den Grill', price: 32 },
    { title: 'BBQ-Saucen-Weltreise', price: 27 }, { title: 'Grillschürze mit Spruch', price: 22 },
    { title: 'Grillkorb für Gemüse', price: 21 }, { title: 'Anzündkamin, robust', price: 24 },
  ],
  Wein: [
    { title: 'Weinausgießer & Verschluss-Set', price: 19 }, { title: 'Mundgeblasener Dekanter', price: 39 },
    { title: 'Weinprobe für zwei', price: 59 }, { title: 'Sommelier-Messer', price: 24 },
    { title: 'Wein-Probierpaket', price: 49 }, { title: 'Weinkühler aus Edelstahl', price: 29 },
    { title: 'Weinregal für 12 Flaschen', price: 45 }, { title: 'Weintagebuch für Verkostungen', price: 15 },
    { title: 'Wein-Aromabar zum Üben', price: 65 },
  ],
  'Bier & Craft Beer': [
    { title: 'Craft-Beer-Probierbox', price: 29 }, { title: 'Bierbraukurs', price: 89 },
    { title: 'Biergläser-Set für Kenner', price: 34 }, { title: 'Biere der Welt im Probierpaket', price: 45 },
    { title: 'Brauset für zuhause', price: 49 }, { title: 'Bier-Tasting für zwei', price: 39 },
    { title: 'Flaschenöffner für die Wand', price: 15 }, { title: 'Buch: Bierstile der Welt', price: 24 },
  ],
  Cocktails: [
    { title: 'Cocktail-Shaker-Set', price: 39 }, { title: 'Cocktailkurs', price: 69 },
    { title: 'Eiswürfelform für XXL-Kugeln', price: 12 }, { title: 'Bar-Buch: 100 Klassiker', price: 25 },
    { title: 'Sirup-Set für Mocktails', price: 22 }, { title: 'Bar-Matte & Jigger-Set', price: 18 },
    { title: 'Coupe-Gläser, 4er-Set', price: 29 }, { title: 'Getrocknete Cocktail-Garnituren', price: 18 },
  ],
  'Whisky & Gin': [
    { title: 'Whisky-Tasting-Set', price: 45 }, { title: 'Gin-Botanicals zum Selbstansetzen', price: 29 },
    { title: 'Whiskysteine aus Granit', price: 19 }, { title: 'Nosing-Gläser, 2er-Set', price: 26 },
    { title: 'Destillerie-Führung', price: 55 }, { title: 'Gin-Probierbox mit 10 Sorten', price: 49 },
    { title: 'Buch: Whisky-Wissen', price: 24 }, { title: 'Whisky-Karaffe mit Gravur', price: 49 },
  ],
  Tee: [
    { title: 'Tee-Probierset aus aller Welt', price: 24 }, { title: 'Gusseiserne Teekanne', price: 39 },
    { title: 'Matcha-Starterset', price: 32 }, { title: 'Bio-Tee-Geschenkset', price: 39 },
    { title: 'Glaskanne mit Teesieb', price: 26 }, { title: 'Tee-Zeremonie-Workshop', price: 49 },
    { title: 'Kandiszucker & Zubehör', price: 13 }, { title: 'Doppelwandige Teegläser', price: 22 },
  ],
  Wandern: [
    { title: 'Wanderkarte der Heimatregion', price: 12 }, { title: 'Trekkingstöcke', price: 45 },
    { title: 'Merino-Wandersocken', price: 18 }, { title: 'Thermosflasche fürs Gipfelpicknick', price: 25 },
    { title: 'Persönliches Gipfelbuch', price: 16 }, { title: 'Wanderrucksack 30 l', price: 69 },
    { title: 'Stirnlampe', price: 27 }, { title: 'Notfall-Biwaksack', price: 19 },
    { title: 'Hüttenschlafsack', price: 29 }, { title: 'Sitzkissen für die Brotzeit', price: 14 },
  ],
  Laufen: [
    { title: 'Laufweste mit Licht', price: 29 }, { title: 'Sport-Sonnenbrille', price: 45 },
    { title: 'Blasenpflaster & Fußpflege-Set', price: 12 }, { title: 'Startplatz für einen Volkslauf', price: 30 },
    { title: 'Laufgürtel für Handy & Schlüssel', price: 17 }, { title: 'Kompressionssocken', price: 21 },
    { title: 'Laufbuch: Trainingspläne', price: 20 }, { title: 'Waden-Massageroller', price: 16 },
  ],
  Fitness: [
    { title: 'Verstellbare Kurzhantel', price: 89 }, { title: 'Trainingshandschuhe', price: 19 },
    { title: 'Shaker mit Pulverfach', price: 14 }, { title: 'Personal-Training-Stunde', price: 60 },
    { title: 'Türreck ohne Bohren', price: 29 }, { title: 'Extradicke Gymnastikmatte', price: 32 },
    { title: 'Springseil mit Zähler', price: 18 }, { title: 'Gym-Bag mit Schuhfach', price: 32 },
  ],
  Yoga: [
    { title: 'Yogamatte aus Kork', price: 49 }, { title: 'Yoga-Block-Set', price: 19 },
    { title: 'Meditationskissen', price: 35 }, { title: 'Yoga-Retreat-Tag', price: 89 },
    { title: 'Yogatasche', price: 24 }, { title: 'Yoga-Kartenset mit Übungen', price: 17 },
    { title: 'Yoga-Rad', price: 32 }, { title: 'Augenkissen für Savasana', price: 15 },
  ],
  Radfahren: [
    { title: 'Multitool fürs Rad', price: 25 }, { title: 'GPS-Radcomputer', price: 79 },
    { title: 'Lenkertasche', price: 29 }, { title: 'Radtrikot', price: 45 },
    { title: 'Handyhalterung fürs Rad', price: 19 }, { title: 'Rennrad-Wandhalterung', price: 35 },
    { title: 'Fahrradpflege-Set', price: 24 }, { title: 'Bikepacking-Tasche', price: 42 },
    { title: 'Radtour mit Picknick (Gutschein)', price: 20 },
  ],
  Klettern: [
    { title: 'Chalkbag im Design', price: 22 }, { title: 'Kletterkurs für Einsteiger', price: 69 },
    { title: 'Boulderhallen-Gutschein', price: 30 }, { title: 'Trainingsboard für zuhause', price: 55 },
    { title: 'Fingertrainer', price: 14 }, { title: 'Kletterführer der Region', price: 26 },
    { title: 'Boulder-Bürste', price: 9 }, { title: 'Crashpad-Sitzkissen', price: 35 },
  ],
  Fußball: [
    { title: 'Stadion-Tour', price: 25 }, { title: 'Heimtrikot des Lieblingsvereins', price: 90 },
    { title: 'Fußball-Quiz', price: 18 }, { title: 'Tickets fürs Heimspiel', price: 65 },
    { title: 'Fan-Schal', price: 20 }, { title: 'Torwand für den Garten', price: 49 },
    { title: 'Buch: Legenden des Fußballs', price: 24 }, { title: 'Fußball-Magazin „11 Freunde“', price: 39 },
  ],
  Golf: [
    { title: 'Personalisierte Golfbälle', price: 29 }, { title: 'Premium-Golfhandschuh', price: 22 },
    { title: 'Laser-Entfernungsmesser', price: 149, q: 'Golf Laser Entfernungsmesser' }, { title: 'Putting-Matte fürs Büro', price: 39 },
    { title: 'Schlägerhauben-Set', price: 25 }, { title: 'Greenfee-Gutschein', price: 55 },
    { title: 'Golf-Regenschirm XXL', price: 32 }, { title: 'Bambus-Tees im Set', price: 12 },
  ],
  Wintersport: [
    { title: 'Merino-Skisocken', price: 22 }, { title: 'Helmtasche', price: 19 },
    { title: 'Wiederverwendbare Taschenwärmer', price: 12 }, { title: 'Skibrille', price: 69 },
    { title: 'Tageskarte fürs Skigebiet', price: 55 }, { title: 'Lawinenkunde-Basiskurs', price: 89 },
    { title: 'Ski-Wachs-Set', price: 26 }, { title: 'Beheizbare Einlegesohlen', price: 79 },
  ],
  Wassersport: [
    { title: 'Wasserdichter Packsack', price: 22 }, { title: 'SUP-Tageskurs', price: 59 },
    { title: 'Neopren-Handschuhe', price: 25 }, { title: 'Wasserdichte Handyhülle', price: 15 },
    { title: 'Schnorchel-Set', price: 35 }, { title: 'Mikrofaser-Handtuch XL', price: 19 },
    { title: 'Segeltörn-Schnuppertag', price: 95 }, { title: 'Wasserdichte Action-Cam', price: 79, q: 'Action Cam wasserdicht' },
  ],
  Angeln: [
    { title: 'Angel-Multitool', price: 22 }, { title: 'Sortierte Köderbox', price: 29 },
    { title: 'Thermo-Sitzkissen', price: 18 }, { title: 'Rollen-Pflegeset', price: 19 },
    { title: 'Wathose', price: 59 }, { title: 'Kompakter Räucherofen', price: 69 },
    { title: 'Fangbuch fürs Angeljahr', price: 14 }, { title: 'Polarisationsbrille', price: 35 },
  ],
  Reiten: [
    { title: 'Leckerli-Backset für Pferde', price: 15 }, { title: 'Gefüllte Putzbox', price: 39 },
    { title: 'Reithandschuhe', price: 25 }, { title: 'Abschwitzdecke', price: 45 },
    { title: 'Boxenschild personalisiert', price: 19 }, { title: 'Fotoshooting mit Pferd', price: 89 },
    { title: 'Reitsocken im Set', price: 16 }, { title: 'Mähnenpflege-Set', price: 21 },
  ],
  Tanzen: [
    { title: 'Tanzkurs für zwei', price: 79 }, { title: 'Workshop Salsa oder Bachata', price: 45 },
    { title: 'Professionelle Tanzschuhe', price: 69 }, { title: 'Tanz-Fotoshooting', price: 85 },
    { title: 'Tanzball-Abend (Karten)', price: 39 }, { title: 'Knieschoner fürs Training', price: 17 },
    { title: 'Turnbeutel im Retro-Look', price: 15 }, { title: 'Tanzfilm-Klassiker-Sammlung', price: 22 },
  ],
  Camping: [
    { title: 'Campingkocher', price: 39 }, { title: 'Titan-Besteck-Set', price: 24 },
    { title: 'Ultraleichte Isomatte', price: 65 }, { title: 'Solar-Campinglampe', price: 22 },
    { title: 'Hängematte mit Moskitonetz', price: 39 }, { title: 'Emaille-Tassen-Set', price: 18 },
    { title: 'Outdoor-Kaffeepresse', price: 29 }, { title: 'Feuerstahl-Set', price: 13 },
    { title: 'Packliste-Organizer & Trockensäcke', price: 21 },
  ],
  'DIY & Handwerk': [
    { title: 'Kompakter Akkuschrauber', price: 59 }, { title: 'Werkzeug-Set, 48-teilig', price: 38 },
    { title: 'Heißklebepistole', price: 19 }, { title: 'Personalisierter Zollstock', price: 14 },
    { title: 'Kreuzlinienlaser', price: 45, q: 'Kreuzlinienlaser' }, { title: 'Workshop: Möbel selber bauen', price: 95 },
    { title: 'Multitool fürs Werkeln', price: 35 }, { title: 'Magnetarmband für Schrauben', price: 12 },
    { title: 'Lötkolben-Set', price: 29 },
  ],
  'Nähen & Stricken': [
    { title: 'Buntes Stoffpaket Baumwolle', price: 25 }, { title: 'Merinowolle im Set', price: 32 },
    { title: 'Strickmuster-Buch', price: 21 }, { title: 'Nähkurs für Fortgeschrittene', price: 69 },
    { title: 'Profi-Stoffschere', price: 29 }, { title: 'Projekttasche fürs Strickzeug', price: 19 },
    { title: 'Vintage-Knopfsammlung', price: 14 }, { title: 'Nadelset mit Etui, hochwertig', price: 24 },
  ],
  'Malen & Zeichnen': [
    { title: 'Aquarellfarben-Kasten', price: 34 }, { title: 'Hochwertiges Skizzenbuch A5', price: 16 },
    { title: 'Fineliner-Set', price: 19 }, { title: 'Acryl-Malkurs', price: 59 },
    { title: 'Tisch-Staffelei', price: 28 }, { title: 'Pastellkreiden-Set', price: 22 },
    { title: 'Urban-Sketching-Buch', price: 24 }, { title: 'Leinwand-Set mit Keilrahmen', price: 26 },
  ],
  Töpfern: [
    { title: 'Töpferkurs für Einsteiger', price: 79 }, { title: 'Ton & Werkzeug Starterset', price: 35 },
    { title: 'Keramik-Glasuren-Set', price: 28 }, { title: 'Töpferschürze aus Leinen', price: 24 },
    { title: 'Buch: Keramik von Hand', price: 26 }, { title: 'Brennservice-Gutschein', price: 20 },
    { title: 'Modellierhölzer-Set', price: 15 }, { title: 'Drehscheiben-Workshop', price: 95 },
  ],
  Zimmerpflanzen: [
    { title: 'Seltene Monstera-Jungpflanze', price: 24 }, { title: 'Selbstbewässernde Übertöpfe', price: 29 },
    { title: 'Pflanzenlampe', price: 35 }, { title: 'Makramee-Blumenampel', price: 19 },
    { title: 'Anzucht-Set für Kräuter', price: 16 }, { title: 'Pflanzen-Überraschungsbox', price: 39 },
    { title: 'Messing-Gießkanne für die Fensterbank', price: 27 }, { title: 'Buch: Urban Jungle', price: 22 },
  ],
  Brettspiele: [
    { title: 'Strategiespiel-Neuheit', price: 45 }, { title: 'Escape-Room-Gutschein', price: 32 },
    { title: 'Würfelset in Metallbox', price: 19 }, { title: 'Organizer-Einsatz für die Spielebox', price: 25, q: 'Brettspiel Insert Organizer' },
    { title: 'Kartenspiel-Sammlung', price: 15 }, { title: 'Spiel des Jahres', price: 30, q: 'Spiel des Jahres' },
    { title: 'Spielmatte für Kartenspiele', price: 28 }, { title: 'Brettspiel-Klassiker in Holz-Edition', price: 39 },
  ],
  'Lego & Modellbau': [
    { title: 'Technik-Bausatz', price: 89 }, { title: 'Beleuchtungsset für Klemmbausteine', price: 29 },
    { title: 'Sortierbox mit Fächern', price: 22 }, { title: 'Architektur-Skyline-Bausatz', price: 49 },
    { title: 'Modellbau-Werkzeugset', price: 26 }, { title: 'Staubdichte Vitrine', price: 35 },
    { title: 'Rahmen für Minifiguren', price: 24 }, { title: '3D-Metallbausatz', price: 19 },
  ],
  'Filme & Serien': [
    { title: 'Kino-Gutschein für zwei', price: 26 }, { title: 'Gerahmtes Filmposter', price: 29 },
    { title: 'Popcornmaschine', price: 39 }, { title: 'Netflix-Geschenkkarte', price: 45 },
    { title: 'Filmklappe personalisiert', price: 24 }, { title: 'Heimkino-Ambilight', price: 55 },
    { title: 'Filmquiz-Spiel', price: 20 }, { title: 'Kuscheldecke fürs Sofakino', price: 32 },
  ],
  'Anime & Manga': [
    { title: 'Manga-Starterbox', price: 28 }, { title: 'Anime-Figur', price: 39 },
    { title: 'Anime-Staffel auf Blu-ray', price: 42 }, { title: 'Poster-Set japanische Kunst', price: 18 },
    { title: 'Bento-Box', price: 24 }, { title: 'Japanische Snackbox', price: 29 },
    { title: 'Zeichenkurs: Manga', price: 55 }, { title: 'Ramen-Kochset mit Schalen', price: 36 },
  ],
  Haustiere: [
    { title: 'Personalisiertes Halsband', price: 19 }, { title: 'Futterautomat mit Kamera', price: 89 },
    { title: 'Pfotenabdruck-Set', price: 15 }, { title: 'Orthopädisches Hundebett', price: 49 },
    { title: 'Katzen-Kletterwand-Element', price: 35 }, { title: 'Tierportrait vom Foto', price: 45 },
    { title: 'Intelligenzspielzeug', price: 22 }, { title: 'GPS-Tracker fürs Halsband', price: 39 },
  ],
  'Autos & Motorrad': [
    { title: 'Fahrsicherheitstraining', price: 99 }, { title: 'Detailing-Pflegeset', price: 35 },
    { title: 'Modellauto des Traumwagens', price: 29 }, { title: 'Schlüsselanhänger aus Leder, graviert', price: 19 },
    { title: 'Dashcam', price: 69 }, { title: 'Motorrad-Tourenkarte', price: 16 },
    { title: 'Kofferraum-Organizer', price: 24 }, { title: 'Oldtimer-Tagesmiete', price: 149 },
  ],
  Astronomie: [
    { title: 'Einsteiger-Teleskop', price: 119 }, { title: 'Drehbare Sternkarte', price: 15 },
    { title: 'Mond-Lampe', price: 29 }, { title: 'Astrofotografie-Kurs', price: 65 },
    { title: 'Sternenhimmel-Projektor', price: 39 }, { title: 'Buch: Der Nachthimmel', price: 26 },
    { title: 'Fernglas 10x50', price: 79 }, { title: 'Sternpatenschaft', price: 35 },
  ],
  'Theater & Kultur': [
    { title: 'Theatergutschein für zwei', price: 59 }, { title: 'Opernglas', price: 35 },
    { title: 'Bildband: Die großen Bühnen der Welt', price: 35, q: 'Theater Bildband' }, { title: 'Improtheater-Workshop', price: 49 },
    { title: 'Karten für ein Klassik-Konzert', price: 65 }, { title: 'Buch: Theatergeschichte', price: 28 },
    { title: 'Museumsnacht-Tickets', price: 24 }, { title: 'Poetry-Slam-Abend', price: 19 },
  ],
  'Beauty & Kosmetik': [
    { title: 'Jade-Roller & Gua-Sha-Set', price: 19 }, { title: 'Naturkosmetik-Box', price: 39 },
    { title: 'Make-up-Organizer', price: 25 }, { title: 'Kosmetikspiegel mit Licht', price: 32 },
    { title: 'Handcreme-Set', price: 16 }, { title: 'Friseur- & Spa-Gutschein', price: 60 },
    { title: 'Kissenbezug aus Seide', price: 29 }, { title: 'Hochwertiges Nagelpflege-Set', price: 22 },
  ],
  'Meditation & Achtsamkeit': [
    { title: 'Meditationsbuch mit Audio-CD', price: 60 }, { title: 'Klangschale', price: 39 },
    { title: 'Achtsamkeits-Kartenset', price: 16 }, { title: 'Meditationsbank aus Holz', price: 45 },
    { title: 'Dankbarkeits-Journal', price: 18 }, { title: 'Augenkissen mit Leinsamen', price: 15 },
    { title: 'Retreat-Wochenende', price: 149 }, { title: 'Akupressurmatte', price: 35 },
  ],
  'Sprachen lernen': [
    { title: 'Intensiv-Sprachkurs mit Audio', price: 69 }, { title: 'Smarte Vokabelbox', price: 24 },
    { title: 'Kurzgeschichten in einfacher Sprache', price: 15 }, { title: 'Tandem-Sprachcafé-Abend', price: 12 },
    { title: 'Illustriertes Reise-Wörterbuch', price: 18 }, { title: 'Sprachreise-Wochenende', price: 129 },
    { title: 'Grammatik als Comic', price: 19 }, { title: 'Kartenspiel zum Sprachenlernen', price: 35 },
  ],
  Geschichte: [
    { title: 'Bildband: Weltgeschichte', price: 45 }, { title: 'Historische Stadtführung', price: 19 },
    { title: 'Faksimile alter Landkarten', price: 29 }, { title: 'Museumsbesuch mit Führung', price: 24 },
    { title: 'Historischer Roman-Bestseller', price: 22 }, { title: 'Münz-Replik-Set', price: 26 },
    { title: 'Terra-X-Doku auf Blu-ray', price: 39 }, { title: 'Escape-Spiel: Historisches Rätsel', price: 21 },
  ],
  Schreiben: [
    { title: 'Klassischer Füllfederhalter', price: 45 }, { title: 'Notizbuch aus Leder', price: 29 },
    { title: 'Workshop: Kreatives Schreiben', price: 79 }, { title: 'Tinte in besonderen Farben', price: 16 },
    { title: 'Tastatur im Schreibmaschinen-Look', price: 89 }, { title: 'Buch: Das Handwerk des Schreibens', price: 24 },
    { title: 'Edles Briefpapier-Set', price: 18 }, { title: 'Schreib-Retreat-Tag', price: 69 },
  ],
  Programmieren: [
    { title: 'Mechanische Tastatur', price: 89 }, { title: 'Debugging-Ente fürs Homeoffice', price: 9 },
    { title: 'Fachbuch Programmieren', price: 45 }, { title: 'Raspberry-Pi-Starterset', price: 69 },
    { title: 'Coding-Klassiker als Fachbuch', price: 32 }, { title: 'Laptop-Sticker-Set', price: 12 },
    { title: 'Ergonomische Maus', price: 55 }, { title: 'Tasse „It works on my machine“', price: 15 },
  ],
  Kunst: [
    { title: 'Museums-Jahreskarte', price: 49 }, { title: 'Kunstdruck vom Lieblingskünstler', price: 35 },
    { title: 'Bildband moderner Kunst', price: 39 }, { title: 'Atelier-Besuch mit Workshop', price: 75 },
    { title: 'Kunstmagazin „art“', price: 42 }, { title: 'Galerie-Führung für zwei', price: 25 },
    { title: 'Künstler-Wandkalender', price: 20 }, { title: 'Skulptur-Workshop', price: 85 },
  ],
};

/* ===================== Schlagwort-Verknüpfungen =====================
   Werden gegen Ideen-Titel, Notizen und den Suchhinweis geprüft. */
const ASSOCIATIONS = [
  { category: 'Kochen', keys: ['grill'], ideas: [
    { title: 'Grillkurs am Wochenende', price: 79 }, { title: 'Buch: Perfekt Grillen', price: 24 },
    { title: 'Marinaden- & Gewürz-Set', price: 18 },
  ] },
  { category: 'Kochen', keys: ['kaffee'], ideas: [
    { title: 'Kaffeemaschine mit Mahlwerk', price: 189 }, { title: 'Barista-Kurs für Einsteiger', price: 89 },
    { title: 'Kaffee-Geschenkset von 9 Röstereien', price: 45 },
  ] },
  { category: 'Kochen', keys: ['pizza', 'pasta', 'italienisch'], ideas: [
    { title: 'Pizzastein & Schieber-Set', price: 45 }, { title: 'Pasta-Trockengestell', price: 19 },
    { title: 'Italienischer Kochabend (Kurs)', price: 69 },
  ] },
  { category: 'Kochen', keys: ['sushi', 'asiatisch', 'ramen', 'wok'], ideas: [
    { title: 'Sushi-Kochkurs', price: 79 }, { title: 'Wok aus Carbonstahl', price: 49 },
    { title: 'Asia-Vorratsbox mit Rezepten', price: 34 },
  ] },
  { category: 'Backen', keys: ['backen', 'kuchen', 'torte', 'brot', 'sauerteig'], ideas: [
    { title: 'Tortendekorations-Kurs', price: 59 }, { title: 'Sauerteig-Starterset', price: 22 },
  ] },
  { category: 'Reisen', keys: ['lissabon', 'portugal'], ideas: [
    { title: 'Reiseführer Lissabon', price: 17 }, { title: 'Portugiesisch-Sprachkurs mit Audio', price: 40 },
    { title: 'Pastéis-de-Nata-Backform', price: 22 },
  ] },
  { category: 'Reisen', keys: ['japan', 'tokio'], ideas: [
    { title: 'Reiseführer Japan', price: 19 }, { title: 'Japanisches Izakaya-Kochbuch', price: 28 },
    { title: 'Origami-Set', price: 15 },
  ] },
  { category: 'Reisen', keys: ['italien', 'rom', 'toskana'], ideas: [
    { title: 'Reiseführer Italien', price: 18 }, { title: 'Toskana-Bildband', price: 32 },
  ] },
  { category: 'Reisen', keys: ['paris', 'frankreich'], ideas: [
    { title: 'Reiseführer Paris', price: 17 }, { title: 'Crêpes-Set mit Rezepten', price: 29 },
  ] },
  { category: 'Wellness', keys: ['massage', 'spa'], ideas: [
    { title: 'Spa-Tag für zwei', price: 110 }, { title: 'Aroma-Massageöl-Set', price: 26 },
  ] },
  { category: 'Wellness', keys: ['sauna', 'therme'], ideas: [
    { title: 'Flauschiges Saunatuch-Set', price: 29 }, { title: 'Private-Spa-Stunde', price: 79 },
  ] },
  { category: 'Gaming', keys: ['controller', 'konsole'], ideas: [
    { title: 'Premium-Controller, personalisiert', price: 75 }, { title: 'Headset-Ständer mit Beleuchtung', price: 29 },
  ] },
  { category: 'Gaming', keys: ['zocken', 'steam', 'playstation', 'nintendo', 'xbox'], ideas: [
    { title: 'Arcade-Bar-Abend', price: 35 }, { title: 'Gaming-Handauflage, ergonomisch', price: 22 },
  ] },
  { category: 'Lesen', keys: ['krimi', 'roman', 'buch'], ideas: [
    { title: 'Signierte Erstausgabe ihres Lieblingsautors', price: 55 }, { title: 'Lesekreis-Mitgliedschaft', price: 35 },
  ] },
  { category: 'Lesen', keys: ['lesung', 'autor'], ideas: [
    { title: 'Tickets für eine Lesung', price: 22 }, { title: 'Abend in der Lieblingsbuchhandlung', price: 30 },
  ] },
  { category: 'Tee', keys: ['tee', 'matcha'], ideas: [
    { title: 'Matcha-Besen & Schale', price: 26 }, { title: 'Tee-Adventskalender', price: 25 },
  ] },
  { category: 'Wein', keys: ['wein', 'winzer'], ideas: [
    { title: 'Besuch beim Winzer mit Verkostung', price: 49 }, { title: 'Weinglas mit Gravur', price: 22 },
  ] },
  { category: 'Bier & Craft Beer', keys: ['bier', 'brauerei'], ideas: [
    { title: 'Brauereiführung mit Verkostung', price: 35 }, { title: 'Personalisiertes Bierglas', price: 19 },
  ] },
  { category: 'Whisky & Gin', keys: ['gin', 'whisky', 'destill'], ideas: [
    { title: 'Gin-Tasting-Abend', price: 49 }, { title: 'Mini-Whisky aus dem Fass', price: 29 },
  ] },
  { category: 'Cocktails', keys: ['cocktail', 'mixen', 'bartender'], ideas: [
    { title: 'Mobiler Barkeeper-Kurs', price: 89 }, { title: 'Bitters-Set für Klassiker', price: 24 },
  ] },
  { category: 'Lego & Modellbau', keys: ['lego', 'klemmbaustein', 'modellbau'], ideas: [
    { title: 'Großes Technik-Flaggschiff-Set', price: 119 }, { title: 'Botanik-Set aus Klemmbausteinen', price: 45 },
  ] },
  { category: 'Anime & Manga', keys: ['anime', 'manga', 'cosplay'], ideas: [
    { title: 'Manga-Komplettbox einer Serie', price: 89 }, { title: 'Japan-Snack-Adventskalender', price: 39 },
  ] },
  { category: 'Haustiere', keys: ['hund', 'welpe'], ideas: [
    { title: 'Hundeschule-Schnupperkurs', price: 45 }, { title: 'Personalisierte Hundemarke', price: 15 },
    { title: 'Schleppleine & Dummy-Set', price: 26 },
  ] },
  { category: 'Haustiere', keys: ['katze', 'kater'], ideas: [
    { title: 'Leiser Katzenbrunnen', price: 35 }, { title: 'Kompakter Premium-Kratzbaum', price: 59 },
    { title: 'Clicker-Training für Katzen (Buch)', price: 16 },
  ] },
  { category: 'Zimmerpflanzen', keys: ['pflanze', 'monstera', 'urban jungle'], ideas: [
    { title: 'Umtopf-Set mit Erde & Werkzeug', price: 24 }, { title: 'Hängeampel-Trio', price: 27 },
  ] },
  { category: 'Laufen', keys: ['marathon', 'laufen', 'halbmarathon', 'joggen'], ideas: [
    { title: 'Halter für Finisher-Medaillen', price: 25 }, { title: 'Laufanalyse im Fachgeschäft', price: 49 },
  ] },
  { category: 'Radfahren', keys: ['fahrrad', 'rennrad', 'gravel', 'radtour', 'e-bike'], ideas: [
    { title: 'Navigationshalter fürs Rad', price: 25 }, { title: 'Bike-Fitting-Termin', price: 79 },
  ] },
  { category: 'Wintersport', keys: ['ski', 'snowboard', 'piste'], ideas: [
    { title: 'Skiservice-Gutschein', price: 35 }, { title: 'Helmkamera-Halterung', price: 19 },
  ] },
  { category: 'Wassersport', keys: ['segeln', 'surfen', 'sup', 'tauchen', 'paddel'], ideas: [
    { title: 'Logbuch für Wassersportler', price: 18 }, { title: 'Action-Cam-Dome für Wasserfotos', price: 45 },
  ] },
  { category: 'Angeln', keys: ['angeln', 'fischen', 'angel'], ideas: [
    { title: 'Guiding-Tag mit Profi-Angler', price: 99 }, { title: 'Handgebundene Fliegen im Set', price: 29 },
  ] },
  { category: 'Reiten', keys: ['pferd', 'reiten', 'reitstunde', 'stall'], ideas: [
    { title: 'Reitstunden-Gutschein', price: 45 }, { title: 'Fotoshooting im Stall', price: 89 },
  ] },
  { category: 'Golf', keys: ['golf'], ideas: [
    { title: 'Platzreife-Kurs', price: 149 }, { title: 'Monogramm-Stempel für Golfbälle', price: 19 },
  ] },
  { category: 'Fußball', keys: ['fußball', 'stadion', 'bundesliga', 'verein'], ideas: [
    { title: 'Stadionführung mit Museum', price: 22 }, { title: 'Personalisierte Fan-Tasse', price: 15 },
  ] },
  { category: 'Klettern', keys: ['klettern', 'bouldern'], ideas: [
    { title: '10er-Karte für die Kletterhalle', price: 89 }, { title: 'Sicherungskurs', price: 49 },
  ] },
  { category: 'Astronomie', keys: ['stern', 'teleskop', 'astro', 'mond'], ideas: [
    { title: 'Planetariumsbesuch für zwei', price: 22 }, { title: 'Astrofotografie-Buch', price: 29 },
  ] },
  { category: 'Musik', keys: ['gitarre', 'klavier', 'piano', 'instrument'], ideas: [
    { title: 'Instrumentenständer aus Holz', price: 29 }, { title: 'Lernbuch fürs Instrument', price: 75 },
  ] },
  { category: 'Musik', keys: ['festival', 'konzert'], ideas: [
    { title: 'Festival-Überlebens-Kit', price: 29 }, { title: 'Bauchtasche fürs Festival', price: 18 },
  ] },
  { category: 'Fotografie', keys: ['kamera', 'foto', 'objektiv'], ideas: [
    { title: 'Fotospaziergang-Workshop', price: 55 }, { title: 'Sensorreinigungs-Set', price: 19 },
  ] },
  { category: 'Nähen & Stricken', keys: ['stricken', 'nähen', 'wolle', 'häkeln'], ideas: [
    { title: 'Handgefärbtes Wollpaket', price: 34 }, { title: 'Strick-Nachmittag mit Gleichgesinnten', price: 39 },
  ] },
  { category: 'Malen & Zeichnen', keys: ['malen', 'zeichnen', 'aquarell', 'skizze'], ideas: [
    { title: 'Aquarell-Workshop', price: 65 }, { title: 'Künstlerbedarf-Gutschein', price: 30 },
  ] },
  { category: 'Töpfern', keys: ['töpfer', 'keramik'], ideas: [
    { title: 'Töpferkurs für zwei', price: 119 }, { title: 'Keramik-Bemal-Studio-Besuch', price: 25 },
  ] },
  { category: 'Brettspiele', keys: ['escape', 'rätsel', 'puzzle', 'brettspiel', 'spieleabend'], ideas: [
    { title: 'Exit-Spiele-Trio', price: 36 }, { title: 'Personalisiertes Puzzle vom Foto', price: 29 },
  ] },
  { category: 'Technik', keys: ['drohne', 'gadget'], ideas: [
    { title: 'Mini-Drohne mit Kamera', price: 79 }, { title: 'Smartes Türschloss', price: 129 },
  ] },
  { category: 'Programmieren', keys: ['programmier', 'coding', 'python', 'arduino', 'entwickler'], ideas: [
    { title: 'Arduino-Projektset', price: 45 }, { title: 'Ticket für eine Entwickler-Konferenz', price: 89 },
  ] },
  { category: 'Meditation & Achtsamkeit', keys: ['meditation', 'achtsam'], ideas: [
    { title: 'Box mit geführten Meditationen', price: 25 }, { title: 'Klangreise-Abend', price: 29 },
  ] },
  { category: 'Sprachen lernen', keys: ['spanisch', 'französisch', 'italienisch lernen', 'englisch', 'sprachkurs'], ideas: [
    { title: 'Intensiv-Sprachkurs am Wochenende', price: 99 }, { title: 'Zweisprachige Lektüre-Box', price: 24 },
  ] },
  { category: 'Geschichte', keys: ['geschichte', 'mittelalter', 'antike', 'archäologie'], ideas: [
    { title: 'Tagesausflug zum Mittelalter-Markt', price: 25 }, { title: 'Archäologie-Mitmach-Tag', price: 45 },
  ] },
  { category: 'Schreiben', keys: ['schreib', 'tagebuch', 'journal'], ideas: [
    { title: 'Mitgliedschaft in einer Schreibgruppe', price: 30 }, { title: 'Story-Würfel-Set', price: 14 },
  ] },
  { category: 'Autos & Motorrad', keys: ['auto', 'motorrad', 'oldtimer'], ideas: [
    { title: 'Rennstrecken-Mitfahrt', price: 129 }, { title: 'Motorrad-Reiseatlas', price: 24 },
  ] },
  { category: 'Kunst', keys: ['museum', 'galerie', 'ausstellung'], ideas: [
    { title: 'Ausstellungskatalog', price: 32 }, { title: 'Kunstdruck-Set mit Klassikern', price: 45 },
  ] },
  { category: 'Theater & Kultur', keys: ['theater', 'oper', 'musical'], ideas: [
    { title: 'Musical-Tickets', price: 89 }, { title: 'Backstage-Führung', price: 29 },
  ] },
  { category: 'Wandern', keys: ['wandern', 'berge', 'alpen', 'hütte'], ideas: [
    { title: 'Hüttenübernachtung für zwei', price: 89 }, { title: 'Gerahmte Panorama-Wanderkarte', price: 29 },
  ] },
  { category: 'Camping', keys: ['camping', 'zelt', 'vanlife', 'wohnmobil'], ideas: [
    { title: 'Wochenende auf dem Campingplatz', price: 79 }, { title: 'Küchen-Organizer für den Van', price: 25 },
  ] },
  { category: 'Fitness', keys: ['gym', 'krafttraining', 'fitnessstudio'], ideas: [
    { title: 'Mobility-Kurs', price: 39 }, { title: 'Körperanalyse mit Beratung', price: 45 },
  ] },
  { category: 'Beauty & Kosmetik', keys: ['kosmetik', 'make-up', 'makeup', 'hautpflege'], ideas: [
    { title: 'Make-up-Workshop', price: 69 }, { title: 'Professionelle Hautanalyse', price: 45 },
  ] },
  { category: 'Grillen', keys: ['bbq', 'smoker'], ideas: [
    { title: 'Smoker-Kurs', price: 99 }, { title: 'BBQ-Rub-Baukasten', price: 22 },
  ] },
  { category: 'Tanzen', keys: ['tanz', 'salsa', 'ballett'], ideas: [
    { title: 'Tanzabend mit Live-Band', price: 45 }, { title: 'Ballett-Karten', price: 59 },
  ] },
  { category: 'Filme & Serien', keys: ['kino', 'film', 'serie'], ideas: [
    { title: 'Open-Air-Kino-Tickets', price: 24 }, { title: 'Klassiker-Sammlung des Lieblingsregisseurs', price: 39 },
  ] },
  { category: 'Yoga', keys: ['yoga', 'pilates'], ideas: [
    { title: 'Yoga-10er-Karte im Studio', price: 120 }, { title: 'Yoga-Gurt & Bolster-Set', price: 39 },
  ] },
];

/* Themen für die Hobby-Auswahl */
const INTEREST_CATS = {
  'Sport & Draußen': ['Sport', 'Fitness', 'Laufen', 'Yoga', 'Wandern', 'Radfahren', 'Klettern', 'Fußball', 'Golf', 'Wintersport', 'Wassersport', 'Angeln', 'Reiten', 'Tanzen', 'Camping', 'Garten'],
  'Genuss': ['Kochen', 'Backen', 'Kaffee', 'Tee', 'Grillen', 'Wein', 'Bier & Craft Beer', 'Cocktails', 'Whisky & Gin'],
  'Kreativ': ['Fotografie', 'DIY & Handwerk', 'Nähen & Stricken', 'Malen & Zeichnen', 'Töpfern', 'Schreiben', 'Kunst', 'Musik'],
  'Technik & Spiele': ['Technik', 'Smarthome', 'Gaming', 'Programmieren', 'Brettspiele', 'Lego & Modellbau', 'Autos & Motorrad', 'Astronomie'],
  'Zuhause & Wohlfühlen': ['Wellness', 'Beauty & Kosmetik', 'Mode', 'Zimmerpflanzen', 'Haustiere', 'Meditation & Achtsamkeit'],
  'Kultur & Lernen': ['Lesen', 'Reisen', 'Filme & Serien', 'Anime & Manga', 'Theater & Kultur', 'Geschichte', 'Sprachen lernen'],
};

/* Verwandte Begriffe je Hobby: die Suche findet so auch inhaltlich Passendes („Essen“ → Kochen, Cocktails …) */
const INTEREST_RELATED = {
  Kochen: 'essen genuss kueche food rezepte kulinarik', Backen: 'essen kuchen suess genuss kueche', Grillen: 'essen bbq fleisch draussen genuss sommer',
  Kaffee: 'genuss trinken getraenke barista', Tee: 'genuss trinken getraenke entspannung', Wein: 'genuss trinken alkohol getraenke essen',
  'Bier & Craft Beer': 'genuss trinken alkohol getraenke party', Cocktails: 'genuss trinken alkohol getraenke party bar essen', 'Whisky & Gin': 'genuss trinken alkohol getraenke',
  Sport: 'bewegung fit aktiv draussen', Fitness: 'sport bewegung gym training aktiv', Laufen: 'sport joggen bewegung draussen marathon', Yoga: 'sport entspannung wellness bewegung',
  Wandern: 'draussen natur berge outdoor bewegung reisen', Radfahren: 'sport draussen fahrrad outdoor bike', Klettern: 'sport bouldern draussen outdoor berge', 'Fußball': 'sport ball verein mannschaft',
  Golf: 'sport draussen', Wintersport: 'ski snowboard sport berge winter', Wassersport: 'surfen schwimmen segeln sport sommer meer', Angeln: 'draussen natur see fisch',
  Reiten: 'pferde tiere sport', Tanzen: 'musik bewegung party', Camping: 'draussen natur outdoor zelt reisen', Garten: 'pflanzen draussen natur blumen',
  Fotografie: 'kamera kreativ bilder reisen', 'DIY & Handwerk': 'werken basteln heimwerken kreativ werkzeug', 'Nähen & Stricken': 'handarbeit kreativ basteln mode', 'Malen & Zeichnen': 'kunst kreativ basteln',
  'Töpfern': 'keramik kreativ kunst handwerk', Schreiben: 'lesen buecher kreativ', Kunst: 'kreativ museum malen kultur', Musik: 'konzerte instrument singen hoeren party',
  Technik: 'gadgets elektronik computer smart', Smarthome: 'technik hausautomation smart home alexa licht gadgets zuhause wohnen elektronik', Gaming: 'spiele zocken konsole computer', Programmieren: 'technik computer coding', Brettspiele: 'spiele spieleabend freunde familie',
  'Lego & Modellbau': 'basteln bauen spiele', 'Autos & Motorrad': 'fahren technik motor', Astronomie: 'sterne weltall natur wissenschaft',
  Wellness: 'entspannung spa pflege beauty', 'Beauty & Kosmetik': 'pflege schminken wellness mode', Mode: 'kleidung style fashion shopping', Zimmerpflanzen: 'pflanzen garten wohnen deko',
  Haustiere: 'tiere hund katze', 'Meditation & Achtsamkeit': 'entspannung yoga ruhe wellness', Lesen: 'buecher romane schreiben', Reisen: 'urlaub unterwegs draussen kultur',
  'Filme & Serien': 'kino fernsehen netflix', 'Anime & Manga': 'japan comics filme', 'Theater & Kultur': 'kunst musik museum oper', Geschichte: 'kultur museum lernen buecher', 'Sprachen lernen': 'reisen lernen kultur',
};

/* Ideen, die in bestimmten Altersgruppen gut ankommen (werden ohne oder zusätzlich zu Hobbys eingestreut) */
const AGE_POOL = {
  kid: [
    { title: 'Klemmbaustein-Set', price: 30 }, { title: 'Experimentierkasten', price: 28 }, { title: 'Hörfigur für die Hörspielbox', price: 17 },
    { title: 'Bastelset zum Selbermachen', price: 18 }, { title: 'Kinder-Brettspiel des Jahres', price: 25 }, { title: 'Malset mit Staffelei', price: 24 },
    { title: 'Walkie-Talkies für Kinder', price: 29 }, { title: 'Kinderbuch-Bestseller', price: 14 }, { title: 'Kugelbahn zum Bauen', price: 45 },
    { title: 'Detektiv-Set', price: 20 }, { title: 'Stirnlampe für kleine Entdecker', price: 15 }, { title: 'Eintritt in den Kletterwald', price: 25, experience: true },
    { title: 'Kuscheltier', price: 20 }, { title: 'Roller mit Leuchtrollen', price: 59 }, { title: 'Zoo-Tageskarte', price: 20, experience: true },
    { title: 'Magnetische Bausteine', price: 35, q: 'Magnetbausteine Kinder' }, { title: 'Puzzle mit 200 Teilen', price: 12, q: 'Puzzle Kinder 200 Teile' },
    { title: 'Kinder-Kamera', price: 39 }, { title: 'Hörbuch für Kinder', price: 12, q: 'Hörbuch Kinder CD' }, { title: 'Knete-Set', price: 15, q: 'Knete Set Kinder' },
    { title: 'Sternenhimmel-Projektor', price: 25 }, { title: 'Freizeitpark-Gutschein', price: 45, q: 'freizeitpark', experience: true },
    { title: 'Kinder-Fahrradhelm mit Licht', price: 35 }, { title: 'Comic für Kinder', price: 10, q: 'Comic Kinder' }, { title: 'Spielzeug-Werkzeugkoffer', price: 30 },
  ],
  teen: [
    { title: 'Bluetooth-Kopfhörer', price: 45 }, { title: 'Guthabenkarte für den Lieblings-Store', price: 25 }, { title: 'LED-Lichtleiste fürs Zimmer', price: 20 },
    { title: 'Sofortbildkamera', price: 79 }, { title: 'Powerbank', price: 25 }, { title: 'Kinogutschein', price: 20, experience: true },
    { title: 'Trinkflasche zum Personalisieren', price: 22 }, { title: 'Ringlicht mit Stativ', price: 25 }, { title: 'Escape-Room-Gutschein', price: 30, experience: true },
    { title: 'Rucksack', price: 45 }, { title: 'Skizzenbuch mit Finelinern', price: 18 }, { title: 'Trampolinpark-Gutschein', price: 20, experience: true },
  ],
  old: [
    { title: 'Fotobuch mit Familienbildern', price: 35 }, { title: 'Digitaler Bilderrahmen', price: 89 }, { title: 'Kuscheldecke aus Wolle', price: 59 },
    { title: 'Konzert- oder Theaterkarten', price: 60, experience: true }, { title: 'Gemeinsamer Ausflug mit Essen', price: 80, experience: true },
    { title: 'Erinnerungsbuch zum Ausfüllen', price: 22 }, { title: 'Präsentkorb mit Feinkost', price: 45 }, { title: 'Vogelhaus mit Futterstation', price: 35 },
    { title: 'Puzzle mit 1000 Teilen', price: 18 }, { title: 'Leselampe mit Klemme', price: 25 },
  ],
};
/* Ideen nach Beziehung (Finder-Filter „Beziehung“) */
const REL_POOL = {
  partner: [
    { title: 'Sternenkarte vom Kennenlerntag', price: 35, q: 'Sternenkarte personalisiert' }, { title: 'Fotobuch eurer schönsten Momente', price: 30 },
    { title: 'Kette mit Gravur', price: 39 }, { title: 'Armband mit Koordinaten eures Ortes', price: 29, q: 'Armband Koordinaten Gravur' },
    { title: 'Song-Poster „Unser Lied“', price: 25, q: 'Song Poster personalisiert' }, { title: 'Fotokalender mit gemeinsamen Bildern', price: 25 },
    { title: 'Lichterkette mit Fotoklammern', price: 15 }, { title: 'Gutscheinheft „Zeit zu zweit“', price: 9, q: 'Gutscheinheft Paare' },
    { title: 'Brettspiel für zwei', price: 25 }, { title: 'Kuscheldecke für zwei', price: 29 }, { title: 'Pyjama aus Satin', price: 39 },
    { title: 'Geldbörse mit Gravur', price: 35 }, { title: 'Schmuckkästchen', price: 25 }, { title: '52 Dinge, die ich an dir liebe – Kartenset', price: 12, q: '52 Gründe warum ich dich liebe' },
    { title: 'Kinogutschein für zwei', price: 25, experience: true }, { title: 'Tanzkurs für zwei', price: 79, q: 'tanzkurs', experience: true },
    { title: 'Dinner in the Dark', price: 89, q: 'dinner in the dark', experience: true }, { title: 'Wellness-Tag für zwei', price: 99, q: 'wellness für zwei', experience: true },
  ],
  eltern: [
    { title: 'Erinnerungsbuch „Erzähl mal“', price: 18, q: 'Erzähl mal Buch Eltern' }, { title: 'Fotobuch mit Familienmomenten', price: 30 },
    { title: 'Familien-Fotokalender', price: 25 }, { title: 'Digitaler Bilderrahmen', price: 79 }, { title: 'Orchidee im Übertopf', price: 25 },
    { title: 'Kaschmir-Schal', price: 49 }, { title: 'Gravierter Flaschenöffner', price: 19 }, { title: 'Hochwertiges Taschenmesser', price: 45 },
    { title: 'Gemeinsamer Ausflug mit Essen', price: 80, experience: true }, { title: 'Kochkurs zu zweit', price: 79, q: 'kochkurs', experience: true },
    { title: 'Wellness-Tag für zwei', price: 99, q: 'wellness für zwei', experience: true },
  ],
  kollegen: [
    { title: 'Thermobecher für unterwegs', price: 18 }, { title: 'Hochwertiges Notizbuch', price: 14 }, { title: 'Schreibtischpflanze im Topf', price: 15, q: 'Büropflanze pflegeleicht' },
    { title: 'Kaffeebohnen aus kleiner Rösterei', price: 12 }, { title: 'Feine Schokoladen-Auswahl', price: 12 }, { title: 'Tee-Probierset', price: 16 },
    { title: 'Handy-Ständer für den Schreibtisch', price: 13 }, { title: 'Rätselbuch für die Mittagspause', price: 10, q: 'Rätselbuch Erwachsene' },
    { title: 'Bambus-Brotbox', price: 16 }, { title: 'Präsentkorb mit Feinkost', price: 45 }, { title: 'Digitaler Bilderrahmen', price: 79 },
    { title: 'Konzert- oder Theaterkarten', price: 60, experience: true }, { title: 'Wellness-Tag für zwei', price: 99, q: 'wellness für zwei', experience: true },
    { title: 'Kurzurlaub für zwei', price: 149, q: 'kurzurlaub für zwei', experience: true }, { title: 'Ballonfahrt', price: 199, q: 'ballonfahrt', experience: true },
  ],
  freunde: [
    { title: 'Partyspiel für Freunde', price: 15 }, { title: 'Freundschaftsbuch zum Ausfüllen', price: 14, q: 'Freundebuch Erwachsene' },
    { title: 'Fotobuch mit gemeinsamen Momenten', price: 30 }, { title: 'Lichterkette mit Fotoklammern', price: 15 }, { title: 'Popcorn-Kinoabend-Box', price: 19 },
    { title: 'Brettspiel für Spieleabende', price: 30, q: 'Brettspiel Erwachsene' }, { title: 'Cocktail-Set für zu Hause', price: 35 },
    { title: 'Escape-Room-Abenteuer', price: 79, q: 'escape room', experience: true }, { title: 'Kinogutschein für zwei', price: 25, experience: true },
    { title: 'Krimidinner', price: 69, q: 'krimidinner', experience: true },
  ],
  kind: [
    { title: 'Klemmbaustein-Set', price: 30 }, { title: 'Experimentierkasten', price: 28 }, { title: 'Kinder-Brettspiel des Jahres', price: 25 },
    { title: 'Hörfigur für die Hörspielbox', price: 17 }, { title: 'Bastelset zum Selbermachen', price: 18 }, { title: 'Kinderbuch-Bestseller', price: 14 },
    { title: 'Detektiv-Set', price: 20 }, { title: 'Zoo-Tageskarte', price: 20, experience: true }, { title: 'Freizeitpark-Gutschein', price: 45, q: 'freizeitpark', experience: true },
    { title: 'Kinder-Fahrradhelm mit Licht', price: 35 },
  ],
  grosseltern: [
    { title: 'Fotobuch mit den Enkeln', price: 35, q: 'Fotobuch' }, { title: 'Familien-Fotokalender', price: 25 }, { title: 'Digitaler Bilderrahmen', price: 79 },
    { title: 'Erinnerungsbuch „Oma, erzähl mal“', price: 18, q: 'Oma erzähl mal Buch' }, { title: 'Puzzle mit Familienfoto', price: 30, q: 'Fotopuzzle' },
    { title: 'Kuscheldecke aus Wolle', price: 59 }, { title: 'Vogelhaus mit Futterstation', price: 35 }, { title: 'Leselampe mit Klemme', price: 25 },
    { title: 'Gemeinsamer Ausflug mit Essen', price: 80, experience: true }, { title: 'Konzert- oder Theaterkarten', price: 60, experience: true },
  ],
};
/* Kinder bis 12 ohne eigene Hobby-Wahl: nur Kinder-Ideen und diese Allrounder */
const KID_UNIVERSAL_RE = 'kuschelsocken|partyspiel|kartenspiel|popcorn|fotobuch|kuscheldecke|schokolade|taschenlampe';
/* Was für Kinder und Jugendliche nicht passt */
const ADULT_CATS = ['Wein', 'Bier & Craft Beer', 'Cocktails', 'Whisky & Gin'];
const ADULT_RE = 'wein|whisk|\\bgin\\b|bier|cocktail|\\bsekt|likör|\\brum\\b|spirituos|tasting|aperitif|prosecco|champagner|rennwagen|zigarr|flachmann|bar-set|shaker|korkenzieher|dekanter';
const KID_NO_RE = 'massage|parfum|parfüm|rasier|messer|kaffee|espresso|krawatte|aktie|wellness-tag|sauna|fallschirm|bungee|büro|schreibtisch|kabel|webcam|mauspad|ergonomisch|handgelenk|boulder|kletterführer|greenfee|golf|handcreme|gourmet|tee-|thermobecher|notizbuch|zocken';

window.GIFTMIND_DB = {
  AGE_POOL, REL_POOL, ADULT_CATS, ADULT_RE, KID_NO_RE, KID_UNIVERSAL_RE,
  INTEREST_CATS, INTEREST_RELATED,
  INTEREST_OPTIONS, INTEREST_EXTRA, INTEREST_VERB, INTEREST_AFFINITY,
  NOGO_OPTIONS, NOGO_CONFLICT, NOGO_FILTERS,
  GIFT_POOL, ASSOCIATIONS,
};
})();
