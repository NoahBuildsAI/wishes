// Erzeugt die statischen Ratgeber-Seiten (geschenke/*.html) und die Rechtsseiten.
// Aufruf im Ordner app/:  node tools/build-pages.mjs
// Nach dem Eintragen der Partner-IDs in js/config.js erneut ausführen, damit die Links die IDs enthalten.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { SEO } from './ratgeber-texte.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {}, sessionStorage: { getItem: () => '' } };
vm.createContext(ctx);
for (const f of ['js/config.js', 'js/db.js', 'js/db-hobbys.js', 'js/engine.js', 'js/emoji.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const E = ctx.window.GiftEngine;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const X = (title, price, why, extra = {}) => ({ title, price, why, ...extra });
const EXP = { experience: true };

const HUBS = [
  {
    slug: 'wichtelgeschenke-unter-10-euro', finder: 'budget=10', title: 'Wichtelgeschenke unter 10 €: 12 Ideen, die wirklich ankommen',
    nav: 'Wichtelgeschenke unter 10 €',
    desc: '12 Wichtelgeschenke unter 10 Euro, die nicht im Schrank verstauben: praktisch, lustig oder lecker – mit Preis und Tipp.',
    intro: ['Zehn Euro sind beim Wichteln schnell ausgegeben – meist für etwas, das niemand braucht. Diese Ideen sind klein, aber nützlich oder machen Spaß. Alle Preise sind ungefähre Richtwerte.',
      'Kennst du die Person kaum? Dann wähle etwas Essbares oder einen Alltagshelfer. Kennst du sie gut, trifft ein kleines Teil zu ihrem Hobby fast immer.'],
    items: [
      X('Kartenspiel für unterwegs', 10, 'Klein, günstig und sorgt beim nächsten Spieleabend für Stimmung.', { q: 'Kartenspiel Skyjo' }),
      X('Lustige Socken', 8, 'Geht immer – und je verrückter das Muster, desto besser.'),
      X('Heiße Schokolade am Stiel', 6, 'Einfach in heiße Milch rühren. Perfekt für den Winter.'),
      X('Mini-Kaktus im Topf', 8, 'Pflegeleicht und hübsch auf dem Schreibtisch.'),
      X('Wiederverwendbare Handwärmer', 9, 'Knicken, warm halten, im Wasserbad wieder aufladen.'),
      X('Rätselbuch für Erwachsene', 7, 'Für Pendler und Kaffeepausen – hält wochenlang.'),
      X('Lippenbalsam-Set', 8, 'Klein, praktisch und im Winter ein echter Helfer.'),
      X('Badebombe-Set', 9, 'Ein bisschen Wellness für zu Hause.'),
      X('Glückskekse mit eigener Botschaft', 9, 'Persönlich und lecker – mit einem Spruch, der zur Runde passt.'),
      X('Gewürzmischung im Glas', 7, 'Für alle, die gerne kochen oder grillen.'),
      X('Schlüsselanhänger mit Taschenlampe', 8, 'Klein, nützlich, findet seinen Platz am Schlüsselbund.'),
      X('Notizblock mit witzigem Spruch', 7, 'Fürs Büro oder den Kühlschrank.'),
    ],
  },
  {
    slug: 'wichtelgeschenke-unter-20-euro', finder: 'budget=20', title: 'Wichtelgeschenke unter 20 €: 12 Ideen für Büro, Familie und Freunde',
    nav: 'Wichtelgeschenke unter 20 €',
    desc: 'Wichtelgeschenke bis 20 Euro: 12 Ideen, die nützlich sind oder Freude machen – für Kolleg:innen, Familie und Freunde.',
    intro: ['Mit 20 Euro geht beim Wichteln schon einiges: ein guter Alltagshelfer, ein Spiel für die nächste Runde oder etwas Feines zum Genießen.',
      'Unser Tipp: Frag nach dem Wunschzettel. Mit Wishes kann jede Person in eurer Runde ihre Wünsche als Link in die Gruppe schicken.'],
    items: [
      X('Thermobecher für unterwegs', 18, 'Hält Kaffee stundenlang warm – im Büro ein Dauerbrenner.'),
      X('Puzzle mit 1000 Teilen', 15, 'Für gemütliche Winterabende.'),
      X('Partyspiel für Erwachsene', 15, 'Bringt jede Runde zum Lachen.'),
      X('Kuschelsocken aus Wolle', 14, 'Warm, weich und immer willkommen.'),
      X('LED-Leselampe zum Klemmen', 13, 'Für alle, die abends im Bett lesen.'),
      X('Gourmet-Salz-Set', 15, 'Sieht edel aus und wird garantiert benutzt.'),
      X('Duftkerze im Glas', 17, 'Macht es sofort gemütlich.'),
      X('Bambus-Brotbox', 16, 'Nachhaltig und praktisch für die Mittagspause.'),
      X('Anzuchtset für Kräuter', 16, 'Basilikum und Co. selbst ziehen – auch auf der Fensterbank.'),
      X('Mini-Waffeleisen', 20, 'Für schnelle Waffeln am Sonntag.'),
      X('Popcorn-Kinoabend-Box', 19, 'Alles für einen Filmabend in einer Box.'),
      X('Handyhalterung fürs Auto', 15, 'Kleiner Helfer für alle, die viel fahren.'),
    ],
  },
  {
    slug: 'last-minute-geschenke', finder: 'erlebnis=1&budget=50', title: 'Last-Minute-Geschenke: 10 Ideen, die heute noch klappen',
    nav: 'Last-Minute-Geschenke',
    desc: 'Kein Geschenk und keine Zeit? 10 Last-Minute-Geschenke zum Ausdrucken oder Verschicken – ohne Lieferzeit.',
    intro: ['Morgen ist Bescherung und du hast noch nichts? Kein Problem. Erlebnis-Gutscheine kannst du sofort kaufen, ausdrucken und schön verpacken. Sie wirken persönlicher als ein Geldgeschenk und es gibt sie in jeder Preisklasse.',
      'Tipp: Leg dem Ausdruck eine Kleinigkeit bei, die zum Erlebnis passt – etwa eine Schürze zum Kochkurs.'],
    items: [
      X('Kochkurs', 79, 'Gemeinsam kochen lernen – auch schön für zwei.', { ...EXP, q: 'kochkurs' }),
      X('Wellness-Tag für zwei', 99, 'Eine Auszeit, die man zusammen genießt.', { ...EXP, q: 'wellness für zwei' }),
      X('Escape-Room-Abenteuer', 79, 'Rätseln im Team – für Freunde oder Familie.', { ...EXP, q: 'escape room' }),
      X('Massage-Gutschein', 59, 'Entspannung pur, die jede:r gebrauchen kann.', { ...EXP, q: 'massage' }),
      X('Kurzurlaub für zwei', 149, 'Ein Wochenende raus – das schönste Geschenk ist gemeinsame Zeit.', { ...EXP, q: 'kurzurlaub für zwei' }),
      X('Krimidinner', 69, 'Essen, rätseln, lachen – ein Abend voller Spannung.', { ...EXP, q: 'krimidinner' }),
      X('Cocktailkurs', 59, 'Für alle, die gerne Gäste haben.', { ...EXP, q: 'cocktailkurs' }),
      X('Fotokurs', 89, 'Für Hobby-Fotograf:innen, die mehr aus ihrer Kamera holen wollen.', { ...EXP, q: 'fotokurs' }),
      X('Barista-Kurs', 69, 'Für Kaffee-Fans: Latte Art und der perfekte Espresso.', { ...EXP, q: 'barista' }),
      X('Töpferkurs', 59, 'Kreativ werden und das eigene Stück mit nach Hause nehmen.', { ...EXP, q: 'töpferkurs' }),
    ],
  },
  {
    slug: 'erlebnisgeschenke', finder: 'erlebnis=1&budget=200', title: 'Erlebnisgeschenke: 10 Ideen für jedes Hobby',
    nav: 'Erlebnisgeschenke',
    desc: 'Erlebnisse statt Dinge: 10 Erlebnisgeschenke von Kochkurs bis Ballonfahrt – sortiert nach Hobby und Budget.',
    intro: ['Wer schon alles hat, freut sich über Zeit und Erinnerungen. Erlebnisgeschenke passen zu fast jedem Anlass und lassen sich als Gutschein sofort verschenken.',
      'Die Preise sind Richtwerte. Je nach Ort und Anbieter können sie abweichen.'],
    items: [
      X('Ballonfahrt', 199, 'Für Abenteurer:innen und alle, die gerne fotografieren.', { ...EXP, q: 'ballonfahrt' }),
      X('Rennwagen selbst fahren', 149, 'Für alle mit Benzin im Blut.', { ...EXP, q: 'rennwagen fahren' }),
      X('Fallschirm-Tandemsprung', 229, 'Das Geschenk mit dem größten Adrenalin-Faktor.', { ...EXP, q: 'fallschirmsprung' }),
      X('Weinprobe für zwei', 59, 'Für Genießer:innen – mit vielen Geschichten zu jedem Glas.', { ...EXP, q: 'weinprobe' }),
      X('Grillkurs', 89, 'Für Grillfans, die das perfekte Steak lernen wollen.', { ...EXP, q: 'grillkurs' }),
      X('Tanzkurs für zwei', 79, 'Für Paare, die gemeinsam etwas Neues lernen wollen.', { ...EXP, q: 'tanzkurs' }),
      X('Kletterkurs für Einsteiger', 69, 'Für Sportliche, die hoch hinaus wollen.', { ...EXP, q: 'kletterkurs' }),
      X('Flugsimulator erleben', 99, 'Einmal Pilot:in sein – ganz ohne Flugschein.', { ...EXP, q: 'flugsimulator' }),
      X('Bierbraukurs', 69, 'Das eigene Bier brauen und mit nach Hause nehmen.', { ...EXP, q: 'bier brauen' }),
      X('Stand-up-Paddling-Kurs', 49, 'Für Wasserratten – ideal als Geschenk fürs Frühjahr.', { ...EXP, q: 'stand up paddling' }),
    ],
  },
  {
    slug: 'geschenke-fuer-darts-fans', finder: 'hobby=Darts', title: 'Geschenke für Darts-Fans: 10 Ideen vom Einsteiger bis zum Profi',
    nav: 'Geschenke für Darts-Fans',
    desc: 'Geschenkideen für Darts-Spieler: Steeldarts, Dartscheibe, Beleuchtung, Surround und Tickets – mit Preisen und Tipps.',
    intro: ['Spätestens zur Darts-WM zwischen Weihnachten und Neujahr fiebern viele mit. Wer selbst wirft, freut sich über gutes Zubehör. Die Ideen reichen vom kleinen Mitbringsel bis zum Geschenk für die eigene Dartecke.',
      'Tipp: Frag vorher, ob Steel- oder Softdarts gespielt wird. Steeldarts gehören auf eine Sisal-Scheibe, Softdarts auf eine elektronische.'],
    items: [
      X('Steeldarts aus Tungsten', 45, 'Schlanker und schwerer als Messing-Darts – der Klassiker unter den Upgrades.', { q: 'Steeldarts Tungsten', h: 'Darts' }),
      X('Sisal-Dartscheibe', 45, 'Die Turnierscheibe für Steeldarts, hält jahrelang.', { q: 'Dartscheibe Sisal', h: 'Darts' }),
      X('Beleuchtung für die Dartscheibe', 45, 'Ringlicht ohne Schatten – macht die Dartecke sofort professionell.', { q: 'Dart Beleuchtung', h: 'Darts' }),
      X('Dart-Surround-Ring', 25, 'Schützt die Wand vor Fehlwürfen.', { q: 'Dart Surround', h: 'Darts' }),
      X('Dartkabinett aus Holz', 69, 'Schrank mit Tafel: Scheibe zu, Zimmer aufgeräumt.', { q: 'Dartkabinett', h: 'Darts' }),
      X('Elektronische Dartscheibe', 79, 'Zählt automatisch – ideal für Partys und Einsteiger.', { q: 'Elektronische Dartscheibe', h: 'Darts' }),
      X('Dart-Etui', 20, 'Für Darts, Flights und Schäfte unterwegs.', { q: 'Dart Etui', h: 'Darts' }),
      X('Ersatz-Flights und Schäfte', 12, 'Verschleißteile, die man immer braucht – gutes Wichtelgeschenk.', { q: 'Dart Flights Set', h: 'Darts' }),
      X('Dart-Abwurflinie', 12, 'Zeigt den richtigen Abstand von 2,37 Metern.', { q: 'Dart Abwurflinie', h: 'Darts' }),
      X('Tickets für ein Darts-Turnier', 60, 'Einmal live dabei sein, wenn die Profis werfen.', { ...EXP, h: 'Darts' }),
    ],
  },
  {
    slug: 'pokemon-geschenke', finder: 'hobby=Pok%C3%A9mon&age=9', title: 'Pokémon-Geschenke: 10 Ideen für kleine und große Fans',
    nav: 'Pokémon-Geschenke',
    desc: 'Pokémon-Geschenkideen für Kinder und Sammler: Sammelkarten, Top-Trainer-Box, Plüsch, Lexikon und mehr – mit Preisen.',
    intro: ['Pokémon begeistert Kinder ab etwa sechs Jahren genauso wie erwachsene Sammler. Die Ideen reichen vom Booster fürs Taschengeld bis zur großen Sammelbox.',
      'Tipp: Sammelkarten gibt es auf Deutsch und Englisch. Frag nach, welche Sprache gesammelt wird, damit die Karten zusammenpassen.'],
    items: [
      X('Pokémon-Top-Trainer-Box', 55, 'Booster, Hüllen und Zubehör in einer Box – der Wunschzettel-Klassiker.', { q: 'Pokemon Top Trainer Box', h: 'Pokémon' }),
      X('Pokémon-Sammelkarten-Booster', 6, 'Kleines Geschenk mit großem Auspack-Effekt.', { q: 'Pokemon Booster deutsch', h: 'Pokémon' }),
      X('Sammelalbum für Karten', 20, 'Damit die besten Karten geschützt und sortiert sind.', { q: 'Pokemon Sammelalbum', h: 'Pokémon' }),
      X('Pikachu-Plüschfigur', 20, 'Zum Kuscheln für jüngere Fans.', { q: 'Pikachu Plüsch', h: 'Pokémon' }),
      X('Pokémon-Lexikon', 15, 'Alle Pokémon mit Werten und Entwicklungen – wird stundenlang gelesen.', { q: 'Pokemon Lexikon', h: 'Pokémon' }),
      X('Pokémon-Spiel für die Switch', 50, 'Für Fans mit Konsole das größte Highlight.', { q: 'Pokemon Switch Spiel', h: 'Pokémon' }),
      X('Pokémon-Figuren-Set', 25, 'Zum Spielen und Sammeln im Kinderzimmer.', { q: 'Pokemon Figuren Set', h: 'Pokémon' }),
      X('Pokémon-Adventskalender', 30, '24 Türchen mit Figuren – auch nach Weihnachten ein Hit.', { q: 'Pokemon Adventskalender', h: 'Pokémon' }),
      X('Kartenhüllen zum Schutz', 8, 'Schützt seltene Karten vor Knicken.', { q: 'Pokemon Kartenhüllen', h: 'Pokémon' }),
      X('Pokémon-Kochbuch für Kinder', 15, 'Gemeinsam Pokémon-Snacks backen und kochen.', { q: 'Pokemon Kochbuch', h: 'Pokémon' }),
    ],
  },
  {
    slug: 'erlebnisgeschenke-ab-100-euro', finder: 'erlebnis=1&budget=200', title: 'Erlebnisgeschenke ab 100 €: 10 Ideen für besondere Anlässe',
    nav: 'Erlebnisgeschenke ab 100 €',
    desc: 'Besondere Erlebnisgeschenke ab 100 Euro: Hubschrauber-Rundflug, Messer schmieden, Ringe schmieden, Ballonfahrt und mehr.',
    intro: ['Für runde Geburtstage, Hochzeitstage oder als Geschenk von mehreren darf es etwas Größeres sein. Diese Erlebnisse bleiben in Erinnerung, lange nachdem andere Geschenke vergessen sind.',
      'Die Preise sind Richtwerte und hängen von Ort und Anbieter ab. Fast alle Erlebnisse gibt es als Gutschein zum Ausdrucken.'],
    items: [
      X('Hubschrauber-Rundflug', 199, 'Die Heimat von oben – für alle, die schon alles haben.', { ...EXP, q: 'hubschrauber rundflug', h: 'Reisen' }),
      X('Messer schmieden', 199, 'Ein Tag in der Schmiede, am Ende geht das eigene Messer mit nach Hause.', { ...EXP, q: 'schmieden', h: 'Kochen' }),
      X('Ring-Schmiedekurs für zwei', 149, 'Die eigenen Ringe schmieden – romantischer geht es kaum.', { ...EXP, q: 'ringe schmieden', h: 'Schmuck' }),
      X('Ballonfahrt', 199, 'Stille, Weite und ein Sektempfang nach der Landung.', { ...EXP, q: 'ballonfahrt', h: 'Reisen' }),
      X('Rennwagen selbst fahren', 149, 'Ein paar Runden auf der Rennstrecke, mit Adrenalin-Garantie.', { ...EXP, q: 'rennwagen fahren', h: 'Autos & Motorrad' }),
      X('Fallschirm-Tandemsprung', 229, 'Für Mutige: freier Fall aus 4.000 Metern.', { ...EXP, q: 'fallschirmsprung', h: 'Reisen' }),
      X('Kurzurlaub für zwei', 149, 'Ein Wochenende raus aus dem Alltag.', { ...EXP, q: 'kurzurlaub für zwei', h: 'Reisen' }),
      X('Kochkurs für Paare', 129, 'Gemeinsam kochen, genießen und Neues lernen.', { ...EXP, q: 'kochkurs für zwei', h: 'Kochen' }),
      X('Wellness-Wochenende', 199, 'Zwei Tage Sauna, Massage und Ruhe.', { ...EXP, q: 'wellness wochenende', h: 'Wellness' }),
      X('Fotoshooting für Paare', 99, 'Schöne Bilder zu zweit – ideal zum Jahrestag.', { ...EXP, q: 'fotoshooting paar', h: 'Fotografie' }),
    ],
  },
  {
    slug: 'geschenk-fuer-papa-der-alles-hat', finder: 'rel=eltern&gender=m&budget=50', title: 'Geschenk für Papa, der alles hat: 10 Ideen',
    nav: 'Geschenk für Papa, der alles hat',
    desc: 'Papa hat schon alles? 10 Geschenkideen, die trotzdem überraschen – von Erlebnissen bis zu persönlichen Erinnerungen.',
    intro: ['„Ich brauche nichts“ – kennst du? Dann schenk etwas, das man nicht kaufen kann: gemeinsame Zeit, eine Erinnerung oder ein Erlebnis. Oder etwas Gutes für sein Hobby, das er sich selbst nie kaufen würde.'],
    items: [
      X('Erinnerungsbuch „Papa, erzähl mal“', 18, 'Er schreibt seine Geschichten auf – ein Schatz für die ganze Familie.', { q: 'Papa erzähl mal Buch' }),
      X('Grillkurs', 89, 'Für den Grillmeister, der noch besser werden will.', { ...EXP, q: 'grillkurs' }),
      X('Whisky-Tasting', 59, 'Für Genießer – mit Fachwissen zu jedem Glas.', { ...EXP, q: 'whisky tasting' }),
      X('Rennwagen selbst fahren', 149, 'Einmal richtig Gas geben.', { ...EXP, q: 'rennwagen fahren' }),
      X('Fotobuch mit Familienmomenten', 30, 'Persönlicher geht es kaum.'),
      X('Hochwertiges Taschenmesser', 45, 'Ein Werkzeug fürs Leben.'),
      X('Gravierter Flaschenöffner', 19, 'Mit Namen oder Spruch – ein Begleiter für jeden Abend.'),
      X('Kaffee-Geschenkset von 9 Röstereien', 45, 'Jeden Monat neue Röstungen entdecken.'),
      X('Schlüsselfinder mit App', 25, 'Für alle, die ständig ihren Schlüssel suchen.'),
      X('Bierbraukurs', 69, 'Ein Erlebnis mit leckerem Ergebnis.', { ...EXP, q: 'bier brauen' }),
    ],
  },
  {
    slug: 'geschenk-fuer-mama', finder: 'rel=eltern&gender=f&budget=50', title: 'Geschenkideen für Mama: 10 Ideen mit Herz',
    nav: 'Geschenkideen für Mama',
    desc: '10 Geschenkideen für Mama – zum Geburtstag, zu Weihnachten oder zum Muttertag. Persönlich, entspannend oder praktisch.',
    intro: ['Mama freut sich über fast alles von dir – aber besonders über Dinge, die zeigen, dass du an sie denkst. Diese Ideen passen zu Geburtstag, Weihnachten und Muttertag.'],
    items: [
      X('Erinnerungsbuch „Mama, erzähl mal“', 18, 'Ihre Geschichten für die nächste Generation.', { q: 'Mama erzähl mal Buch' }),
      X('Wellness-Tag für zwei', 99, 'Am schönsten zusammen mit dir.', { ...EXP, q: 'wellness für zwei' }),
      X('Fotobuch mit gemeinsamen Momenten', 30, 'Erinnerungen zum Durchblättern.'),
      X('Kette mit Gravur', 39, 'Mit Initialen oder Datum – ein persönliches Schmuckstück.'),
      X('Massage-Gutschein', 59, 'Eine Stunde nur für sie.', { ...EXP, q: 'massage' }),
      X('Digitaler Bilderrahmen', 79, 'Neue Familienfotos direkt vom Handy schicken.'),
      X('Orchidee im Übertopf', 25, 'Blüht monatelang.'),
      X('Tee-Probierset', 16, 'Für gemütliche Nachmittage.'),
      X('Kochkurs', 79, 'Neue Rezepte entdecken – gerne gemeinsam.', { ...EXP, q: 'kochkurs' }),
      X('Kaschmir-Schal', 49, 'Weich, warm und zeitlos.'),
    ],
  },
  {
    slug: 'geschenke-fuer-freundin', finder: 'rel=partner&gender=f&budget=50', title: 'Geschenke für die Freundin: 10 romantische und persönliche Ideen',
    nav: 'Geschenke für die Freundin',
    desc: '10 Geschenkideen für deine Freundin – romantisch, persönlich oder zum gemeinsamen Erleben. Mit Preis und Tipp.',
    intro: ['Das beste Geschenk für die Partnerin zeigt, dass du zuhörst. Notiere dir übers Jahr, was sie erwähnt – zum Beispiel in Wishes unter „Meine Menschen“. Bis dahin helfen diese Ideen.'],
    items: [
      X('Sternenkarte vom Kennenlerntag', 35, 'Der Himmel an eurem besonderen Tag.', { q: 'Sternenkarte personalisiert' }),
      X('Wellness-Tag für zwei', 99, 'Zeit zu zweit, ganz entspannt.', { ...EXP, q: 'wellness für zwei' }),
      X('Fotobuch eurer schönsten Momente', 30, 'Eure Geschichte zum Durchblättern.'),
      X('Kette mit Gravur', 39, 'Ein Schmuckstück mit Bedeutung.'),
      X('Tanzkurs für zwei', 79, 'Gemeinsam etwas Neues lernen.', { ...EXP, q: 'tanzkurs' }),
      X('Dinner in the Dark', 89, 'Ein Abend, über den ihr lange sprechen werdet.', { ...EXP, q: 'dinner in the dark' }),
      X('Kuscheldecke', 29, 'Für Serienabende zu zweit.'),
      X('Schmuckkästchen', 25, 'Hübsch und praktisch.'),
      X('Pyjama aus Satin', 39, 'Ein kleiner Luxus für jeden Tag.'),
      X('Duftkerze im Glas', 17, 'Als kleine Ergänzung zum Hauptgeschenk.'),
    ],
  },
  {
    slug: 'geschenke-fuer-freund', finder: 'rel=partner&gender=m&budget=50', title: 'Geschenke für den Freund: 10 Ideen, die er wirklich mag',
    nav: 'Geschenke für den Freund',
    desc: '10 Geschenkideen für deinen Freund – von Erlebnissen bis zu persönlichen Kleinigkeiten. Mit Preis und Tipp.',
    intro: ['Männer wünschen sich angeblich nichts? Dann schenk ein Erlebnis oder etwas für sein Hobby. Gemeinsame Zeit kommt fast immer gut an.'],
    items: [
      X('Escape-Room-Abenteuer', 79, 'Rätseln im Team – perfekt zu zweit oder mit Freunden.', { ...EXP, q: 'escape room' }),
      X('Whisky-Tasting', 59, 'Für Genießer mit Lust auf Neues.', { ...EXP, q: 'whisky tasting' }),
      X('Grillkurs', 89, 'Für den Grillfan.', { ...EXP, q: 'grillkurs' }),
      X('Sternenkarte vom Kennenlerntag', 35, 'Persönlich und romantisch.', { q: 'Sternenkarte personalisiert' }),
      X('Brettspiel für zwei', 25, 'Für gemütliche Abende zu zweit.'),
      X('Geldbörse mit Gravur', 35, 'Ein persönlicher Begleiter für jeden Tag.'),
      X('Kabellose Kopfhörer', 59, 'Für Musik, Podcasts und Sport.'),
      X('Bierbraukurs', 69, 'Ein Erlebnis mit Ergebnis zum Anstoßen.', { ...EXP, q: 'bier brauen' }),
      X('Rennwagen selbst fahren', 149, 'Das große Highlight für Autofans.', { ...EXP, q: 'rennwagen fahren' }),
      X('Fotobuch eurer schönsten Momente', 30, 'Eure Geschichte zum Durchblättern.'),
    ],
  },
];

/* Testmodus (Standard): Suchmaschinen aussperren, solange Impressum und Datenschutz Platzhalter enthalten.
   Öffentlicher Start: INDEX=1 SITE_URL=https://deine-domain.de node tools/build-pages.mjs */
const PUBLIC = process.env.INDEX === '1';
const ROBOTS_META = PUBLIC ? '' : '\n<meta name="robots" content="noindex">';
const head = (title, desc, depth) => `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${ROBOTS_META}
<meta name="theme-color" content="#0f4c3a" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d3a2d" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" sizes="192x192" href="${depth}icons/icon-192.png">
<link rel="preload" href="${depth}fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${depth}css/app.css">
</head>
<body class="static">
<header class="topbar"><a class="brand" href="${depth}" aria-label="Wishes Startseite"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11c-3-6-9-4-7 0 1 2 4 1.5 7 0z"/><path d="M12 11c3-6 9-4 7 0-1 2-4 1.5-7 0z"/><path d="M12 11l-4 9"/><path d="M12 11l4 9"/></svg>Wishes</a><a class="topbar-help" href="${depth}#/finden">Geschenkfinder</a></header>
<main class="page" id="main">`;
const TILE_BG = ['#ffdbe8', '#d8ecd9', '#ffeab0', '#dfe7f6'];
const foot = (depth, self = '') => `</main>
<footer class="page foot">
  <nav class="foot-guide" aria-labelledby="mehr-h"><p class="foot-title" id="mehr-h">Mehr Geschenkideen</p>
  <ul class="rg-more">${HUBS.filter((h) => h.slug !== self).map((h, i) => `<li><a href="${depth}geschenke/${h.slug}.html"><i style="background:${TILE_BG[i % 4]}" aria-hidden="true"></i>${esc(h.nav)}</a></li>`).join('')}</ul></nav>
  <nav class="foot-band" aria-label="App und Rechtliches"><p class="foot-brand">wishes <span>· Geschenke ohne Stress.</span></p>
  <p class="foot-legal"><a href="${depth}">Wishes-App</a><a href="${depth}#/hilfe">Hilfe</a><a href="${depth}impressum.html">Impressum</a><a href="${depth}datenschutz.html">Datenschutz</a><a href="${depth}werbehinweis.html">Werbehinweis</a><a href="${depth}bildnachweise.html">Bildnachweise</a></p></nav>
</footer>
</body>
</html>
`;

/* Geschenkkarte wie im Finder: Icon-Kachel nach Thema, „+“ übernimmt die Idee in die App (#/merken) */
const THEME_ICON = {
  'Sport & Draußen': 'M3 20l6-10 4 6 3-4 5 8z',
  'Genuss': 'M8 3h8l-1 6a3 3 0 0 1-6 0zM12 12v7M8 21h8',
  'Kreativ': 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11h.01M10 7h.01M15 7.5h.01',
  'Technik & Spiele': 'M6 9h12a4 4 0 0 1 0 8l-2-2H8l-2 2a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12h.01M18 14h.01',
  'Zuhause & Wohlfühlen': 'M3 11l9-7 9 7v9H3zM10 20v-5h4v5',
  'Kultur & Lernen': 'M4 5h7v15H4zM13 5h7v15h-7z',
  '': 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0',
};
const THEME_TINT = { 'Sport & Draußen': 't-green', 'Genuss': 't-butter', 'Kreativ': 't-pink', 'Technik & Spiele': 't-blue', 'Zuhause & Wohlfühlen': 't-butter', 'Kultur & Lernen': 't-blue', '': 't-pink' };
/* Hobby je Idee (für Icon und Liste in der App), grob nach Stichwort */
const HOBBY_RULES = [
  [/koch|cocktail|barista|kaffee|tee-|salz|gewürz|schokolade|popcorn|waffel|glückskeks|dinner/i, 'Kochen'],
  [/grill/i, 'Grillen'], [/whisky/i, 'Whisky & Gin'], [/wein/i, 'Wein'], [/bier/i, 'Bier & Craft Beer'],
  [/wellness|massage|badebombe|lippen/i, 'Wellness'], [/kette|schmuck/i, 'Schmuck'],
  [/kerze|decke|pyjama|socken|schal|bilderrahmen|lampe|handwärmer/i, 'Wohnen & Einrichten'],
  [/orchidee|kaktus|kräuter/i, 'Zimmerpflanzen'],
  [/puzzle/i, 'Puzzles'], [/escape|rätsel|krimi/i, 'Rätsel & Escape-Spiele'], [/spiel/i, 'Brettspiele'],
  [/kopfhörer|schlüsselfinder|handyhalterung|taschenlampe|flugsimulator/i, 'Gadgets'], [/rennwagen/i, 'Autos & Motorrad'],
  [/foto|sternenkarte/i, 'Fotografie'], [/töpfer/i, 'Töpfern'], [/notizblock|erinnerungsbuch/i, 'Schreiben'],
  [/tanz/i, 'Tanzen'], [/kletter/i, 'Klettern'], [/paddling/i, 'Wassersport'], [/ballon|fallschirm|kurzurlaub/i, 'Reisen'],
  [/messer|flaschenöffner|geldbörse|brotbox|thermobecher/i, 'DIY & Handwerk'],
];
const hobbyFor = (t) => (HOBBY_RULES.find(([re]) => re.test(t)) || [])[1] || '';
const themeOf = (hob) => Object.keys(E.INTEREST_CATS).find((k) => E.INTEREST_CATS[k].includes(hob)) || '';
const PLUS = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>';
const OUT = '<svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/></svg>';

function hubPage(h) {
  const seo = SEO[h.slug] || { more: [], faq: [] };
  const items = h.items.map((it, i) => {
    const l = E.linkFor(it);
    const hob = it.h || hobbyFor(it.title); const th = themeOf(hob);
    const add = '../#/merken?' + new URLSearchParams({ t: it.title, p: String(it.price), u: l.url, h: hob }).toString();
    const shop = l.local
      ? `<a class="rg-shop" href="${esc(l.url)}" target="_blank" rel="noopener nofollow">${esc(E.localLabel(l.shop))} ${OUT}<span class="sr-only"> (öffnet neues Fenster)</span></a>`
      : `<a class="rg-shop" href="${esc(l.url)}" target="_blank" rel="sponsored noopener">Bei ${esc(l.shop)} ansehen ${OUT}<span class="ad-label">Anzeige</span><span class="sr-only"> (öffnet neues Fenster)</span></a>`;
    return `<li class="idea rg-idea">
  <details${i === 0 ? ' open' : ''}><summary class="idea-main"><span class="gtile ${THEME_TINT[th] || 't-pink'}" aria-hidden="true"><span class="gemoji">${ctx.window.giftEmoji(it.title, hob)}</span></span><span class="idea-t"><h2 class="idea-title">${esc(it.title)}</h2><span class="idea-cat">ca. ${it.price} €${it.experience ? ' · Erlebnis' : ''}</span></span></summary>
  <div class="idea-more"><p>${esc(it.why)}${it.experience ? ' Gutschein zum Ausdrucken, klappt auch kurzfristig.' : ''}</p>${shop}</div></details>
  <a class="add-btn rg-add" href="${esc(add)}" aria-label="„${esc(it.title)}“ in Wishes merken">${PLUS}</a>
</li>`;
  }).join('\n');
  const ld = seo.faq.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: seo.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }).replace(/</g, '\\u003c')}</script>\n` : '';
  return head(h.title + ' | Wishes', h.desc, '../') + `
