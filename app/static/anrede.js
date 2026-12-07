/* Anrede: Du oder Sie, eine Quelle fuer die ganze Oberflaeche (Entscheidung 06.12.2026).
   Regel: Die Anrede haengt an der ROLLE (WEGE in app.js): schule = du; erwachsene, eltern, beruf, lehrende, technik = Sie. Ohne Rolle gilt das Seitenfeld
   anrede ("sie"), sonst du. Die Lektionstexte liegen in ihrer Urfassung vor (Seitenfeld anrede: "sie" oder Du); passt die Rolle nicht dazu, schreibt dieses Modul
   den Text zur Laufzeit um (einfache Muster, siehe unten) und merkt sich das Ergebnis je Seite und Anrede.
   KLAnrede.zuSie(text)   Du-Text -> Sie-Text:  du/dich/dir, dein-Formen, die Verbform zu "du" (kannst -> koennen), Befehle (Frag -> Fragen Sie).
   KLAnrede.zuDu(text)    Sie-Text -> Du-Text:  Sie/Ihnen/Ihr-Formen, die Verbform zu "Sie", Befehle (Fragen Sie -> Frag).
   KLAnrede.umformen(text, ziel, nativ)  gibt text unveraendert zurueck, wenn nativ === ziel.
   KLAnrede.seite(sd, ziel)  tiefe Kopie der Seitendaten mit umgeschriebenen Texten (zwischengespeichert je Objekt und Anrede).
   Nicht angefasst werden: Text in Anfuehrungszeichen („...“), Schreibmaschinenschrift (`...`), Seiten-IDs und Glossarschluessel in {{id|Text}} und [[schluessel]].
   Sie-Fassung, Regeln: Klauseln mit Subjekt ich/wir/man/er sind keine Befehle ("Ich lege auf und rufe selbst an" bleibt); Verben nach "und" gehoeren zum Subjekt der Klausel
   (auch ueber einen Nebensatz hinweg); eine Befehlsreihe wird ganz umgeformt ("Stelle ... ein und sieh zu" -> "Stellen Sie ... ein und sehen Sie zu"); nach einem Doppelpunkt
   beginnt der Befehl gross; "bitte" ist nie ein Befehl; Zahlen wie 0,8 und 12:30 trennen keine Klauseln. Untertitel und Transkripte tragen data-anrede="aus" (Wortlaut der Stimme).
   Pruefung: tests/anrede-zusie.mjs (Einheitstest), tests/anrede-grammatik.mjs (alle Seiten je Rolle, Fehlermuster in tests/anrede-muster.mjs).
   Das Modul laeuft auch ohne DOM (tests/anrede-pfade.mjs, scripts). */
