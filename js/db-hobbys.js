/* Wishes – Hobby-Baum und Ideen-Erweiterung
   Ergänzt window.GIFTMIND_DB (db.js) um Unterhobbys mit Eltern-Hobby (z. B. Smarthome › Technik)
   und rund 750 weitere Geschenkideen. Wird nach db.js und vor engine.js geladen.

   Format je Hobby: [Name, Eltern-Hobby oder '', Thema, „weil sie …“, verwandte Suchwörter, Ideen]
   Idee: 'Titel;Preis' oder 'Titel;Preis;Suchbegriff'. Ein * vor dem Titel markiert ein Erlebnis. */
(function () {
'use strict';
const DB = window.GIFTMIND_DB;

/* Eltern bestehender Hobbys: macht aus der flachen Liste einen Baum */
const PARENT = {
  Smarthome: 'Technik', Programmieren: 'Technik',
  Fitness: 'Sport', Laufen: 'Sport', Yoga: 'Sport', Radfahren: 'Sport', Klettern: 'Sport', 'Fußball': 'Sport', Golf: 'Sport',
  Wintersport: 'Sport', Wassersport: 'Sport', Tanzen: 'Sport', Reiten: 'Sport',
  Wandern: 'Outdoor & Natur', Camping: 'Outdoor & Natur', Angeln: 'Outdoor & Natur',
  Backen: 'Kochen', Grillen: 'Kochen',
  'Meditation & Achtsamkeit': 'Wellness', 'Beauty & Kosmetik': 'Wellness',
  Zimmerpflanzen: 'Garten',
  'Malen & Zeichnen': 'Kunst', 'Töpfern': 'Kunst',
  'Anime & Manga': 'Filme & Serien',
  Astronomie: 'Wissenschaft & Experimente',
};

const T = { tech: 'Technik & Spiele', sport: 'Sport & Draußen', gen: 'Genuss', kreativ: 'Kreativ', home: 'Zuhause & Wohlfühlen', kultur: 'Kultur & Lernen', kids: 'Kinder & Teens' };

const HOBBYS = [
  /* ---------- Technik & Spiele ---------- */
  ['3D-Druck', 'Technik', T.tech, 'gerne 3D druckt', 'drucker filament basteln maker technik', [
    'Filament-Set in vielen Farben;25;PLA Filament Set', 'Filamenttrockner;45', 'Werkzeugset zum Nachbearbeiten von 3D-Drucken;22;3D Druck Werkzeug Set',
    'Druckbett aus Federstahl;30;PEI Druckbett', 'Buch: 3D-Druck für Einsteiger;25;3D Druck Buch', 'Resin-Drucker für feine Details;199;Resin 3D Drucker',
    'Gehäuse für den 3D-Drucker;60;3D Drucker Gehäuse', 'Düsen-Set mit Reinigungsnadeln;12;3D Drucker Düsen Set', 'Seidenmatt-Filament in Gold;24;Silk PLA Gold',
  ]],
  ['Drohnen', 'Technik', T.tech, 'Drohnen fliegt', 'fliegen luftbilder kamera technik fpv', [
    'Mini-Drohne mit Kamera;99;Mini Drohne Kamera', 'Ersatzakku für die Drohne;45;Drohne Akku', 'Drohnen-Rucksack;55;Drohnen Rucksack',
    'ND-Filter-Set für Drohnen;35;Drohne ND Filter', 'Landeplatz für Drohnen;18;Drohnen Landeplatz', 'Buch: Luftbildfotografie;29;Drohnenfotografie Buch',
    '*Drohnen-Führerschein-Kurs;79;Drohnenführerschein', 'FPV-Brille für Einsteiger;89;FPV Brille', 'Propeller-Ersatzset;15;Drohne Propeller Set',
  ]],
  ['Audio & HiFi', 'Technik', T.tech, 'guten Klang liebt', 'musik lautsprecher kopfhoerer klang hifi', [
    'Over-Ear-Kopfhörer mit Noise Cancelling;149;Noise Cancelling Kopfhörer', 'Kopfhörer-Ständer aus Holz;25;Kopfhörer Ständer Holz', 'Kopfhörerverstärker;79;Kopfhörerverstärker DAC',
    'Bluetooth-Empfänger für die alte Anlage;29;Bluetooth Audio Receiver', 'Regallautsprecher-Paar;149;Regallautsprecher', 'Hochwertiges Lautsprecherkabel;30;Lautsprecherkabel',
    'Smarter Lautsprecher für mehrere Räume;119;Multiroom Lautsprecher', 'In-Ear-Kopfhörer mit Etui;69;In Ear Kopfhörer Bluetooth', 'Akustik-Absorber für den Hörraum;40;Akustikpaneele',
  ]],
  ['Gadgets', 'Technik', T.tech, 'Gadgets liebt', 'technik spielerei elektronik nerd', [
    'Schlüsselfinder-Tracker;30;Bluetooth Tracker', 'Smarte Trinkflasche mit Erinnerung;45;Smarte Trinkflasche', 'Mini-Beamer fürs Handy;79;Mini Beamer',
    'Kabelloses Ladepad für drei Geräte;39;3 in 1 Ladestation', 'Taschenlampe mit Powerbank;25;Taschenlampe Powerbank', 'Levitierende Glühbirne;60;Schwebende Lampe',
    'Digitales Multitool;35;Multitool', 'Tragbarer Handy-Drucker;69;Mini Fotodrucker Handy', 'Smartring zum Schlaf-Tracken;249;Smart Ring',
    'Elektrischer Flaschenöffner;25;Elektrischer Flaschenöffner',
  ]],
  ['Elektronik basteln', 'Technik', T.tech, 'gerne Elektronik bastelt', 'arduino raspberry loeten maker technik', [
    'Raspberry Pi Starter-Kit;89;Raspberry Pi Starter Kit', 'Arduino-Starterset mit Projektbuch;45;Arduino Starter Kit', 'Lötstation mit Temperaturregelung;59;Lötstation',
    'Sensor-Set für Mikrocontroller;25;Sensor Kit Arduino', 'Multimeter;35;Digitalmultimeter', 'Helfende Hand mit Lupe und Licht;25;Lötlupe Dritte Hand',
    'Sortimentskasten mit Bauteilen;22;Elektronik Bauteile Set', 'Buch: Elektronik für Maker;30;Elektronik Buch Maker', 'LED-Matrix-Bausatz;20;LED Matrix Bausatz',
  ]],
  ['PC-Gaming', 'Gaming', T.tech, 'am PC zockt', 'computer spiele zocken pc tastatur maus', [
    'Mechanische Gaming-Tastatur;79;Mechanische Gaming Tastatur', 'Kabellose Gaming-Maus;59;Gaming Maus kabellos', 'XXL-Mauspad;20;XXL Mauspad',
    'Gaming-Headset;69;Gaming Headset', 'Steam-Guthaben;25;Steam Guthabenkarte', 'Monitorlicht-Leiste;39;Monitor Lightbar',
    'Ergonomisches Sitzkissen für den Gaming-Stuhl;35;Sitzkissen Gaming', 'Mikrofon für Streams;59;USB Mikrofon Streaming', 'RGB-Lüfter-Set;40;RGB Lüfter',
  ]],
  ['Konsolenspiele', 'Gaming', T.tech, 'an der Konsole zockt', 'playstation xbox switch konsole spiele', [
    'Zweiter Controller;65;Controller', 'Ladestation für Controller;25;Controller Ladestation', 'Neues Spiel für die Konsole;60;Konsolenspiel',
    'Guthabenkarte für den Konsolen-Store;25;PlayStation Store Guthaben', 'Tragetasche für die Switch;20;Switch Tasche', 'Lenkrad für Rennspiele;99;Gaming Lenkrad',
    'Headset für die Konsole;59;Konsolen Headset', 'Halterung für Controller an der Wand;18;Controller Halterung', 'Jahresabo Online-Spielen;60;PlayStation Plus',
  ]],
  ['Retro-Gaming', 'Gaming', T.tech, 'Retro-Spiele liebt', 'retro konsole klassiker pixel arcade', [
    'Mini-Konsole mit Klassikern;79;Retro Mini Konsole', 'Arcade-Automat für den Tisch;149;Arcade Automat Tisch', 'Handheld-Retro-Konsole;69;Retro Handheld',
    'Buch: Geschichte der Videospiele;30;Videospiele Geschichte Buch', 'Pixel-Art-Lampe;35;Pixel Lampe', 'Retro-Controller für PC und Handy;25;Retro Controller USB',
    'Poster mit Konsolen-Klassikern;20;Retro Konsolen Poster', 'Kartenspiel im Pixel-Look;15;Retro Gaming Kartenspiel',
  ]],
  ['VR', 'Gaming', T.tech, 'in virtuelle Welten abtaucht', 'virtual reality brille spiele technik', [
    'VR-Brille;329;VR Brille', 'Bequemes Kopfband für die VR-Brille;35;VR Kopfband', 'Linsenschutz für die VR-Brille;15;VR Linsenschutz',
    'Ladestation für VR-Controller;30;VR Ladestation', 'Guthaben für VR-Spiele;25;Meta Quest Guthaben', '*VR-Escape-Room für zwei;59;virtual reality',
    'Tragetasche für die VR-Brille;30;VR Brille Tasche', 'Gesichtspolster aus Silikon;15;VR Gesichtspolster',
  ]],
  ['Puzzles', 'Brettspiele', T.tech, 'gerne puzzelt', 'puzzle geduld spiele entspannung', [
    'Puzzle mit 1000 Teilen und Kunstmotiv;20;Puzzle 1000 Teile Kunst', 'Holzpuzzle mit Figurenteilen;35;Holzpuzzle Erwachsene', 'Puzzlematte zum Aufrollen;20;Puzzlematte',
    'Puzzlebrett mit Sortierschubladen;45;Puzzle Brett Schubladen', 'Fotopuzzle mit eigenem Bild;30;Fotopuzzle', '3D-Puzzle eines Bauwerks;30;3D Puzzle',
    'Mystery-Puzzle mit Krimirätsel;22;Krimi Puzzle', 'Puzzlekleber zum Aufhängen;8;Puzzlekleber', 'Puzzle mit 3000 Teilen;30;Puzzle 3000 Teile',
  ]],
  ['Rätsel & Escape-Spiele', 'Brettspiele', T.tech, 'gerne rätselt', 'raetsel escape knobeln krimi denken', [
    'Escape-Spiel für zu Hause;15;Exit Spiel', 'Rätselbox mit Geheimfach;25;Rätselbox', 'Knobelspiel-Set aus Metall;18;Metall Knobelspiele',
    'Krimi-Fallakte zum Lösen;25;Krimi Fallakte', 'Adventskalender mit Rätseln;25;Escape Adventskalender', '*Escape-Room-Gutschein;79;escape room',
    'Buch mit Logikrätseln;12;Logikrätsel Buch', 'Krimidinner-Spiel für zu Hause;30;Krimidinner Spiel',
  ]],
  ['Kartenspiele', 'Brettspiele', T.tech, 'gerne Karten spielt', 'karten spieleabend familie freunde', [
    'Kartenspiel des Jahres;12;Kartenspiel des Jahres', 'Hochwertiges Pokerset im Koffer;45;Pokerkoffer', 'Kartenmischmaschine;20;Kartenmischer',
    'Kartenhalter für Kinderhände und Senioren;10;Spielkartenhalter', 'Kooperatives Kartenspiel;15;kooperatives Kartenspiel', 'Personalisierte Spielkarten mit Fotos;25;Spielkarten mit Foto',
    'Skat- und Doppelkopf-Block mit Etui;15;Skatblock Etui', 'Partyspiel mit Wortkarten;20;Wortspiel Kartenspiel',
  ]],
  ['Pen & Paper', 'Brettspiele', T.tech, 'Pen-&-Paper spielt', 'rollenspiel dungeons wuerfel fantasy', [
    'Würfelset aus Metall;25;Metall Würfelset DnD', 'Würfelturm aus Holz;30;Würfelturm', 'Einsteigerbox für Fantasy-Rollenspiele;30;Rollenspiel Einsteigerbox',
    'Spielleiter-Schirm;20;Spielleiterschirm', 'Bemalbare Miniaturen;25;Miniaturen bemalen Fantasy', 'Spielmatte zum Abwischen;30;Battlemap',
    'Würfelschale aus Leder;20;Würfelschale', 'Notizbuch für Charaktere;15;Rollenspiel Notizbuch',
  ]],
  ['Schach', 'Brettspiele', T.tech, 'Schach spielt', 'schach strategie denken brettspiel', [
    'Schachspiel aus Holz;49;Schachspiel Holz', 'Schachuhr;30;Schachuhr', 'Reiseschach mit Magnetfiguren;20;Reiseschach magnetisch',
    'Elektronischer Schachcomputer;99;Schachcomputer', 'Buch: Schachtaktik verstehen;20;Schachtaktik Buch', 'Schachbrett-Tisch für draußen;35;Schachbrett Gartenspiel',
    'Schach-Poster mit berühmten Partien;20;Schach Poster', 'Glasschachspiel;35;Glas Schachspiel',
  ]],
  ['Modelleisenbahn', 'Lego & Modellbau', T.tech, 'eine Modellbahn hat', 'eisenbahn modellbau zug spur h0', [
    'Gebäude-Bausatz für die Anlage;30;Modellbahn Gebäude Bausatz H0', 'Landschafts-Set mit Bäumen;25;Modellbahn Bäume', 'Güterwagen für die Spur H0;35;Güterwagen H0',
    'LED-Beleuchtung für Modellhäuser;20;Modellbahn Beleuchtung', 'Figuren-Set für die Anlage;18;Modellbahn Figuren H0', 'Gleisreinigungswagen;45;Gleisreinigungswagen',
    'Buch: Anlagen planen und bauen;25;Modellbahn Anlagenbau Buch', 'Jahresabo Modellbahn-Magazin;60;Modelleisenbahn Zeitschrift',
  ]],
  ['RC-Modelle', 'Lego & Modellbau', T.tech, 'ferngesteuerte Modelle liebt', 'ferngesteuert rc auto boot flugzeug', [
    'Ferngesteuertes Geländeauto;69;RC Auto Offroad', 'Ferngesteuertes Boot;49;RC Boot', 'Ersatzakku-Set für RC-Autos;30;RC Akku',
    'Ladegerät für Modellakkus;45;Modellbau Ladegerät', 'Ferngesteuerter Bagger;59;RC Bagger', 'Werkzeugtasche für den Modellbau;25;RC Werkzeug Set',
    'Parcours-Set mit Rampen;25;RC Rampen', 'Ferngesteuerter Monstertruck;45;RC Monstertruck',
  ]],
  ['Motorrad', 'Autos & Motorrad', T.tech, 'Motorrad fährt', 'motorrad biker fahren touren', [
    'Kommunikationssystem für den Helm;99;Motorrad Headset', 'Handyhalterung fürs Motorrad;35;Motorrad Handyhalterung', 'Motorrad-Pflegeset;30;Motorrad Pflegeset',
    'Kettenspray und Reiniger;20;Kettenspray Motorrad', 'Funktionsunterwäsche für die Tour;45;Motorrad Funktionsunterwäsche', 'Tankrucksack;59;Tankrucksack',
    '*Motorrad-Sicherheitstraining;129;motorrad', 'Tourenbuch mit Motorradstrecken;20;Motorradtouren Buch', 'Visierreiniger-Set;12;Visierreiniger',
  ]],
  ['Oldtimer', 'Autos & Motorrad', T.tech, 'Oldtimer liebt', 'klassiker auto vintage autos schrauben', [
    'Bildband über Klassiker;35;Oldtimer Bildband', 'Modellauto eines Klassikers;35;Modellauto Oldtimer 1:18', 'Lederpflege für Autositze;20;Autoleder Pflege',
    'Retro-Fahrerhandschuhe;35;Autofahrerhandschuhe Leder', 'Autoabdeckung für die Garage;60;Autoabdeckung Innen', 'Kalender mit Oldtimer-Motiven;15;Oldtimer Kalender',
    '*Oldtimer-Tagesmiete;149;oldtimer fahren', 'Werkstatt-Blechschild;15;Blechschild Garage',
  ]],
  ['Wissenschaft & Experimente', '', T.tech, 'neugierig auf Wissenschaft ist', 'forschen experimente physik chemie wissen natur', [
    'Mikroskop für Einsteiger;79;Mikroskop', 'Experimentierkasten Chemie;35;Experimentierkasten Chemie', 'Buch: Physik verständlich erklärt;20;Physik Buch populär',
    'Kristallzucht-Set;18;Kristalle züchten', 'Lupe mit Licht für Naturfunde;15;Leuchtlupe', 'Wissenschafts-Magazin im Abo;50;Wissenschaftsmagazin Abo',
    'Newton-Pendel;20;Newton Pendel', 'Wetterstation;45;Wetterstation', 'Periodensystem als Poster;15;Periodensystem Poster',
  ]],

  /* ---------- Sport & Draußen ---------- */
  ['Outdoor & Natur', '', T.sport, 'gern draußen ist', 'natur draussen outdoor wald abenteuer', [
    'Outdoor-Taschenmesser;35;Outdoor Taschenmesser', 'Isolierte Trinkflasche;25;Thermoflasche', 'Stirnlampe;25;Stirnlampe',
    'Fernglas;79;Fernglas', 'Picknickdecke wasserdicht;25;Picknickdecke wasserdicht', 'Buch: Was blüht denn da?;15;Was blüht denn da',
    'Hängematte für unterwegs;30;Hängematte Outdoor', 'Erste-Hilfe-Set für Touren;20;Erste Hilfe Set Outdoor', 'Wetterfeste Outdoor-Jacke;99;Outdoor Jacke',
  ]],
  ['Bushcraft', 'Outdoor & Natur', T.sport, 'Bushcraft liebt', 'survival lagerfeuer wald messer outdoor', [
    'Feuerstahl;15;Feuerstahl', 'Bushcraft-Messer;59;Bushcraft Messer', 'Tarp;45;Tarp',
    'Kochset aus Edelstahl;30;Outdoor Kochset', 'Klappsäge;25;Klappsäge', 'Buch: Survival-Handbuch;20;Survival Handbuch',
    'Kuksa-Holzbecher;20;Kuksa', '*Survival-Kurs im Wald;99;survival', 'Paracord-Armband mit Werkzeug;15;Paracord Armband',
  ]],
  ['Vogelbeobachtung', 'Outdoor & Natur', T.sport, 'Vögel beobachtet', 'voegel natur garten fernglas tiere', [
    'Fernglas für Vogelbeobachtung;99;Fernglas Vogelbeobachtung', 'Vogelführer mit Stimmen;25;Vogelführer mit Vogelstimmen', 'Vogelhaus mit Kamera;99;Vogelhaus mit Kamera',
    'Nistkasten;25;Nistkasten', 'Futterstation für den Balkon;30;Vogelfutterstation Balkon', 'Insektenhotel;25;Insektenhotel',
    'Notizbuch für Beobachtungen;12;Naturtagebuch', 'Wasserbad für Vögel;30;Vogeltränke',
  ]],
  ['Geocaching', 'Outdoor & Natur', T.sport, 'Geocaching macht', 'schatzsuche gps draussen wandern', [
    'GPS-Gerät für Outdoor;149;GPS Gerät Outdoor', 'Geocaching-Starterset;20;Geocaching Starterset', 'Tauschgegenstände-Set;12;Geocaching Trackable',
    'UV-Taschenlampe für Nachtcaches;15;UV Taschenlampe', 'Teleskop-Greifer;15;Teleskop Greifer', 'Buch: Geocaching für Einsteiger;15;Geocaching Buch',
    'Wasserdichte Dosen für eigene Caches;15;Geocaching Dosen', 'Powerbank für lange Touren;30;Outdoor Powerbank',
  ]],
  ['Tennis & Padel', 'Sport', T.sport, 'Tennis oder Padel spielt', 'tennis padel schlaeger ball sport', [
    'Tennisbälle im Vorratspack;20;Tennisbälle', 'Padel-Schläger;79;Padel Schläger', 'Schlägertasche;45;Tennistasche',
    'Griffbänder-Set;12;Overgrip', 'Vibrationsdämpfer im Set;8;Vibrationsdämpfer Tennis', '*Probestunde beim Tennistrainer;40;tennis',
    'Schweißbänder und Stirnband;12;Schweißband Set', 'Ballkorb;35;Tennisball Korb',
  ]],
  ['Schwimmen', 'Sport', T.sport, 'gern schwimmt', 'schwimmbad wasser sport bahnen', [
    'Schwimmbrille mit Antibeschlag;20;Schwimmbrille', 'Wasserdichte Kopfhörer;99;Wasserdichte Kopfhörer Schwimmen', 'Mikrofaser-Handtuch;20;Mikrofaser Handtuch',
    'Schwimmtasche mit Nassfach;25;Schwimmtasche', 'Trainingsflossen;30;Kurzflossen Training', 'Badekappe aus Silikon;12;Silikon Badekappe',
    'Pull-Buoy und Paddles;20;Pull Buoy Paddles', 'Zehnerkarte fürs Schwimmbad;45;Schwimmbad Gutschein',
  ]],
  ['Kampfsport', 'Sport', T.sport, 'Kampfsport macht', 'boxen kampfkunst training sport fitness', [
    'Boxhandschuhe;45;Boxhandschuhe', 'Springseil mit Kugellager;15;Speed Rope', 'Bandagen;12;Boxbandagen',
    'Boxsack mit Ständer;99;Boxsack Standboxsack', 'Pratzen-Set;35;Boxpratzen', 'Sporttasche;40;Sporttasche',
    'Mundschutz;15;Mundschutz Kampfsport', '*Probetraining Boxen;30;boxen', 'Faszienrolle für die Regeneration;25;Faszienrolle',
  ]],
  ['Basketball', 'Sport', T.sport, 'Basketball spielt', 'basketball korb ball sport', [
    'Basketball für drinnen und draußen;30;Basketball', 'Basketballkorb für die Tür;25;Basketballkorb Tür', 'Ballpumpe mit Nadeln;10;Ballpumpe',
    'Trikot des Lieblingsteams;79;Basketball Trikot', 'Basketballschuhe;99;Basketballschuhe', 'Ballnetz für den Transport;10;Ballnetz',
    'Freiwurf-Trainingshilfe;25;Basketball Trainingshilfe', 'Mobiler Basketballkorb;129;Basketballkorb mobil',
  ]],
  ['Skaten', 'Sport', T.sport, 'skatet', 'skateboard inliner longboard rollen', [
    'Skateboard komplett;79;Skateboard Komplettboard', 'Longboard;99;Longboard', 'Protektoren-Set;30;Protektoren Set',
    'Skatehelm;40;Skatehelm', 'Inlineskates;99;Inline Skates', 'Rollen-Set zum Wechseln;30;Skateboard Rollen',
    'Skate-Tool;12;Skate Tool', 'Griptape mit Motiv;12;Griptape',
  ]],
  ['Mountainbike', 'Radfahren', T.sport, 'Mountainbike fährt', 'mtb trails fahrrad gelaende', [
    'MTB-Handschuhe;25;MTB Handschuhe', 'Trinkrucksack;45;Trinkrucksack', 'Fahrradbrille;30;Fahrradbrille',
    'Mini-Werkzeug mit Kettennieter;25;Fahrrad Multitool', 'Protektoren für Knie;45;MTB Knieschoner', 'Trail-Karte der Region;12;Mountainbike Karte',
    'Federgabel-Pumpe;30;Dämpferpumpe', 'Rahmenschutzfolie;20;Rahmenschutzfolie', 'Lenkergriffe ergonomisch;25;Ergonomische Griffe MTB',
  ]],
  ['Rennrad', 'Radfahren', T.sport, 'Rennrad fährt', 'rennrad strasse fahrrad training', [
    'Radcomputer mit GPS;149;Fahrradcomputer GPS', 'Leichte Radjacke;79;Radjacke Rennrad', 'Trikot mit Rückentaschen;45;Radtrikot',
    'Rollentrainer;199;Rollentrainer', 'Satteltasche mit Werkzeug;20;Satteltasche Rennrad', 'Rennrad-Lenkerband;20;Lenkerband',
    'Energie-Riegel im Probierpaket;20;Energieriegel Probierpaket', 'Kettenpflege-Set;25;Kettenpflege Set',
  ]],
  ['Surfen', 'Wassersport', T.sport, 'surft', 'surfen meer wellen strand wassersport', [
    'Surf-Poncho;45;Surf Poncho', 'Wachs und Wachskamm;10;Surfwachs', 'Wasserdichte Tasche;20;Dry Bag',
    'Surfboard-Leash;25;Surf Leash', 'Neoprenschuhe;30;Neoprenschuhe', 'Bildband über die schönsten Surfspots;35;Surfen Bildband',
    '*Surfkurs am Wochenende;149;surfen', 'Board-Tasche;69;Surfboard Bag',
  ]],
  ['Segeln', 'Wassersport', T.sport, 'segelt', 'segeln boot wind meer see', [
    'Segelhandschuhe;30;Segelhandschuhe', 'Seglermesser mit Marlspieker;35;Seglermesser', 'Knoten-Lernset;15;Knoten lernen Set',
    'Wasserdichte Uhr;79;Wasserdichte Uhr', 'Segeljacke;129;Segeljacke', 'Buch: Seemannschaft;40;Seemannschaft Buch',
    '*Segeltörn-Schnuppertag;99;segeln', 'Schwimmfähiger Schlüsselanhänger;8;Schlüsselanhänger schwimmend',
  ]],
  ['Tauchen', 'Wassersport', T.sport, 'taucht', 'tauchen meer unterwasser schnorcheln', [
    'Tauchermaske;45;Tauchermaske', 'Unterwasserkamera;99;Unterwasserkamera', 'Tauchlampe;49;Tauchlampe',
    'Logbuch für Tauchgänge;15;Taucher Logbuch', 'Schnorchelset;35;Schnorchelset', 'Neoprenhandschuhe;25;Neoprenhandschuhe',
    '*Schnuppertauchen;59;tauchen', 'Bildband: Wunder der Unterwasserwelt;35;Unterwasserwelt Bildband',
  ]],
  ['Bouldern', 'Klettern', T.sport, 'bouldert', 'klettern halle griffe sport', [
    'Kletterschuhe;99;Kletterschuhe', 'Chalkbag mit Chalk;20;Chalkbag', 'Bürsten-Set für Griffe;12;Boulderbürste',
    'Hangboard fürs Training zu Hause;69;Hangboard', 'Fingertape;8;Fingertape Klettern', 'Handcreme für Kletterer;12;Kletter Handcreme',
    '*Bouldern-Schnupperkurs;35;bouldern', 'Crashpad;149;Crashpad',
  ]],
  ['Pilates', 'Fitness', T.sport, 'Pilates macht', 'pilates fitness koerper training matte', [
    'Pilates-Ring;20;Pilates Ring', 'Rutschfeste Socken;12;Pilates Socken', 'Gymnastikball;20;Gymnastikball',
    'Fitnessbänder-Set;20;Fitnessbänder', 'Dicke Trainingsmatte;35;Trainingsmatte dick', 'Mini-Bälle für Pilates;10;Pilates Ball',
    '*Pilates-Probestunde;25;pilates', 'Buch: Pilates zu Hause;18;Pilates Buch',
  ]],
  ['Krafttraining', 'Fitness', T.sport, 'Kraftsport macht', 'gym fitness hanteln muskeln training', [
    'Verstellbare Kurzhanteln;99;Verstellbare Kurzhanteln', 'Kettlebell;35;Kettlebell', 'Klimmzugstange für den Türrahmen;30;Klimmzugstange',
    'Trainingshandschuhe;20;Trainingshandschuhe', 'Shaker und Proteinpulver-Probe;25;Protein Probierpaket', 'Trainingstagebuch;12;Trainingstagebuch',
    'Gewichthebergürtel;35;Gewichthebergürtel', 'Widerstandsbänder-Set;25;Widerstandsbänder',
  ]],
  ['Gemüse & Kräuter', 'Garten', T.sport, 'Gemüse anbaut', 'gemuese kraeuter garten ernten pflanzen', [
    'Hochbeet;99;Hochbeet', 'Saatgut-Set mit alten Sorten;20;Saatgut alte Sorten', 'Kräutergarten für die Fensterbank;25;Kräutergarten Set',
    'Anzuchtstation mit Licht;45;Anzuchtstation', 'Gartenhandschuhe;15;Gartenhandschuhe', 'Buch: Mischkultur im Gemüsebeet;20;Mischkultur Buch',
    'Komposter;60;Komposter', 'Pflanzschilder aus Schiefer;12;Pflanzschilder', 'Erntekorb aus Weide;25;Erntekorb',
  ]],
  ['Balkongarten', 'Garten', T.sport, 'den Balkon begrünt', 'balkon pflanzen blumen stadt garten', [
    'Vertikaler Pflanzgarten;35;Vertikaler Garten', 'Balkonkasten mit Bewässerung;30;Balkonkasten Wasserspeicher', 'Mini-Gewächshaus;45;Mini Gewächshaus Balkon',
    'Solar-Lichterkette;20;Solar Lichterkette', 'Balkontisch zum Einhängen;40;Balkon Hängetisch', 'Tomaten-Pflanzset;20;Tomaten Pflanzset',
    'Bienenfreundliche Saatmischung;8;Bienenwiese Saatgut', 'Gießkanne aus Zink;25;Gießkanne Zink',
  ]],

  /* ---------- Genuss ---------- */
  ['Vegan & vegetarisch', 'Kochen', T.gen, 'pflanzlich kocht', 'vegan vegetarisch kochen gemuese gesund', [
    'Vegan-Kochbuch;25;Vegan Kochbuch', 'Tofupresse;25;Tofupresse', 'Spiralschneider für Gemüse;20;Spiralschneider',
    'Nussmilchbeutel und Rezeptheft;12;Nussmilchbeutel', 'Gewürzset für die vegane Küche;25;Gewürzset vegan', 'Keimglas-Set;20;Sprossenglas',
    '*Veganer Kochkurs;79;kochkurs vegan', 'Hefeflocken und Feinkost-Paket;25;veganes Feinkost Paket',
  ]],
  ['Asiatisch kochen', 'Kochen', T.gen, 'gern asiatisch kocht', 'asiatisch wok sushi japan thai kochen', [
    'Wok aus Karbonstahl;45;Wok Karbonstahl', 'Sushi-Set zum Selbermachen;25;Sushi Set', 'Bambus-Dampfgarer;20;Bambus Dampfgarer',
    'Reiskocher;49;Reiskocher', 'Kochbuch Thailändische Küche;25;Thai Kochbuch', 'Hochwertige Essstäbchen im Set;20;Essstäbchen Set',
    'Gewürzpaket Asien;25;Asiatische Gewürze Set', '*Sushi-Kurs;79;sushi kurs', 'Ramen-Schalen-Set;30;Ramen Schüssel Set',
  ]],
  ['Italienisch kochen', 'Kochen', T.gen, 'gern italienisch kocht', 'italien pasta pizza kochen', [
    'Pizzastein;35;Pizzastein', 'Pasta-Trockenständer;20;Pasta Trockenständer', 'Ravioli-Ausstecher-Set;15;Ravioli Ausstecher',
    'Feinkostpaket aus Italien;45;Italienisches Feinkostpaket', 'Kochbuch: Echte italienische Küche;30;Italienisches Kochbuch', 'Parmesanreibe;15;Parmesan Reibe',
    'Pizzaofen für den Garten;199;Pizzaofen Outdoor', '*Italienischer Kochabend (Kurs);79;kochkurs italienisch', 'Pizzaschieber;25;Pizzaschieber',
  ]],
  ['Fermentieren & Einkochen', 'Kochen', T.gen, 'fermentiert und einkocht', 'fermentieren einkochen kimchi sauerteig vorrat', [
    'Fermentier-Set mit Gärdeckeln;30;Fermentier Set', 'Einkochtopf;79;Einkochtopf', 'Weckgläser-Set;25;Weckgläser',
    'Buch: Fermentieren;22;Fermentieren Buch', 'Kombucha-Starterset;30;Kombucha Set', 'Krauttopf aus Steingut;59;Gärtopf',
    'Etiketten für Gläser;10;Einmachetiketten', 'Trichter-Set fürs Einkochen;12;Einfülltrichter',
  ]],
  ['Brot backen', 'Backen', T.gen, 'Brot backt', 'brot sauerteig backen mehl', [
    'Gärkörbchen;20;Gärkörbchen', 'Gusseiserner Brottopf;59;Brotbacktopf Gusseisen', 'Brotbackbuch;25;Brotbackbuch',
    'Teigschaber und Bäckermesser;15;Bäckermesser', 'Sauerteig-Starterkultur;10;Sauerteig Starter', 'Brotkasten aus Holz;45;Brotkasten Holz',
    'Mehl-Probierset;20;Mehl Probierset', '*Brotbackkurs;69;brotbackkurs', 'Backstein für den Ofen;35;Backstein',
  ]],
  ['Torten & Patisserie', 'Backen', T.gen, 'Torten zaubert', 'torten kuchen verzieren patisserie backen', [
    'Drehteller zum Verzieren;20;Tortendrehteller', 'Spritztüllen-Set;20;Spritztüllen Set', 'Tortenring verstellbar;15;Tortenring',
    'Lebensmittelfarben-Set;15;Lebensmittelfarbe Set', 'Patisserie-Buch;35;Patisserie Buch', 'Silikonformen für Törtchen;20;Silikonformen',
    '*Tortendekorations-Kurs;79;tortenkurs', 'Tortenhaube;25;Tortenhaube',
  ]],
  ['BBQ & Smoker', 'Grillen', T.gen, 'smokt und grillt', 'bbq smoker grillen fleisch draussen', [
    'Räucherchips-Set;15;Räucherchips', 'Grillthermometer mit App;45;Grillthermometer Bluetooth', 'Pulled-Pork-Krallen;12;Pulled Pork Krallen',
    'BBQ-Rub-Set;20;BBQ Rub Set', 'Grillhandschuhe aus Leder;25;Grillhandschuhe', 'Smoker-Box für den Gasgrill;20;Smokerbox',
    'Buch: Low & Slow;30;BBQ Buch', '*Smoker-Kurs;99;grillkurs', 'Plancha-Platte;59;Plancha',
  ]],
  ['Espresso & Siebträger', 'Kaffee', T.gen, 'Espresso liebt', 'espresso siebtraeger barista kaffee', [
    'Tamper mit Holzgriff;30;Tamper', 'Abschlagbehälter;25;Abschlagbox', 'Milchkännchen für Latte Art;20;Milchkännchen',
    'Feinwaage mit Timer;30;Kaffeewaage', 'Espresso-Tassen-Set;30;Espressotassen Set', 'Bohnen aus kleiner Rösterei;18;Espressobohnen',
    'Elektrische Kaffeemühle;99;Kaffeemühle elektrisch', 'Reinigungsset für Siebträger;20;Siebträger Reinigung', 'Verteilwerkzeug für Kaffeemehl;20;WDT Tool',
  ]],
  ['Schokolade & Süßes', '', T.gen, 'Schokolade liebt', 'schokolade suess naschen pralinen', [
    'Schokoladen-Probierset;25;Schokolade Probierset', 'Trinkschokolade aus aller Welt;20;Trinkschokolade Set', 'Pralinen aus der Manufaktur;30;Pralinen',
    'Schokofondue-Set;25;Schokofondue', 'Buch: Schokolade selber machen;20;Schokolade selber machen Buch', 'Adventskalender mit Schokoladen;30;Schokolade Adventskalender',
    '*Schokoladen-Workshop;59;schokoladenkurs', 'Gefüllte Riesen-Tafel;15;Riesen Schokolade',
  ]],
  ['Käse & Feinkost', '', T.gen, 'Feinkost schätzt', 'kaese feinkost delikatessen genuss', [
    'Käsebrett mit Messern;35;Käsebrett Set', 'Käse-Probierpaket;35;Käse Probierpaket', 'Chutney-Set zum Käse;20;Chutney Set',
    'Trüffel-Feinkost-Set;35;Trüffel Set', 'Olivenöl-Probierset;32;Olivenöl Probierset', 'Raclette für zwei;35;Raclette für 2',
    'Feinkost-Korb;49;Feinkost Präsentkorb', '*Käse-Tasting;49;käse', 'Salz-Probierset;20;Salz Set',
  ]],

  /* ---------- Kreativ ---------- */
  ['Holzarbeiten', 'DIY & Handwerk', T.kreativ, 'mit Holz arbeitet', 'holz schnitzen schreinern werken', [
    'Schnitzmesser-Set;30;Schnitzmesser Set', 'Holzöl und Wachs;20;Holzöl', 'Japansäge;35;Japansäge',
    'Stechbeitel-Set;45;Stechbeitel Set', 'Buch: Holzverbindungen;25;Holzverbindungen Buch', 'Schraubzwingen-Set;30;Schraubzwingen',
    '*Workshop: Möbel selber bauen;149;Holzwerkstatt Kurs', 'Brandmalkolben;25;Brandmalkolben',
  ]],
  ['Werkstatt & Werkzeug', 'DIY & Handwerk', T.kreativ, 'gerne werkelt', 'werkzeug werkstatt heimwerken reparieren', [
    'Akkuschrauber;79;Akkuschrauber', 'Bit-Set im Koffer;25;Bit Set', 'Werkzeuggürtel;30;Werkzeuggürtel',
    'Laser-Entfernungsmesser;39;Laser Entfernungsmesser', 'Stirnlampe für die Werkstatt;25;Stirnlampe LED', 'Werkbank klappbar;79;Werkbank klappbar',
    'Multitool-Zange;45;Multitool Zange', 'Wandhalterung für Werkzeug;30;Lochwand Werkzeug',
  ]],
  ['Kerzen & Seife', 'DIY & Handwerk', T.kreativ, 'Kerzen und Seifen macht', 'kerzen seife basteln duft diy', [
    'Kerzengieß-Set;25;Kerzen gießen Set', 'Seife-Selbermachen-Set;25;Seife selber machen Set', 'Sojawachs;15;Sojawachs',
    'Silikonformen für Kerzen;15;Kerzenformen Silikon', 'Duftöle-Set;20;Duftöl Set', 'Holzdochte;10;Holzdochte',
    '*Kerzen-Workshop;45;kerzen workshop', 'Buch: Naturkosmetik selbst gemacht;18;Naturkosmetik Buch',
  ]],
  ['Lettering & Kalligrafie', 'Malen & Zeichnen', T.kreativ, 'schön schreibt', 'lettering schrift kalligrafie stifte', [
    'Brush-Pen-Set;20;Brush Pen Set', 'Kalligrafie-Set mit Feder;25;Kalligrafie Set', 'Übungsheft fürs Handlettering;12;Handlettering Übungsbuch',
    'Tusche-Set;15;Tusche', 'Lettering-Buch für Einsteiger;15;Handlettering Buch', 'Lichtpad zum Durchpausen;30;Leuchttisch A4',
    '*Kalligrafie-Workshop;59;kalligrafie', 'Papierblock für Brush-Lettering;12;Marker Papier',
  ]],
  ['Aquarell', 'Malen & Zeichnen', T.kreativ, 'mit Aquarell malt', 'aquarell malen farben pinsel kunst', [
    'Aquarellkasten;35;Aquarellkasten', 'Aquarellpapier-Block;20;Aquarellpapier', 'Pinsel-Set mit Wassertank;15;Wassertankpinsel',
    'Buch: Aquarell für Einsteiger;20;Aquarell Buch', 'Malpalette aus Porzellan;15;Malpalette Porzellan', 'Reise-Aquarellset;30;Aquarell Reiseset',
    '*Aquarell-Workshop;69;aquarell', 'Maskierflüssigkeit;10;Maskierflüssigkeit',
  ]],
  ['Häkeln', 'Nähen & Stricken', T.kreativ, 'häkelt', 'haekeln wolle garn amigurumi', [
    'Häkelnadel-Set mit Griff;20;Häkelnadel Set', 'Amigurumi-Set;20;Amigurumi Set', 'Buch: Häkeln für Einsteiger;15;Häkeln Buch',
    'Wollpaket in Wunschfarben;30;Wolle Set', 'Maschenmarkierer;8;Maschenmarkierer', 'Projekttasche für Handarbeit;25;Projekttasche Stricken',
    'Wollwickler;25;Wollwickler', 'Häkeldecken-Set;35;Häkeldecke Set',
  ]],
  ['Sticken', 'Nähen & Stricken', T.kreativ, 'stickt', 'sticken stickerei garn handarbeit', [
    'Stickset mit Motiv;20;Stickset', 'Stickrahmen-Set;12;Stickrahmen', 'Stickgarn in 100 Farben;20;Stickgarn Set',
    'Buch: Modernes Sticken;20;Sticken Buch', 'Nadel-Organizer;12;Nadelkissen', 'Stickvorlagen-Mappe;15;Stickvorlagen',
    'Lupenleuchte;35;Lupenleuchte', 'Kreuzstich-Set;20;Kreuzstich Set',
  ]],
  ['Analoge Fotografie', 'Fotografie', T.kreativ, 'analog fotografiert', 'analog film kamera dunkelkammer', [
    'Filmrollen im Vorratspack;30;Kleinbildfilm', 'Analoge Kamera aus zweiter Hand;79;Analoge Kamera', 'Entwicklungs-Gutschein fürs Fotolabor;25;Film entwickeln',
    'Negativ-Scanner;99;Negativscanner', 'Kameragurt aus Leder;25;Kameragurt Leder', 'Belichtungsmesser;35;Belichtungsmesser',
    'Sofortbildkamera;79;Sofortbildkamera', 'Fotoalbum mit Papierseiten;25;Fotoalbum',
  ]],
  ['Gitarre', 'Musik', T.kreativ, 'Gitarre spielt', 'gitarre musik saiten instrument', [
    'Saitensatz;12;Gitarrensaiten', 'Clip-Stimmgerät;12;Stimmgerät Clip', 'Kapodaster;15;Kapodaster',
    'Gitarrengurt mit Namen;25;Gitarrengurt', 'Gitarrenständer;20;Gitarrenständer', 'Plektren-Set aus Holz;10;Plektren Set',
    'Liederbuch für Gitarre;20;Liederbuch Gitarre', 'Kopfhörerverstärker für E-Gitarre;45;Gitarren Kopfhörerverstärker', 'Gitarren-Wandhalter;15;Gitarren Wandhalterung',
  ]],
  ['Klavier & Keyboard', 'Musik', T.kreativ, 'Klavier spielt', 'klavier keyboard piano noten', [
    'Notenbuch mit Lieblingssongs;20;Klavier Noten Pop', 'Klavierbank mit Stauraum;79;Klavierbank', 'Notenständer-Leuchte;20;Notenpultleuchte',
    'Metronom;20;Metronom', 'Kopfhörer für das E-Piano;45;Kopfhörer Klavier', 'Sustain-Pedal;25;Sustain Pedal',
    '*Probestunde Klavierunterricht;30;klavierunterricht', 'Staubschutzhülle fürs Keyboard;20;Keyboard Abdeckung',
  ]],
  ['Singen', 'Musik', T.kreativ, 'gern singt', 'singen karaoke chor stimme', [
    'Karaoke-Mikrofon;30;Karaoke Mikrofon', 'Buch: Stimmtraining;20;Stimmtraining Buch', 'Liederbuch;15;Liederbuch',
    'Hals-Pastillen und Tee-Set;15;Halstee', 'Mikrofon fürs Homestudio;79;Studiomikrofon', '*Gesangsunterricht Probestunde;40;gesangsunterricht',
    'Karaoke-Maschine;79;Karaoke Maschine', 'Notenmappe für den Chor;15;Chormappe',
  ]],
  ['DJ & Musik produzieren', 'Musik', T.kreativ, 'Musik produziert', 'dj produzieren beats studio elektronisch', [
    'DJ-Controller für Einsteiger;199;DJ Controller', 'MIDI-Keyboard;79;MIDI Keyboard', 'Studiokopfhörer;99;Studiokopfhörer',
    'Audio-Interface;99;Audio Interface', 'Pad-Controller für Beats;99;Pad Controller', 'Monitorboxen-Ständer;30;Lautsprecherständer Tisch',
    'Buch: Musik produzieren;30;Musikproduktion Buch', 'Schallschutz-Paneele;40;Akustikschaumstoff',
  ]],
  ['Vinyl & Plattensammeln', 'Musik', T.kreativ, 'Platten sammelt', 'vinyl schallplatten plattenspieler sammeln', [
    'Plattenspieler;149;Plattenspieler', 'Plattenbürste aus Karbon;15;Plattenbürste', 'Plattenständer aus Holz;35;Plattenständer',
    'Platteninnenhüllen;15;Innenhüllen Vinyl', 'Neue Platte der Lieblingsband;30;Vinyl', 'Plattenwaschmaschine;69;Plattenwaschmaschine',
    'Bilderrahmen für Plattencover;20;Schallplatten Bilderrahmen', 'Ersatznadel;35;Plattenspieler Nadel',
  ]],
  ['Konzerte & Festivals', 'Musik', T.kreativ, 'Konzerte liebt', 'konzert festival live musik tickets', [
    '*Konzertticket;60;Konzert', 'Ohrstöpsel für Konzerte;20;Konzert Ohrstöpsel', 'Festival-Rucksack;35;Festival Rucksack',
    'Wasserdichte Bauchtasche;20;Bauchtasche', 'Faltbarer Becher;10;Faltbecher', 'Poster der Lieblingsband;20;Band Poster',
    'Powerbank fürs Festival;30;Powerbank', 'Regenponcho;10;Regenponcho Festival', 'Rahmen für Konzerttickets;20;Ticket Bilderrahmen',
  ]],
  ['Schlagzeug', 'Musik', T.kreativ, 'Schlagzeug spielt', 'schlagzeug drums trommeln rhythmus', [
    'Drumsticks mit Gravur;20;Drumsticks', 'Übungspad;25;Übungspad', 'Stickhalter;15;Stick Halter',
    'In-Ear-Kopfhörer zum Schutz;79;In Ear Monitoring', 'Cajón;79;Cajon', 'Metronom für Drummer;30;Drum Metronom',
    'E-Drum-Kopfhörer;59;Kopfhörer E Drum', 'Buch: Grooves für Fortgeschrittene;20;Schlagzeug Buch',
  ]],
  ['Bullet Journal', 'Schreiben', T.kreativ, 'ein Journal führt', 'journal planer notizbuch stifte schreiben', [
    'Punktraster-Notizbuch;20;Bullet Journal', 'Fineliner-Set;15;Fineliner Set', 'Washi-Tape-Set;12;Washi Tape',
    'Schablonen-Set;12;Bullet Journal Schablonen', 'Buch: Bullet Journal kreativ;15;Bullet Journal Buch', 'Sticker-Set;10;Planer Sticker',
    'Stiftemappe;15;Stifterolle', 'Textmarker in Pastell;10;Textmarker Pastell',
  ]],

  /* ---------- Zuhause & Wohlfühlen ---------- */
  ['Sauna & Spa', 'Wellness', T.home, 'gern in die Sauna geht', 'sauna spa wellness entspannung baden', [
    'Saunatuch;30;Saunatuch', 'Sauna-Aufgussöle;20;Saunaaufguss Set', 'Saunahut aus Filz;20;Saunahut',
    'Bademantel;49;Bademantel', 'Badesalz-Set;20;Badesalz Set', 'Saunaschlappen;20;Badeschuhe',
    '*Thermenbesuch für zwei;69;therme für zwei', '*Private-Spa-Stunde;99;private spa',
  ]],
  ['Guter Schlaf', 'Wellness', T.home, 'Schlaf schätzt', 'schlafen bett ruhe entspannung', [
    'Seidenkissenbezug;35;Seidenkissenbezug', 'Schlafmaske aus Seide;20;Schlafmaske Seide', 'Gewichtsdecke;79;Gewichtsdecke',
    'Lichtwecker;59;Lichtwecker', 'Kissenspray;15;Kissenspray', 'Ergonomisches Kopfkissen;59;Nackenkissen',
    'Schlaftee-Set;15;Schlaftee', 'Kuschelige Bettsocken;12;Bettsocken',
  ]],
  ['Hautpflege', 'Beauty & Kosmetik', T.home, 'gern pflegt', 'hautpflege creme pflege skincare', [
    'Pflegeset aus der Naturkosmetik;35;Naturkosmetik Set', 'Gesichtsroller;20;Gesichtsroller', 'Tuchmasken-Set;15;Tuchmasken Set',
    'Lippenpflege-Set;12;Lippenpflege Set', 'Handcreme-Trio;15;Handcreme Set', 'Pflegeadventskalender;45;Beauty Adventskalender',
    '*Kosmetikbehandlung;69;kosmetik', 'Kosmetiktasche;20;Kosmetiktasche',
  ]],
  ['Make-up', 'Beauty & Kosmetik', T.home, 'gern Make-up trägt', 'make-up schminken beauty kosmetik', [
    'Pinsel-Set;30;Make up Pinsel Set', 'Lidschattenpalette;35;Lidschattenpalette', 'Beleuchteter Kosmetikspiegel;35;Kosmetikspiegel LED',
    'Make-up-Organizer;25;Make up Organizer', 'Abschminkpads zum Waschen;12;Abschminkpads waschbar', '*Make-up-Workshop;79;make-up kurs',
    'Lippenstift-Set;25;Lippenstift Set', 'Pinselreiniger;15;Pinselreiniger',
  ]],
  ['Nachhaltigkeit & Zero Waste', '', T.home, 'nachhaltig lebt', 'nachhaltig zero waste umwelt plastikfrei', [
    'Bienenwachstücher;15;Bienenwachstücher', 'Edelstahl-Brotdose;25;Edelstahl Brotdose', 'Seifenset ohne Plastik;20;Festes Shampoo Set',
    'Trinkhalme aus Edelstahl;10;Edelstahl Strohhalme', 'Wiederverwendbarer Kaffeebecher;20;Mehrweg Kaffeebecher', 'Gemüsenetze zum Einkaufen;12;Obstnetze',
    'Buch: Plastikfrei leben;15;Zero Waste Buch', 'Wurmkiste für die Wohnung;79;Wurmkiste', 'Baum-Patenschaft;30;Baumpatenschaft',
  ]],
  ['Wohnen & Einrichten', '', T.home, 'gern einrichtet', 'wohnen einrichten deko interior design zuhause', [
    'Duftkerze in Keramik;30;Duftkerze Keramik', 'Vase aus Steinzeug;35;Vase Steinzeug', 'Kuschelkissen aus Leinen;25;Kissenbezug Leinen',
    'Bildband Interior Design;40;Interior Design Buch', 'Tischleuchte;59;Tischleuchte', 'Wolldecke;49;Wolldecke',
    'Bilderleiste;30;Bilderleiste', 'Kunstdruck im Rahmen;45;Kunstdruck gerahmt', 'Tablett aus Holz;25;Tablett Holz',
  ]],
  ['Hunde', 'Haustiere', T.home, 'einen Hund hat', 'hund gassi tiere', [
    'Hundespielzeug zum Denken;20;Intelligenzspielzeug Hund', 'Hundebett;49;Hundebett', 'Leckerli-Beutel;15;Leckerli Beutel',
    'Leuchthalsband;20;Leuchthalsband Hund', 'Hundemantel;30;Hundemantel', 'Fotoshooting mit Hund;79;Hunde Fotoshooting',
    '*Hundeschule-Schnupperkurs;39;Hundeschule', 'Personalisierte Hundemarke;12;Hundemarke Gravur', 'Buch: Hundesprache verstehen;18;Hundesprache Buch',
  ]],
  ['Katzen', 'Haustiere', T.home, 'Katzen liebt', 'katze tiere kratzbaum', [
    'Kratzbaum;69;Kratzbaum', 'Katzenhöhle aus Filz;35;Katzenhöhle Filz', 'Katzenbrunnen;30;Katzenbrunnen',
    'Fummelbrett;20;Fummelbrett Katze', 'Fensterliege für Katzen;25;Katzen Fensterliege', 'Katzenminze-Spielzeug;10;Katzenminze Spielzeug',
    'Tierportrait vom Foto;45;Tierportrait vom Foto personalisiert', 'Buch: Katzen verstehen;18;Katzen Buch',
  ]],
  ['Sneaker', 'Mode', T.home, 'Sneaker sammelt', 'sneaker schuhe mode streetwear', [
    'Sneaker-Pflegeset;25;Sneaker Reinigungsset', 'Schuhbox mit Sichtfenster;35;Sneaker Box', 'Imprägnierspray;12;Imprägnierspray Schuhe',
    'Ersatzschnürsenkel in Farbe;10;Schnürsenkel farbig', 'Bildband über Sneaker-Kultur;35;Sneaker Buch', 'Schuhspanner aus Zedernholz;25;Schuhspanner Zedernholz',
    'Gutschein für Sneaker-Shop;50;Sneaker Gutschein', 'Knitterschutz für Sneaker;12;Sneaker Shields',
  ]],
  ['Schmuck', 'Mode', T.home, 'Schmuck liebt', 'schmuck ketten ringe ohrringe', [
    'Kette mit Gravur;39;Kette mit Gravur', 'Schmuckkästchen;25;Schmuckkästchen', 'Ohrringe aus Silber;35;Ohrringe Silber',
    'Ring mit Geburtsstein;45;Ring Geburtsstein', 'Armband zum Stapeln;25;Armband Set', 'Schmuck-Reiseetui;20;Schmuck Reiseetui',
    'Schmuck-Reinigungsset;12;Schmuckreiniger', '*Ring-Schmiedekurs für zwei;149;ringe schmieden',
  ]],
  ['Uhren', 'Mode', T.home, 'Uhren liebt', 'uhren armbanduhr mode technik', [
    'Uhrenbox;45;Uhrenbox', 'Wechselarmband aus Leder;30;Uhrenarmband Leder', 'Uhrenbeweger;79;Uhrenbeweger',
    'Reiseetui für Uhren;25;Uhren Reiseetui', 'Bildband über Armbanduhren;45;Armbanduhren Buch', 'Werkzeug zum Armbandwechsel;15;Federstegwerkzeug',
    'Automatikuhr;149;Automatikuhr', 'Smartwatch;149;Smartwatch',
  ]],
  ['Vintage & Second Hand', 'Mode', T.home, 'Vintage liebt', 'vintage second hand flohmarkt retro', [
    'Gutschein für einen Vintage-Laden;30;Vintage Shop Gutschein', 'Fusselrasierer;15;Fusselrasierer', 'Kleidersack für Lieblingsstücke;20;Kleidersack',
    'Buch: Mode-Ikonen der Jahrzehnte;30;Mode Geschichte Buch', 'Retro-Sonnenbrille;25;Retro Sonnenbrille', 'Stoffbeutel für den Flohmarkt;10;Stoffbeutel',
    'Nähset für kleine Reparaturen;15;Reisenähset', 'Vintage-Schmuckkästchen;30;Vintage Schmuckkästchen',
  ]],
  ['Neu-Eltern', '', T.home, 'gerade Eltern geworden ist', 'baby eltern familie geburt kind', [
    'Fotoalbum fürs erste Jahr;30;Babyalbum', 'Gipsabdruck-Set für Hand und Fuß;25;Gipsabdruck Baby', 'Kochbuch für Familien;20;Familienkochbuch',
    'Lieferdienst-Gutschein für die ersten Wochen;40;Essen Gutschein', 'Kuscheldecke mit Namen;35;Babydecke mit Namen', 'Tragetuch;49;Tragetuch',
    'Meilenstein-Karten;12;Meilensteinkarten Baby', 'Nachtlicht mit Dimmer;25;Nachtlicht Baby', 'Erinnerungsbox fürs Baby;30;Erinnerungsbox Baby',
  ]],

  /* ---------- Kultur & Lernen ---------- */
  ['Krimis & Thriller', 'Lesen', T.kultur, 'Krimis liebt', 'krimi thriller buecher spannung lesen', [
    'Krimi-Bestseller;15;Krimi Bestseller', 'Krimi-Adventskalender;25;Krimi Adventskalender', 'Hörbuch-Krimi;15;Krimi Hörbuch',
    'Krimi-Rätselbuch;12;Krimi Rätsel Buch', 'Lesezeichen mit Lupe;10;Lupen Lesezeichen', '*Krimidinner;69;krimidinner',
    'Signierte Ausgabe eines Krimis;30;signiertes Buch Krimi', 'Krimi-Abo mit monatlichem Buch;45;Krimi Buchabo',
  ]],
  ['Fantasy & Science-Fiction', 'Lesen', T.kultur, 'Fantasy liebt', 'fantasy science fiction buecher welten drachen', [
    'Fantasy-Saga im Schuber;49;Fantasy Schuber', 'Landkarte einer Fantasy-Welt als Poster;20;Fantasy Karte Poster', 'Sci-Fi-Klassiker in Sonderausgabe;25;Science Fiction Klassiker',
    'Buchstützen in Drachenform;30;Buchstützen Drache', 'Graphic Novel einer Fantasy-Reihe;20;Fantasy Graphic Novel', 'Lesekissen;35;Lesekissen',
    'Merch der Lieblingsreihe;25;Fantasy Merchandise', 'Hörbuch-Box;30;Fantasy Hörbuch',
  ]],
  ['Comics & Graphic Novels', 'Lesen', T.kultur, 'Comics liest', 'comics graphic novel zeichnen lesen', [
    'Graphic Novel des Jahres;25;Graphic Novel', 'Comic-Gesamtausgabe;40;Comic Gesamtausgabe', 'Schutzhüllen für Comics;15;Comic Schutzhüllen',
    'Kunstbuch über Comiczeichner;35;Comic Artbook', 'Gutschein für den Comicladen;25;Comic Gutschein', 'Poster einer Comicfigur;20;Comic Poster',
    'Buch: Comics zeichnen lernen;20;Comics zeichnen Buch', 'Comic-Abo;40;Comic Abo',
  ]],
  ['Hörbücher & Podcasts', 'Lesen', T.kultur, 'Hörbücher liebt', 'hoerbuch podcast hoeren audio', [
    'Hörbuch-Abo;30;Hörbuch Abo', 'Kabellose Kopfhörer;59;Bluetooth Kopfhörer', 'Schlafkopfhörer-Stirnband;20;Schlafkopfhörer',
    'Hörbuch-Box eines Klassikers;25;Hörbuch Klassiker', 'Lautsprecher für die Dusche;25;Duschlautsprecher', 'Mikrofon für den eigenen Podcast;79;Podcast Mikrofon',
    'Hörbuch-Gutschein;25;Hörbuch Gutschein', 'Kopfhörer-Etui;12;Kopfhörer Etui',
  ]],
  ['Sachbücher', 'Lesen', T.kultur, 'Sachbücher liest', 'sachbuch wissen lernen buecher', [
    'Sachbuch-Bestseller;25;Sachbuch Bestseller', 'Wissens-Bildband;35;Bildband Wissen', 'Buch über Psychologie;20;Psychologie Buch',
    'Buch über Philosophie für Einsteiger;20;Philosophie Buch', 'Lesejournal zum Ausfüllen;15;Lesetagebuch', 'E-Reader;119;E Reader',
    'Buchumschlag aus Leder;25;Buchhülle Leder', 'Leselampe mit Klemme;25;Leselampe Klemme',
  ]],
  ['Städtereisen', 'Reisen', T.kultur, 'Städte entdeckt', 'staedte reisen kultur sightseeing', [
    'Reiseführer der Wunschstadt;20;Reiseführer', 'Rubbel-Weltkarte;25;Rubbel Weltkarte', 'Kleiner Kabinenkoffer;79;Handgepäck Koffer',
    'Stadtplan als Poster;30;Stadtplan Poster', 'Reise-Organizer;20;Reise Organizer', '*Kurzurlaub für zwei;149;kurzurlaub für zwei',
    'Kompakte Reisekamera;149;Reisekamera', 'Reisetagebuch;15;Reisetagebuch',
  ]],
  ['Roadtrips & Vanlife', 'Reisen', T.kultur, 'mit dem Van unterwegs ist', 'roadtrip camper van reisen auto', [
    'Campingkocher;35;Campingkocher', 'Faltschüsseln-Set;20;Faltschüssel', 'Sonnensegel für den Bus;59;Sonnensegel Camper',
    'Stellplatzführer;20;Stellplatzführer', 'Kühlbox elektrisch;79;Kühlbox elektrisch', 'Klappstühle;45;Campingstuhl',
    'Lichterkette mit Akku;20;Lichterkette Akku', 'Roadtrip-Kartenspiel;12;Reisespiel Auto', 'Solar-Powerbank;40;Solar Powerbank',
  ]],
  ['Backpacking', 'Reisen', T.kultur, 'mit dem Rucksack reist', 'rucksack reisen backpacking abenteuer welt', [
    'Trekkingrucksack;99;Trekkingrucksack', 'Packwürfel-Set;20;Packwürfel', 'Reiseadapter weltweit;20;Reiseadapter',
    'Reisehandtuch;15;Reisehandtuch', 'Kopfkissen zum Aufblasen;15;Reisekissen', 'Wasserfilter-Flasche;35;Wasserfilter Flasche',
    'Geldgürtel;15;Geldgürtel', 'Reiseführer für die nächste Tour;20;Lonely Planet',
  ]],
  ['Museen & Ausstellungen', 'Theater & Kultur', T.kultur, 'gern ins Museum geht', 'museum ausstellung kunst kultur', [
    '*Museums-Jahreskarte;60;Museum', 'Katalog der aktuellen Ausstellung;35;Ausstellungskatalog', 'Kunstdruck eines Lieblingswerks;30;Kunstdruck',
    'Bildband über Museen der Welt;40;Museen Bildband', 'Notizbuch mit Kunstmotiv;15;Notizbuch Kunst', '*Museumsnacht-Tickets;25;Lange Nacht der Museen Tickets',
    'Tasche mit Gemäldemotiv;15;Kunst Tasche', '*Galerie-Führung für zwei;40;Galerie',
  ]],
  ['Oper & Klassik', 'Theater & Kultur', T.kultur, 'klassische Musik liebt', 'oper klassik orchester konzert musik', [
    '*Karten für ein Klassik-Konzert;70;Klassik', '*Opernkarten;90;oper', 'Box mit Opern-Einspielungen;30;Oper CD Box',
    'Opernglas;35;Opernglas', 'Buch: Klassik für Einsteiger;20;Klassik Buch', 'Plattenbox Klassik;45;Klassik Vinyl',
    'Biografie eines Komponisten;25;Komponist Biografie', 'Notenmotiv-Schal;25;Schal Noten',
  ]],
  ['Musicals', 'Theater & Kultur', T.kultur, 'Musicals liebt', 'musical buehne tanz gesang show', [
    '*Musical-Tickets;99;Musical', 'Soundtrack auf Vinyl;30;Musical Soundtrack Vinyl', 'Liederbuch mit Musical-Hits;20;Musical Songbook',
    'Musical-Poster;20;Musical Poster', 'Karaoke-Mikrofon;30;Karaoke Mikrofon', 'Buch über die Geschichte des Musicals;25;Musical Buch',
    '*Musical-Workshop;59;musical workshop', 'Rahmen für Eintrittskarten;20;Ticket Bilderrahmen',
  ]],
  ['Stand-up & Kabarett', 'Theater & Kultur', T.kultur, 'gern lacht', 'comedy kabarett humor lachen buehne', [
    '*Comedy-Tickets;45;Comedy', '*Kabarett-Abend;35;Kabarett', 'Buch eines Lieblingskomikers;20;Comedian Buch',
    'Humorvoller Abreißkalender;12;Lustiger Kalender', 'Partyspiel mit Wortwitz;20;Partyspiel lustig', '*Improtheater-Workshop;49;Improtheater Workshop',
    'Lustige Tasse;12;Lustige Tasse', 'Comedy-Hörbuch;15;Comedy Hörbuch',
  ]],
  ['Harry Potter', 'Filme & Serien', T.kultur, 'Harry Potter liebt', 'harry potter zauberer fantasy hogwarts', [
    'Illustrierte Ausgabe eines Harry-Potter-Bandes;40;Harry Potter illustrierte Ausgabe', 'Zauberstab-Replik;35;Zauberstab', 'Hogwarts-Schal im Hauslook;25;Harry Potter Schal',
    'Harry-Potter-Kochbuch;25;Harry Potter Kochbuch', 'LEGO-Set aus der Zauberwelt;49;LEGO Harry Potter', 'Kartenspiel aus der Zauberwelt;20;Harry Potter Spiel',
    'Tasse mit Hauswappen;15;Harry Potter Tasse', 'Adventskalender aus der Zauberwelt;30;Harry Potter Adventskalender',
  ]],
  ['Star Wars', 'Filme & Serien', T.kultur, 'Star Wars liebt', 'star wars weltraum science fiction film', [
    'LEGO-Raumschiff;69;LEGO Star Wars', 'Lichtschwert mit Sound;49;Lichtschwert', 'Bildband zur Saga;40;Star Wars Bildband',
    'Star-Wars-Kochbuch;20;Star Wars Kochbuch', 'Hoodie mit Motiv;45;Star Wars Hoodie', 'Brettspiel aus der Saga;40;Star Wars Brettspiel',
    'Figur zum Sammeln;30;Star Wars Figur', 'Wandlampe in Raumschiff-Form;35;Star Wars Lampe',
  ]],
  ['Marvel & Superhelden', 'Filme & Serien', T.kultur, 'Superhelden liebt', 'marvel superhelden comics filme', [
    'Sammelfigur eines Helden;30;Marvel Figur', 'LEGO-Set mit Superhelden;45;LEGO Marvel', 'Comic-Sammelband;30;Marvel Comic',
    'Kostüm-Hoodie;45;Superhelden Hoodie', 'Bildband zum Filmuniversum;40;Marvel Buch', 'Poster eines Helden;20;Superhelden Poster',
    'Brettspiel mit Superhelden;35;Marvel Brettspiel', 'Tasse mit Heldenlogo;15;Marvel Tasse',
  ]],
  ['Disney', 'Filme & Serien', T.kultur, 'Disney liebt', 'disney zeichentrick filme maerchen', [
    'Disney-Kochbuch;25;Disney Kochbuch', 'Plüschfigur des Lieblingscharakters;25;Disney Plüsch', 'Puzzle mit Disney-Motiv;20;Disney Puzzle',
    'Bildband zur Disney-Geschichte;40;Disney Buch', 'Schneekugel;30;Disney Schneekugel', 'Brettspiel mit Disney-Figuren;35;Disney Brettspiel',
    'Liederbuch mit Disney-Songs;20;Disney Songbook', 'Freizeitpark-Gutschein;45;freizeitpark',
  ]],
  ['Horror', 'Filme & Serien', T.kultur, 'Horror liebt', 'horror grusel film spannung halloween', [
    'Horror-Klassiker auf Blu-ray;30;Horror Blu-ray', 'Gruselroman-Klassiker;15;Horror Roman', 'Horror-Escape-Spiel;15;Horror Escape Spiel',
    'Poster eines Kultfilms;20;Horror Poster', 'Bildband über Horrorfilme;35;Horror Bildband', '*Gruselführung durch die Stadt;25;Gruselführung',
    'Kerze in Totenkopfform;15;Totenkopf Kerze', 'Horror-Kartenspiel;15;Horror Kartenspiel',
  ]],
  /* ---------- Ausbau 02.12.2026: Kinderwelt ---------- */
  ['Dinosaurier', '', T.kids, 'Dinosaurier liebt', 'dino urzeit fossilien kinder t-rex', [
    'Dino-Ausgrabungsset;15;Dino Ausgrabungsset', 'Dinosaurier-Figuren-Set;25;Dinosaurier Figuren Set', 'Ferngesteuerter Dinosaurier;35;Ferngesteuerter Dinosaurier',
    'Dino-Sachbuch mit Klappen;15;Dinosaurier Kinderbuch', 'Dino-Nachtlicht;20;Dinosaurier Nachtlicht', 'Dino-Puzzle mit 100 Teilen;12;Dinosaurier Puzzle Kinder',
    'Dino-Rucksack;25;Dinosaurier Rucksack Kinder', '*Besuch im Naturkundemuseum;15;Naturkundemuseum', 'Dino-Bettwäsche;30;Dinosaurier Bettwäsche',
    'Großer Dino-Spielteppich;39;Dinosaurier Spielteppich',
  ]],
  ['Einhörner & Fabelwesen', '', T.kids, 'Einhörner liebt', 'einhorn fee drache glitzer zauber kinder', [
    'Einhorn-Kuscheltier;20;Einhorn Kuscheltier', 'Einhorn-Bastelset;15;Einhorn Bastelset', 'Glitzer-Tattoos;8;Glitzer Tattoos Kinder',
    'Feen-Kostüm mit Flügeln;25;Feenflügel Kinder', 'Einhorn-Nachtlicht;20;Einhorn Nachtlicht', 'Kinderbuch mit Fabelwesen;14;Fabelwesen Kinderbuch',
    'Schmuck-Bastelset;18;Schmuck basteln Kinder', 'Einhorn-Bettwäsche;30;Einhorn Bettwäsche', 'Zauberstab mit Licht;12;Zauberstab Kinder Licht',
  ]],
  ['Weltraum & Planeten', 'Astronomie', T.kids, 'vom Weltall träumt', 'weltall rakete planeten astronaut sterne kinder', [
    'Sternenhimmel-Projektor;25;Sternenhimmel Projektor', 'Raketen-Bausatz;29;Rakete Bausatz Kinder', 'Leuchtsterne für die Zimmerdecke;10;Leuchtsterne Decke',
    'Kinder-Teleskop;59;Teleskop Kinder', 'Planeten-Mobile zum Bauen;20;Planeten Mobile', 'Sachbuch über das Weltall;15;Weltall Kinderbuch',
    'Astronauten-Kostüm;25;Astronaut Kostüm Kinder', '*Planetariumsbesuch für zwei;20;Planetarium', 'Globus mit Sternbildern;45;Leuchtglobus Kinder',
  ]],
  ['Fahrzeuge & Baustelle', '', T.kids, 'Bagger und Feuerwehr liebt', 'bagger feuerwehr traktor auto polizei kinder fahrzeuge', [
    'Spielzeug-Bagger zum Draufsitzen;39;Sitzbagger Kinder', 'Feuerwehrauto mit Licht und Ton;30;Feuerwehrauto Spielzeug', 'Ferngesteuertes Auto;35;Ferngesteuertes Auto Kinder',
    'Holz-Autorennbahn;35;Holz Rennbahn Kinder', 'Traktor mit Anhänger;29;Traktor Spielzeug Anhänger', 'Wimmelbuch Baustelle;14;Wimmelbuch Baustelle',
    'Feuerwehr-Kostüm;25;Feuerwehr Kostüm Kinder', 'Straßen-Spielteppich;25;Spielteppich Straße', 'Garage mit Aufzug;45;Spielzeug Parkhaus',
  ]],
  ['Pokémon', 'Anime & Manga', T.kids, 'Pokémon sammelt', 'pokemon sammelkarten pikachu kinder anime', [
    'Pokémon-Sammelkarten-Booster;6;Pokemon Booster deutsch', 'Pokémon-Top-Trainer-Box;55;Pokemon Top Trainer Box', 'Sammelalbum für Karten;20;Pokemon Sammelalbum',
    'Pikachu-Plüschfigur;20;Pikachu Plüsch', 'Pokémon-Figuren-Set;25;Pokemon Figuren Set', 'Pokémon-Lexikon;15;Pokemon Lexikon',
    'Pokémon-Adventskalender;30;Pokemon Adventskalender', 'Pokémon-Spiel für die Switch;50;Pokemon Switch Spiel', 'Kartenhüllen zum Schutz;8;Pokemon Kartenhüllen', 'Pokémon-Kochbuch für Kinder;15;Pokemon Kochbuch',
  ]],
  ['Minecraft', 'Gaming', T.kids, 'Minecraft liebt', 'minecraft gaming pixel bauen kinder', [
    'LEGO-Minecraft-Set;40;LEGO Minecraft', 'Minecraft-Handbuch;12;Minecraft Handbuch', 'Minecraft-Plüschfigur;18;Minecraft Plüsch',
    'Leuchtende Minecraft-Fackel;20;Minecraft Fackel Lampe', 'Minecraft-Kochbuch für Kinder;15;Minecraft Kochbuch', 'Minecraft-Hoodie;30;Minecraft Hoodie Kinder',
    'Minecraft-Brettspiel;30;Minecraft Brettspiel', 'Minecraft-Rucksack;25;Minecraft Rucksack', 'Pixel-Schwert aus Schaumstoff;15;Minecraft Schwert',
  ]],
  ['Hörspiele', '', T.kids, 'Hörspiele liebt', 'hoerspiel hoerbuch toniebox figuren kinder', [
    'Hörfigur für die Hörspielbox;17;Tonies Figur', 'Hörspielbox für Kinder;79;Toniebox Starterset', 'Kreativ-Hörfigur zum Selbstbespielen;15;Kreativ Tonie',
    'Hörspiel-Box mit Klassikern;20;Hörspiel Kinder CD Box', 'Kinderkopfhörer mit Lautstärkebegrenzung;20;Kinderkopfhörer', 'Regal für Hörfiguren;25;Tonie Regal',
    'Transporttasche für die Hörspielbox;20;Toniebox Tasche', 'Kinder-MP3-Player;40;MP3 Player Kinder',
  ]],
  ['Ritter & Piraten', '', T.kids, 'Ritter und Piraten liebt', 'ritter burg pirat schatz abenteuer kinder', [
    'Ritterburg aus Holz;59;Ritterburg Holz', 'Piratenschiff zum Spielen;49;Piratenschiff Spielzeug', 'Schaumstoff-Schwert mit Schild;20;Ritter Schwert Schild Kinder',
    'Schatzsuche-Set für den Kindergeburtstag;15;Schatzsuche Kinder', 'Piraten-Kostüm;25;Piratenkostüm Kinder', 'Wimmelbuch Ritterzeit;14;Wimmelbuch Ritter',
    'Fernrohr für kleine Kapitäne;12;Fernrohr Kinder', '*Besuch auf einer Burg mit Führung;12;Burg Führung Kinder',
  ]],
  ['Zaubertricks', '', T.kids, 'gerne zaubert', 'zaubern magie tricks zauberkasten show', [
    'Zauberkasten mit 150 Tricks;30;Zauberkasten', 'Zauberhut mit Umhang;20;Zauberer Kostüm Kinder', 'Kartentrick-Set;12;Zauberkarten Trick',
    'Buch: Zaubertricks für Kinder;12;Zaubertricks Buch Kinder', 'Zauberstab mit Trickfunktion;10;Zauberstab Trick', '*Zauberworkshop für Kinder;25;Zauberkurs Kinder',
    'Magische Würfel und Münzen;15;Zaubertrick Set Münzen',
  ]],
  ['Basteln', 'DIY & Handwerk', T.kids, 'gerne bastelt', 'basteln kleben schneiden papier kreativ kinder', [
    'Großes Bastelkoffer-Set;30;Bastelkoffer Kinder', 'Bügelperlen-Set;15;Bügelperlen Set', 'Window-Color-Set;15;Window Color Set',
    'Perlen zum Auffädeln;12;Perlen Set Kinder', 'Origami-Papier mit Anleitungen;10;Origami Kinder', 'Kinder-Heißklebepistole;15;Heißklebepistole Kinder',
    'Gips-Figuren zum Bemalen;15;Gipsfiguren bemalen', 'Freundschaftsband-Set;12;Freundschaftsbänder Set', 'Kinderschürze mit Ärmeln;12;Malschürze Kinder',
  ]],
  ['Slime & Knete', '', T.kids, 'gerne knetet', 'schleim slime knete kinetischer sand', [
    'Slime-Set zum Selbermachen;18;Slime Set', 'Kinetischer Sand mit Formen;20;Kinetischer Sand', 'Großes Knete-Set mit Werkzeug;20;Knete Set Kinder',
    'Leuchtschleim-Set;15;Glow Slime Set', 'Knet-Eismaschine;25;Knete Eismaschine', 'Sandtisch mit Deckel;35;Sandkasten Tisch Indoor',
  ]],
  ['Lernspiele', '', T.kids, 'gerne knobelt und lernt', 'lernen lernspiel mathe lesen schule kinder', [
    'Lernspiel für die Grundschule;20;Lernspiel Grundschule', 'Programmier-Roboter für Kinder;59;Programmieren Kinder Roboter', 'Logik-Spiel für Kinder;20;Logikspiel Kinder',
    'Erstes Lexikon für Kinder;15;Kinderlexikon', 'Weltkarte zum Puzzeln;20;Weltkarte Puzzle Kinder', 'Elektronik-Baukasten für Kinder;35;Elektronik Baukasten Kinder',
    'Kinder-Mikroskop;45;Mikroskop Kinder', 'Leselern-Stift mit Büchern;45;Lesestift Kinder', 'Rechenspiel mit Würfeln;12;Rechenspiel Kinder',
  ]],
  ['Draußen spielen', 'Outdoor & Natur', T.kids, 'am liebsten draußen spielt', 'draussen garten wald natur toben kinder', [
    'Entdecker-Rucksack mit Lupe;25;Entdecker Set Kinder', 'Kinder-Fernglas;20;Fernglas Kinder', 'Wasserbahn für den Garten;35;Wasserbahn Kinder',
    'Stelzen für Kinder;20;Stelzen Kinder', 'Seifenblasen-Maschine;20;Seifenblasenmaschine', 'Kinder-Schubkarre;25;Schubkarre Kinder',
    'Matschküche für den Garten;69;Matschküche', 'Insekten-Becherlupe;8;Becherlupe', 'Slackline für Kinder;35;Slackline Kinder',
  ]],
  ['Puppen & Rollenspiel', '', T.kids, 'gerne Rollenspiele spielt', 'puppe puppenhaus kaufladen spielkueche rollenspiel kinder', [
    'Kaufladen aus Holz;79;Kaufladen Holz', 'Spielküche;89;Spielküche Holz', 'Puppenhaus mit Möbeln;69;Puppenhaus Holz',
    'Babypuppe mit Zubehör;30;Babypuppe', 'Arztkoffer für Kinder;20;Arztkoffer Kinder', 'Spielgeld und Kasse;20;Spielkasse Kinder',
    'Verkleidungskiste;35;Verkleidung Kinder Set', 'Puppenwagen;45;Puppenwagen',
  ]],

  /* ---------- Teens und junge Leute ---------- */
  ['K-Pop', 'Musik', T.kids, 'K-Pop liebt', 'kpop korea musik band bts fan', [
    'Album der Lieblingsband;25;K-Pop Album', 'Lightstick der Lieblingsband;55;K-Pop Lightstick', 'Fotokarten-Sammelordner;15;Photocard Binder',
    'Korea-Snackbox;25;Korean Snack Box', 'Koreanisch-Lernbuch für Einsteiger;20;Koreanisch lernen', 'Hoodie im K-Pop-Stil;35;K-Pop Hoodie',
    'Korean-Skincare-Set;25;Korean Skincare Set', '*Tickets für ein K-Pop-Konzert;90;K-Pop',
  ]],
  ['Content Creation', 'Technik', T.tech, 'Videos dreht', 'youtube tiktok instagram video vlog streamen influencer', [
    'Ringlicht mit Handyhalter;25;Ringlicht Stativ', 'Ansteck-Mikrofon kabellos;45;Lavalier Mikrofon kabellos', 'Handy-Gimbal;79;Smartphone Gimbal',
    'Greenscreen faltbar;40;Green Screen faltbar', 'Action-Kamera;149;Action Cam 4K', 'Buch: Erfolgreich auf YouTube;20;YouTube Buch',
    'Tageslicht-Leuchten-Set;59;Softbox Set', 'Handy-Stativ mit Fernbedienung;20;Handy Stativ Fernbedienung', 'Webcam in 4K;99;Webcam 4K',
  ]],
  ['Festivals & Partys', 'Konzerte & Festivals', T.kultur, 'gerne feiert', 'party feiern festival tanzen freunde', [
    'Partyspiel für große Runden;20;Partyspiel', 'Bluetooth-Partylautsprecher;69;Party Lautsprecher Bluetooth', 'Lichterkette mit Musiksteuerung;25;LED Lichterkette Musik',
    'Bauchtasche für Festivals;20;Bauchtasche', 'Festival-Pocket-Chair;30;Festival Stuhl', 'Polaroid-Kamera für den Abend;79;Sofortbildkamera',
    'Glitzer-Set für Festivals;12;Festival Glitzer', 'Karaoke-Maschine;59;Karaoke Maschine',
  ]],

  /* ---------- Sport ---------- */
  ['Darts', 'Sport', T.sport, 'Darts spielt', 'dart dartscheibe pfeile kneipe wm', [
    'Steeldarts aus Tungsten;45;Steeldarts Tungsten', 'Sisal-Dartscheibe;45;Dartscheibe Sisal', 'Dart-Surround-Ring;25;Dart Surround',
    'Beleuchtung für die Dartscheibe;45;Dart Beleuchtung', 'Elektronische Dartscheibe;79;Elektronische Dartscheibe', 'Dart-Abwurflinie;12;Dart Abwurflinie',
    'Dart-Etui;20;Dart Etui', 'Dartkabinett aus Holz;69;Dartkabinett', 'Ersatz-Flights und Schäfte;12;Dart Flights Set',
    'Steel-Spitzen zum Wechseln;10;Dart Steel Spitzen', 'Spitzenschärfer für Steeldarts;8;Dart Spitzenschärfer', 'Kreidetafel für Spielstände;18;Dart Kreidetafel', 'Checkout-Tabelle als Poster;12;Dart Checkout Poster', 'Darts-Shirt mit Spruch;20;Darts T-Shirt',
    '*Tickets für ein Darts-Turnier;60;Darts',
  ]],
  ['Formel 1 & Motorsport', 'Autos & Motorrad', T.sport, 'Formel 1 schaut', 'formel 1 f1 rennen motorsport rennstrecke', [
    'Modellauto eines F1-Rennwagens;35;Formel 1 Modellauto', 'LEGO-Technic-Rennwagen;49;LEGO Technic Formel 1', 'Bildband über die Formel 1;40;Formel 1 Buch',
    'Teamkappe des Lieblingsteams;35;Formel 1 Cap', 'Rennstrecken-Poster;25;Rennstrecke Poster', 'Rennsport-Lenkrad für die Konsole;99;Gaming Lenkrad',
    '*Kartfahren mit Freunden;35;kartfahren', '*Rennwagen selbst fahren;149;rennwagen fahren', 'Biografie einer F1-Legende;22;Formel 1 Biografie',
  ]],
  ['Handball', 'Sport', T.sport, 'Handball spielt', 'handball verein halle bundesliga', [
    'Handball in Spielgröße;30;Handball Ball', 'Harzentferner und Haftmittel;15;Handball Harz', 'Hallenschuhe;89;Handballschuhe',
    'Sporttasche mit Schuhfach;40;Sporttasche Schuhfach', 'Trikot des Lieblingsvereins;70;Handball Trikot', '*Tickets für ein Handballspiel;35;Handball',
    'Kniebandage;20;Kniebandage Sport', 'Taktiktafel;20;Handball Taktiktafel',
  ]],
  ['Volleyball', 'Sport', T.sport, 'Volleyball spielt', 'volleyball beachvolleyball halle strand', [
    'Volleyball;30;Volleyball Ball', 'Beachvolleyball-Set mit Netz;69;Beachvolleyball Netz Set', 'Knieschoner für Volleyball;20;Volleyball Knieschoner',
    'Hallenschuhe für Volleyball;89;Volleyballschuhe', 'Ballpumpe;10;Ballpumpe', 'Sonnenbrille für Beachsport;30;Sport Sonnenbrille',
    'Sporttasche;35;Sporttasche', 'Fingertape;8;Fingertape',
  ]],
  ['Tischtennis', 'Sport', T.sport, 'Tischtennis spielt', 'tischtennis pingpong schlaeger platte', [
    'Tischtennisschläger für Fortgeschrittene;45;Tischtennisschläger', 'Tischtennisbälle 3 Sterne;12;Tischtennisbälle', 'Tischtennis-Netz für jeden Tisch;15;Tischtennisnetz ausziehbar',
    'Schlägerhülle;12;Tischtennis Schlägerhülle', 'Outdoor-Tischtennisplatte;299;Tischtennisplatte Outdoor', 'Ballroboter für das Training;79;Tischtennis Roboter',
    'Belagreiniger;8;Tischtennis Belagreiniger',
  ]],
  ['Triathlon', 'Sport', T.sport, 'Triathlon macht', 'triathlon schwimmen radfahren laufen ironman ausdauer', [
    'Neoprenanzug zum Schwimmen;179;Triathlon Neoprenanzug', 'GPS-Multisportuhr;249;Triathlon Uhr', 'Startnummernband;10;Startnummernband',
    'Wechselzonen-Rucksack;69;Triathlon Rucksack', 'Elastische Schnürsenkel;8;Schnellschnürsystem', 'Buch: Triathlon-Training;22;Triathlon Training Buch',
    'Trinksystem fürs Rad;30;Trinksystem Triathlon', 'Schwimmbrille mit Antibeschlag;20;Schwimmbrille', 'Massagepistole;79;Massagepistole',
  ]],
  ['Eishockey', 'Wintersport', T.sport, 'Eishockey liebt', 'eishockey eis schlittschuhe del puck', [
    'Trikot des Lieblingsteams;80;Eishockey Trikot', '*Tickets für ein Eishockeyspiel;35;Eishockey', 'Schlittschuh-Schleifset;20;Schlittschuh Schleifer',
    'Puck-Set für das Training;15;Eishockey Puck', 'Schläger für Streethockey;30;Streethockey Schläger', 'Eishockey-Tasche;69;Eishockey Tasche',
    'Fanschal;20;Eishockey Schal',
  ]],
  ['Kajak & Kanu', 'Wassersport', T.sport, 'paddelt', 'kajak kanu paddeln fluss see boot', [
    'Aufblasbares Kajak;199;Kajak aufblasbar', 'Wasserdichter Packsack;20;Packsack wasserdicht', 'Paddelhandschuhe;20;Paddelhandschuhe',
    'Schwimmweste;49;Schwimmweste Kajak', 'Handyhülle wasserdicht;12;Handyhülle wasserdicht', '*Kanutour für zwei;59;kanu',
    'Gewässerführer für Paddler;20;Kanuführer', 'Kajak-Sitzkissen;30;Kajak Sitz',
  ]],
  ['Crossfit & Functional', 'Fitness', T.sport, 'Crossfit macht', 'crossfit functional training wod calisthenics kettlebell', [
    'Kettlebell;40;Kettlebell', 'Springseil aus Stahl;20;Speed Rope', 'Klimmzugstange für den Türrahmen;30;Klimmzugstange',
    'Turnringe aus Holz;35;Turnringe Holz', 'Gewichtsweste;59;Gewichtsweste', 'Handschoner für Klimmzüge;20;Grips Crossfit',
    'Faszienrolle;25;Faszienrolle', 'Parallettes;40;Parallettes', 'Trainingsschuhe für Functional;99;Crossfit Schuhe',
  ]],
  ['Billard', 'Sport', T.sport, 'Billard spielt', 'billard queue pool kneipe kugeln', [
    'Eigenes Queue im Koffer;89;Billard Queue', 'Queue-Tasche;30;Queue Tasche', 'Billard-Kreide-Set;8;Billard Kreide',
    'Billard-Handschuh;10;Billard Handschuh', 'Mini-Billardtisch;99;Billardtisch klein', 'Buch: Billard-Technik;20;Billard Buch',
    'Queue-Ständer für die Wand;35;Queue Halter',
  ]],

  /* ---------- Draußen ---------- */
  ['Pilze sammeln', 'Outdoor & Natur', T.sport, 'Pilze sammelt', 'pilze wald sammeln natur kochen', [
    'Pilzmesser mit Bürste;15;Pilzmesser', 'Pilzkorb aus Weide;25;Pilzkorb', 'Pilzbestimmungsbuch;20;Pilze Bestimmungsbuch',
    'Pilzzuchtset für Zuhause;20;Pilzzucht Set', 'Dörrautomat;59;Dörrautomat', 'Pilz-Kochbuch;20;Pilze Kochbuch',
    'Lupe für unterwegs;12;Einschlaglupe', '*Pilzwanderung mit Experten;35;Pilzwanderung',
  ]],
  ['Imkern', 'Garten', T.sport, 'Bienen hält', 'bienen imker honig garten natur', [
    'Imker-Schutzjacke;45;Imkerjacke', 'Stockmeißel;12;Stockmeißel', 'Honiggläser mit Etiketten;25;Honiggläser',
    'Buch: Imkern für Einsteiger;20;Imkern Buch', 'Bienenwachs-Kerzen-Set;20;Bienenwachskerzen', 'Smoker für Imker;30;Imker Smoker',
    'Wildbienen-Nisthilfe;30;Wildbienenhotel', '*Imker-Schnupperkurs;49;imkerkurs',
  ]],
  ['Jagd & Natur', 'Outdoor & Natur', T.sport, 'auf die Jagd geht', 'jagd jaeger hochsitz wild natur revier', [
    'Fernglas für die Dämmerung;199;Fernglas 8x56', 'Wildkamera;79;Wildkamera', 'Sitzkissen für den Hochsitz;25;Jagd Sitzkissen',
    'Wild-Kochbuch;25;Wild Kochbuch', 'Thermoskanne aus Edelstahl;30;Thermoskanne Edelstahl', 'Rucksack mit Sitz;69;Jagdrucksack',
    'Stirnlampe mit Rotlicht;30;Stirnlampe Rotlicht', 'Handwärmer zum Aufladen;22;Handwärmer elektrisch',
  ]],

  /* ---------- Genuss ---------- */
  ['Pizza backen', 'Italienisch kochen', T.gen, 'Pizza liebt', 'pizza pizzaofen neapel teig italien', [
    'Pizzaofen für den Garten;249;Pizzaofen Outdoor', 'Pizzastein & Schieber-Set;45;Pizzastein Schieber Set', 'Pizzaschieber aus Aluminium;25;Pizzaschieber',
    'Pizzaschneider-Wiegemesser;20;Pizza Wiegemesser', 'Pizzamehl Tipo 00;12;Pizzamehl Tipo 00', 'Teigbox für Pizzaballen;30;Pizzateig Box',
    'Infrarot-Thermometer;25;Infrarot Thermometer', 'Buch: Die perfekte Pizza;25;Pizza Buch', '*Pizzakurs;59;pizzakurs',
  ]],
  ['Sushi', 'Asiatisch kochen', T.gen, 'Sushi liebt', 'sushi japan reis fisch maki', [
    'Sushi-Set zum Selbermachen;25;Sushi Set', 'Sushi-Messer;45;Sushi Messer', 'Essstäbchen-Set aus Holz;15;Essstäbchen Set',
    'Sushi-Geschirr für zwei;35;Sushi Geschirr Set', 'Sushi-Kochbuch;20;Sushi Buch', 'Reiskocher;49;Reiskocher',
    '*Sushi-Kurs;79;sushi kurs', 'Sojasaucen-Schälchen;15;Sojasoßen Schälchen',
  ]],
  ['Scharf essen & Chili', 'Kochen', T.gen, 'es gern scharf mag', 'chili scharf hot sauce schaerfe pfeffer', [
    'Hot-Sauce-Probierset;25;Hot Sauce Set', 'Chili-Anzuchtset;15;Chili Anzucht Set', 'Chili-Gewürz-Set aus aller Welt;20;Chili Gewürze Set',
    'Chili-Kochbuch;20;Chili Kochbuch', 'Chili-Mühle;20;Chili Mühle', 'Chili-Adventskalender;30;Chili Adventskalender',
    'Hot-Sauce-Selbermach-Set;25;Hot Sauce selber machen', 'Getrocknete Chili-Raritäten;15;Chili getrocknet',
  ]],
  ['Rum', 'Whisky & Gin', T.gen, 'guten Rum schätzt', 'rum karibik spirituosen tasting', [
    'Rum-Tasting-Set;35;Rum Tasting Set', 'Rum-Gläser im Set;25;Rum Gläser', 'Buch über Rum;25;Rum Buch',
    'Rum-Adventskalender;65;Rum Adventskalender', 'Karaffe mit Gravur;35;Karaffe Gravur', 'Eiswürfelform für XXL-Kugeln;12;Eiskugel Form',
  ]],
  ['Sekt & Champagner', 'Wein', T.gen, 'gerne anstößt', 'sekt champagner prosecco crémant anstossen', [
    'Champagnergläser-Set;35;Champagnergläser', 'Sektkühler;30;Sektkühler', 'Sektflaschen-Verschluss;12;Sektverschluss',
    'Buch über Champagner;30;Champagner Buch', 'Champagnersäbel;49;Champagnersäbel', 'Gravierte Sektgläser für zwei;30;Sektgläser Gravur',
  ]],
  ['Gesund essen', 'Kochen', T.gen, 'sich gesund ernährt', 'gesund ernaehrung mealprep smoothie protein clean eating', [
    'Hochleistungsmixer;89;Standmixer', 'Meal-Prep-Dosen aus Glas;30;Meal Prep Glas', 'Gesundes Kochbuch;25;Gesund kochen Buch',
    'Smoothie-Maker to go;35;Smoothie Maker', 'Sprossenglas-Set;20;Sprossenglas', 'Dampfgarer;59;Dampfgarer',
    'Digitale Küchenwaage;15;Küchenwaage', 'Heißluftfritteuse;79;Heißluftfritteuse',
  ]],
  ['Eis & Desserts', 'Schokolade & Süßes', T.gen, 'Desserts liebt', 'eis eismaschine dessert nachtisch suess', [
    'Eismaschine mit Kompressor;199;Eismaschine Kompressor', 'Eisportionierer;12;Eisportionierer', 'Eis-Rezeptbuch;20;Eis Rezeptbuch',
    'Crème-brûlée-Set mit Brenner;30;Creme Brulee Set', 'Dessertgläser-Set;25;Dessertgläser', 'Waffeleisen;35;Waffeleisen',
  ]],

  /* ---------- Kreativ ---------- */
  ['Diamond Painting', 'Basteln', T.kreativ, 'Diamond Painting macht', 'diamond painting diamant malen steine glitzer', [
    'Diamond-Painting-Set mit Motiv;20;Diamond Painting Set', 'Diamond Painting mit eigenem Foto;30;Diamond Painting eigenes Foto', 'Leuchttisch A4;25;Diamond Painting Leuchttisch',
    'Sortierbox für Steine;15;Diamond Painting Box', 'Zubehör-Set mit Stiften;12;Diamond Painting Zubehör', 'Bilderrahmen für fertige Bilder;20;Diamond Painting Rahmen',
    'Diamond-Painting-Adventskalender;25;Diamond Painting Adventskalender',
  ]],
  ['Malen nach Zahlen', 'Malen & Zeichnen', T.kreativ, 'gerne entspannt malt', 'malen nach zahlen leinwand acryl entspannen', [
    'Malen nach Zahlen mit Rahmen;20;Malen nach Zahlen Erwachsene', 'Malen nach Zahlen vom eigenen Foto;35;Malen nach Zahlen eigenes Foto', 'Pinsel-Set in Profiqualität;15;Pinselset Acryl',
    'Tischstaffelei aus Holz;25;Tischstaffelei', 'Lupe mit Licht;25;Standlupe Licht', 'Malen-nach-Zahlen-Set für zwei;30;Malen nach Zahlen Paare',
  ]],
  ['Makramee', 'Basteln', T.kreativ, 'Makramee knüpft', 'makramee knuepfen garn boho deko', [
    'Makramee-Starterset;25;Makramee Set', 'Makramee-Garn in Naturfarben;20;Makramee Garn', 'Holzringe und Stäbe;12;Makramee Holzstab',
    'Buch: Makramee-Projekte;18;Makramee Buch', 'Knüpfbrett mit Klammern;20;Makramee Brett', '*Makramee-Workshop;45;makramee',
  ]],
  ['Epoxidharz', 'Basteln', T.kreativ, 'mit Epoxidharz gießt', 'epoxidharz resin giessen silikonform schmuck', [
    'Epoxidharz-Starterset;35;Epoxidharz Set', 'Silikonformen-Set;20;Silikonformen Epoxidharz', 'Farbpigmente in Perlmutt;15;Epoxidharz Pigmente',
    'Getrocknete Blüten zum Eingießen;12;Trockenblumen Epoxidharz', 'UV-Lampe zum Aushärten;20;UV Lampe Harz', 'Schutzhandschuhe und Messbecher;12;Epoxidharz Zubehör',
  ]],
  ['Floristik & Trockenblumen', 'Garten', T.kreativ, 'Blumen liebt', 'blumen strauss floristik trockenblumen kraenze', [
    'Trockenblumenstrauß;30;Trockenblumen Strauß', 'Blumenschere aus Japan;30;Floristen Schere', 'Vasen-Set aus Keramik;35;Vasen Set',
    'Blumenpresse aus Holz;20;Blumenpresse', 'Buch: Blumen binden;22;Floristik Buch', 'Steckschaum und Draht-Set;15;Floristik Zubehör',
    '*Kranzbinde-Workshop;49;floristik', 'Blumen-Abo für einen Monat;45;Blumen Abo',
  ]],
  ['Scrapbooking & Fotoalben', 'Fotografie', T.kreativ, 'Erinnerungen gestaltet', 'scrapbooking fotoalbum erinnerungen kleben sticker', [
    'Fotoalbum zum Selbstgestalten;25;Fotoalbum selbstgestalten', 'Mini-Fotodrucker;69;Mini Fotodrucker', 'Washi-Tape-Set;12;Washi Tape Set',
    'Sticker-Set für Alben;10;Scrapbooking Sticker', 'Stanzer-Set mit Motiven;20;Motivstanzer', 'Gelstifte für dunkles Papier;12;Gelstifte',
    'Scrapbook-Papierblock;15;Scrapbooking Papier',
  ]],
  ['Linoldruck & Stempel', 'Malen & Zeichnen', T.kreativ, 'gerne druckt', 'linoldruck stempel drucken schnitzen grafik', [
    'Linoldruck-Starterset;30;Linoldruck Set', 'Stempelgummi zum Schnitzen;15;Stempelgummi', 'Druckfarbe-Set;20;Linoldruckfarbe',
    'Farbwalze und Druckplatte;15;Farbwalze Linoldruck', 'Personalisierter Stempel;25;Personalisierter Stempel', 'Buch: Drucken mit Linol;20;Linoldruck Buch',
  ]],
  ['Leder & Schmuck selber machen', 'DIY & Handwerk', T.kreativ, 'Schmuck und Leder selbst macht', 'leder naehen schmuck perlen ringe selber machen', [
    'Lederwerkzeug-Set;35;Leder Werkzeug Set', 'Leder-Reststücke;20;Lederreste', 'Schmuck-Bastelset mit Zangen;25;Schmuck selber machen Set',
    'Silber-Draht und Perlen;20;Schmuckdraht Perlen', 'Bausatz Ledergeldbörse;25;Leder Geldbörse Bausatz', '*Ringe-schmieden-Workshop;99;ringe schmieden',
    'Buch: Lederarbeiten;22;Lederarbeiten Buch',
  ]],
  ['Graffiti & Street Art', 'Kunst', T.kreativ, 'Street Art liebt', 'graffiti spray street art sprayen urban', [
    'Marker-Set für Graffiti;30;Graffiti Marker', 'Blackbook für Skizzen;15;Blackbook Graffiti', 'Bildband über Street Art;35;Street Art Buch',
    'Sprühdosen-Set;35;Sprühdosen Set Graffiti', 'Atemschutzmaske;25;Atemschutzmaske Lack', '*Graffiti-Workshop;49;graffiti',
  ]],
  ['Videografie & Filmen', 'Fotografie', T.kreativ, 'filmt', 'video filmen kamera schnitt kurzfilm', [
    'Gimbal für die Kamera;199;Gimbal Kamera', 'Richtmikrofon für die Kamera;69;Kamera Mikrofon', 'Video-Leuchte;45;LED Videoleuchte',
    'Speicherkarte mit viel Platz;35;SD Karte 256GB', 'Buch: Filmemachen;25;Filmemachen Buch', 'Kamera-Slider;69;Kamera Slider',
    'Action-Kamera;149;Action Cam 4K',
  ]],

  /* ---------- Pflege und Stil ---------- */
  ['Parfum & Düfte', 'Beauty & Kosmetik', T.home, 'Düfte liebt', 'parfum parfuem duft eau de parfum duefte', [
    'Eau de Parfum des Lieblingsdufts;79;Eau de Parfum', 'Parfum-Probierset;35;Parfum Probenset', 'Reise-Zerstäuber zum Nachfüllen;15;Parfum Zerstäuber nachfüllbar',
    'Duftkerze einer Parfummarke;49;Luxus Duftkerze', 'Raumduft mit Stäbchen;30;Raumduft Stäbchen', 'Buch über Düfte;25;Parfum Buch',
    '*Parfum-Workshop: eigenen Duft mischen;89;parfum workshop', 'Duschgel und Bodylotion im Duft-Set;45;Parfum Geschenkset',
  ]],
  ['Bartpflege', 'Beauty & Kosmetik', T.home, 'Bart trägt', 'bart bartoel rasur barbier herren pflege', [
    'Bartpflege-Set mit Öl und Balsam;30;Bartpflege Set', 'Bartbürste aus Wildschweinborsten;15;Bartbürste', 'Bartschneider;59;Bartschneider',
    'Rasierhobel;35;Rasierhobel', 'Rasierpinsel mit Ständer;30;Rasierpinsel Set', 'Bart-Kamm aus Holz mit Gravur;15;Bartkamm Gravur',
    '*Barbier-Besuch;35;Barbier', 'Aftershave-Balsam;25;Aftershave Balsam',
  ]],
  ['Nägel & Maniküre', 'Beauty & Kosmetik', T.home, 'gerne Nägel lackiert', 'naegel nagellack manikuere gel nageldesign', [
    'Nagellack-Set in Trendfarben;25;Nagellack Set', 'UV-Lampe mit Gel-Set;45;Gelnägel Set', 'Maniküre-Set im Etui;25;Maniküre Set',
    'Nagelöl-Stift;12;Nagelöl', 'Nail-Art-Sticker;10;Nail Art Sticker', '*Maniküre im Studio;35;Maniküre',
  ]],
  ['Haare & Styling', 'Beauty & Kosmetik', T.home, 'gern die Haare stylt', 'haare styling locken glaetten fohn friseur', [
    'Haartrockner mit Diffusor;79;Haartrockner Diffusor', 'Warmluft-Lockenbürste;59;Warmluftbürste', 'Seiden-Kopfkissenbezug;35;Seidenkissen',
    'Haarpflege-Set;30;Haarpflege Set', 'Haarklammern-Set;12;Haarklammern', '*Friseur-Gutschein;45;Friseur',
  ]],
  ['Taschen & Accessoires', 'Mode', T.home, 'schöne Accessoires liebt', 'tasche handtasche rucksack accessoires leder guertel', [
    'Ledertasche;129;Ledertasche', 'Rucksack aus Canvas und Leder;89;Rucksack Leder Canvas', 'Gürtel aus Leder;45;Ledergürtel',
    'Kleines Portemonnaie;39;Portemonnaie Leder', 'Seidentuch;39;Seidentuch', 'Kartenetui mit Gravur;25;Kartenetui Gravur',
    'Kulturbeutel aus Leder;45;Kulturbeutel Leder', 'Weekender-Reisetasche;99;Weekender Tasche',
  ]],

  /* ---------- Kultur und Wissen ---------- */
  ['True Crime', 'Krimis & Thriller', T.kultur, 'True Crime hört', 'true crime kriminalfaelle podcast krimi verbrechen', [
    'True-Crime-Buch eines Podcasts;20;True Crime Buch', 'Krimi-Fall zum Lösen in der Box;30;Cold Case Box', 'Detektivspiel für zwei;25;Krimispiel zwei Personen',
    'Hörbuch zu echten Kriminalfällen;20;True Crime Hörbuch', '*Krimidinner;69;krimidinner', 'Kriminalistik-Sachbuch;22;Kriminalistik Buch',
    '*True-Crime-Stadtführung;20;Krimi Stadtführung',
  ]],
  ['Philosophie', 'Sachbücher', T.kultur, 'gerne nachdenkt', 'philosophie denken sinn ethik buecher', [
    'Buch: Philosophie für Einsteiger;20;Philosophie Einführung', 'Philosophisches Kartenspiel;18;Philosophie Kartenspiel', 'Philosophie-Magazin im Abo;60;Philosophie Magazin',
    'Bildband über große Denker;30;Philosophen Buch', 'Notizbuch für Gedanken;18;Notizbuch Leinen', 'Hörbuch mit Klassikern der Philosophie;20;Philosophie Hörbuch',
  ]],
  ['Börse & Finanzen', '', T.kultur, 'sich für Geld und Börse interessiert', 'boerse aktien etf finanzen geld investieren', [
    'Buch: ETFs für Einsteiger;20;ETF Buch', 'Brettspiel rund ums Investieren;30;Börsenspiel', 'Bulle-und-Bär-Skulptur;35;Bulle Bär Figur',
    'Finanzplaner zum Ausfüllen;20;Finanzplaner', 'Klassiker: Der intelligente Investor;30;Der intelligente Investor', 'Finanz-Magazin im Abo;60;Finanzen Zeitschrift Abo',
    'Hochwertiger Taschenrechner;25;Taschenrechner', 'Spardose für das nächste Ziel;20;Spardose Erwachsene',
  ]],
  ['Politik & Gesellschaft', 'Sachbücher', T.kultur, 'politisch interessiert ist', 'politik gesellschaft nachrichten zeitung debatte', [
    'Sachbuch-Bestseller zur Gesellschaft;22;Gesellschaft Sachbuch', 'Debatten-Kartenspiel;18;Diskussion Kartenspiel',
    'Bildband: Geschichte in Bildern;35;Zeitgeschichte Bildband', 'Weltkarte für die Wand;30;Weltkarte Poster', 'Hörbuch zu Politik;20;Politik Hörbuch',
  ]],
  ['Japan', 'Reisen', T.kultur, 'Japan liebt', 'japan tokio japanisch kultur matcha anime', [
    'Matcha-Set mit Besen;35;Matcha Set', 'Japanische Keramik-Schalen;30;Japanische Schalen', 'Japanisch-Lernbuch;20;Japanisch lernen',
    'Reiseführer Japan;22;Reiseführer Japan', 'Japanisches Kochbuch;25;Japanisch Kochbuch', 'Furoshiki-Tücher;20;Furoshiki',
    'Japanisches Messer;79;Japanisches Messer', 'Bonsai-Starterset;30;Bonsai Set', '*Japanischer Kochkurs;79;kochkurs japanisch',
  ]],
  ['Italien & Dolce Vita', 'Reisen', T.kultur, 'Italien liebt', 'italien dolce vita espresso pasta toskana', [
    'Italienisches Feinkost-Paket;45;Italienisches Feinkost Geschenk', 'Espressokocher;30;Espressokocher', 'Pasta-Maschine;49;Nudelmaschine',
    'Italienisch-Lernbuch mit Audio;25;Italienisch lernen', 'Reiseführer Italien;20;Reiseführer Italien', 'Olivenöl-Probierset;32;Olivenöl Probierset',
    'Bildband Italien;35;Italien Bildband', '*Italienischer Kochabend (Kurs);79;kochkurs italienisch',
  ]],
  ['Spiritualität & Tarot', 'Meditation & Achtsamkeit', T.home, 'sich für Spirituelles interessiert', 'tarot astrologie sternzeichen kristalle edelsteine spirituell', [
    'Tarot-Kartendeck mit Buch;25;Tarot Karten Deutsch', 'Edelstein-Set;20;Edelsteine Set', 'Astrologie-Buch;20;Astrologie Buch',
    'Sternzeichen-Kette;35;Sternzeichen Kette', 'Räucherstäbchen-Set;12;Räucherstäbchen Set', 'Mondkalender;15;Mondkalender 2027',
    'Orakelkarten;20;Orakelkarten', 'Klangschale;35;Klangschale',
  ]],

  /* ---------- Zuhause und Lebensphasen ---------- */
  ['Homeoffice', 'Technik', T.home, 'im Homeoffice arbeitet', 'homeoffice buero schreibtisch arbeit remote', [
    'Monitor-Lampe;45;Monitor Lampe', 'Ergonomische Maus;49;Ergonomische Maus', 'Höhenverstellbarer Laptop-Ständer;30;Laptop Ständer',
    'Schreibtisch-Organizer aus Holz;30;Schreibtisch Organizer Holz', 'Noise-Cancelling-Kopfhörer;149;Noise Cancelling Kopfhörer', 'Fußstütze;25;Fußstütze Schreibtisch',
    'Webcam mit Licht;59;Webcam Licht', 'Tassenwärmer;20;Tassenwärmer', 'Stehpult-Aufsatz;129;Stehpult Aufsatz',
  ]],
  ['Ordnung & Organisation', 'Wohnen & Einrichten', T.home, 'Ordnung liebt', 'ordnung aufraeumen organisieren minimalismus planer', [
    'Label-Drucker;35;Etikettendrucker', 'Aufbewahrungsboxen-Set;30;Aufbewahrungsboxen Set', 'Wochenplaner für die Wand;20;Wochenplaner Wand',
    'Buch über Aufräumen;15;Aufräumen Buch', 'Schubladen-Organizer;20;Schubladen Organizer', 'Vakuum-Beutel für Kleidung;20;Vakuumbeutel Kleidung',
    'Kabel-Box;20;Kabelbox',
  ]],
  ['Erste eigene Wohnung', 'Wohnen & Einrichten', T.home, 'gerade umgezogen ist', 'umzug wohnung einzug neue wohnung studium wg', [
    'Werkzeugkoffer für den Haushalt;35;Werkzeugkoffer Haushalt', 'Grundausstattung Messer;49;Messerset', 'Kochbuch für Einsteiger;15;Kochbuch Anfänger',
    'Akku-Bohrschrauber;59;Akkuschrauber', 'Topfset;69;Topfset', 'Brot und Salz im Geschenkset;20;Brot und Salz Geschenk',
    'Mini-Staubsauger;49;Akku Handstaubsauger', 'Wäscheständer platzsparend;30;Wäscheständer', 'Pflanze für die neue Wohnung;25;Zimmerpflanze',
  ]],
  ['Ruhestand', '', T.home, 'den Ruhestand genießt', 'rente ruhestand pension freizeit zeit', [
    'Erinnerungsbuch zum Ausfüllen;22;Erinnerungsbuch', 'Fahrradtaschen für Touren;49;Fahrradtaschen', 'Gartenbank-Kissen;35;Gartenkissen',
    'Bildband für Reiseträume;35;Reise Bildband', 'Hängematte mit Gestell;99;Hängematte Gestell', 'Fernglas;79;Fernglas',
    '*Kurzurlaub für zwei;149;kurzurlaub für zwei', 'Digitaler Bilderrahmen;89;Digitaler Bilderrahmen',
  ]],
  ['Hochzeit & Verlobung', '', T.home, 'bald heiratet', 'hochzeit verlobung brautpaar heiraten', [
    'Gästebuch für die Hochzeit;30;Hochzeit Gästebuch', 'Gravierte Sektgläser für zwei;30;Sektgläser Gravur', 'Fotoalbum für die Hochzeit;35;Hochzeitsalbum',
    'Hochzeitsplaner zum Ausfüllen;25;Hochzeitsplaner', 'Personalisiertes Holzschild;30;Holzschild Hochzeit', '*Fotoshooting für Paare;99;fotoshooting paar',
    'Kissen mit Hochzeitsdatum;25;Kissen personalisiert Hochzeit', '*Wellness-Wochenende;199;wellness wochenende',
  ]],
  ['Studium', '', T.home, 'studiert', 'studium uni student studentin lernen hochschule', [
    'Rucksack mit Laptopfach;49;Laptop Rucksack', 'Noise-Cancelling-Kopfhörer;149;Noise Cancelling Kopfhörer', 'Studenten-Kochbuch;15;Studentenkochbuch',
    'Tablet-Stift für Notizen;35;Tablet Stift', 'Schreibtischlampe;35;Schreibtischlampe LED', 'Thermobecher;20;Thermobecher',
    'Lernplaner;15;Studienplaner', 'Powerbank;25;Powerbank',
  ]],

  /* ---------- Tiere ---------- */
  ['Aquaristik', 'Haustiere', T.home, 'ein Aquarium hat', 'aquarium fische garnelen nano aquaristik', [
    'Nano-Aquarium-Set;79;Nano Aquarium Set', 'LED-Aquarienlicht;45;Aquarium LED', 'Wassertest-Set;25;Aquarium Wassertest',
    'Aquarienpflanzen-Set;20;Aquarium Pflanzen Set', 'Mulmglocke;15;Mulmglocke', 'Buch: Aquarium für Einsteiger;18;Aquarium Buch',
    'Deko-Wurzel;20;Aquarium Wurzel',
  ]],
  ['Pferde', 'Reiten', T.home, 'Pferde liebt', 'pferd pony stall reiten', [
    'Putzbox mit Bürsten;35;Putzbox Pferd', 'Pferdedecke;69;Pferdedecke', 'Halfter mit Namen;30;Halfter personalisiert',
    'Leckerli-Backset für Pferde;15;Pferdeleckerli backen', 'Pferde-Kalender;15;Pferde Kalender', 'Pferdebuch für Kinder;14;Pferdebuch Kinder',
    'Schleich-Pferdestall;45;Schleich Pferdestall', 'Reithelm;69;Reithelm',
  ]],
  ['Kleintiere', 'Haustiere', T.home, 'Kaninchen oder Meerschweinchen hat', 'kaninchen meerschweinchen hamster kleintiere stall', [
    'Kleintier-Häuschen aus Holz;25;Kleintier Haus Holz', 'Heuraufe;15;Heuraufe', 'Kuschelhöhle für Kleintiere;15;Kuschelhöhle Kleintier',
    'Auslaufgehege;45;Freigehege Kaninchen', 'Snack-Set für Nager;12;Nager Snacks', 'Buch: Kaninchen richtig halten;15;Kaninchen Buch',
    'Weidenbrücke zum Knabbern;10;Weidenbrücke',
  ]],
  /* ---------- Ausbau 02.12.2026, Runde 2 ---------- */
  ['Münzen & Briefmarken', '', T.kultur, 'Münzen oder Briefmarken sammelt', 'sammeln muenzen briefmarken numismatik philatelie', [
    'Münzalbum mit Hüllen;30;Münzalbum', 'Einsteckbuch für Briefmarken;20;Einsteckbuch Briefmarken', 'Lupe mit LED;20;Lupe LED Sammler',
    'Briefmarkenpinzette;8;Briefmarkenpinzette', 'Münzkatalog Deutschland;25;Münzkatalog Deutschland', 'Gedenkmünzen-Set;35;Gedenkmünzen Set',
    'Vitrine für Münzen;45;Münzvitrine', 'Briefmarken-Katalog;30;Michel Katalog', 'Münzkapseln-Set;12;Münzkapseln',
  ]],
  ['Sammelkarten', 'Kartenspiele', T.tech, 'Sammelkarten sammelt', 'trading cards tcg magic yugioh sammelkarten booster', [
    'Display mit Boostern;99;Booster Display', 'Sammelordner mit 9er-Seiten;25;Sammelkarten Ordner', 'Kartenhüllen in Premiumqualität;12;Kartenhüllen Premium',
    'Deckbox;20;Deckbox', 'Spielmatte;25;TCG Spielmatte', 'Grading-Toploader-Set;15;Toploader',
    'Starter-Deck;15;Starter Deck', 'Vitrine für Karten;30;Kartenständer Display',
  ]],
  ['Nordic Walking', 'Wandern', T.sport, 'Nordic Walking macht', 'nordic walking stoecke spazieren gehen bewegung', [
    'Nordic-Walking-Stöcke aus Carbon;69;Nordic Walking Stöcke Carbon', 'Ersatz-Gummipuffer;10;Nordic Walking Puffer', 'Walkingschuhe;99;Walkingschuhe',
    'Leichte Regenjacke;59;Regenjacke leicht', 'Trinkgürtel;20;Trinkgürtel', 'Schrittzähler-Uhr;49;Fitnessarmband',
    'Reflektorweste;12;Reflektorweste', 'Buch: Nordic Walking richtig;15;Nordic Walking Buch',
  ]],
  ['Kreuzworträtsel & Sudoku', 'Rätsel & Escape-Spiele', T.kultur, 'gerne rätselt', 'kreuzwortraetsel sudoku raetselheft denksport', [
    'Rätselblock mit 500 Kreuzworträtseln;10;Kreuzworträtsel Block', 'Sudoku-Buch für Profis;10;Sudoku Buch schwer', 'Rätsel-Abreißkalender;12;Rätselkalender 2027',
    'Kreuzworträtsel-Lexikon;20;Kreuzworträtsel Lexikon', 'Leselampe zum Klemmen;20;Leselampe Klemme', 'Rätselzeitschrift im Abo;40;Rätselheft Abo',
    'Hochwertiger Druckbleistift;15;Druckbleistift', 'Großdruck-Rätselbuch;10;Rätselbuch Großdruck',
  ]],
  ['Kreuzfahrten', 'Reisen', T.kultur, 'gerne mit dem Schiff reist', 'kreuzfahrt schiff meer reisen hafen', [
    'Reiseführer für die Route;20;Kreuzfahrt Reiseführer', 'Magnetische Haken für die Kabine;12;Magnethaken', 'Wasserdichte Handyhülle;12;Handyhülle wasserdicht',
    'Kabinen-Organizer zum Aufhängen;20;Hängeorganizer', 'Reisetagebuch für die Kreuzfahrt;15;Reisetagebuch', 'Fernglas kompakt;59;Fernglas kompakt',
    'Abendtasche;35;Abendtasche', 'Reise-Steckdosenleiste;20;Reise Steckdosenleiste',
  ]],
  ['Rock & Metal', 'Musik', T.kultur, 'Rock und Metal liebt', 'rock metal band konzert gitarre heavy', [
    'Vinyl der Lieblingsband;30;Vinyl Rock', 'Band-Shirt;25;Band T-Shirt', 'Biografie einer Rocklegende;22;Rock Biografie',
    'Gehörschutz für Konzerte;25;Gehörschutz Konzert', 'Bildband über Rockgeschichte;40;Rock Bildband', '*Tickets für ein Rockkonzert;70;Rock',
    'Lederarmband;20;Lederarmband Herren', 'Plektren-Kette;15;Plektrum Kette',
  ]],
  ['Hip-Hop', 'Musik', T.kultur, 'Hip-Hop liebt', 'hip hop rap beats deutschrap musik', [
    'Vinyl eines Rap-Klassikers;30;Hip Hop Vinyl', 'Buch über die Geschichte des Hip-Hop;25;Hip Hop Buch', 'Bluetooth-Lautsprecher;69;Bluetooth Lautsprecher',
    'Kopfhörer mit starkem Bass;79;Kopfhörer Bass', 'Cap im Streetwear-Stil;30;Snapback Cap', '*Tickets für ein Rap-Konzert;60;Rap',
    'Beat-Pad-Controller;99;Pad Controller', 'Graffiti-Kunstdruck;25;Graffiti Poster',
  ]],
  ['Schlager & Volksmusik', 'Musik', T.kultur, 'Schlager liebt', 'schlager volksmusik mitsingen party', [
    '*Tickets für ein Schlagerkonzert;60;Schlager', 'CD-Box mit Schlager-Hits;20;Schlager CD Box', 'Karaoke-Mikrofon;30;Karaoke Mikrofon',
    'Liederbuch mit Schlagern;15;Schlager Liederbuch', 'Autobiografie eines Schlagerstars;22;Schlager Biografie', 'CD-Player mit Radio;59;CD Player Radio',
    'Fan-Kalender;15;Schlager Kalender',
  ]],
  ['Ukulele', 'Gitarre', T.kultur, 'Ukulele spielt', 'ukulele saiten musik hawaii lernen', [
    'Konzert-Ukulele;69;Konzertukulele', 'Ukulele-Tasche gepolstert;25;Ukulele Tasche', 'Liederbuch für Ukulele;15;Ukulele Liederbuch',
    'Clip-Stimmgerät;12;Stimmgerät Clip', 'Ersatzsaiten;10;Ukulele Saiten', 'Wandhalter;12;Ukulele Wandhalter',
    'Ukulele-Gurt;15;Ukulele Gurt',
  ]],
  ['Geige & Streicher', 'Musik', T.kultur, 'Geige spielt', 'geige violine cello bratsche orchester streicher', [
    'Kolophonium in Profiqualität;15;Kolophonium', 'Notenpult aus Holz;59;Notenpult Holz', 'Schulterstütze;25;Schulterstütze Geige',
    'Saitensatz;35;Violinsaiten', 'Notenmappe;15;Notenmappe', 'Metronom-Stimmgerät;20;Stimmgerät Metronom',
    '*Konzertkarten für ein Streichquartett;40;Klassik', 'Dämpfer-Set;10;Geige Dämpfer',
  ]],
  ['Blasinstrumente', 'Musik', T.kultur, 'ein Blasinstrument spielt', 'trompete saxophon klarinette posaune blaskapelle', [
    'Reinigungsset fürs Instrument;20;Blasinstrument Reinigungsset', 'Instrumentenständer;25;Saxophonständer', 'Notenklammer für draußen;10;Notenklammer',
    'Dämpfer zum leisen Üben;30;Übungsdämpfer Trompete', 'Mundstück;45;Mundstück', 'Notenbuch mit Hits;20;Notenbuch Bläser',
    'Konzerttasche;59;Instrumententasche',
  ]],
  ['Cosplay', 'Anime & Manga', T.kreativ, 'Cosplay macht', 'cosplay kostuem convention verkleiden anime', [
    'EVA-Schaum-Platten;25;EVA Foam', 'Perücke in Wunschfarbe;30;Cosplay Perücke', 'Heißluftföhn für Schaumstoff;30;Heißluftföhn',
    'Buch: Cosplay-Rüstungen bauen;25;Cosplay Buch', 'Kontaktlinsen-Etui und Make-up-Set;20;Cosplay Make up', '*Ticket für eine Comic-Convention;45;Comic Con Tickets',
    'Schneiderpuppe;79;Schneiderpuppe', 'Nähmaschine für Einsteiger;149;Nähmaschine',
  ]],
  ['Mittelalter & LARP', 'Geschichte', T.kultur, 'Mittelalter liebt', 'mittelalter larp ritter markt gewandung met', [
    'Trinkhorn mit Halter;25;Trinkhorn', 'Gewandung aus Leinen;49;Mittelalter Hemd', 'Lederbeutel für den Gürtel;20;Gürteltasche Leder Mittelalter',
    'Schaumstoffschwert für LARP;59;LARP Schwert', 'Buch: Leben im Mittelalter;20;Mittelalter Buch', 'Holzbecher;15;Holzbecher',
    '*Tagesausflug zum Mittelalter-Markt;20;Mittelaltermarkt Termine', 'Umhang mit Fibel;45;Umhang Mittelalter',
  ]],
  ['Liebesromane', 'Lesen', T.kultur, 'Liebesromane liest', 'romance liebesroman booktok new adult romantik', [
    'Romance-Bestseller mit Farbschnitt;20;Farbschnitt Roman', 'Buchbox mit Überraschungsbuch;35;Buchbox', 'Lese-Kerze mit Buchduft;20;Kerze Buch',
    'Buchumschlag aus Stoff;15;Buchhülle Stoff', 'Lesejournal;15;Lesetagebuch', 'Buchclip-Leselicht;12;Leselicht Buch',
    'Signierte Ausgabe;25;signiertes Buch', 'Kuschelige Lesedecke;35;Kuscheldecke',
  ]],
  ['Klassische Literatur', 'Lesen', T.kultur, 'Klassiker liest', 'klassiker literatur goethe roman bibliothek', [
    'Schmuckausgabe eines Klassikers;30;Klassiker Schmuckausgabe', 'Werkausgabe im Schuber;59;Werkausgabe Schuber', 'Literatur-Quiz;20;Literatur Quiz',
    'Poster mit Klassiker-Zitaten;20;Literatur Poster', 'Biografie eines großen Dichters;25;Dichter Biografie', 'Bücherstütze aus Messing;30;Buchstütze Messing',
    'Literaturkalender;20;Literaturkalender',
  ]],
  ['Dekorieren & Feste', 'Wohnen & Einrichten', T.home, 'gerne dekoriert', 'deko dekorieren weihnachten ostern feste saisonal tisch', [
    'Lichterkette mit Timer;20;Lichterkette Timer', 'Adventskranz-Set;30;Adventskranz Deko', 'Tischläufer aus Leinen;25;Tischläufer Leinen',
    'LED-Kerzen mit Fernbedienung;25;LED Kerzen', 'Deko-Tablett;25;Dekotablett', 'Schwibbogen aus dem Erzgebirge;69;Schwibbogen',
    'Saisonaler Türkranz;35;Türkranz', 'Buch: Deko-Ideen fürs Jahr;20;Deko Buch',
  ]],
  ['Hühner halten', 'Garten', T.home, 'Hühner hält', 'huehner huhn eier stall garten federvieh', [
    'Automatische Hühnerklappe;79;Automatische Hühnerklappe', 'Eierbox für frische Eier;15;Eierhalter Holz', 'Futterspender für Hühner;30;Hühner Futterautomat',
    'Buch: Hühner halten;20;Hühner Buch', 'Tränke mit Frostschutz;35;Hühnertränke beheizt', 'Eierschale aus Keramik;20;Eierschale Keramik',
    'Sandbad-Mischung;15;Hühner Sandbad',
  ]],
  ['Eislaufen & Inliner', 'Skaten', T.sport, 'gerne Schlittschuh oder Inliner fährt', 'eislaufen schlittschuh inliner rollschuhe skaten', [
    'Rollschuhe;79;Rollschuhe', 'Schlittschuh-Kufenschoner;12;Kufenschoner', 'Protektoren-Set;30;Protektoren Set',
    'Schlittschuhtasche;25;Schlittschuhtasche', 'Inlineskates;99;Inline Skates', 'Leuchtrollen;30;Inliner Rollen LED',
    '*Eintritt in die Eishalle;15;Eishalle',
  ]],
  ['E-Bike', 'Radfahren', T.sport, 'E-Bike fährt', 'ebike pedelec fahrrad akku touren', [
    'Fahrradschloss mit Alarm;69;Fahrradschloss Alarm', 'Fahrradhelm mit Licht;79;Fahrradhelm LED', 'Akku-Schutzhülle;25;E-Bike Akku Schutzhülle',
    'Handyhalterung mit Ladefunktion;35;Fahrrad Handyhalterung', 'Gepäckträgertasche;49;Gepäckträgertasche', 'GPS-Tracker fürs Rad;45;Fahrrad GPS Tracker',
    'Abdeckplane fürs Fahrrad;20;Fahrradgarage Plane', 'Radtourenbuch der Region;18;Radtouren Buch',
  ]],
  ['Großeltern & Enkel', '', T.home, 'gern Zeit mit den Enkeln verbringt', 'oma opa enkel familie grosseltern', [
    'Erinnerungsbuch „Oma, erzähl mal“;20;Oma erzähl mal', 'Digitaler Bilderrahmen;89;Digitaler Bilderrahmen', 'Fotokalender mit Enkelbildern;25;Fotokalender',
    'Spiel für Groß und Klein;25;Familienspiel', 'Vorlesebuch-Klassiker;20;Vorlesebuch', 'Kissen mit Namen der Enkel;25;Kissen personalisiert',
    'Fotobuch mit Familienbildern;35;Fotobuch', 'Backset für Oma und Enkel;25;Backset Kinder',
  ]],
  ['Poker & Casinospiele', 'Kartenspiele', T.tech, 'gerne pokert', 'poker casino karten chips roulette', [
    'Pokerkoffer mit 500 Chips;45;Pokerkoffer', 'Pokertisch-Auflage;45;Pokertisch Auflage', 'Plastik-Spielkarten in Profiqualität;15;Plastik Spielkarten',
    'Buch: Poker-Strategie;20;Poker Buch', 'Dealer-Button und Kartenschutz;12;Dealer Button', 'Roulette-Set;25;Roulette Set',
  ]],
];

/* Einspielen */
const pool = DB.GIFT_POOL;
const cats = DB.INTEREST_CATS;
HOBBYS.forEach(([name, parent, theme, verb, related, ideas]) => {
  if (!DB.INTEREST_EXTRA.includes(name) && !DB.INTEREST_OPTIONS.includes(name)) DB.INTEREST_EXTRA.push(name);
  if (parent) PARENT[name] = parent;
  DB.INTEREST_VERB[name] = verb;
  DB.INTEREST_RELATED[name] = ((related || '') + ' ' + (parent ? parent.toLowerCase() : '')).trim();
  (cats[theme] || (cats[theme] = [])).includes(name) || cats[theme].push(name);
  pool[name] = (pool[name] || []).concat(ideas.map((s) => {
    const [t, p, q] = s.split(';');
    const exp = t.charAt(0) === '*';
    return Object.assign({ title: exp ? t.slice(1) : t, price: Number(p) }, q ? { q } : {}, exp ? { experience: true } : {});
  }));
});
/* Ausbau 02.12.2026: größere Geschenke (ab 100 €) für bestehende Hobbys – bei hohem Budget fehlten sie fast ganz */
const PREMIUM = {
  Kochen: ['Gusseiserner Bräter;129;Gusseisen Bräter', 'Küchenmaschine mit Zubehör;299;Küchenmaschine', 'Japanisches Kochmesser aus Damast;149;Damastmesser'],
  Backen: ['Küchenmaschine mit Knethaken;249;Küchenmaschine Knethaken'],
  Kaffee: ['Elektrische Kaffeemühle mit Kegelmahlwerk;129;Kaffeemühle Kegelmahlwerk', 'Siebträgermaschine für Einsteiger;299;Siebträgermaschine'],
  Lesen: ['E-Reader mit warmem Licht;139;E Reader', 'Lesesessel;249;Lesesessel'],
  Musik: ['Plattenspieler mit Bluetooth;199;Plattenspieler Bluetooth', 'Premium-Kopfhörer;249;Over Ear Kopfhörer'],
  Technik: ['Smartwatch;249;Smartwatch', 'Tablet für Zuhause;199;Tablet'],
  Fotografie: ['Festbrennweite mit Offenblende;199;Festbrennweite 50mm', 'Reisestativ aus Carbon;129;Reisestativ Carbon'],
  Reisen: ['Hartschalenkoffer;149;Hartschalenkoffer', 'Noise-Cancelling-Kopfhörer für Flüge;199;Noise Cancelling Kopfhörer'],
  Wandern: ['Wanderschuhe;149;Wanderschuhe', 'GPS-Outdooruhr;299;GPS Outdoor Uhr'],
  Laufen: ['GPS-Laufuhr;199;GPS Laufuhr', 'Laufschuhe;139;Laufschuhe'],
  Radfahren: ['Fahrradcomputer mit Navigation;149;Fahrradcomputer GPS', 'Gravelbike-Taschen-Set;129;Bikepacking Taschen'],
  Fitness: ['Fitnessuhr mit Pulsmessung;149;Fitnessuhr', 'Rudergerät für zu Hause;249;Rudergerät'],
  Garten: ['Hochbeet aus Lärchenholz;149;Hochbeet Holz', 'Akku-Heckenschere;129;Akku Heckenschere'],
  Grillen: ['Kugelgrill;199;Kugelgrill', 'Gusseisen-Grillplatte;99;Grillplatte Gusseisen'],
  Wellness: ['Massagekissen mit Wärme;69;Shiatsu Massagekissen', 'Massage-Sitzauflage;149;Massageauflage'],
  Mode: ['Kaschmirpullover;149;Kaschmir Pullover', 'Wollmantel;199;Wollmantel'],
  Schmuck: ['Goldkette;199;Goldkette', 'Diamant-Ohrstecker;249;Diamant Ohrstecker'],
  Gaming: ['Gaming-Stuhl;199;Gaming Stuhl'],
  'DIY & Handwerk': ['Akku-Werkzeugset im Koffer;199;Akku Werkzeug Set', 'Werkbank zum Klappen;129;Klappwerkbank'],
  Camping: ['Ultraleichtes Zelt;199;Ultraleicht Zelt', 'Daunenschlafsack;179;Daunenschlafsack'],
  Wintersport: ['Skihelm mit Visier;149;Skihelm Visier', 'Skibrille mit Wechselscheibe;119;Skibrille'],
  'Beauty & Kosmetik': ['Pflege-Set einer Luxusmarke;99;Luxus Pflegeset', 'Haartrockner der Premiumklasse;299;Haartrockner Premium'],
  Hautpflege: ['LED-Gesichtsmaske;149;LED Maske Gesicht'],
  Wein: ['Weinkühlschrank;199;Weinkühlschrank'],
  Zimmerpflanzen: ['Große Zimmerpflanze im Übertopf;99;Große Zimmerpflanze'],
  'Wohnen & Einrichten': ['Designer-Leuchte;149;Designer Lampe', 'Wolldecke aus Merino;119;Merino Decke'],
};
Object.keys(PREMIUM).forEach((h) => {
  pool[h] = (pool[h] || []).concat(PREMIUM[h].map((s) => { const [t, p, q] = s.split(';'); return Object.assign({ title: t, price: Number(p) }, q ? { q } : {}); }));
});
/* Ausbau 02.12.2026 (Runde 2): mehr passende Ideen für häufig gewählte Hobbys – konkret, zum Hobby gehörend, keine Allrounder */
const MORE = {
  Sport: ['Massagepistole;79;Massagepistole', 'Sportuhr mit GPS;149;GPS Sportuhr', 'Kühlende Sporthandtücher;15;Kühltuch Sport', 'Kompressions-Wadenbandagen;25;Kompression Wadenbandage'],
  Kochen: ['Kupfer-Kochtopf;89;Kupfertopf', 'Messerschärfer mit Schleifsteinen;39;Schleifstein Messer', 'Kräuter-Schneidebrett aus Olivenholz;35;Schneidebrett Olivenholz', 'Fleischthermometer mit Kerntemperatur;25;Fleischthermometer digital', 'Kochbuch eines Spitzenkochs;35;Kochbuch Spitzenkoch'],
  Lesen: ['Buchhandlungs-Gutschein;25;Buch Gutschein', 'Bücherregal-Leiter-Lampe;35;Bücherregal Lampe', 'Lesezeichen-Set aus Messing;15;Lesezeichen Messing', 'Buch-Tagebuch zum Ausfüllen;15;Lesetagebuch'],
  Technik: ['Kabellose Ohrhörer mit Noise Cancelling;99;Noise Cancelling Ohrhörer', 'Elektrischer Präzisions-Schraubendreher;35;Elektrischer Präzisionsschraubendreher', 'Mechanische Tastatur;89;Mechanische Tastatur', 'USB-C-Ladegerät mit 3 Anschlüssen;39;USB C Ladegerät 65W'],
  Reisen: ['Reise-Rucksack fürs Handgepäck;59;Handgepäck Rucksack', 'Tracker für den Koffer;30;Gepäck Tracker', 'Reise-Schmuckrolle;20;Schmuckrolle Reise', 'Reiseführer für das nächste Ziel;20;Reiseführer'],
  Musik: ['Bluetooth-Lautsprecher mit gutem Klang;99;Bluetooth Lautsprecher', 'Gerahmtes Songtext-Poster;35;Songtext Poster', 'Biografie eines Lieblingsmusikers;22;Musiker Biografie', 'Kalimba;25;Kalimba'],
  Gaming: ['Gaming-Monitor;199;Gaming Monitor', 'Controller mit Paddles;69;Pro Controller', 'Buch: Die Kunst eines Lieblingsspiels;35;Artbook Videospiel', 'Gaming-Kalender;15;Gaming Kalender'],
  Mode: ['Lederhandschuhe;45;Lederhandschuhe', 'Krawatte aus Seide;39;Seidenkrawatte', 'Reisekleidersack;35;Kleidersack', 'Schuhpflege-Set im Holzkasten;35;Schuhputzset'],
  Wellness: ['Fußbad mit Massage;49;Fußbad Massage', 'Duftöl-Set für den Diffuser;20;Ätherische Öle Set', 'Waffelpiqué-Bademantel;45;Bademantel Waffelpique', 'Wellness-Adventskalender;35;Wellness Adventskalender'],
  Garten: ['Gartenwerkzeug-Set aus Edelstahl;39;Gartenwerkzeug Set', 'Rosenschere mit Amboss;30;Rosenschere', 'Gartenbuch für jede Jahreszeit;25;Gartenbuch', 'Pflanzkalender als Poster;15;Pflanzkalender', 'Feuerschale für den Garten;79;Feuerschale'],
  Fotografie: ['Kamera-Reinigungsset;20;Kamera Reinigungsset', 'Fotodrucker für Fotos in Laborqualität;129;Fotodrucker', 'Speicherkarten-Etui;12;Speicherkarten Etui', 'Bildband eines großen Fotografen;45;Fotografie Bildband'],
  Backen: ['Backbuch eines Konditors;30;Backbuch', 'Spritzbeutel mit Tüllen;15;Spritzbeutel Set', 'Kuchenplatte mit Glashaube;35;Tortenplatte Glashaube', 'Backform für Gugelhupf;25;Gugelhupfform'],
  Kaffee: ['Handfilter mit Kanne;35;Pour Over Set', 'Kaffeewaage mit Timer;25;Kaffeewaage', 'Kaffee-Abo von einer Rösterei;35;Kaffee Abo', 'Buch: Kaffee-Wissen;25;Kaffee Buch'],
  Grillen: ['Grillbuch eines Grillweltmeisters;30;Grillbuch', 'Grillbesteck im Koffer;39;Grillbesteck Koffer', 'Steakmesser-Set;45;Steakmesser Set', 'Dutch Oven;59;Dutch Oven'],
  Wein: ['Weinatlas;40;Weinatlas', 'Weingläser für Rotwein;39;Rotweingläser', 'Weinkonservierer mit Argon;45;Weinkonservierer', 'Weinführer;25;Weinführer'],
  Tee: ['Teewaage und Teelöffel-Set;20;Teelöffel Messlöffel', 'Teebuch;20;Tee Buch', 'Tee-Adventskalender;30;Tee Adventskalender', 'Teedose aus Japan;25;Teedose'],
  Wandern: ['Wanderführer der Lieblingsregion;18;Wanderführer', 'Regenhose zum Überziehen;45;Regenhose Wandern', 'Faltbecher;12;Faltbecher Outdoor', 'Gamaschen;25;Gamaschen'],
  Laufen: ['Stirnlampe zum Laufen;35;Stirnlampe Laufen', 'Laufjacke mit Reflektoren;69;Laufjacke', 'Laufmütze und Handschuhe für den Winter;25;Laufhandschuhe Winter', 'Buch eines Ultraläufers;20;Laufen Buch'],
  Fitness: ['Kettlebell;40;Kettlebell', 'Massagepistole;79;Massagepistole', 'Klimmzug-Bänder;25;Klimmzug Bänder', 'Trainingstagebuch;12;Trainingstagebuch'],
  Yoga: ['Yogakissen aus Buchweizen;30;Yogakissen', 'Yoga-Gurt;10;Yoga Gurt', 'Yogahandtuch rutschfest;25;Yoga Handtuch', 'Buch: Yoga-Anatomie;25;Yoga Anatomie', 'Klangschale;35;Klangschale'],
  Radfahren: ['Fahrradschloss mit App;69;Fahrradschloss Smart', 'Fahrradlicht-Set mit Akku;35;Fahrradlicht Set', 'Fahrradhelm mit Licht;79;Fahrradhelm LED', 'Regencape fürs Rad;30;Regencape Fahrrad'],
  Fußball: ['Fußballbuch des Lieblingsvereins;25;Vereinschronik', 'Fußball-Bildband der WM-Geschichte;35;WM Bildband', 'Torwarthandschuhe;35;Torwarthandschuhe', 'Fußball in Spielgröße;30;Fußball Größe 5'],
  'DIY & Handwerk': ['Akku-Multitool;79;Akku Multifunktionswerkzeug', 'Werkzeugkoffer bestückt;59;Werkzeugkoffer bestückt', 'Schleifmaus;45;Schleifmaus', 'Holzleim und Zwingen-Set;30;Schraubzwingen Set'],
  Brettspiele: ['Kennerspiel des Jahres;35;Kennerspiel des Jahres', 'Kooperatives Brettspiel;35;Kooperatives Brettspiel', 'Brettspiel für zwei Personen;25;Brettspiel 2 Personen', 'Spieleabend-Würfelturm;20;Würfelturm'],
  Haustiere: ['Tier-Erste-Hilfe-Set;25;Erste Hilfe Hund Katze', 'Fellpflege-Set;25;Fellpflege Set', 'Fotobuch mit Tierfotos;30;Fotobuch'],
  'Filme & Serien': ['Beamer für den Filmabend;199;Beamer Full HD', 'Kinosessel-Kissen;30;Kissen Kino', 'Filmposter des Lieblingsfilms;20;Filmposter', 'Buch: 1001 Filme;30;1001 Filme Buch'],
  'Beauty & Kosmetik': ['Beauty-Adventskalender;59;Beauty Adventskalender', 'Parfum-Probierset;35;Parfum Probenset', 'Gesichtsreinigungsbürste;39;Gesichtsreinigungsbürste'],
  Schreiben: ['Federhalter für Kalligrafie;25;Kalligrafie Füller', 'Buch: Schreiben lernen;20;Schreiben lernen Buch', 'Notizbuch mit Fadenheftung;22;Notizbuch Fadenheftung'],
  Zimmerpflanzen: ['Pflanzenständer aus Holz;35;Pflanzenständer', 'Feuchtigkeitsmesser für Pflanzen;12;Feuchtigkeitsmesser Pflanzen', 'Terrarium im Glas;35;Flaschengarten'],
  'Lego & Modellbau': ['LEGO-Set für Erwachsene;99;LEGO Icons', 'LEGO-Botanik-Blumenstrauß;49;LEGO Blumenstrauß', 'Wandhalterung für LEGO-Modelle;25;LEGO Wandhalterung'],
  Camping: ['Campingstuhl mit Armlehnen;45;Campingstuhl', 'Kühlbox;49;Kühlbox', 'Campinglaterne mit Akku;30;Campinglampe Akku'],
  Angeln: ['Angelrute für Einsteiger;59;Angelrute Set', 'Angelrucksack mit Kühlfach;45;Angelrucksack', 'Kunstköder-Set für Raubfische;30;Kunstköder Set', 'Angelbuch;22;Angeln Buch'],
  'Autos & Motorrad': ['Auto-Staubsauger mit Akku;45;Auto Staubsauger', 'Starthilfe-Powerbank;69;Starthilfe Powerbank', 'Bildband über Sportwagen;40;Sportwagen Bildband'],
  Astronomie: ['Mondkarte als Poster;20;Mondkarte Poster', 'Rotlicht-Taschenlampe;15;Rotlicht Taschenlampe', 'Smartphone-Adapter fürs Teleskop;25;Teleskop Smartphone Adapter'],
  Smarthome: ['Smarte Steckdosenleiste;39;Smarte Steckdosenleiste'],
  Programmieren: ['Monitor-Lampe;45;Monitor Lampe', 'Laptopständer aus Aluminium;35;Laptopständer', 'Noise-Cancelling-Kopfhörer;149;Noise Cancelling Kopfhörer'],
  Wintersport: ['Skihandschuhe beheizbar;99;Beheizbare Handschuhe', 'Skitasche;45;Skitasche', 'Halswärmer aus Merino;20;Buff Merino'],
  Klettern: ['Kletterseil-Tasche;35;Seilsack', 'Kletterbuch;25;Klettern Buch', 'Kletterhose;59;Kletterhose'],
  Tanzen: ['Tanzschuhbeutel;15;Tanzschuhbeutel', 'Tanzschuhbürste;10;Tanzschuhbürste', 'Tanzhose;35;Tanzhose'],
  'Nähen & Stricken': ['Nähmaschine für Einsteiger;149;Nähmaschine', 'Strickset mit Anleitung;35;Strickset', 'Schneiderpuppe;79;Schneiderpuppe', 'Rundstricknadel-Set;45;Rundstricknadeln Set'],
  'Malen & Zeichnen': ['Grafiktablett;69;Grafiktablett', 'Buntstifte in Künstlerqualität;45;Künstler Buntstifte', 'Zeichenkurs-Buch;20;Zeichnen lernen Buch'],
  Kunst: ['Kunstbuch eines Lieblingskünstlers;35;Kunstbuch', 'Kunst-Kalender;20;Kunstkalender'],
  Golf: ['Golftasche mit Ständer;149;Golfbag Standbag', 'Golfball-Sammler;20;Golfball Sammler', 'Golf-Trainingsnetz;59;Golf Übungsnetz'],
  Reiten: ['Reithelm;69;Reithelm', 'Reitjacke für den Winter;79;Reitjacke', 'Pferdedecke;69;Pferdedecke'],
};
Object.keys(MORE).forEach((h) => {
  const have = new Set((pool[h] || []).map((i) => i.title.toLowerCase()));
  pool[h] = (pool[h] || []).concat(MORE[h].map((s) => { const [t, p, q] = s.split(';'); return Object.assign({ title: t, price: Number(p) }, q ? { q } : {}); }).filter((i) => !have.has(i.title.toLowerCase())));
});
/* Alkohol-Hobbys nicht für Minderjährige */
['Rum', 'Sekt & Champagner'].forEach((c) => { if (!DB.ADULT_CATS.includes(c)) DB.ADULT_CATS.push(c); });
const CHILDREN = {};
Object.keys(PARENT).forEach((c) => { (CHILDREN[PARENT[c]] = CHILDREN[PARENT[c]] || []).push(c); });

Object.assign(DB.INTEREST_AFFINITY, {
  '3D-Druck': { m: 1.2 }, Drohnen: { m: 1.2 }, 'PC-Gaming': { young: 1.4, old: 0.2 }, Konsolenspiele: { young: 1.4, old: 0.2 }, 'Retro-Gaming': { m: 1.15 },
  Oldtimer: { old: 1.2, m: 1.2 }, Motorrad: { m: 1.2 }, Skaten: { young: 1.4, old: 0.2 }, Sneaker: { young: 1.4, old: 0.3 },
  'Make-up': { f: 1.3, m: 0.3 }, Schmuck: { f: 1.3, m: 0.6 }, Uhren: { m: 1.2 }, Hautpflege: { f: 1.2 }, 'Guter Schlaf': { old: 1.1 },
  'Oper & Klassik': { old: 1.3, young: 0.6 }, 'Museen & Ausstellungen': { old: 1.2 }, Disney: { young: 1.2 }, Horror: { young: 1.2, old: 0.6 },
  Pilates: { f: 1.3 }, Krafttraining: { m: 1.2, young: 1.2 }, Vogelbeobachtung: { old: 1.3 }, 'Gemüse & Kräuter': { old: 1.2 },
  Häkeln: { f: 1.3 }, Sticken: { f: 1.3 }, 'Torten & Patisserie': { f: 1.2 }, 'BBQ & Smoker': { m: 1.3 },
  /* kid: Gewicht bei Kindern bis 12 (Vorschläge im Profil und Finder) */
  Dinosaurier: { kid: 1.8, old: 0.1 }, 'Einhörner & Fabelwesen': { kid: 1.8, old: 0.1 }, 'Weltraum & Planeten': { kid: 1.8, old: 0.1 }, 'Fahrzeuge & Baustelle': { kid: 1.8, old: 0.1 }, Pokémon: { kid: 1.8, old: 0.1 }, Minecraft: { kid: 1.8, old: 0.1 }, Hörspiele: { kid: 1.8, old: 0.1 }, 'Ritter & Piraten': { kid: 1.8, old: 0.1 }, Zaubertricks: { kid: 1.8, old: 0.1 }, Basteln: { kid: 1.8, old: 0.1 }, 'Slime & Knete': { kid: 1.8, old: 0.1 }, Lernspiele: { kid: 1.8, old: 0.1 }, 'Draußen spielen': { kid: 1.8, old: 0.1 }, 'Puppen & Rollenspiel': { kid: 1.8, old: 0.1 },
  'K-Pop': { young: 1.5, old: 0.1, f: 1.3 }, 'Content Creation': { young: 1.5, old: 0.2 }, 'Festivals & Partys': { young: 1.4, old: 0.3 },
  Darts: { m: 1.3 }, 'Formel 1 & Motorsport': { m: 1.3 }, Handball: { young: 1.1 }, Triathlon: { old: 0.6 }, 'Crossfit & Functional': { young: 1.2, old: 0.4 },
  'Pilze sammeln': { old: 1.2 }, Imkern: { old: 1.2 }, 'Jagd & Natur': { m: 1.2, old: 1.1 }, 'Pizza backen': { m: 1.15 }, Rum: { m: 1.15 },
  'Diamond Painting': { f: 1.3, old: 1.1 }, 'Malen nach Zahlen': { old: 1.2 }, Makramee: { f: 1.3 }, 'Floristik & Trockenblumen': { f: 1.3 },
  'Parfum & Düfte': { f: 1.2 }, Bartpflege: { m: 1.3, f: 0.05 }, 'Nägel & Maniküre': { f: 1.5, m: 0.1 }, 'Haare & Styling': { f: 1.3, m: 0.6 },
  'Taschen & Accessoires': { f: 1.3 }, 'Spiritualität & Tarot': { f: 1.3 }, 'Börse & Finanzen': { m: 1.2 }, Ruhestand: { old: 1.6, young: 0.1 },
  Studium: { young: 1.5, old: 0.1 }, 'Erste eigene Wohnung': { young: 1.5, old: 0.2 }, Homeoffice: { old: 0.7 },
  Pferde: { kid: 1.4, f: 1.2 }, Kleintiere: { kid: 1.4 },
  'Münzen & Briefmarken': { old: 1.3, m: 1.2, young: 0.6 }, Sammelkarten: { young: 1.3, kid: 1.2, old: 0.3 }, 'Nordic Walking': { old: 1.5, young: 0.3 },
  'Kreuzworträtsel & Sudoku': { old: 1.5, young: 0.4 }, Kreuzfahrten: { old: 1.3, young: 0.5 }, 'Schlager & Volksmusik': { old: 1.3, young: 0.5 },
  'Hip-Hop': { young: 1.4, old: 0.2 }, Cosplay: { young: 1.4, old: 0.1 }, 'Liebesromane': { f: 1.4, m: 0.3 }, 'Großeltern & Enkel': { old: 1.8, young: 0.05 },
  'Hühner halten': { old: 1.1 }, 'Dekorieren & Feste': { f: 1.3 }, 'Poker & Casinospiele': { m: 1.2 }, 'Rock & Metal': { m: 1.1 }, 'Mittelalter & LARP': { young: 1.1 },
});

DB.INTEREST_PARENT = PARENT;
DB.INTEREST_CHILDREN = CHILDREN;
})();