<p class="crumb"><a href="../">← Wishes</a></p>
<h1>${esc(h.title)}</h1>
${h.intro.map((p) => `<p class="lead">${esc(p)}</p>`).join('\n')}
<p class="hint ad-note">Shop-Links sind Partner-Links (<span class="ad-label">Anzeige</span>). Kaufst du darüber, erhält Wishes eine kleine Provision, der Preis bleibt für dich gleich. <a href="../werbehinweis.html">Mehr dazu</a></p>
<ul class="ideas rg-ideas">
${items}
</ul>
<p class="hint center">Mit „+“ merkst du dir eine Idee in Wishes, für dich oder jemand anderen.</p>
<section class="section card soft rg-cta"><h2>Nichts Passendes dabei?</h2><p>Wähl Interessen und Budget, Wishes schlägt dir passende Ideen aus über 2.000 Geschenken vor.</p><a class="btn rg-go" href="../#/finden${h.finder ? '?' + h.finder : ''}">Passende Ideen finden</a></section>
<article class="rg-text">
${seo.more.map(([t, ps]) => `<h2>${esc(t)}</h2>\n${ps.map((p) => `<p>${esc(p)}</p>`).join('\n')}`).join('\n')}
${seo.faq.length ? `<h2>Häufige Fragen</h2>\n<dl class="rg-faq">${seo.faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>` : ''}
</article>
${ld}` + foot('../', h.slug);
}

const LEGAL = [
  {
    file: 'impressum.html', title: 'Impressum', desc: 'Impressum von Wishes.',
    body: `<h1>Impressum</h1>
