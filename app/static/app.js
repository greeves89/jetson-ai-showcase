/* KI-Labor: Kern der Oberflaeche.
   Aufgaben: Router (echte Adressen /seite per History-API), Seitenleiste mit Live-Werten, Seitenaufbau aus content.js,
   Glossar-Erklaerungen, Video-Spieler mit Kapiteln.
   GLOSSAR-FELD: #tip haengt direkt unter body (nie in der Seitenleiste, deren backdrop-filter es beschneidet), deckend; Maus-Hover, Tastaturfokus oder Tipp/Klick (haelt fest, noch einmal oder Esc oder Klick daneben schliesst).
   SCHRIFT: Groessen in rem (1rem = Browser-Standardschrift), Untergrenze .875rem; keine festen px fuer Text.

   SCHNITTSTELLE FUER BAUSTEINE (widgets.js, demos.js, demo-whisper.js)
   ---------------------------------------------------------------------
   window.KL.widgets[name] = function (root, seite) { ...; return { destroy() {} } }
   window.KL.demos[name]   = function (root, seite) { ...; return { destroy() {} } }
     root   leeres Element in einer Flaeche (class "flaeche pad"). Der Baustein baut seine Oberflaeche darin auf.
     seite  das Seitenobjekt aus INHALT.seiten[id], erweitert um seite.id.
     destroy() wird beim Seitenwechsel gerufen: Kamera stoppen, Timer, WebSockets, Hoerer entfernen.
   Hilfen:
     KL.$(sel, root) KL.$$(sel, root)         Kurzformen fuer querySelector(All)
     KL.h(tag, attrs, ...kinder)              Elemente bauen (class, html, on<ereignis>, dataset, sonst Attribute)
     KL.md(text)                              Markierungen aus content.js in sicheres HTML wandeln
     KL.mdAntwort(text)                       Antworttexte von Modellen (untrusted): Markdown (**fett**, *kursiv*, `code`, Listen, Zeilenumbrueche) als DocumentFragment
                                              aus DOM-Knoten, nie als HTML. Fuer Chat, RAG und Agent statt textContent, wenn die Antwort Markdown enthalten darf.
     KL.icon(name)                            Inline-SVG (Klasse ic)
     KL.post(pfad, objekt)                    fetch POST mit JSON, gibt Response zurueck (gleiche Herkunft, Origin geht automatisch mit)
     KL.stats.on(fn)                          fn(statsObjekt) etwa alle 1,5 s, gibt eine Abmelde-Funktion zurueck;
                                              Felder: gpu_pct, ram_mb, ram_max_mb, cpu_pct, power_w, temp_c, modelle_geladen[], frisch
     KL.stats.letzte                          zuletzt empfangene Werte oder null
     KL.zeit(ms)                              Millisekunden als "12 ms" bzw. "1,2 s"
     KL.gruppe(titel, zeilen, {fuss, aktion, klasse})  Einstellungsgruppe (inset grouped): kleine Ueberschrift, Zeilen mit 44 px,
                                              Erlaeuterung (fuss) darunter, Hauptaktionen (aktion: Pill-Buttons) am Ende
     KL.zeile(beschriftung, steuerelement, id, stapel) Zeile in einer Gruppe: links Beschriftung, rechts Steuerelement (Auswahl, Zahlenfeld, Chips)
     KL.beispiele()                           Promise auf /static/beispiele/manifest.json ({usecases:[...]}), gecacht
     seite.query                              Abfrage der Adresse, z. B. /anlernen?beispiel=fertigung-teile -> {beispiel:"fertigung-teile"}
   ADRESSEN: Seiten liegen unter /<id> (Startseite /). Links der Form href="#/<id>" oder "#/<id>?beispiel=x" funktionieren
     weiter: Klicks darauf werden abgefangen und ohne Neuladen auf die echte Adresse gelegt; ein gesetztes
     location.hash = "#/id" und alte Lesezeichen werden per replaceState auf die saubere Adresse umgeleitet.
   SICHERHEIT: Server-, Modell- und Nutzertexte NUR per textContent oder h(...) mit Text einsetzen, nie ueber
   html: oder innerHTML. KL.md() ist nur fuer eigene, statische Texte aus content.js gedacht.
   CSS-Klassen stehen in style.css (flaeche, pad, btn, chip, regler, live, pipe, erklaerung, ...).
   LERNPLATTFORM (alles nur im Browser, nichts wird gesendet):
     Seitenfeld downloads: [{text, sub, href}]   Dateikarten mit Download-Knopf rechts, immer sichtbar direkt unter dem Seitenkopf, href nur unter /static/ (PDF), öffnet in neuem Tab
     Seitenfeld lernziele: ["Du kannst ...", ...]   2 bis 4 Sätze, stehen oben auf der Seite; daneben die Lesezeit (kurz und genau, aus der Wortzahl)
     Abschnittsfeld mathe: {p: [...]}                 erscheint nur, wenn der Schalter "Mit Mathe" an ist (localStorage kl-mathe)
     Fortschritt: Eine Seite zaehlt als gelesen, wenn das Seitenende erreicht ist (mindestens 5 s nach dem Oeffnen) oder das Quiz fertig ist
       (localStorage kl-gelesen, kl-zuletzt). INHALT.lernpfade (content-laien.js) benennt die Pfade; unbekannte Seiten-IDs fallen still weg.
     Weg: Startseite mit sechs Rollen (siehe WEGE), kl-weg (ein Wort): mit Einwilligung (kl-merken) in localStorage, sonst nur in sessionStorage (dieser Tab). /?weg=schule wirkt ohne zu speichern.
     Fortschritt (kl-gelesen, kl-ausprobiert, kl-zuletzt) liegt ohne Einwilligung in sessionStorage (Neuladen behaelt ihn, Tab schliessen loescht ihn) und mit Einwilligung
       (localStorage kl-merken = "1", nie vorbelegt; Schalter im Fenster "Rolle aendern", "Fortschritt merken" in der Fusszeile) dauerhaft in localStorage. KL.merken liest, KL.merkenSetzen(an) setzt.
     Wege: schule, lehrende, erwachsene (Alias neugierig), technik, beruf, eltern. Jeder /?weg=... wirkt wie /?weg=schule, ohne zu speichern.
     KL.weg liefert den aktiven Weg oder null, KL.gelesen(id) ob eine Seite als gelesen gilt.
     Fenster "Rolle aendern" (laien.js, Texte INHALT.willkommen): oeffnet NUR auf Wunsch ("Rollenname wie im Fenster (z. B. "Ich will KI verstehen)" in der Kopfzeile, KL.willkommen.oeffnen),
       nie von selbst beim Erstbesuch (die Rollen stehen schon im Kopf der Startseite). Nutzt KL.wegListe() und KL.wegWaehlen(schluessel).
   RECHNERSTATUS: KL.rechner.lage(statsObjekt) liefert {zustand: "frei"|"vorbereiten"|"rechnet"|"voll", aktiv, wartend, parallel, gpu, vorbereiten} aus der Warteschlange des Servers,
     KL.rechner.satz(d) den Klartext. Startseite, Seitenleiste und Chat nutzen NUR diese Funktion ("bereit und frei" nie, solange Anfragen laufen oder warten).
   CHECKLISTEN-HAKEN: KL.haken.lesen(seitenId) / schreiben(seitenId, [Nummern]): mit Einwilligung (kl-merken) in localStorage kl-haken-<id>, sonst nur in der Sitzung
     (sessionStorage); "Fortschritt merken" aus leert die dauerhaften Haken. Das Dokument meldet Wechsel mit dem Ereignis kl-merken-geaendert.
   DRUCK: Jede Lernseite beginnt mit einem Druckkopf (.druck-kopf: Titel, Adresse, nur im Druck sichtbar); laien.css blendet im Druck Bedienelemente aus.
   SUCHE (Handy: flache Liste ohne Gruppenkoepfe, Bereich als Marke je Treffer, Trefferzahl in #such-status; Escape gibt den Fokus an den Menueknopf zurueck)
   SUCHE (Ueberlagerung, Tippfehler): Am Desktop zieht die Trefferliste waehrend der Suche in #such-panel (breite Flaeche ueber dem Inhalt: Titel, eine Zeile Auszug, Bereich); Esc oder Klick daneben schliesst.
     Ohne exakten Treffer wird mit dem naechstliegenden bekannten Wort gesucht (Damerau-Levenshtein plus Trigramme ueber dem Wortschatz der Seiten, ohne Abhaengigkeit) und "Meintest du / Meinten Sie ..." gezeigt.
   STATUSPUNKT: rechnerArt(d, fehl) -> "laedt" (grau), "bereit" (gruen), "last" (gelb), "aus" (rot nur nach zwei fehlgeschlagenen Abfragen in Folge); KL.stats.zustandOn(fn) meldet nach jeder Abfrage.
   FUSSZEILE: fussAnredeNeu() setzt die Urfassung des Server-Texts bei jedem Anredewechsel neu ein, der Beobachter schreibt sie in die Anrede der Rolle um.
   SUCHE: Mehrwort-Anfragen zeigen Seiten mit ALLEN Woertern zuerst, Seiten mit einzelnen Woertern in einem eigenen Block danach. Die Rolle gewichtet die Treffer:
     Seitenfeld rollen (Liste von Wegen, z. B. ["eltern"]), sonst "Fuer dich", Pfad oder Gruppe der Rolle; Schulseiten stehen bei anderen Rollen weiter hinten.
   QUIZ (Seitenfeld quiz: [{frage, optionen, richtig, erklaerung, abschnitt?}]): Antworten werden bei jedem Aufbau gemischt (input.value bleibt der urspruengliche
     Index, richtig gilt weiter). Maus und Touch werten sofort aus, mit der Tastatur waehlen die Pfeiltasten nur und Enter oder "Antwort pruefen" bestaetigt.
     Richtig und falsch tragen Symbol und Text. "Noch einmal" baut das Quiz neu auf. Optional abschnitt (Abschnitts-id, Ueberschrift oder laufende Nummer ab 1):
     nach einer falschen Antwort fuehrt ein Link zurueck zu diesem Abschnitt.
   ZEITANGABEN: Lesezeit = Wortzahl des sichtbaren Lesemodus durch 160 je Minute. Unterrichtseinheiten (typ lektion, Gruppe "Für die Schule", Feld minuten
     oder Seiten-id mit "-stunde-N") zeigen "45 Minuten Unterricht" statt der Lesezeit, auf Karten und im Seitenkopf gleich.
     Karten, Pfade und Reihen nennen EINE Summe aus Lesen, Video, Quiz (30 s je Frage) und Labor: "rund 50 Minuten" (summeMinuten rundet auf, rundMinuten ab 20 Minuten auf 5 auf), nie "Lesen plus Video plus Labor".
     Pfadnamen tragen KEINE Minuten (content-laien.js, lernpfade[].name); die Zeit eines Pfades steht nur als Zusatz und kommt aus EINER Rechnung ueber die Seiten der Pfaddefinition (pfadMinuten).
   FOKUS: Rollenwahl auf der Startseite (wegWaehlen -> wegAngekommen): nach oben, Fokus auf die neue h1, Ansage ueber #kl-ansage. Quiz: nach der Antwort Fokus auf die Rueckmeldung.
     Suche: Menueeintraege bekommen beim Markieren eine id (aria-activedescendant). Dialoge in laien.js haben eine Fokusfalle (fokusFalle).
   STARTSEITE OHNE ROLLE (Entscheidung 06.12.2026): Hero, Schaufenster (#schaufenster: Punkte-Labor verkleinert mit Abstimmung der fuenf Nachbarn, laeuft von selbst, Anhalten-Knopf,
     Pfeiltasten und Ziehen; daneben Watt, Temperatur, Auslastung aus KL.stats, fehlende Werte weg; "Die Sprachmodelle rechnen auf einem Jetson im Labor."; ohne Bewegung bei prefers-reduced-motion),
     Rollenwahl in einer Zeile, drei Einstiegskarten (Neu hier, Betrieb, Betrug), zugeklappt "Alle Pfade und Bereiche" (#weitere) in zwei Teilen: "Lernpfade" (#lernpfade: hoechstens
     vier Einstiegspfade INHALT.startPfade, Stufenpfade und alle uebrigen Pfade zugeklappt unter "Alle Pfade", #pfade-rollen) und "Bibliothek" (#bibliothek, zugeklappt, "n Bereiche, m Seiten"). Mit Rolle zeigt #lernpfade nur
     die weiteren Pfade der Rolle (der Rollenpfad steht oben als "Mein Pfad"), die Rollenauswahl steht ohne Rolle nur in der Zeile oben (rollenZeile), nie noch einmal im Block.
     "Neu hier" ist der Lernpfad "neu-hier" (INHALT.lernpfade, Abschluss in INHALT.pfadAbschluss), "Hier anfangen" und alle Schrittlinks tragen ?pfad=neu-hier.
   LABOR ZUERST (Seiten mit widget oder demo, nicht widgetNach): Seitenbreite bekommt die Klasse labor-vorn. Reihenfolge: Kopf (gestrafft, h1 hoechstens 2,5rem, Lernziele als Chip in der Kennzahlenzeile),
     Labor, dann das Video als kompakte Vorschau (.video-vorschau: Standbild, Laenge, Titel; Klick oeffnet den Spieler an Ort und Stelle, startet ihn und setzt den Fokus auf den Abspielknopf), danach die Abschnitte.
     Seiten ohne Labor zeigen das Video wie bisher gross vor den Abschnitten (videoBlock(ids, kompakt)).
   LESEPOSITION: Beim Wechsel Kurz lesen/Genau lesen merkt leseAnker() den obersten sichtbaren Baustein samt Abstand zum Fensterrand, leseAnkerHalten() scrollt danach dorthin zurueck.
   VIDEOSPIELER: Native Steuerung aus (kein controls); eine eigene Leiste (.spieler-leiste) unter Bild und Untertitelzeile: Abspielen/Pause, Zeit, Zeitleiste (range, aria-valuetext), Ton und Lautstaerke,
     Untertitel, Breiter, Vollbild; alle Knoepfe 44 px mit Namen. Das Bild (.spieler) ist fest 16:9. Leertaste/K und Pfeil links/rechts (5 s) wirken mit Fokus irgendwo im Spieler (auch im Vollbild); Pos1/Ende auf der Zeitleiste.
   VIDEOSPIELER: "Vollbild" legt den Container (Bild, Untertitelzeile, Leiste, Knopf "Schließen", Hinweis "Handy quer halten" unten) in den Vollbildmodus; "Breiter" blendet die Seitenleiste aus
     und begrenzt die Breite so, dass die Untertitelzeile im Fenster bleibt. Im Vollbild liegt der Fokus im Container (Leertaste und K = Pause oder Weiter, Pfeil links/rechts = 5 s), Untertitel ab 3,4 % der Hoehe (clamp, Beamer), beim Schliessen kehrt der Fokus auf den Vollbild-Knopf zurueck.
     "Text zum Video" (aufklappbar) laedt die VTT-Datei, Zeitmarken springen. Faellt /api/videos aus oder
     antwortet nicht binnen 12 Sekunden, zeigt der Block eine Meldung mit "Neu laden".
   TEXTAUSZEICHNUNG KL.md: **fett**, `code`, [[glossar|Text]], {{seite|Text}} und [Text](Adresse). Adressen nur mit https:// oder / am Anfang
     (kein // und keine anderen Schemata, sonst bleibt es Klartext); alles wird zuerst escaped. Externe Adressen (https://) bekommen
     rel="noopener noreferrer" und target="_blank", die Klasse md-link ist am Handy mindestens 44 px hoch. Interne (/seite) laufen im Router.
   BEGRIFFE AUTOMATISCH: begriffeMarkieren() macht Glossar-Begriffe bei der ersten Nennung in den Kernsaetzen (a.kurz) antippbar, widgetBegriffe() haengt Erklaerknoepfe an Reglerbeschriftungen;
     BEGRIFF_NICHT haelt Alltagswoerter heraus, BEGRIFF_ALIAS nennt weitere Schreibweisen. Der Lesehinweis spricht von antippbaren Begriffen nur, wenn im sichtbaren Text welche stehen.
     WORTWAHL JE GERAET: KL.geste("klicke", "tippe") liefert am Rechner mit Maus das erste, am Touchgeraet das zweite (wie KL.zeigerFein).
   ABSCHNITTSFELD admin: [Absaetze] Technikdetails fuer Betreiber, immer zugeklappt unter "Für Admins: Technikdetails" (beide Lesemodi). code: [{..., umbruch: true, knopf: "Brief kopieren"}]
     setzt normale Schrift mit Zeilenumbruch statt Quelltext in fester Breite und benennt den Knopf um (Briefe, Mustersaetze).
   BAUSTEIN IM ABSCHNITT: Abschnittsfeld widget: "name" haengt KL.widgets[name] unter den Text des Abschnitts (immer sichtbar), neben dem Seitenfeld widget.
     Beispiel: der Abschnitt "kamera" der Seite kosten-energie mit widget: "kosten-kamera" (Kostenrechner Handpruefung gegen Kamerasystem, widgets-prognose.js).
   CODEBLOECKE: Abschnittsfeld code: [{titel, sudo, text}] (nur bei Anleitungen, Beispiel: Seite selbst-bauen). text ist roher Text, der per
     textContent in <pre><code> kommt (wie md() nie als HTML) und genau so kopiert wird; titel ist die Beschriftung; sudo ist ein Satz mit dem Grund
     und zeigt die Markierung "braucht sudo". Der Knopf "Kopieren" ist mindestens 44 px hoch, nutzt navigator.clipboard und notfalls execCommand;
     die Stile stehen inline in codeBlock() (style.css gehoert anderen). Der Block steht im aufklappbaren Teil des Abschnitts, nach den Absaetzen.
   MENUE UND STARTSEITE: Das Menue zeigt beim Start nur Suche, "Fuer dich" (INHALT.menue.fuerDich, hoechstens 14 Seiten) und den Block
     "Alle Bereiche" (breite Fenster: offen, die fuenf Bereiche selbst zugeklappt; bis 960 px zugeklappt): fuenf Oberbereiche (INHALT.menue.bereiche: Verstehen, Ausprobieren, Schule, Betrieb, Ueber und Sicherheit, aufklappbar, immer nur einer offen) mit den
     bisherigen Bereichen als Gruppen darunter; die Gruppe der aktiven Seite und ihr Oberbereich sind offen. Jede Seite hat genau EINEN Hauptlink (a.nav[data-id]); Seiten aus
     INHALT.menue.zusatz ("Sicherheit") stehen nur dort, weitere Fundorte sind gekennzeichnete Querverweise (INHALT.menue.auchIn, a.nav-quer ohne data-id, "auch in ...").
     Die Suche zeigt weiter eine flache Trefferliste der Gruppen (navEinhaengen). Die Startseite zeigt je Rolle INHALT.startRollen (Ueberschrift, Satz, Bloecke), alles Uebrige liegt unter "Weitere Wege".
     Karten (karte()) haben immer Kopfzeile, Titel, Satz und Fuss; der Fuss liegt unten (margin-top:auto), damit Knoepfe in einer Zeile stehen.
     Der Rohtext der Startseite fuer Suchmaschinen (scripts/seo_bauen.mjs) bleibt unveraendert; die Rolle aendert nur die Darstellung im Browser.
   RUNDE 5 (Chat und Lernseiten):
     KL.kopieren(text)                 Zwischenablage mit Notloesung, gibt true/false zurueck.
     KL.mdAntwort                      zeigt Codezaeune (```sprache ... ```) als Block .antwort-code (Monospace, scrollbar, Knopf Kopieren), Inline-Code als code.
     KL.datenHinweis()                 die EINE Warnung am Chat-Feld (Modell, Daten, Alter, Kennzeichnung).
     KL.promptBlock(titel, text)       Beispiel-Prompt mit Kopieren und "Im Chat ausprobieren" (sessionStorage kl-chat-vorlage, der Chat fuellt nur sein Feld).
                                       Auf prompts-schule, prompts-alltag, prompting und prompts-fuer-schueler werden Abschnittsfelder code, beispiel (Text oder {titel,text}),
                                       Listenpunkte der Form **Titel:** „Text“ und alltag-Saetze "Beispiel: ..." so dargestellt; code mit prompt: true auch auf anderen Seiten.
     KL.chatAnrede()                   "du" oder "sie" fuer die Antworten des Chats: Seitenfeld anrede, sonst Rolle (beruf, erwachsene: sie). promptBlock merkt sie in kl-chat-anrede.
     Chat /api/chat Body: {nachricht, temperatur, kurz, anrede}: anrede ("du" oder "sie", sonst ignoriert) setzt den Systemprompt (Anrede fest, Deutsch, sachlich, Betrug: auflegen/zurueckrufen/110,
     keine erfundenen Preise); kurz true fuegt "hoechstens 5 Saetze oder 6 Stichpunkte" hinzu und begrenzt num_predict (KURZ_MAX_TOKEN, 120, etwa 30 Sekunden).
     Suche: Pfeiltasten (aria-activedescendant), Enter oeffnet den ersten Treffer, Escape schliesst; passende INHALT.lernpfade erscheinen als Karte "Lernpfad" vor den Seiten.
     SPRUNGMARKEN: Seiten mit mehr als 5 Abschnitten oder mehr als 3 Bildschirmen zeigen den aufklappbaren Block "Auf dieser Seite" (nicht im Druck), mit Seitenfeld sprungOffen: true schon aufgeklappt. Seitenfeld bilderImMehr: true legt die Abschnittsbilder unter "Mehr dazu".
     DRUCK: Mehr-dazu-Teile werden gedruckt, Quiz nur mit seite.typ "arbeitsblatt" oder seite.quizDruck, Downloads als Hinweis "Als PDF: Dateiname", Kopf mit oeffentlicher Adresse.
     MENUE MIT ROLLE (Entscheidung 03.12.2026, docs/entscheidung-navigation-lernpfade.md): hoechstens 8 Eintraege: Start, Mein Pfad (n von m, springt zum naechsten
       offenen Schritt des Rollenpfades, rollenPfad()), die drei Einstiege INHALT.menue.einstiege, "Alle Bereiche" (bis 960 px zugeklappt), "Rolle aendern".
     STARTSEITE MIT ROLLE: Knopf "Weiter: Titel, Schritt n von m" (ohne Fortschritt "Mit Schritt 1 starten"), Schrittliste mit Haken, "Direkt zu" (die drei Einstiege),
       alles Uebrige (Rollenbloecke, Lernpfade, Bereiche, Hinweise) in einem zugeklappten Block #alle-pfade.
     KAPITEL (Schritt 2, Entscheidung A, B, E): Pfade stehen in Kapiteln mit hoechstens 5 Schritten (INHALT.lernpfade[].kapitel, pfadBauen() liefert ids + kap). Anzeige
       "Kapitel 2 von 4 · Schritt 3 von 5" (kapitelText), "Mein Pfad" als Kapitelliste (aktuelles offen, Zeit je Kapitel EINE Angabe aus zeitText). Im Pfad hakt die
       Abschlusskarte am Seitenende ab (schrittKarte: "Schritt n erledigt", Stand im Pfad, naechster Schritt mit Titel und Zeit; erledigt, sobald sie im Bild war (IntersectionObserver) ODER Weiter gedrueckt wurde,
       gelesenMerken haelt Menue und Zaehler sofort auf dem Stand; die 5-Sekunden-Regel der Einzelseiten gilt dort nicht), Haken in "Mein Pfad" sind Knoepfe mit aria-pressed (gelesenZurueck). Der
       Merken-Streifen (merkenStreifen) fragt EINMAL je Sitzung (erste Pfadseite, auch unbeantwortet: sessionStorage kl-merken-gezeigt); Ja = merkenSetzen(true), Nein gilt nur fuer die Sitzung.
       Im Pfad stehen Zurueck, Pfadtext und Fortschrittsbalken in EINER Zeile (zurueckZeile(pfadBalken)); Seitenkoepfe ausser der Startseite haben keine Symbolkachel. Letzter Schritt eines Kapitels: kapitelEndeBlock
       (drei Merksaetze, Merkblatt drucken, Weiter mit Kapitel n+1; im letzten Kapitel fuehrt der Weiter-Knopf auf die Abschlussseite). Am Handy steht der Weiter-Knopf sticky unten (laien.css).
     PFADABSCHLUSS: Die versteckte Seite /pfad-geschafft?pfad=<id> (Typ "abschluss", content-laien.js, abschlussSeite) zeigt "Geschafft", drei Merksaetze ueber den ganzen Pfad (merkSaetze),
       den eigenen Quizstand (quizStand: Schluessel kl-quiz-<seite>, nur im Browser, mit Einwilligung kl-merken dauerhaft, sonst sessionStorage; geschrieben beim Abschluss eines Quiz),
       eine Frage zum Nachdenken (INHALT.pfadAbschluss[pfad].transfer), "Merkblatt drucken" (window.print, nur dieser Block) und den Weg danach (pfadWeiter: Ziel des Pfades,
       Folgepfad, Einstiege der Rolle). Die Startseite zeigt nach dem Abschluss dasselbe Ziel als Hauptaktion, "noch einmal von vorn" nur als kleinen Link.
     EHRLICHER FORTSCHRITT: "angesehen" = gelesen (Seitenende im Bild oder Weiter), "ausprobiert" = ein Labor der Seite wurde bedient (baustein: input/change/Klick auf Bedienelemente) oder ein Quiz beantwortet
       (ausprobiertMerken, kl-ausprobiert, gleiche Einwilligung wie kl-gelesen). Abschlusskarte und Abschlussseite sagen "n von m Schritten angesehen, davon k ausprobiert" (schrittStand, eine Zaehlung).
     CHAT VORWAERMEN: chatVorwaermen() (POST /api/chat/vorwaermen, einmal je Sitzung, Schluessel kl-chat-warm wie demos.js) am Schritt 1 eines Pfades mit Chat und bei der Rollenwahl (wegWaehlen).
     WEITER-LEISTE im Pfad am Handy: erst fest unten (Klasse "fest", leisteSpaetFest), wenn das Labor der Seite ganz durchgescrollt ist; hoechstens 56 px hoch.
     zeigerFein(): feiner Zeiger (Maus)? Am Touchgeraet sagen Hinweise "Tippe ..." und das Quiz nennt keine Pfeiltasten (KL.zeigerFein fuer die Bausteine).
     PFADANGABEN NUR IM AKTIVEN PFAD: pfadFuer(id) kennt nur den per ?pfad= oder pfadMerken gewaehlten Pfad, nie einen Rueckfall aus der Rolle. Im Pfad steht am
       Seitenende genau ein Knopf "Weiter: <naechste Seite>", andere Verweise liegen unter "Mehr Seiten".
   BILDER UND LESEMODUS (docs/visuals.md): KL.visual(spec) baut ein Bild (visuals.js), KL.montiere({destroy}) haengt Aufraeumer an die Seite,
     KL.lesemodus ist "kompakt" (Standard) oder "ausfuehrlich" (Zuweisung wechselt und merkt sich die Wahl), KL.hatIcon(name) prueft Icon-Namen. */
(function () {
  "use strict";
  const INHALT = window.INHALT;
  const V = (document.currentScript && new URL(document.currentScript.src).search) || "";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "dataset") Object.assign(e.dataset, v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }

  /* ------------------------------------------------------------ Symbole (lucide-Stil) */
  const ICON = {
    start: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
    karte: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    ml: '<circle cx="7" cy="16" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="17" cy="14" r="1.6"/><path d="M4 4v16h16"/>',
    genki: '<path d="M4 6h16M4 12h10M4 18h14"/>',
    robotik: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5M9.5 13.5h.01M14.5 13.5h.01M3 13v3M21 13v3"/><circle cx="12" cy="4" r="1"/>',
    business: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    gesicht: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    objekt: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    anlernen: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    rag: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="11" cy="14" r="2.3"/><path d="M13 16l2.5 2.5"/>',
    agent: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2V11M12 11l-6 6M12 11l6 6"/>',
    whisper: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
    bild: '<rect x="3" y="3" width="18" height="18" rx="2.6"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="8.5" r="1.5"/>',
    faceswap: '<circle cx="9" cy="10" r="4.5"/><circle cx="15.5" cy="14" r="4.5"/>',
    hardware: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    live: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  };
  // Grosse lucide-Auswahl aus icons.json (scripts/icons_bauen.mjs), einmal beim Start nachgeladen. Ohne Datei bleibt es beim kleinen Set.
  // Die Pfade stammen aus der eigenen, eingecheckten Datei (nie aus Spezifikationen oder Nutzertexten).
  let LUCIDE = {};
  function iconsLaden() {
    return fetch("/static/icons.json" + V, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {}))
      .then((j) => { if (j && typeof j === "object") LUCIDE = j; }).catch(() => { /* bleibt beim kleinen Set */ });
  }
  const eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const hatIcon = (name) => eigen(ICON, name) || eigen(LUCIDE, name);
  function icon(name) {
    const w = document.createElement("span");
    const innen = eigen(ICON, name) ? ICON[name] : eigen(LUCIDE, name) ? LUCIDE[name] : ICON.info;
    w.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + innen + "</svg>";
    return w.firstChild;
  }

  /* ------------------------------------------------------------ Text mit Markierungen */
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  /** Adresse fuer [Text](Adresse): nur https://... oder /pfad (nicht //), ohne Leerzeichen, Anfuehrungszeichen, spitze Klammern, * und Backtick. */
  const LINK_OK = /^(?:https:\/\/[^\s"'<>*`\\]+|\/(?!\/)[^\s"'<>*`\\]*)$/;
  const LINK_RE = /\[([^\[\]]+)\]\(([^()\s]+)\)/g;
  function md(t) {
    let s = esc(String(t));
    const links = [];
    s = s.replace(LINK_RE, (m, text, url) => {
      if (!LINK_OK.test(url)) return text;                                         // keine erlaubte Adresse: nur der Text
      const extern = url.startsWith("https://");
      links.push('<a class="md-link' + (extern ? " ext" : "") + '" href="' + url + '"' + (extern ? ' rel="noopener noreferrer" target="_blank"' : "") + ">" + text + "</a>");
      return "\u0001" + (links.length - 1) + "\u0001";
    });
    s = s.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, k, anzeige) => {
      const g = INHALT.glossar[k];
      if (!g) return anzeige || k;
      return '<button type="button" class="gl" data-gl="' + k + '">' + (anzeige || g[0]) + "</button>";
    });
    // {{seite|Text}} oder {{seite?beispiel=id|Text}} (Abfrage erlaubt: Buchstaben, Ziffern, - _ = &)
    s = s.replace(/\{\{([a-z0-9-]+)(\?[a-z0-9_=&-]+)?\|([^}]+)\}\}/g, (m, id, abfrage, text) => '<a href="#/' + id + (abfrage || "") + '">' + text + "</a>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s.replace(/\u0001(\d+)\u0001/g, (m, i) => links[Number(i)] || "");
  }
  /** Antworttexte von Modellen (untrusted): Markdown NUR als DOM-Knoten mit textContent, nie als HTML.
      Unterstuetzt **fett**, *kursiv*, `code`, Ueberschriften (als fetter Absatz), Listen (-, *, 1.) und Zeilenumbrueche. */
  function mdInline(text) {
    const teile = [];
    const re = /(\*\*([^*\n]+?)\*\*|`([^`\n]+)`|(?<![*\w])\*([^*\s][^*\n]*?)\*(?![*\w])|__([^_\n]+?)__)/g;
    let i = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > i) teile.push(text.slice(i, m.index));
      if (m[2] != null) teile.push(h("strong", null, m[2]));
      else if (m[3] != null) teile.push(h("code", null, m[3]));
      else if (m[4] != null) teile.push(h("em", null, m[4]));
      else teile.push(h("strong", null, m[5]));
      i = m.index + m[0].length;
    }
    if (i < text.length) teile.push(text.slice(i));
    return teile;
  }
  /* Kopieren in die Zwischenablage (Antwortcode, Beispiel-Prompts, Codebloecke): gibt true zurueck, wenn es geklappt hat. */
  async function kopieren(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      try {
        const t = document.createElement("textarea"); t.style.cssText = "position:fixed;opacity:0"; t.setAttribute("aria-hidden", "true"); t.value = text;
        document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return !!ok;
      } catch (e2) { return false; }
    }
  }
  /* Codeblock einer Modellantwort: Monospace mit Einrueckung, waagerecht scrollbar, Knopf "Kopieren". text kommt per textContent, nie als HTML. */
  function antwortCode(sprache, code) {
    const status = h("span", { class: "ac-status", role: "status", "aria-live": "polite" });
    let zurueck = 0;
    const knopf = h("button", { type: "button", class: "btn klein ac-knopf", onclick: async () => {
      status.textContent = (await kopieren(code)) ? "Kopiert." : "Nicht kopiert. Markiere den Text und kopiere ihn mit Strg+C.";
      clearTimeout(zurueck); zurueck = setTimeout(() => { status.textContent = ""; }, 2500);
    } }, icon("copy"), "Kopieren");
    return h("div", { class: "antwort-code" },
      h("div", { class: "ac-kopf" }, h("span", { class: "ac-sprache" }, sprache || "Code"), h("span", { class: "ac-rechts" }, status, knopf)),
      h("pre", { tabindex: "0", role: "region", "aria-label": "Codebeispiel" + (sprache ? " " + sprache : "") }, h("code", null, code)));
  }
  function mdAntwort(text) {
    const wurzel = document.createDocumentFragment();
    const zeilen = String(text == null ? "" : text).replace(/\r/g, "").split("\n");
    let liste = null, absatz = [], code = null;
    const absatzEnde = () => {
      if (!absatz.length) return;
      const p = h("p", { class: "md-p" });
      absatz.forEach((z, k) => { if (k) p.append(document.createElement("br")); p.append(...mdInline(z)); });
      wurzel.append(p); absatz = [];
    };
    for (const roh of zeilen) {
      const z = roh.replace(/\s+$/, "");
      let m;
      if (code) {                                   // innerhalb eines Zaunes: Zeilen unveraendert (Einrueckung bleibt)
        if (/^\s*```\s*$/.test(z)) { wurzel.append(antwortCode(code.sprache, code.zeilen.join("\n"))); code = null; }
        else code.zeilen.push(roh.replace(/\s+$/, ""));
        continue;
      }
      if ((m = /^\s*```\s*([\w+#.-]*)\s*(.*)$/.exec(z))) {
        absatzEnde(); liste = null;
        const rest = m[2];
        if (/```\s*$/.test(rest)) { wurzel.append(antwortCode(m[1], rest.replace(/```\s*$/, ""))); continue; }       // Einzeiler ```code```
        code = { sprache: m[1], zeilen: rest ? [rest] : [] };
        continue;
      }
      if (!z.trim()) { absatzEnde(); liste = null; continue; }
      if ((m = /^\s*([-*\u2022])\s+(.*)$/.exec(z)) || (m = /^\s*(\d+)[.)]\s+(.*)$/.exec(z))) {
        absatzEnde();
        const geordnet = /\d/.test(m[1]);
        if (!liste || liste.geordnet !== geordnet) { liste = { geordnet, el: h(geordnet ? "ol" : "ul", { class: "md-liste" }) }; wurzel.append(liste.el); }
        liste.el.append(h("li", null, ...mdInline(m[2])));
        continue;
      }
      if ((m = /^#{1,4}\s+(.*)$/.exec(z))) { absatzEnde(); liste = null; wurzel.append(h("p", { class: "md-p md-kopf" }, h("strong", null, ...mdInline(m[1])))); continue; }
      liste = null;
      absatz.push(z);
    }
    absatzEnde();
    if (code) wurzel.append(antwortCode(code.sprache, code.zeilen.join("\n")));        // Zaun noch offen (Antwort laeuft oder wurde abgebrochen)
    return wurzel;
  }
  /* EINE kurze Warnung am Chat (am Eingabefeld, nicht mehr zusaetzlich im Seitenkopf): kleines Modell, Antworten koennen falsch sein, keine Personendaten, Altersregel
     und Kennzeichnung des KI-Modells samt Llama-Lizenz. Ohne Anrede formuliert (Infinitive), gilt also fuer Du- und Sie-Ansichten gleich. */
  function datenHinweis() {
    return h("div", { class: "daten-hinweis ki-hinweis", role: "note", dataset: { testid: "daten-hinweis" } }, icon("shield-check"),
      h("div", null, h("p", null, h("b", null, "Kleines Modell zum Verstehen: "), "Die Antworten eines KI-Modells können falsch sein, nichts davon ungeprüft verwenden. ",
        "Keine Patienten-, Mandanten-, Kunden- oder Personendaten eingeben. Unter 16: bitte gemeinsam mit einer erwachsenen Person. ", h("a", { href: "/lizenzen" }, "Built with Llama"))));
  }
  const zeit = (ms) => (ms < 1000 ? Math.round(ms) + " ms" : (ms / 1000).toFixed(1).replace(".", ",") + " s");
  function post(pfad, obj) {
    return fetch(pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj || {}) });
  }

  /* ------------------------------------------------------------ Glossar-Erklaerung
     Das Feld haengt direkt unter body (nie in der Seitenleiste: deren backdrop-filter macht position:fixed relativ zur Leiste und overflow:hidden schneidet es ab).
     Zeigen: Maus ueber dem Begriff, Tastaturfokus (nur :focus-visible) oder ein Tipp/Klick. Ein Tipp/Klick haelt es fest ("fest"); noch einmal tippen,
     Esc oder ein Klick daneben schliesst es. Beim ersten Tipp erscheint es sofort (Beruehrung loest kein Hover aus). aria-describedby steht am Begriff, solange es offen ist. */
  const tip = h("div", { class: "tip", role: "tooltip", id: "tip" });
  let tipFuer = null, tipFest = false;
  function tipPlatz() {
    if (!tipFuer) return;
    const r = tipFuer.getBoundingClientRect();
    const vb = window.innerWidth, vh = window.innerHeight, rand = 12;       // mindestens 12 px Abstand zum Rand (am Handy vorher 8)
    tip.style.left = "0px"; tip.style.top = "0px";
    const b = tip.getBoundingClientRect();
    const x = Math.min(Math.max(rand, r.left + r.width / 2 - b.width / 2), Math.max(rand, vb - b.width - rand));
    let y = r.bottom + 10;       // bevorzugt unter dem Begriff: so bleibt der Satz davor lesbar
    const platzUnten = vh - rand - y, platzOben = r.top - 10 - rand;
    if (b.height > platzUnten && platzOben > platzUnten) y = r.top - b.height - 10;       // nur wenn unten klar weniger Platz ist als oben: darüber
    y = Math.min(Math.max(rand, y), Math.max(rand, vh - b.height - rand));    // nie aus dem Bild
    tip.style.left = Math.round(x) + "px"; tip.style.top = Math.round(y) + "px";
  }
  function tipAus() {
    if (tipFuer) tipFuer.removeAttribute("aria-describedby");
    tip.classList.remove("auf", "fest"); tipFuer = null; tipFest = false;
  }
  function tipZeigen(btn, fest) {
    const g = INHALT.glossar[btn.dataset.gl];
    if (!g) return;
    if (tipFuer && tipFuer !== btn) tipFuer.removeAttribute("aria-describedby");
    tip.replaceChildren(h("b", null, g[0]), g[1]);
    tipFuer = btn; tipFest = !!fest;
    btn.setAttribute("aria-describedby", "tip");
    tip.classList.toggle("fest", tipFest);
    tip.classList.add("auf");
    tipPlatz();
  }
  const glVon = (e) => (e.target && e.target.closest ? e.target.closest(".gl") : null);
  document.addEventListener("pointerover", (e) => { const b = glVon(e); if (b && e.pointerType === "mouse" && !tipFest) tipZeigen(b, false); });
  document.addEventListener("pointerout", (e) => { if (glVon(e) && e.pointerType === "mouse" && !tipFest) tipAus(); });
  document.addEventListener("focusin", (e) => { const b = glVon(e); if (b && !tipFest && b.matches(":focus-visible")) tipZeigen(b, false); });
  document.addEventListener("focusout", (e) => { if (glVon(e) && !tipFest) tipAus(); });
  document.addEventListener("click", (e) => {
    const b = glVon(e);
    if (b) { if (tipFuer === b && tipFest) tipAus(); else tipZeigen(b, true); return; }
    if (tipFuer && !(e.target.closest && e.target.closest("#tip"))) tipAus();       // Klick daneben schliesst
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tipFuer) tipAus(); });
  window.addEventListener("scroll", () => { if (tipFuer) { if (tipFuer.isConnected) tipPlatz(); else tipAus(); } }, { capture: true, passive: true });
  window.addEventListener("resize", () => { if (tipFuer) tipPlatz(); });
  window.addEventListener("popstate", tipAus);

  /* ------------------------------------------------------------ Live-Werte */
  const stats = {
    letzte: null,
    fehl: 0,                      // Abfragen in Folge ohne Antwort; erst ab 2 gilt der Rechner als nicht erreichbar
    _h: new Set(),
    _z: new Set(),
    on(fn) { this._h.add(fn); if (this.letzte) fn(this.letzte); return () => this._h.delete(fn); },
    /** fn(statsObjekt oder null, fehl) nach jeder Abfrage, auch nach einem Fehlschlag: Grundlage des Statuspunkts (rechnerArt). */
    zustandOn(fn) { this._z.add(fn); fn(this.letzte, this.fehl); return () => this._z.delete(fn); },
  };
  const live = {};
  /* LIVE-BILD DES CHIPS (Seitenleiste und Schaufenster der Startseite): 6 Felder = die CPU-Kerne (Helligkeit = Last je Kern, stats.cpu_kerne),
     32 Felder = die Grafikeinheit (1024 Rechenkerne, je Feld 32; es leuchten so viele Felder, wie die Auslastung hergibt), 8 Segmente = der Speicher.
     Nur gemessene Werte: ohne frische Messung bleibt alles dunkel. Rein bildlich (aria-hidden), die Zahlen stehen daneben als Text. */
  const CHIP_GPU = 32, CHIP_CPU = 6, CHIP_RAM = 8;
  const chipRang = Array.from({ length: CHIP_GPU }, (_, i) => (i * 13 + 5) % CHIP_GPU);      // feste, verstreute Reihenfolge der Felder
  function chipBild(klasse) {
    const felder = (n) => Array.from({ length: n }, () => h("i"));
    const cpu = felder(CHIP_CPU), gpu = felder(CHIP_GPU), ram = felder(CHIP_RAM);
    const el = h("span", { class: "chipbild " + (klasse || ""), "aria-hidden": "true" },
      h("span", { class: "cb-cpu" }, cpu), h("span", { class: "cb-gpu" }, gpu), h("span", { class: "cb-ram" }, ram));
    const an = (feld, wert) => feld.style.setProperty("--an", Math.max(0, Math.min(1, wert || 0)).toFixed(2));
    const setzen = (d) => {
      const da = !!(d && d.frisch), kerne = (da && d.cpu_kerne) || [];
      cpu.forEach((f, i) => an(f, da ? Math.sqrt((kerne[i] != null ? kerne[i] : d.cpu_pct || 0) / 100) : 0));          // Wurzel: auch kleine Last bleibt sichtbar
      const hell = da ? (d.gpu_pct || 0) / 100 * CHIP_GPU : 0;
      gpu.forEach((f, i) => an(f, hell - chipRang[i]));
      const voll = da && d.ram_max_mb ? d.ram_mb / d.ram_max_mb * CHIP_RAM : 0;
      ram.forEach((f, i) => an(f, voll - i));
    };
    setzen(null);
    return { el, setzen };
  }
  function liveBauen() {
    live.punkt = h("span", { class: "punkt laedt" });
    live.status = h("span", { class: "live-status" }, "verbinde…");
    live.chip = chipBild("cb-klein");
    live.kurz = h("span", { class: "live-kurz", "aria-hidden": "true" });
    live.cpu = h("b", null, "–"); live.gpu = h("b", null, "–"); live.ram = h("b", null, "–"); live.w = h("b", null, "–"); live.temp = h("b", null, "–");
    live.modell = h("p", { class: "modell" }, "kein Modell geladen");
    const zeile = (art, name, zusatz, wert) => h("div", { class: "live-zeile" }, h("dt", null, h("i", { class: "live-farbe " + art, "aria-hidden": "true" }), h("span", null, name, zusatz ? h("small", null, zusatz) : null)), h("dd", null, wert));
    return h("details", { class: "livebox", "aria-live": "off" },
      h("summary", null, h("span", { class: "live-kopf" }, live.punkt, live.status, icon("chevron")), live.chip.el, live.kurz),
      h("dl", { class: "live-liste" },
        zeile("lf-cpu", "Prozessor", "6 Kerne", live.cpu),
        zeile("lf-gpu", "Grafikchip", "je Feld 32 Rechenkerne", live.gpu),
        zeile("lf-ram", "Speicher", null, live.ram),
        zeile("", "Strom", null, live.w),
        zeile("", "Temperatur", null, live.temp)),
      live.modell,
      h("a", { class: "live-mehr", href: adresse("hardware") }, "Mehr zum Rechner", icon("chevron")));
  }
  /** EINE Aussage zur Auslastung fuer Seitenleiste, Startseite und Chat (KL.rechner). Quelle ist die Warteschlange des Servers
      (dieselben Zahlen wie /api/warteschlange, kommen mit den Live-Werten): "voll" (alle Plaetze belegt oder jemand wartet), "rechnet"
      (mindestens eine Anfrage laeuft oder die GPU ist ab 60 Prozent ausgelastet) oder "frei" (nichts laeuft, niemand wartet). */
  function rechnerLage(d) {
    const w = (d && d.warteschlange) || {};
    // aktiv zaehlt nur Fragen von Besuchern; "vorbereiten" ist das Vorwaermen des Sprachmodells (belegt einen Platz, ist aber keine fremde Last)
    const aktiv = Number(w.aktiv) || 0, wartend = Number(w.wartend) || 0, parallel = Number(w.parallel) || 0, vorbereiten = !!w.vorbereiten;
    const gpu = d && d.gpu_pct != null ? d.gpu_pct : null;
    let zustand = "frei";
    if (parallel && (aktiv + (vorbereiten ? 1 : 0) >= parallel || wartend > 0)) zustand = "voll";
    else if (vorbereiten && aktiv === 0) zustand = "vorbereiten";
    else if (aktiv > 0 || (gpu != null && gpu >= 60)) zustand = "rechnet";
    return { zustand, aktiv, wartend, parallel, gpu, vorbereiten };
  }
  const rechnerZustand = (d) => rechnerLage(d).zustand;
  /** Art des Statuspunkts, vier saubere Zustaende: "laedt" (grau: noch keine Antwort oder keine frischen Messwerte), "bereit" (gruen),
      "last" (gelb: alle Plaetze belegt oder jemand wartet), "aus" (rot: NUR nach zwei Abfragen in Folge ohne Antwort, also echtem Fehlschlag). */
  function rechnerArt(d, fehl) {
    if (fehl >= 2) return "aus";
    if (!d || !d.frisch) return "laedt";
    return rechnerZustand(d) === "voll" ? "last" : "bereit";
  }
  function punktSetzen(el, art) { el.classList.remove("laedt", "last", "aus"); if (art !== "bereit") el.classList.add(art); }
  function liveAktualisieren(d) {
    const z = rechnerZustand(d);
    live.status.textContent = !d.frisch ? "Messwerte werden gelesen" : z === "voll" ? "Rechner live, gerade viel los" : z === "vorbereiten" ? "Rechner live, bereitet das Sprachmodell vor" : z === "rechnet" ? "Rechner live, rechnet gerade" : "Rechner live und frei";
    live.chip.setzen(d);
    const komma = (v, n) => Number(v).toFixed(n).replace(".", ",");
    if (d.cpu_pct != null) live.cpu.textContent = d.cpu_pct + " %";
    if (d.gpu_pct != null) live.gpu.textContent = d.gpu_pct + " %";
    if (d.ram_mb != null) live.ram.textContent = komma(d.ram_mb / 1024, 1) + " von " + komma(d.ram_max_mb / 1024, 1) + " GB";
    if (d.power_w != null) live.w.textContent = komma(d.power_w, 1) + " W";
    if (d.temp_c != null) live.temp.textContent = komma(d.temp_c, 0) + " °C";
    live.kurz.replaceChildren(...(d.frisch ? [d.power_w != null ? komma(d.power_w, 1) + " W" : null, d.temp_c != null ? komma(d.temp_c, 0) + " °C" : null, d.gpu_pct != null ? "Grafik " + d.gpu_pct + " %" : null].filter(Boolean).map((t) => h("span", null, t)) : []));
    live.modell.textContent = d.modelle_geladen && d.modelle_geladen.length
      ? "Im Speicher: " + d.modelle_geladen.join(", ") : "Kein Modell im Speicher";
  }
  async function poll() {
    if (document.hidden) return;
    try {
      const r = await fetch("/api/stats", { cache: "no-store" });
      const d = await r.json();
      stats.letzte = d; stats.fehl = 0;
      liveAktualisieren(d);
      stats._h.forEach((fn) => { try { fn(d); } catch (e) { console.error(e); } });
    } catch (e) {
      stats.fehl++;
      if (stats.fehl >= 2) live.status.textContent = "Rechner nicht erreichbar";
    }
    punktSetzen(live.punkt, rechnerArt(stats.letzte, stats.fehl));
    stats._z.forEach((fn) => { try { fn(stats.letzte, stats.fehl); } catch (e) { console.error(e); } });
  }

  /** Sofort neu abfragen (zum Beispiel direkt nach einer Chat-Antwort), damit Status und Punkt nicht bis zum naechsten Takt veraltet bleiben. */
  stats.jetzt = () => poll();

  /* ------------------------------------------------------------ Videos */
  /** Videokatalog laden. Antwortet der Server nicht binnen 12 Sekunden oder mit einem Fehler, kommt { videos: [], fehler: true }: Der Videoblock zeigt dann eine
   *  freundliche Meldung mit "Neu laden" (statt ewig "Das Video wird geladen"). Ein leerer Katalog ohne Fehler laesst den Block weg. */
  function manifestLaden() {
    const abbruch = new AbortController();
    const frist = setTimeout(() => abbruch.abort(), 12000);
    return fetch("/api/videos", { cache: "no-cache", signal: abbruch.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("status"))))
      .then((j) => ({ videos: (j && j.videos) || [] }), () => ({ videos: [], fehler: true }))
      .then((m) => { clearTimeout(frist); return m; });
  }
  let manifestP = manifestLaden();
  function mmss(t) { return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"); }
  let untertitelAn = true;                                 // Untertitel an (Standard) oder aus, gilt fuer alle Videos dieser Sitzung
  /** "Breiter" (Beamer, Laptop; Klasse video-gross am body): Seitenleiste weg, Video so gross, wie Bild, Untertitelzeile und Knoepfe ins Fenster passen. Escape oder der Knopf stellen zurueck;
   *  verschwindet der Videoblock (Seitenwechsel), faellt die Ansicht von selbst zurueck. */
  let grossBeobachter = null;
  function grossansichtSetzen(an, anker) {
    document.body.classList.toggle("video-gross", an);
    for (const b of $$(".gross-ansicht")) {
      b.setAttribute("aria-pressed", String(an));
      const t = $("span", b); if (t) t.textContent = an ? "Wieder schmaler" : "Breiter";
    }
    if (grossBeobachter) { grossBeobachter.disconnect(); grossBeobachter = null; }
    if (!an) return;
    grossBeobachter = new MutationObserver(() => { if (!document.querySelector(".video-block")) grossansichtSetzen(false); });
    grossBeobachter.observe(document.body, { childList: true, subtree: true });
    const block = anker && anker.closest ? anker.closest(".video-block") : null;
    if (block) setTimeout(() => block.scrollIntoView({ block: "start" }), 0);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("video-gross") && !document.fullscreenElement) grossansichtSetzen(false);
  });
  /** "Text zum Video": aufklappbares Transkript aus der VTT-Datei der Folge (wird erst beim Aufklappen geladen). Jede Zeitmarke ist ein Knopf und springt im Video dorthin.
   *  Der Text kommt per textContent in die Seite (nie als HTML); Auszeichnungen der VTT-Datei werden entfernt. */
  function vttZeilen(text) {
    const zeit = (z) => { const t = z.replace(",", ".").split(":").map(Number); return t.length === 3 ? t[0] * 3600 + t[1] * 60 + t[2] : t[0] * 60 + t[1]; };
    const out = [];
    for (const block of String(text).replace(/\r/g, "").split(/\n{2,}/)) {
      const z = block.split("\n"), i = z.findIndex((l) => l.includes("-->"));
      if (i < 0) continue;
      const von = zeit(z[i].split("-->")[0].trim());
      const t = z.slice(i + 1).join(" ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (t && isFinite(von)) out.push({ t: von, text: t });
    }
    return out;
  }
  function transkriptBlock(vttUrl, video) {
    const liste = h("ol", { class: "transkript-liste", "aria-label": "Text zum Video", dataset: { anrede: "aus" } });      // Wortlaut der Stimme: nie auf Du/Sie umschreiben
    const status = h("p", { class: "transkript-status", role: "status" });
    const d = h("details", { class: "transkript" }, h("summary", null, icon("scroll-text"), h("span", null, "Text zum Video"), h("small", null, "zum Mitlesen und Nachschlagen")), status, liste);
    let geladen = false, zeilen = [];
    const laden = () => {
      status.textContent = "Der Text wird geladen.";
      fetch(vttUrl).then((r) => (r.ok ? r.text() : Promise.reject(new Error("status")))).then((t) => {
        zeilen = vttZeilen(t);
        if (!zeilen.length) { status.textContent = "Zu diesem Video gibt es keinen Text."; return; }
        geladen = true; status.textContent = "";
        liste.replaceChildren(...zeilen.map((z) => h("li", null, h("button", { type: "button", dataset: { t: z.t }, onclick: () => { video.currentTime = z.t; video.play().catch(() => {}); } },
          h("span", { class: "t" }, mmss(z.t)), h("span", { class: "x" }, z.text)))));
      }).catch(() => { status.textContent = "Der Text lässt sich gerade nicht laden. Zum Aufklappen noch einmal " + geste("klicken", "tippen") + "."; });
    };
    d.addEventListener("toggle", () => { if (d.open && !geladen) laden(); });
    video.addEventListener("timeupdate", () => {
      if (!d.open || !geladen) return;
      let aktiv = -1;
      zeilen.forEach((z, j) => { if (video.currentTime >= z.t - 0.2) aktiv = j; });
      Array.from(liste.children).forEach((li, j) => { const b = li.firstChild, an = j === aktiv; if ((b.getAttribute("aria-current") === "true") !== an) b.setAttribute("aria-current", an ? "true" : "false"); });
    });
    return d;
  }
  function videoBlock(ids, kompakt) {
    ids = [].concat(ids).filter(Boolean);
    const reihe = ids.length > 1;
    const wrap = h("section", { class: "block video-block", id: "erklaervideo", hidden: true }, h("h2", null, icon("play"), reihe ? "Videoreihe" : "Erklärvideo"));
    const flaeche = h("div", { class: "flaeche reihe" }, h("div", { class: "video leer" }, h("div", { class: "platz" }, icon("play"), h("div", null, h("b", null, "Das Video wird geladen")))));
    wrap.append(flaeche);
    // Katalog nicht erreichbar (Zeitueberschreitung oder Serverfehler): freundliche Meldung statt "wird geladen", mit Knopf zum erneuten Laden
    const fehlerAnzeige = () => {
      wrap.hidden = false;
      const knopf = h("button", { type: "button", class: "btn primary klein", onclick: () => {
        knopf.disabled = true; knopf.replaceChildren(icon("refresh-cw"), "Wird geladen");
        manifestP = manifestLaden();
        manifestP.then((m) => { dauerMerken(m); fuellen(m); });
      } }, icon("refresh-cw"), "Neu laden");
      flaeche.replaceChildren(h("div", { class: "video leer video-fehler", role: "alert" }, h("div", { class: "platz" }, icon("cloud-off"),
        h("div", null, h("b", null, "Das Video lässt sich gerade nicht laden."), h("p", null, "Die Verbindung zum Rechner ist langsam oder unterbrochen. Der Rest der Seite funktioniert, das Video kommt mit einem neuen Versuch."), knopf))));
    };
    const fuellen = (m) => {
      if (m.fehler) { fehlerAnzeige(); return; }
      const fertig = ids.map((id) => (m.videos || []).find((x) => x.id === id)).filter(Boolean);
      const offen = ids.length - fertig.length;
      if (!fertig.length) { wrap.hidden = true; return; }          // noch kein Video gebaut: Der Block bleibt weg, statt "Video folgt" zu zeigen
      wrap.hidden = false;
      const zeigen = (i, abspielen) => {
        const v = fertig[i];
        const basis = "/static/videos/" + v.id;
        // Standbild vor dem Start und nach dem Ende: die erste Szene (Sekunde 3) statt des schwarzen Anfangs- oder Schlussbilds.
        const STILL = 3;
        // Poster: das Standbild der Folge (echtes Bild aus dem Video, <id>.jpg), damit vor dem Start nie ein graues oder schwarzes Bild steht. Die Wiedergabe beginnt immer
        // bei 0:00 (kein #t=3 in der Quelle). Fehlt das Poster, zeigt das Video ersatzweise sein Bild bei Sekunde 3 (nurVorschau), startet aber bei 0.
        const video = h("video", { preload: "metadata", playsinline: true, poster: basis + ".jpg", "aria-label": v.titel + " (Sprecherstimme KI-erzeugt)" },
          h("source", { src: basis + ".mp4", type: "video/mp4" }),
          h("track", { kind: "subtitles", srclang: "de", label: "Deutsch", src: basis + ".vtt", default: true }));
        const kap = (v.kapitel || []).map((k) => h("li", null,
          h("button", { type: "button", dataset: { t: k.t }, onclick: () => { video.currentTime = k.t; video.play(); } },
            h("span", { class: "t" }, mmss(k.t)), k.titel)));
        // Untertitel: Im Bild verdecken sie Bildtext und Schlussbild. Darum laufen sie auf jeder Breite als Zeile UNTER dem Bild, auch in unserem Vollbild (Bild und Zeile liegen im selben Container). Nur der System-Player (iPhone) zeichnet selbst.
        const unter = h("p", { class: "untertitel", "aria-hidden": "true", hidden: true, dataset: { anrede: "aus" } });      // Untertitel = Wortlaut der Stimme, nie umschreiben
        const spur = video.textTracks && video.textTracks[0];
        const schmal = window.matchMedia("(max-width: 600px)");
        let vollbild = false;
        // Untertitel sind standardmaessig an (Spur im Modus "showing"). Im Bild selbst bleiben sie unsichtbar (CSS video[data-ut=unter]::cue), damit sie keinen Bildtext
        // verdecken: Der Text steht als Zeile unter dem Bild; nur im Vollbild zeichnet der Browser sie selbst. Der Schalter "Untertitel an/aus" gilt fuer alle Folgen der Sitzung.
        const unterZeigen = () => {
          const eigen = !!spur && spur.mode === "showing" && !vollbild;
          unter.hidden = !eigen;
          unter.textContent = eigen ? Array.from(spur.activeCues || []).map((c) => String(c.text).replace(/<[^>]+>/g, "").replace(/\s*\n\s*/g, " ")).join(" ") : "";
        };
        const unterModus = () => {
          if (!spur) return;
          spur.mode = untertitelAn ? "showing" : "disabled";
          for (const c of Array.from(spur.cues || [])) { try { c.snapToLines = true; c.line = -1; } catch (e) { /* ohne Unterstuetzung bleibt die Standardzeile unten */ } }      // Untertitel im Vollbild in die unterste Zeile (kleine Schrift: laien.css video::cue)
          if (untertitelAn && !vollbild) video.dataset.ut = "unter"; else delete video.dataset.ut;
          unterZeigen();
        };
        const utTitel = () => (untertitelAn ? "Untertitel ausschalten" : "Untertitel einschalten");          // Knopf nennt die Handlung, aria-pressed den Zustand
        const utKnopf = spur ? h("button", { type: "button", class: "sp-knopf ut-schalter", "aria-pressed": String(untertitelAn), "aria-label": utTitel(), title: utTitel(), onclick: () => {
          untertitelAn = !untertitelAn;
          utKnopf.setAttribute("aria-pressed", String(untertitelAn));
          utKnopf.setAttribute("aria-label", utTitel()); utKnopf.title = utTitel();
          unterModus();
        } }, icon("captions")) : null;
        if (spur) {
          spur.addEventListener("cuechange", unterZeigen);
          video.addEventListener("loadedmetadata", unterModus);
          const vb = (an) => () => { vollbild = an; unterModus(); };
          video.addEventListener("webkitbeginfullscreen", vb(true)); video.addEventListener("webkitendfullscreen", vb(false));
          const aufModus = () => { if (!video.isConnected) { schmal.removeEventListener("change", aufModus); document.removeEventListener("fullscreenchange", aufVoll); return; } unterModus(); };
          const aufVoll = () => { if (!video.isConnected) { document.removeEventListener("fullscreenchange", aufVoll); return; } vollbild = document.fullscreenElement === video; unterModus(); };          // nur wenn das Video allein im Vollbild steht (System-Player); unser Container nicht
          schmal.addEventListener("change", aufModus); document.addEventListener("fullscreenchange", aufVoll);
          unterModus();
        }
        // Poster-Ausfall: Probe laden; schlaegt sie fehl, Poster entfernen und Vorschau per Suchlauf auf Sekunde 3
        let nurVorschau = false;
        const probe = new Image();
        probe.onerror = () => { video.removeAttribute("poster"); nurVorschau = true; if (video.readyState >= 1) video.currentTime = STILL; };
        probe.src = basis + ".jpg";
        video.addEventListener("loadedmetadata", () => { if (nurVorschau) video.currentTime = STILL; });
        video.addEventListener("play", () => { if (nurVorschau) { nurVorschau = false; video.currentTime = 0; } });
        // Tipp oder Klick aufs Bild startet und pausiert (reine Zeigerhilfe, per Tastatur bedient die Leiste darunter). Kein zweiter Abspielknopf im Bild.
        const umschalten = () => { if (video.paused) video.play().catch(() => {}); else video.pause(); };
        const tipp = h("button", { type: "button", class: "spieler-tipp", tabindex: "-1", "aria-label": "Video abspielen oder anhalten", onclick: umschalten });
        // Ende: nicht im schwarzen Schlussbild stehen bleiben, sondern Standbild und "Nochmal ansehen"
        const ende = h("div", { class: "spieler-ende", hidden: true }, h("button", { type: "button", class: "btn primary", onclick: () => { amEnde = false; ende.hidden = true; video.currentTime = 0; video.play().catch(() => {}); } }, icon("refresh-cw"), "Nochmal ansehen"));
        let amEnde = false;
        video.addEventListener("ended", () => { amEnde = true; video.currentTime = STILL; ende.hidden = false; const b = $("button", ende); if (b && video.isConnected && spalte.contains(document.activeElement)) b.focus(); });
        video.addEventListener("play", () => { amEnde = false; ende.hidden = true; });
        video.addEventListener("seeking", () => { if (!amEnde) ende.hidden = true; });
        video.addEventListener("seeked", () => { amEnde = false; });
        const kapListe = kap.length ? h("ol", { class: "kapitel", "aria-label": "Kapitel", tabindex: "0" }, kap) : null;
        const kapHinweis = kap.length ? h("p", { class: "kapitel-hinweis", hidden: true }, icon("chevron-down"), "Weitere Kapitel: nach unten scrollen") : null;
        // Vollbild: der Container "spieler-spalte" (Video, Untertitelzeile, Schliessen-Knopf, Hinweis) geht in den Vollbildmodus, nicht das Video allein. So rueckt die Untertitelzeile
        // direkt unter das Bild (zentriert, auch im Hochformat) und es gibt einen sichtbaren Knopf "Schliessen". iPhone ohne Element-Vollbild: der Player des Systems.
        const spieler = h("div", { class: "spieler" });
        const quer = h("p", { class: "spieler-hinweis", role: "status", hidden: true }, icon("smartphone"), "Handy quer halten, dann wird das Bild größer.");
        let querZeit = 0;
        const querZeigen = () => { quer.hidden = false; clearTimeout(querZeit); querZeit = setTimeout(() => { quer.hidden = true; }, 5000); };
        const handy = () => window.matchMedia("(pointer: coarse) and (max-width: 700px), (pointer: coarse) and (max-height: 500px)").matches;
        const spalte = h("div", { class: "spieler-spalte" });
        const vollbildZu = () => { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && (document.fullscreenElement || document.webkitFullscreenElement)) Promise.resolve(f.call(document)).catch(() => {}); };
        const vollbildAn = () => {
          const anfordern = spalte.requestFullscreen || spalte.webkitRequestFullscreen;
          const mobil = handy();
          if (anfordern && document.fullscreenEnabled !== false) {
            Promise.resolve(anfordern.call(spalte)).then(() => {
              spalte.focus({ preventScroll: true });          // Fokus ins Vollbild, sonst bleibt er auf BODY und Leertaste und Pfeile wirken nicht
              if (!mobil) return;
              const o = screen.orientation;
              if (o && o.lock) o.lock("landscape").catch(querZeigen); else querZeigen();
            }).catch(() => { if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); });
          } else if (video.webkitEnterFullscreen) { video.webkitEnterFullscreen(); if (mobil) querZeigen(); }
          else if (mobil) querZeigen();
        };
        // Tastatur im Spieler (Fokus irgendwo in der Spalte, auch im Vollbild): Leertaste und K = Pause oder Weiter, Pfeil links/rechts = 5 Sekunden zurueck/vor, auf der Zeitleiste
        // zusaetzlich Pos1/Ende. Capture-Phase, damit der Zeitleistenregler nicht doppelt springt; auf Knoepfen bleibt die Leertaste deren Klick; die Lautstaerke behaelt ihre Pfeile.
        spalte.tabIndex = -1;
        spalte.addEventListener("keydown", (e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          const ziel = e.target, t = ziel && ziel.tagName;
          if ((t === "INPUT" && ziel !== zeitleiste) || t === "SELECT" || t === "TEXTAREA") return;
          const springen = (zu) => { video.currentTime = Math.max(0, Math.min(video.duration || 1e9, zu)); posSync(); };
          if ((e.key === " " || e.key === "k") && t !== "BUTTON") { e.preventDefault(); e.stopPropagation(); umschalten(); }
          else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); springen(video.currentTime + (e.key === "ArrowRight" ? 5 : -5)); }
          else if (ziel === zeitleiste && (e.key === "Home" || e.key === "End")) { e.preventDefault(); e.stopPropagation(); springen(e.key === "Home" ? 0 : (video.duration || 0)); }
        }, true);
        let warVoll = false;
        const entsperren = () => {
          if (!video.isConnected) { document.removeEventListener("fullscreenchange", entsperren); return; }
          const voll = document.fullscreenElement === spalte;
          if (warVoll && !voll && !document.fullscreenElement && grossKnopf.isConnected) grossKnopf.focus({ preventScroll: true });          // zurueck auf den Knopf, der das Vollbild geoeffnet hat
          warVoll = voll;
          if (!document.fullscreenElement) quer.hidden = true;
          if (!document.fullscreenElement && screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch (e) { /* kein Lock aktiv */ } }
        };
        document.addEventListener("fullscreenchange", entsperren);
        spieler.append(video, tipp, ende);
        const grossAn = document.body.classList.contains("video-gross");
        const grossKnopf = h("button", { type: "button", class: "sp-knopf gross-schalter", title: "Vollbild (Schließen-Knopf oder Escape beenden es)", onclick: vollbildAn }, icon("maximize-2"), h("span", { class: "nur-sr" }, "Vollbild"));
        const ansichtKnopf = h("button", { type: "button", class: "sp-knopf gross-ansicht", "aria-pressed": String(grossAn),
          title: "Seitenleiste ausblenden und das Bild verbreitern (Escape zum Zurückkehren)", onclick: () => grossansichtSetzen(!document.body.classList.contains("video-gross"), video) },
          icon("arrow-left-right"), h("span", { class: "nur-sr" }, grossAn ? "Wieder schmaler" : "Breiter"));
        // Eigene, einzige Bedienleiste (native Steuerung aus): Abspielen/Pause, Zeit, Zeitleiste, Ton, Untertitel, Breiter, Vollbild. Alle Knoepfe 44 px, mit Namen fuer Screenreader.
        const playKnopf = h("button", { type: "button", class: "sp-knopf sp-play", "aria-label": "Abspielen", title: "Abspielen", onclick: umschalten }, icon("play"));
        const zeitAkt = h("span", null, "0:00"), zeitGes = h("span", { class: "sp-dauer" }, " / " + mmss(v.dauer_s || 0));
        const zeitAnzeige = h("span", { class: "sp-zeit", "aria-hidden": "true" }, zeitAkt, zeitGes);
        const zeitleiste = h("input", { type: "range", class: "sp-regler sp-pos", min: "0", max: String(v.dauer_s || 0), step: "any", value: "0", "aria-label": "Zeitleiste" });
        let ziehen = false;
        const dauerGes = () => (isFinite(video.duration) && video.duration > 0 ? video.duration : (v.dauer_s || 0));
        const posSync = () => {
          const d = dauerGes(), c = ziehen ? Number(zeitleiste.value) : (video.currentTime || 0);
          zeitleiste.max = String(d); if (!ziehen) zeitleiste.value = String(c);
          zeitleiste.style.setProperty("--p", String(d ? Math.min(100, c / d * 100) : 0));
          zeitleiste.setAttribute("aria-valuetext", mmss(c) + " von " + mmss(d));
          zeitAkt.textContent = mmss(c); zeitGes.textContent = " / " + mmss(d);
        };
        zeitleiste.addEventListener("input", () => { video.currentTime = Number(zeitleiste.value); posSync(); });
        zeitleiste.addEventListener("pointerdown", () => { ziehen = true; });
        for (const ev of ["pointerup", "pointercancel", "blur"]) zeitleiste.addEventListener(ev, () => { ziehen = false; posSync(); });
        const playSync = () => { const steht = video.paused, t = steht ? "Abspielen" : "Pause"; playKnopf.replaceChildren(icon(steht ? "play" : "pause")); playKnopf.setAttribute("aria-label", t); playKnopf.title = t; };
        const tonKnopf = h("button", { type: "button", class: "sp-knopf sp-ton", "aria-label": "Ton ausschalten", title: "Ton ausschalten", onclick: () => { video.muted = !video.muted; if (!video.muted && video.volume === 0) video.volume = 1; } }, icon("volume-2"));
        const lautstaerke = h("input", { type: "range", class: "sp-regler sp-laut", min: "0", max: "1", step: "0.05", value: "1", "aria-label": "Lautstärke" });
        lautstaerke.addEventListener("input", () => { video.volume = Number(lautstaerke.value); video.muted = video.volume === 0; });
        const tonSync = () => {
          const aus = video.muted || video.volume === 0, t = aus ? "Ton einschalten" : "Ton ausschalten";
          tonKnopf.replaceChildren(icon(aus ? "volume-x" : "volume-2")); tonKnopf.setAttribute("aria-label", t); tonKnopf.title = t;
          const l = aus ? 0 : video.volume; lautstaerke.value = String(l); lautstaerke.style.setProperty("--p", String(l * 100));
          lautstaerke.setAttribute("aria-valuetext", Math.round(l * 100) + " Prozent");
        };
        for (const ev of ["play", "pause", "ended", "loadedmetadata"]) video.addEventListener(ev, playSync);
        for (const ev of ["timeupdate", "seeked", "durationchange", "loadedmetadata", "ended"]) video.addEventListener(ev, posSync);
        video.addEventListener("volumechange", tonSync);
        playSync(); posSync(); tonSync();
        const leiste = h("div", { class: "spieler-leiste", role: "group", "aria-label": "Bedienung des Videos" }, playKnopf, zeitAnzeige, zeitleiste, tonKnopf, lautstaerke, utKnopf, ansichtKnopf, grossKnopf);
        const zuKnopf = h("button", { type: "button", class: "btn klein vollbild-zu", onclick: vollbildZu }, icon("x"), "Schließen");
        spalte.append(spieler, unter, leiste, zuKnopf, quer);
        const transkript = transkriptBlock(basis + ".vtt", video);
        const kopf = h("div", { class: "video" + (kap.length ? "" : " leer") },
          spalte,
          kap.length ? h("div", { class: "kapitel-box" }, kapListe, kapHinweis) : null);
        if (kapListe) {
          // Scroll-Hinweis: nur wenn die Liste laenger ist als der Platz; verschwindet am Listenende
          const hinweisPruefen = () => { if (!kapListe.isConnected) { window.removeEventListener("resize", hinweisPruefen); return; } const mehr = kapListe.scrollHeight - kapListe.clientHeight > 4 && kapListe.scrollTop + kapListe.clientHeight < kapListe.scrollHeight - 4; kapHinweis.hidden = !mehr; kapListe.classList.toggle("scrollt", mehr); };
          kapListe.addEventListener("scroll", hinweisPruefen, { passive: true });
          window.addEventListener("resize", hinweisPruefen);
          setTimeout(hinweisPruefen, 0); setTimeout(hinweisPruefen, 600);
        }
        // Kennzeichnung nach KI-Verordnung (Art. 50): zentral fuer jedes Video, nicht je Datei
        const teile = [kopf, transkript, h("p", { class: "video-ki" }, icon("audio-lines"),
          h("span", null, "Sprecherstimme KI-erzeugt. Mehr dazu unter ", h("a", { href: "/lizenzen" }, "Lizenzen und Quellen"), "."))];
        if (reihe) {
          teile.push(h("ol", { class: "folgen", "aria-label": "Folgen der Reihe" }, fertig.map((f, j) => h("li", null,
            h("button", { type: "button", "aria-current": j === i ? "true" : "false", onclick: () => zeigen(j, true) },
              h("span", { class: "nr" }, "Folge " + (ids.indexOf(f.id) + 1) + " von " + ids.length), h("span", { class: "ti" }, f.titel),
              h("span", { class: "du" }, mmss(f.dauer_s || 0)))))));
          if (offen > 0) teile.push(h("p", { class: "folgen-info" }, offen === 1 ? "Eine weitere Folge ist in Arbeit." : offen + " weitere Folgen sind in Arbeit."));
        }
        flaeche.classList.remove("video-kompakt");
        flaeche.replaceChildren(...teile);
        video.addEventListener("timeupdate", () => {
          const knoepfe = $$(".kapitel button", flaeche);
          let aktiv = -1;
          knoepfe.forEach((b, j) => { if (video.currentTime >= Number(b.dataset.t) - 0.2) aktiv = j; });
          knoepfe.forEach((b, j) => b.setAttribute("aria-current", j === aktiv ? "true" : "false"));
        });
        if (abspielen) video.play().catch(() => {});
      };
      if (kompakt) {
        // Seite mit Labor: erst nur eine schmale Vorschau (Standbild, Laenge, Titel); ein Klick baut den Spieler an derselben Stelle auf und startet ihn.
        const v0 = fertig[0], dauer = mmss(v0.dauer_s || 0);
        const vorschau = h("button", { type: "button", class: "video-vorschau", "aria-label": (reihe ? "Videoreihe ansehen: " : "Video ansehen: ") + v0.titel + ", Länge " + dauer + " Minuten", onclick: () => {
          zeigen(0, true);
          const pk = $(".sp-play", flaeche);
          if (pk) pk.focus({ preventScroll: true });
          flaeche.scrollIntoView({ block: "nearest" });
        } },
          h("span", { class: "vv-bild", "aria-hidden": "true" }, h("img", { src: "/static/videos/" + v0.id + ".jpg", alt: "", loading: "lazy", decoding: "async" }),
            h("span", { class: "vv-play" }, icon("play")), h("span", { class: "vv-dauer" }, dauer)),
          h("span", { class: "vv-text" }, h("b", null, v0.titel),
            h("small", null, reihe ? "Videoreihe mit " + ids.length + " Folgen, " + geste("klicken", "tippen") + " zum Ansehen" : "Erklärvideo, " + geste("klicken", "tippen") + " zum Ansehen")));
        flaeche.replaceChildren(vorschau);
        flaeche.classList.add("video-kompakt");
        return;
      }
      zeigen(0, false);
    };
    const spaet = setTimeout(() => { wrap.hidden = false; }, 1500);          // dauert der Katalog laenger, zeigt der Block "wird geladen" statt Leere
    manifestP.then((m) => { clearTimeout(spaet); fuellen(m); });
    return wrap;
  }

  /* ------------------------------------------------------------ Beispiel-Katalog */
  let beispieleP = null;
  function beispiele() {
    if (!beispieleP) beispieleP = fetch("/static/beispiele/manifest.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : { usecases: [] })).catch(() => ({ usecases: [] }));
    return beispieleP;
  }

  /* ------------------------------------------------------------ Navigation und Verlauf */
  /* ---- Lernplattform: Fortschritt, Wege und Pfade. Alles bleibt im Browser (localStorage, jeweils in try/catch). */
  const speicherLesen = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const speicherSchreiben = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ohne Speicher */ } };
  /* Fortschritt (kl-gelesen, kl-zuletzt) liegt nur nach ausdruecklicher Einwilligung im Browser (kl-merken = "1", nie vorbelegt).
     Ohne Einwilligung lebt er nur im Arbeitsspeicher der Seite bis zum Neuladen. Die gewaehlte Rolle (kl-weg) ist eine ausdrueckliche Wahl und darf gespeichert werden. */
  let merken = speicherLesen("kl-merken") === "1";
  /* Ohne Einwilligung liegt der Fortschritt (und die Rolle) in sessionStorage: ein Neuladen im selben Tab behaelt ihn, das Schliessen des Tabs loescht ihn.
     Mit Einwilligung (kl-merken) liegt er dauerhaft in localStorage. Ein Altbestand in localStorage ohne Einwilligung wird einmal in die Sitzung uebernommen und dort entfernt. */
  const sitzungLesen = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const sitzungSchreiben = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* nur im Arbeitsspeicher */ } };
  if (!merken) for (const k of ["kl-gelesen", "kl-ausprobiert", "kl-zuletzt", "kl-weg", "kl-lesemodus"]) { const alt = speicherLesen(k); if (alt != null) { if (sitzungLesen(k) == null) sitzungSchreiben(k, alt); speicherSchreiben(k, null); } }
  /** Liest einen Eintrag dorthin, wo er gerade liegt (mit Einwilligung lokal, sonst in der Sitzung). */
  const fortschrittLesen = (k) => (merken ? speicherLesen(k) : sitzungLesen(k));
  const fortschrittSchreiben = (k, v) => { if (merken) { speicherSchreiben(k, v); sitzungSchreiben(k, null); } else sitzungSchreiben(k, v); };
  let gelesen = new Set();
  try { const l = JSON.parse(fortschrittLesen("kl-gelesen") || "[]"); if (Array.isArray(l)) gelesen = new Set(l.filter((x) => typeof x === "string")); } catch (e) { /* leer */ }
  /* Ehrlicher Fortschritt: "gelesen" heisst angesehen (Seitenende im Bild oder "Weiter"), "ausprobiert" heisst, dass ein Labor der Seite bedient oder ein Quiz beantwortet wurde. */
  let ausprobiert = new Set();
  try { const l = JSON.parse(fortschrittLesen("kl-ausprobiert") || "[]"); if (Array.isArray(l)) ausprobiert = new Set(l.filter((x) => typeof x === "string")); } catch (e) { /* leer */ }
  let zuletzt = null;                  // { id, y }: zuletzt geoeffnete Seite und Stelle (Anteil 0 bis 1)
  try { const z = JSON.parse(fortschrittLesen("kl-zuletzt") || "null"); if (z && typeof z.id === "string") zuletzt = { id: z.id, y: Math.max(0, Math.min(1, Number(z.y) || 0)) }; } catch (e) { /* leer */ }
  let aktuelleId = null;
  let scrollZiel = null;               // { id, y }: "Weiter, wo du aufgehört hast" stellt die Stelle wieder her
  const MIN_LESEDAUER = 5000;          // ms: das Seitenende zaehlt erst nach dieser Zeit (reines Durchscrollen zaehlt nicht)
  const zaehlbar = (id) => { const sd = INHALT.seiten[id]; return !!sd && sd.typ !== "start" && !sd.versteckt && sd.status !== "bald"; };
  const alleSeiten = () => Object.keys(INHALT.seiten).filter(zaehlbar);
  /* Gesamtzahl nur aus Seiten, die in der gewaehlten Rolle sichtbar sind (nicht Seiten mit anderer Rolle oder nur in versteckten Sammelgruppen);
     bereits gelesene Seiten zaehlen immer mit, damit der Zaehler nie "nichts gelesen" meldet, obwohl etwas gelesen ist. */
  function sichtbareSeiten() {
    const w = aktiverWeg();
    const M = INHALT.menue || { fuerDich: {} };
    const ids = alleSeiten().filter((id) => {
      if (!w) return true;
      const sd = INHALT.seiten[id];
      return !Array.isArray(sd.rollen) || sd.rollen.map(wegNorm).includes(w) || ((M.fuerDich || {})[w] || []).includes(id);
    });
    return new Set(ids.concat(alleSeiten().filter((id) => gelesen.has(id))));
  }
  function fortschritt() {
    const alle = [...sichtbareSeiten()];
    const n = alle.filter((id) => gelesen.has(id)).length;
    return { n, von: alle.length, prozent: alle.length ? Math.max(n ? 1 : 0, Math.round(n / alle.length * 100)) : 0 };
  }
  function gelesenMerken(id) {
    if (!zaehlbar(id) || gelesen.has(id)) return;
    gelesen.add(id);
    fortschrittSchreiben("kl-gelesen", JSON.stringify([...gelesen]));
    fortschrittZeigen();
  }
  /** Haken zuruecknehmen ("Mein Pfad": Haken antippen). Gleicher Speicherweg wie gelesenMerken. */
  function gelesenZurueck(id) {
    if (!gelesen.has(id)) return;
    gelesen.delete(id);
    ausprobiert.delete(id);
    fortschrittSchreiben("kl-gelesen", JSON.stringify([...gelesen]));
    fortschrittSchreiben("kl-ausprobiert", JSON.stringify([...ausprobiert]));
    fortschrittZeigen();
  }
  /** Ein Labor der Seite wurde bedient (oder ein Quiz beantwortet): Schritt gilt als "ausprobiert", nicht nur "angesehen". Pfadkarte und Abschluss lesen denselben Stand. */
  function ausprobiertMerken(id) {
    if (!zaehlbar(id) || ausprobiert.has(id)) return;
    ausprobiert.add(id);
    fortschrittSchreiben("kl-ausprobiert", JSON.stringify([...ausprobiert]));
    document.dispatchEvent(new CustomEvent("kl-merken-geaendert"));
    document.dispatchEvent(new CustomEvent("kl-fortschritt"));
  }
  /** Zaehlt die Schritte eines Pfades: { m alle, a ausprobiert, b nur angesehen (gelesen, nicht ausprobiert), o noch offen }. Eine Quelle fuer Abschlusskarte und Abschlussseite. */
  function schrittStand(ids) {
    const a = ids.filter((x) => ausprobiert.has(x)).length;
    const b = ids.filter((x) => gelesen.has(x) && !ausprobiert.has(x)).length;
    return { m: ids.length, a, b, o: ids.length - a - b };
  }
  /** "2 von 3 Schritten angesehen, davon 1 ausprobiert" (ohne "davon 0 ausprobiert": der Zusatz steht nur, wenn etwas bedient wurde): angesehen zaehlt alles, was gelesen oder ausprobiert ist. */
  const schrittStandText = (st) => (st.a + st.b) + " von " + st.m + " Schritten angesehen" + (st.a ? ", davon " + st.a + " ausprobiert" : "");
  function zuletztSpeichern() { if (zuletzt)fortschrittSchreiben("kl-zuletzt", JSON.stringify(zuletzt)); }
  /** Einwilligung zum Merken des Fortschritts: an schreibt den aktuellen Stand, aus leert beide Eintraege (die laufende Ansicht behaelt ihn bis zum Neuladen). */
  function merkenSetzen(an) {
    merken = !!an;
    speicherSchreiben("kl-merken", merken ? "1" : null);
    if (!merken) speicherSchreiben("kl-hilfe", null); else if (hilfeImSpeicher) speicherSchreiben("kl-hilfe", "1");
    // Wechsel zwischen lokal (mit Einwilligung) und Sitzung (ohne): der Stand zieht mit, Aus leert nur den dauerhaften Teil (die laufende Sitzung behaelt ihn bis zum Tab-Schliessen)
    for (const k of ["kl-gelesen", "kl-ausprobiert", "kl-zuletzt", "kl-weg", "kl-lesemodus"]) { speicherSchreiben(k, null); sitzungSchreiben(k, null); }
    fortschrittSchreiben("kl-gelesen", JSON.stringify([...gelesen])); fortschrittSchreiben("kl-ausprobiert", JSON.stringify([...ausprobiert])); zuletztSpeichern();
    if (lesemodusGemerkt) fortschrittSchreiben("kl-lesemodus", lesemodus);
    wegSpeichern();
    speicherSchreiben("kl-pfad", merken && pfadWahl ? pfadWahl : null);
    if (!merken) { haken.leeren(); quizStand.leeren(); } else quizStand.uebernehmen();
    document.dispatchEvent(new CustomEvent("kl-merken-geaendert"));          // Checklisten schreiben ihren Stand neu (an: dauerhaft, aus: nur Sitzung)
    for (const b of $$(".merken-schalter")) { b.setAttribute("aria-checked", String(merken)); const t = $(".merken-zustand", b); if (t) t.textContent = merken ? "an" : "aus"; }
    if (aktuelleId === "start") route(window.scrollY);
  }
  /* Merken-Streifen (Entscheidung 03.12.2026, E): beim ersten Pfadstart eine schmale, nicht blockierende Frage am Seitenanfang, nie ueber "Weiter".
     Ja = merkenSetzen(true) (die vorhandene Einwilligung). Nein gilt nur fuer diese Sitzung (sessionStorage, sonst Arbeitsspeicher), danach kommt der Streifen nicht wieder. Die Bestaetigung bleibt in gleicher Hoehe stehen (kein Layoutsprung). */
  let merkenNein = false, merkenGezeigt = false;
  try { merkenNein = sessionStorage.getItem("kl-merken-nein") === "1"; merkenGezeigt = sessionStorage.getItem("kl-merken-gezeigt") === "1"; } catch (e) { /* nur Arbeitsspeicher */ }
  function merkenStreifen() {
    if (merken || merkenNein || merkenGezeigt) return null;
    merkenGezeigt = true;                                                       // nur EINMAL je Sitzung (erste Pfadseite), auch wenn er nicht beantwortet wird
    try { sessionStorage.setItem("kl-merken-gezeigt", "1"); } catch (e) { /* nur Arbeitsspeicher */ }
    // Die Antwort wird bestaetigt: der Streifen wird zur Statuszeile (aria-live), die Knoepfe entfallen, nach ein paar Sekunden schliesst er sich.
    const antworten = (text) => {
      for (const x of $$(".merken-streifen")) {
        const p = $("p", x), k = $(".merken-streifen-knoepfe", x);
        x.style.minHeight = x.offsetHeight + "px";                              // gleiche Hoehe wie die Frage: die Seite darunter springt weder jetzt noch spaeter
        if (k) k.hidden = true;
        if (p) { p.textContent = text; p.tabIndex = -1; p.focus({ preventScroll: true }); }        // der Fokus bleibt im Streifen (nicht auf body), die Bestaetigung wird vorgelesen
        x.classList.add("bestaetigt");
      }
    };
    return h("div", { class: "merken-streifen keine-druck", role: "region", "aria-label": "Fortschritt merken" },
      h("p", { role: "status", "aria-live": "polite" }, h("b", null, "Fortschritt merken?"), " Bleibt nur auf diesem Gerät."),
      h("div", { class: "merken-streifen-knoepfe" },
        h("button", { type: "button", class: "btn klein primary", dataset: { merken: "ja" }, onclick: () => { merkenSetzen(true); antworten(an("Gemerkt. Dein Fortschritt bleibt auf diesem Gerät.", "Gemerkt. Ihr Fortschritt bleibt auf diesem Gerät.")); } }, "Ja"),
        h("button", { type: "button", class: "btn klein", dataset: { merken: "nein" }, onclick: () => { merkenNein = true; try { sessionStorage.setItem("kl-merken-nein", "1"); } catch (e) { /* egal */ } antworten(an("Nicht gemerkt. Dein Fortschritt gilt nur, solange dieser Tab offen ist.", "Nicht gemerkt. Ihr Fortschritt gilt nur, solange dieser Tab offen ist.")); } }, "Nein")));
  }
  /** Haken von Checklisten (Schluessel kl-haken-<seite>, Liste der gesetzten Nummern): mit Einwilligung zum Merken (kl-merken) in localStorage, sonst nur
      in dieser Sitzung (sessionStorage, weg beim Schliessen des Tabs). Aus beim Merken leert die dauerhaften Eintraege wie den Fortschritt. */
  const haken = {
    lesen(k) {
      try { const l = JSON.parse((merken ? localStorage : sessionStorage).getItem("kl-haken-" + k) || "[]"); return Array.isArray(l) ? l.filter((x) => Number.isInteger(x)) : []; } catch (e) { return []; }
    },
    schreiben(k, liste) {
      const t = JSON.stringify(liste || []);
      try { if (merken) { localStorage.setItem("kl-haken-" + k, t); sessionStorage.setItem("kl-haken-" + k, "[]"); } else sessionStorage.setItem("kl-haken-" + k, t); } catch (e) { /* ohne Speicher: nur auf dem Bildschirm */ }
    },
    leeren() {
      try { for (const k of Object.keys(localStorage)) if (k.startsWith("kl-haken-")) speicherSchreiben(k, null); } catch (e) { /* egal */ }
    },
  };
  /** Quizstand je Seite (Schluessel kl-quiz-<seite>, {r, n}: richtig, Fragen): wie die Haken nur im Browser, mit Einwilligung (kl-merken) im lokalen Speicher, sonst in
      dieser Sitzung (sessionStorage). Gelesen wird er von der Abschlussseite eines Pfades (abschlussSeite); gesendet wird nichts. */
  const quizStand = {
    lesen(k) {
      try { const o = JSON.parse((merken ? localStorage : sessionStorage).getItem("kl-quiz-" + k) || "null"); return o && Number.isInteger(o.r) && Number.isInteger(o.n) && o.n > 0 && o.r >= 0 && o.r <= o.n ? { r: o.r, n: o.n } : null; } catch (e) { return null; }
    },
    schreiben(k, r, n) {
      const t = JSON.stringify({ r, n });
      try { if (merken) { localStorage.setItem("kl-quiz-" + k, t); sessionStorage.removeItem("kl-quiz-" + k); } else sessionStorage.setItem("kl-quiz-" + k, t); } catch (e) { /* ohne Speicher: nur auf dem Bildschirm */ }
    },
    leeren() {
      try { for (const k of Object.keys(localStorage)) if (k.startsWith("kl-quiz-")) speicherSchreiben(k, null); } catch (e) { /* egal */ }
    },
    /** Beim Einschalten von "Fortschritt merken": die Staende dieser Sitzung wandern in den lokalen Speicher. */
    uebernehmen() {
      try { for (const k of Object.keys(sessionStorage)) if (k.startsWith("kl-quiz-")) { localStorage.setItem(k, sessionStorage.getItem(k)); sessionStorage.removeItem(k); } } catch (e) { /* egal */ }
    },
  };
  /** Feiner Zeiger (Maus, Trackpad)? Am Touchgeraet gibt es kein Ueberfahren, dort heissen Hinweise "Tippe ...". */
  const zeigerFein = () => !!(window.matchMedia && matchMedia("(pointer: fine)").matches);
  /** Wort je Geraet: geste("klicke", "tippe") liefert am Rechner mit Maus das erste, am Touchgeraet das zweite (KL.geste fuer die Bausteine). */
  const geste = (klick, tipp) => (zeigerFein() ? klick : tipp);
  function fortschrittLoeschen() {
    gelesen = new Set(); ausprobiert = new Set(); zuletzt = null;
    quizStand.leeren();
    for (const k of ["kl-gelesen", "kl-ausprobiert", "kl-zuletzt"]) { speicherSchreiben(k, null); sitzungSchreiben(k, null); }
    pfadMerken(null);                                                         // die Pfadwahl gehoert zum Fortschritt: nach dem Loeschen beginnt nichts mehr "im Pfad"
    fortschrittZeigen();
    if (aktuelleId === "start") route(window.scrollY);
  }
  /** Haken im Menue, Gruppenzaehler, Prozent und Balken auf dem Stand halten. */
  /** Fortschrittsbalken im Menue: gelesene Seiten in der Farbe ihres Bereichs, Anteil = Zahl der Seiten. Ohne gelesene Seite steht der Block nicht da (kein leerer Balken). */
  function fortschrittFarben() {
    const el = $(".nav-fortschritt");
    if (!el) return;
    const ids = [...gelesen].filter(zaehlbar), farben = ((INHALT.menue || {}).bereiche || []).map((b) => b.farbe);
    el.classList.toggle("leer", !ids.length);
    let ab = 0;
    const teile = farben.map((f) => { const n = ids.filter((id) => bereichVon(id) === f).length; const von = ab; ab += n; return n ? `var(--b-${f}) ${von / ids.length * 100}% ${ab / ids.length * 100}%` : null; }).filter(Boolean);
    const i = $(".fs-balken i", el);
    if (i) i.style.background = teile.length ? "linear-gradient(to right," + teile.join(",") + ")" : "";
  }
  function fortschrittZeigen() {
    const f = fortschritt();
    for (const el of $$(".fs-text")) {
      const kurz = !!el.closest(".nav-fortschritt");                                   // Menue: eine Zeile
      el.textContent = f.n ? f.prozent + " Prozent" + (kurz ? " aller Seiten" : "") + " gelesen" + (kurz ? "" : " (" + f.n + " von " + f.von + " Seiten)") : "Noch nichts gelesen" + (kurz ? "" : " (" + f.von + " Seiten)");
    }
    for (const b of $$(".fs-balken")) { b.setAttribute("aria-valuenow", String(f.prozent)); const i = $("i", b); if (i) i.style.width = f.prozent + "%"; }
    for (const a of $$(".nav")) { const ok = $(".ok", a); if (ok) ok.hidden = !(gelesen.has(a.dataset.id) && a.dataset.id !== "start"); }
    fortschrittFarben();
    navPfadAktualisieren();
    document.dispatchEvent(new CustomEvent("kl-fortschritt"));                        // Pfadbalken, Abschlusskarte und Kapitelende zeichnen sich nach dem Stand neu
    for (const gr of navGruppen) {
      const ids = gr.ids || [];
      const n = ids.filter((id) => gelesen.has(id)).length;
      if (gr.zahl) { gr.zahl.textContent = n ? n + " von " + ids.length : ""; gr.zahl.hidden = !n; }
    }
  }

  /* Lesezeit: aus der Wortzahl. Kurz = Lead, Ueberschriften, Kernsaetze, Merksaetze; genau = der ganze Text. */
  const WORTE_PRO_MIN = 160;
  const woerter = (t) => { const k = klar(t || ""); return k ? k.split(" ").length : 0; };
  const lesezeitCache = new Map();
  function lesezeit(sd) {
    if (lesezeitCache.has(sd)) return lesezeitCache.get(sd);
    let kurz = woerter(sd.kurz), genau = kurz;
    for (const a of sd.abschnitte || []) {
      const quelle = (a.p && a.p[0]) || (a.alltag && [].concat(a.alltag)[0]) || a.merke || (a.liste && a.liste[0]) || "";
      kurz += woerter(a.h) + woerter(a.kurz || ersterSatz(quelle));
      genau += woerter(a.h) + woerter(a.kurz);
      for (const p of a.p || []) genau += woerter(p);
      for (const l of a.liste || []) genau += woerter(l);
      for (const t of [].concat(a.alltag || [])) genau += woerter(t);
      genau += woerter(a.merke);
      if (a.tabelle) for (const z of a.tabelle.zeilen || []) for (const c of z) genau += woerter(c);
    }
    for (const m of sd.mitnehmen || []) { kurz += woerter(m); genau += woerter(m); }
    if (sd.business) { kurz += woerter(ersterSatz(sd.business.text)); genau += woerter(sd.business.text); }
    for (const g of sd.grenzen || []) genau += woerter(g);
    const min = (w) => Math.max(1, Math.round(w / WORTE_PRO_MIN));
    const r = { kompakt: min(kurz), ausfuehrlich: 0 };
    r.ausfuehrlich = Math.max(r.kompakt, min(genau));
    lesezeitCache.set(sd, r);
    return r;
  }
  /* Zeitangaben: EINE Rechnung fuer Startkarten, Pfadkarten, Schritt-Listen und Seitenkopf.
     Lesen = Wortzahl durch 190 je Minute, im gewaehlten Lesemodus (kompakt oder genau). Das Video steht getrennt dabei (Laenge aus dem Videokatalog),
     ebenso ein Labor (pauschal 3 Minuten) und das Quiz (30 Sekunden je Frage). Aufgaben sind nicht eingerechnet. Die Summe einer Seite oder Liste wird aufgerundet:
     lieber eine Minute zu viel versprochen als zu wenig. */
  const LABOR_MIN = 3;
  const QUIZ_SEK = 30;
  const videoDauer = new Map();                            // Video-ID -> Sekunden, gefuellt nach dem Laden des Videokatalogs (Seiten kommen nachgeladen, darum erst beim Rechnen zusammengezaehlt)
  const zeitFelder = [];                                   // { el, fn }: Textfelder, die sich bei Lesemodus und Videokatalog neu beschriften
  /** Standard-Lesemodus einer Seite, solange du selbst nichts eingestellt hast: Unterrichtsseiten (Typ lektion in der Gruppe "Für die Schule") lesen sich
      genau, weil Aufgaben, Loesungen und Planung sonst hinter "Mehr dazu" stehen; sonst gilt der Standard des Weges (Lehrende genau, Schule kompakt).
      Innerhalb eines gewaehlten Pfades gilt fuer alle Seiten derselbe Standard (der der ersten Seite). */
  function seitenStandardModus(id) {
    // Im gewaehlten Pfad gilt EIN Modus fuer alle Seiten (der Standard der ersten Seite des Pfades), sonst wechselte er von Seite zu Seite ohne dein Zutun
    const pf = pfadWahl && pfadeListe().find((x) => x.id === pfadWahl);
    if (pf && pf.ids.includes(id) && pf.ids[0] !== id) return einzelStandardModus(pf.ids[0]);
    return einzelStandardModus(id);
  }
  function einzelStandardModus(id) {
    const sd = INHALT.seiten[id];
    if (sd && MODI.includes(sd.lesemodus)) return sd.lesemodus;
    if (sd && sd.typ === "lektion" && sd.gruppe === "Für die Schule") return "ausfuehrlich";
    const w = WEGE[aktiverWeg()];
    return w && w.lesemodus ? w.lesemodus : "kompakt";
  }
  /** Der Modus, in dem Seite id gelesen wird: deine Wahl, sonst der Standard der Seite. Karte, Seitenkopf und Pfad rechnen alle damit (eine Funktion, ein Modus). */
  const modusFuer = (id) => (lesemodusGemerkt ? lesemodus : seitenStandardModus(id));
  const lesemodusZeit = (id) => (modusFuer(id) === "ausfuehrlich" ? "ausfuehrlich" : "kompakt");
  /** Unterrichtseinheit (Gruppe "Für die Schule", Typ lektion, Feld minuten oder Zeitplan, sonst "-stunde-N" mit 45 Minuten im Satz): Minuten Unterricht, sonst 0. */
  function unterrichtMinuten(sd, id) {
    if (!sd || sd.typ !== "lektion" || sd.gruppe !== "Für die Schule") return 0;
    const m = Number(sd.minuten || (sd.zeitplan && sd.zeitplan.minuten)) || 0;
    if (m) return m;
    return /-stunde-\d+$/.test(id || "") || /\b45 Minuten\b/.test(sd.kurz || "") ? 45 : 0;
  }
  function seitenZeit(id) {
    const sd = INHALT.seiten[id];
    if (!sd) return { lesen: 0, video: 0, labor: 0, quiz: 0, unterricht: 0 };
    const unterricht = unterrichtMinuten(sd, id);
    if (unterricht) return { lesen: 0, video: 0, labor: 0, quiz: 0, unterricht };
    const lz = lesezeit(sd);
    const vids = sd.videos || (sd.video ? [sd.video] : []);
    return { lesen: (sd.abschnitte || []).length ? lz[lesemodusZeit(id)] : 0, video: Math.round(vids.reduce((n, v) => n + (videoDauer.get(v) || 0), 0)), labor: sd.widget || sd.demo ? LABOR_MIN : 0, quiz: (sd.quiz || []).length * QUIZ_SEK };
  }
  /** Minuten (aufgerundet) fuer Lesen und Labor in Minuten sowie Video und Quiz in Sekunden: die LESEZEIT. Unterrichtsminuten zaehlen hier NICHT mit (siehe zeitText:
      Lese- und Unterrichtszeit werden getrennt genannt). Einzige Stelle, an der die Lesezeit entsteht. */
  const summeMinuten = (z) => {
    const s = (k) => z.reduce((n, x) => n + (x[k] || 0), 0);
    return Math.ceil((s("lesen") + s("labor")) + (s("video") + s("quiz")) / 60 - 1e-9);
  };
  /** Minuten Lesen fuer eine Liste von Seiten (im gewaehlten Lesemodus). */
  const lesenMinuten = (ids) => [].concat(ids).reduce((n, id) => n + seitenZeit(id).lesen, 0);
  /** Eine Minutenzahl als Klartext: "rund 50 Minuten". Ab 20 Minuten auf 5 aufgerundet, darunter genau; geschuetzte Leerzeichen, damit "Minuten" nie allein in der naechsten Zeile steht. */
  const rundMinuten = (m) => {
    const r = m >= 20 ? Math.ceil(m / 5) * 5 : Math.max(1, m);
    return "rund\u00a0" + r + "\u00a0" + (r === 1 ? "Minute" : "Minuten");
  };
  /** Zeit eines Pfades oder Kapitels als Zusatz ("rund 30 Minuten"; bei Unterrichtsseiten getrennt: "rund 20 Minuten Lesezeit, 3 x 45 Minuten Unterricht"): die EINZIGE Rechnung,
      aus den Seiten der Pfaddefinition (ids) im gewaehlten Lesemodus. Nie im Pfadnamen. */
  const pfadMinuten = (ids) => zeitText(ids);
  /** Einheitlicher Wortlaut: EINE Summe aus Lesen, Video und Labor, z. B. "rund 50 Minuten" (Entscheidung 06.12.2026: keine Aufteilung in Lesen plus Video plus Labor).
      Unterricht wird NIE in die Lesezeit gerechnet: eine einzelne Einheit heisst "45 Minuten Unterricht", mehrere "3 x 45 Minuten Unterricht" (bei gleicher Laenge, sonst die Summe);
      mischt eine Liste beides, stehen beide Angaben getrennt: "rund 20 Minuten Lesezeit, 3 x 45 Minuten Unterricht". */
  function zeitText(ids) {
    const z = [].concat(ids).map(seitenZeit);
    const einheiten = z.filter((x) => x.unterricht).map((x) => x.unterricht);
    const restMin = summeMinuten(z.filter((x) => !x.unterricht));
    const nbsp = "\u00a0";
    const unterricht = !einheiten.length ? "" : einheiten.length > 1 && einheiten.every((m) => m === einheiten[0])
      ? einheiten.length + nbsp + "×" + nbsp + einheiten[0] + nbsp + "Minuten" + nbsp + "Unterricht"
      : einheiten.reduce((n, m) => n + m, 0) + nbsp + "Minuten" + nbsp + "Unterricht";
    if (!unterricht) return rundMinuten(restMin);
    if (!restMin) return unterricht;
    return rundMinuten(restMin) + nbsp + "Lesezeit, " + unterricht;
  }
  /** Textfeld, das immer zeitText(ids) zeigt (vor und nach sind feste Textteile davor und dahinter). */
  function zeitFeld(ids, vor, nach, klasse) {
    const fn = () => (vor || "") + zeitText(ids) + (nach ? nach() : "");
    const el = h("span", { class: klasse || null }, fn());
    zeitFelder.push({ el, fn });
    return el;
  }
  /** Textfeld, dessen Inhalt fn() liefert und das sich mit Lesemodus und Videokatalog neu rechnet (Titel der Reihen mit Zeitsumme). */
  function rechenFeld(fn, klasse) {
    const el = h("span", { class: klasse || null }, fn());
    zeitFelder.push({ el, fn });
    return el;
  }
  function zeitenAktualisieren() {
    for (let i = zeitFelder.length - 1; i >= 0; i--) {
      const f = zeitFelder[i];
      if (f.el.isConnected) { f.sah = true; f.el.textContent = f.fn(); }
      else if (f.sah) zeitFelder.splice(i, 1);           // Seite gewechselt: Feld ist weg
    }
  }
  const dauerMerken = (m) => {
    for (const v of m.videos || []) if (v && v.id && v.dauer_s) videoDauer.set(v.id, v.dauer_s);
    zeitenAktualisieren();
  };
  manifestP.then(dauerMerken);

  /* Wege (Rollen): freiwillig, nie ein Alterstor. Gewaehlt = localStorage kl-weg (ein Wort). Aus dem Link /?weg=schule gilt der Weg nur
     in dieser Sitzung im Speicher der Seite, ohne etwas abzulegen. */
  const WEGE = {
    schule: { anrede: "du", name: "Schule", ich: "in der Schule", symbol: "graduation-cap", titel: "Ich bin Schüler:in", kurz: "Experimente, leicht erklärt", satz: "KI im Alltag verstehen, ohne Kamera und ohne Anmeldung.",
      lead: "Kurze Texte, Beispiele aus dem Alltag und Aufgaben, alles ohne Kamera und Mikrofon. Labore, die eine Kamera brauchen, sind im Menü gekennzeichnet. Sie bleiben erreichbar.", lesemodus: "kompakt" },
    lehrende: { anrede: "sie", name: "Unterricht", ich: "Lehrende", symbol: "presentation", titel: "Ich unterrichte", kurz: "Themen und Material für Lehrende", satz: "Material für den Unterricht und Informationen für Schulleitung und Eltern.",
      lead: "Für Unterricht und Ausbildung: ein Klassenlink, die Kurzinfo zum Datenschutz und die Seiten, mit denen Ihre Klasse arbeitet. Ausführlich lesen ist hier voreingestellt.", lesemodus: "ausfuehrlich" },
    erwachsene: { anrede: "sie", name: "KI verstehen", ich: "neugierig", symbol: "sparkles", titel: "Ich will KI verstehen", kurz: "Die Grundlagen, Schritt für Schritt", satz: "KI in 30 Minuten verstehen, ohne Vorwissen.",
      lead: "Der kürzeste Weg durch die Grundideen: kurze Texte, viel zum Ausprobieren, wenig Fachwörter.", lesemodus: "kompakt" },
    technik: { anrede: "sie", name: "IT und Technik", ich: "in der IT", symbol: "wrench", titel: "Ich arbeite in der IT", kurz: "Technik, Modelle, selbst aufbauen", satz: "Selbst bauen: Rechner, Modelle, Dokumentensuche und Agenten.",
      lead: "Vom Rechner dahinter über Lernen und Netze bis zu Dokumentensuche und Agenten. Hier darf es ausführlich sein, die Details sind aufgeklappt.", lesemodus: "ausfuehrlich" },
    beruf: { anrede: "sie", name: "Beruf und Betrieb", ich: "im Beruf", symbol: "briefcase", titel: "Ich entscheide im Betrieb", kurz: "Anwendungsfälle, Kosten, Grenzen", satz: "Was KI im Betrieb bringt, was sie kostet und wo ihre Grenzen liegen.",
      lead: "Der kurze Weg für den Betrieb, dazu Kosten, Betrieb und Beispiele aus Branchen. Wie ausführlich Sie lesen, stellen Sie selbst ein.", lesemodus: null },
    eltern: { anrede: "sie", name: "Eltern", ich: "Elternteil", symbol: "users", titel: "Ich bin Elternteil", kurz: "Sicher und verständlich", satz: "Was Kinder mit KI machen, worauf Sie achten können und wie Sie mitreden können.",
      lead: "Kurz und ohne Fachwörter: wie KI im Schulalltag und zu Hause vorkommt, was mit Daten passiert und woran Sie Erfundenes erkennen.", lesemodus: "kompakt" },
  };
  const WEG_ALIAS = { neugierig: "erwachsene" };          // alter Name: /?weg=neugierig und ein frueher gespeichertes kl-weg gelten weiter
  const wegNorm = (w) => (typeof w === "string" && eigen(WEG_ALIAS, w) ? WEG_ALIAS[w] : w);
  const wegGueltig = (w) => typeof w === "string" && (eigen(WEGE, w) || eigen(WEG_ALIAS, w));
  let wegGespeichert = null, wegUrl = null;
  { const w = fortschrittLesen("kl-weg"); if (wegGueltig(w)) wegGespeichert = wegNorm(w); }
  /** Die gewaehlte Rolle (ein Wort): mit Einwilligung zum Merken dauerhaft, sonst nur fuer diesen Tab. */
  function wegSpeichern() { fortschrittSchreiben("kl-weg", wegGespeichert); }
  const aktiverWeg = () => wegUrl || wegGespeichert;
  const kameraSeiten = () => new Set(INHALT.kameraSeiten || []);
  const kameraHinweis = "braucht Kamera, im Unterricht nicht nötig";
  /** Text des kleinen Kamera-Symbols in der Seitenleiste (title und aria-label): im Weg Schule mit dem Unterrichtshinweis. */
  const kameraTitel = () => (aktiverWeg() === "schule" ? "Braucht Kamera, im Unterricht nicht nötig" : "Braucht Kamera oder Mikrofon");
  /* "Ohne Kamera": Umschalter in "Alle Bereiche" (Seitenleiste) und auf der Seite Experimente. Er blendet die Seiten aus INHALT.kameraSeiten
     (Kamera oder Mikrofon) und die Gruppe "Sehen und Hören" aus; gemerkt wird nur die Einstellung selbst (localStorage kl-ohne-kamera). */
  let ohneKamera = speicherLesen("kl-ohne-kamera") === "1";
  function ohneKameraSetzen(an) {
    ohneKamera = !!an;
    speicherSchreiben("kl-ohne-kamera", ohneKamera ? "1" : null);
    for (const b of $$(".ohne-kamera-schalter")) b.setAttribute("aria-checked", ohneKamera ? "true" : "false");
    document.dispatchEvent(new CustomEvent("kl-ohne-kamera"));
  }
  function ohneKameraSchalter(klasse) {
    return h("button", { type: "button", role: "switch", class: "ohne-kamera-schalter " + (klasse || ""), title: "Blendet Seiten aus, die Kamera oder Mikrofon brauchen", "aria-checked": ohneKamera ? "true" : "false", onclick: () => ohneKameraSetzen(!ohneKamera) },
      icon("camera"), h("span", { class: "ok-text" }, "Ohne Kamera"), h("span", { class: "ok-regler", "aria-hidden": "true" }));
  }
  const imSchulweg = (id) => aktiverWeg() === "schule" && kameraSeiten().has(id);
  /** Pfade mit nur bekannten Seiten (ids). Weniger als zwei Seiten: der Pfad fehlt noch und bleibt unsichtbar. */
  function pfadeListe() {
    return (INHALT.lernpfade || []).map((p) => pfadBauen(p, zaehlbar)).filter((p) => p.ids.length >= 2);
  }
  /* Kapitel (Entscheidung 03.12.2026, A): hoechstens 5 Schritte je Kapitel. Quelle ist p.kapitel [{name, seiten}] (content-laien.js); Seiten, die spaeter in die flache
     Liste p.seiten kamen (z. B. Kamera-Labore), bilden am Ende "Weitere Schritte"; Pfade ohne p.kapitel werden gleichmaessig geteilt (bis 5 Schritte: ein Kapitel).
     Ergebnis: ids (alle Schritte in Kapitelfolge) und kap [{name, ids}]. ok entscheidet, welche Seiten ueberhaupt zaehlen. */
  const KAPITEL_MAX = 5;
  function pfadBauen(p, ok) {
    const teile = (ids, name, ab) => {
      const n = Math.ceil(ids.length / KAPITEL_MAX) || 1, je = Math.ceil(ids.length / n);
      return Array.from({ length: n }, (_, i) => ({ name: n > 1 ? name + " " + (ab + i) : name, ids: ids.slice(i * je, (i + 1) * je) }));
    };
    const kap = (p.kapitel || []).map((k) => ({ name: k.name, ids: (k.seiten || []).filter(ok) }));
    const bekannt = new Set(kap.flatMap((k) => k.ids));
    const rest = (p.seiten || []).filter((id) => ok(id) && !bekannt.has(id));
    if (rest.length) kap.push(...(p.kapitel ? teile(rest, "Weitere Schritte", 1) : teile(rest, p.name, 1).map((k, i, a) => (a.length > 1 ? Object.assign(k, { name: "Teil " + (i + 1) }) : k))));
    const gefuellt = kap.filter((k) => k.ids.length);
    const ids = gefuellt.flatMap((k) => k.ids);
    return Object.assign({}, p, { kap: gefuellt, ids });
  }
  const rohPfad = (id) => (INHALT.lernpfade || []).find((q) => q.id === id);
  /* ANREDE (Entscheidung 06.12.2026): Die Anrede haengt an der ROLLE (WEGE[w].anrede: schule = du, alle anderen Rollen = Sie; technik: Sie, weil die Seiten zu Betrieb,
     Sicherheit und Firmennetz Sie schreiben und ein Betrieb sie liest). Ohne Rolle gilt das Seitenfeld anrede ("sie"), sonst du. Eine Quelle fuer alles: seitenSie ist die Anrede
     der gerade gezeigten Ansicht, an(du, sie) waehlt daraus den Text, KLAnrede (anrede.js) schreibt Lektionstexte in der anderen Anrede zur Laufzeit um. */
  let seitenSie = false;         // Anrede der gerade gezeigten Ansicht: true = Sie (Menue, Hinweise, Quiz, Lesemodus, Pfadleisten und die Seite selbst)
  const wegAnrede = (w) => (WEGE[w] ? WEGE[w].anrede : null);
  /** Gehoert die Seite zur Rolle w? Seiten ohne Feld rollen sind fuer alle da; sonst zaehlt rollen, ein Pfad der Rolle oder "Fuer dich" der Rolle. Nur dann wird ihr Text auf die Anrede der Rolle umgeschrieben. */
  function seiteGehoertZurRolle(id, w, strikt) {
    const sd = INHALT.seiten[id];
    if (!sd || !w) return false;
    const rl = (sd.rollen || []).map((r) => (r === "betrieb" ? "beruf" : r));
    if ((!rl.length && !strikt) || rl.includes(w)) return true;
    if ((INHALT.lernpfade || []).some((p) => p.rolle === w && (p.seiten || []).includes(id))) return true;
    const fd = ((INHALT.menue || {}).fuerDich || {})[w];
    return !!(fd && fd.includes(id));
  }
  /** Anrede der Ansicht: Rolle, wenn eine gewaehlt ist und die Seite zu ihr gehoert; sonst die Urfassung der Seite (Feld anrede), ohne Seite du. */
  function anredeBestimmen(id) {
    const sd = id ? INHALT.seiten[id] : null, w = aktiverWeg();
    const nativ = sd && sd.anrede === "sie" ? "sie" : "du";
    if (!w || !wegAnrede(w)) {
      // Ohne Rolle gilt im gewaehlten Pfad EINE Anrede: die der ersten Pfadseite (Pfad "Neu hier" bleibt bei Du, auch wenn eine spaetere Seite urspruenglich Sie schreibt)
      const pf = !w && sd && pfadWahl ? pfadFuer(id) : null, erste = pf && INHALT.seiten[pf.ids[0]];
      return erste ? (erste.anrede === "sie" ? "sie" : "du") : nativ;
    }
    if (!sd) return wegAnrede(w);                                   // Start, Hub, Fehlerseite: die Rolle bestimmt
    // Eine Sie-Seite wird nur fuer die Rolle mit Du umgeschrieben, wenn sie zu deren Weg gehoert (Pfad, "Fuer dich"); die Umschreibung Du -> Sie ist die zuverlaessige Richtung
    if (wegAnrede(w) === "du" && nativ === "sie") return seiteGehoertZurRolle(id, w, true) ? "du" : nativ;
    if (wegAnrede(w) === "sie") return "sie";                       // Sie-Rollen: jede Seite in Sie (Du -> Sie ist zuverlaessig), sonst mischt sich Sie-Oberflaeche mit Du-Text
    return seiteGehoertZurRolle(id, w) ? wegAnrede(w) : nativ;
  }
  let anredeBeobachter = null;
  let anredeZiel = null;         // Ziel der Textumschreibung im Dokument: "sie" (Du-Texte werden Sie), "du" (nur auf Sie-Seiten, die zur Rolle gehoeren) oder null
  /** Anrede der Ansicht setzen (vor dem Bauen): seitenSie fuer die festen Texte, anredeZiel fuer die Umschreibung von Widgets und Bausteinen im Dokument. */
  function anredeSetzen(id, klasse) {
    const sd = id ? INHALT.seiten[id] : null;
    const nativ = sd && sd.anrede === "sie" ? "sie" : "du";
    const form = klasse ? "du" : anredeBestimmen(id);
    seitenSie = form === "sie";
    anredeZiel = form === "sie" ? "sie" : ((form !== nativ || (!klasse && wegAnrede(aktiverWeg()) === "du")) ? "du" : null);
    fussAnredeNeu();
    return form;
  }
  /** Fusszeilen-Text vom Server (Urfassung in Du) in der Anrede der Ansicht: Der Beobachter schreibt nur neue Knoten um, darum wird die Urfassung bei
      jedem Wechsel (Rollenwahl, Seitenwechsel) neu eingesetzt und der Beobachter schreibt sie in die Anrede der Rolle um. */
  function fussAnredeNeu() {
    const k = document.querySelector("#fuss .fuss-klein");
    if (!k) return;
    if (k.__orig === undefined) k.__orig = k.innerHTML;
    k.innerHTML = k.__orig;
  }
  const an = (du, sie) => (seitenSie ? sie : du);
  /** Alte Namen (Pfadfuehrung und KL.anredeSeite fuer Bausteine) zeigen auf dieselbe Quelle. */
  const anrede = an;
  /* Gewaehlter Pfad: Wer einen Pfad startet (Karte, Weiter, Naechste Seite), bekommt ?pfad=<id> in die Adresse. route() merkt ihn im Arbeitsspeicher
     (je Tab in sessionStorage kl-pfad), damit Pfadfuss und "Naechste Seite" im gewaehlten Pfad bleiben,
     auch wenn eine Seite in mehreren Pfaden steht. Ohne Wahl gibt es KEINE Pfadangaben: nie als Rueckfall aus der Rolle, nie "erster Pfad mit dieser Seite". */
  let pfadWahl = null;
  { try { pfadWahl = sessionStorage.getItem("kl-pfad") || (merken ? localStorage.getItem("kl-pfad") : null) || null; } catch (e) { /* ohne Speicher */ } }          // je Tab (sessionStorage); mit Einwilligung zum Merken zusaetzlich dauerhaft, damit "Weiter, wo du aufgehoert hast" im Pfad bleibt
  function pfadMerken(id) {
    pfadWahl = id || null;
    try { if (id) sessionStorage.setItem("kl-pfad", id); else sessionStorage.removeItem("kl-pfad"); } catch (e) { /* nur im Arbeitsspeicher */ }
    speicherSchreiben("kl-pfad", merken && id ? id : null);
  }
  const pfadQuery = (pfadId) => (pfadId ? "pfad=" + encodeURIComponent(pfadId) : "");
  /** Der aktiv gewaehlte Pfad (?pfad= oder pfadMerken), falls die Seite darin steht; sonst null (dann keine Pfadangaben auf der Seite). */
  function pfadFuer(id) {
    const q = pfadWahl && pfadeListe().find((x) => x.id === pfadWahl);
    if (!q || !q.ids.includes(id)) return null;
    // Im Weg Schule bleiben Kamera-Labore aussen vor (die Seite selbst bleibt im Pfad)
    return aktiverWeg() === "schule" ? pfadBauen(rohPfad(q.id), (x) => zaehlbar(x) && (x === id || !kameraSeiten().has(x))) : q;
  }
  /** Der Pfad der Rolle (erster Pfad mit p.rolle === Weg), im Weg Schule ohne Kamera-Labore. null, wenn die Rolle keinen Pfad hat. */
  function rollenPfad(w) {
    const p = w && pfadeListe().find((q) => q.rolle === w);
    return p ? pfadBauen(rohPfad(p.id), (id) => zaehlbar(id) && !(w === "schule" && kameraSeiten().has(id))) : null;
  }
  /** Die drei Einstiege der Rolle (INHALT.menue.einstiege): Startseite "Direkt zu" und Seitenleiste. */
  const einstiegeFuer = (w) => ((((INHALT.menue || {}).einstiege || {})[w]) || []).filter((e) => gibt(e.id));
  function pfadNaechste(p) {
    if (zuletzt && p.ids.includes(zuletzt.id) && !gelesen.has(zuletzt.id)) return zuletzt.id;
    return p.ids.find((id) => !gelesen.has(id)) || null;
  }
  /** Wohin "Weiter" fuehrt: zuletzt geoeffnete, noch nicht gelesene Seite, sonst die naechste im Pfad des Weges, sonst irgendeine offene. */
  function weiterZiel() {
    if (zuletzt && zaehlbar(zuletzt.id) && !gelesen.has(zuletzt.id)) {
      const gewaehlt = pfadWahl && pfadeListe().find((x) => x.id === pfadWahl && x.ids.includes(zuletzt.id));      // der gewaehlte Pfad bleibt beim Weiterlesen erhalten (?pfad=)
      return { id: zuletzt.id, art: "zuletzt", pfad: gewaehlt || null };
    }
    const w = aktiverWeg();
    const alle = pfadeListe();
    for (const p of [...alle.filter((x) => x.id === pfadWahl), ...alle.filter((x) => w && x.rolle === w), ...alle]) { const n = pfadNaechste(p); if (n) return { id: n, art: "pfad", pfad: p }; }
    const rest = alleSeiten().find((id) => !gelesen.has(id));
    return rest ? { id: rest, art: "rest" } : null;
  }
  /** Oberbereich (Farbschluessel aus INHALT.menue.bereiche) einer Seite, "" ohne Bereich (Start). Die Farbe traegt Menue, Seitenkopf und Fortschritt (leiste.css). */
  let bereichKarte = null;
  function bereichVon(id) {
    if (!bereichKarte) {
      bereichKarte = new Map();
      const M = INHALT.menue || {}, ober = new Map();
      for (const b of M.bereiche || []) for (const g of b.gruppen) ober.set(g, b);
      for (const g of INHALT.gruppen) for (const x of g.seiten) if (ober.has(g.name)) bereichKarte.set(x, ober.get(g.name));
      for (const [g, ids] of Object.entries(M.zusatz || {})) for (const x of ids) if (ober.has(g)) bereichKarte.set(x, ober.get(g));          // Hauptort gewinnt
    }
    const b = bereichKarte.get(id);
    return b ? b.farbe : "";
  }
  let navGruppen = [], navOber = [];
  function navOberLesen() {
    try { return localStorage.getItem("kl-nav-ober") || ""; } catch (e) { return ""; }
  }
  function navOberSchreiben(name) {
    try { localStorage.setItem("kl-nav-ober", name); } catch (e) { /* ohne Speicher */ }
  }
  function navOffenLesen() {
    try { return new Set(JSON.parse(localStorage.getItem("kl-nav-offen") || "[]")); } catch (e) { return new Set(); }
  }
  function navOffenSchreiben(menge) {
    try { localStorage.setItem("kl-nav-offen", JSON.stringify([...menge])); } catch (e) { /* ohne Speicher */ }
  }
  function gruppeOeffnen(gr, offen, merken, exklusiv) {
    // Immer nur ein Bereich ist offen: das Menue bleibt kurz und man behaelt den Ueberblick (exklusiv = true beim Klick und beim Seitenwechsel)
    if (offen && exklusiv) for (const x of navGruppen) if (x !== gr && x.kopf.getAttribute("aria-expanded") === "true") gruppeOeffnen(x, false, false);
    gr.kopf.setAttribute("aria-expanded", offen ? "true" : "false");
    gr.liste.hidden = !offen;
    if (offen && exklusiv && gr.ober) oberOeffnen(gr.ober, true, false, true);                      // die Gruppe der Seite macht ihren Oberbereich auf
    if (merken) {
      const m = exklusiv ? new Set() : navOffenLesen();
      if (offen) m.add(gr.name); else m.delete(gr.name);
      navOffenSchreiben(m);
    }
  }
  /** Oberbereich auf- oder zuklappen. Auf: die anderen Oberbereiche gehen zu (exklusiv). Zu: auch seine Gruppen gehen zu, damit der gemerkte Zustand zusammenpasst. */
  function oberOeffnen(ob, offen, merken, exklusiv) {
    if (offen && exklusiv) for (const x of navOber) if (x !== ob && x.offen) oberOeffnen(x, false, false);
    ob.offen = offen;
    ob.kopf.setAttribute("aria-expanded", offen ? "true" : "false");
    ob.inhalt.hidden = !offen;
    if (!offen && merken) for (const g of ob.gruppen) if (g.kopf.getAttribute("aria-expanded") === "true") gruppeOeffnen(g, false, true);
    if (merken) navOberSchreiben(offen ? ob.name : "");
  }
  /** Gruppen in den Block "Alle Bereiche" einhaengen: ohne Suche je Oberbereich in fester Reihenfolge, mit Trefferliste (flach = Gruppen nach Treffer) ohne Oberbereiche. */
  function navEinhaengen(flach) {
    if (!alle) return;
    if (flach) {
      for (const ob of navOber) ob.sec.hidden = true;
      alle.inhalt.append(...flach.map((g) => g.sec));
      return;
    }
    for (const ob of navOber) {
      ob.inhalt.append(...ob.gruppen.map((g) => g.sec));
      ob.sec.hidden = !ob.gruppen.some((g) => !g.sec.hidden);
      const n = ob.gruppen.reduce((summe, g) => summe + (parseInt(g.nEl.textContent, 10) || 0), 0);
      ob.nEl.textContent = String(n); ob.nEl.setAttribute("aria-label", n + " Seiten");
    }
    alle.inhalt.append(...navOber.map((o) => o.sec), ...navGruppen.filter((g) => !g.ober).map((g) => g.sec), alle.fuss);          // Umschalter und Legende stehen unter den Bereichen
  }
  /* ---- Suche: Volltext ueber alle Seiten, Glossarbegriffe, Suchwoerter (Synonyme) und Vorschlaege bei leerem Treffer */
  const norm = (t) => String(t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  let suchIndex = null, teilBlock = null;
  /** Text fuer die Suche: klein, ohne Umlaute, Satzzeichen als Leerzeichen, Leerzeichen vorn und hinten (so lassen sich Wortanfaenge pruefen). */
  const suchText = (t) => " " + norm(t).replace(/[^a-z0-9]+/g, " ").trim() + " ";
  /* Volltextindex: alle sichtbaren Texte einer Seite (Ueberschriften, Kurztexte, Absaetze, Listen, Tabellen, Aufgaben, Quiz, Downloads, Mitnehmen)
     werden rekursiv eingesammelt, damit nichts durchs Raster faellt, wenn ein Inhaltsfeld neu dazukommt. Verweise, Symbole, Bildbeschreibungen
     und Kennungen zaehlen nicht. */
  const SUCH_UEBERSPRINGEN = new Set(["href", "symbol", "visual", "video", "videos", "widget", "widgetTitel", "widgetSymbol", "widgetZuerst", "widgetNach", "demo", "weiter", "id", "typ", "gruppe", "nr", "status", "anfaenger", "versteckt", "query", "richtig", "src", "dataset", "lesemodus"]);
  function textSammeln(x, out, tiefe) {
    if (x == null || tiefe > 8) return;
    if (typeof x === "string") { if (x.length > 2) out.push(x); return; }
    if (Array.isArray(x)) { for (const y of x) textSammeln(y, out, tiefe + 1); return; }
    if (typeof x === "object") for (const [k, v] of Object.entries(x)) if (!SUCH_UEBERSPRINGEN.has(k)) textSammeln(v, out, tiefe + 1);
  }
  /** Saetze einer Seite (Klartext) mit normierter Form, fuer den Textauszug bei Treffern. Gesplittet wird nur an Punkt, Ausrufe- und Fragezeichen
      (nicht am Doppelpunkt), Abkuerzungen wie "z. B." und "ca." trennen nicht; Bruchstuecke (klein anfangend, ohne Satzende-Zeichen mitten im Text) fallen weg. */
  const ABKUERZUNG = /(?:\b[A-Za-z]|\b(?:ca|bzw|usw|vgl|Nr|Abb|inkl|ggf|evtl|etc|Dr|Prof|Std|Min|Mio|Mrd|max|min|Tab|zzgl|St|Hr|Fr)|\b\d+)\.$/;
  function saetzeAus(t) {
    const roh = klar(t).match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [];
    const aus = [];
    for (const x of roh) {
      const z = x.trim();
      if (!z) continue;
      const vor = aus[aus.length - 1];
      if (vor && (ABKUERZUNG.test(vor) || /^[a-zäöüß(,;)\-\u2013]/.test(z))) aus[aus.length - 1] = vor + " " + z;
      else aus.push(z);
    }
    return aus;
  }
  const satzListe = (texte) => texte.flatMap(saetzeAus).filter((t) => t.length > 12 && /^[A-ZÄÖÜ„"'0-9]/.test(t)).map((p) => ({ p, n: suchText(p) }));
  function suchIndexBauen() {
    const seiten = {};
    for (const [id, sd] of Object.entries(INHALT.seiten)) {
      if (sd.versteckt) continue;       // versteckte Seiten sind erreichbar, aber nicht auffindbar
      const t = [];
      textSammeln((sd.abschnitte || []).filter((a) => a.ansicht !== "loesung"), t, 0);          // Loesungen der Stunden erscheinen nicht als Suchtreffer
      textSammeln([sd.mitnehmen, sd.business, sd.grenzen, sd.lernziele, (INHALT.lernzieleErgaenzung || {})[id], sd.pfad, sd.quiz, sd.downloads, sd.dreiSchritte, sd.zusammenfassung, sd.checkliste, sd.ueberSeite], t, 0);
      const koepfe = (sd.abschnitte || []).map((a) => a.h || "").join(" ");
      seiten[id] = { titel: suchText(klar((sd.nav || "") + " " + sd.titel)), navTitel: suchText(klar(sd.nav || sd.titel)), kopf: suchText(klar(koepfe)), kurz: suchText(klar(sd.kurz || "")), text: suchText(klar(t.join(" "))),
        saetze: satzListe([sd.kurz || "", ...t]), roh: JSON.stringify(sd) };
    }
    const begriffe = Object.entries(INHALT.glossar).map(([k, g]) => ({ k, titel: g[0], t: suchText(g[0]), erkl: suchText(g[1]) }));
    return { seiten, begriffe };
  }
  /** Textauszug fuer einen Treffer: der Satz der Seite, in dem die meisten Suchwoerter vorkommen, auf etwa 150 Zeichen um die Fundstelle gekuerzt. */
  function suchAuszug(id, q) {
    const ix = suchIndex && suchIndex.seiten[id];
    if (!ix) return "";
    const woerter = (alt) => alt.filter((a) => a[0] !== "=").map((a) => a.replace(/[^a-z0-9]+/g, " ").trim()).filter(Boolean);
    let beste = null, bestP = 0;
    for (const s of ix.saetze) {
      let p = 0;
      for (const alt of q) { let g = 0; woerter(alt).forEach((w, i) => { if (s.n.includes(" " + w)) g = Math.max(g, i ? 0.6 : 1); }); p += g; }
      if (p > bestP) { bestP = p; beste = s; }
    }
    if (!beste) return ersterSatz((INHALT.seiten[id] || {}).kurz || "", 120);
    const GRENZE = 170;
    if (beste.p.length <= GRENZE) return beste.p;                      // ganzer Satz: beginnt und endet an der Satzgrenze, ohne Auslassungspunkte
    // Fundstelle im Originaltext suchen: normierte Form (ae fuer ä usw.) auf Zeichenpositionen zurueckrechnen
    const nn = []; const pos = [];
    for (let i = 0; i < beste.p.length; i++) { const z = norm(beste.p[i]); for (let k = 0; k < z.length; k++) { nn.push(z[k]); pos.push(i); } }
    const flach = nn.join("");
    let treffer = -1;
    for (const alt of q) for (const w of woerter(alt)) { const i = flach.indexOf(w); if (i >= 0 && (treffer < 0 || i < treffer)) treffer = i; }
    const mitte = treffer >= 0 ? pos[treffer] : 0;
    // Start: der Satzanfang; liegt die Fundstelle zu weit hinten, ab dem Satzteil (nach Komma oder Semikolon) davor. Auslassungspunkte nur am Ende.
    let t = beste.p;
    if (mitte > GRENZE - 50) {
      const k = Math.max(t.lastIndexOf(", ", mitte), t.lastIndexOf("; ", mitte));
      if (k > 0 && mitte - k < GRENZE - 50) t = t.slice(k + 2).replace(/^./, (c) => c.toUpperCase());
    }
    if (t.length <= GRENZE) return t;
    let bis = t.lastIndexOf(" ", GRENZE);
    const komma = t.lastIndexOf(", ", GRENZE);
    if (komma > GRENZE * 0.6) bis = komma;                              // lieber an einem Satzteil enden
    if (bis < 40) bis = GRENZE;
    return t.slice(0, bis).replace(/[,;:\s(]+$/, "") + " …";
  }
  /** Zerlegt die Eingabe in Suchwoerter. Jedes Wort darf durch seine Synonyme ersetzt werden (ChatGPT findet Chat, Foto findet Bild);
   *  steht die ganze Eingabe als Wortgruppe in INHALT.synonyme ("fake news", "wer haftet"), gilt sie als ein Wort.
   *  Ein Synonym "=seiten-id" lenkt gezielt auf eine Seite; die Reihenfolge in der Liste ist die Rangfolge. */
  const STOPPWOERTER = new Set(["am", "im", "in", "an", "auf", "der", "die", "das", "den", "dem", "ein", "eine", "und", "oder", "zu", "zum", "zur", "von", "mit", "fuer", "ist", "wie", "was", "wer", "wo", "kann"]);
  /* Ergaenzung zu INHALT.synonyme (die Inhalte pflegt content-laien.js): gilt nur, wenn dort kein Eintrag steht. */
  const SYN_PLUS = { entscheidungshilfe: ["=betrieb-entscheidung"], "entscheidungs hilfe": ["=betrieb-entscheidung"] };
  function suchWoerter(text) {
    const syn = INHALT.synonyme || {};
    const hole = (w) => syn[w] || syn[w.replace(/-/g, "")] || syn[w.replace(/-/g, " ")] || SYN_PLUS[w] || [];
    const voll = norm(text).trim().replace(/\s+/g, " ");
    if (!voll) return [];
    const gruppe = hole(voll);
    if (gruppe.length && /[\s-]/.test(voll)) return [[voll].concat(gruppe).map(norm)];
    let woerter = voll.split(" ");
    const ohne = woerter.filter((w) => !STOPPWOERTER.has(w));
    if (ohne.length) woerter = ohne;
    return woerter.map((w) => [w].concat(hole(w)).map(norm));
  }
  /** Punkte einer Seite oder eines Begriffs. Je Suchwort zaehlt der beste Treffer: Wortanfang im Feld voll, mitten im Wort (nur bei Woertern ab 5 Buchstaben)
   *  nur zu 30 Prozent, Synonyme zu 60 Prozent; "=id" bringt 24 minus 2 je Listenplatz, wenn es die Seite selbst ist. Alle Suchwoerter muessen treffen. */
  function suchPunkte(q, felder, id, teil) {
    let summe = 0, n = 0;
    for (const alt of q) {
      let best = 0;
      alt.forEach((a, i) => {
        if (a[0] === "=") { if (id && a.slice(1) === id) best = Math.max(best, 24 - 2 * i); return; }
        const wort = a.replace(/[^a-z0-9]+/g, " ").trim();
        if (!wort) return;
        const faktor = i ? 0.7 : 1;
        for (const [text, gewicht] of felder) {
          if (text.includes(" " + wort)) best = Math.max(best, gewicht * faktor);
          else if (wort.length >= 8 && gewicht >= 8 && text.split(" ").some((t) => t.length >= 7 && wort.startsWith(t))) best = Math.max(best, gewicht * faktor * 0.75);   // Titelwort steckt vorn im Suchwort ("Entscheidungshilfe" ~ "Entscheidung")
          else if (wort.length > 4 && text.includes(wort)) best = Math.max(best, gewicht * faktor * 0.3);
        }
      });
      if (!best) { if (teil) continue; return 0; }
      summe += best; n++;
    }
    return teil ? { summe, n } : summe;
  }
  /** Rollen-Gewicht einer Seite fuer die Suche: Feld rollen (Liste von Wegen) an der Seite, sonst "Fuer dich" der Rolle, Pfad der Rolle oder Gruppe der Rolle.
      Eltern: Elternseiten vor Schulseiten, Betrieb: Betriebsseiten vor Schulseiten, Schule: Schulseiten zuerst. Ohne Rolle 1. */
  function rollenGewicht(id) {
    const w = aktiverWeg();
    if (!w) return 1;
    const sd = INHALT.seiten[id] || {}, M = INHALT.menue || {};
    if (Array.isArray(sd.rollen)) return sd.rollen.map(wegNorm).includes(w) ? 1.6 : 0.85;
    if (((M.fuerDich || {})[w] || []).includes(id)) return 1.6;
    if (pfadeListe().some((p) => p.rolle === w && p.ids.includes(id))) return 1.4;
    const gr = ((M.reihenfolge || {})[w] || []).indexOf(sd.gruppe);
    if (gr >= 0) return 1.25 - gr * 0.03;
    if (sd.gruppe === "Für die Schule" && w !== "schule" && w !== "lehrende") return 0.7;     // Schulseiten stehen bei Eltern, Betrieb und Co. hinter den eigenen Seiten
    return 1;
  }
  /** Damerau-Levenshtein (optimal string alignment): Einfuegen, Loeschen, Ersetzen und Vertauschen zweier Nachbarbuchstaben kosten je 1. */
  function distanz(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let vv = null, v = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const jetzt = [i];
      for (let j = 1; j <= n; j++) {
        let d = Math.min(v[j] + 1, jetzt[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, vv[j - 2] + 1);
        jetzt[j] = d;
      }
      vv = v; v = jetzt;
    }
    return v[n];
  }
  /** Dice-Aehnlichkeit ueber Buchstabendreier (Trigramme), 0 bis 1: Zweitkriterium, wenn mehrere Woerter gleich weit entfernt sind. */
  function trigramme(w) { const t = "  " + w + " ", m = new Set(); for (let i = 0; i + 3 <= t.length; i++) m.add(t.slice(i, i + 3)); return m; }
  function dice(x, y) { let g = 0; for (const t of x) if (y.has(t)) g++; return x.size + y.size ? 2 * g / (x.size + y.size) : 0; }
  /* Wortschatz der Suche (nur bei Bedarf gebaut, ohne neue Abhaengigkeit): alle Woerter aus Titeln, Ueberschriften, Kurztexten, Inhalten und dem Glossar mit
     ihrer Haeufigkeit (Titel zaehlen mehr) und der meistgenutzten Schreibweise mit Umlauten. Daraus kommt "Meinten Sie ...". */
  let wortschatz = null;
  function wortschatzBauen() {
    const zaehl = new Map();
    const zaehlen = (t, gewicht) => {
      for (const w of String(klar(t)).match(/[A-Za-zÄÖÜäöüß]{4,24}/g) || []) {
        const k = norm(w);
        let e = zaehl.get(k); if (!e) zaehl.set(k, e = { formen: new Map(), n: 0 });
        e.n += gewicht; e.formen.set(w, (e.formen.get(w) || 0) + gewicht);
      }
    };
    for (const sd of Object.values(INHALT.seiten)) {
      if (sd.versteckt) continue;
      zaehlen((sd.nav || "") + " " + sd.titel, 6); zaehlen(sd.kurz || "", 2);
      const t = []; textSammeln((sd.abschnitte || []).filter((a) => a.ansicht !== "loesung"), t, 0);
      for (const x of t) zaehlen(x, 1);
    }
    for (const g of Object.values(INHALT.glossar)) zaehlen(g[0], 6);
    wortschatz = new Map();
    for (const [k, e] of zaehl) wortschatz.set(k, { n: e.n, anzeige: [...e.formen.entries()].sort((x, y) => y[1] - x[1])[0][0], tri: null });
  }
  /** Naechstliegendes bekanntes Wort zu einem unbekannten Suchwort (normiert, mindestens 4 Buchstaben), sonst null. Bekannt ist ein Wort, wenn ein Wort des Wortschatzes
      damit beginnt (halb getippt) oder es ein Synonym ist. Erlaubt sind Abstaende bis laenge/4 (1 bis 3), nach Abstand, dann Trigramm-Aehnlichkeit, dann Haeufigkeit. */
  function wortKorrektur(w) {
    if (w.length < 4) return null;
    if (!wortschatz) wortschatzBauen();
    if ((INHALT.synonyme || {})[w] || STOPPWOERTER.has(w)) return null;
    for (const k of wortschatz.keys()) if (k.startsWith(w)) return null;
    const tol = Math.min(3, Math.max(1, Math.floor(w.length / 4)));
    const tw = trigramme(w);
    let beste = null;
    for (const [k, e] of wortschatz) {
      if (Math.abs(k.length - w.length) > tol) continue;
      const d = distanz(w, k);
      if (d > tol) continue;
      if (!e.tri) e.tri = trigramme(k);
      const di = dice(tw, e.tri);
      if (!beste || d < beste.d || (d === beste.d && (di > beste.di || (di === beste.di && e.n > beste.n)))) beste = { d, di, n: e.n, anzeige: e.anzeige };
    }
    return beste ? beste.anzeige : null;
  }
  /** Eingabe mit korrigierten Woertern ({text, geaendert}) oder null, wenn nichts zu verbessern ist. */
  function korrektur(text) {
    let geaendert = false;
    const teile = String(text).trim().split(/\s+/).map((t) => {
      const w = norm(t).replace(/[^a-z]/g, "");
      const k = w ? wortKorrektur(w) : null;
      if (!k) return t;
      geaendert = true;
      return /^[A-ZÄÖÜ]/.test(t) ? k.charAt(0).toUpperCase() + k.slice(1) : k.charAt(0).toLowerCase() + k.slice(1);
    });
    return geaendert ? { text: teile.join(" ") } : null;
  }
  /** Gibt es mindestens eine Seite (alle Suchwoerter treffen) oder einen Glossarbegriff zur Anfrage? Vorabpruefung fuer "Meinten Sie". */
  function exakteTreffer(q) {
    for (const [id, ix] of Object.entries(suchIndex.seiten)) {
      const r = suchPunkte(q, id === "start" ? [[ix.titel, 8]] : [[ix.titel, 10], [ix.kopf, 4], [ix.kurz, 3], [ix.text, 1]], id, true);
      if (r.n === q.length && r.summe > 0) return true;
    }
    return suchIndex.begriffe.some((b) => suchPunkte(q, [[b.t, 6], [b.erkl, 1]]) >= 3);
  }
  /** "Meintest du ...": aehnlich geschriebene Seiten- und Begriffsnamen. */
  function aehnliche(text) {
    const kand = new Map();
    for (const sd of Object.values(INHALT.seiten)) if (!sd.versteckt) kand.set(norm(sd.nav || sd.titel), sd.nav || sd.titel);
    for (const g of Object.values(INHALT.glossar)) kand.set(norm(g[0]), g[0]);
    const gefunden = [];
    for (const w of norm(text).trim().split(/\s+/).filter((x) => x.length >= 4)) {
      for (const [k, anzeige] of kand) {
        for (const teil of k.split(/[\s\-/()]+/)) {
          if (teil.length >= 4 && distanz(w, teil) <= Math.max(1, Math.floor(w.length / 4)) && !gefunden.includes(anzeige)) gefunden.push(anzeige);
        }
      }
    }
    const k = korrektur(text);
    if (k && !gefunden.includes(k.text)) gefunden.unshift(k.text);
    return gefunden.slice(0, 3);
  }
  function suchErgebnisBlock(text, begriffe, treffer, pfade, korr) {
    const box = $("#such-ergebnis");
    if (!box) return;
    box.replaceChildren();
    box.hidden = true;                                   // ein leerer Kasten zeigt sich nie (sonst steht ein grauer Balken ueber den Treffern)
    if (!text.trim()) return;
    const eingeben = (t) => { const i = $("#nav-suche"); if (i) { i.value = t; navSuche(t); i.focus(); } };
    if (korr) {
      box.append(h("div", { class: "such-meinten", dataset: { testid: "such-meinten" } },
        h("p", null, h("b", null, an("Meintest du", "Meinten Sie") + " „" + text + "“?")),
        h("div", { class: "such-chips" }, h("button", { type: "button", class: "chip", onclick: () => eingeben(text) }, text))));
    }
    if (pfade && pfade.length) {
      box.append(h("h3", { class: "such-kopf" }, pfade.length > 1 ? "Lernpfade" : "Lernpfad"));
      for (const p of pfade) {
        const start = pfadNaechste(p) || p.ids[0];
        box.append(h("div", { class: "such-begriff such-pfad" }, h("b", null, p.name), p.kurz ? h("p", null, p.kurz) : null,
          h("a", { class: "such-pfad-link", id: "such-pfad-" + p.id, href: adresse(start, pfadQuery(p.id)), dataset: { pfad: p.id } }, "Pfad starten (" + p.ids.length + " Seiten)")));
      }
    }
    if (begriffe.length) {
      box.append(h("h3", { class: "such-kopf" }, "Begriff erklärt"));
      for (const b of begriffe.slice(0, 3)) {
        const seiten = Object.entries(suchIndex.seiten).filter(([, v]) => v.roh.includes("[[" + b.k + "]]") || v.roh.includes("[[" + b.k + "|")).slice(0, 3);
        box.append(h("div", { class: "such-begriff" }, h("b", null, b.titel), h("p", null, INHALT.glossar[b.k][1]),
          seiten.length ? h("p", { class: "such-wo" }, "Mehr dazu: ", seiten.map(([id], i) => [i ? ", " : "", h("a", { href: adresse(id) }, INHALT.seiten[id].nav || INHALT.seiten[id].titel)])) : null));
      }
    }
    if (!treffer && !begriffe.length && !(pfade && pfade.length)) {
      const nah = aehnliche(text);
      box.append(h("div", { class: "such-leer" }, h("p", null, h("b", null, "Dazu habe ich nichts gefunden.")),
        nah.length ? h("p", null, an("Meintest du:", "Meinten Sie:")) : null,
        nah.length ? h("div", { class: "such-chips" }, nah.map((n) => h("button", { type: "button", class: "chip", onclick: () => eingeben(n) }, n))) : null,
        h("p", null, an("Probiere zum Beispiel:", "Probieren Sie zum Beispiel:")),
        h("div", { class: "such-chips" }, (INHALT.sucheVorschlaege || ["Chat", "Datenschutz", "Bilder"]).map((n) => h("button", { type: "button", class: "chip", onclick: () => eingeben(n) }, n)))));
    }
    box.hidden = !box.childNodes.length;
  }
  /** Textauszug unter dem Menuetitel eines Treffers (nur waehrend der Suche); ohne Suche oder ohne Treffer verschwindet er. */
  function auszugSetzen(eintrag, q, ok, bereich) {
    let au = $(".such-auszug", eintrag.el), be = $(".such-bereich", eintrag.el);
    const t = ok && q.length && eintrag.id !== "start" ? suchAuszug(eintrag.id, q) : "";
    if (!t) { if (au) au.remove(); if (be) be.remove(); return; }
    if (!au) { au = h("small", { class: "such-auszug" }); const ziel = $(".nav-text", eintrag.el); if (ziel) ziel.append(au); }
    au.textContent = t;
    if (bereich) {         // Bereich (Gruppe im Menue) rechts neben dem Titel, nur in der Treffer-Ueberlagerung sichtbar
      if (!be) { be = h("span", { class: "such-bereich" }); eintrag.el.append(be); }
      be.textContent = bereich;
    } else if (be) be.remove();
  }
  /** Titeltreffer zaehlen stark: der Seitenname ist genau die Eingabe ("Was ist KI?") oder enthaelt sie als Wortgruppe ("Datenschutz im Alltag"). */
  function titelBonus(ix, phrase) {
    if (phrase.trim().length < 3) return 0;
    if (ix.navTitel === phrase) return 40;
    return ix.navTitel.includes(phrase) ? 20 : 0;
  }
  /** Trefferzahl fuer Screenreader: eine eigene Statusregion (aria-live polite, ausserhalb der Trefferkarten), kurz verzoegert, damit nicht jeder Tastendruck angesagt wird. */
  let suchStatusZeit = 0;
  function suchStatusSagen(sucht, n) {
    const el = $("#such-status"); if (!el) return;
    clearTimeout(suchStatusZeit);
    if (!sucht) { el.textContent = ""; return; }
    suchStatusZeit = setTimeout(() => { el.textContent = n === 0 ? "Keine Treffer" : n === 1 ? "1 Treffer" : n + " Treffer"; }, 400);
  }
  function navSuche(text, korr) {
    if (!suchIndex && text.trim()) suchIndex = suchIndexBauen();
    const q = suchWoerter(text);
    // Tippfehler: ohne exakten Treffer mit dem naechstliegenden bekannten Wort suchen und es als "Meinten Sie ..." ausweisen
    if (!korr && q.length && !exakteTreffer(q)) {
      const k = korrektur(text);
      if (k && exakteTreffer(suchWoerter(k.text))) return navSuche(k.text, { original: text.trim() });
    }
    const gespeichert = navOffenLesen();
    // Punkte je Seite; nur deutliche Treffer bleiben (ein Titel- oder Zieltreffer verdraengt Zufallsfunde im Fliesstext)
    // Mehrwort-Anfragen: Seiten mit ALLEN Woertern stehen vor Seiten mit einzelnen Woertern (die nur bei deutlichem Treffer in Titel, Ueberschrift oder Kurztext mitkommen)
    const punkte = new Map(), teilTreffer = new Set();
    let beste = 0, besteTeil = 0, titelTreffer = false;
    const phrase = suchText(text);
    if (q.length) {
      for (const gr of navGruppen) for (const a of gr.eintraege) {
        const ix = suchIndex.seiten[a.id];
        const r = ix ? suchPunkte(q, a.id === "start" ? [[ix.titel, 8]] : [[ix.titel, 10], [ix.kopf, 4], [ix.kurz, 3], [ix.text, 1]], a.id, true) : { summe: 0, n: 0 };
        if (ix && a.id !== "start" && r.n === q.length) { const b = titelBonus(ix, phrase); if (b) { r.summe += b; titelTreffer = true; } }
        if (r.n === q.length) { punkte.set(a, r.summe); beste = Math.max(beste, r.summe); }
        else if (q.length > 1 && r.n > 0) { punkte.set(a, r.summe); teilTreffer.add(a); besteTeil = Math.max(besteTeil, r.summe); }
        else punkte.set(a, 0);
      }
    }
    const grenze = Math.max(1, beste * 0.12);
    const grenzeTeil = Math.max(3, besteTeil * 0.35);
    // aus den Teiltreffern nur die besten behalten (mit vollen Treffern wenige, sonst etwas mehr)
    const teilErlaubt = new Set([...teilTreffer].filter((a) => punkte.get(a) >= grenzeTeil).sort((x, y) => punkte.get(y) - punkte.get(x)).slice(0, beste ? 6 : 12));
    let treffer = 0, teilAnzahl = 0;
    for (const gr of navGruppen) {
      let inGruppe = 0;
      gr.beste = 0;
      for (const a of gr.eintraege) {
        const roh = q.length ? punkte.get(a) || 0 : 1;
        const teil = teilTreffer.has(a);
        const ok = (teil ? teilErlaubt.has(a) : roh >= grenze) && !(ohneKamera && kameraSeiten().has(a.id) && a.id !== aktuelleId);
        const p = teil ? roh * rollenGewicht(a.id) : roh * rollenGewicht(a.id) + (q.length ? 1000 : 0);     // volle Treffer immer vor Teiltreffern, darin zaehlt die Rolle
        a.p = q.length ? p : 0;
        a.el.dataset.treffer = q.length && ok ? (teil ? "teil" : "voll") : "";
        a.el.hidden = !ok;
        auszugSetzen(a, q, ok, gr.name === "Start" ? "" : gr.name);
        if (ok && !teil) { inGruppe++; gr.beste = Math.max(gr.beste, p); }
        else if (ok) teilAnzahl++;
      }
      treffer += inGruppe;
      const nSichtbar = gr.eintraege.filter((x) => !(ohneKamera && kameraSeiten().has(x.id) && x.id !== aktuelleId)).length;
      gr.nEl.textContent = String(nSichtbar); gr.nEl.setAttribute("aria-label", nSichtbar + " Seiten");
      if (q.length) {
        gr.sec.hidden = inGruppe === 0;
        gr.liste.hidden = inGruppe === 0;
        gr.kopf.setAttribute("aria-expanded", inGruppe ? "true" : "false");
      } else {
        gr.sec.hidden = !!gr.verborgen || !gr.eintraege.some((x) => !x.el.hidden);
        const aktiv = gr.eintraege.some((x) => x.el.getAttribute("aria-current") === "page");
        const offen = gespeichert.has(gr.name) || aktiv;
        gr.liste.hidden = !offen;
        gr.kopf.setAttribute("aria-expanded", offen ? "true" : "false");
      }
    }
    // Reihenfolge: bester Treffer zuerst (Gruppen und Seiten darin); ohne Suche wieder wie im Menue
    const nav = $("#nav-liste"), leerEl = $("#nav-leer");
    treffer += teilAnzahl;
    const sortiert = q.length && treffer;
    const gruppen = sortiert ? navGruppen.map((g, i) => [g, i]).sort((x, y) => y[0].beste - x[0].beste || x[1] - y[1]).map(([g]) => g) : navGruppen;
    for (const gr of navGruppen) {
      const eintraege = sortiert ? gr.eintraege.map((e, i) => [e, i]).sort((x, y) => y[0].p - x[0].p || x[1] - y[1]).map(([e]) => e) : gr.eintraege;
      gr.fuellen(eintraege, !sortiert);
    }
    if (alle) {
      // Suche: "Fuer dich" weg, "Alle Bereiche" offen; ohne Suche wieder wie zuvor
      fuerDich.sec.hidden = !!q.length;
      alle.kopf.hidden = !!q.length;
      alleOeffnen(q.length ? true : alle.offen, false);
      navEinhaengen(sortiert ? gruppen : null);
      // Teiltreffer (nur einzelne Woerter der Anfrage) stehen in einem eigenen Block NACH allen vollen Treffern, damit "alle Woerter" immer zuerst kommt
      const teilListe = [];
      for (const gr of navGruppen) for (const a of gr.eintraege) if (a.el.dataset.treffer === "teil") teilListe.push(a);
      teilListe.sort((x, y) => y.p - x.p);
      if (!teilBlock) { teilBlock = { liste: h("div", { class: "navliste" }) }; teilBlock.sec = h("div", { class: "navgruppe nav-teil", hidden: true }, h("h2", { class: "nav-titel" }, "Nur einzelne Wörter gefunden"), teilBlock.liste); }
      teilBlock.liste.replaceChildren(...teilListe.map((a) => a.el));
      teilBlock.sec.hidden = !teilListe.length;
      alle.inhalt.append(teilBlock.sec);
    }
    if (nav) {
      if (leerEl) nav.append(leerEl);
      if (q.length) nav.scrollTop = 0;
      nav.classList.toggle("sucht", q.length > 0);        // waehrend der Suche stehen Fortschritts-Chip und Legende nicht vor den Treffern (CSS .navscroll.sucht)
    }
    // Begriffskarten: nur wenn der Begriff selbst gemeint ist (Treffer im Namen); der Erklaertext allein zaehlt nur, wenn keine Seite passt
    const begriffe = q.length
      ? suchIndex.begriffe.map((b) => [b, suchPunkte(q, [[b.t, 6], [b.erkl, 1]])]).filter(([, p]) => p >= 3 || (!treffer && p > 0)).sort((a, b) => b[1] - a[1]).map(([b]) => b)
      : [];
    const pfade = q.length
      ? pfadeListe().map((p) => [p, suchPunkte(q, [[suchText(klar(p.name)), 10], [suchText(p.id.replace(/-/g, " ")), 10], [suchText(klar(p.kurz || "")), 3]])]).filter(([, pt]) => pt >= 10).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([p]) => p)
      : [];
    suchErgebnisBlock(text, begriffe, treffer, pfade, korr);
    suchStatusSagen(q.length > 0, treffer + pfade.length + (treffer ? 0 : begriffe.length));
    // Gibt es Seiten, deren Name zur Eingabe passt, stehen sie vor Lernpfaden und Glossar (die Karten rutschen unter die Seitenliste)
    const kasten = $("#such-ergebnis");
    if (kasten && nav && fuerDich && alle) { if (titelTreffer && q.length && !korr) alle.sec.after(kasten); else nav.insertBefore(kasten, fuerDich.sec); }
    suchUeberlagerung(q.length > 0 && !schmal.matches);
    const sucheEl = $("#nav-suche"); if (sucheEl) sucheEl.setAttribute("aria-expanded", q.length && (treffer || pfade.length) ? "true" : "false");
    if (leerEl) leerEl.hidden = true;
  }
  /* Pfeiltasten im Menue: hoch und runter springen durch Gruppen und Seiten, rechts oeffnet eine Gruppe, links schliesst sie bzw. springt zur Gruppe */
  function navTasten(e) {
    const k = e.key;
    if (!["ArrowDown", "ArrowUp", "Home", "End", "ArrowRight", "ArrowLeft"].includes(k)) return;
    const el = e.target.closest && e.target.closest(".navkopf, a.nav");
    if (!el) return;
    const sichtbar = $$(".navkopf, a.nav", $("#nav-liste")).filter((x) => !x.closest("[hidden]") && !x.hidden && x.getClientRects().length);
    const i = sichtbar.indexOf(el);
    const gr = navGruppen.find((g) => g.kopf === el), ob = navOber.find((o) => o.kopf === el);
    let ziel = null;
    if (alle && el === alle.kopf && (k === "ArrowRight" || k === "ArrowLeft")) {
      const auf = k === "ArrowRight";
      if ((alle.kopf.getAttribute("aria-expanded") === "true") !== auf) { alleOeffnen(auf); e.preventDefault(); return; }
      if (auf) ziel = sichtbar[i + 1];
    }
    if (k === "ArrowDown") ziel = sichtbar[Math.min(sichtbar.length - 1, i + 1)];
    else if (k === "ArrowUp") ziel = sichtbar[Math.max(0, i - 1)];
    else if (k === "Home") ziel = sichtbar[0];
    else if (k === "End") ziel = sichtbar[sichtbar.length - 1];
    else if (ob && k === "ArrowRight") {
      if (!ob.offen) { oberOeffnen(ob, true, true, true); ziel = el; }
      else ziel = sichtbar[i + 1];
    } else if (ob && k === "ArrowLeft") {
      if (ob.offen) { oberOeffnen(ob, false, true); ziel = el; }
      else if (alle) ziel = alle.kopf;
    } else if (k === "ArrowRight" && !ziel && gr) {
      if (gr.kopf.getAttribute("aria-expanded") !== "true") { gruppeOeffnen(gr, true, true); ziel = el; }
      else ziel = sichtbar[i + 1];
    } else if (k === "ArrowLeft" && !(alle && el === alle.kopf)) {
      if (gr) { if (gr.kopf.getAttribute("aria-expanded") === "true") { gruppeOeffnen(gr, false, true); ziel = el; } else if (gr.ober) ziel = gr.ober.kopf; }
      else { const g2 = navGruppen.find((g) => g.eintraege.some((x) => x.el === el)); if (g2) ziel = g2.kopf; }
    }
    if (ziel) { e.preventDefault(); ziel.focus(); }
  }
  // Handy und schmale Fenster: Die Navigation klappt als Menue unter der Kopfleiste auf (CSS ab 960 px).
  function menueSchalten(auf, fokusZurueck) {
    const offen = typeof auf === "boolean" ? auf : !document.body.classList.contains("menue-offen");
    document.body.classList.toggle("menue-offen", offen);
    const haupt = $(".haupt");       // offenes Menü: der Inhalt dahinter ist abgedunkelt (CSS) und nicht bedienbar (inert), auch nicht per Tab
    if (haupt) { if (offen && matchMedia("(max-width:960px)").matches) haupt.setAttribute("inert", ""); else haupt.removeAttribute("inert"); }
    const k = $(".menueknopf");
    if (k) { k.setAttribute("aria-expanded", String(offen)); k.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen"); k.replaceChildren(icon(offen ? "x" : "menu")); }
    if (!offen && fokusZurueck && k) k.focus();       // Escape: der Fokus kehrt zum Menüknopf zurück, statt auf dem Dokument zu landen (das Menü samt Fokus ist weg)
  }
  try { matchMedia("(max-width:960px)").addEventListener("change", (e) => { if (!e.matches && document.body.classList.contains("menue-offen")) menueSchalten(false); }); } catch (e) { /* ohne Medienabfrage-Ereignis */ }       // Fenster wird breit: das Menü ist dann die feste Seitenleiste
  function menueKnopf() {
    return h("button", { type: "button", class: "menueknopf", "aria-expanded": "false", "aria-controls": "nav-liste", "aria-label": "Menü öffnen", onclick: () => menueSchalten() }, icon("menu"));
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest) return;
    if (e.target.closest("a.nav")) menueSchalten(false);
    // Tablet: das Menü ist ein schmales Panel, ein Klick daneben schließt es (am Handy deckt es den Inhalt ganz ab)
    else if (document.body.classList.contains("menue-offen") && !e.composedPath().some((n) => n.id === "seite")) menueSchalten(false);        // Pfad statt closest: der Knopf tauscht beim Schalten sein Symbol, e.target hängt dann nicht mehr im Dokument
  });
  // "Zum Inhalt springen": Fokus in den Hauptbereich (vor dem Start heisst er "vorab", danach "inhalt")
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a.skip");
    if (!a) return;
    e.preventDefault();
    const m = $("#inhalt") || $("#vorab");
    if (m) { m.focus(); m.scrollIntoView({ block: "start" }); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menue-offen")) menueSchalten(false, true); });
  /* Suche per Tastatur: "/" oder Strg/Cmd+K fokussiert das Suchfeld (am Handy klappt dazu das Menue auf). Nicht in Eingabefeldern, nicht bei offenem Dialog. */
  document.addEventListener("keydown", (e) => {
    const k = (e.key || "").toLowerCase();
    const strgK = k === "k" && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
    const schraeg = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!strgK && !schraeg) return;
    const t = e.target;
    if (t && t.closest && (t.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']") || t.isContentEditable)) return;
    if (document.querySelector("dialog[open], [aria-modal='true']:not([hidden])")) return;
    const feld = $("#nav-suche"); if (!feld) return;
    e.preventDefault();
    if (matchMedia("(max-width:960px)").matches && !document.body.classList.contains("menue-offen")) menueSchalten(true);
    feld.focus(); feld.select();
  });

  /* Menue: Suche, "Fuer dich" (je Rolle hoechstens sechs Seiten, offen) und der zugeklappte Block "Alle Bereiche" (Akkordeon der Gruppen).
     Ohne Rolle steht statt "Fuer dich" der "Einstieg": Start, Neu hier, Für den Betrieb. */
  let fuerDich = null, alle = null;
  /** Ein Menueeintrag (Link) fuer eine Seite. */
  function navEintrag(id, text) {
    const s = INHALT.seiten[id];
    // Leerzeichen vor dem Zusatz, damit auch der reine Text "Bilder erzeugen in Arbeit" lautet (nicht "Bilder erzeugenbald")
    const el = h("a", { class: "nav", href: adresse(id), dataset: { id, b: bereichVon(id) } }, icon(s.symbol), h("span", { class: "nav-text" }, text || s.nav || s.titel),
      kameraSeiten().has(id) ? h("span", { class: "kam", role: "img", title: kameraTitel(), "aria-label": kameraTitel() }, icon("camera")) : null,
      s.demo && s.typ !== "lektion" ? h("span", { class: "nav-labor", title: "Zum Ausprobieren", "aria-label": "Zum Ausprobieren" }, icon("flask-conical")) : null,
      s.anfaenger ? h("span", { class: "einst", role: "img", title: "Für Einsteiger", "aria-label": "Für Einsteiger" }, icon("smile")) : null,
      s.status === "bald" ? [" ", h("span", { class: "bald" }, "in Arbeit")] : h("span", { class: "ok", hidden: true }, icon("check")));
    return { el, id, haystack: ((s.nav || "") + " " + s.titel + " " + (s.kurz || "")).toLowerCase() };
  }
  /** "Mein Pfad (n von m)": springt zum naechsten offenen Schritt des Rollenpfades; Zaehler und Ziel folgen dem Fortschritt (navPfadAktualisieren). */
  function navPfadEintrag(rp) {
    const el = h("a", { class: "nav nav-pfad", href: "/", dataset: { rolle: rp.rolle, pfad: rp.id } }, icon("route"),
      h("span", { class: "nav-text" }, "Mein Pfad ", h("small", { class: "nav-pfad-zahl" })));
    navPfadSetzen(el, rp);
    return el;
  }
  function navPfadSetzen(el, rp) {
    const next = pfadNaechste(rp) || rp.ids[0];
    el.setAttribute("href", adresse(next, pfadQuery(rp.id)));
    $(".nav-pfad-zahl", el).textContent = rp.ids.filter((id) => gelesen.has(id)).length + " von " + rp.ids.length;
  }
  function navPfadAktualisieren() {
    for (const el of $$("a.nav-pfad")) { const rp = rollenPfad(el.dataset.rolle); if (rp) navPfadSetzen(el, rp); }
  }
  /** Eintrag, der zu einem Abschnitt der Startseite fuehrt (Neu hier, Für den Betrieb). */
  function navAnker(symbol, text, anker) {
    return h("a", { class: "nav", href: "/#" + anker, onclick: (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (aktuelleId !== "start") navigiere({ id: "start", query: "" });
      setTimeout(() => zuAbschnitt(anker), 60);
    } }, icon(symbol), h("span", { class: "nav-text" }, text));
  }
  function alleOeffnen(auf, merken) {
    if (!alle) return;
    alle.kopf.setAttribute("aria-expanded", auf ? "true" : "false");
    alle.inhalt.hidden = !auf;
    if (merken !== false) alle.offen = auf;
  }
  /** "Fuer dich" bzw. "Einstieg" je nach Weg neu aufbauen und die Gruppen in der Reihenfolge der Rolle ordnen. */
  function navAnordnen() {
    if (!fuerDich || !alle) return;
    const w = aktiverWeg();
    fuerDich.titel.textContent = "Für dich";               // gleiche Ueberschrift mit und ohne Rolle: der Block wechselt nur seine Eintraege, nicht sein Aussehen
    const eintraege = [navEintrag("start").el];
    if (w) {
      // Mit Rolle hoechstens 8 Eintraege (Entscheidung 03.12.2026): Start, Mein Pfad, drei Einstiege; danach "Alle Bereiche" (zugeklappt); die Rolle aendert man EINMAL ueber das Rollenschild in der Kopfzeile (chipZeigen), nicht zusaetzlich im Menue oder auf der Startseite
      const rp = rollenPfad(w);
      if (rp) eintraege.push(navPfadEintrag(rp));
      for (const e of einstiegeFuer(w).slice(0, 3)) eintraege.push(navEintrag(e.id, e.titel).el);
    } else {
      eintraege.push(navAnker("smile", "Neu hier", "anfangen"), navAnker("briefcase", [rechenFeld(() => { const b = pfadAnsicht("beruf"); return b ? b.name + " · " + pfadMinuten(b.ids) : "Für den Betrieb"; }, "nav-lang"),
        // sichtbar kurz: Name links, Minuten rechts in der Zahlenspalte; der volle Satz bleibt fuer Screenreader (nav-lang)
        h("span", { class: "nav-kurz", "aria-hidden": "true" }, "Für den Betrieb", rechenFeld(() => { const b = pfadAnsicht("beruf"), m = b && /\d+/.exec(pfadMinuten(b.ids)); return m ? m[0] + " Min" : ""; }, "nav-pfad-zahl"))], "entscheider"),
        navAnker("route", "Lernpfade", "lernpfade"), navAnker("user-round", "Rolle wählen", "rollen-zeile"));
    }
    fuerDich.liste.replaceChildren(...eintraege);
    // "Alle Bereiche": fuenf Oberbereiche in fester Reihenfolge, unabhaengig von der Rolle (sie ordnet nur "Fuer dich")
    for (const gr of navGruppen) gr.verborgen = gr.name === "Start";
    for (const gr of navGruppen) gr.sec.hidden = !!gr.verborgen;
    navEinhaengen(null);
    navKennzeichnen();
    fortschrittZeigen();
    if (aktuelleId) navMarkieren(aktuelleId);
  }
  /* Treffer-Ueberlagerung (Desktop): Waehrend gesucht wird, zieht die Trefferliste (#nav-liste, samt Karten fuer Lernpfade, Begriffe und "Meinten Sie") in eine breite
     Flaeche ueber dem Inhalt (body > #such-panel), weil die Seitenleiste schmal ist und Glas-Filter und overflow:hidden sie begrenzen. Die Liste bleibt dasselbe Element
     (Combobox aria-controls, Pfeiltasten, Enter, Escape wirken unveraendert); ohne Suche oder am Handy sitzt sie wieder in der Seitenleiste bzw. im aufgeklappten Menue. */
  let suchPanel = null;
  function suchPanelPlatz() {
    const f = $("#nav-suche"), sl = $("#seite");
    if (!suchPanel || !f || !sl) return;
    const fr = f.getBoundingClientRect(), sr = sl.getBoundingClientRect();
    const links = Math.round(sr.right + 8), oben = Math.max(8, Math.round(fr.top - 6));
    suchPanel.style.left = links + "px"; suchPanel.style.top = oben + "px";
    suchPanel.style.width = Math.max(320, Math.min(680, window.innerWidth - links - 16)) + "px";
    suchPanel.style.maxHeight = Math.max(240, window.innerHeight - oben - 16) + "px";
  }
  function suchUeberlagerung(an) {
    const nav = $("#nav-liste");
    if (!nav) return;
    if (an) {
      if (!suchPanel) { suchPanel = h("div", { id: "such-panel", class: "such-panel", hidden: true }); document.body.append(suchPanel); }
      if (nav.parentNode !== suchPanel) suchPanel.append(nav);
      suchPanelPlatz();
      suchPanel.hidden = false;
      document.body.classList.add("such-ueber");
    } else {
      if (suchPanel && nav.parentNode === suchPanel) { const sf = $(".navsuche"); if (sf) sf.after(nav); }
      if (suchPanel) suchPanel.hidden = true;
      document.body.classList.remove("such-ueber");
    }
  }
  window.addEventListener("resize", () => { if (suchPanel && !suchPanel.hidden) suchPanelPlatz(); });
  // Klick neben die Treffer blendet sie aus (die Eingabe bleibt stehen; Tippen oder Klick ins Feld zeigt sie wieder)
  document.addEventListener("pointerdown", (e) => {
    if (!suchPanel || suchPanel.hidden || !e.target.closest) return;
    if (e.target.closest("#such-panel, .navsuche")) return;
    suchPanel.hidden = true;
    const f = $("#nav-suche"); if (f) f.setAttribute("aria-expanded", "false");
  });
  /* Tastatur in der Suche: Pfeil runter und hoch waehlen einen Treffer (aria-activedescendant), Enter oeffnet ihn (ohne Auswahl den ersten), Escape leert und schliesst. */
  let suchAktiv = -1, suchZaehler = 0;
  const suchKandidaten = () => $$("#such-ergebnis a.such-pfad-link, #nav-liste a.nav").filter((a) => !a.closest("[hidden]") && !a.hidden);
  function suchMarkieren(el) {
    const eingabe = $("#nav-suche");
    for (const a of $$(".nav-aktiv")) a.classList.remove("nav-aktiv");
    if (!eingabe) return;
    if (!el) { eingabe.removeAttribute("aria-activedescendant"); return; }
    el.classList.add("nav-aktiv");
    if (!el.id) el.id = "such-treffer-" + (++suchZaehler);            // Menueeintraege haben keine feste id, aria-activedescendant braucht eine
    eingabe.setAttribute("aria-activedescendant", el.id);
    if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }
  function suchTasten(e) {
    const eingabe = e.target;
    if (e.key === "Escape") {
      eingabe.value = ""; suchAktiv = -1; suchMarkieren(null); navSuche("");
      eingabe.setAttribute("aria-expanded", "false");
      menueSchalten(false, document.body.classList.contains("menue-offen"));
      return;
    }
    if (!eingabe.value.trim()) {
      // Leeres Feld: Pfeil runter springt in die Menueliste (erster sichtbarer Eintrag), nicht ins Leere
      if (e.key === "ArrowDown") { const erster = $$("#nav-liste a.nav").find((a) => !a.closest("[hidden]") && !a.hidden); if (erster) { e.preventDefault(); erster.focus(); } }
      return;
    }
    const liste = suchKandidaten();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!liste.length) return;
      e.preventDefault();
      suchAktiv = e.key === "ArrowDown" ? Math.min(liste.length - 1, suchAktiv + 1) : Math.max(0, suchAktiv - 1);
      suchMarkieren(liste[suchAktiv]);
    } else if (e.key === "Enter") {
      const ziel = liste[suchAktiv >= 0 ? suchAktiv : 0];
      if (!ziel) return;
      e.preventDefault();
      ziel.click();                       // geht durch den Router wie ein Mausklick
      suchAktiv = -1; suchMarkieren(null); menueSchalten(false);
    }
  }
  function navBauen() {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
    const suche = h("div", { class: "navsuche" }, icon("search"),
      h("input", { type: "search", id: "nav-suche", placeholder: "Seiten suchen", "aria-label": "Seiten suchen", autocomplete: "off", "aria-keyshortcuts": "/ Control+K Meta+K",
        role: "combobox", "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": "nav-liste",
        oninput: (e) => { suchAktiv = -1; suchMarkieren(null); navSuche(e.target.value); if (e.target.value) menueSchalten(true); },
        onfocus: (e) => { if (suchPanel && suchPanel.hidden && e.target.value.trim() && !schmal.matches) { suchPanelPlatz(); suchPanel.hidden = false; e.target.setAttribute("aria-expanded", "true"); } },
        onkeydown: suchTasten }),
      h("kbd", { class: "such-kuerzel", "aria-hidden": "true", title: "Suche mit der Taste " + (mac ? "/ oder Befehl+K" : "/ oder Strg+K") + " öffnen" }, mac ? "⌘K" : "/"));
    const nav = h("nav", { class: "navscroll", id: "nav-liste", "aria-label": "Lernpfad" });
    nav.addEventListener("keydown", navTasten);
    // Nach der Auswahl eines Treffers wird das Suchfeld geleert; der Bereich der Seite klappt wieder wie ohne Suche auf
    nav.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a");
      const feld = $("#nav-suche");
      if (!a || !feld || !feld.value || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      setTimeout(() => { feld.value = ""; suchAktiv = -1; suchMarkieren(null); navSuche(""); if (aktuelleId) navMarkieren(aktuelleId); }, 0);
    });
    if (schmal.addEventListener) schmal.addEventListener("change", () => { const f = $("#nav-suche"); if (f && f.value.trim()) navSuche(f.value); });
    document.addEventListener("kl-ohne-kamera", () => {
      const f = $("#nav-suche"), offen = !!(alle && alle.offen), fokus = document.activeElement;
      navSuche(f ? f.value : ""); if (aktuelleId) navMarkieren(aktuelleId);
      if (offen) alleOeffnen(true);                                  // auf der Startseite klappt navMarkieren "Alle Bereiche" zu: der Schalter darf das Panel nicht schliessen
      if (fokus && fokus.isConnected && fokus !== document.activeElement && fokus.closest("#seite")) fokus.focus();       // Fokus bleibt auf dem Schalter
    });
    nav.append(fortschrittLeiste("nav-fortschritt"), h("p", { id: "such-status", class: "sr-nur", role: "status", "aria-live": "polite" }), h("div", { id: "such-ergebnis", class: "such-ergebnis", "aria-live": "polite", hidden: true }));
    navGruppen = []; navOber = [];
    const gespeichert = navOffenLesen();
    const M = INHALT.menue || {};
    // Hauptort: Seiten einer Menue-Zusatzgruppe ("Sicherheit") stehen nur dort, in ihrer Gruppe aus INHALT.gruppen nicht noch einmal
    const hauptort = new Map();
    for (const [gname, ids] of Object.entries(M.zusatz || {})) for (const id of ids) if (gibt(id)) hauptort.set(id, gname);
    /** Gekennzeichneter Querverweis ("auch in ..."): Link ohne data-id, zaehlt nicht als zweiter Seitenlink und wird nicht als aktuelle Seite markiert. */
    const querEintrag = (ref) => {
      if (ref.startsWith("pfad:")) {
        const p = pfadeListe().find((x) => x.id === ref.slice(5));
        if (!p) return null;
        return h("a", { class: "nav nav-quer", href: adresse(p.ids[0], pfadQuery(p.id)), dataset: { quer: ref } }, icon("route"),
          h("span", { class: "nav-text" }, p.name, " ", h("small", { class: "nav-quer-wo" }, "Lernpfad")));
      }
      const sd = INHALT.seiten[ref];
      if (!sd || !zaehlbar(ref)) return null;
      return h("a", { class: "nav nav-quer", href: adresse(ref), dataset: { quer: ref } }, icon("arrow-up-right"),
        h("span", { class: "nav-text" }, sd.nav || sd.titel, " ", h("small", { class: "nav-quer-wo" }, "auch in " + (hauptort.get(ref) || sd.gruppe))));
    };
    const bauen = (name, seiten, nr) => {
      const eigene = seiten.filter((id) => !hauptort.has(id) || hauptort.get(id) === name);
      if (!eigene.length) return;
      const liste = h("div", { class: "navliste" });
      const zahl = h("span", { class: "gr-zahl", hidden: true });
      const nEl = h("span", { class: "nav-n", "aria-label": eigene.length + " Seiten" }, String(eigene.length));
      const kopf = h("button", { type: "button", class: "navkopf", "aria-expanded": "true" }, h("span", null, name, zahl), nEl, icon("chevron"));
      const sec = h("div", { class: "navgruppe" }, h("h4", null, kopf), liste);
      const gr = { name, sec, kopf, liste, eintraege: [], zahl, nEl, ids: eigene.filter(zaehlbar), nr, quer: ((M.auchIn || {})[name] || []).map(querEintrag).filter(Boolean), ober: null };
      for (const id of eigene) { const e = navEintrag(id); gr.eintraege.push(e); }
      /* Untergruppen (INHALT.menue.untergruppen, z. B. "Für die Schule"): kleine Zwischenüberschriften in der Liste. Nur ohne Suche; die Suche sortiert nach Treffer. */
      const unter = ((M.untergruppen) || {})[name];
      const koepfe = unter ? unter.map((u) => ({ el: h("h5", { class: "nav-unter" }, u.name), ids: new Set(u.seiten) })) : [];
      gr.fuellen = (reihe, mitKoepfe) => {
        const nach = mitKoepfe ? gr.quer : [];                       // Querverweise nur ohne Suche
        if (!mitKoepfe || !koepfe.length) { liste.replaceChildren(...reihe.map((e) => e.el), ...nach); return; }
        const kids = reihe.filter((e) => !koepfe.some((k) => k.ids.has(e.id))).map((e) => e.el);
        for (const k of koepfe) {
          const mit = reihe.filter((e) => k.ids.has(e.id));
          k.el.hidden = !mit.some((e) => !e.el.hidden);
          kids.push(k.el, ...mit.map((e) => e.el));
        }
        liste.replaceChildren(...kids, ...nach);
      };
      gr.fuellen(gr.eintraege, true);
      kopf.addEventListener("click", () => gruppeOeffnen(gr, kopf.getAttribute("aria-expanded") !== "true", true, true));
      gruppeOeffnen(gr, gespeichert.has(name) && !navGruppen.some((x) => x.kopf.getAttribute("aria-expanded") === "true"), false);     // Voreinstellung: nur die vom Besucher geoeffneten Gruppen; die der aktuellen Seite folgt in navMarkieren
      navGruppen.push(gr);
    };
    let nr = 0;
    const alleGruppen = new Map(INHALT.gruppen.filter((g) => g.seiten.length).map((g) => [g.name, g.seiten]));
    for (const [name, ids] of Object.entries(M.zusatz || {})) alleGruppen.set(name, ids.filter(gibt));
    const gebaut = new Set();
    // Start gehoert zu keinem Oberbereich (steht nur in "Fuer dich" und in der Suche)
    if (alleGruppen.has("Start")) { bauen("Start", alleGruppen.get("Start"), nr++); gebaut.add("Start"); }
    const oberListe = (M.bereiche || []).map((b) => ({ ...b, gruppen: b.gruppen.slice() }));
    // Gruppen, die in keinem Oberbereich stehen (z. B. spaeter ueber INHALT.registriere ergaenzt), landen im ersten: keine Seite faellt aus dem Menue
    for (const name of alleGruppen.keys()) if (name !== "Start" && oberListe.length && !oberListe.some((b) => b.gruppen.includes(name))) oberListe[0].gruppen.push(name);
    oberListe.forEach((b, i) => {
      const inhalt = h("div", { class: "nav-ober-inhalt", id: "nav-ober-" + i, hidden: true });
      const nEl = h("span", { class: "nav-n" }, "0");
      const kopf = h("button", { type: "button", class: "navkopf nav-ober-kopf", "aria-expanded": "false", "aria-controls": inhalt.id }, h("i", { class: "nav-kachel", "aria-hidden": "true" }, icon(b.symbol)), h("span", null, b.name), nEl, icon("chevron"));
      const ob = { name: b.name, kopf, inhalt, nEl, gruppen: [], offen: false, sec: h("div", { class: "nav-ober", dataset: { b: b.farbe || "" } }, h("h3", null, kopf), inhalt) };
      for (const gname of b.gruppen) {
        if (!alleGruppen.has(gname) || gebaut.has(gname)) continue;
        bauen(gname, alleGruppen.get(gname), nr++); gebaut.add(gname);
        const gr = navGruppen[navGruppen.length - 1];
        if (gr && gr.name === gname) { gr.ober = ob; ob.gruppen.push(gr); }
      }
      kopf.addEventListener("click", () => oberOeffnen(ob, !ob.offen, true, true));
      navOber.push(ob);
    });
    // Anfangszustand: der gemerkte Oberbereich oder der mit der geoeffneten Gruppe
    const gemerkt = navOberLesen();
    let ersterOffen = false;
    for (const ob of navOber) {
      const auf = !ersterOffen && (ob.name === gemerkt || ob.gruppen.some((g) => g.kopf.getAttribute("aria-expanded") === "true"));
      oberOeffnen(ob, auf, false); ersterOffen = ersterOffen || auf;
    }
    fuerDich = { titel: h("h2", { class: "nav-titel" }, "Für dich"), liste: h("div", { class: "navliste" }) };
    fuerDich.sec = h("div", { class: "navgruppe nav-fuerdich" }, fuerDich.titel, fuerDich.liste);
    const kopf = h("button", { type: "button", class: "navkopf nav-alle", "aria-expanded": "false", "aria-controls": "nav-alle-inhalt" }, h("span", null, "Alle Bereiche"), icon("chevron"));
    // Legende der kleinen Merkmal-Symbole hinter den Menuepunkten (sonst nur als Tooltip lesbar)
    const legende = h("p", { class: "nav-legende" },
      h("span", null, icon("camera"), "Kamera nötig"), h("span", null, icon("flask-conical"), "Zum Ausprobieren"), h("span", null, icon("smile"), "Für Einsteiger"));
    const inhalt = h("div", { class: "nav-alle-inhalt", id: "nav-alle-inhalt", hidden: true });
    alle = { kopf, inhalt, offen: false, wahl: null, fuss: h("div", { class: "nav-anzeige" }, ohneKameraSchalter("nav-filter"), legende), sec: h("div", { class: "navgruppe nav-alle-block" }, h("h2", null, kopf), inhalt) };
    kopf.addEventListener("click", () => { alle.wahl = kopf.getAttribute("aria-expanded") !== "true"; alleOeffnen(alle.wahl); });
    navEinhaengen(null);
    nav.append(fuerDich.sec, alle.sec, h("p", { id: "nav-leer", class: "nav-leer", hidden: true }, "Keine Seite gefunden."));
    const f = document.createDocumentFragment();
    f.append(suche, nav);
    return f;
  }
  /** Fortschritt als Text mit Balken (Menue oben und Karte "Weiter" auf der Startseite). */
  function fortschrittLeiste(klasse) {
    const balken = h("div", { class: "fs-balken", role: "progressbar", "aria-label": "Dein Fortschritt", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" }, h("i"));
    return h("section", { class: "fs " + (klasse || ""), "aria-label": "Fortschritt" }, h("span", { class: "fs-text" }), balken);
  }
  /** Fortschritt im gewaehlten Pfad (Karte "Weiter" auf der Startseite): "2 von 3 Schritten angesehen" mit Balken, gleiche Zaehlung wie Abschlusskarte und Abschlussseite (schrittStand). */
  function pfadFortschrittLeiste(pf) {
    const st = schrittStand(pf.ids), n = st.a + st.b, i = h("i");
    i.style.width = Math.round(n / (st.m || 1) * 100) + "%";
    return h("section", { class: "fs pfad-fs", "aria-label": "Fortschritt im Pfad" }, h("span", { class: "fs-pfad-text" }, "Im Pfad „" + pf.name + "“: " + schrittStandText(st)),
      h("div", { class: "pf-balken", role: "progressbar", "aria-label": "Fortschritt im Pfad " + pf.name, "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(n / (st.m || 1) * 100)) }, i));
  }
  /** Feste Oberflaeche (Seitenleiste, Kopfleiste, Fortschritt) in die Anrede der Ansicht bringen; die Seite selbst schreibt seiteBauen, neue Bausteine der Beobachter. */
  function anredeChrome() {
    const ziel = seitenSie ? "sie" : "du";
    if (fuerDich) fuerDich.titel.textContent = an("Für dich", "Für Sie");
    for (const b of $$(".fs-balken")) b.setAttribute("aria-label", an("Dein Fortschritt", "Ihr Fortschritt"));
    if (window.KLAnrede) for (const w of [$("#seite"), $(".leiste"), $(".fuss")]) if (w) window.KLAnrede.domBearbeiten(w, ziel);
  }
  /** Im Weg "Schule": Labore mit Kamera oder Mikrofon im Menue kennzeichnen (sie bleiben erreichbar). */
  function navKennzeichnen() {
    const kam = kameraSeiten();
    for (const a of $$(".nav")) { const k = $(".kam", a); if (k) { const t = kameraTitel(); k.hidden = !kam.has(a.dataset.id); k.title = t; k.setAttribute("aria-label", t); } }
  }
  function navMarkieren(id) {
    $$(".nav").forEach((a) => {
      const ist = a.dataset.id === id;
      if (ist) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      const ok = $(".ok", a);
      if (ok) ok.hidden = !(gelesen.has(a.dataset.id) && a.dataset.id !== "start");
    });
    const suche = $("#nav-suche");
    const sucht = !!(suche && suche.value.trim());
    document.documentElement.dataset.bereich = id ? bereichVon(id) : "";
    // Breite Fenster haben Platz: die fuenf Bereiche stehen dort von Anfang an da (zugeklappt), am Handy bleibt der Block zu. Wer ihn selbst schaltet, behaelt seine Wahl.
    if (id === "start") alleOeffnen(alle && alle.wahl != null ? alle.wahl : !schmal.matches, false);
    else if (id && fuerDich && !fuerDich.liste.querySelector('a.nav[data-id="' + id + '"]') && navGruppen.some((g) => g.eintraege.some((x) => x.id === id)) && !sucht) alleOeffnen(true);
    for (const gr of navGruppen) {
      if (gr.eintraege.some((x) => x.id === id) && !sucht && id !== "start" && alle && !alle.inhalt.hidden) gruppeOeffnen(gr, true, false, true);
    }
    const ak = $('.nav[aria-current="page"]');
    if (ak && ak.scrollIntoView) ak.scrollIntoView({ block: "nearest" });
  }

  /* ------------------------------------------------------------ Schieber: Fuellung der Spur (--p in Prozent) */
  function schieberFuellen(wurzel) {
    const liste = wurzel.matches && wurzel.matches("input[type=range]") ? [wurzel] : $$("input[type=range]", wurzel);
    for (const r of liste) {
      const mi = parseFloat(r.min || "0"), ma = parseFloat(r.max || "100"), v = parseFloat(r.value);
      r.style.setProperty("--p", String(ma > mi ? Math.max(0, Math.min(100, (v - mi) / (ma - mi) * 100)) : 0));
    }
  }
  document.addEventListener("input", (e) => { if (e.target.matches && e.target.matches("input[type=range]")) schieberFuellen(e.target); }, true);
  (function () {   // Wert per Skript gesetzt (Zuruecksetzen, Voreinstellungen): Fuellung folgt
    const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    if (!d || !d.set) return;
    Object.defineProperty(HTMLInputElement.prototype, "value", { configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) { d.set.call(this, v); if (this.type === "range") schieberFuellen(this); } });
  })();

  /* ------------------------------------------------------------ Seiten */
  let montiert = [];
  let aktuelleAbfrage = {};
  function aufraeumen() {
    for (const m of montiert) { try { m && m.destroy && m.destroy(); } catch (e) { console.error(e); } }
    montiert = [];
  }
  function baustein(art, name, seite, titel, symbol, blockId) {
    const reg = (window.KL[art] || {})[name];
    const root = h("div", { class: "flaeche pad" });
    const block = h("section", { class: "block", id: blockId || "ausprobieren" }, h("h2", null, icon(symbol || "play"), titel), root);
    // Bedienung zaehlt als "ausprobiert": Eingabe, Auswahl oder Klick auf ein Bedienelement (nicht auf Links und Aufklapp-Zeilen)
    const bedient = (e) => { const t = e.target; if (e.type === "click" && !(t.closest && t.closest("button,input,select,textarea,canvas,[role=button],[contenteditable]"))) return; ausprobiertMerken(seite.id); };
    for (const art2 of ["input", "change", "click"]) block.addEventListener(art2, bedient, true);
    if (!reg) {
      root.append(h("p", { class: "erklaerung" }, h("span", { class: "chip warn" }, "Baustein folgt"),
        " Der interaktive Teil dieser Seite ist noch in Arbeit. Die Erklärung darunter gilt schon."));
    } else {
      try { montiert.push(reg(root, seite)); } catch (e) { console.error(e); root.append(h("p", { class: "erklaerung" }, "Der Baustein konnte nicht starten: " + e.message)); }
    }
    return block;
  }
  /** Sprunglink ganz oben auf der Seite (Seitenfeld direkt: Knopftext) zum Bereich "ausprobieren"; setzt den Cursor ins Eingabefeld. */
  function sprungDirekt(seite) {
    if (!seite.direkt) return null;
    const sprung = h("a", { class: "textlink sprung-direkt", href: "#ausprobieren", dataset: { testid: "direkt-ausprobieren" }, onclick: (e) => {
      e.preventDefault();
      const z = document.getElementById("ausprobieren");
      if (!z) return;
      z.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      const f = $("textarea", z);
      if (f) setTimeout(() => f.focus({ preventScroll: true }), 450);
    } }, icon("arrow-down"), seite.direkt);
    return sprung;
  }
  /** Codeblock mit Kopier-Knopf (Abschnittsfeld code). Text nur per textContent, nie als HTML. */
  function codeBlock(c) {
    // c.umbruch (Brieftexte, Mustersaetze): normale Schrift, bricht um und bleibt kopierbar; sonst Quelltext in fester Breite mit waagerechtem Scrollen
    const st = c.umbruch ? "margin:0;padding:14px 16px;overflow-x:auto;font:1rem/1.6 var(--sans);background:var(--flaeche2);color:var(--text);border-radius:0 0 10px 10px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%"
      : "margin:0;padding:12px 14px;overflow-x:auto;font:14px/1.5 var(--mono);background:var(--flaeche2);color:var(--text);border-radius:0 0 10px 10px;white-space:pre;tab-size:2";
    const status = h("span", { role: "status", "aria-live": "polite", style: "font-size:.875rem;color:var(--leise)" });
    let zurueck = 0;
    const knopf = h("button", { type: "button", class: "btn klein", style: "min-height:44px;min-width:44px;display:inline-flex;align-items:center;gap:6px", onclick: async () => {
      status.textContent = (await kopieren(c.text)) ? "Kopiert." : "Nicht kopiert. Markiere den Text und kopiere ihn mit Strg+C.";
      clearTimeout(zurueck); zurueck = setTimeout(() => { status.textContent = ""; }, 2500);
    } }, icon("copy"), c.knopf || "Kopieren");
    const kopf = h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;padding:4px 6px 4px 14px;background:var(--flaeche3);border-radius:10px 10px 0 0" },
      h("span", { style: "display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:.9375rem" },
        h("b", null, c.titel || "Befehl"),
        c.sudo ? h("span", { class: "chip", style: "font-weight:600;color:var(--text);background:color-mix(in srgb,var(--orange) 22%,var(--flaeche))" }, "braucht sudo") : null),
      h("span", { style: "display:flex;align-items:center;gap:8px" }, status, knopf));
    const pre = h("pre", { style: st, tabindex: "0", role: "region", "aria-label": (c.titel || "Befehl") + (c.umbruch ? "" : ", Quelltext") }, h("code", { style: "background:none;padding:0;font-size:inherit" + (c.umbruch ? ";font-family:inherit" : "") }, c.text));
    return h("div", { class: "codeblock", style: "margin:14px 0" }, kopf, c.sudo ? h("p", { class: "kurz", style: "margin:6px 0 0;font-size:.9375rem" }, "Warum sudo: " + c.sudo) : null, pre);
  }
  /* Beispiel-Prompt: bricht um (auch am Handy), Knoepfe "Kopieren" und "Im Chat ausprobieren". Der Chat bekommt den Text ueber sessionStorage
     kl-chat-vorlage, fuellt nur sein Feld und fokussiert es, es wird nichts gesendet. */
  /* Anrede fuer die Antworten des Chats ("du" oder "sie"): Seitenfeld anrede "sie" gilt, sonst die Rolle (Beruf und Betrieb, KI verstehen: Sie). Der Server erlaubt nur diese zwei Werte. */
  const chatAnrede = () => (seitenSie ? "sie" : "du");
  const PROMPT_SEITEN = new Set(["prompts-schule", "prompts-alltag", "prompting", "prompts-fuer-schueler"]);
  function promptBlock(titel, text) {
    const status = h("span", { class: "pb-status", role: "status", "aria-live": "polite" });
    let zurueck = 0;
    const kopierKnopf = h("button", { type: "button", class: "btn klein pb-knopf", onclick: async () => {
      status.textContent = (await kopieren(text)) ? "Kopiert." : "Nicht kopiert. Markiere den Text und kopiere ihn mit Strg+C.";
      clearTimeout(zurueck); zurueck = setTimeout(() => { status.textContent = ""; }, 2500);
    } }, icon("copy"), "Kopieren");
    const chatKnopf = h("button", { type: "button", class: "btn klein primary pb-knopf", dataset: { testid: "prompt-im-chat" }, onclick: () => {
      try { sessionStorage.setItem("kl-chat-vorlage", text); sessionStorage.setItem("kl-chat-anrede", chatAnrede()); } catch (e) { /* ohne Speicher: Chat bleibt leer */ }
      navigiere({ id: "chat", query: "" });
    } }, icon("message-square"), "Im Chat ausprobieren");
    return h("div", { class: "prompt-block", dataset: { testid: "prompt-block" } },
      h("div", { class: "pb-kopf" }, h("b", null, titel || "Beispiel"), status),
      h("p", { class: "pb-text" }, text),
      h("div", { class: "pb-knoepfe" }, kopierKnopf, chatKnopf));
  }
  function tabelleBlock(t) {
    // Rahmen mit waagerechtem Scrollen, per Tastatur erreichbar (tabindex 0, Region mit Namen): nichts wird rechts abgeschnitten
    return h("div", { class: "tabelle-wrap", tabindex: "0", role: "region", "aria-label": t.beschriftung || "Tabelle" }, h("table", { class: "vergleich" },
      t.beschriftung ? h("caption", null, t.beschriftung) : null,
      h("thead", null, h("tr", null, t.kopf.map((k) => h("th", { scope: "col", html: md(k) })))),
      h("tbody", null, t.zeilen.map((z) => h("tr", null, z.map((c, i) => h(i === 0 ? "th" : "td", { scope: i === 0 ? "row" : null, html: md(c) })))))));
  }
  /** Findet den Abschnitt zu einer Quizfrage: f.abschnitt = Abschnitts-id, Ueberschrift oder laufende Nummer (ab 1) auf der Seite. */
  function quizAbschnitt(ref) {
    if (ref == null || ref === "") return null;
    const alle = $$("#inhalt section.abschnitt");
    if (typeof ref === "number") return alle[ref - 1] || null;
    const byId = document.getElementById(String(ref));
    if (byId && byId.matches("section.abschnitt")) return byId;
    const t = klar(String(ref));
    return alle.find((sec) => { const hh = $("h2", sec); return hh && klar(hh.textContent) === t; }) || null;
  }
  function mischen(n) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /** Quiz: Antwortreihenfolge wird bei jedem Aufbau gemischt (value jeder Option bleibt der urspruengliche Index, f.richtig gilt weiter).
      Maus, Touch und Tastatur gleich: erst waehlen (die Pfeiltasten waehlen nur), dann "Antwort pruefen" (oder Enter) - ein Fehlklick wertet nie endgueltig.
      Richtig und falsch zeigen Symbol und Text, nicht nur Farbe. Optional f.abschnitt: Rueckverweis nach einer falschen Antwort. */
  /* Anrede der Seite, die gerade gebaut wird: Seitenfeld anrede "sie" schaltet die festen Beschriftungen (Quiz, Mitnehmen, Checkliste) auf Sie. */
  const anredeSeite = an;
  function quizBlock(fragen, bei) {
    const sie = seitenSie;          // beim Antworten gebraucht, wenn seitenSie schon zu einer anderen Seite gehört
    const box = h("div", { class: "flaeche pad" });
    function aufbauen() {
      const richtig = new Set(), beantwortet = new Set();
      const ergebnis = h("p", { class: "quiz-ergebnis", "aria-live": "polite" });
      const nochmal = h("button", { type: "button", class: "btn klein quiz-nochmal", hidden: true, onclick: () => { aufbauen(); const e = $("input", box); if (e) e.focus(); } }, icon("refresh-cw"), "Noch einmal");
      const tipp = zeigerFein() ? h("p", { class: "quiz-tipp" }, icon("info"), h("span", null, "Mit der Tastatur: Pfeiltasten wählen die Antwort, Enter bestätigt.")) : null;      // am Touchgeraet ohne Tastaturhinweis
      const felder = fragen.map((f, i) => {
        const name = "q" + i + "-" + Math.random().toString(36).slice(2, 7);
        const rueck = h("p", { class: "quiz-rueck", tabindex: "-1" });          // bekommt nach der Antwort den Fokus (die Antwortfelder sind dann gesperrt) und wird so vorgelesen
        const pruefen = h("button", { type: "button", class: "btn klein quiz-pruefen", hidden: true }, icon("check"), "Antwort prüfen");
        const fs = h("fieldset", { class: "quiz-frage" }, h("legend", null, f.frage));
        let gewaehlt = null;
        const bestaetigen = (j) => {
          if (beantwortet.has(i)) return;
          beantwortet.add(i);
          const ok = j === f.richtig;
          if (ok) richtig.add(i);
          pruefen.hidden = true;
          $$("label", fs).forEach((l) => {
            const k = Number($("input", l).value);
            l.classList.toggle("richtig", k === f.richtig); l.classList.toggle("falsch", k === j && !ok);
            if (k === f.richtig || (k === j && !ok)) $(".quiz-text", l).append(h("span", { class: "quiz-marke " + (k === f.richtig ? "ja" : "nein") },
              icon(k === f.richtig ? "check" : "x"), h("span", null, k === f.richtig ? "Richtig" : (seitenSie ? "Ihre Wahl, falsch" : "Deine Wahl, falsch"))));
          });
          $$("input", fs).forEach((x) => { x.disabled = true; });
          rueck.replaceChildren(icon(ok ? "check" : "circle-x"), h("span", null, (ok ? "Richtig. " : "Nicht ganz. ") + f.erklaerung));
          rueck.classList.toggle("ja", ok); rueck.classList.toggle("nein", !ok);
          if (fs.contains(document.activeElement) || document.activeElement === document.body) rueck.focus({ preventScroll: true });       // sonst fiele der Fokus mit den gesperrten Feldern auf BODY
          const sec = !ok ? quizAbschnitt(f.abschnitt) : null;
          if (sec) {
            const hh = $("h2", sec);
            rueck.append(h("button", { type: "button", class: "textlink quiz-zurueck", onclick: () => { const d = $("details", sec); if (d) d.open = true; sec.scrollIntoView({ block: "start", behavior: "smooth" }); if (hh) { hh.setAttribute("tabindex", "-1"); hh.focus({ preventScroll: true }); } } },
              icon("book-open"), "Abschnitt noch einmal lesen: " + (hh ? hh.textContent : "")));
          }
          if (beantwortet.size === fragen.length) {
            ergebnis.textContent = richtig.size + " von " + fragen.length + " richtig."; nochmal.hidden = false;
            if (bei) bei({ richtig: richtig.size, von: fragen.length });
          }
        };
        pruefen.addEventListener("click", () => { if (gewaehlt != null) bestaetigen(gewaehlt); });
        mischen(f.optionen.length).forEach((j) => {
          const id = name + "-" + j;
          const inp = h("input", { type: "radio", name, id, value: String(j) });
          inp.addEventListener("change", () => {
            if (beantwortet.has(i)) return;
            gewaehlt = j;
            const neu = pruefen.hidden;
            pruefen.hidden = false;                                                   // Maus, Touch und Tastatur: erst auswaehlen, dann bestaetigen
            if (neu && !zeigerFein()) pruefen.scrollIntoView({ block: "nearest", behavior: "smooth" });      // am Handy liegt der Knopf sonst evtl. unter dem Bildrand
          });
          inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && gewaehlt != null && !beantwortet.has(i)) { e.preventDefault(); bestaetigen(gewaehlt); } });
          fs.append(h("label", { for: id }, inp, h("span", { class: "quiz-text" }, f.optionen[j])));
        });
        fs.append(pruefen, rueck);
        return fs;
      });
      box.replaceChildren(...[tipp, ...felder, h("div", { class: "quiz-fuss" }, ergebnis, nochmal)].filter(Boolean));
    }
    aufbauen();
    return h("section", { class: "block quiz" }, h("h2", null, icon("check"), seitenSie ? "Testen Sie sich" : "Teste dich"), box);
  }
  /* ------------------------------------------------------------ Lesemodus (Kompakt | Ausfuehrlich) */
  const MODI = ["kompakt", "ausfuehrlich"];
  let lesemodus = "kompakt";
  let lesemodusGemerkt = false;          // true, sobald du selbst umgeschaltet hast: dann gilt deine Wahl vor dem Standard des Weges
  { const m = fortschrittLesen("kl-lesemodus"); if (MODI.includes(m)) { lesemodus = m; lesemodusGemerkt = true; } }          // wie der Fortschritt: nur mit "Fortschritt merken" dauerhaft, sonst nur in diesem Tab
  document.documentElement.dataset.lesemodus = lesemodus;
  /** Leseposition beim Wechsel Kurz/Genau: der oberste sichtbare Textbaustein (Ueberschrift, Absatz, Listenpunkt, Aufklapper) merkt sich seinen Abstand zum Fensterrand,
   *  nach dem Umbau wird so gescrollt, dass er wieder an derselben Stelle steht. Verschwindet er (Aufklapper schliesst sich), gilt der naechste sichtbare Vorfahr. */
  function leseAnker() {
    const grenze = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--leiste")) || 56) + 8;
    const kandidaten = $$("#inhalt :is(h1,h2,h3,p,li,.flaeche,details.mehr,figure,.codeblock)");
    let ersatz = null;
    for (const el of kandidaten) {
      if (el.closest("summary") || !el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.top >= grenze - 4 && r.top < innerHeight) return { el, top: r.top };          // erster Baustein, dessen Anfang voll im Bild steht
      if (!ersatz && r.bottom > grenze + 4) ersatz = { el, top: r.top };          // sonst der, der oben hereinragt
    }
    return ersatz;
  }
  function leseAnkerHalten(a) {
    if (!a) return;
    let el = a.el;
    while (el && el !== document.body && !el.getClientRects().length) el = el.parentElement;
    if (!el || el === document.body || !el.isConnected) return;
    const dy = el.getBoundingClientRect().top - a.top;
    if (Math.abs(dy) > 1) window.scrollTo({ top: window.scrollY + dy, behavior: "instant" });
  }
  function lesemodusSetzen(m) {
    if (!MODI.includes(m)) return;
    lesemodusGemerkt = true;
    fortschrittSchreiben("kl-lesemodus", m);
    const anker = m !== lesemodus ? leseAnker() : null;
    lesemodusAnwenden(m);
    leseAnkerHalten(anker);
  }
  /** Standard-Lesemodus der aktuellen Seite und des Weges (siehe seitenStandardModus), solange du selbst nichts eingestellt hast. Wird nicht gespeichert. */
  function wegLesemodus() {
    if (lesemodusGemerkt) return;
    const ziel = seitenStandardModus(aktuelleId || "start");
    if (ziel !== lesemodus) lesemodusAnwenden(ziel);
  }
  function lesemodusAnwenden(m) {
    lesemodus = m;
    document.documentElement.dataset.lesemodus = m;
    for (const d of $$("details.mehr")) d.open = m === "ausfuehrlich" || d.classList.contains("immer-offen");
    for (const b of $$(".lesemodus button")) b.setAttribute("aria-pressed", b.dataset.modus === m ? "true" : "false");
    for (const g of $$(".lesemodus")) g.style.setProperty("--i", String(MODI.indexOf(m)));
    for (const t of $$(".lese-hilfe-text")) t.textContent = leseHilfe(m);
    zeitenAktualisieren();
  }
  /** Erklaert in einem Satz, was der Umschalter tut (steht unter der Seitenueberschrift und als Tooltip). */
  function leseHilfe(m, mitBegriffen = true) {
    const sie = seitenSie;
    if (sie) {
      return m === "ausfuehrlich"
        ? "Sie lesen gerade genau: Alle Erklärungen sind aufgeklappt. Mit „Kurz lesen“ oben rechts bleiben nur die Kernsätze."
        : "Sie lesen gerade kurz: Sie sehen die Kernsätze. Mit „Mehr dazu“ klappen Sie Einzelnes auf, mit „Genau lesen“ oben rechts alles." + (mitBegriffen ? " Unterstrichene Begriffe mit ? können Sie " + geste("anklicken", "antippen") + ", dann erscheint eine Erklärung." : "");
    }
    return m === "ausfuehrlich"
      ? "Du liest gerade genau: Alle Erklärungen sind aufgeklappt. Mit „Kurz lesen“ oben rechts bleiben nur die Kernsätze."
      : "Du liest gerade kurz: Du siehst die Kernsätze. Mit „Mehr dazu“ klappst du Einzelnes auf, mit „Genau lesen“ oben rechts alles." + (mitBegriffen ? " Unterstrichene Begriffe mit ? kannst du " + geste("anklicken", "antippen") + ", dann erscheint eine Erklärung." : "");
  }
  function lesemodusSchalter() {
    const knopf = (m, text, tipp) => h("button", { type: "button", dataset: { modus: m }, title: tipp, "aria-pressed": lesemodus === m ? "true" : "false", onclick: () => lesemodusSetzen(m) }, text);
    const gruppe = h("div", { class: "lesemodus", role: "group", "aria-label": anredeSeite("Wie möchtest du lesen?", "Wie möchten Sie lesen?") },
      knopf("kompakt", "Kurz lesen", "Kurz lesen: nur die Kernsätze, Einzelnes lässt sich aufklappen"),
      knopf("ausfuehrlich", "Genau lesen", "Genau lesen: alle Erklärungen sind gleich aufgeklappt"));
    gruppe.style.setProperty("--i", String(MODI.indexOf(lesemodus)));
    gruppe.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const ziel = e.key === "ArrowRight" ? "ausfuehrlich" : "kompakt";
      lesemodusSetzen(ziel);
      const b = $('button[data-modus="' + ziel + '"]', gruppe); if (b) b.focus();
    });
    return gruppe;
  }
  /* ------------------------------------------------------------ "Mit Mathe": Formeln nur auf Wunsch (Abschnittsfeld mathe) */
  let mathe = speicherLesen("kl-mathe") === "1";
  document.documentElement.dataset.mathe = mathe ? "an" : "aus";
  function matheSetzen(an) {
    mathe = !!an;
    document.documentElement.dataset.mathe = mathe ? "an" : "aus";
    speicherSchreiben("kl-mathe", mathe ? "1" : null);
    for (const b of $$(".mathe-schalter")) b.setAttribute("aria-checked", String(mathe));
  }
  function matheSchalter() {
    return h("button", { type: "button", class: "mathe-schalter", role: "switch", "aria-checked": String(mathe), onclick: () => matheSetzen(!mathe),
      title: "Blendet bei manchen Abschnitten die Rechnung mit Formeln ein" }, icon("sigma"), h("span", null, "Mit Mathe"), h("span", { class: "mathe-knopf", "aria-hidden": "true" }));
  }
  /* ------------------------------------------------------------ Wege: Auswahl merken, anwenden, anzeigen */
  /** Chat-Modell vorwaermen (Kaltstart rund 30 s, warm rund 4 s): hoechstens einmal je Sitzung (gleicher Schluessel kl-chat-warm wie die Chat-Demo in demos.js), Fehler still.
      Der Server laedt nur bei Leerlauf (POST /api/chat/vorwaermen, 4 je Minute) und antwortet sonst "ausgelastet": dann gilt der Versuch nicht als erledigt. */
  let warmLaeuft = false;
  function chatVorwaermen() {
    if (warmLaeuft) return;
    try { if (sessionStorage.getItem("kl-chat-warm")) return; } catch (e) { /* ohne Speicher: nur dieser Aufruf */ }
    warmLaeuft = true;
    fetch("/api/chat/vorwaermen", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.zustand && d.zustand !== "ausgelastet") { try { sessionStorage.setItem("kl-chat-warm", "1"); } catch (e) { /* egal */ } } })
      .catch(() => { /* Vorwaermen ist nur eine Hilfe */ })
      .finally(() => { warmLaeuft = false; });
  }
  function wegWaehlen(w) {              // w: Schluessel oder null (Auswahl aufheben); gewaehlt heisst gespeichert, nur im Browser
    wegUrl = null;
    pfadMerken(null);                      // neue Rolle, neuer Pfad: die frueher gewaehlte Pfadwahl gilt nicht mehr
    wegGespeichert = wegGueltig(w) ? wegNorm(w) : null;
    wegSpeichern();
    if (wegGespeichert) chatVorwaermen();                 // wer eine Rolle waehlt, landet bald im Chat: Modell schon laden
    wegAnwenden(true);
    if (aktuelleId === "start") wegAngekommen(wegGespeichert);
  }
  /** Nach der Rollenwahl auf der Startseite: nach oben, Fokus auf die neue Ueberschrift (sie steht sonst ausserhalb des Sichtfelds) und eine kurze Ansage fuer Screenreader. */
  function wegAngekommen(w) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const h1 = $("#inhalt h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    ansagen(w ? "Rolle gewählt: " + WEGE[w].titel + ". " + an("Die Startseite zeigt jetzt deine Rolle.", "Die Startseite zeigt jetzt Ihre Rolle.") : "Rolle abgewählt. Die Startseite zeigt wieder alle Einstiege.");
  }
  /** Kurze Meldung fuer Screenreader (hoeflich, nicht unterbrechend); die Region liegt dauerhaft im Dokument. */
  function ansagen(text) {
    let r = $("#kl-ansage");
    if (!r) { r = h("p", { id: "kl-ansage", class: "sr-nur", role: "status", "aria-live": "polite" }); document.body.append(r); }
    r.textContent = "";
    setTimeout(() => { r.textContent = text; }, 60);
  }
  function wegAnwenden(neuZeichnen) {
    wegLesemodus();
    navAnordnen();
    chipZeigen();
    if (neuZeichnen && aktuelleId === "start") route(window.scrollY);
  }
  /** Kleiner Hinweis "Rollenname wie im Fenster (z. B. "Ich will KI verstehen)" in der Kopfzeile; Antippen fuehrt zur Auswahl auf der Startseite. */
  function wegChip(klasse) {
    return h("button", { type: "button", class: "weg-chip " + klasse, hidden: true, onclick: wegAendern }, icon("user-round"), h("b"));
  }
  function chipZeigen() {
    const w = aktiverWeg();
    for (const c of $$(".weg-chip")) {
      c.hidden = !w;
      if (!w) continue;
      $("b", c).textContent = WEGE[w].titel;           // wie im Willkommens-Fenster ("Ich will KI verstehen")
      c.title = (wegUrl ? "Diese Rolle kommt aus dem Link und wird nicht gespeichert. " : "") + geste("Klicken", "Tippen") + ", um die Rolle zu ändern";
      c.setAttribute("aria-label", WEGE[w].titel + ". Rolle ändern");
    }
  }
  function wegAendern() {
    if (window.KL && window.KL.willkommen) { window.KL.willkommen.oeffnen({ aendern: true }); return; }   // dasselbe Fenster wie beim Erstbesuch
    if (aktuelleId !== "start") navigiere({ id: "start", query: "" });
    zuAbschnitt("weg");
  }
  /* ------------------------------------------------------------ Werkzeugleiste (Glas) */
  const leiste = { el: null, titel: null, rechts: null, chip: null, schalter: null };
  const schmal = window.matchMedia("(max-width:960px)");
  function leisteBauen() {
    leiste.titel = h("span", { class: "leiste-titel", "aria-hidden": "true" });
    leiste.chip = wegChip("weg-chip-leiste");
    leiste.rechts = h("div", { class: "leiste-rechts" }, leiste.chip);
    leiste.el = h("div", { class: "leiste" }, h("div", { class: "leiste-in" }, leiste.titel, leiste.rechts));
    return leiste.el;
  }
  let leisteH1 = null;
  function leisteStand() {
    if (!leiste.el) return;
    leiste.el.classList.toggle("scharf", window.scrollY > 4);
    leiste.el.classList.toggle("titel-an", !!leisteH1 && leisteH1.getBoundingClientRect().bottom < 64);
  }
  window.addEventListener("scroll", () => requestAnimationFrame(leisteStand), { passive: true });
  /** Am Handy steht der Lesemodus-Schalter in der Zeile "Zur Startseite" (eine Zeile statt zwei); die leere Leiste entfaellt. */
  function schalterPlatzieren() {
    if (!leiste.el) return;
    const zeile = $(".zurueck-zeile");
    if (leiste.schalter) { if (schmal.matches && zeile) zeile.append(leiste.schalter); else leiste.rechts.append(leiste.schalter); }
    leiste.el.classList.toggle("leer", schmal.matches && !(leiste.schalter && leiste.rechts.contains(leiste.schalter)));
  }
  if (schmal.addEventListener) schmal.addEventListener("change", schalterPlatzieren);
  /** Setzt Titel und optional den Lesemodus-Schalter der Werkzeugleiste fuer die aktuelle Seite. */
  function leisteSetzen(titel, mitLesemodus) {
    leiste.titel.textContent = titel || "";
    leiste.schalter = mitLesemodus ? lesemodusSchalter() : null;
    leiste.rechts.replaceChildren(leiste.chip, ...(leiste.schalter ? [leiste.schalter] : []));
    schalterPlatzieren();
    chipZeigen();
    leisteH1 = $("#inhalt h1");
    leisteStand();
  }

  /* ------------------------------------------------------------ Hero: eine Komponente fuer jede Seite */
  /** o: { symbol, ueber, titel, lead, kennzahlen: [Knoten], unten: Knoten, gross } */
  function hero(o) {
    return h("header", { class: "hero" + (o.gross ? " gross" : "") },
      o.ohneIcon || !o.gross ? null : h("div", { class: "hero-icon", "aria-hidden": "true" }, icon(o.symbol || "info")),
      o.ueber ? h("p", { class: "ueber" }, o.ueber) : null,
      h("h1", null, o.titel),
      o.leadMd ? h("p", { class: "lead", html: md(o.leadMd) }) : h("p", { class: "lead" }, o.lead),
      o.kennzahlen && o.kennzahlen.length ? h("div", { class: "kennzahlen" }, o.kennzahlen) : null,
      o.unten || null);
  }
  /** Merkmal als schlichte Textzeile mit kleinem Symbol (keine Pille: Pillen sind Bedienbarem vorbehalten). */
  const kennzahl = (symbol, text) => h("span", { class: "kennzahl kennzahl-text" }, icon(symbol), text);
  /** Kennzahl als Sprungmarke zu einem Abschnitt der Seite (z. B. zum Spiel oder Labor). */
  const sprungKennzahl = (symbol, text, anker) => h("a", { class: "kennzahl kennzahl-text kennzahl-link kennzahl-sprung", href: "#" + anker, onclick: (e) => { e.preventDefault(); zuAbschnitt(anker); } }, icon(symbol), text);
  /** Sprungmarke auf das erste Element, das passt: der Block "Auf dieser Seite" klappt dabei auf, ein Video-Block springt per zuAbschnitt (Fokus auf die Ueberschrift). */
  const sprungZuAbschnitten = () => {
    const block = $(".sprung-block"); if (block) { block.open = true; block.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); return; }
    const a = $(".abschnitt"); if (a) { a.scrollIntoView({ behavior: "smooth", block: "start" }); }
  };
  function kennzahlenFuer(seite) {
    const z = [];
    const vids = seite.videos || (seite.video ? [seite.video] : []);
    if (vids.length) z.push(h("a", { class: "kennzahl kennzahl-text kennzahl-link", href: "#erklaervideo", onclick: (e) => { e.preventDefault(); zuAbschnitt("erklaervideo"); } }, icon("play"), vids.length > 1 ? vids.length + " Videos" : "Video"));
    if (seite.widget) z.push(sprungKennzahl("sliders-horizontal", "Zum Ausprobieren", "ausprobieren"));
    const n = (seite.abschnitte || []).length;
    if (n) z.push(h("a", { class: "kennzahl kennzahl-text kennzahl-link", href: "#abschnitte", onclick: (e) => { e.preventDefault(); sprungZuAbschnitten(); } }, icon("book-open"), n + (n === 1 ? " Abschnitt" : " Abschnitte")));
    if (seite.quiz && seite.quiz.length) z.push(kennzahl("check", seite.quiz.length + (seite.quiz.length === 1 ? " Quizfrage" : " Quizfragen")));
    if (seite.business && !seite.demo) z.push(kennzahl("business", "Mit Praxisbezug"));      // Seiten mit Live-Demo: "Direkt ausprobieren" und "Live ausprobieren" sagen es schon, hoechstens vier Merkmale im Kopf
    if (seite.anfaenger) z.unshift(kennzahl("smile", "Für Einsteiger"));
    return z;
  }
  /** Markierungen aus content.js in reinen Text wandeln. */
  function klar(t) {
    return String(t)
      .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, k, a) => a || (INHALT.glossar[k] ? INHALT.glossar[k][0] : k))
      .replace(/\{\{([a-z0-9-]+)(?:\?[a-z0-9_=&-]+)?\|([^}]+)\}\}/g, "$2")
      .replace(LINK_RE, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\s+/g, " ").trim();
  }
  const KUERZEL = new Set(["z", "b", "h", "d", "u", "a", "o", "s", "v", "bzw", "ca", "ggf", "usw", "vgl", "nr", "abb", "evtl", "etc", "inkl", "max", "min", "sog", "dr", "prof", "bspw"]);
  /** Erster Satz (ohne Abkuerzungspunkte) als reiner Text, hoechstens 140 Zeichen. */
  function ersterSatz(text, grenze = 140) {
    const t = klar(text);
    let ende = t.length;
    const re = /[.!?](?=\s|$)/g;
    let m;
    while ((m = re.exec(t))) {
      const wort = (t.slice(0, m.index).match(/([A-Za-zÄÖÜäöüß]+|\d+)$/) || [""])[0].toLowerCase();
      if (m[0] === "." && (KUERZEL.has(wort) || /^\d+$/.test(wort))) continue;
      ende = m.index + 1; break;
    }
    let satz = t.slice(0, ende);
    if (satz.length > grenze) {
      const k = satz.slice(0, grenze - 1);
      satz = k.slice(0, Math.max(k.lastIndexOf(" "), 40)).replace(/[,;:.\s]+$/, "") + "…";
    }
    return satz;
  }
  /** Aufklapper "Mehr dazu": in Kompakt zu, in Ausfuehrlich offen und ohne sichtbare Zusammenfassung. */
  function mehrBlock(kinder, titel) {
    const d = h("details", { class: "mehr" }, h("summary", null, icon("chevron"), titel || "Mehr dazu"), h("div", { class: "mehr-in" }, kinder));
    d.open = lesemodus === "ausfuehrlich";
    return d;
  }
  /** Der Lesehinweis ("Du liest gerade kurz ...") erscheint nur einmal: mit Einwilligung (kl-merken) pro Browser, sonst pro Sitzung (sessionStorage). */
  function hilfeSchonGesehen() {
    try { return merken ? localStorage.getItem("kl-hilfe") === "1" : sessionStorage.getItem("kl-hilfe") === "1"; } catch (e) { return hilfeImSpeicher; }
  }
  let hilfeImSpeicher = false;
  function hilfeMerken() {
    hilfeImSpeicher = true;
    try { if (merken) localStorage.setItem("kl-hilfe", "1"); else sessionStorage.setItem("kl-hilfe", "1"); } catch (e) { /* nur bis zum Neuladen */ }
  }
  /* BEGRIFFE AUTOMATISCH: Im Kurz-Modus stehen die Kernsaetze (a.kurz) oft allein da, die [[Begriffe]] stehen in "Mehr dazu". Darum markiert begriffeMarkieren() Glossar-
     Begriffe (Titel, Klammerform, Aliase) bei der ERSTEN Nennung in diesen Kernsaetzen als antippbare .gl; in Reglerbeschriftungen von Bausteinen haengt
     widgetBegriffe() einen kleinen Erklaerknopf ans Ende der Beschriftung. Alltagswoerter (Filter, Index, Trend ...) bleiben aussen vor. */
  const BEGRIFF_NICHT = new Set(["filter", "index", "trend", "schicht", "protokoll", "freigabe", "verlust", "gewicht", "maske", "schwelle", "dimension", "pipeline", "werkzeug", "kontrast", "aufloesung", "drift", "saisonmuster", "assistent", "cookie", "ueberlappung", "normalisierung", "pseudonym", "aktivierung", "epoche", "pose"]);
  const BEGRIFF_ALIAS = { knn: ["k (Nachbarn)", "k-Nächste-Nachbarn"], label: ["Labels"] };
  let begriffListe = null;
  function begriffeListe() {
    if (begriffListe) return begriffListe;
    const t = new Map();           // Schreibweise -> Schluessel (laengere Schreibweisen zuerst gefunden)
    const reg = (txt, k) => { txt = String(txt || "").trim(); if (txt.length >= 3 && !t.has(txt)) t.set(txt, k); };
    for (const [k, g] of Object.entries(INHALT.glossar || {})) {
      if (BEGRIFF_NICHT.has(k)) continue;
      reg(g[0], k);
      const m = /^(.*?)\s*\((.+)\)\s*$/.exec(g[0]);
      if (m) { reg(m[1], k); reg(m[2], k); }
      for (const a of BEGRIFF_ALIAS[k] || []) reg(a, k);
    }
    const namen = [...t.keys()].sort((a, b) => b.length - a.length);
    const re = new RegExp("(?<![\\p{L}\\p{N}-])(" + namen.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?:e|en|es|n|s)?(?![\\p{L}\\p{N}-])", "gu");
    begriffListe = { t, re };
    return begriffListe;
  }
  /** Markiert in den Textknoten von wurzel die erste Nennung jedes Glossar-Begriffs (gesehen: Set der schon markierten Schluessel, max: Obergrenze fuer diesen Aufruf). */
  function begriffeMarkieren(wurzel, gesehen, max) {
    if (!wurzel || !INHALT.glossar) return 0;
    const { t, re } = begriffeListe();
    const knoten = [];
    const lauf = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    for (let n = lauf.nextNode(); n; n = lauf.nextNode()) if (!(n.parentElement && n.parentElement.closest("button, a, code, pre, label, .gl"))) knoten.push(n);
    let anzahl = 0;
    for (const n of knoten) {
      const text = n.nodeValue;
      const teile = [];
      let ab = 0;
      re.lastIndex = 0;
      for (let m = re.exec(text); m && anzahl < max; m = re.exec(text)) {
        const k = t.get(m[1]);
        if (!k || gesehen.has(k)) continue;
        gesehen.add(k); anzahl++;
        const ende = m.index + m[0].length;
        teile.push(text.slice(ab, m.index), h("button", { type: "button", class: "gl", dataset: { gl: k } }, text.slice(m.index, ende)));
        ab = ende;
      }
      if (teile.length) { teile.push(text.slice(ab)); n.replaceWith(...teile.filter((x) => x !== "")); }
    }
    return anzahl;
  }
  /** Reglerbeschriftungen der Bausteine: ein kleiner Erklaerknopf am Ende der Beschriftung (im Label bzw. in dessen Textspan, damit das Raster der Regler und Schalter
      unveraendert bleibt), einmal je Begriff und Seite. Doppelte Aufrufe schaden nicht. */
  function widgetBegriffe(wurzel) {
    const { t, re } = begriffeListe();
    const gesehen = new Set($$(".gl-info", wurzel).map((b) => b.dataset.gl));
    for (const l of $$(".flaeche label", wurzel)) {
      if (l.querySelector(".gl-info") || l.closest(".quiz-frage")) continue;          // nie in eine Quiz-Antwort: ein Knopf in der Beschriftung waere verschachtelt und bei Fehlklick ein zweites Ziel
      re.lastIndex = 0;
      const m = re.exec(l.textContent || "");
      const k = m && t.get(m[1]);
      if (!k || gesehen.has(k)) continue;
      gesehen.add(k);
      const ziel = l.matches(".w-schalter") && l.lastElementChild && l.lastElementChild.tagName === "SPAN" ? l.lastElementChild : l;
      ziel.append(h("button", { type: "button", class: "gl gl-info", dataset: { gl: k }, "aria-label": "Erklärung: " + INHALT.glossar[k][0] }));
    }
  }
  function abschnitte(seite) {
    const out = h("div", { class: "text" });
    const gesehenKurz = new Set();
    let hilfeText = null;
    if ((seite.abschnitte || []).length && !hilfeSchonGesehen()) { hilfeText = h("span", { class: "lese-hilfe-text" }, leseHilfe(lesemodus)); out.append(h("p", { class: "lese-hilfe" }, icon("info"), hilfeText)); hilfeMerken(); }
    if (seite.mathe === true || (seite.abschnitte || []).some((x) => x.mathe && x.mathe.p && x.mathe.p.length)) out.append(h("div", { class: "mathe-zeile" }, matheSchalter()));
    for (const a of seite.abschnitte || []) {
      const sec = h("section", { class: "abschnitt", id: a.id || null }, h("h2", { class: "abs" }, a.h));
      if (a.ansicht === "klasse-text" && !seite.ansichtKlasse) sec.append(h("p", { class: "ansicht-label" }, icon("users"), "Wortlaut für die Klasse (Du-Form)"));
      let bildImMehr = null;                                  // Seitenfeld bilderImMehr: Abschnittsbilder stehen erst unter "Mehr dazu" (kurze Seite im Kurzmodus)
      if (a.visual && window.KL.visual) {
        const bild = window.KL.visual(a.visual);
        if (bild) { if (seite.bilderImMehr) bildImMehr = bild; else sec.append(bild); }
      }
      const quelle = (a.p && a.p[0]) || (a.alltag && [].concat(a.alltag)[0]) || a.merke || (a.liste && a.liste[0]) || "";
      if (a.kurz) sec.append(h("p", { class: "kurz", html: md(a.kurz) }));
      else if (quelle) sec.append(h("p", { class: "kurz auto" }, ersterSatz(quelle)));
      if (sec.lastChild && sec.lastChild.classList && sec.lastChild.classList.contains("kurz")) begriffeMarkieren(sec.lastChild, gesehenKurz, 3);          // erste Nennung eines Fachworts im Kernsatz antippbar
      const mehr = bildImMehr ? [bildImMehr] : [];
      for (const p of a.p || []) mehr.push(h("p", { html: md(p) }));
      const istPromptSeite = PROMPT_SEITEN.has(seite.id);
      if (a.liste) {
        // Beispiel-Prompts in Listen ("**Einkauf:** „Du bist ...“") werden auf Prompt-Seiten zu Bloecken mit Knoepfen
        const pr = (l) => istPromptSeite ? /^\*\*([^*]+?):?\*\*\s*[„"]([\s\S]+?)[“"]\.?$/.exec(l) : null;
        if (a.liste.some(pr)) a.liste.forEach((l) => { const m = pr(l); mehr.push(m ? promptBlock(m[1], m[2]) : h("p", { html: md(l) })); });
        else mehr.push(h("ul", null, a.liste.map((l) => h("li", { html: md(l) }))));
      }
      for (const c of a.code || []) mehr.push(istPromptSeite || c.prompt ? promptBlock(c.titel, c.text) : codeBlock(c));
      for (const b of [].concat(a.beispiel || [])) mehr.push(typeof b === "string" ? promptBlock("Beispiel", b) : promptBlock(b.titel, b.text));
      if (a.tabelle) mehr.push(tabelleBlock(a.tabelle));
      if (a.alltag) mehr.push(h("aside", { class: "alltag" }, h("b", null, "Beispiel aus dem Alltag"),
        [].concat(a.alltag).map((t) => { const m = istPromptSeite && /^Beispiel:\s*([\s\S]{30,})$/.exec(t); return m ? promptBlock("Beispiel-Prompt", m[1]) : h("p", { html: md(t) }); })));
      if (a.merke) mehr.push(h("aside", { class: "merke" }, h("b", null, "Merke"), h("p", { html: md(a.merke) })));
      if (mehr.length) {
        const mb = mehrBlock(mehr);
        if (a.offen) { mb.open = true; mb.classList.add("immer-offen"); }          // Feld offen: der Abschnitt bleibt auch im Kurz-Modus aufgeklappt
        sec.append(mb);
      }
      // Abschnittsfeld admin: [Absaetze] Technikdetails fuer Betreiber und IT, immer zugeklappt (in beiden Lesemodi), damit oben nur verstaendlicher Text steht
      if (a.admin && a.admin.length) sec.append(h("details", { class: "fuer-admins" }, h("summary", null, icon("chevron"), h("span", null, "Für Admins: Technikdetails")), h("div", { class: "fuer-admins-in" }, a.admin.map((t) => h("p", { html: md(t) })))));
      // Abschnittsfeld widget: ein Baustein (KL.widgets[name]) mitten im Abschnitt, immer sichtbar (nicht im Aufklapper), z. B. der Kostenrechner fuer Kameraprojekte
      if (a.widget) {
        const reg = (window.KL.widgets || {})[a.widget];
        const wurzel = h("div", { class: "flaeche pad abschnitt-widget", dataset: { widget: a.widget } });
        if (reg) { try { montiert.push(reg(wurzel, seite)); } catch (e) { console.error(e); wurzel.append(h("p", { class: "erklaerung" }, "Der Baustein konnte nicht starten: " + e.message)); } }
        else wurzel.append(h("p", { class: "erklaerung" }, h("span", { class: "chip warn" }, "Baustein folgt")));
        sec.append(wurzel);
      }
      // "Mit Mathe": steht ausserhalb des Aufklappers, damit der Schalter in jedem Lesemodus wirkt; ohne Schalter bleibt es ausgeblendet (CSS)
      if (a.mathe && a.mathe.p && a.mathe.p.length) sec.append(h("aside", { class: "mathe" }, h("b", null, icon("sigma"), "Mit Mathe"), a.mathe.p.map((t) => h("p", { html: md(t) }))));
      // Lösungen und Hilfen (ansicht "loesung"): in der Lehrkraft-Ansicht zugeklappt in einem Block "Nur für Lehrkräfte" (die Klassenansicht baut sie gar nicht erst auf)
      if (a.ansicht === "loesung") out.append(h("details", { class: "nur-lehrkraft" }, h("summary", null, icon("lock"), h("span", null, "Nur für Lehrkräfte: " + a.h), icon("chevron")), sec));
      else out.append(sec);
    }
    // Der Satz "Unterstrichene Begriffe antippen" gilt nur, wenn im sichtbaren Text welche stehen (Kurz lesen: ausserhalb von "Mehr dazu")
    if (hilfeText && !$$(".gl", out).some((g) => !g.closest("details.mehr:not(.immer-offen)"))) hilfeText.textContent = leseHilfe(lesemodus, false);
    return out;
  }
  /** Checkliste "In 3 Schritten bei dir" (Use-Case-Seiten: seite.dreiSchritte). Haken sind nur zum Abhaken, nichts wird gespeichert. */
  function dreiSchritteBlock(schritte) {
    if (!schritte || !schritte.length) return null;
    const liste = h("ol", { class: "drei-schritte" }, schritte.map((t, i) => {
      const id = "ds-" + i;
      return h("li", null, h("input", { type: "checkbox", id }), h("label", { for: id }, h("span", { class: "nr", "aria-hidden": "true" }, String(i + 1)), h("span", { html: md(t) })));
    }));
    return h("section", { class: "block drei" }, h("h2", null, icon("list-checks"), anredeSeite("In 3 Schritten bei dir", "In 3 Schritten bei Ihnen")),
      h("div", { class: "flaeche pad" }, h("p", { class: "drei-lead" }, anredeSeite("Eine Checkliste für den Anfang. Hake ab, was du erledigt hast.", "Eine Checkliste für den Anfang. Haken Sie ab, was Sie erledigt haben.")), liste));
  }
  function weiterBlock(ids) {
    if (!ids || !ids.length) return null;
    return h("section", { class: "block" }, h("h2", null, icon("arrow"), "Weiter geht es"),
      h("div", { class: "weiter" }, ids.map((id) => { const s = INHALT.seiten[id]; return s ? h("a", { href: "#/" + id }, icon(s.symbol), s.titel) : null; })));
  }
  /** Statuschip in Klartext: bereit, viel los oder noch keine Verbindung (ohne Fachwoerter). */
  function statusSatz(d, fehl) {
    if (fehl >= 2) return "Der Rechner ist gerade nicht erreichbar. Die Seite versucht es weiter.";
    if (!d) return "Verbindung zum Rechner wird geprüft.";
    if (!d.frisch) return "Der Rechner liefert gerade keine frischen Messwerte.";
    const l = rechnerLage(d);
    const n = (k, e, m) => k + " " + (k === 1 ? e : m);
    if (l.zustand === "voll") return "Gerade viel los: " + (l.aktiv ? n(l.aktiv, "Frage läuft", "Fragen laufen") : "Fragen laufen") + (l.wartend ? ", " + l.wartend + " warten" : "") + ". Bei Chat und Dokumenten kann es dauern.";
    if (l.zustand === "vorbereiten") return "Das Sprachmodell wird vorbereitet.";
    if (l.zustand === "rechnet") return "Der Rechner rechnet gerade" + (l.aktiv ? " an " + n(l.aktiv, "Frage", "Fragen") : "") + ". Neue Fragen können einen Moment warten müssen.";
    return "Der Rechner ist bereit und frei.";
  }
  function zuAbschnitt(id) {
    const z = document.getElementById(id);
    if (!z) return;
    const dd = z.closest("details"); if (dd) dd.open = true;           // Abschnitte unter "Weitere Wege" erst aufklappen
    const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    z.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" });
    const k = $("h2", z); if (k) { k.setAttribute("tabindex", "-1"); k.focus({ preventScroll: true }); }
  }
  /** Karte: Kopfzeile (Kicker), Titel, ein Satz und der Fuss mit Angabe, Balken und Knopf. Der Fuss liegt unten, damit Knoepfe und Balken
      in einer Zeile stehen. o: { symbol, kicker, titel, text, meta, balken (0 bis 100), balkenLabel, href, knopf, extern, fertig, fuss, klasse, dataset } */
  function karte(o) {
    const fuss = [];
    if (o.meta) fuss.push(h("p", { class: "karte-meta" }, o.meta));
    if (o.balken != null) {
      const i = h("i"); i.style.width = o.balken + "%";
      fuss.push(h("div", { class: "pf-balken", role: "progressbar", "aria-label": o.balkenLabel || "Fortschritt", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(o.balken) }, i));
    }
    if (o.fuss) fuss.push(...[].concat(o.fuss));
    if (o.fertig) fuss.push(h("p", { class: "pfad-fertig" }, icon("check"), "Pfad geschafft"));
    else if (o.href) fuss.push(h("a", { class: "btn primary klein", href: o.href, rel: o.extern ? "noopener noreferrer" : null, target: o.extern ? "_blank" : null, onclick: o.onclick || null }, o.knopf || "Öffnen", icon(o.extern ? "external-link" : "chevron")));
    return h("article", { class: "karte" + (o.klasse ? " " + o.klasse : ""), dataset: o.dataset || null },
      h("p", { class: "karte-kicker" }, o.symbol ? icon(o.symbol) : null, h("span", null, o.kicker || "")),
      h("h3", { class: "karte-titel" }, o.titel),
      h("p", { class: "karte-text" }, o.text || ""),
      h("div", { class: "karte-fuss" }, fuss));
  }
  /** Karte zu einer Seite des Labors (opt: { satz, h, kicker, knopf }). */
  function seitenKarte(id, opt) {
    const sd = INHALT.seiten[id], o = opt || {};
    const gel = gelesen.has(id);
    return karte({ symbol: sd.symbol, kicker: o.kicker || (sd.typ === "labor" ? "Labor" : sd.widget || sd.demo ? "Zum Ausprobieren" : "Lektion"),
      titel: o.h || sd.nav || sd.titel, text: o.satz || ersterSatz(sd.kurz || "", 100),
      meta: zeitFeld(id, "", gel ? () => ", gelesen" : null), href: adresse(id, pfadQuery(o.pfad)), knopf: o.knopf || (gel ? "Noch einmal ansehen" : "Öffnen"), dataset: { seite: id } });
  }
  /** Raster der Labore (INHALT.experimente, content-experimente.js). max begrenzt die Anzahl, gruppe wählt "denken" oder "sinne" (leer: alle).
   *  Der Start der Rolle Schule zeigt nur die Gruppe "denken" (Labore ohne Kamera und Mikrofon), die Seite "Experimente" beide Gruppen. */
  function experimenteRaster(max, gruppe) {
    const liste = (INHALT.experimente || []).filter((e) => gibt(e.id) && (!gruppe || (e.gruppe || "denken") === gruppe)).slice(0, max || 99);
    return h("div", { class: "karten karten-3 experimente" }, liste.map((e) => karte({ symbol: e.symbol, kicker: e.hinweis || "Labor", titel: e.titel, text: e.satz,
      meta: zeitFeld(e.id), href: adresse(e.id), knopf: "Starten", dataset: { seite: e.id } })));
  }
  /** Seite "Experimente": zwei Gruppen mit Überschrift, je ein Raster. Die Gruppe mit Kamera und Mikrofon nennt den Altershinweis. */
  function experimenteGruppen() {
    const wrap = h("div", { class: "experiment-gruppen" }, ohneKameraSchalter("experiment-filter"));
    const filtern = () => { for (const sec of $$("section[id^=experimente-]", wrap)) sec.hidden = ohneKamera && sec.id === "experimente-sinne"; };
    document.addEventListener("kl-ohne-kamera", filtern);
    montiert.push({ destroy: () => document.removeEventListener("kl-ohne-kamera", filtern) });
    for (const g of INHALT.experimentGruppen || [{ id: "denken", h: "Experimente", symbol: "flask-conical", satz: "" }]) {
      const raster = experimenteRaster(0, g.id);
      if (!raster.children.length) continue;
      wrap.append(h("section", { class: "block", id: "experimente-" + g.id }, h("h2", null, icon(g.symbol), g.h), g.satz ? h("p", { class: "lead" }, g.satz) : null,
        g.id === "sinne" && INHALT.alterHinweis ? h("div", { class: "hinweis" }, icon("users"), h("p", null, h("strong", null, "Ab wann? "), INHALT.alterHinweis)) : null, raster));
    }
    filtern();
    return wrap;
  }
  /** Schrittliste eines Pfades mit Haken (Pfadkarte und Startseite mit Rolle); aktuell: Seiten-ID des naechsten offenen Schritts, wird markiert.
      umschalten: Der Haken ist ein Knopf (aria-pressed), antippen nimmt ihn zurueck bzw. setzt ihn ("Mein Pfad"). */
  function pfadSchrittListe(p, aktuell, umschalten) {
    return h("ol", { class: "pfad-seiten" + (umschalten ? " mit-knopf" : "") }, p.ids.map((id) => {
      const sd = INHALT.seiten[id];
      const gel = gelesen.has(id);
      const titel = sd.nav || sd.titel;
      const haken = h("span", { class: "pfad-haken" + (gel ? " an" : ""), "aria-hidden": "true" }, gel ? icon("check") : null);
      const text = h("span", null, titel, imSchulweg(id) ? [" ", h("small", { class: "kam" }, kameraHinweis)] : null);
      const linkAttr = { href: adresse(id, pfadQuery(p.id)), "aria-current": id === aktuell ? "step" : null, class: id === aktuell ? "pfad-jetzt" : null };
      if (umschalten) {
        return h("li", null,
          h("button", { type: "button", class: "pfad-haken-knopf", "aria-pressed": String(gel), "aria-label": titel + " erledigt", dataset: { seite: id }, onclick: () => pfadHakenUmschalten(id) }, haken),
          h("a", linkAttr, text));
      }
      return h("li", null, h("a", linkAttr, haken, text, gel ? h("span", { class: "sr-nur" }, " (gelesen)") : null));
    }));
  }
  /** Haken in "Mein Pfad" setzen oder zuruecknehmen; Block und Menue folgen, der Fokus bleibt auf dem Haken. */
  function pfadHakenUmschalten(id) {
    if (gelesen.has(id)) gelesenZurueck(id); else gelesenMerken(id);
    meinPfadErneuern(id);
  }
  function meinPfadErneuern(fokusId) {
    const alt = $("#mein-pfad"), w = aktiverWeg(), rp = w && rollenPfad(w);
    if (!alt || !rp) return;
    const neu = pfadKopfBlock(rp, $$("details.kapitel", alt).map((d) => d.open));
    alt.replaceWith(neu);
    const b = fokusId && $('.pfad-haken-knopf[data-seite="' + fokusId + '"]', neu);
    if (b) b.focus();
  }
  /** Wo steht Seite id im Pfad p: Kapitelnummer (ki), Kapitel (k), Schritt im Kapitel (si) und ob es der letzte Schritt des Kapitels bzw. des Pfades ist. */
  function kapitelStand(p, id) {
    const ki = p.kap.findIndex((k) => k.ids.includes(id));
    if (ki < 0) return null;
    const k = p.kap[ki], si = k.ids.indexOf(id);
    return { ki, k, si, letzterImKap: si === k.ids.length - 1, letztesKap: ki === p.kap.length - 1 };
  }
  /** "Kapitel 2 von 4 · Schritt 3 von 5" (bei nur einem Kapitel ohne den Kapitelteil). */
  function kapitelText(p, id) {
    const st = kapitelStand(p, id);
    return (p.kap.length > 1 ? "Kapitel " + (st.ki + 1) + " von " + p.kap.length + " · " : "") + "Schritt " + (st.si + 1) + " von " + st.k.ids.length;
  }
  /** Startseite: "Schritt 4 von 9 · Kapitel 2 von 3", gezaehlt im ganzen Pfad (dieselbe Zahl wie "Mein Pfad 3 von 9 Schritten"), bei nur einem Kapitel ohne den Kapitelteil. */
  function pfadSchrittText(p, id) {
    const st = kapitelStand(p, id);
    return "Schritt " + (p.ids.indexOf(id) + 1) + " von " + p.ids.length + (p.kap.length > 1 ? " · Kapitel " + (st.ki + 1) + " von " + p.kap.length : "");
  }
  /** Kapitel als aufklappbare Liste mit Haken und EINER Zeitangabe je Kapitel (zeitText); das Kapitel mit dem naechsten Schritt ist offen, die anderen zu. */
  function kapitelListe(p, aktuell, offen) {
    if (p.kap.length < 2) return pfadSchrittListe(p, aktuell, true);
    const ki = Math.max(0, p.kap.findIndex((k) => k.ids.includes(aktuell)));
    return h("div", { class: "kapitel-liste" }, p.kap.map((k, i) => {
      const n = k.ids.filter((id) => gelesen.has(id)).length;
      const fertig = n === k.ids.length;
      const d = h("details", { class: "kapitel" + (fertig ? " fertig" : ""), dataset: { kapitel: String(i + 1) } },
        h("summary", null, h("span", { class: "pfad-haken" + (fertig ? " an" : ""), "aria-hidden": "true" }, fertig ? icon("check") : null),
          h("span", { class: "kapitel-name" }, h("b", null, "Kapitel " + (i + 1) + ": " + k.name),
            h("small", null, n + " von " + k.ids.length + " · ", rechenFeld(() => zeitText(k.ids))), fertig ? h("span", { class: "sr-nur" }, " (geschafft)") : null), icon("chevron")),
        pfadSchrittListe({ id: p.id, ids: k.ids }, aktuell, true));
      d.open = offen ? !!offen[i] : i === ki;
      return d;
    }));
  }
  /** Startseite mit Rolle, ganz oben: ein grosser Knopf "Weiter: Titel" mit Kapitel und Schritt (ohne Fortschritt "Mit Schritt 1 starten") und darunter die Kapitel des Rollenpfades. */
  function pfadKopfBlock(rp, offen) {
    const m = rp.ids.length;
    const n = rp.ids.filter((id) => gelesen.has(id)).length;
    const next = pfadNaechste(rp);
    const gestartet = n > 0 || !!(zuletzt && rp.ids.includes(zuletzt.id));
    const sd = next && INHALT.seiten[next];
    const weiter = !next ? pfadWeiter(rp)[0] : null;
    const knopf = !next
      ? h("a", { class: "pfad-start pfad-fertig-knopf", href: weiter ? weiter.href : adresse("pfad-geschafft", pfadQuery(rp.id)), dataset: { fertig: "1" } }, icon("check"),
          h("span", { class: "pfad-start-text" }, h("b", null, weiter ? weiter.titel : "Pfad geschafft"),
            h("small", null, "„" + rp.name + "“ ist geschafft" + (weiter && weiter.satz ? ". " + weiter.satz : ""))), icon("arrow-right"))
      : h("a", { class: "pfad-start", href: adresse(next, pfadQuery(rp.id)), dataset: { schritt: String(rp.ids.indexOf(next) + 1) } }, icon("route"),
          h("span", { class: "pfad-start-text" },
            h("b", null, gestartet ? "Weiter: " + (sd.nav || sd.titel) : "Mit Schritt 1 starten"),
            h("small", null, gestartet ? pfadSchrittText(rp, next) + " · " + rp.name : (sd.nav || sd.titel) + " · " + pfadSchrittText(rp, next) + " · " + rp.name)), icon("arrow-right"));
    const fertigLinks = next ? null : h("p", { class: "pfad-fertig-links" },
      h("a", { class: "textlink", href: adresse("pfad-geschafft", pfadQuery(rp.id)) }, icon("book-open"), "Rückblick und Merkblatt"),
      h("a", { class: "textlink", href: adresse(rp.ids[0], pfadQuery(rp.id)) }, icon("refresh-cw"), "Pfad noch einmal von vorn"));
    return h("section", { class: "block mein-pfad-block", id: "mein-pfad", "aria-label": "Mein Pfad" }, knopf, fertigLinks,
      h("div", { class: "pfad-kopf-liste" }, h("h2", null, "Mein Pfad", h("small", null, n + " von " + m + (m === 1 ? " Schritt" : " Schritten"))), kapitelListe(rp, next || rp.ids[0], offen)));
  }
  /** "Direkt zu": die drei Einstiege der Rolle (INHALT.menue.einstiege) als Kacheln, gleiche Optik wie die Kacheln von "Alle Bereiche". */
  function direktBlock(w) {
    const liste = einstiegeFuer(w).slice(0, 3);
    if (!liste.length) return null;
    return h("section", { class: "block direkt", id: "direkt" }, h("h2", null, "Direkt zu"),
      h("div", { class: "direkt-raster" }, liste.map((e) => h("a", { class: "bereich-kachel", href: adresse(e.id), dataset: { seite: e.id } },
        h("span", { class: "bk-icon", "aria-hidden": "true" }, icon(INHALT.seiten[e.id].symbol)),
        h("span", { class: "bk-text" }, h("b", null, e.titel), e.satz ? h("small", null, e.satz) : null), icon("chevron")))));
  }
  /** Karte eines Lernpfades: Stufe oder Rolle, Umfang, Fortschritt, "Weiter" und die Seitenliste. */
  function pfadKarte(p) {
    const n = p.ids.filter((id) => gelesen.has(id)).length;
    const next = pfadNaechste(p);
    const anteil = Math.round(n / p.ids.length * 100);
    const tag = p.stufe ? "Stufe " + p.stufe + " von 4" : (WEGE[p.rolle] ? WEGE[p.rolle].name : "Pfad");
    const liste = pfadSchrittListe(p);
    const k = karte({ kicker: tag, titel: p.name, text: p.kurz, meta: zeitFeld(p.ids, p.ids.length + " Schritte, ", () => ", " + n + " gelesen"),
      balken: anteil, balkenLabel: "Fortschritt im Pfad " + p.name, href: next ? adresse(next, pfadQuery(p.id)) : null, knopf: n ? "Weiter im Pfad" : "Pfad starten", fertig: !next, dataset: { pfad: p.id }, klasse: "pfad-karte" });
    k.append(h("details", { class: "pfad-liste" }, h("summary", null, icon("chevron"), "Alle " + p.ids.length + " Schritte"), liste));
    return k;
  }
  /** "Weiter, wo du aufgehört hast": nur wenn schon etwas gelesen oder geöffnet wurde. */
  function weiterKarte() {
    const f = fortschritt();
    if (!f.n && !(zuletzt && zaehlbar(zuletzt.id))) return null;
    const ziel = weiterZiel();
    const sd = ziel && INHALT.seiten[ziel.id];
    const pf = ziel && ziel.pfad ? ziel.pfad : null;                                            // Pfad, in dem es weitergeht: der Link behaelt ?pfad=, die Leiste zaehlt dessen Schritte
    const text = !ziel ? "Du hast alle Seiten gelesen. Stöbere in den Pfaden oder wiederhole ein Quiz."
      : ziel.art === "zuletzt" ? "Du warst zuletzt bei „" + sd.titel + "“" + (pf ? " im Pfad „" + pf.name + "“." : ".")
      : ziel.art === "pfad" ? "Als Nächstes im Pfad „" + ziel.pfad.name + "“: " + sd.titel + "."
      : "Noch nicht gelesen: " + sd.titel + ".";
    const loeschen = h("button", { type: "button", class: "btn klein fs-loeschen", onclick: (e) => {
      const b = e.currentTarget;
      if (b.dataset.sicher) { fortschrittLoeschen(); return; }
      b.dataset.sicher = "1"; b.replaceChildren(icon("trash-2"), "Wirklich löschen? Noch einmal " + geste("klicken", "tippen"));
    } }, icon("trash-2"), "Fortschritt löschen");
    return h("section", { class: "block weiter-karte", id: "weiter" },
      h("div", { class: "weiter-in" },
        h("div", { class: "weiter-text" }, h("h2", null, icon("play"), "Weiter, wo du aufgehört hast"), h("p", null, text), pf ? pfadFortschrittLeiste(pf) : fortschrittLeiste()),
        ziel ? h("a", { class: "btn primary", href: adresse(ziel.id, pf ? pfadQuery(pf.id) : ""), onclick: () => { if (ziel.art === "zuletzt" && zuletzt) scrollZiel = { id: ziel.id, y: zuletzt.y }; } }, "Weiter lesen", icon("chevron")) : null),
      h("p", { class: "weiter-fuss" }, merken ? "Dein Fortschritt liegt nur in deinem Browser. " : "Dein Fortschritt gilt nur, solange diese Seite offen ist. ",
        merken ? null : h("button", { type: "button", class: "textlink", onclick: () => merkenSetzen(true) }, icon("save"), "In diesem Browser merken"), " ", loeschen));
  }
  /** Karte "Klassenlink": oeffnet die Seite im Schulweg, ohne dass auf dem Geraet etwas gespeichert wird. */
  function klassenLinkKarte() {
    const url = location.origin + "/?weg=schule";
    const feld = h("input", { type: "text", readonly: true, value: url, class: "klassenlink", "aria-label": "Klassenlink" });
    const status = h("span", { class: "klassenlink-status", role: "status" });
    const kopieren = async () => {
      try { await navigator.clipboard.writeText(url); status.textContent = "Link kopiert."; }
      catch (e) {
        feld.focus(); feld.select();
        try { document.execCommand("copy"); status.textContent = "Link kopiert."; } catch (e2) { status.textContent = "Der Link ist markiert. Kopiere ihn mit Strg+C oder durch langes Tippen."; }
      }
    };
    return karte({ symbol: "link", kicker: "Für deine Klasse", titel: "Klassenlink", text: "Öffnet den Schulweg. Auf den Geräten wird nichts gespeichert.", klasse: "klassen-karte",
      fuss: [feld, h("button", { type: "button", class: "btn primary klein", onclick: kopieren }, icon("copy"), "Link kopieren"), status] });
  }
  /** Rollenwahl: ohne Rolle sechs Kacheln (freiwillig, keine Altersabfrage), mit Rolle nur eine Zeile "Rolle zurücksetzen" (das Ändern geht über das Rollenschild in der Kopfzeile). */
  function wegBlock() {
    const aktiv = aktiverWeg();
    if (aktiv) {
      return h("section", { class: "block weg-wahl weg-gewaehlt", id: "weg" },
        h("p", { class: "weg-fuss" }, h("span", null, an("Deine Rolle: ", "Ihre Rolle: "), h("b", null, WEGE[aktiv].titel)),
          h("button", { type: "button", class: "textlink", onclick: () => wegWaehlen(null) }, wegUrl ? "Rolle aus dem Link ignorieren" : "Rolle zurücksetzen"),
          wegUrl ? h("span", null, "Diese Rolle kommt aus dem Link und wird nicht gespeichert.") : null));
    }
    const kacheln = Object.entries(WEGE).map(([k, w]) => h("button", { type: "button", class: "weg-kachel", "aria-pressed": "false", dataset: { weg: k },
      onclick: () => wegWaehlen(k) },
      h("span", { class: "weg-ic", "aria-hidden": "true" }, icon(w.symbol)), h("span", { class: "weg-text" }, h("b", null, w.titel), h("span", null, w.satz))));
    return h("section", { class: "block weg-wahl", id: "weg" },
      h("h2", null, icon("compass"), "Wofür bist du hier?"),
      h("p", { class: "start-lead" }, an("Freiwillig. Die Rolle ordnet nur diese Seite und gilt in diesem Tab.", "Freiwillig. Die Rolle ordnet nur diese Seite und gilt in diesem Tab.")),
      h("div", { class: "weg-kacheln karten karten-3" }, kacheln));
  }
  /** Bloecke der Startseite je Rolle (INHALT.startRollen). */
  function startBlock(name, w, R, seite) {
    const kopf = (symbol, text, id) => h("h2", { id: id || null }, icon(symbol), text);
    if (name === "experimente") {
      return h("section", { class: "block", id: "experimente" }, kopf("flask-conical", "Zum Ausprobieren"), experimenteRaster(6, "denken"),
        h("p", { class: "weg-fuss" }, h("a", { class: "textlink", href: "/experimente" }, "Alle Experimente", icon("chevron")),
          h("span", null, "Labore mit Kamera findest du unter „Alle Bereiche“. Im Unterricht brauchst du sie nicht.")));
    }
    if (name === "oberstufe") {
      const O = R.oberstufe || {}, pf = pfadeListe().find((q) => q.id === O.pfad);
      if (!pf) return null;
      return h("section", { class: "block", id: "oberstufe" }, kopf("sigma", O.titel || pf.name),
        h("div", { class: "karten" }, pfadKarte(Object.assign({}, pf, { name: O.titel || pf.name, kurz: O.satz || pf.kurz }))));
    }
    if (name === "empfohlen") {
      const kand = (R.empfohlen || []).filter((e) => gibt(e.id) && zaehlbar(e.id));
      const pfadIds = ((pfadeListe().find((q) => q.rolle === R.pfad) || {}).ids) || [];      // gleiche Zaehlung wie "Schritt n von m" am Seitenende
      const wahl = [...kand.filter((e) => !gelesen.has(e.id)), ...kand.filter((e) => gelesen.has(e.id))].slice(0, 3);
      return h("section", { class: "block", id: "empfohlen" }, kopf("sparkles", "Empfohlen für dich"),
        h("div", { class: "karten karten-3" }, wahl.map((e) => seitenKarte(e.id, { satz: e.satz, h: e.h,
          kicker: R.pfad && pfadIds.includes(e.id) ? "Schritt " + (pfadIds.indexOf(e.id) + 1) + " von " + pfadIds.length : (/^uc-/.test(e.id) ? "Anwendungsfall" : null),
          pfad: R.pfad && pfadIds.includes(e.id) ? (pfadeListe().find((q) => q.rolle === R.pfad) || {}).id : null }))));
    }
    if (name === "morgen") {
      const kand = (R.morgen || []).filter((e) => gibt(e.id));
      return h("section", { class: "block", id: "morgen" }, kopf("presentation", "Für morgen"),
        h("div", { class: "karten karten-3" }, [...kand.map((e) => seitenKarte(e.id, { satz: e.satz, kicker: e.id === "schule-lehrkraefte" ? "Handreichung" : e.id === "schule-schulleitung" ? "Für die Schulleitung" : e.id === "elternabend" ? "Für Eltern" : /^medien-/.test(e.id) ? "Medienkompetenz" : "KI-Reihe" })), klassenLinkKarte()]));
    }
    if (name === "repo" && R.repo) {
      const r = R.repo;
      return h("section", { class: "block", id: "repo" }, h("div", { class: "karten" }, karte({ symbol: "link", kicker: "Quellcode", titel: r.titel, text: r.satz, href: r.href, knopf: r.knopf, extern: true, klasse: "karte-breit" })));
    }
    return null;
  }
  /* ------------------------------------------------------------ Schaufenster (Startseite ohne Rolle)
     Oben links ein echtes Mini-Erlebnis ohne Modellanfrage: das Punkte-Labor verkleinert. Ein neuer Punkt wandert durch zwei Gruppen von Beispielen, die fuenf
     naechsten Nachbarn stimmen ab (gleiches Verfahren wie das Labor auf der Seite "Maschinelles Lernen", gerechnet im Browser, nichts wird gesendet).
     Daneben die Live-Werte des Rechners aus der vorhandenen Status-API (KL.stats): Watt, Temperatur, Auslastung; fehlende Werte fallen weg.
     Die Bewegung laeuft von selbst, solange du nichts tust; sie hat einen Anhalten-Knopf, steht bei prefers-reduced-motion von Anfang an still
     und stoppt, sobald man den Punkt anfasst (Maus, Touch, Pfeiltasten) oder die Seite verdeckt ist. Ein Foto des Geraets gibt es im Repo nicht
     (nur KI-Bilder und Bildschirmfotos), darum bleibt der Platz leer statt mit einem erfundenen Bild gefuellt. */
  const SF_B = 320, SF_H = 170, SF_K = 5;
  function sfPunkte() {
    let a = 7;
    const zufall = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const streu = () => (zufall() + zufall() + zufall() - 1.5) * 2;           // grob normalverteilt um 0, Spanne -3..3
    const pts = [];
    for (let i = 0; i < 13; i++) pts.push({ c: 0, x: 104 + streu() * 36, y: 85 + streu() * 30 });
    for (let i = 0; i < 13; i++) pts.push({ c: 1, x: 216 + streu() * 36, y: 85 + streu() * 30 });
    for (const p of pts) { p.x = Math.min(SF_B - 14, Math.max(14, p.x)); p.y = Math.min(SF_H - 14, Math.max(14, p.y)); }
    return pts;
  }
  const sfAbstimmen = (pts, x, y) => {
    const nah = pts.map((p) => ({ p, d: (p.x - x) ** 2 + (p.y - y) ** 2 })).sort((u, v) => u.d - v.d).slice(0, SF_K);
    const blau = nah.filter((n) => n.p.c === 0).length;
    return { nah, blau, orange: SF_K - blau, sieger: blau > SF_K - blau ? 0 : 1 };
  };
  function schaufenster(chip) {
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); return e; };
    const pts = sfPunkte();
    const svg = el("svg", { viewBox: "0 0 " + SF_B + " " + SF_H, class: "sf-feld", role: "application", tabindex: "0",
      "aria-label": "Punkte-Labor, verkleinert. Der Ring ist ein neuer Punkt. Mit den Pfeiltasten verschieben, dann ändert sich die Abstimmung der fünf nächsten Nachbarn." });
    const linien = el("g", { class: "sf-linien", "aria-hidden": "true" });
    const marken = el("g", { "aria-hidden": "true" });
    const punktForm = (p) => {
      const e = p.c === 0 ? el("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 6, class: "sf-p sf-p0" }) : el("rect", { x: (p.x - 5.5).toFixed(1), y: (p.y - 5.5).toFixed(1), width: 11, height: 11, rx: 1.5, class: "sf-p sf-p1" });
      p.el = e; return e;
    };
    marken.append(...pts.map(punktForm));
    const ring = el("g", { class: "sf-neu", "aria-hidden": "true" });
    const ringKreis = el("circle", { r: 11, class: "sf-ring" });
    ring.append(ringKreis, el("circle", { r: 2.5, class: "sf-ring-kern" }));
    svg.append(linien, marken, ring);
    const satz = h("p", { class: "sf-satz", "aria-live": "off" });
    let x = 160, y = 85, lauf = !matchMedia("(prefers-reduced-motion: reduce)").matches, zeit = 0, letzte = "", handlauf = false, raf = 0;
    if (!lauf) { x = 138; y = 80; }
    const zeigen = () => {
      const a = sfAbstimmen(pts, x, y);
      ring.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
      ringKreis.setAttribute("class", "sf-ring sf-ring" + a.sieger);
      const nahSet = new Set(a.nah.map((n) => n.p));
      for (const p of pts) p.el.classList.toggle("nah", nahSet.has(p));
      linien.replaceChildren(...a.nah.map((n) => el("line", { x1: x.toFixed(1), y1: y.toFixed(1), x2: n.p.x.toFixed(1), y2: n.p.y.toFixed(1) })));
      const text = a.sieger === 0
        ? "Der neue Punkt wird blau eingeordnet: " + a.blau + " von " + SF_K + " Nachbarn sind blaue Kreise."
        : "Der neue Punkt wird orange eingeordnet: " + a.orange + " von " + SF_K + " Nachbarn sind orange Quadrate.";
      if (text !== letzte) { letzte = text; satz.textContent = text; }
    };
    const knopfText = h("span", null, "Anhalten");
    const knopfIc = h("span", { class: "sf-ic", "aria-hidden": "true" }, icon("square"));
    const knopf = h("button", { type: "button", class: "btn klein sf-knopf", "aria-pressed": "false", onclick: () => { if (lauf) stopp(); else starten(); } }, knopfIc, knopfText);
    const knopfSync = () => { knopfText.textContent = lauf ? "Anhalten" : "Weiterlaufen lassen"; knopfIc.replaceChildren(icon(lauf ? "square" : "play")); knopf.setAttribute("aria-pressed", String(!lauf)); satz.setAttribute("aria-live", lauf ? "off" : "polite"); };
    const takt = (t) => {
      if (!lauf) return;
      if (!svg.isConnected) { lauf = false; return; }
      const z = t / 1000;
      x = 160 + 100 * Math.sin(z * 0.42); y = 85 + 40 * Math.sin(z * 0.67 + 1);
      if (t - zeit > 60) { zeit = t; zeigen(); }
      raf = requestAnimationFrame(takt);
    };
    function starten() { lauf = true; knopfSync(); cancelAnimationFrame(raf); raf = requestAnimationFrame(takt); }
    function stopp() { lauf = false; cancelAnimationFrame(raf); raf = 0; knopfSync(); }
    // Anfassen: Maus oder Touch ziehen den Ring, Pfeiltasten schieben ihn; beides haelt die Bewegung an
    const aufFeld = (e) => { const m = svg.getScreenCTM(); if (!m) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); x = Math.min(SF_B - 8, Math.max(8, q.x)); y = Math.min(SF_H - 8, Math.max(8, q.y)); zeigen(); };
    svg.addEventListener("pointerdown", (e) => { stopp(); handlauf = true; try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ohne Capture reicht move */ } aufFeld(e); });
    svg.addEventListener("pointermove", (e) => { if (handlauf) aufFeld(e); });
    svg.addEventListener("pointerup", () => { handlauf = false; });
    svg.addEventListener("pointercancel", () => { handlauf = false; });
    svg.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
      if (!d) return;
      e.preventDefault(); stopp();
      x = Math.min(SF_B - 8, Math.max(8, x + d[0])); y = Math.min(SF_H - 8, Math.max(8, y + d[1])); zeigen();
    });
    const verdeckt = () => { if (document.hidden && lauf) stopp(); };
    document.addEventListener("visibilitychange", verdeckt);
    const lab = h("div", { class: "flaeche pad sf-lab" },
      h("h2", { id: "sf-titel" }, icon("chart-scatter"), "Zu wem gehört der Punkt?"),
      h("p", { class: "sf-lead" }, "Fünf Beispiele stimmen ab, so ordnen einfache KI-Systeme Neues ein. Dieses Beispiel rechnet in deinem Browser."),
      svg, satz,
      h("div", { class: "sf-fuss" }, knopf, h("a", { class: "textlink", href: adresse("ml") }, "Im Punkte-Labor selbst Punkte setzen", icon("chevron"))));
    // Live-Werte: nur was der Rechner meldet (Leistung, Temperatur, Auslastung); fehlende Werte werden weggelassen
    const WERTE = [["power_w", "zap", "Leistung", "W", 1], ["temp_c", "thermometer", "Temperatur", "°C", 0], ["gpu_pct", "gauge", "Auslastung", "%", 0]];
    const werte = h("dl", { class: "sf-werte" });
    const zahl = (v, nk) => Number(v).toLocaleString("de-DE", { minimumFractionDigits: nk, maximumFractionDigits: nk });
    const werteZeigen = (d) => {
      const da = d && d.frisch ? WERTE.filter(([k]) => typeof d[k] === "number" && isFinite(d[k])) : [];
      werte.hidden = !da.length;
      werte.replaceChildren(...da.map(([k, ic, name, einheit, nk]) => h("div", { class: "sf-wert" },
        h("dt", null, icon(ic), name), h("dd", null, h("b", null, zahl(d[k], nk)), " " + einheit))));
    };
    werteZeigen(null);
    montiert.push({ destroy: stats.on(werteZeigen) });
    const bild = chipBild("cb-gross");
    montiert.push({ destroy: stats.on(bild.setzen) });
    const rechner = h("div", { class: "sf-rechner" },
      h("h2", { id: "sf-rechner" }, icon("cpu"), "Die Sprachmodelle rechnen auf einem Jetson im Labor."),
      h("p", { class: "sf-lead" }, "Das meldet der Rechner gerade. Je mehr Felder leuchten, desto mehr rechnet er."),
      bild.el, h("p", { class: "cb-legende" }, "Orange: 6 Prozessorkerne. Grün: Grafikchip, je Feld 32 Rechenkerne. Blau: Speicher."),
      werte, chip,
      h("a", { class: "textlink", href: adresse("hardware") }, "Mehr zum Rechner", icon("chevron")));
    zeigen(); knopfSync();
    if (lauf) raf = requestAnimationFrame(takt);
    montiert.push({ destroy() { lauf = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", verdeckt); } });
    return h("section", { class: "block schaufenster", id: "schaufenster", "aria-label": "Schaufenster" }, lab, rechner);
  }
  function startSeite(seite) {
    const w = aktiverWeg();
    const R = (INHALT.startRollen || {})[w || "ohne"] || {};
    const punkt = h("span", { class: "punkt laedt" });
    const stand = h("span", { class: "statuschip-text" }, statusSatz(null, 0));
    const chip = h("div", { class: "statuschip glas", role: "status" }, punkt, stand);
    montiert.push({ destroy: stats.zustandOn((d, fehl) => { punktSetzen(punkt, rechnerArt(d, fehl)); stand.textContent = statusSatz(d, fehl); }) });
    const zuWeitere = (anker) => (e) => { e.preventDefault(); zuAbschnitt(anker); };
    /* Zwei klare Teile (Entscheidung 07.12.2026): "Lernpfade" ist die Fuehrung (ohne Rolle hoechstens vier Einstiegspfade, mit Rolle die weiteren Pfade der Rolle, alles
       Uebrige zugeklappt darunter, auch die Stufenpfade), "Bibliothek" sind die Bereiche, zugeklappt mit Seitenzahl. */
    const pfade = pfadeListe();
    const rp = w ? rollenPfad(w) : null;                                                    // der Pfad der Rolle steht oben als "Mein Pfad", nicht noch einmal als Karte
    const vornZuerst = (p) => (w && (p.vorn || []).includes(w) ? 0 : 1);                    // Pfade mit vorn: [Weg] stehen beim aktiven Weg zuerst
    const einstiegPf = w
      ? pfade.filter((p) => (p.rolle === w || (p.vorn || []).includes(w)) && (!rp || p.id !== rp.id)).map((p, i) => [p, i]).sort((a, b) => vornZuerst(a[0]) - vornZuerst(b[0]) || a[1] - b[1]).map(([p]) => p)
      : (INHALT.startPfade || []).map((id) => pfade.find((p) => p.id === id)).filter(Boolean).slice(0, 4);
    const weiterePf = pfade.filter((p) => !einstiegPf.includes(p) && !(rp && p.id === rp.id));
    const stufen = weiterePf.filter((p) => p.stufe), sonstige = weiterePf.filter((p) => !p.stufe);
    const ANKER = { "neu-hier": "anfangen", beruf: "entscheider" };                          // Ziele der Einstiegskarten und des Menues
    const pfadKarten = (liste) => h("div", { class: "karten karten-2" }, liste.map((p) => { const k = pfadKarte(p); if (ANKER[p.id]) k.id = ANKER[p.id]; return k; }));
    const sPfade = !einstiegPf.length && !weiterePf.length ? null : h("section", { class: "block", id: "lernpfade" }, h("h2", null, icon("route"), "Lernpfade"),
      einstiegPf.length ? [h("p", { class: "start-lead" }, w ? an("Weitere Pfade für deine Rolle.", "Weitere Pfade für Ihre Rolle.") : an("Ein Pfad führt Schritt für Schritt durch ein Thema. Such dir einen aus.", "Ein Pfad führt Schritt für Schritt durch ein Thema. Suchen Sie sich einen aus.")), pfadKarten(einstiegPf)] : null,
      weiterePf.length ? h("details", { class: "pfade-rollen", id: "pfade-rollen" }, h("summary", null, icon("chevron"), h("span", null, einstiegPf.length || w ? "Weitere Pfade" : "Alle Pfade"), h("small", null, weiterePf.length + " Pfade, nach Stufe und Rolle")),
        stufen.length ? [h("h3", { class: "pfad-gruppe" }, "Nach Stufe: Verstehen, Anwenden, Erstellen, Bewerten"), pfadKarten(stufen)] : null,
        sonstige.length ? [h("h3", { class: "pfad-gruppe" }, "Nach Rolle und Thema"), pfadKarten(sonstige)] : null) : null);
    /* Alle Bereiche: in vier Gruppen statt dreizehn gleicher Karten; jede Kachel ist ein Link (kein eigener Knopf je Kachel). */
    const CLUSTER = [["Zum Einstieg", ["KI im Alltag in 15 Minuten", "Grundlagen", "Experimente"]],
      ["Verstehen und ausprobieren", ["Sehen", "Sprache", "Wissen und RAG", "Agenten", "Daten und Prognosen"]],
      ["Im Betrieb", ["KI im Betrieb", "Business-Use-Cases", "Der Rechner dahinter"]],
      ["Schule und Familie", ["Für die Schule", "Medienkompetenz"]]];
    const bereichKachel = (g) => {
      const b = (seite.bereiche || {})[g.name] || {};
      const ziel = g.seiten[0];
      const satz = b.satz || (g.seiten.length === 1 ? ersterSatz(INHALT.seiten[ziel].kurz || "", 100) : g.seiten.slice(0, 3).map((id) => INHALT.seiten[id].nav || INHALT.seiten[id].titel).join(", "));
      return h("a", { class: "bereich-kachel", href: adresse(ziel), dataset: { bereich: g.name } },
        h("span", { class: "bk-icon", "aria-hidden": "true" }, icon(b.symbol || INHALT.seiten[ziel].symbol)),
        h("span", { class: "bk-text" }, h("b", null, g.name), h("small", null, satz)),
        h("span", { class: "bk-zahl" }, g.seiten.length + (g.seiten.length === 1 ? " Seite" : " Seiten")), icon("chevron"));
    };
    const alleGruppen = INHALT.gruppen.filter((g) => g.seiten.length && g.name !== "Start");
    const verteilt = new Set(CLUSTER.flatMap(([, n]) => n));
    const cluster = [...CLUSTER, ["Weiteres", alleGruppen.filter((g) => !verteilt.has(g.name)).map((g) => g.name)]]
      .map(([titel, namen]) => [titel, namen.map((n) => alleGruppen.find((g) => g.name === n)).filter(Boolean)]).filter(([, gs]) => gs.length);
    const nBereichSeiten = alleGruppen.reduce((n, g) => n + g.seiten.length, 0);
    const sBereiche = h("section", { class: "block", id: "bereiche" },
      h("details", { class: "weitere bibliothek", id: "bibliothek" },
        h("summary", null, icon("chevron"), h("span", null, "Bibliothek"), h("small", null, alleGruppen.length + " Bereiche, " + nBereichSeiten + " Seiten, ohne feste Reihenfolge")),
        h("div", { class: "weitere-in" }, cluster.map(([titel, gs]) => h("div", { class: "bereich-cluster" }, h("h3", { class: "pfad-gruppe" }, titel), h("div", { class: "bereich-raster" }, gs.map(bereichKachel)))))));
    const wegZeile = w ? wegBlock() : null;          // ohne Rolle stehen die Rollen schon in der Zeile oben (rollenZeile), nur mit Rolle gibt es "Weg aendern" unter "Direkt zu"
    const weitere = w ? null : h("details", { class: "weitere", id: "weitere" },
      h("summary", null, icon("chevron"), h("span", null, "Alle Pfade und Bereiche"), h("small", null, "Lernpfade und Bibliothek")),
      h("div", { class: "weitere-in" }, sPfade, sBereiche));
    const nbPfad = pfade.find((p) => p.id === "neu-hier"), bePfad = pfade.find((p) => p.id === "beruf");
    const einstiege = w || !nbPfad || !bePfad ? null : h("section", { class: "block einstiege", id: "einstiege" },
      h("div", { class: "karten karten-3" },
        karte({ symbol: "smile", kicker: "Einstieg", titel: "Neu hier?", text: "Drei Schritte, ohne Vorwissen.", meta: zeitFeld(nbPfad.ids), href: adresse(nbPfad.ids[0], pfadQuery(nbPfad.id)), knopf: "Hier anfangen" }),
        karte({ symbol: "briefcase", kicker: "Für Entscheider", titel: bePfad.name, text: "Was KI einem Betrieb bringt, in fünf Seiten, am Ende Ihre Entscheidung.", meta: zeitFeld(bePfad.ids), href: adresse(bePfad.ids[0], pfadQuery(bePfad.id)), knopf: "Pfad starten" }),
        karte({ symbol: "phone-call", kicker: "Schutz", titel: "Schutz vor Betrug am Telefon", text: "Falscher Anruf: auflegen, selbst zurückrufen, im Zweifel 110.", meta: zeitFeld("falscher-anruf"), href: adresse("falscher-anruf"), knopf: "Ansehen" })));
    // Ohne gewaehlte Rolle stehen die sechs Rollen direkt unter der Ueberschrift (auch wenn das Willkommens-Fenster fehlt oder zu ist)
    const rollenZeile = w ? null : h("section", { class: "block rollen-zeile", id: "rollen-zeile", "aria-label": "Rolle wählen" },
      h("p", { class: "rollen-lead" }, "Wofür bist du hier?", h("small", null, "Die Rolle gilt in diesem Tab.")),
      h("div", { class: "rollen-chips", role: "group", "aria-label": "Rolle wählen" }, Object.entries(WEGE).map(([k, wg]) =>
        h("button", { type: "button", class: "chip rollen-chip", dataset: { weg: k }, onclick: () => wegWaehlen(k) }, icon(wg.symbol), wg.titel))));
    const fuss = h("section", { class: "block start-fuss" },
      h("div", { class: "hinweis" }, icon("shield-check"), h("p", null, h("strong", null, "Ist das sicher? "), ersterSatz(seite.datenschutz), " ", h("a", { href: "/sicherheit-einfach" }, "Mehr dazu"))),
      h("div", { class: "hinweis" }, icon("users"), h("p", null, h("strong", null, "Ab wann? "), INHALT.alterHinweis || "Kamera, Mikro und Gesicht ab 16 Jahren, Jüngere nur mit Einverständnis der Eltern, kein Alterscheck.")),
      h("div", { class: "hinweis" }, icon("cpu"), h("p", null, h("strong", null, "Was ist ein Jetson? "), ersterSatz(seite.jetson), " ", h("a", { href: "/hardware" }, "Mehr zum Rechner"))));
    // Mit Rolle: Weiter-Knopf und Rollenpfad, "Direkt zu" (drei Einstiege), alles Uebrige in EINEM zugeklappten Block (Entscheidung 03.12.2026)
    const alleBlock = !w ? null : h("details", { class: "weitere alle-pfade", id: "alle-pfade" },
      h("summary", null, icon("chevron"), h("span", null, "Alle Pfade und Bereiche"), h("small", null, "Pfade, Bereiche, Hinweise")),
      h("div", { class: "weitere-in" }, weiterKarte(), ...(R.bloecke || []).map((b) => startBlock(b, w, R, seite)), sPfade, sBereiche, fuss));
    return h("div", { class: "seitenbreite breit start" + (w ? "" : " start-ohne") },
      hero({ ueber: w ? "KI-Labor · " + WEGE[w].name : "KI-Labor", titel: R.h1 || seite.titel, gross: true, ohneIcon: true,
        // Mit Rolle: nur der erste Satz und keine Abzeichen, damit Weiter und Direkt zu ohne Scrollen sichtbar sind (Entscheidung Navigation, 03.12.)
        // Ohne Rolle: die Rollenwahl steht direkt unter dem Einleitungssatz im Kopf (erster Bildschirm), die Abzeichen danach, das Schaufenster darunter
        ...(w ? { lead: ersterSatz(klar(R.satz || seite.kurz)) } : { leadMd: R.satz || seite.kurz, lead: klar(R.satz || seite.kurz) }),
        unten: w ? h("div", { class: "hero-aktionen" }, chip) : [rollenZeile, h("div", { class: "kennzahlen" }, kennzahl("badge-check", "Kostenlos"), kennzahl("user-check", "Ohne Anmeldung"))] }),
      w ? null : weiterKarte(),                      // Wiederkehrer: "Weiter, wo du aufgehoert hast" steht direkt unter dem Seitenkopf, nicht erst nach dem Schaufenster
      w ? null : schaufenster(chip),
      einstiege,
      rp ? pfadKopfBlock(rp) : null,
      w ? direktBlock(w) : null,
      w ? wegZeile : null,
      alleBlock,
      weitere,
      w ? null : fuss);
  }
  /** Sichtbarer Zurueck-Knopf auf Unterseiten: einen Schritt zurueck, wenn man von einer Seite des Labors kommt, sonst zur Startseite. */
  function zurueckZeile(pfadZeile) {
    const intern = !!(history.state && history.state.i > 0);
    return h("div", { class: "zurueck-zeile" + (pfadZeile ? " mit-pfad" : "") }, h("a", { class: "zurueck", href: "/", title: intern ? null : "Zurück zur Startseite", onclick: (e) => { if (history.state && history.state.i > 0) { e.preventDefault(); history.back(); } } },
      icon("arrow-left"), "Zurück"), pfadZeile || null);          // im Pfad steht die Pfadzeile (Text und Fortschrittsbalken) in derselben Zeile
  }
  /** Links zu Impressum und Datenschutzerklaerung (aus module.json), fuer die Seite "Ist das sicher?". */
  function rechtsBlock() {
    const q = window.KL.seite || {};
    const links = [["datenschutz_url", "Datenschutzerklärung", "shield-check"], ["impressum_url", "Impressum", "file-text"]]
      .filter(([k]) => /^https:\/\//.test(String(q[k] || "")));
    if (!links.length) return h("span");
    return h("section", { class: "block" }, h("h2", null, icon("scale"), "Die verbindlichen Texte"),
      h("div", { class: "weiter" }, links.map(([k, t, ic]) => h("a", { href: q[k], rel: "noopener" }, icon(ic), t))));
  }
  /* ------------------------------------------------------------ Fusszeile
     Der Server setzt Autor, Impressum, Datenschutz und den Hinweis zur Speicherung ein (app.py, _fuss_html). Hier kommen
     auf jeder Seite der Link auf "Lizenzen und Quellen" und die Pflichtangabe "Built with Llama" (Llama 3.2 Community
     License, Abschnitt 1.b.i) dazu. Fehlen Impressum oder Datenschutz im Server-Text, werden sie aus module.json ergaenzt. */
  function fussErgaenzen() {
    const fuss = $("#fuss");
    if (!fuss || $(".fuss-speicher", fuss)) return;
    const q = window.KL.seite || {};
    const pflicht = [["impressum_url", "Impressum"], ["datenschutz_url", "Datenschutz"]]
      .filter(([k]) => String(q[k] || "").startsWith("https://") && !$$("a", fuss).some((a) => a.getAttribute("href") === q[k]));
    const teile = [h("a", { href: "/lizenzen" }, "Lizenzen und Quellen")]
      .concat(pflicht.map(([k, t]) => h("a", { href: q[k] }, t)), h("span", { class: "fuss-llama" }, "Built with Llama"));
    if (!$(".fuss-lizenz", fuss)) fuss.append(h("p", { class: "fuss-lizenz" }, teile.flatMap((t, i) => (i ? [h("span", { "aria-hidden": "true" }, " · "), t] : [t]))));
    fuss.append(h("p", { class: "fuss-speicher" },
      h("a", { href: "/sicherheit-einfach#browser-eintraege", onclick: (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); navigiere({ id: "sicherheit-einfach", query: "" }); setTimeout(() => zuAbschnitt("browser-eintraege"), 60); } }, "Was im Browser gespeichert wird"),
      h("span", { "aria-hidden": "true" }, " · "),
      h("button", { type: "button", class: "textlink merken-schalter", role: "switch", "aria-checked": String(merken), title: "Merkt gelesene Seiten und die letzte Stelle in diesem Browser. Aus leert diese Einträge.", onclick: () => merkenSetzen(!merken) },
        "Fortschritt merken: ", h("span", { class: "merken-zustand" }, merken ? "an" : "aus"))));
  }
  /** Lesezeit fuer die Kopfzeile: nur der Wert zum gewaehlten Lesemodus ist sichtbar (CSS nach html[data-lesemodus]). */
  function lesezeitKopf(seite) {
    if (!(seite.abschnitte || []).length) return null;
    const lz = lesezeit(seite);
    if (unterrichtMinuten(seite, seite.id)) return h("span", { class: "lz-kopf", title: "Eine Unterrichtsstunde mit Einstieg, Erarbeitung, Sicherung und Reflexion" }, icon("clock"), zeitFeld(seite.id, "", null, "lz"));
    return h("span", { class: "lz-kopf", title: "Lesezeit: ca. " + lz.kompakt + " Min im kurzen Modus, ca. " + lz.ausfuehrlich + " Min im genauen Modus. Video, Quiz und ein Labor kommen dazu (siehe die Gesamtzeit)." },
      icon("clock"), zeitFeld(seite.id, "", null, "lz"));
  }
  /** Lernziele (Seitenfeld oder Ergaenzung in content-laien.js): eine Zeile, zum Aufklappen. */
  function lernzieleBlock(seite) {
    const z = seite.lernziele || (INHALT.lernzieleErgaenzung || {})[seite.id] || null;
    if (!z || !z.length) return null;
    return h("details", { class: "lernziele lz-kompakt", "aria-label": "Lernziele" }, h("summary", null, icon("target"), h("span", null, "Lernziele"), h("small", null, z.length === 1 ? "1 Punkt" : z.length + " Punkte"), icon("chevron")),
      h("ul", null, z.map((t) => h("li", null, t))));
  }
  /** "Kapitel 2 von 4 · Schritt 3 von 5" in zwei Spans (pf-kap, pf-schr), damit das Handy nur "Schritt 3 von 5" zeigen kann (ein Zaehler, eine Zeile). */
  function zaehlerSpans(text) {
    const teile = String(text).split(" · ");
    if (teile.length < 2) return h("span", { class: "pf-zaehler" }, h("span", { class: "pf-schr" }, text));
    return h("span", { class: "pf-zaehler" }, h("span", { class: "pf-kap" }, teile[0], " · "), h("span", { class: "pf-schr" }, teile.slice(1).join(" · ")));
  }
  /** Balken oben auf einer Seite im gewaehlten Pfad: "Pfad X, Kapitel 2 von 4 · Schritt 3 von 5" mit Fortschritt im Kapitel. */
  function pfadBalken(id) {
    const pf = pfadFuer(id);
    if (!pf) return null;
    const st = kapitelStand(pf, id);
    const anker = pf.rolle && pf.rolle === aktiverWeg() ? "mein-pfad" : "lernpfade";       // Pfad der gewählten Rolle: "Mein Pfad", sonst die Liste der Lernpfade
    /* Der Balken zeichnet die POSITION neutral (ein Segment je Schritt des Kapitels, das aktuelle mit Rahmen) und faerbt nur Angesehenes gruen: so widerspricht er dem Zaehler
       "n von m angesehen" der Abschlusskarte nie (Entscheidung Runde 5). Er folgt dem Fortschritt ueber das Ereignis kl-fortschritt. */
    const seg = st.k.ids.map((x, j) => h("span", { class: "seg" + (j === st.si ? " hier" : ""), dataset: { schritt: String(j + 1) } }));
    const balken = h("div", { class: "pf-balken pf-segmente", role: "progressbar", "aria-label": "Schritte im Kapitel angesehen", "aria-valuemin": "0", "aria-valuemax": String(st.k.ids.length) }, seg);
    const zeichnen = () => {
      let n = 0;
      st.k.ids.forEach((x, j) => { const ok = gelesen.has(x) || ausprobiert.has(x); if (ok) n++; seg[j].classList.toggle("gesehen", ok); });
      balken.setAttribute("aria-valuenow", String(n));
      balken.setAttribute("aria-valuetext", "Schritt " + (st.si + 1) + " von " + st.k.ids.length + ", " + n + " angesehen");
    };
    zeichnen();
    document.addEventListener("kl-fortschritt", zeichnen);
    montiert.push({ destroy() { document.removeEventListener("kl-fortschritt", zeichnen); } });
    return h("div", { class: "pfad-balken keine-druck", dataset: { pfad: pf.id } },
      h("p", { class: "pfad-weiter-info" }, h("span", { class: "pfad-name" }, "Pfad „" + pf.name + "“, "), zaehlerSpans(kapitelText(pf, id)), h("span", { class: "pf-punkt" }, ". "),
        h("a", { class: "textlink pfad-uebersicht", href: "/#" + anker, onclick: (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          if (aktuelleId !== "start") navigiere({ id: "start", query: "" });
          setTimeout(() => zuAbschnitt(anker), 60);
        } }, h("span", { class: "pfad-zur" }, "Zur "), "Pfadübersicht")),
      balken);
  }
  /** Ein Satz je Seite als Merksatz: erster Punkt unter "mitnehmen", sonst ein "merke" der Abschnitte, sonst der erste Satz von "kurz". Kurze Saetze gehen vor. */
  function merkSatzVon(id, nr) {
    const sd = INHALT.seiten[id] || {};
    const roh = [].concat(sd.mitnehmen || [], (sd.abschnitte || []).map((a) => a.merke), sd.zusammenfassung || [], sd.kurz || []).filter((t) => typeof t === "string" && t.trim());
    const saetze = [...new Set(roh.map((t) => ersterSatz(t, 170)))];
    const knapp = saetze.filter((t) => t.length <= 150 && !t.endsWith("…") && !t.endsWith("?"));      // Aussagen, keine Fragen und keine gekuerzten Saetze
    return (knapp.length ? knapp : saetze)[nr || 0] || "";
  }
  /** Drei Merksaetze fuer ein Kapitel, gleichmaessig ueber dessen Seiten verteilt (bei weniger als drei Seiten mehrere aus einer Seite). */
  function merkSaetze(ids, n) {
    const ziel = n || 3, aus = [];
    const reihe = ids.length >= ziel ? Array.from({ length: ziel }, (_, i) => ids[Math.round(i * (ids.length - 1) / (ziel - 1))]) : ids;
    for (let runde = 0; aus.length < ziel && runde < 3; runde++) {
      for (const id of reihe) { const t = merkSatzVon(id, runde); if (t && !aus.includes(t) && aus.length < ziel) aus.push(t); }
    }
    return aus.map((t) => (window.KLAnrede ? window.KLAnrede.fuer(seitenSie ? "sie" : "du", t) : t));       // Merksaetze stammen aus den Seiten (oft in der Urfassung): in die Anrede der Ansicht bringen
  }
  /** Der Pfad id fuer die Abschlussseite und den Folgepfad, wie pfadFuer gebaut (im Weg Schule ohne Kamera-Labore), aber ohne Bindung an eine Seite. */
  function pfadAnsicht(id) {
    const p = id && pfadeListe().find((x) => x.id === id);
    if (!p) return null;
    const w = aktiverWeg();
    return pfadBauen(rohPfad(p.id), (x) => zaehlbar(x) && !(w === "schule" && kameraSeiten().has(x)));
  }
  /** Folgepfad: INHALT.pfadAbschluss[pf.id].folge; ist er schon geschafft, gilt dessen Folgepfad (hoechstens vier Spruenge, nie der Pfad selbst). Sonst null. */
  function folgePfad(pf) {
    const A = INHALT.pfadAbschluss || {};
    const gesehen = new Set([pf.id]);
    let id = (A[pf.id] || {}).folge;
    for (let i = 0; i < 4 && id && !gesehen.has(id); i++) {
      gesehen.add(id);
      const q = pfadAnsicht(id);
      if (q && !q.ids.every((x) => gelesen.has(x))) return q;
      id = (A[id] || {}).folge;
    }
    return null;
  }
  /** Wohin es nach einem Pfad weitergeht, in dieser Reihenfolge: das Ziel des Pfades (zum Beispiel "Ihre Entscheidung" im Betrieb), der Folgepfad, die Einstiege der Rolle.
      Liste von { symbol, titel, satz, href }. Die Abschlussseite und die Startseite nach dem Abschluss lesen dieselbe Liste, damit "noch einmal von vorn" nie die Hauptaktion ist. */
  function pfadWeiter(pf) {
    const A = (INHALT.pfadAbschluss || {})[pf.id] || {};
    const liste = [];
    if (A.ziel && gibt(A.ziel.id)) liste.push({ symbol: INHALT.seiten[A.ziel.id].symbol, titel: A.ziel.titel, satz: A.ziel.satz, href: adresse(A.ziel.id) });
    const q = folgePfad(pf);
    if (q) liste.push({ symbol: "route", titel: "Nächster Pfad: " + q.name, satz: ersterSatz(q.kurz || "", 90), href: adresse(pfadNaechste(q) || q.ids[0], pfadQuery(q.id)) });
    for (const e of einstiegeFuer(aktiverWeg())) liste.push({ symbol: INHALT.seiten[e.id].symbol, titel: e.titel, satz: e.satz, href: adresse(e.id) });
    const gesehen = new Set();
    return liste.filter((k) => !gesehen.has(k.href) && gesehen.add(k.href));
  }
  /** Abschlussseite eines Pfades (/pfad-geschafft?pfad=<id>, Seitentyp "abschluss"): Titel "Geschafft", drei Merksaetze (merkSaetze ueber den ganzen Pfad), der eigene Quizstand
      (quizStand: nur im Browser, nichts wird gesendet), eine Frage zum Nachdenken (INHALT.pfadAbschluss), das Merkblatt zum Drucken und der Weg danach (pfadWeiter). */
  function abschlussSeite(seite) {
    const pf = aktuelleAbfrage.pfad ? pfadAnsicht(aktuelleAbfrage.pfad) : pfadAnsicht(pfadWahl);   // ein genannter, unbekannter Pfad faellt nicht still auf den gemerkten zurueck
    const kopf = [druckKopf(seite.titel), zurueckZeile()];
    if (!pf) return h("div", { class: "seitenbreite abschluss-seite" }, ...kopf, hero({ symbol: "route", ueber: "KI-Labor", titel: "Welcher Pfad?",
      lead: "Diese Seite zeigt den Abschluss eines Lernpfads. Öffne einen Pfad auf der Startseite und gehe ihn bis zum Ende.",
      unten: h("div", { class: "hero-aktionen" }, h("a", { class: "btn primary", href: "/" }, icon("arrow-left"), "Zur Startseite")) }));
    const A = (INHALT.pfadAbschluss || {})[pf.id] || {};
    const st = schrittStand(pf.ids);
    const du = anrede;
    // Quizstand: nur Seiten des Pfades mit Quiz; der Stand liegt im Browser (quizStand), mit Einwilligung dauerhaft, sonst nur in dieser Sitzung
    const staende = pf.ids.filter((x) => ((INHALT.seiten[x] || {}).quiz || []).length).map((x) => ({ id: x, titel: INHALT.seiten[x].nav || INHALT.seiten[x].titel, stand: quizStand.lesen(x) }));
    const gemacht = staende.filter((e) => e.stand);
    const richtig = gemacht.reduce((a, e) => a + e.stand.r, 0), fragen = gemacht.reduce((a, e) => a + e.stand.n, 0);
    const quizTeil = !staende.length ? null : h("div", { class: "abschluss-quiz" },
      h("h3", null, icon("check"), du("Dein Quizstand", "Ihr Quizstand")),
      h("p", { class: "abschluss-quiz-summe" }, gemacht.length
        ? richtig + " von " + fragen + " Quizfragen richtig, in " + gemacht.length + " von " + staende.length + " Quizzen dieses Pfades."
        : du("Du hast noch kein Quiz dieses Pfades beantwortet.", "Sie haben noch kein Quiz dieses Pfades beantwortet.")),
      h("ul", { class: "abschluss-quiz-liste" }, staende.map((e) => h("li", { class: e.stand && e.stand.r === e.stand.n ? "voll" : null },
        h("a", { href: adresse(e.id, pfadQuery(pf.id)) }, e.titel),
        h("span", null, e.stand ? e.stand.r + " von " + e.stand.n + " richtig" : "noch nicht gemacht")))),
      h("p", { class: "abschluss-quiz-hinweis keine-druck" }, "Der Stand liegt nur in diesem Browser, nichts wird gesendet"
        + (merken ? "." : du(" und ist weg, wenn du den Tab schließt. „Fortschritt merken“ in der Fußzeile behält ihn.", " und ist weg, wenn Sie den Tab schließen. „Fortschritt merken“ in der Fußzeile behält ihn."))));
    const frage = A.transfer ? h("div", { class: "abschluss-frage" }, h("h3", null, icon("lightbulb"), "Zum Nachdenken"), h("p", null, du(A.transfer[0], A.transfer[1] || A.transfer[0]))) : null;
    const blatt = h("section", { class: "block abschluss-blatt", "aria-label": "Merkblatt" },
      h("p", { class: "merk-kopf" }, "KI-Labor · Merkblatt · Pfad „" + pf.name + "“"),
      h("h2", null, icon("book-open"), du("Das nimmst du mit", "Das nehmen Sie mit")),
      h("ul", { class: "merk-saetze" }, merkSaetze(pf.ids).map((t) => h("li", null, t))),
      quizTeil, frage);
    const weiter = pfadWeiter(pf);
    const gross = weiter[0], rest = weiter.slice(1, 3);
    const nach = h("section", { class: "block abschluss-weiter keine-druck", "aria-label": "Wie es weitergeht" },
      h("div", { class: "kapitel-ende-aktionen" }, h("button", { type: "button", class: "btn", dataset: { aktion: "merkblatt" }, onclick: merkblattDrucken }, icon("printer"), "Merkblatt drucken")),
      h("h3", null, "Wie geht es weiter?"),
      gross ? h("a", { class: "pfad-start", href: gross.href, dataset: { ziel: "weiter" } }, icon(hatIcon(gross.symbol) ? gross.symbol : "route"),
        h("span", { class: "pfad-start-text" }, h("b", null, gross.titel), gross.satz ? h("small", null, gross.satz) : null), icon("arrow-right")) : null,
      rest.length ? h("div", { class: "direkt-raster" }, rest.map((k) => h("a", { class: "bereich-kachel", href: k.href },
        h("span", { class: "bk-icon", "aria-hidden": "true" }, icon(hatIcon(k.symbol) ? k.symbol : "route")),
        h("span", { class: "bk-text" }, h("b", null, k.titel), k.satz ? h("small", null, k.satz) : null), icon("chevron")))) : null,
      h("p", { class: "abschluss-links" }, h("a", { class: "textlink", href: adresse(pf.ids[0], pfadQuery(pf.id)) }, icon("refresh-cw"), "Den Pfad noch einmal von vorn ansehen"),
        h("a", { class: "textlink", href: "/" }, icon("arrow-left"), "Zur Startseite")));
    return h("div", { class: "seitenbreite abschluss-seite" }, ...kopf,
      hero({ symbol: "check", ueber: "KI-Labor · Pfad „" + pf.name + "“", titel: "Geschafft",
        lead: du("Du bist am Ende des Pfades „" + pf.name + "“ angekommen", "Sie sind am Ende des Pfades „" + pf.name + "“ angekommen") + ". " + schrittStandText(st) + (st.o ? ", " + st.o + " noch offen" : "") + "." + (st.a === 0 ? du(" Nichts davon hast du bedient: Öffne ein Labor und probiere es aus.", " Nichts davon haben Sie bedient: Öffnen Sie ein Labor und probieren Sie es aus.") : "") }),
      blatt, nach);
  }
  /** Merkblatt: nur der Abschluss-Block wird gedruckt (html.druck-merkblatt blendet in laien.css alles andere aus); danach faellt die Klasse wieder weg. */
  function merkblattDrucken() {
    const wurzel = document.documentElement;
    const aus = () => { wurzel.classList.remove("druck-merkblatt"); window.removeEventListener("afterprint", aus); };
    wurzel.classList.add("druck-merkblatt");
    window.addEventListener("afterprint", aus);
    setTimeout(aus, 120000);
    try { window.print(); } catch (e) { aus(); }
  }
  /** Abschluss eines Kapitels (am letzten Schritt): "Kapitel geschafft" bzw. am Pfadende "Pfad geschafft", drei Merksaetze und das Merkblatt zum Drucken. */
  function kapitelEndeBlock(pf, id, erledigt) {
    const st = kapitelStand(pf, id);
    const wo = pf.kap.length > 1 ? "Kapitel " + (st.ki + 1) + " von " + pf.kap.length + ": " + st.k.name : pf.name;
    const ikon = h("span", { class: "kapitel-ende-ikon" });
    const titel = h("span", { class: "kapitel-ende-titel" });
    const offen = h("p", { class: "kapitel-ende-offen", role: "status" });
    const sec = h("section", { class: "block kapitel-ende", dataset: { pfad: pf.id, kapitel: String(st.ki + 1) } },
      h("p", { class: "merk-kopf" }, "KI-Labor · Merkblatt · Pfad „" + pf.name + "“ · " + wo),
      h("h2", null, ikon, titel),
      h("p", { class: "kapitel-ende-wo" }, wo),
      offen,
      h("h3", null, anrede("Das nimmst du mit", "Das nehmen Sie mit")),
      h("ul", { class: "merk-saetze" }, merkSaetze(st.k.ids).map((t) => h("li", null, t))),
      h("div", { class: "kapitel-ende-aktionen keine-druck" }, h("button", { type: "button", class: "btn", onclick: () => { erledigt(); merkblattDrucken(); } }, icon("printer"), "Merkblatt drucken")));
    /* Der Titel haengt am echten Stand: "Geschafft" nur, wenn alle Schritte angesehen sind (gleiche Zaehlung wie Abschlusskarte, schrittStand); sonst "Ende des Kapitels" mit der Zahl der offenen Schritte. */
    const zeigen = () => {
      const ids = st.letztesKap && pf.kap.length === 1 ? pf.ids : st.k.ids;
      const s2 = schrittStand(ids), fertig = s2.o === 0;
      const t = fertig ? (st.letztesKap && pf.kap.length === 1 ? "Alle Schritte gelesen" : "Kapitel geschafft") : (st.letztesKap && pf.kap.length === 1 ? "Ende des Pfades" : "Ende des Kapitels");
      titel.textContent = t;
      ikon.replaceChildren(icon(fertig ? "check" : "flag"));
      sec.setAttribute("aria-label", t);
      sec.dataset.fertig = fertig ? "1" : "0";
      offen.hidden = fertig;
      offen.textContent = fertig ? "" : (s2.o === 1 ? "Ein Schritt ist noch offen." : s2.o + " Schritte sind noch offen.") + anrede(" Öffne ihn über „Mein Pfad“ oder die Schrittliste.", " Öffnen Sie ihn über „Mein Pfad“ oder die Schrittliste.");
    };
    zeigen();
    document.addEventListener("kl-fortschritt", zeigen);
    montiert.push({ destroy() { document.removeEventListener("kl-fortschritt", zeigen); } });
    return sec;
  }
  /** Abschlusskarte am Ende jeder Lektion im gewaehlten Pfad (Entscheidung 07.12.2026): "Schritt 3 erledigt" mit Haken, Stand im Pfad und der naechste Schritt mit Titel und Zeit.
      Der Schritt gilt als erledigt, sobald die Karte (das Seitenende) im Bild war (IntersectionObserver) ODER "Weiter" gedrueckt wurde; gelesenMerken haelt Menue und Zaehler auf dem Stand.
      Zuruecknehmen bleibt in "Mein Pfad". Rueckgabe: { karte, erledigt }. */
  function schrittKarte(pf, id) {
    const nr = pf.ids.indexOf(id) + 1, next = pf.ids[nr], nsd = next && INHALT.seiten[next];
    const haken = h("span", { class: "schritt-haken", "aria-hidden": "true" });
    const titel = h("b", { class: "schritt-titel" });
    const stand = h("span", { class: "schritt-stand" });
    const naechster = h("small", { class: "schritt-weiter" },
      nsd ? ["Als Nächstes: " + (nsd.nav || nsd.titel) + ", ", zeitFeld(next)] : "Das war der letzte Schritt des Pfades.");
    const box = h("section", { class: "block schritt-karte keine-druck", dataset: { pfad: pf.id, schritt: String(nr) }, "aria-label": "Schritt " + nr },
      haken, h("div", { class: "schritt-text", role: "status", "aria-live": "polite" }, titel, stand, naechster));
    const zeigen = () => {
      const fertig = gelesen.has(id) || ausprobiert.has(id), probiert = ausprobiert.has(id);
      box.classList.toggle("erledigt", fertig);
      box.dataset.erledigt = fertig ? "1" : "0";
      box.dataset.ausprobiert = probiert ? "1" : "0";
      if (fertig) haken.replaceChildren(icon("check")); else haken.replaceChildren();
      titel.textContent = fertig ? "Schritt " + nr + (probiert ? " ausprobiert" : " angesehen") : "Schritt " + nr + " von " + pf.ids.length;
      stand.textContent = "Im Pfad: " + schrittStandText(schrittStand(pf.ids));
    };
    const erledigt = () => { gelesenMerken(id); zeigen(); };
    zeigen();
    /* Reines Durchscrollen zaehlt nicht: der Schritt gilt erst als angesehen, wenn die Karte ODER der Abschluss-Block des Kapitels (beobachten) im Bild ist UND seit dem Oeffnen
       der Seite MIN_LESEDAUER vergangen ist ("Weiter" zaehlt sofort). Ein Sprung ans Seitenende zaehlt ebenfalls erst nach dieser Zeit. */
    let beobachten = () => {};
    if ("IntersectionObserver" in window) {
      const start = Date.now();
      const sichtbar = new Map();
      let timer = null, io = null;
      const pruefen = () => {
        if (![...sichtbar.values()].some(Boolean)) return;
        const rest = MIN_LESEDAUER - (Date.now() - start);
        if (rest > 0) { if (!timer) timer = setTimeout(() => { timer = null; pruefen(); }, rest + 30); return; }
        io.disconnect(); erledigt();
      };
      // Hohe Bloecke erreichen 60 % nie: fuer sie genuegt ein Fuenftel, fuer die kleine Karte (siehe unten) mehr als die Haelfte
      const zaehlt = (e) => e.intersectionRatio >= 0.6 || (e.target !== box && e.intersectionRatio >= 0.2);
      io = new IntersectionObserver((es) => { for (const e of es) sichtbar.set(e.target, zaehlt(e)); pruefen(); }, { threshold: [0.2, 0.6] });
      io.observe(box);
      beobachten = (el) => { if (el) io.observe(el); };
      montiert.push({ destroy() { io.disconnect(); clearTimeout(timer); } });
    }
    const hoeren = () => zeigen();
    document.addEventListener("kl-merken-geaendert", hoeren);
    document.addEventListener("kl-fortschritt", hoeren);
    montiert.push({ destroy() { document.removeEventListener("kl-merken-geaendert", hoeren); document.removeEventListener("kl-fortschritt", hoeren); } });
    return { karte: box, erledigt, beobachten };
  }
  /** Am Ende einer Lektion im gewaehlten Pfad (siehe pfadFuer): { karte, ende, leiste }. karte ist die Abschlusskarte (schrittKarte), leiste der EINE Weiter-Knopf (am Handy fest unten),
      ende der Abschluss-Block am letzten Schritt eines Kapitels. Ein Schritt gilt als erledigt, wenn das Seitenende sichtbar war oder dieser Knopf (oder ein Knopf des Abschlusses) gedrueckt wird. */
  /** Die Weiter-Leiste wird am Handy erst fest unten (Klasse "fest"), wenn das Labor der Seite (#ausprobieren) vollstaendig durchgescrollt ist (sein Ende im Bild) bzw. bei Seiten ohne Labor
      nach einem Drittel Bildschirmhoehe Scrollen oder wenn das Seitenende nah ist. Vorher liegt sie unverdeckend am Seitenende; das Labor und sein Eingabefeld bleiben frei. */
  function leisteSpaetFest(leiste) {
    const pruefen = () => {
      const z = document.getElementById("ausprobieren"), ende = $(".seitenende"), vh = window.innerHeight;
      const nah = ende && ende.getBoundingClientRect().top < vh * 1.6;
      const gesehen = z ? z.getBoundingClientRect().bottom < vh - 4 : window.scrollY > vh * 0.35;          // Labor ganz durchgescrollt (sein Ende ist im Bild): die Leiste deckt es nie ab
      if (!(gesehen || nah)) return;
      leiste.classList.add("fest");
      window.removeEventListener("scroll", pruefen);
    };
    window.addEventListener("scroll", pruefen, { passive: true });
    montiert.push({ destroy() { window.removeEventListener("scroll", pruefen); } });
    setTimeout(pruefen, 0);
    return leiste;
  }
  function pfadWeiterBlock(id) {
    const pf = pfadFuer(id);
    if (!pf) return null;
    const st = kapitelStand(pf, id);
    const sk = schrittKarte(pf, id);
    const erledigt = sk.erledigt;
    if (!st.letzterImKap) {
      const next = st.k.ids[st.si + 1], sd = INHALT.seiten[next];
      return { karte: sk.karte, ende: null, leiste: leisteSpaetFest(h("section", { class: "block pfad-weiter pfad-leiste", dataset: { pfad: pf.id } },
        h("a", { class: "pfad-start", href: adresse(next, pfadQuery(pf.id)), onclick: erledigt }, icon("route"),
          h("span", { class: "pfad-start-text" }, h("b", null, "Weiter: " + (sd.nav || sd.titel)), h("small", null, kapitelText(pf, next))), icon("arrow-right")))) };
    }
    const ende = kapitelEndeBlock(pf, id, erledigt);
    sk.beobachten(ende);                                                         // den Abschluss-Block zu erreichen zaehlt wie die Abschlusskarte
    if (st.letztesKap) return { karte: sk.karte, ende, leiste: leisteSpaetFest(h("section", { class: "block pfad-weiter pfad-leiste", dataset: { pfad: pf.id } },
      h("a", { class: "pfad-start pfad-fertig-knopf", href: adresse("pfad-geschafft", pfadQuery(pf.id)), onclick: erledigt }, icon("check"),
        h("span", { class: "pfad-start-text" }, h("b", null, "Weiter zum Abschluss"), h("small", null, pf.name + ", Merkblatt, Quizstand und nächster Pfad")), icon("arrow-right")))) };
    const nk = pf.kap[st.ki + 1];
    return { karte: sk.karte, ende, leiste: leisteSpaetFest(h("section", { class: "block pfad-weiter pfad-leiste", dataset: { pfad: pf.id } },
      h("a", { class: "pfad-start", href: adresse(nk.ids[0], pfadQuery(pf.id)), onclick: erledigt }, icon("route"),
        h("span", { class: "pfad-start-text" }, h("b", null, "Weiter mit Kapitel " + (st.ki + 2) + ": " + nk.name),
          h("small", null, "Schritt 1 von " + nk.ids.length + " · ", rechenFeld(() => zeitText(nk.ids)))), icon("arrow-right")))) };
  }
  /** Ohne gewaehlten Pfad: vorherige und naechste Seite im Bereich des Menues (gleiche Reihenfolge wie dort). Kamera-Labore bleiben im Weg "Schule" aussen vor. */
  function bereichWeiterBlock(id) {
    const gr = navGruppen.find((g) => g.eintraege.some((x) => x.id === id));
    if (!gr || id === "start") return null;
    const w = aktiverWeg();
    const ids = gr.eintraege.map((x) => x.id).filter((x) => x === id || !(w === "schule" && kameraSeiten().has(x)));
    const i = ids.indexOf(id);
    const knopf = (ziel, klasse, symbol, beschriftung) => {
      if (!ziel) return null;
      const sd = INHALT.seiten[ziel];
      return h("a", { class: "bw-knopf " + klasse, href: adresse(ziel), dataset: { ziel } }, h("small", null, beschriftung), h("span", null, icon(symbol), sd.nav || sd.titel));
    };
    const zurueck = knopf(ids[i - 1], "bw-zurueck", "arrow-left", "Davor in " + gr.name), vor = knopf(ids[i + 1], "bw-vor", "arrow-right", "Danach in " + gr.name);
    if (!zurueck && !vor) return null;
    return h("nav", { class: "bereich-weiter", "aria-label": "Im Bereich " + gr.name }, zurueck || h("span"), vor || h("span"));
  }
  /** Eine Seite gilt als gelesen, wenn das Seitenende im Bild war und mindestens MIN_LESEDAUER seit dem Oeffnen vergangen ist. */
  function lesefortschrittStarten(id) {
    const ende = $(".seitenende");
    if (!ende || gelesen.has(id)) return;
    const start = Date.now();
    let timer = null, fertig = false, y = 0, speichern = null;
    const pruefen = () => {
      if (fertig) return;
      if (ende.getBoundingClientRect().top > window.innerHeight + 8) return;      // Ende noch nicht im Bild
      const rest = MIN_LESEDAUER - (Date.now() - start);
      if (rest > 0) { if (!timer) timer = setTimeout(() => { timer = null; pruefen(); }, rest + 30); return; }
      fertig = true;
      gelesenMerken(id);
    };
    const beiScroll = () => {
      pruefen();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      y = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      if (!speichern) speichern = setTimeout(() => { speichern = null; if (zuletzt && zuletzt.id === id) { zuletzt.y = Math.round(y * 1000) / 1000; zuletztSpeichern(); } }, 1200);
    };
    window.addEventListener("scroll", beiScroll, { passive: true });
    window.addEventListener("resize", pruefen);
    requestAnimationFrame(pruefen);
    montiert.push({ destroy() { window.removeEventListener("scroll", beiScroll); window.removeEventListener("resize", pruefen); clearTimeout(timer); clearTimeout(speichern); } });
  }
  /* Sprungmarken: auf langen Seiten (mehr als 5 Abschnitte oder mehr als 3 Bildschirme) ein aufklappbarer Block "Auf dieser Seite" mit Chips zu den
     Abschnittsueberschriften. Nicht im Druck. */
  function sprungMarken(id) {
    const wurzel = $("#inhalt");
    if (!wurzel || id === "start" || aktuelleId !== id) return;
    for (const alt of $$(".sprung-block", wurzel)) alt.remove();
    for (const alt of $$(".alles-auf", wurzel)) alt.remove();
    const abs = $$("section.abschnitt", wurzel).filter((sec) => $("h2", sec));
    const klappbar = () => $$("details.mehr:not(.immer-offen)", wurzel);
    const lang = abs.length >= 2 && (abs.length > 5 || document.documentElement.scrollHeight > window.innerHeight * 3);
    // "Alles aufklappen": ab 3 einklappbaren Abschnitten ("Mehr dazu") ein Knopf am Inhaltsverzeichnis bzw. am Seitenanfang; nur im Modus "Kurz lesen" sichtbar
    if (klappbar().length >= 3 && abs.length) {
      const knopf = h("button", { type: "button", class: "btn alles-auf", dataset: { testid: "alles-aufklappen" }, "aria-expanded": "false", onclick: () => {
        const zu = klappbar().some((d) => !d.open);
        for (const d of klappbar()) d.open = zu;
        alleAufStand();
      } }, icon("chevron"), h("span", null, "Alles aufklappen"));
      abs[0].parentNode.insertBefore(knopf, abs[0]);
      alleAufStand();
    }
    if (!lang) return;
    const chips = abs.map((sec, i) => {
      if (!sec.id) sec.id = "abs-" + (i + 1);
      const titel = $("h2", sec).textContent.trim();
      return h("li", null, h("a", { class: "chip sprung-chip", href: "#" + sec.id, onclick: (e) => { e.preventDefault(); zuAbschnitt(sec.id); } }, titel));
    });
    const block = h("details", { class: "sprung-block", dataset: { testid: "sprungmarken" } }, h("summary", null, icon("chevron"), "Auf dieser Seite", h("small", null, abs.length + " Abschnitte")),
      h("nav", { "aria-label": "Auf dieser Seite" }, h("ul", { class: "sprung-liste" }, chips)));
    if ((INHALT.seiten[id] || {}).sprungOffen) block.open = true;          // Seitenfeld sprungOffen: die Inhaltsuebersicht steht schon aufgeklappt oben (lange Handreichungen)
    abs[0].parentNode.insertBefore(block, abs[0]);
    const k = $(".alles-auf", wurzel); if (k) block.after(k);       // Knopf direkt unter dem Inhaltsverzeichnis
  }
  /** Beschriftung und aria-expanded des Knopfs "Alles aufklappen/zuklappen" folgen dem Zustand aller "Mehr dazu"-Teile (auch wenn einzelne oder der Lesemodus sie umschalten). */
  function alleAufStand() {
    const alle = $$("#inhalt details.mehr:not(.immer-offen)");
    const offen = alle.length > 0 && alle.every((d) => d.open);
    for (const b of $$("#inhalt .alles-auf")) {
      b.setAttribute("aria-expanded", offen ? "true" : "false");
      const t = $("span", b); if (t) t.textContent = offen ? "Alles zuklappen" : "Alles aufklappen";
    }
  }
  document.addEventListener("toggle", (e) => { if (e.target && e.target.matches && e.target.matches("details.mehr")) alleAufStand(); }, true);
  function seiteBetreten(id) {
    aktuelleId = id;
    setTimeout(() => sprungMarken(id), 700);          // nach dem Laden der Bilder, damit die Hoehe stimmt
    if (!zaehlbar(id)) return;
    zuletzt = { id, y: 0 };
    zuletztSpeichern();
    if (!pfadFuer(id)) lesefortschrittStarten(id);        // im Pfad zaehlt nur der Weiter-Knopf, nicht das Scrollen
    if (scrollZiel && scrollZiel.id === id) {
      const y = scrollZiel.y;
      scrollZiel = null;
      setTimeout(() => { const max = document.documentElement.scrollHeight - window.innerHeight; if (max > 0 && y > 0 && window.scrollY < 4) window.scrollTo({ top: Math.round(max * y), left: 0, behavior: "instant" }); }, 450);
    }
  }
  /** Kopf fuer den Ausdruck (nur im Druck sichtbar): Seitentitel und Adresse. Die Adresse wird kurz vor dem Druck noch einmal gesetzt. */
  /* Druckkopf: Seitentitel und die OEFFENTLICHE Adresse (nicht die Adresse, unter der gerade getestet wird). */
  const OEFFENTLICH = "https://ki-labor.daniel-alisch.site";
  const druckAdresse = () => OEFFENTLICH + (location.pathname === "/" ? "/" : location.pathname.replace(/\/$/, ""));
  function druckKopf(titel) {
    return h("div", { class: "druck-kopf", "aria-hidden": "true" }, h("b", null, "KI-Labor: " + titel), h("span", { class: "druck-url" }, druckAdresse()));
  }
  /* Druck: zugeklappte "Mehr dazu"-Teile werden fuer den Druck aufgeklappt und danach wieder zugeklappt (zusaetzlich zu ::details-content in laien.css). */
  const druckAuf = () => {
    for (const u of $$(".druck-url")) u.textContent = druckAdresse();
    for (const d of $$("details:not([open])")) { d.setAttribute("data-druck-offen", "1"); d.open = true; }
  };
  const druckZu = () => { for (const d of $$("details[data-druck-offen]")) { d.open = false; d.removeAttribute("data-druck-offen"); } };
  window.addEventListener("beforeprint", druckAuf);
  window.addEventListener("afterprint", druckZu);
  // Druckvorschau und PDF-Ausgabe ohne beforeprint-Ereignis (Medienwechsel auf "print"): derselbe Weg über die Medienabfrage
  try { const mqDruck = matchMedia("print"); const mqWechsel = (e) => (e.matches ? druckAuf() : druckZu()); if (mqDruck.addEventListener) mqDruck.addEventListener("change", mqWechsel); } catch (e) { /* ältere Browser: beforeprint genügt */ }
  /** Zwei Ansichten einer Unterrichtsseite. Abschnittsfeld ansicht: "lehrkraft" (nur Lehrkraft-Ansicht), "loesung" (Lösungen und Hilfen: nur Lehrkraft-Ansicht, dort
      zugeklappt unter "Nur für Lehrkräfte"), "klasse-text" (Wortlaut für die Klasse in der Du-Form; Feld pKlasse ersetzt in der Klassenansicht die Absätze p). Seitenfeld kurzKlasse
      ersetzt den Lead. Die Klassenansicht (Adresse mit ?ansicht=klasse, nutzt der QR-Code auf dem Arbeitsblatt) zeigt Lernziele, Aufgaben, Nachdenken und Quiz ohne
      Lehrkraft-Teile, Lösungsblatt-Links und weiterführende Verweise. Kein Zugriffsschutz: Die PDFs bleiben unter ihrer Dateiadresse erreichbar (nur noindex). */
  const hatAnsichten = (sd) => (sd.abschnitte || []).some((a) => a.ansicht);
  const LEHRKRAFT_DATEI = /\/loesung-[^/]*$/;
  function klassenSeite(sd) {
    return Object.assign({}, sd, {
      ansichtKlasse: true,
      abschnitte: sd.abschnitte.filter((a) => a.ansicht !== "lehrkraft" && a.ansicht !== "loesung").map((a) => (a.pKlasse ? Object.assign({}, a, { p: a.pKlasse }) : a)),
      downloads: (sd.downloads || []).filter((d) => !LEHRKRAFT_DATEI.test(String(d.href))),
      kurz: sd.kurzKlasse || sd.kurz, weiter: null, videos: [], video: null,      // die Videos der Stunden sind Unterrichtsplanung für Lehrkräfte
    });
  }
  /** Fokusseiten des Klassenmodus: kein Seitenkopf, keine Seitenleiste (Klasse fokus-<id> am body, siehe klasse.css), nur der Baustein.
      klasse-mitmachen: Schüler am Handy, darunter zugeklappt die Hilfe. klasse-wand: Beamer, randlos. */
  const FOKUS_SEITEN = new Set(["klasse-mitmachen", "klasse-wand"]);
  function fokusSeite(id, seite) {
    const root = h("div", { class: "kl-fokus-box" });
    const reg = (window.KL.widgets || {})[seite.widget];
    const out = h("div", { class: "seitenbreite fokus-seite fokus-" + id }, root);
    try { montiert.push(reg(root, seite)); } catch (e) { console.error(e); root.append(h("p", { class: "erklaerung" }, "Der Baustein konnte nicht starten: " + e.message)); }
    if (id === "klasse-mitmachen") out.append(h("details", { class: "kl-hilfe" }, h("summary", null, icon("chevron"), "Hilfe und Datenschutz"), abschnitte(seite)));
    return out;
  }
  function seiteBauen(id) {
    let seite = Object.assign({ id, query: aktuelleAbfrage }, INHALT.seiten[id]);
    if (seite.typ === "start") return startSeite(seite);
    if (seite.typ === "abschluss") return abschlussSeite(seite);
    if (FOKUS_SEITEN.has(id)) { anredeSetzen(id, id === "klasse-mitmachen"); return fokusSeite(id, seite); }
    const ansichten = hatAnsichten(seite), klasse = ansichten && aktuelleAbfrage.ansicht === "klasse";
    const form = anredeSetzen(id, klasse);
    if (klasse) seite = klassenSeite(seite);
    else if (!ansichten && form !== (seite.anrede === "sie" ? "sie" : "du") && window.KLAnrede) seite = Object.assign({ id, query: aktuelleAbfrage }, window.KLAnrede.seite(INHALT.seiten[id], form));   // Rolle verlangt die andere Anrede: Text umschreiben
    // "Lektion N" nur mit echter Nummer und nicht im gewaehlten Pfad (dort zaehlt der Schritt "Schritt x von y", sonst stuende "Lektion 2" bei Schritt 1); sonst nur die Gruppe
    const lektionsNr = seite.typ === "lektion" && seite.nr && !pfadFuer(id) ? "Lektion " + seite.nr : "";
    // Im gewaehlten Pfad nennt die Zeile ueber der Ueberschrift den Pfad (nicht die Gruppe der Seite, die oft eine eigene Minutenangabe traegt), dazu EINE Zeit: die der Seite.
    const pfadKicker = pfadFuer(id);
    const ueberText = pfadKicker ? pfadKicker.name : seite.typ === "lektion" && seite.gruppe === "Grundlagen" ? (lektionsNr ? "Grundlagen · " + lektionsNr : "Grundlagen") : seite.gruppe;
    const lzk = lesezeitKopf(seite);
    // Punkt nur zwischen zwei Angaben (nie haengend); am Handy stehen Gruppe und Zeit in zwei Zeilen ohne Punkt (CSS)
    const ueber = lzk ? (ueberText ? [ueberText, h("span", { class: "ueber-trenner", "aria-hidden": "true" }, " · "), lzk] : lzk) : ueberText;
    const pfadHier = pfadFuer(id), imPfad = !!pfadHier;
    if (pfadHier && pfadHier.ids[0] === id && pfadHier.ids.some((x) => x === "chat" || x === "alltag-chat")) chatVorwaermen();          // Schritt 1 eines Pfades mit Chat
    // Seiten mit Labor (widget oder demo, nicht "nach den Abschnitten"): Labor direkt nach dem Kurztext, das Video folgt als kompakte Vorschau, der Kopf ist gestrafft
    // und die Lernziele stehen als Chip in der Zeile der Kennzahlen.
    const laborVorn = (!!seite.widget && !(seite.widgetNach || id === "sicherheit-einfach")) || !!seite.demo;
    const lzb = lernzieleBlock(seite);
    const out = h("div", { class: "seitenbreite" + (imPfad ? " im-pfad" : "") + (laborVorn ? " labor-vorn" : "") }, druckKopf(seite.titel), imPfad ? merkenStreifen() : null, zurueckZeile(imPfad ? pfadBalken(id) : null),
      hero({ symbol: seite.symbol, ueber, titel: seite.titel, lead: seite.kurz, kennzahlen: kennzahlenFuer(seite).concat(laborVorn && lzb ? [lzb] : []) }), sprungDirekt(seite));
    if (ansichten && !klasse) out.append(h("p", { class: "kl-hinweis ansicht-hinweis" }, icon("users"), h("span", null,
      "Diese Seite ist für Lehrkräfte. Lösungen und Hilfen sind zugeklappt. Lernziele, Aufgaben, Nachdenken und Quiz stehen im Wortlaut für die Klasse, in der Du-Form. ",
      h("a", { href: adresse(id, "weg=schule&ansicht=klasse") }, "Ansicht für die Klasse öffnen"), ".")));
    if (lzb && !laborVorn) out.append(lzb);
    // Seitenfeld downloads: [{text, sub?, href}] als Knöpfe direkt unter dem Kopf (nur Dateien unter /static/); ab vier Dateien eine kompakte Liste mit Textlinks statt vieler blauer Vollbreiten-Knöpfe
    const dls = (seite.downloads || []).filter((d) => d && typeof d.href === "string" && d.href.startsWith("/static/") && !d.href.startsWith("//"));
    const dlBox = !dls.length ? null : h("section", { class: "downloads-box" }, h("p", { class: "druck-pdf" }, "Als PDF: " + dls.map((d) => "ki-labor-" + d.href.split("/").pop()).join(", ") + ". Die Dateien liegen auf der Seite unter „Zum Ausdrucken“."), h("h2", { class: "downloads-titel" }, icon("file-text"), "Zum Ausdrucken"), h("div", { class: "downloads" + (dls.length >= 4 ? " dl-kompakt" : ""), role: "group", "aria-label": "Zum Ausdrucken", dataset: { n: String(dls.length) } },
      dls.map((d) => h("a", { class: "dlkarte", href: d.href, download: "ki-labor-" + d.href.split("/").pop(), target: "_blank", rel: "noopener", "aria-label": d.text + " herunterladen" },
        h("span", { class: "dl-icon", "aria-hidden": "true" }, icon("file-text")),
        h("span", { class: "dl-text" }, h("b", null, d.text), d.sub ? h("small", null, d.sub) : null),
        h("span", { class: (dls.length >= 4 ? "textlink" : "btn primary klein") + " dl-knopf" }, icon("download"), h("span", null, "Herunterladen"))))));
    if (seite.experimente) out.append(experimenteGruppen());
    if (imSchulweg(id)) out.append(h("p", { class: "kamera-hinweis" }, icon("camera"), h("span", null, h("b", null, "Braucht Kamera oder Mikrofon. "),
      "Im Unterricht ist das nicht nötig. Nutze es nur mit Einverständnis, bei unter 16 Jahren mit dem der Eltern.")));
    if (seite.status === "bald") out.append(h("p", { class: "in-arbeit" }, icon("hammer"), h("span", null, h("b", null, "Vorschau. "), "Die Erklärung steht schon. Eine Demo gibt es hier noch nicht.")));
    const vids = seite.videos || (seite.video ? [seite.video] : []);
    // Reihenfolge: Spiel-Widgets (widgetZuerst, echt-oder-ki) stehen vor dem Video; Zustimmungs-Kasten (sicherheit-einfach, widgetNach) erst nach der Antwort in den Abschnitten.
    const widgetZuerst = !!seite.widget && (seite.widgetZuerst || id === "echt-oder-ki");
    const widgetNach = !!seite.widget && (seite.widgetNach || id === "sicherheit-einfach");
    const widgetKnoten = seite.widget ? baustein("widgets", seite.widget, seite, seite.widgetTitel || "Ausprobieren", seite.widgetSymbol || "play") : null;
    if (dlBox && !widgetZuerst) out.append(dlBox);          // Spiel zuerst: Das Spiel steht ueber dem Falz, Downloads folgen danach
    if (widgetZuerst) { out.append(widgetKnoten); if (dlBox) out.append(dlBox); }
    if (vids.length && !laborVorn) out.append(videoBlock(vids));
    if (widgetKnoten && !widgetZuerst && !widgetNach) out.append(widgetKnoten);
    if (id === "echt-oder-ki") out.append(h("p", { class: "kl-hinweis klasse-link" }, icon("users"), h("span", null, h("a", { href: adresse("klassenmodus", "eok=1") }, "Mit der Klasse spielen"), ": Lehrkräfte zeigen eine Karte, alle tippen auf dem eigenen Gerät, die Wand zeigt die Summe. Ohne Namen.")));
    const demoKnoten = seite.demo ? baustein("demos", seite.demo, seite, seite.demoTitel || "Live ausprobieren", seite.demoSymbol || "live", seite.widget ? "ausprobieren-demo" : "ausprobieren") : null;
    if (demoKnoten && !seite.demoEnde) out.append(demoKnoten);          // demoEnde: Der Baustein steht ganz unten, vor den Verweisen (Klassenmodus: Löschprotokoll prüfen)
    if (vids.length && laborVorn) out.append(videoBlock(vids, true));          // kompakte Vorschau unter dem Labor, ein Klick oeffnet den Spieler an Ort und Stelle
    out.append(abschnitte(seite));
    if (widgetKnoten && widgetNach) out.append(widgetKnoten);
    if (seite.mitnehmen) out.append(h("section", { class: "block mitnehmen" }, h("h2", null, seitenSie ? "Das nehmen Sie mit" : "Das nimmst du mit"), h("ul", null, seite.mitnehmen.map((m) => h("li", null, m)))));
    if (seite.quiz && seite.quiz.length) {
      const qb = quizBlock(seite.quiz, (e) => { gelesenMerken(id); if (e) ausprobiertMerken(id); if (e && !klasse) quizStand.schreiben(id, e.richtig, e.von); });
      if (seite.typ === "arbeitsblatt" || seite.quizDruck) qb.classList.add("quiz-druck");        // nur ein Arbeitsblatt-Quiz kommt aufs Papier
      out.append(qb);
      if (!/^klasse/.test(id) && id !== "klassenmodus") out.append(h("p", { class: "kl-hinweis klasse-link" }, icon("users"), h("span", null, h("a", { href: adresse("klassenmodus", "quiz=" + id) }, "Mit der Klasse spielen"), ": Lehrkräfte stellen diese Quizfragen der ganzen Klasse, ohne Namen und ohne Konto.")));
    }
    if (seite.business) {
      const b = seite.business;
      const chips = b.beispiele && b.beispiele.length ? h("div", { class: "zeile" }, b.beispiele.map((c) => h("span", { class: "chip" }, c))) : null;
      out.append(h("section", { class: "block" }, h("h2", null, icon("business"), "Im Business"),
        h("div", { class: "flaeche pad text biz" }, chips || h("p", { class: "kurz auto" }, ersterSatz(b.text)), mehrBlock([h("p", { html: md(b.text) })]))));
    }
    if (seite.grenzen) {
      out.append(h("section", { class: "block" }, h("h2", null, icon("info"), "Grenzen"),
        h("div", { class: "flaeche pad text" }, mehrBlock([h("ul", null, seite.grenzen.map((g) => h("li", { html: md(g) })))], "Grenzen ansehen (" + seite.grenzen.length + ")"))));
    }
    if (seite.rechtslinks) out.append(rechtsBlock());
    const d3 = dreiSchritteBlock(seite.dreiSchritte); if (d3) out.append(d3);
    // Nur im aktiv gewaehlten Pfad: genau EIN grosser Knopf "Weiter", alle anderen Verweise liegen zugeklappt unter "Mehr Seiten"
    if (demoKnoten && seite.demoEnde) out.append(demoKnoten);
    const pw = klasse ? null : pfadWeiterBlock(id), bw = klasse ? null : bereichWeiterBlock(id);
    // "Weiter geht es" nennt keine Seite, die der Bereichsweg ("Davor in / Danach in ...") schon anbietet: jede Seite nur einmal
    const bwZiele = bw ? [...bw.querySelectorAll("a.bw-knopf")].map((a) => a.dataset.ziel) : [];
    const w = weiterBlock((seite.weiter || []).filter((x) => !bwZiele.includes(x)));
    if (pw) {
      // Reihenfolge: Abschlusskarte des Schritts, Kapitelabschluss (nur am Kapitelende), "Mehr Seiten", zuletzt der Weiter-Knopf (am Handy fest unten, am Ende der Seite wieder an seinem Platz)
      out.append(pw.karte);
      if (pw.ende) out.append(pw.ende);
      if (bw || w) out.append(h("details", { class: "mehr-seiten" }, h("summary", null, icon("chevron"), "Mehr Seiten"), bw, w));
      out.append(pw.leiste);
    } else { if (bw) out.append(bw); if (w) out.append(w); }
    out.append(h("div", { class: "seitenende", "aria-hidden": "true" }));
    // Ansicht fuer Lehrkraefte: Lernziele, Aufgaben, Nachdenken, Quiz und Merksaetze stehen im Wortlaut fuer die Klasse (Du-Form) und bleiben davon unberuehrt, auch wenn die Rolle Sie verlangt
    if (ansichten && !klasse) for (const el of out.querySelectorAll(".lernziele, .block.quiz, .block.mitnehmen, .ansicht-hinweis, section.abschnitt:has(> .ansicht-label)")) {
      el.dataset.anrede = "aus";
      if (window.KLAnrede) for (const hh of el.querySelectorAll(":scope > h2, :scope > h3")) hh.textContent = { "Das nehmen Sie mit": "Das nimmst du mit", "Testen Sie sich": "Teste dich" }[hh.textContent.trim()] || hh.textContent;       // "Das nehmen Sie mit" -> "Das nimmst du mit"
    }
    return out;
  }

  /* ------------------------------------------------------------ Router (History-API) */
  /* Der Router darf erst arbeiten, wenn start() den Hauptbereich eingerichtet hat (Module laden asynchron). Ein hashchange,
     popstate oder Linkklick in diesem Fenster fand sonst kein #inhalt und warf "Cannot read properties of null (reading
     'replaceChildren')". Davor gilt: Links laufen als normale Seitenaufrufe, start() zeigt am Ende die aktuelle Adresse. */
  let bereit = false;
  const gibt = (id) => !!id && Object.prototype.hasOwnProperty.call(INHALT.seiten, id);
  const adresse = (id, query) => (id === "start" ? "/" : "/" + id) + (query ? "?" + query : "");
  function ausHash(hash) {           // alte Form #/id oder #/id?abfrage
    const m = String(hash).match(/^#\/([a-z0-9-]+)(?:\?(.*))?$/);
    return m ? { id: m[1], query: m[2] || "" } : null;
  }
  function ausPfad(pfad, suche) {    // echte Adresse /id oder /
    const query = String(suche || "").replace(/^\?/, "");
    if (pfad === "/") return { id: "start", query };
    const m = pfad.match(/^\/([a-z0-9-]+)\/?$/);
    return { id: m ? m[1] : null, query };
  }
  /** Seite "nicht gefunden" fuer jede unbekannte Adresse, auch fuer #/unbekannt: Links zur Startseite und zur Suche, nie still die Startseite. */
  function nichtGefunden() {
    const suchen = (text) => {
      const i = $("#nav-suche");
      if (!i) return;
      i.value = text || "";
      if (text) { navSuche(text); menueSchalten(true); }
      i.focus();
      if (i.scrollIntoView) i.scrollIntoView({ block: "center" });
    };
    return h("div", { class: "seitenbreite" }, hero({ symbol: "info", ueber: "KI-Labor", titel: "Seite nicht gefunden", lead: "Diese Adresse gibt es im KI-Labor nicht. Vielleicht hilft die Suche oder die Startseite.",
      unten: h("div", { class: "hero-aktionen" }, h("a", { class: "btn primary", href: "/" }, icon("arrow-left"), "Zur Startseite"),
        h("button", { type: "button", class: "btn", onclick: () => suchen("") }, icon("search"), "Seiten suchen")) }),
      h("section", { class: "block" }, h("h2", null, icon("compass"), "Oder probiere"),
        h("div", { class: "such-chips" }, (INHALT.sucheVorschlaege || ["Chat", "Datenschutz", "Bilder"]).map((n) => h("button", { type: "button", class: "chip", onclick: () => suchen(n) }, n)))));
  }
  /** Titel in Kopfleiste und Tab: bei der Startseite die Ueberschrift, die die Rolle wirklich zeigt (startRollen[...].h1), nie ein anderer Wortlaut als die H1. */
  function kopfTitel(id) {
    const sd = INHALT.seiten[id], h1 = $("#inhalt h1");
    return sd.typ === "start" && h1 && h1.textContent.trim() ? h1.textContent.trim() : sd.titel;
  }
  function route(y) {
    if (!bereit) return;
    const alt = ausHash(location.hash);
    if (alt) history.replaceState(history.state, "", adresse(alt.id, alt.query));       // auch unbekannte Kennungen: dann zeigt route() "Seite nicht gefunden"
    const { id, query } = ausPfad(location.pathname, location.search);
    const gueltig = gibt(id) ? id : null;
    // saubere Schreibweise: /start und /id/ gehen auf /id bzw. /
    if (gueltig && location.pathname !== adresse(gueltig)) history.replaceState(history.state, "", adresse(gueltig, query));
    aktuelleAbfrage = Object.fromEntries(new URLSearchParams(query));
    if (aktuelleAbfrage.pfad && pfadeListe().some((q) => q.id === aktuelleAbfrage.pfad)) pfadMerken(aktuelleAbfrage.pfad);
    // Klassenlink: /?weg=schule gilt in dieser Sitzung (im Speicher der Seite), es wird nichts abgelegt
    if (wegGueltig(aktuelleAbfrage.weg) && wegNorm(aktuelleAbfrage.weg) !== wegUrl) { wegUrl = wegNorm(aktuelleAbfrage.weg); wegAnwenden(false); }
    anredeSetzen(gueltig);
    tipAus(); aufraeumen();
    if (window.KL && window.KL.willkommen && window.KL.willkommen.schliessen) window.KL.willkommen.schliessen();       // Adresswechsel (Zurueck-Taste, Link, Hash): das Willkommens-Fenster bleibt nicht offen
    if (!lesemodusGemerkt) { const m = seitenStandardModus(gueltig || "start"); if (m !== lesemodus) lesemodusAnwenden(m); }      // Standardmodus je Seite, wenn du nichts gewaehlt hast
    if (document.body.classList.contains("menue-offen")) menueSchalten(false);        // Handy: das offene Menue deckt die neue Seite nicht ab (Link im Menue, Zurueck-Taste, Adresse)
    const main = $("#inhalt");
    for (const f of FOKUS_SEITEN) document.body.classList.toggle("fokus-" + f, f === gueltig);
    document.body.classList.toggle("pfad-modus", !!(gueltig && pfadFuer(gueltig)));          // im Pfad fuehrt EIN Zaehler (der Pfadbalken), die Gesamtzaehler im Menue treten zurueck
    if (gueltig) {
      main.replaceChildren(seiteBauen(gueltig));
      document.body.classList.add("seite-bereit");       // ab jetzt zeigt eine Fokusseite ihre Fußzeile (vorher unsichtbar, sonst springt sie, wenn der vorab gerenderte Text dem Baustein weicht)
      widgetBegriffe(main); setTimeout(() => { if (main.isConnected) widgetBegriffe(main); }, 900);          // Bausteine bauen ihre Regler teils spaeter auf
      document.title = kopfTitel(gueltig) + " · KI-Labor";
      seiteBetreten(gueltig);
    } else {
      aktuelleId = null;
      main.replaceChildren(nichtGefunden());
      document.title = "Seite nicht gefunden · KI-Labor";
    }
    anredeChrome();
    fortschrittZeigen();
    navMarkieren(gueltig);
    const sd = gueltig ? INHALT.seiten[gueltig] : null;
    leisteSetzen(sd ? kopfTitel(gueltig) : "Seite nicht gefunden", !!sd && sd.typ !== "start");
    window.scrollTo({ top: y || 0, left: 0, behavior: "instant" });
    leisteStand();
  }
  function navigiere(ziel) {         // ziel: { id, query }, ohne Neuladen
    const url = adresse(ziel.id, ziel.query);
    if (url === location.pathname + location.search) { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); $("#inhalt").focus({ preventScroll: true }); return; }
    const tiefe = (history.state && history.state.i) || 0;           // Tiefe der Verlaufskette: Zurueck-Knopf unterscheidet "im Labor gewesen" von "direkt gelandet"
    history.replaceState(Object.assign({}, history.state, { y: window.scrollY }), "", location.href);
    history.pushState({ y: 0, i: tiefe + 1 }, "", url);
    route();
    $("#inhalt").focus({ preventScroll: true });
  }
  /** Ziel eines Links, wenn es eine Seite des Labors ist (#/id oder /id), sonst null. */
  function linkZiel(a) {
    const href = a.getAttribute("href") || "";
    const alt = ausHash(href);
    if (alt) return { id: alt.id, query: alt.query };
    let u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.hash) return null;
    const p = ausPfad(u.pathname, u.search);
    return gibt(p.id) ? p : null;
  }
  document.addEventListener("click", (e) => {
    if (!bereit || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const ziel = linkZiel(a);
    if (!ziel) return;
    e.preventDefault();
    navigiere(ziel);
  });
  history.scrollRestoration = "manual";
  /** Bei jedem Adresswechsel (Zurueck-Taste, Link, Hash) bleiben Menue und Willkommens-Fenster nicht offen. */
  function ebenenSchliessen() {
    if (document.body.classList.contains("menue-offen")) menueSchalten(false);
    if (window.KL && window.KL.willkommen && window.KL.willkommen.schliessen) window.KL.willkommen.schliessen();
  }
  window.addEventListener("popstate", () => { ebenenSchliessen(); route(history.state && history.state.y); });
  window.addEventListener("hashchange", () => { ebenenSchliessen(); if (ausHash(location.hash)) route(); });

  /* Einstellungsgruppe im Stil der Systemeinstellungen. zeilen: Elemente (.regler, .w-schalter, .g-zeile ...). */
  function gruppe(titel, zeilen, opt) {
    const o = opt || {};
    const kopf = titel ? h("h3", { class: "g-kopf" }, titel) : null;
    const box = h("div", { class: "g-box" + (o.klasse ? " " + o.klasse : "") }, kopf,
      (zeilen && zeilen.length) ? h("div", { class: "gruppe" }, [].concat(zeilen).filter(Boolean)) : null,
      [].concat(o.fuss || []).map((f) => { if (f && f.nodeType) { f.classList.add("g-fuss"); return f; } return h("p", { class: "g-fuss" }, f); }),
      o.aktion ? h("div", { class: "g-aktion" + (o.aktionKlasse ? " " + o.aktionKlasse : "") }, o.aktion) : null);
    return box;
  }
  function zeile(beschriftung, steuer, id, stapel) {
    return h("div", { class: "g-zeile" + (stapel ? " g-stapel" : "") }, h(id ? "label" : "span", { class: "g-name", for: id || null }, beschriftung), h("div", { class: "g-steuer" }, steuer));
  }

  window.KL = { $, $$, h, md, mdAntwort, zeigerFein, geste, kopieren, datenHinweis, promptBlock, chatAnrede, gruppe, zeile, icon, hatIcon, post, stats, zeit, beispiele, widgets: {}, demos: {}, INHALT,
    /** Haengt ein Objekt mit destroy() an die aktuelle Seite: wird beim Seitenwechsel aufgeraeumt (wie ein Baustein). */
    montiere(m) { montiert.push(m); return m; },
    ersterSatz, klar,
    /** Die sechs Wege als Liste {id, titel, symbol} (Quelle fuer das Fenster "Rolle aendern"). */
    wegListe: () => Object.entries(WEGE).map(([id, w]) => ({ id, titel: w.titel, kurz: w.kurz, symbol: w.symbol })),
    /** Weg waehlen (Schluessel) oder aufheben (null): speichert ein Wort in kl-weg und wendet den Weg an. */
    wegWaehlen,
    /** Einwilligung zum Merken von Fortschritt und Rolle setzen (laien.js: Schalter im Fenster "Rolle aendern"); lesen ueber KL.merken. */
    merkenSetzen };
  Object.defineProperty(window.KL, "merken", { enumerable: true, get: () => merken });
  Object.defineProperty(window.KL, "lesemodus", { enumerable: true, get: () => lesemodus, set: lesemodusSetzen });
  Object.defineProperty(window.KL, "weg", { enumerable: true, get: () => aktiverWeg() });
  window.KL.gelesen = (id) => gelesen.has(id);
  window.KL.chatVorwaermen = chatVorwaermen;
  window.KL.ausprobiert = (id) => ausprobiert.has(id);
  /** Anrede der aktuellen Seite fuer Bausteine: KL.anredeSeite(duText, sieText) liefert den Sie-Text auf Seiten mit anrede: "sie", sonst den Du-Text. */
  window.KL.anredeSeite = anredeSeite;
  /** Kapitel aller Pfade mit ihren Merksaetzen (Pruefung in tests/pfad-kapitel.mjs): [{ id, kap: [{ name, ids, merksaetze }] }]. */
  window.KL.kapitel = () => pfadeListe().map((p) => ({ id: p.id, kap: p.kap.map((k) => ({ name: k.name, ids: k.ids, merksaetze: merkSaetze(k.ids) })) }));
  /** Gemeinsamer Rechnerstatus (Startseite, Seitenleiste, Chat): KL.rechner.lage(statsObjekt) -> {zustand: "frei"|"vorbereiten"|"rechnet"|"voll", aktiv, wartend, parallel, gpu, vorbereiten}, KL.rechner.satz(d) -> Klartext. */
  window.KL.haken = haken;
  window.KL.rechner = { lage: rechnerLage, satz: statusSatz };

  function ladeSkript(src) {
    return new Promise((ok) => {
      const e = document.createElement("script");
      e.src = src + V; e.onload = () => ok(true); e.onerror = () => { console.error("Modul fehlt: " + src); ok(false); };
      document.head.append(e);
    });
  }
  async function ladeModule() {
    let m = { css: [], content: [], module: [] };
    try { m = Object.assign(m, await (await fetch("/static/module.json", { cache: "no-cache" })).json()); } catch (e) { console.error(e); }
    window.KL.seite = (m && m.seite) || {};
    for (const c of m.css || []) document.head.append(h("link", { rel: "stylesheet", href: "/static/" + c + V }));
    for (const f of m.content || []) await ladeSkript("/static/" + f);
    for (const f of m.module || []) await ladeSkript("/static/" + f);
  }
  async function start() {
    const iconsP = iconsLaden();
    await ladeModule();
    await iconsP;          // vor dem ersten Rendern, damit lucide-Namen aus icons.json schon da sind
    // Der vom Server vorab eingesetzte Inhalt (id "vorab") wird jetzt zum Hauptbereich der Oberflaeche.
    const vorab = $("#vorab"); if (vorab) vorab.id = "inhalt";
    const seitenleiste = $("#seite");
    seitenleiste.replaceChildren(
      h("div", { class: "marke" }, h("div", { class: "logo" }, icon("hardware")), h("div", null, h("b", null, "KI-Labor"), h("span", null, "kostenlos, live ausprobieren"))),
      wegChip("weg-chip-seite"), menueKnopf(), navBauen(), liveBauen());
    document.body.append(tip);        // Glossar-Feld direkt unter body (siehe Glossar-Erklaerung)
    fortschrittZeigen();
    wegAnwenden(false);
    fussErgaenzen();
    // Handy: Hoehe der Kopfleiste messen (sie umbricht bei grosser Schrift auf zwei Zeilen); Menue, Sprungmarken und Leiste richten sich danach
    const kopfMessen = () => { if (schmal.matches) document.documentElement.style.setProperty("--kopfhoehe", Math.ceil(seitenleiste.getBoundingClientRect().height) + "px"); else document.documentElement.style.removeProperty("--kopfhoehe"); };
    if (window.ResizeObserver) new ResizeObserver(kopfMessen).observe(seitenleiste);
    if (schmal.addEventListener) schmal.addEventListener("change", kopfMessen);
    kopfMessen();
    const haupt = $(".haupt");
    if (haupt) haupt.prepend(leisteBauen());
    schieberFuellen(document);
    new MutationObserver((ml) => { for (const m of ml) for (const n of m.addedNodes) if (n.nodeType === 1) schieberFuellen(n); }).observe(document.body, { childList: true, subtree: true });
    bereit = true;
    if (window.KLAnrede) anredeBeobachter = window.KLAnrede.beobachten(document.body, () => anredeZiel);
    route(history.state && history.state.y);
    if (anredeBeobachter) anredeBeobachter.jetzt();
    if (/^#[a-z0-9-]+$/.test(location.hash)) setTimeout(() => zuAbschnitt(location.hash.slice(1)), 100);     // Sprung zu einem Abschnitt, z. B. /sicherheit-einfach#browser-eintraege
    if (window.KL.willkommen) window.KL.willkommen.beimStart();      // erst nach dem ersten Rendern, nur Startseite und Erstbesuch
    poll(); setInterval(poll, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