(function () {
  "use strict";
  const WORT = "A-Za-zÄÖÜäöüß";
  const gross = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const wieGross = (vorlage, w) => (/^[A-ZÄÖÜ]/.test(vorlage) ? gross(w) : w);

  /* ---------- Schutz: Zitate, Code und Markierungen kommen unveraendert durch ---------- */
  function schuetzen(text) {
    const teile = [];
    const ab = (m) => { teile.push(m); return "\u0001" + (teile.length - 1) + "\u0002"; };
    let t = text
      .replace(/`[^`]*`/g, ab)
      .replace(/„[^“]*“/g, ab)
      .replace(/\[\[[a-z0-9-]+\]\]/g, ab)
      .replace(/\{\{[a-z0-9-]+(?:\?[a-z0-9_=&-]+)?\|/g, ab)
      .replace(/\[\[[a-z0-9-]+\|/g, ab)
      .replace(/\]\]|\}\}/g, ab)
      .replace(/\*\*rechne\*\*|\brechne(?=,\s*\**uhrzeit|:\s*\d)/g, ab)       // Werkzeugname im Agent-Labor, kein Befehl
      .replace(/https?:\/\/\S+/g, ab);
    return { t, zurueck: (s) => s.replace(/\u0001(\d+)\u0002/g, (m, i) => teile[+i]) };
  }

  /* ---------- Verbformen ---------- */
  // 2. Person Singular -> Sie-Form (3. Person Plural / Infinitiv)
  const DU_SIE = {
    bist: "sind", hast: "haben", wirst: "werden", kannst: "können", musst: "müssen", darfst: "dürfen", willst: "wollen", sollst: "sollen", magst: "mögen",
    weißt: "wissen", gibst: "geben", siehst: "sehen", nimmst: "nehmen", liest: "lesen", isst: "essen", hilfst: "helfen", sprichst: "sprechen", fährst: "fahren",
    läufst: "laufen", schläfst: "schlafen", trägst: "tragen", lässt: "lassen", hältst: "halten", vergisst: "vergessen", triffst: "treffen", wirfst: "werfen",
    brichst: "brechen", wächst: "wachsen", empfiehlst: "empfehlen", tust: "tun", freust: "freuen", erschrickst: "erschrecken", stößt: "stoßen", fängst: "fangen", rätst: "raten", fällst: "fallen", lädst: "laden", schlägst: "schlagen", gefällst: "gefallen", wäschst: "waschen", läßt: "lassen",
    gehst: "gehen", stehst: "stehen", bleibst: "bleiben", siehst_: "sehen",
    könntest: "könnten", würdest: "würden", hättest: "hätten", wärst: "wären", solltest: "sollten", müsstest: "müssten", dürftest: "dürften", möchtest: "möchten",
    wolltest: "wollten", konntest: "konnten", musstest: "mussten", warst: "waren", hattest: "hatten", wusstest: "wussten", durftest: "durften", gabst: "gaben", misst: "messen",
    sahst: "sahen", ließest: "ließen", gingst: "gingen", kamst: "kamen", fandest: "fanden",
  };
  const STARK = ["gibst:geben", "siehst:sehen", "nimmst:nehmen", "liest:lesen", "hilfst:helfen", "sprichst:sprechen", "fährst:fahren", "läufst:laufen", "schläfst:schlafen",
    "trägst:tragen", "lässt:lassen", "hältst:halten", "triffst:treffen", "wirfst:werfen", "brichst:brechen", "wächst:wachsen", "empfiehlst:empfehlen", "fängst:fangen", "rätst:raten", "fällst:fallen", "lädst:laden", "schlägst:schlagen"]
    .map((s) => s.split(":"));
  const SIE_DU = {};   // Sie-Form -> 2. Person Singular (nur Unregelmaessiges; Regelmaessiges rechnet siePersonDu)
  for (const [du, sie] of Object.entries(DU_SIE)) if (!/_$/.test(du) && !(sie in SIE_DU)) SIE_DU[sie] = du;
  const STARK_SIE = STARK.map(([d, s]) => [s, d]);
  const NICHT_VERB = new Set(["ist", "erst", "zuerst", "fast", "meist", "selbst", "ernst", "längst", "höchst", "nächst", "best", "größt", "jüngst", "wohlbemerkt", "kurzerhand", "samt", "sonst", "einst", "nebst", "bereits_", "obst", "just", "zuletzt_"]);
  const ZUSATZ = new Set(["nicht", "auch", "schon", "gerade", "noch", "immer", "nie", "mal", "einfach", "jetzt", "vorher", "dann", "lieber", "bereits", "wirklich", "selbst",
    "doch", "nur", "zuerst", "später", "gleich", "sofort", "oft", "manchmal", "bald", "heute", "eigentlich", "wohl", "ruhig", "ja", "mir", "uns", "es", "das", "alles", "also",
    "besser", "nun", "hier", "dort", "damit", "dazu", "wieder", "kaum", "genau", "bitte", "dich", "dir", "sich", "ihn", "ihm", "sie", "eher", "etwa", "kurz", "danach", "stets", "zwar",
    "bestimmt", "sicher", "meistens", "vielleicht", "trotzdem", "alleine", "allein", "zusammen", "zu", "nichts", "viel", "mehr", "oben", "unten"]);

  /** 2. Person Singular -> Sie-Verb, oder null, wenn das Wort keine solche Form ist. nah: darf auch eine kurze -t-Form sein (nur direkt neben "du"). */
  function duVerb(w, nah) {
    const l = w.toLowerCase();
    if (NICHT_VERB.has(l)) return null;
    if (DU_SIE[l]) return DU_SIE[l];
    for (const [f, inf] of STARK) if (l.length > f.length && l.endsWith(f)) { const pre = l.slice(0, -f.length); if (/^(ein|aus|an|ab|auf|zu|mit|nach|vor|weg|zurück|um|durch|über|unter|be|ge|ver|ent|er|zer|emp|fest|hin|her|bei|dar|herunter|hoch|los|weiter|zusammen|wieder|fern|frei|offen|nieder|statt|teil|vorbei|zwischen)+$/.test(pre)) return pre + inf; }
    if (l.length < 5 && !nah) return null;
    if (!/^[a-zäöüß]+$/.test(l)) return null;
    if (/(est|test)$/.test(l) && l.length > 5) return l.slice(0, -2) + "n";
    if (/[^aeiouäöüyh]e[lr]st$/.test(l)) return l.slice(0, -2) + "n";            // sammelst -> sammeln, änderst -> ändern
    if (/eist$/.test(l)) return l.slice(0, -1) + "en";                           // reist -> reisen
    if (/st$/.test(l) && l.length >= 5) return l.slice(0, -2) + "en";
    if (nah && /[ßxz]t$/.test(l) && l.length >= 5) return l.slice(0, -1) + "en";
    if (/(?:ließ|ieß|üß|eiß|oß)t$/.test(l) && l.length >= 6 && l !== "heißt") return l.slice(0, -1) + "en";      // schließt, genießt, fließt, beißt, grüßt: Stamm auf ß, auch weiter vom "du" entfernt
    return null;
  }
  /** Sie-Verb (3. Person Plural, Infinitiv) -> 2. Person Singular. */
  function sieVerbDu(w) {
    const l = w.toLowerCase();
    if (SIE_DU[l]) return SIE_DU[l];
    for (const [inf, du] of STARK_SIE) if (l.length > inf.length && l.endsWith(inf)) { const pre = l.slice(0, -inf.length); if (/^(ein|aus|an|ab|auf|zu|mit|nach|vor|weg|zurück|um|durch|über|unter|be|ge|ver|ent|er|zer|emp|fest|hin|her|bei|dar|herunter|hoch|los|weiter|zusammen|wieder|fern|frei|offen|nieder|statt|teil|vorbei|zwischen)+$/.test(pre)) return pre + du; }
    if (!/^[a-zäöüß]+n$/.test(l) || l.length < 4) return null;
    if (/[ln]$/.test(l.slice(0, -1)) === false && false) return null;
    if (/(el|er)n$/.test(l) && !/(ie|ei|au|eu)ern$/.test(l)) return l.slice(0, -1) + "st";
    const stamm = l.endsWith("en") ? l.slice(0, -2) : l.slice(0, -1);
    if (/[ßxz]$|(?:^|[^s])s$|ss$/.test(stamm) && !/sch$/.test(stamm)) return stamm + "t";
    if (/(?:[dt]|[bcdfgkpt]h?[mn]|[cg]h?n)$/.test(stamm)) return stamm + "est";
    return stamm + "st";
  }

  /* ---------- Befehle: Infinitive; die Befehlsformen leitet das Modul ab ---------- */
  const BEFEHL_INF = ("ändern antworten anonymisieren beginnen beobachten bemerken behalten entschuldigen erklären fassen fragen gehen halten lassen legen lösen machen nennen nutzen prüfen " +
    "probieren rechnen sagen schauen schreiben setzen stellen streichen suchen sammeln testen tippen übernehmen verwenden vermeiden verdecken verbessern vergleichen zeigen planen " +
    "kopieren wählen klicken öffnen achten beachten beantworten überprüfen hinzufügen fügen drücken ziehen schieben starten stoppen laden speichern löschen kontrollieren " +
    "ergänzen notieren markieren versuchen erstellen erzählen formulieren wiederholen ordnen überlegen scannen anfangen fangen messen raten bleiben bringen kommen finden suchen merken unterscheiden begründen beschreiben " +
    "entscheiden entwickeln erkennen erläutern ermitteln erstellen ersetzen fotografieren formulieren hören ignorieren informieren inspizieren leiten lernen melden nachfragen " +
    "ausprobieren abhaken abschließen anschauen ansehen antippen aufschreiben aussuchen auswählen beschließen bewerten blockieren denken diskutieren drehen einstellen einsetzen " +
    "entfernen erinnern erledigen erzeugen füllen gestalten glauben holen jagen kennen klären kürzen lesen lieben mischen nachdenken nachlesen nachschlagen notieren organisieren " +
    "prägen reden reagieren recherchieren reduzieren reinigen sagen schalten schicken schließen schützen sehen senden sichern sortieren sprechen spielen sprechen stoppen streiten " +
    "teilen tragen trennen trainieren treffen überlegen übersetzen üben umschreiben unterstützen verlassen verraten verschieben verstehen vertrauen verschicken vorstellen warten " +
    "wechseln wiederholen wissen wünschen zählen zerlegen zusammenfassen zurückrufen auflegen aufhören aufpassen auslassen berechnen berichten besprechen bestätigen bestimmen " +
    "betrachten bewahren buchstabieren dokumentieren eingeben einreichen einsehen einplanen erfinden erlauben fordern führen geben hängen helfen herunterladen hinschauen " +
    "kaufen konzentrieren lächeln laufen leiten melden mitnehmen nehmen reichen retten riskieren rufen scrollen sein sitzen sparen stehen steigern stimmen tauschen tun " +
    "übertragen unterscheiden verbinden vereinbaren vergessen vermuten verpassen verzichten vorbereiten vorlesen werfen widersprechen zugeben zuhören zurücktreten zurückgeben").split(/\s+/);
  const BEFEHL_UNREG = { lies: "lesen", sieh: "sehen", gib: "geben", nimm: "nehmen", hilf: "helfen", sprich: "sprechen", iss: "essen", triff: "treffen", vergiss: "vergessen", miss: "messen", wirf: "werfen",
    sei: "seien", habe: "haben", werde: "werden", lass: "lassen", tu: "tun", tue: "tun", geh: "gehen", steh: "stehen", komm: "kommen", bleib: "bleiben", schlaf: "schlafen", trag: "tragen",
    fahr: "fahren", lauf: "laufen", halt: "halten", brich: "brechen", wisse: "wissen", empfiehl: "empfehlen" };
  const BEFEHL = {};   // Befehlsform (klein) -> Infinitiv
  // Kurzformen (frag, zeig ...) nur fuer Woerter, die keine Hauptwoerter sind (nicht: Teil, Start, Klick, Tipp, Halt, Vergleich, Beginn)
  const KURZ = new Set(("fang miss verlass schau hak drück frag sag schreib zeig stell such prüf mach denk nenn probier erklär beschreib lern wähl setz leg lös beachte ergänz notier markier wiederhol überleg füg ordn " +
    "öffn änder verwend vermeid verdeck verbesser kopier tipp_ bewert begründ entscheid überprüf formulier überprüf sammel_ schalt_ sprech nutz teste_ lad_ send_ hör beobacht bemerk").split(/\s+/));
  for (const inf of BEFEHL_INF) {
    const stamm = inf.endsWith("en") ? inf.slice(0, -2) : inf.slice(0, -1);
    if (KURZ.has(stamm)) BEFEHL[stamm] = inf;                           // frag
    BEFEHL[stamm + "e"] = inf;                                          // frage
    if (/eln$/.test(inf)) BEFEHL[inf.slice(0, -3) + "le"] = inf;                                // sammle
    if (/ern$/.test(inf)) BEFEHL[inf.slice(0, -1) + "e"] = inf;                                 // ändere
  }
  for (const [b, inf] of Object.entries(BEFEHL_UNREG)) BEFEHL[b] = inf;
  const VORSILBEN = /^(ein|aus|an|ab|auf|zu|mit|nach|vor|weg|zurück|um|durch|über|unter|be|ge|ver|ent|er|zer|emp|fest|hin|her|bei|dar|herunter|hoch|los|weiter|zusammen|wieder)+$/;
  /** Befehl mit Vorsilbe zu einem unregelmaessigen Verb (uebernimm -> uebernehmen), sonst null. */
  function unregMitVorsilbe(l) {
    for (const f of ["nimm", "gib", "lies", "sieh", "hilf", "sprich", "triff", "wirf", "vergiss", "brich", "lass", "halt", "geh", "steh", "komm", "bleib", "trag", "lauf", "fahr"]) {
      if (l.length > f.length && l.endsWith(f) && VORSILBEN.test(l.slice(0, -f.length))) return l.slice(0, -f.length) + BEFEHL_UNREG[f];
    }
    return null;
  }
  // Formen, die zugleich Hauptwoerter oder haeufige andere Woerter sind: nur Befehl, wenn ein kleingeschriebenes Wort folgt
  const BEFEHL_UNSICHER = new Set(["schau", "lauf", "kauf", "test", "rat", "such", "hör", "such"]);

  /* ---------- Gemeinsames: Woerter einer Klausel ---------- */
  const woerter = (k) => [...k.matchAll(new RegExp("[" + WORT + "]+", "g"))].map((x) => ({ w: x[0], i: x.index }));
  const zusammensetzen = (k, toks) => { let aus = "", pos = 0; for (const x of toks) { aus += k.slice(pos, x.i) + (x.neu !== undefined ? x.neu : x.w); pos = x.i + x.w.length; } return aus + k.slice(pos); };
  const VERBINDER = /^(und|oder|dann|danach|zuerst|bitte|aber|sondern|sonst|also|nun|zuletzt|erst)$/i;
  // Formen, die auch Hauptwoerter sind (Frage, Suche, Teile ...): Befehl nur, wenn ein passendes Wort folgt
  const NOMEN_FORM = new Set(["frage", "suche", "stimme", "teile", "spiele", "rede", "lade", "sage", "reihe", "plane", "rufe", "gebe", "rate", "sende", "leite", "stelle", "sichere", "reiche", "hänge", "liebe", "rette", "starte", "stoppe"]);
  const NACH_BEFEHL = /^(dir|dich|mir|es|ihn|sie|nach|zu|bitte|mal|einfach|die|den|das|dem|deine|dein|deinen|deinem|deiner|genau|ruhig|zuerst|dann|eine|einen|ein|ihr|erst|lieber|kurz|jetzt|nur|nicht|auch|zusammen|so|vor|aus|ab|an|auf|ein|zurück|weiter|hinzu|noch|immer|nie|diese|dieses|diesen|uns|beim|im|in|mit|von|ob|wie|was|wer|warum|wo|wann|zwei|drei|vier|fünf|ein|kleine|kleinen|ersten|erste|nächste|nächsten|passende|passenden|andere|anderen)$/i;

  /* ---------- Du -> Sie ---------- */
  const DU_ERKENNEN = /\b(?:[Dd]u|[Dd]ich|[Dd]ir|[Dd]ein(?:e|en|em|er|es)?)\b/;
  const BEFEHL_TEST = new RegExp("\\b(?:" + Object.keys(BEFEHL).filter((k) => k.length > 2).map((k) => k.charAt(0).toUpperCase() + k.slice(1) + "|" + k).join("|") + ")\\b");
  const KLAUSEL_TRENNER = /((?:(?<!\d)[.,:]|[.,:](?!\d)|[!?;\n])+\s*)/;
  function zuSieText(text) {
    if (!DU_ERKENNEN.test(text) && !BEFEHL_TEST.test(text)) return text;
    const { t, zurueck } = schuetzen(text);
    const teile = t.split(KLAUSEL_TRENNER);       // Klauseln, die Trenner bleiben (Zahlen wie 0,8 oder 12:30 trennen nicht)
    const einWort = woerter(t).length === 1;
    let kontext = false;                              // in diesem Satz schon ein "du": spaetere Klauseln ohne eigenes "du" meinen dasselbe Subjekt (..., spuerst aber ...)
    let fremd = false;                                // Subjekt des Satzes ist ich/wir/man/er: Verben danach sind keine Befehle und keine Du-Formen ("Ich lege auf und rufe selbst an")
    let satzBefehl = false;                           // im Satz steht schon ein echter Befehl: Formen wie "Stelle" oder "Teile" (auch Hauptwoerter) gelten dann als Befehl
    let satzStart = 0;
    const urtext = teile.slice();
    const redo = [];                                  // Klauseln dieses Satzes, bei denen "Stelle ..." oder "Teile ..." zunaechst offen blieb
    for (let i = 0; i < teile.length; i += 2) {
      const nachDP = i > 0 && /:/.test(teile[i - 1]);
      const r = klauselZuSie(urtext[i], kontext, einWort, { fremd, erzwinge: satzBefehl, nachDP });
      teile[i] = r.text;
      if (r.nomenOffen) redo.push(i);
      if (r.befehl) satzBefehl = true;
      fremd = r.fremd || (!r.subjekt && !r.befehl && fremd && r.nebensatz);
      kontext = r.subjekt || (kontext && r.nebensatz);   // ein Nebensatz ("..., was dort steht,") unterbricht das Subjekt nicht
      if (/[.!?;:\n]/.test(teile[i + 1] || "") || i + 2 >= teile.length) {
        if (satzBefehl) for (const j of redo) teile[j] = klauselZuSie(urtext[j], false, einWort, { erzwinge: true, nachDP: j > 0 && /:/.test(teile[j - 1]) }).text;
        kontext = false; fremd = false; satzBefehl = false; redo.length = 0; satzStart = i + 2;
      }
    }
    return zurueck(teile.join(""));
  }
  const SUBJEKT_ICH = /^(ich|wir|man|er)$/i;
  const SUBJEKT_ARTIKEL = /^(der|die|das|ein|eine|jede|jeder|kein|keine|dieser|diese|viele|manche|alle|jemand|niemand)$/i;
  function klauselZuSie(k, kontext, ganzEinWort, opt) {
    opt = opt || {};
    if (!k) return { text: k, subjekt: kontext };
    const toks = woerter(k);
    if (!toks.length) return { text: k, subjekt: kontext };
    let hatBefehl = false, nomenOffen = -1;
    // Nebensatz (wenn, dass, was, ...): kein eigenes Satzsubjekt, unterbricht das Subjekt des Hauptsatzes nicht
    const nebensatz = SUBORD.test(toks[0].w) || (toks[1] && SUBORD.test(toks[1].w) && /^(und|oder|aber|auch|nur|wenn)$/i.test(toks[0].w));
    // Hauptsatz mit eigenem Subjekt ich/wir/man/er (in den ersten drei Woertern, nicht nach einem Befehl am Satzanfang): "Ich lege auf und rufe selbst an"
    let subjAb = -1;
    if (!nebensatz && !(BEFEHL[toks[0].w.toLowerCase()] && !SUBJEKT_ICH.test(toks[0].w))) {
      for (let q = 0; q < Math.min(toks.length, 3); q++) if (SUBJEKT_ICH.test(toks[q].w) || (q === 0 && SUBJEKT_ARTIKEL.test(toks[q].w) && toks.length > 2 && /^[A-ZÄÖÜ]/.test(toks[1].w))) { subjAb = q; break; }
    }
    const fremd = !!opt.fremd || subjAb >= 0;
    // Befehl: erstes Wort der Klausel oder Wort nach und/oder/dann ...
    const PRAEP = /^(im|in|bei|am|beim|zum|zur|vor|nach|ohne|mit|für|auf|sonst|dann|danach|zuerst|besser|lieber|also|nun|jetzt|erst)$/i;
    for (let n = 0; n < toks.length; n++) {
      const vorText = k.slice(n ? toks[n - 1].i + toks[n - 1].w.length : 0, toks[n].i);
      const erst = n === 0 && /^[\s*(\-–]*$/.test(vorText);
      const nachVerbinder = n > 0 && VERBINDER.test(toks[n - 1].w) && /^\s*$/.test(vorText) && /^[a-zäöüß]/.test(toks[n].w);
      const nachAngabe = !erst && !nachVerbinder && n >= 1 && n <= 4 && PRAEP.test(toks[0].w) && /^[a-zäöüß]/.test(toks[n].w) && !/[A-ZÄÖÜ]/.test(toks[n].w.charAt(0));
      if (!erst && !nachVerbinder && !nachAngabe) continue;
      if (opt.fremd || (subjAb >= 0 && n > subjAb)) continue;     // Ich-Satz: "rufe", "lege" sind 1. Person, kein Befehl
      if (erst && toks.length === 1 && ganzEinWort) continue;   // ein einzelnes Wort ist eine Beschriftung, kein Befehl
      const l = toks[n].w.toLowerCase();
      let inf = BEFEHL[l];
      if (!inf) { const pre = unregMitVorsilbe(l); if (pre) inf = pre; }
      if (!inf) continue;
      if (nachAngabe && /e$/.test(l) && l !== "sei") continue;   // nach einer Angabe nur die kurzen Befehle (Im Zweifel gib an)
      const nx = toks[n + 1] ? toks[n + 1].w : "";
      if (/^(ich|wir|man|er|Sie)$/.test(nx)) continue;
      if (/^(ist|sind|hat|haben|war|wird|kann|muss|liefert|gilt|steht|geht|hilft|zeigt|bleibt)$/.test(nx)) continue;
      if (erst && BEFEHL_UNSICHER.has(l) && !/^[a-zäöüß]/.test(nx)) continue;
      if (erst && NOMEN_FORM.has(l) && !NACH_BEFEHL.test(nx) && !/^[a-z]$/.test(nx) && !opt.erzwinge) { nomenOffen = n; continue; }
      toks[n].neu = (opt.nachDP && n === 0 ? gross(inf) : wieGross(toks[n].w, inf)) + " Sie";
      hatBefehl = true;
    }
    if (nomenOffen >= 0 && hatBefehl) {           // "Stelle X ein und sieh zu": die Reihe ist ein Befehl von vorn bis hinten
      const x = toks[nomenOffen], inf = BEFEHL[x.w.toLowerCase()];
      x.neu = (opt.nachDP && nomenOffen === 0 ? gross(inf) : wieGross(x.w, inf)) + " Sie"; nomenOffen = -1;
    }
    const duIdx = toks.map((x, n) => (/^[Dd]u$/.test(x.w) ? n : -1)).filter((n) => n >= 0);
    // Verben zu "du"
    const verbAt = (n, nah) => {
      const x = toks[n]; if (!x || x.neu !== undefined) return;
      if (/^[A-ZÄÖÜ]/.test(x.w) && n !== 0) return;
      const v = duVerb(x.w, nah); if (v) x.neu = wieGross(x.w, v);
    };
    if (duIdx.length) toks.forEach((x, n) => { if (/^(und|oder|aber|sondern)$/i.test(x.w)) { let m = n + 1; while (toks[m] && ZUSATZ.has(toks[m].w.toLowerCase())) m++; verbAt(m, true); } });
    for (const n of duIdx) {
      verbAt(n - 1, true);                                        // Kannst du
      let m = n + 1; while (toks[m] && ZUSATZ.has(toks[m].w.toLowerCase())) m++;
      verbAt(m, true);                                            // du kannst
      for (let q = n + 1; q < toks.length; q++) if (!/^[A-ZÄÖÜ]/.test(toks[q].w)) verbAt(q, false);    // Nebensatz: Verb am Ende
    }
    let folge = false;
    if (kontext && !duIdx.length && !hatBefehl) {         // Subjekt aus der Klausel davor: alle kleingeschriebenen Verben auf -st
      toks.forEach((x, n) => {
        if (x.neu !== undefined || /^[A-ZÄÖÜ]/.test(x.w)) return;
        let m = n - 1; while (m >= 0 && ZUSATZ.has(toks[m].w.toLowerCase())) m--;
        if (m < 0 || /^(und|oder|aber|sondern|dann)$/i.test(toks[m].w)) { verbAt(n, true); if (x.neu !== undefined) folge = true; }
      });
    }
    let aus = zusammensetzen(k, toks);
    const subjekt = duIdx.length > 0 || hatBefehl || folge;
    aus = aus.replace(/\b[Dd]u\b/g, "Sie").replace(/\b[Dd]ein(e|en|em|er|es)?\b/g, (m, e) => "Ihr" + (e || ""));
    aus = aus.replace(/\b([Dd])i(ch|r)\b/g, (m, d, f) => (subjekt ? "sich" : f === "ch" ? "Sie" : "Ihnen"));
    return { text: aus, subjekt: duIdx.length > 0 || folge, befehl: hatBefehl, fremd: fremd && !duIdx.length && !hatBefehl, nebensatz, nomenOffen: nomenOffen >= 0 };
  }

  /* ---------- Sie -> Du ---------- */
  const SUBORD = /^(wenn|dass|ob|weil|wie|was|wo|wann|bevor|damit|sobald|falls|während|nachdem|indem|obwohl|wer|womit|wofür|woran|worauf|solange|sodass|ehe|wohin|woher|warum|welche|welcher|welches|welchen|bis|seit|seitdem|als|soweit|je|wodurch|wozu|woher)$/i;
  const MODAL_AUX = /^(sind|haben|werden|können|müssen|dürfen|wollen|sollen|möchten|mögen|könnten|würden|hätten|wären|sollten|müssten|dürften|wollten|konnten|mussten|waren|hatten|tun|wissen)$/i;
  const SIE_ERKENNEN = /\b(?:Sie|Ihr|Ihre|Ihren|Ihrem|Ihrer|Ihres|Ihnen)\b/;
  const DATIV_REFLEXIV = /^(merk\w*|vorstell\w*|ansehen|anseh\w*|anschau\w*|nehm\w*|hol\w*|überleg\w*|aussuch\w*|gönn\w*|leist\w*|ausdenk\w*|wünsch\w*|erlaub\w*|notier\w*|bewusst|aufschreib\w*|aneignen|zutrauen|abgewöhn\w*|vornehm\w*|gönnen)$/i;
  function zuDuText(text) {
    if (!SIE_ERKENNEN.test(text)) return text;
    const { t, zurueck } = schuetzen(text);
    const teile = t.split(/([.!?;:\n]+\s*)/);       // Saetze
    for (let i = 0; i < teile.length; i += 2) teile[i] = satzZuDu(teile[i], teile[i + 1] || "");
    return zurueck(teile.join(""));
  }
  const NEBENSATZ_NACH_UND = /(,\s*|\s+(?:und|oder)\s+(?=(?:wenn|dass|ob|weil|wie|was|wo|wann|bevor|damit|sobald|falls|während|nachdem|indem|obwohl|wer|womit|wofür|woran|worauf|solange|warum|welche|welcher|welches|welchen)\b))/i;
  const KEIN_VERB = /^(wenn|dann|denn|wann|kann|den|dem|von|nun|wen|wohin|dann|beim|zum|schon|sein|dein|mein|kein|ein|mehrfach|nichts|gern|gerne|jeden|jedem|einen|einem|seinen|diesen|diesem)$/i;
  const AKK_PRAEP = /^(über|für|um|gegen|ohne|durch|bis|wider|an|auf)$/i;
  const NEBEN_ADV = /^(nicht|auch|schon|gerade|noch|immer|nie|mal|einfach|jetzt|dann|nur|selbst|später|oft|gern|gerne|bitte|bereits|dabei|dazu|hier|dort|zuerst|danach|sofort|jederzeit|meist|meistens|ruhig|vorher|nachher|kurz|alles|nichts|alleine|allein)$/i;
  // 3. Person Singular: "Sie ist", "was Sie nicht blamiert" -> hier ist "Sie" sie/es oder das Objekt, nicht die Anrede
  const DRITTE_SG = /^(ist|hat|wird|kann|muss|darf|soll|will|mag|weiß|gibt|gilt|steht|liegt|bleibt|geht|kommt|nimmt|sieht|liest|hilft|lässt|hält|trägt|fährt)$|^[a-zäöüß]{3,}[^e]t$|^[a-zäöüß]{2,}et$/;
  function satzZuDu(s, ende) {
    if (!SIE_ERKENNEN.test(s)) return s;
    const frage = /\?/.test(ende);
    const k = s.split(NEBENSATZ_NACH_UND);
    let kontext = false;                                   // die Klausel davor hatte "Sie" als Subjekt: ... und holen ihn zurueck
    for (let c = 0; c < k.length; c += 2) {
      const r = klauselZuDu(k[c], frage, c === 0, kontext);
      k[c] = r.text;
      kontext = r.subjekt;
    }
    return k.join("");
  }
  function klauselZuDu(k, frage, ersteKlausel, kontext) {
    const toks = woerter(k);
    if (!toks.length || (!SIE_ERKENNEN.test(k) && !kontext)) return { text: k, subjekt: kontext };
    const subord = SUBORD.test(toks[0].w) || (toks[1] && SUBORD.test(toks[1].w) && /^(und|oder|aber|auch|nur|wenn)$/i.test(toks[0].w));
    let befehl = false, hatSie = false;
    const bestimmt = new Set();                            // Woerter, die schon umgesetzt sind
    const setzeDu = (n) => { toks[n].neu = n === 0 && ersteKlausel ? "Du" : "du"; hatSie = true; bestimmt.add(n); };
    toks.forEach((x, n) => {
      if (x.w !== "Sie") return;
      const vor = toks[n - 1], nach = toks[n + 1];
      // naechstes Verb nach Sie (ueber Adverbien hinweg)
      let m = n + 1; while (toks[m] && NEBEN_ADV.test(toks[m].w)) m++;
      const nm = toks[m];
      // Sie als sie/es (Satzanfang) oder als Objekt: das Verb danach steht in der 3. Person Singular
      if (nm && /^[a-zäöüß]+$/.test(nm.w) && !MODAL_AUX.test(nm.w) && !/(en|ern|eln)$/.test(nm.w) && DRITTE_SG.test(nm.w) && (/^(ist|hat|wird|kann|muss|darf|soll|will|mag|weiß|gibt|gilt)$/.test(nm.w) || !toks.slice(m + 1).some((t) => MODAL_AUX.test(t.w))) && !(vor && n === 1 && /^[A-ZÄÖÜ]/.test(vor.w))) {
        if (n === 0) { bestimmt.add(n); return; }          // "Sie ist freiwillig": gemeint ist sie, nicht die Anrede
        x.neu = "dich"; bestimmt.add(n); return;           // "was Sie nicht blamiert": Objekt
      }
      if (vor && AKK_PRAEP.test(vor.w)) { x.neu = "dich"; bestimmt.add(n); return; }           // "ueber Sie"
      // 1. "und lesen Sie": Befehl nach Verbindungswort (vor der Inversion pruefen)
      if (vor && n >= 2 && VERBINDER.test(toks[n - 2].w) && /^[a-zäöüß]+n$/.test(vor.w) && !bestimmt.has(n - 1) && !frage && !MODAL_AUX.test(vor.w)) {
        const bef = vor.w === "seien" ? "sei" : duBefehl(vor.w);
        if (bef) { vor.neu = bef; x.neu = ""; befehl = true; bestimmt.add(n - 1); bestimmt.add(n); return; }
      }
      // 2. Verb steht direkt vor Sie (Satzanfang oder nach einer Angabe)
      if (vor && !subord && !bestimmt.has(n - 1) && (MODAL_AUX.test(vor.w) || (/^[A-ZÄÖÜa-zäöü]+(en|ern|eln)$/.test(vor.w) && (n === 1 || /^[a-zäöüß]/.test(vor.w))))) {
        const l = vor.w.toLowerCase();
        const modal = MODAL_AUX.test(l);
        if (n === 1 && !modal && !frage) {                 // Fragen Sie ... : Befehl
          const bef = l === "seien" ? "sei" : duBefehl(l);
          if (bef) { vor.neu = wieGross(vor.w, bef); x.neu = ""; befehl = true; bestimmt.add(n - 1); bestimmt.add(n); return; }
        } else if (n === 1 && l === "seien") { vor.neu = "Sei"; x.neu = ""; befehl = true; bestimmt.add(n); return; }
        const v = sieVerbDu(l);
        if (v) { vor.neu = wieGross(vor.w, v); x.neu = "du"; hatSie = true; bestimmt.add(n - 1); bestimmt.add(n); return; }
      }
      // 3. Verb direkt nach Sie (Hauptsatz) oder Modalverb nach Sie
      if (nm && (!subord || MODAL_AUX.test(nm.w)) && /^[a-zäöüß]+$/.test(nm.w) && !bestimmt.has(m)) {
        const v = sieVerbDu(nm.w);
        if (v && (MODAL_AUX.test(nm.w) || m === n + 1 || !subord)) { setzeDu(n); nm.neu = v; bestimmt.add(m); return; }
      }
      // Sie am Klauselende ohne Verb davor: Objekt ("... Daten von Sie" gibt es nicht; "fragt Sie" schon)
      if (!nach && vor && /^[a-zäöüß]+t$/.test(vor.w)) { x.neu = "dich"; bestimmt.add(n); return; }
      setzeDu(n);
    });
    // Subjekt aus der Klausel davor: "... und holen ihn zurueck"
    if (kontext && !hatSie && !befehl) {
      toks.forEach((x, n) => {
        if (x.neu !== undefined || bestimmt.has(n) || !/^[a-zäöüß]+n$/.test(x.w) || SUBORD.test(x.w) || KEIN_VERB.test(x.w)) return;
        let m = n - 1; while (m >= 0 && NEBEN_ADV.test(toks[m].w)) m--;
        if (m >= 0 && /^(und|oder|aber|sondern)$/i.test(toks[m].w)) { const v = sieVerbDu(x.w); if (v) { x.neu = v; hatSie = true; bestimmt.add(n); } }
      });
    }
    // Nebensatz: das finite Verb steht am Ende
    if (subord && hatSie) {
      const last = toks.length - 1;
      if (last > 0 && toks[last].neu === undefined && /^[a-zäöüß]+n$/.test(toks[last].w)) { const v = sieVerbDu(toks[last].w); if (v) toks[last].neu = v; }
    }
    // Besitz und Dativ: Ihr -> dein (am Satzanfang gross), Ihnen -> dir
    toks.forEach((x, n) => {
      if (x.neu !== undefined) return;
      const mm = /^Ihr(e|en|em|er|es)?$/.exec(x.w);
      if (mm) x.neu = (n === 0 && ersteKlausel ? "Dein" : "dein") + (mm[1] || "");
      else if (x.w === "Ihnen") x.neu = n === 0 && ersteKlausel ? "Dir" : "dir";
    });
    let aus = zusammensetzen(k, toks);
    aus = aus.replace(/ {2,}/g, " ").replace(/^ +(?=[A-Za-zÄÖÜäöüß])/, (m) => (/^\s/.test(k) ? " " : "")).replace(/ +([,.;:!?])/g, "$1");
    const subjekt = hatSie || befehl;
    const dativ = toks.some((x) => DATIV_REFLEXIV.test(x.w)) || /stell\w*\s.*\bvor\b/i.test(k);
    aus = aus.replace(/\bsich\b/g, subjekt ? (dativ ? "dir" : "dich") : "sich");
    return { text: aus, subjekt: hatSie || befehl || (kontext && !SIE_ERKENNEN.test(k)) };
  }
  /** Infinitiv ("fragen") -> Befehl der Du-Form ("frage"). Unregelmaessiges aus einer kleinen Liste. */
  function duBefehl(inf) {
    for (const [i, b] of [["lesen", "lies"], ["sehen", "sieh"], ["geben", "gib"], ["nehmen", "nimm"], ["helfen", "hilf"], ["sprechen", "sprich"], ["essen", "iss"], ["vergessen", "vergiss"], ["treffen", "triff"], ["werfen", "wirf"], ["brechen", "brich"]]) {
      if (inf === i) return b;
      if (inf.endsWith(i) && inf.length > i.length) return inf.slice(0, -i.length) + b;
    }
    if (inf === "haben") return "habe";
    if (inf === "werden") return "werde";
    if (inf === "tun") return "tu";
    if (!/^[a-zäöüß]+n$/.test(inf) || inf.length < 4) return null;
    if (/eln$/.test(inf)) return inf.slice(0, -3) + "le";                          // sammeln -> sammle
    if (/ern$/.test(inf)) return inf.slice(0, -1) + "e";                           // ändern -> ändere
    return inf.slice(0, -1);                                                       // prüfen -> prüfe
  }

  /* ---------- Ganze Seiten ---------- */
  const zwischen = new WeakMap();
  const NICHT_ANFASSEN = new Set(["id", "href", "src", "symbol", "icon", "typ", "gruppe", "nav", "widget", "demo", "weiter", "downloads", "videos", "video", "query", "rollen", "anrede", "bild", "alt_", "link"]);
  function tief(o, f, schluessel) {
    if (typeof o === "string") return schluessel && NICHT_ANFASSEN.has(schluessel) ? o : f(o);
    if (Array.isArray(o)) return o.map((x) => tief(x, f, schluessel));
    if (o && typeof o === "object") { const r = {}; for (const k of Object.keys(o)) { const d = Object.getOwnPropertyDescriptor(o, k); r[k] = d && d.get ? o[k] : tief(o[k], f, k); } return r; }
    return o;
  }
  function seite(sd, ziel) {
    if (!sd || (ziel !== "du" && ziel !== "sie")) return sd;
    let m = zwischen.get(sd); if (!m) { m = {}; zwischen.set(sd, m); }
    if (!m[ziel]) m[ziel] = tief(sd, ziel === "sie" ? zuSieText : zuDuText);
    return m[ziel];
  }
  function umformen(text, ziel, nativ) {
    if (typeof text !== "string" || !text || ziel === nativ) return text;
    return ziel === "sie" ? zuSieText(text) : ziel === "du" ? zuDuText(text) : text;
  }
  /** Urfassung eines Textes erraten: nur Du-Woerter (ausserhalb von Zitaten) = "du", nur Sie-Woerter = "sie", beides oder nichts = null.
      Nur Befehle ohne Fuerwort (Probiere aus) gelten als "du". */
  const SIE_FORMELL = /\bIhr(?:e|en|em|er|es)?\b|\bIhnen\b|[a-zäöüß,;:)] Sie\b|(?:^|[.!?]\s+)Sie (?:können|müssen|dürfen|sollten|möchten|wollen|haben|sind|werden|brauchen|sehen|lernen|erkennen)\b|\b[A-ZÄÖÜ][a-zäöüß]+en Sie\b/;
  /** Strenger Test fuer Du-Ansichten: nur eindeutige Sie-Anrede (Ihnen, "was Sie ...", "schuetzen Sie"), nicht "Sie sind" im Sinn von "sie (Mehrzahl)". */
  const SIE_STRIKT = /\bIhnen\b|[a-zäöüß,;] Ihr(?:e|en|em|er|es)?\b|[a-zäöüß,;] Sie\b/;
  function nativVon(text, ziel) {
    const t = schuetzen(text).t;
    const d = DU_ERKENNEN.test(t), s = (ziel === "du" ? SIE_STRIKT : SIE_FORMELL).test(t);
    if (d && !s) return "du";
    if (s && !d) return "sie";
    if (d && s) return null;
    return BEFEHL_TEST.test(t) ? "du" : null;
  }
  /** Text so, wie ihn die Anrede ziel verlangt, wenn er in der Urfassung nativ vorliegt (null: erraten). */
  function fuer(ziel, text, nativ) {
    if (typeof text !== "string") return text;
    const n = nativ || nativVon(text, ziel);
    return n && n !== ziel ? umformen(text, ziel, n) : text;
  }
  /** Reste der falschen Anrede in einem Text (ohne Zitate und Code): ziel "sie" sucht Du-Woerter, ziel "du" Sie-Formen. Leere Liste = sauber. */
  function reste(text, ziel) {
    const t = schuetzen(text).t;
    const re = ziel === "sie" ? /\b(?:[Dd]u|[Dd]ich|[Dd]ir|[Dd]ein(?:e|en|em|er|es)?)\b/g : new RegExp(SIE_STRIKT.source, "g");
    return t.match(re) || [];
  }

  /* ---------- Oberflaeche: Textbloecke der Seite in der Anrede der Ansicht ---------- */
  // Zitate, Eingaben, Code und Chat-Verlauf bleiben unberuehrt (Wortlaut des Menschen oder Modells)
  const AUS = "textarea,input,select,option,script,style,code,pre,kbd,samp,blockquote,q,.msg,.pb-text,.codeblock,.promptblock,[data-anrede=aus],[contenteditable=true],noscript,svg";
  const BLOCK = "p,li,h1,h2,h3,h4,h5,h6,td,th,dd,dt,summary,label,button,figcaption,legend,div,section,article,aside,header,footer,main,nav,details,form,ul,ol,table,tr,caption,[data-satz]";
  const MARKE = "\u0003";
  const SCHUELERZEILE = /^(?:Zu Aufgabe \d|Zum Zusatz|Tipp \d)/;
  const blockVon = (n) => { let e = n.nodeType === 1 ? n : n.parentElement; while (e && !e.matches(BLOCK)) e = e.parentElement; return e; };
  /** Alle Textbloecke unter wurzel (auch wurzel selbst) in der Anrede ziel; Textknoten eines Blocks werden gemeinsam umgeschrieben, damit Verb und "du" auch ueber <b> und <a> hinweg zusammenfinden. */
  function domBearbeiten(wurzel, ziel) {
    if (!wurzel || (ziel !== "du" && ziel !== "sie") || typeof document === "undefined") return;
    const start = wurzel.nodeType === 1 ? wurzel : wurzel.parentElement;
    if (!start || (start.closest && start.closest(AUS))) return;
    const gruppen = new Map();
    const w = document.createTreeWalker(start, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest(AUS)) continue;
      const b = blockVon(n) || document.body;
      if (!gruppen.has(b)) gruppen.set(b, []);
      gruppen.get(b).push(n);
    }
    for (const [block, knoten] of gruppen) {
      if (knoten.every((n) => n.__anr === n.data)) continue;
      if (SCHUELERZEILE.test(knoten[0].data.trim())) { if (block.setAttribute) block.setAttribute("data-anrede", "aus"); continue; }       // Aufgabenkennung und Hilfekarte der Klasse ("Zu Aufgabe 2, Beschreibe (I):", "Tipp 1 zu Aufgabe 2:"): Wortlaut fuer die Klasse bleibt
      const alt = knoten.map((n) => n.data), ganz = alt.join(MARKE);
      let neu = fuer(ziel, ganz);
      if (neu === ganz && knoten.length > 1 && !nativVon(ganz, ziel)) {
        // gemischter Block (etwa eine Liste von Seitentiteln in beiden Anreden): jeder Textknoten fuer sich
        knoten.forEach((n) => { const t = fuer(ziel, n.data); if (t !== n.data) n.data = t; });
      } else if (neu !== ganz) {
        const teile = neu.split(MARKE);
        if (teile.length === knoten.length) knoten.forEach((n, i) => { if (teile[i] !== n.data) n.data = teile[i]; });
        else knoten.forEach((n) => { const t = fuer(ziel, n.data); if (t !== n.data) n.data = t; });
      }
      for (const n of knoten) n.__anr = n.data;
    }
    for (const el of (start.matches && start.matches("[title],[aria-label],[placeholder]") ? [start] : []).concat([...start.querySelectorAll("[title],[aria-label],[placeholder]")])) {
      if (el.closest(AUS) && !/^(input|textarea)$/i.test(el.tagName)) continue;
      for (const a of ["title", "aria-label", "placeholder"]) { const v = el.getAttribute(a); if (v) { const t = fuer(ziel, v); if (t !== v) el.setAttribute(a, t); } }
    }
  }
  /** Beobachtet wurzel: jeder neue oder geaenderte Text wird in die Anrede gebracht, die zielFn() nennt ("du", "sie" oder null = nichts tun). */
  function beobachten(wurzel, zielFn) {
    const offen = new Set(); let plan = 0;
    const lauf = () => {
      plan = 0;
      const z = zielFn(), liste = [...offen]; offen.clear();
      if (!z) return;
      for (const e of liste) if (e.isConnected) domBearbeiten(e, z);
    };
    const einplanen = () => { if (!plan) plan = (window.requestAnimationFrame || setTimeout)(lauf); };
    const mo = new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") { const b = blockVon(m.target); if (b) offen.add(b); }
        else for (const n of m.addedNodes) { const e = n.nodeType === 1 ? n : n.parentElement; if (e) offen.add(e); }
      }
      if (offen.size) einplanen();
    });
    mo.observe(wurzel, { childList: true, subtree: true, characterData: true });
    return { jetzt() { offen.add(wurzel); lauf(); } };
  }

  /** Ist w eine Du-Befehlsform (frag, frage, lies, uebernimm)? Fuer Pruefungen (tests/anrede-muster.mjs). */
  const duBefehlWort = (w) => { const l = String(w).toLowerCase(); return l.length > 2 && !!(BEFEHL[l] || unregMitVorsilbe(l)); };

  const api = { duBefehlWort, zuSie: zuSieText, zuDu: zuDuText, umformen, seite, nativVon, fuer, reste, domBearbeiten, beobachten, duVerb, sieVerbDu };
  (typeof window !== "undefined" ? window : globalThis).KLAnrede = api;
})();