<p class="card error"><strong>Hinweis für den Betreiber:</strong> Bitte vor der Veröffentlichung die Platzhalter in eckigen Klammern ersetzen und diesen Hinweis entfernen.</p>
<h2>Angaben gemäß § 5 DDG</h2>
<p>[Vorname Nachname]<br>[Straße Hausnummer]<br>[PLZ Ort]<br>Deutschland</p>
<h2>Kontakt</h2>
<p>E-Mail: [deine@email.de]</p>
<h2>Verantwortlich für den Inhalt</h2>
<p>[Vorname Nachname], Anschrift wie oben</p>
<h2>Hinweis zu Partner-Links</h2>
<p>Wishes finanziert sich über Partner-Links (Affiliate-Links). Details stehen im <a href="werbehinweis.html">Werbehinweis</a>.</p>`,
  },
  {
    file: 'datenschutz.html', title: 'Datenschutzerklärung', desc: 'Datenschutzerklärung von Wishes: Deine Daten bleiben auf deinem Gerät.',
    body: `<h1>Datenschutzerklärung</h1>
<p class="card error"><strong>Hinweis für den Betreiber:</strong> Diese Vorlage beschreibt die App, wie sie gebaut ist. Bitte Hosting-Anbieter und Kontaktdaten ergänzen und von einer fachkundigen Stelle prüfen lassen. Keine Rechtsberatung.</p>
<h2>Kurz gesagt</h2>
<p>Wishes speichert deine Personen, Ideen, Wichtelrunden und Wunschzettel <strong>nur auf deinem Gerät</strong> (im lokalen Speicher deines Browsers). Wir haben keinen Server, auf dem diese Daten landen, und setzen keine Tracking- oder Werbe-Cookies.</p>
<h2>Verantwortlicher</h2>
<p>Siehe <a href="impressum.html">Impressum</a>.</p>
<h2>Hosting</h2>
<p>Beim Aufruf der Website verarbeitet unser Hosting-Anbieter [Name, Anschrift des Anbieters] technisch notwendige Daten (IP-Adresse, Zeitpunkt, aufgerufene Seite, Browser) in Server-Logfiles, um die Seite auszuliefern und vor Missbrauch zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.</p>
<h2>Lokale Speicherung</h2>
<p>Die App nutzt den lokalen Speicher (localStorage) deines Browsers, damit deine Eingaben erhalten bleiben. Diese Daten verlassen dein Gerät nicht. Du kannst sie jederzeit löschen, indem du die Websitedaten in deinem Browser löschst.</p>
<h2>Wichtel- und Wunschzettel-Links</h2>
<p>Wenn du einen Wichtel- oder Wunschzettel-Link teilst, stehen die dafür nötigen Angaben (z. B. Namen, Wünsche) verschlüsselt im Link selbst. Sie werden nicht bei uns gespeichert. Wer den Link hat, kann die Angaben sehen – teile ihn daher nur mit den gewünschten Personen.</p>
<h2>Partner-Links (Affiliate)</h2>
<p>Klickst du auf einen mit „Anzeige“ gekennzeichneten Link, wirst du zu einem Shop weitergeleitet (z. B. Amazon, Jochen Schweizer über das Netzwerk Awin, Thalia). Dort können Cookies gesetzt werden, damit ein Kauf uns zugeordnet werden kann. Für diese Verarbeitung ist der jeweilige Shop bzw. das Netzwerk verantwortlich.</p>
<p>Wishes ist Teilnehmer des Partnerprogramms von Amazon EU, das zur Bereitstellung eines Mediums für Websites konzipiert wurde, mittels dessen durch die Platzierung von Werbeanzeigen und Links zu Amazon.de Werbekostenerstattung verdient werden kann. Weitere Informationen zur Datennutzung durch Amazon findest du in der Datenschutzerklärung von Amazon.</p>
<h2>Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren.</p>`,
  },
  {
    file: 'werbehinweis.html', title: 'Werbehinweis', desc: 'So finanziert sich Wishes: Partner-Links, gekennzeichnet mit „Anzeige“.',
    body: `<h1>Werbehinweis</h1>
