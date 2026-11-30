/* Wishes – passendes Emoji je Geschenkidee: erst Stichwort im Titel, dann Hobby, sonst 🎁 */
(function () {
'use strict';
/* Reihenfolge zählt: spezifische Begriffe vor allgemeinen */
const RULES = [
  [/\bhund|leine|hundemarke/i, '🐶'], [/katze|kratzbaum/i, '🐱'], [/aquarium|haustier/i, '🐾'], [/zoo/i, '🦁'],
  [/ballon|fallschirm|flugsimulator|fliegen\b/i, '🪂'], [/rennstrecke|rennwagen|go-kart|\bkart\b/i, '🏎️'], [/hütte|berg/i, '🏔️'],
  [/reise|urlaub|kurztrip|städtetrip|weltkarte|rubbel|backpack|roadtrip|vanlife|globus|bildband/i, '✈️'],
  [/theater|oper\b|musical|kabarett|stand-up/i, '🎭'], [/dinner|restaurant/i, '🍽️'], [/salz/i, '🧂'], [/flasche|thermobecher|becher/i, '🥤'], [/pyjama|schlafanzug/i, '😴'],
  [/schlüsselfinder/i, '🔑'], [/song|lied/i, '🎵'],
  [/kochkurs|cooking/i, '👩‍🍳'], [/grillkurs|grill|bbq|smoker|räucher|anzünd/i, '🔥'], [/sushi/i, '🍣'], [/ramen|asiat|wok|stäbchen|dampfgar|bambus-dampf/i, '🍜'],
  [/pizza/i, '🍕'], [/pasta|nudel/i, '🍝'], [/burger/i, '🍔'], [/taco|mexik/i, '🌮'], [/curry|gewürz|chili|scharf|pfeffer|mörser/i, '🌶️'],
  [/brot|sauerteig|gärkorb/i, '🍞'], [/torte|tortenheber|patisserie|cupcake|kuchen|springform|backform|ausstech|keks|plätzchen/i, '🧁'], [/back|teig/i, '🥐'],
  [/schoko|praline|trüffel|süß|bonbon|kandis|zucker|marshmallow/i, '🍫'], [/\beis\b|eiscreme|eismaschine|speiseeis/i, '🍨'], [/honig/i, '🍯'],
  [/käse|fondue|raclette/i, '🧀'], [/olivenöl|feinkost|antipasti|delikat/i, '🫒'], [/ferment|einkoch|einmach|kimchi|kombucha/i, '🫙'],
  [/vegan|vegetar|gemüse(?!beet)|spiralschneider|salat/i, '🥗'], [/(^|[\s-])messer|santoku|schneidebrett|küchen|koch|rezept|topf|pfanne/i, '🍳'],
  [/espresso|siebträger|kaffee|barista|milchschäum|latte/i, '☕'], [/matcha|tee/i, '🍵'], [/(^|[^h])wein|winzer|sommelier|dekanter|korken/i, '🍷'],
  [/whisky|\bgin\b|gin-|destill|\brum\b|tasting|spirituos/i, '🥃'], [/cocktail|barkeeper|shaker|bar-set|eiswürfel/i, '🍸'], [/bier|craft|\bbrau/i, '🍺'], [/\bsekt\b|champagner/i, '🍾'],
  [/tomate/i, '🍅'], [/kräuter|basilikum|saatgut|samen|hochbeet|anzucht/i, '🌱'], [/gieß|umtopf|zimmerpflanz|pflanz|monstera|sukkulent|kaktus|blumenampel|makramee/i, '🪴'],
  [/blume|strauß|rose|tulpe/i, '💐'], [/garten|balkon|rasen|gartenschere|vogelhaus|vogel|insekten|nistkasten/i, '🌿'], [/bonsai|baum/i, '🌳'],
  [/fahrrad|bike|\brad\b|rennrad|radfahr|mountainbike|sattel/i, '🚴'], [/\blauf|jogging|marathon|laufschuh/i, '🏃'], [/yoga|meditation|achtsam|pilates/i, '🧘'],
  [/hantel|kettlebell|fitness|training|widerstandsb|klimmzug|personal-|gym|sport-?uhr|faszien|foam/i, '🏋️'], [/kletter|boulder|kreide|chalk/i, '🧗'],
  [/fußball|trikot|verein|stadion/i, '⚽'], [/basketball/i, '🏀'], [/tennis|padel/i, '🎾'], [/golf|greenfee|platzreife/i, '⛳'],
  [/\bski|snowboard|schnee|wintersport|rodel/i, '⛷️'], [/surf|wellenreit/i, '🏄'], [/segel|\bboot|kajak|kanu|sup\b|paddel/i, '⛵'], [/tauch|schnorchel/i, '🤿'],
  [/schwimm|badekappe/i, '🏊'], [/angel|fisch|köder/i, '🎣'], [/\breit|pferd/i, '🐴'], [/tanz/i, '💃'], [/kampfsport|boxsack|boxhandschuh|\bboxen|judo|karate/i, '🥊'], [/skate/i, '🛹'],
  [/zelt|camping|schlafsack|isomatte|campingkocher|titan-besteck/i, '🏕️'], [/wander|trekking|rucksack|stirnlampe|kompass|bushcraft|outdoor|taschenmesser/i, '🥾'],
  [/geocach|fernglas/i, '🧭'], [/teleskop|sterne|planetarium|astronom|mond/i, '🔭'], [/drohne/i, '🛸'], [/3d-druck|filament/i, '🖨️'],
  [/kamera|foto|objektiv|polaroid|sofortbild|film(?!e)/i, '📷'], [/fotobuch|bilderrahmen|galerie-set|fotoalbum/i, '🖼️'],
  [/kino|film|serie|streaming|popcorn|heimkino|beamer/i, '🎬'], [/anime|manga/i, '🍥'], [/comic|graphic novel|superheld|marvel/i, '🦸'], [/star wars/i, '🌌'],
  [/harry potter|zauber/i, '🪄'], [/disney/i, '🏰'], [/horror|grusel/i, '🎃'], [/krimi|thriller|escape|rätsel|detektiv/i, '🕵️'],
  [/hörbuch|podcast/i, '🎧'], [/kopfhörer|lautsprecher|hifi|soundbar|speaker/i, '🔊'], [/vinyl|platte|plattenspieler/i, '💿'],
  [/gitarre|ukulele/i, '🎸'], [/klavier|keyboard|piano/i, '🎹'], [/schlagzeug|drum|trommel/i, '🥁'], [/mikrofon|karaoke|\bsing/i, '🎤'], [/dj|musik|konzert|festival|ticket/i, '🎵'],
  [/oper\b|theater|musical|kabarett|stand-up|bühne|museum|ausstellung|kultur/i, '🎭'],
  [/buch|lesen|roman|kindle|e-reader|bibliothek|lesezeichen|leselampe|buchlicht|leseleuchte/i, '📚'], [/schreib|notizbuch|tagebuch|journal|füller|stift/i, '📝'],
  [/lettering|kalligraf/i, '✒️'], [/origami|bastel|knete|aquarell|\bmal|zeichn|leinwand|pinsel|farbe|skizze/i, '🎨'], [/töpfer|keramik|drehscheibe|\bton\b|glasur/i, '🏺'],
  [/strick|häkel|wolle|garn|näh|stick/i, '🧶'], [/kerze|seife|duft/i, '🕯️'], [/holz|schnitz|möbel|werkbank|werkzeug|akku|bohr|säge|löt|heißkleb|werkstatt/i, '🛠️'],
  [/lego|baustein|klemmbau|modellbau|bausatz/i, '🧱'], [/modelleisenbahn|eisenbahn|\bzug\b/i, '🚂'], [/rc-|ferngesteuert/i, '🏎️'],
  [/puzzle/i, '🧩'], [/schach/i, '♟️'], [/kartenspiel|spielkarten|spielmatte|poker|\buno\b/i, '🃏'], [/pen & paper|würfel|d&d|rollenspiel/i, '🎲'], [/brettspiel|spiel(?!zeug)|catan/i, '🎲'],
  [/vr-|virtual/i, '🥽'], [/controller|konsole|gaming|zocker|retro|game/i, '🎮'], [/\bpc\b|tastatur|maus|monitor|programm|debug|code|raspberry|arduino|elektronik/i, '💻'],
  [/smart|alexa|thermostat|steckdose|licht|lampe|\bled\b|ambilight/i, '💡'], [/handy|smartphone|powerbank|ladegerät|kabel|tracker|gadget|tablet/i, '📱'],
  [/uhr\b|uhren|armbanduhr/i, '⌚'], [/schmuck|kette|\bring\b|ringe\b|armband|ohrring/i, '💍'], [/sneaker|schuh/i, '👟'], [/mütze|schal|handschuh|socke|pulli|hoodie|shirt|jacke|mode|kleid/i, '🧣'],
  [/tasche|portemonnaie|geldbörse|brotbox|bauchtasche|koffer/i, '👜'], [/sonnenbrille|brille/i, '🕶️'],
  [/sauna|spa|wellness|massage|abschwitz|bademantel|badezusatz|badebomb/i, '🛁'], [/schlaf|kissen|decke|schlafmaske/i, '😴'],
  [/make-up|kosmetik|hautpflege|creme|parfum|beauty|nagel|lippen/i, '💄'],
  [/\bauto(?!r|mat)|kfz|fahrsicherheit|sicherungskurs|kofferraum|detailing|motorrad|oldtimer|helm/i, '🚗'],
  [/sprach|vokabel/i, '🗣️'], [/geschichte|histor/i, '🏛️'],
  [/wissenschaft|experiment|mikroskop|chemie/i, '🔬'], [/nachhaltig|zero waste|bienenwachs|edelstahl/i, '♻️'],
  [/baby|neu-eltern|kinderwagen|schnuller/i, '🍼'], [/kuschel|plüsch|teddy/i, '🧸'], [/spielzeug|kinder|entdecker/i, '🪀'],
  [/gutschein|zeit zu zweit|erlebnis|ausflug|freizeitpark/i, '🎟️'], [/personalisiert|gravur|monogramm|namen/i, '✨'],
];
/* Fallback je Hobby (und Themenbereich) */
const HOBBY = {
  Sport: '🏅', Fitness: '🏋️', Laufen: '🏃', Yoga: '🧘', Wandern: '🥾', Radfahren: '🚴', Klettern: '🧗', 'Fußball': '⚽', Golf: '⛳', Wintersport: '⛷️', Wassersport: '🏄',
  Angeln: '🎣', Reiten: '🐴', Tanzen: '💃', Camping: '🏕️', Garten: '🌿', Kochen: '🍳', Backen: '🧁', Kaffee: '☕', Tee: '🍵', Grillen: '🔥', Wein: '🍷',
  'Bier & Craft Beer': '🍺', Cocktails: '🍸', 'Whisky & Gin': '🥃', Fotografie: '📷', 'DIY & Handwerk': '🛠️', 'Nähen & Stricken': '🧶', 'Malen & Zeichnen': '🎨',
  'Töpfern': '🏺', Schreiben: '📝', Kunst: '🎨', Musik: '🎵', Technik: '💻', Smarthome: '💡', Gaming: '🎮', Programmieren: '💻', Brettspiele: '🎲',
  'Lego & Modellbau': '🧱', 'Autos & Motorrad': '🚗', Astronomie: '🔭', Wellness: '🛁', 'Beauty & Kosmetik': '💄', Mode: '🧣', Zimmerpflanzen: '🪴',
  Haustiere: '🐾', 'Meditation & Achtsamkeit': '🧘', Lesen: '📚', Reisen: '✈️', 'Filme & Serien': '🎬', 'Anime & Manga': '🍥', 'Theater & Kultur': '🎭',
  Geschichte: '🏛️', 'Sprachen lernen': '🗣️', '3D-Druck': '🖨️', Drohnen: '🛸', 'Audio & HiFi': '🔊', Gadgets: '📱', 'Elektronik basteln': '🔌', 'PC-Gaming': '🖥️',
  Konsolenspiele: '🎮', 'Retro-Gaming': '👾', VR: '🥽', Puzzles: '🧩', 'Rätsel & Escape-Spiele': '🕵️', Kartenspiele: '🃏', 'Pen & Paper': '🎲', Schach: '♟️',
  Modelleisenbahn: '🚂', 'RC-Modelle': '🏎️', Motorrad: '🏍️', Oldtimer: '🚙', 'Wissenschaft & Experimente': '🔬', 'Outdoor & Natur': '🌲', Bushcraft: '🪓',
  Vogelbeobachtung: '🐦', Geocaching: '🧭', 'Tennis & Padel': '🎾', Schwimmen: '🏊', Kampfsport: '🥊', Basketball: '🏀', Skaten: '🛹', Mountainbike: '🚵',
  Rennrad: '🚴', Surfen: '🏄', Segeln: '⛵', Tauchen: '🤿', Bouldern: '🧗', Pilates: '🧘', Krafttraining: '🏋️', 'Gemüse & Kräuter': '🌱', Balkongarten: '🌼',
  'Vegan & vegetarisch': '🥗', 'Asiatisch kochen': '🍜', 'Italienisch kochen': '🍝', 'Fermentieren & Einkochen': '🫙', 'Brot backen': '🍞',
  'Torten & Patisserie': '🎂', 'BBQ & Smoker': '🍖', 'Espresso & Siebträger': '☕', 'Schokolade & Süßes': '🍫', 'Käse & Feinkost': '🧀', Holzarbeiten: '🪵',
  'Werkstatt & Werkzeug': '🔧', 'Kerzen & Seife': '🕯️', 'Lettering & Kalligrafie': '✒️', Aquarell: '🎨', 'Häkeln': '🧶', Sticken: '🪡', 'Analoge Fotografie': '🎞️',
  Gitarre: '🎸', 'Klavier & Keyboard': '🎹', Singen: '🎤', 'DJ & Musik produzieren': '🎧', 'Vinyl & Plattensammeln': '💿', 'Konzerte & Festivals': '🎪',
  Schlagzeug: '🥁', 'Bullet Journal': '📓', 'Sauna & Spa': '🧖', 'Guter Schlaf': '😴', Hautpflege: '🧴', 'Make-up': '💄', 'Nachhaltigkeit & Zero Waste': '♻️',
  'Wohnen & Einrichten': '🛋️', Hunde: '🐶', Katzen: '🐱', Sneaker: '👟', Schmuck: '💍', Uhren: '⌚', 'Vintage & Second Hand': '🧥', 'Neu-Eltern': '🍼',
  'Krimis & Thriller': '🕵️', 'Fantasy & Science-Fiction': '🐉', 'Comics & Graphic Novels': '🦸', 'Hörbücher & Podcasts': '🎧', 'Sachbücher': '📖',
  'Städtereisen': '🏙️', 'Roadtrips & Vanlife': '🚐', Backpacking: '🎒', 'Museen & Ausstellungen': '🖼️', 'Oper & Klassik': '🎻', Musicals: '🎭',
  'Stand-up & Kabarett': '🎙️', 'Harry Potter': '🪄', 'Star Wars': '🌌', 'Marvel & Superhelden': '🦸', Disney: '🏰', Horror: '🎃',
};
function giftEmoji(title, hobby) {
  const t = String(title || '');
  for (const [re, e] of RULES) if (re.test(t)) return e;
  return HOBBY[hobby] || '🎁';
}
window.giftEmoji = giftEmoji;
window.GIFT_EMOJI_RULES = RULES.length;
})();
