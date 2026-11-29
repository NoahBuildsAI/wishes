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

const T = { tech: 'Technik & Spiele', sport: 'Sport & Draußen', gen: 'Genuss', kreativ: 'Kreativ', home: 'Zuhause & Wohlfühlen', kultur: 'Kultur & Lernen' };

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
    'Buch über Philosophie für Einsteiger;20;Philosophie Buch', 'Zeitschrift im Jahresabo;50;Zeitschrift Abo', 'E-Reader;119;E Reader',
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
    '*Musical-Workshop;59;musical workshop', 'Glitzer-Notizbuch;12;Glitzer Notizbuch',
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
const CHILDREN = {};
Object.keys(PARENT).forEach((c) => { (CHILDREN[PARENT[c]] = CHILDREN[PARENT[c]] || []).push(c); });

Object.assign(DB.INTEREST_AFFINITY, {
  '3D-Druck': { m: 1.2 }, Drohnen: { m: 1.2 }, 'PC-Gaming': { young: 1.4, old: 0.2 }, Konsolenspiele: { young: 1.4, old: 0.2 }, 'Retro-Gaming': { m: 1.15 },
  Oldtimer: { old: 1.2, m: 1.2 }, Motorrad: { m: 1.2 }, Skaten: { young: 1.4, old: 0.2 }, Sneaker: { young: 1.4, old: 0.3 },
  'Make-up': { f: 1.3, m: 0.3 }, Schmuck: { f: 1.3, m: 0.6 }, Uhren: { m: 1.2 }, Hautpflege: { f: 1.2 }, 'Guter Schlaf': { old: 1.1 },
  'Oper & Klassik': { old: 1.3, young: 0.6 }, 'Museen & Ausstellungen': { old: 1.2 }, Disney: { young: 1.2 }, Horror: { young: 1.2, old: 0.6 },
  Pilates: { f: 1.3 }, Krafttraining: { m: 1.2, young: 1.2 }, Vogelbeobachtung: { old: 1.3 }, 'Gemüse & Kräuter': { old: 1.2 },
  Häkeln: { f: 1.3 }, Sticken: { f: 1.3 }, 'Torten & Patisserie': { f: 1.2 }, 'BBQ & Smoker': { m: 1.3 },
});

DB.INTEREST_PARENT = PARENT;
DB.INTEREST_CHILDREN = CHILDREN;
})();