<p>Wishes ist kostenlos und ohne Werbebanner. Wir finanzieren uns über <strong>Partner-Links</strong>: Links zu Shops, die mit „Anzeige“ gekennzeichnet sind.</p>
<p>Kaufst du nach einem Klick auf einen solchen Link etwas, zahlt uns der Shop eine kleine Provision. <strong>Für dich ändert sich der Preis nicht.</strong></p>
<p>Die Geschenkideen wählen wir nach Interessen, Budget und No-Gos aus – nicht nach der Höhe der Provision.</p>
<p>Aktuelle Partner: Amazon (PartnerNet), Jochen Schweizer und Thalia (über das Netzwerk Awin).</p>
<p>Wishes ist Teilnehmer des Partnerprogramms von Amazon EU, das zur Bereitstellung eines Mediums für Websites konzipiert wurde, mittels dessen durch die Platzierung von Werbeanzeigen und Links zu Amazon.de Werbekostenerstattung verdient werden kann.</p>`,
  },
];

/* Bildnachweise: frei lizenzierte Fotos an den Ideen (img/ideen/credits.json, erzeugt beim Einsortieren der Bilder) */
const creditsFile = path.join(root, 'img', 'ideen', 'credits.json');
const CREDITS = fs.existsSync(creditsFile) ? JSON.parse(fs.readFileSync(creditsFile, 'utf8')) : [];
const LIC = { by: 'CC BY', 'by-sa': 'CC BY-SA', cc0: 'CC0', pdm: 'Public Domain' };
LEGAL.push({
  file: 'bildnachweise.html', title: 'Bildnachweise', desc: 'Herkunft und Lizenzen der Fotos in Wishes.',
  body: `<h1>Bildnachweise</h1>
<p>Die kleinen Fotos an den Geschenkideen zeigen das Thema der Idee, nicht das genaue Produkt. Es sind frei lizenzierte Fotos von Flickr, gefunden über <a href="https://openverse.org" rel="noopener">Openverse</a>. Wir haben sie quadratisch zugeschnitten und verkleinert. Danke an alle Fotografinnen und Fotografen!</p>
<ul class="credits">
${CREDITS.map((c) => `<li><strong>${esc(c.idea)}</strong>: <a href="${esc(c.source)}" rel="noopener nofollow">${esc(c.photo || 'Foto')}</a> von ${c.creator_url ? `<a href="${esc(c.creator_url)}" rel="noopener nofollow">${esc(c.creator || 'unbekannt')}</a>` : esc(c.creator || 'unbekannt')}, <a href="${esc(c.license_url)}" rel="noopener nofollow">${esc((LIC[c.license] || c.license) + (c.license_version && c.license !== 'pdm' ? ' ' + c.license_version : ''))}</a></li>`).join('\n')}
</ul>`,
});

fs.mkdirSync(path.join(root, 'geschenke'), { recursive: true });
for (const h of HUBS) fs.writeFileSync(path.join(root, 'geschenke', h.slug + '.html'), hubPage(h));
for (const p of LEGAL) fs.writeFileSync(path.join(root, p.file), head(p.title + ' – Wishes', p.desc, '') + `\n<p class="crumb"><a href="./">← Wishes</a></p>\n${p.body}\n` + foot(''));

/* sitemap.xml + robots.txt (Domain über SITE_URL setzen, z. B. SITE_URL=https://deine-domain.de node tools/build-pages.mjs) */
const site = (process.env.SITE_URL || 'https://example.com').replace(/\/$/, '');
const urls = ['/', ...HUBS.map((h) => '/geschenke/' + h.slug + '.html'), '/werbehinweis.html'];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), PUBLIC ? `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
/* index.html: Suchmaschinen-Sperre im Testmodus setzen bzw. für den öffentlichen Start entfernen */
const indexFile = path.join(root, 'index.html');
let indexHtml = fs.readFileSync(indexFile, 'utf8').replace(/\n<meta name="robots" content="noindex">/g, '');
if (!PUBLIC) indexHtml = indexHtml.replace(/(<meta name="description"[^>]*>)/, '$1\n<meta name="robots" content="noindex">');
fs.writeFileSync(indexFile, indexHtml);
console.log(PUBLIC ? 'Öffentlicher Modus: Suchmaschinen dürfen die Seite aufnehmen.' : 'Testmodus: Suchmaschinen sind ausgesperrt. Für den öffentlichen Start: INDEX=1 SITE_URL=https://deine-domain.de node tools/build-pages.mjs');
console.log('Fertig:', HUBS.length, 'Ratgeber-Seiten,', LEGAL.length, 'Rechtsseiten, sitemap.xml, robots.txt');
