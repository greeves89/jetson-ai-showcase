/* KI-Labor: Bausteine fuer Einsteiger.
   1) KL.einwilligung  Einwilligung in einfachen Worten, bevor Kamera oder Mikrofon zum ersten Mal starten.
        await KL.einwilligung.verlangen("kamera", { sendet: true })   // oder "mikro"
        Ist die Zustimmung schon gemerkt (localStorage "kl-einwilligung"), kehrt der Aufruf sofort zurueck. Sonst oeffnet sich eine
        Dialogansicht. Lehnt der Besucher ab, wird ein Error mit name "EinwilligungFehlt" und freundlichem Text geworfen.
        sendet: true  das Bild geht kurz an den Rechner der Seite (Gesicht, Objekt, Anlernen), false  es bleibt im Browser.
   2) KL.last          freundliche Warte- und Fehlerzustaende, wenn der Rechner ausgelastet ist.
        KL.last.post(pfad, obj, signal, bei)   POST wie KL.post, wiederholt bei "ausgelastet" (HTTP 503) bis zu dreimal selbst,
                                               meldet den Zaehler ueber bei({art:"warte", versuch, von, sekunden}) und wirft danach BelegtFehler.
        KL.last.beobachten(bei)                fragt /api/warteschlange und ruft bei({art:"platz", position, wartend}), solange der
                                               Besucher wartet. Gibt eine Stopp-Funktion zurueck.
        KL.last.istBelegtText(text)            erkennt die Meldung "ausgelastet" im Antworttext eines Stroms.
        KL.last.box(text, wiederholen)         Hinweisbox mit Knopf "Noch einmal versuchen".
        KL.last.karte({titel,text,wiederholen,auto,hilfe})  Karte "Der Jetson ist gerade ausgelastet" mit Knopf, Hilfe-Links und genau einem automatischen Versuch nach auto Sekunden; gibt {el, stop}.
        KL.last.dauerMerken(sek) / mittlere() / wartezeitText(n)  Wartezeit-Schaetzung aus den letzten fuenf warmen Antworten dieser Sitzung (nur im Speicher); ohne Messwert gilt STANDARD.gesamtWarm (gemessen).
        KL.last.ersteMerken(sek, kalt) / ersteText(kalt)  Zeit bis zum ersten Wort, getrennt nach kalt (Modell musste geladen werden) und warm; ersteText liefert die EINE Zahl der Warteanzeige ("etwa 30 Sekunden"), aus den Messwerten dieser Sitzung, sonst aus STANDARD (live gemessen: kalt 30 s, warm 4 s).
        KL.last.karte({titel,text,wiederholen,auto,hilfe})  Karte "Der Jetson ist gerade ausgelastet" mit Knopf, Hilfe-Links und genau einem automatischen Versuch nach auto Sekunden; gibt {el, stop}.
   Alle Texte kommen nur per textContent oder h(...) ins DOM. */
(function () {
  "use strict";
  const KL = window.KL;
  const h = KL.h;

  /* ============================================================ Einwilligung */
  /* Drei Arten: "bild" (Kamera ohne Wiedererkennung, auch Anlernen), "ton" (Mikrofon), "biometrisch" (Gesicht: Zahlenlisten zur Wiedererkennung,
     Art. 9 DSGVO). Biometrisch braucht ein unvorbelegtes Kontrollkaestchen plus Knopf und wird nur je Sitzung (sessionStorage)
     gemerkt, die beiden anderen bleiben in localStorage "kl-einwilligung" (Schluessel kamera und mikro). */
  const SCHLUESSEL = "kl-einwilligung", BIO = "kl-einwilligung-bio";
  const imSpeicher = {};               // Rueckfall, wenn der Speicher nicht geht: gilt bis zum Neuladen
  const SPEICHER_KEY = { bild: "kamera", ton: "mikro" };
  function lesen() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem(SCHLUESSEL) || "{}") || {}; } catch (e) { o = {}; }
    try { if (sessionStorage.getItem(BIO)) o.biometrisch = sessionStorage.getItem(BIO); } catch (e) { /* ohne Speicher */ }
    return Object.assign({}, imSpeicher, o && typeof o === "object" ? o : {});
  }
  function merken(typ) {
    const heute = new Date().toISOString().slice(0, 10);
    imSpeicher[typ] = heute;
    if (typ === "biometrisch") { try { sessionStorage.setItem(BIO, heute); } catch (e) { /* nur im Speicher */ } return; }
    let o = {};
    try { o = JSON.parse(localStorage.getItem(SCHLUESSEL) || "{}") || {}; } catch (e) { o = {}; }
    o[SPEICHER_KEY[typ]] = heute;
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(o)); } catch (e) { /* nur im Speicher */ }
  }
  const gespeichert = (typ) => { const o = lesen(); return !!(typ === "biometrisch" ? o.biometrisch : (o[SPEICHER_KEY[typ]] || o[typ])); };

  const ARTEN = {
    bild: {
      icon: "camera", titel: "Darf die Seite deine Kamera nutzen?", ja: "Einverstanden, Kamera nutzen", nein: "Ohne Kamera weitermachen", frei: "Kamera",
      wozu: "Der Rechner soll dein Kamerabild auswerten und dir zeigen, was er erkennt, zum Beispiel Gegenstände.",
      wohinSendet: "Jedes Bild geht nur für einen Augenblick an den Rechner dieser Seite. Er wertet es aus und schickt das Ergebnis zurück.",
      wohinLokal: "Das Bild bleibt in deinem Browser. Es wird nicht verschickt.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video.",
      abgelehnt: "Du hast die Kamera nicht freigegeben. Das ist in Ordnung. Du kannst mit den Beispielbildern weitermachen oder die Kamera später starten.",
      abgelehntOhne: "Du hast die Kamera nicht freigegeben. Das ist in Ordnung. Dieses Labor braucht dafür deine Kamera, du kannst sie später starten.",
    },
    ton: {
      icon: "mic", titel: "Darf die Seite dein Mikrofon nutzen?", ja: "Einverstanden, Mikrofon nutzen", nein: "Ohne Mikrofon weitermachen", frei: "Mikrofon",
      wozu: "Der Rechner soll hören, was du sagst, und es als Text aufschreiben.",
      wohinSendet: "Die Aufnahme geht einmal an den Rechner dieser Seite. Er schreibt sie als Text auf und schickt den Text zurück.",
      wohinLokal: "Die Aufnahme bleibt in deinem Browser.",
      speichern: "Es wird nichts gespeichert: keine Aufnahme, kein Ton. Nach der Auswertung ist sie weg.",
      abgelehnt: "Du hast das Mikrofon nicht freigegeben. Das ist in Ordnung. Du kannst stattdessen eine Audiodatei wählen oder es später noch einmal versuchen.",
      box: "Ich willige ein, dass meine Aufnahme zum Aufschreiben kurz verarbeitet wird.",
    },
    biometrisch: {
      icon: "scan-face", titel: "Gesichtserkennung: ausdrücklich einwilligen", ja: "Einwilligen und Kamera starten", nein: "Ohne Kamera weitermachen", frei: "Gesichtserkennung",
      wozu: "Der Rechner soll Gesichter in deinem Kamerabild finden und daraus Zahlenlisten bilden, mit denen sich Gesichter vergleichen und wiedererkennen lassen.",
      wohinSendet: "Jedes Bild geht nur für einen Augenblick an den Rechner dieser Seite. Er wertet es aus und schickt das Ergebnis zurück.",
      wohinLokal: "Das Bild bleibt in deinem Browser. Es wird nicht verschickt.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video. Zahlenlisten verfallen mit deiner Sitzung.",
      abgelehnt: "Du hast nicht eingewilligt. Das ist in Ordnung. Du kannst mit den Beispielbildern weitermachen.",
      abgelehntOhne: "Du hast nicht eingewilligt. Das ist in Ordnung. Dieses Labor arbeitet nur mit deiner Kamera, Beispielbilder gibt es hier nicht. Ohne Kamera zeigt dir das Objekt-Labor mit Beispielbildern, wie ein Computer Bilder auswertet.",
      box: "Ich willige ein, dass mein Kamerabild zur Gesichtserkennung kurz verarbeitet wird.",
    },
  };
  /* Zusatz je Labor (Seiten-ID), wenn dort etwas auf dem Rechner der Seite zurueckbleibt */
  const ZUSATZ = {
    anlernen: "Beim Anlernen merkt sich der Rechner für etwa 30 Minuten Zahlenwerte aus deinen Bildern, nicht die Bilder selbst. Danach vergisst er sie. Zeige ihm Gegenstände, keine Personen.",
  };
  /* Texte der Einwilligung je Labor, wenn sie vom Gesichts-Labor abweichen (Hände und Gesichter: kein Wiedererkennen, dafür Ausdruck) */
  const LABOR_TEXT = {
    "koerperhaltung": {
      titel: "Körperhaltung: ausdrücklich einwilligen",
      wozu: "Der Rechner soll in deinem Kamerabild ein Skelett aus Punkten auf Schultern, Armen, Hüfte und Beinen finden, Winkel berechnen und Übungen zählen. Personen wiedererkennen kann er damit nicht. Haltung und Bewegung können trotzdem persönlich sein.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video, keine Punkte. Nach der Auswertung eines Bildes ist es weg. Der Zähler endet mit der Verbindung.",
      box: "Ich willige ein, dass mein Kamerabild zur Erkennung meiner Körperhaltung kurz verarbeitet wird.",
    },
    "hand-gesicht": {
      titel: "Hände und Gesichter: ausdrücklich einwilligen",
      wozu: "Der Rechner soll Hände und Gesichter in deinem Kamerabild finden, die Haltung der Finger deuten und den Gesichtsausdruck schätzen. Personen wiedererkennen kann er damit nicht.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video, keine Zahlenlisten. Nach der Auswertung eines Bildes ist es weg.",
      box: "Ich willige ein, dass mein Kamerabild zur Erkennung von Händen, Gesichtern und Gesichtsausdruck kurz verarbeitet wird.",
    },
    "bild-schuetzen": {
      wozu: "Der Rechner soll dich im Kamerabild vom Hintergrund trennen und Gesichter finden, um sie unkenntlich zu machen. Wiedererkennen oder Namen zuordnen kann er damit nicht.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video. Nach der Auswertung eines Bildes ist es weg. Das Bild auf deinem Bildschirm links bleibt in deinem Browser.",
    },
    fingeralphabet: {
      titel: "Fingeralphabet: Kamera für deine Hand",
      wozu: "Der Rechner soll deine Hand in deinem Kamerabild finden und aus der Haltung der Finger einen Buchstaben des Fingeralphabets lesen. Personen erkennt er damit nicht, Gebärdensprache übersetzt er nicht.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video, keine Handdaten, auch nicht das Wort, das du buchstabierst.",
    },
    "text-lesen": {
      titel: "Text auf Papier lesen: Kamera nutzen?",
      wozu: "Der Rechner soll Text auf Papier in deinem Kamerabild finden und lesen, zum Beispiel auf einem Zettel, in einem Heft oder auf einer Speisekarte. Halte nur Papier ins Bild, das du lesen darfst. Briefe und Rechnungen anderer Personen gehören nicht in die Kamera.",
      speichern: "Es wird nichts gespeichert: kein Foto, kein Video, auch nicht der gelesene Text. Nach der Auswertung eines Bildes ist es weg.",
    },
  };
  const BIO_LABORE = new Set(["gesicht", "hand-gesicht", "koerperhaltung"]);      // nur das Gesichts-Labor bildet Zahlenlisten zur Wiedererkennung; "anlernen" lernt Gegenstände und fragt wie das Objekt-Labor nach der Kamera
  const MIT_BEISPIELEN = new Set(["objekt", "anlernen", "whisper"]);      // Labore, in denen es Beispiele ohne Kamera gibt (Katalog beispiele/manifest.json)
  /* Alters- und Elternhinweis, steht oben im Dialog. Bewusst ohne Abfrage: Die Seite prueft kein Alter und gibt kein Schutzversprechen. */
  const ALTER_HINWEIS = ["Nutzbar ab 16 Jahren.", "Jüngere nur mit Einverständnis der Eltern. Die Seite prüft dein Alter nicht."];
  const aktuelleSeite = () => (location.pathname.replace(/^\/|\/$/g, "") || "start");
  const typVon = (art, opt) => (opt && opt.typ) || (art === "mikro" ? "ton" : BIO_LABORE.has(aktuelleSeite()) ? "biometrisch" : "bild");

  let offen = null;                    // laufende Abfrage: Doppelklicks teilen sich dieselbe Ansicht

  function einwilligungFehlt(text) {
    const e = new Error(text);
    e.name = "EinwilligungFehlt";
    return e;
  }

  /** Fokusfalle fuer modale Dialoge: Tab und Umschalt+Tab laufen im Fenster im Kreis und fuehren nie in die Browserleiste oder auf die Seite dahinter. */
  function fokusFalle(dlg) {
    dlg.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
      const liste = [...dlg.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex]")]
        .filter((el) => !el.disabled && el.tabIndex >= 0 && !el.closest("[hidden]") && el.getClientRects().length);
      if (!liste.length) { e.preventDefault(); return; }
      const erst = liste[0], letzt = liste[liste.length - 1], jetzt = document.activeElement;
      if (e.shiftKey && (jetzt === erst || jetzt === dlg || !dlg.contains(jetzt))) { e.preventDefault(); letzt.focus(); }
      else if (!e.shiftKey && (jetzt === letzt || !dlg.contains(jetzt))) { e.preventDefault(); erst.focus(); }
    });
  }

  function dialogOeffnen(typ, opt) {
    const a = ARTEN[typ];
    const lab = aktuelleSeite();
    const bio = typ === "biometrisch";
    const haken = !!a.box;               // Gesicht und Mikrofon: ausdrückliches Kästchen, nie vorbelegt
    const punkte = [
      ["sparkles", "Wozu", (LABOR_TEXT[lab] || {}).wozu || a.wozu],
      [opt.sendet ? "send" : "lock", "Wohin", opt.sendet ? a.wohinSendet : a.wohinLokal],
      ["shield-check", "Was bleibt", ((LABOR_TEXT[lab] || {}).speichern || a.speichern) + (ZUSATZ[lab] ? " " + ZUSATZ[lab] : "")],
      ["power", "Stoppen und widerrufen", "Du kannst jederzeit stoppen und deine Einwilligung unten auf der Seite oder unter „Ist das sicher?“ widerrufen." + (bio ? " Die gemerkte Zustimmung gilt nur für diese Sitzung." : "")],
    ];
    if (bio) punkte.push(["users", "Wer ins Bild darf", "Nur du selbst oder Personen, die zugestimmt haben."]);
    punkte.push(["badge-check", "Kosten", "Kostenlos und ohne Anmeldung."]);
    return new Promise((fertig, fehl) => {
      let antwort = false;
      const id = "einw-" + typ;
      const beispiele = h("div", { class: "einw-beispiele", hidden: true });
      const dlg = h("dialog", { class: "einw", "aria-labelledby": id + "-t", "aria-describedby": id + "-l" });
      const schliessen = (ja) => {
        antwort = ja;
        if (dlg.close) dlg.close();                                          // loest das Ereignis close selbst aus
        else { dlg.removeAttribute("open"); dlg.dispatchEvent(new Event("close")); }
      };
      const ja = h("button", { type: "button", class: "btn primary", disabled: haken, onclick: () => schliessen(true) }, KL.icon("camera" === a.icon ? "camera" : a.icon), a.ja);
      const kaestchen = haken ? h("input", { type: "checkbox", id: id + "-ok", onchange: (e) => { ja.disabled = !e.target.checked; } }) : null;   // bewusst nicht vorbelegt
      const datenschutz = String((KL.seite || {}).datenschutz_url || "");
      const nein = h("button", { type: "button", class: "btn", onclick: () => schliessen(false) }, a.nein);
      // Native append schreibt null als Text "null" in den Dialog: leere Teile gar nicht erst uebergeben
      dlg.append(...[
        h("div", { class: "einw-kopf" },
          h("div", { class: "einw-icon", "aria-hidden": "true" }, KL.icon(a.icon)),
          h("h2", { id: id + "-t" }, (LABOR_TEXT[lab] || {}).titel || a.titel)),
        h("p", { class: "einw-alter" }, h("span", { class: "einw-alter-ic", "aria-hidden": "true" }, KL.icon("users")), h("span", null, h("b", null, ALTER_HINWEIS[0]), " ", ALTER_HINWEIS[1])),
        h("p", { class: "einw-lead", id: id + "-l" }, "Kurz erklärt, was dann passiert:"),
        h("ul", { class: "einw-liste" }, punkte.map(([ic, kopf, text]) =>
          h("li", null, h("span", { class: "einw-ic", "aria-hidden": "true" }, KL.icon(ic)), h("div", null, h("b", null, kopf), h("span", null, text))))),
        haken ? h("label", { class: "einw-box", for: id + "-ok" }, kaestchen, h("span", null, (LABOR_TEXT[lab] || {}).box || a.box)) : null,
        h("p", { class: "einw-klein" }, "Danach fragt dich noch dein Browser. Das ersetzt deine Einwilligung hier nicht und umgekehrt. ",
          h("a", { href: "/sicherheit-einfach", onclick: () => schliessen(false) }, "Mehr dazu: Ist das sicher?"),
          /^https:\/\//.test(datenschutz) ? [" ", h("a", { href: datenschutz, rel: "noopener", target: "_blank" }, "Datenschutzerklärung")] : null),
        h("div", { class: "einw-fuss" }, beispiele,
          h("div", { class: "einw-aktion" }, nein, ja))].filter(Boolean));
      const ausloeser = document.activeElement;                           // der Knopf, der die Frage ausgeloest hat (z. B. Kamera starten)
      const fokusZurueck = () => {
        // Der Ausloeser ist waehrend der Anfrage oft gesperrt (kann keinen Fokus nehmen): kurz warten, bis er wieder frei ist. Nur wenn der Fokus sonst verloren waere.
        let n = 0;
        const t = setInterval(() => {
          const leer = !document.activeElement || document.activeElement === document.body;
          if (!leer || !ausloeser || !ausloeser.isConnected || ++n > 30) { clearInterval(t); return; }
          if (!ausloeser.disabled) { try { ausloeser.focus({ preventScroll: true }); } catch (e) { /* egal */ } clearInterval(t); }
        }, 100);
      };
      dlg.addEventListener("close", () => {
        if (dlg.parentNode) dlg.remove();
        offen = null;
        if (ausloeser && ausloeser !== document.body) fokusZurueck();
        if (antwort) { merken(typ); aktualisiereFuss(); fertig(true); }
        else fehl(einwilligungFehlt(MIT_BEISPIELEN.has(lab) || !a.abgelehntOhne ? a.abgelehnt : a.abgelehntOhne));
      }, { once: true });
      dlg.addEventListener("cancel", () => { antwort = false; });      // Esc: Dialog schliesst selbst, close folgt
      fokusFalle(dlg);
      document.body.append(dlg);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      try { (kaestchen || nein).focus({ preventScroll: true }); } catch (e) { /* egal */ }
      dlg.scrollTop = 0;                                                                   // der Hinweis zu Alter und Eltern oben soll zuerst im Bild stehen      // Tastatur: Fokus startet im Dialog, Esc schliesst ihn
      // Ohne Kamera: fertige Beispiele dieses Labors mit Vorschaubild ueber den Knoepfen anbieten (aus dem Beispielkatalog, gleiche Karten wie auf der Seite)
      const galerie = KL.beispiel && KL.beispiel.galerie;
      if (typ !== "ton" && galerie) {
        galerie(lab, { bei: () => schliessen(false) }).then((g) => {
          if (!g || !dlg.isConnected) return;
          beispiele.append(g);
          beispiele.hidden = false;
        });
        return;
      }
      // Mikrofon: Beispiele sind Audiodateien ohne Vorschaubild, daher Textkarten
      KL.beispiele().then((m) => {
        const liste = (m.usecases || []).filter((u) => u.lab === lab && !u.live).slice(0, 3);
        if (!liste.length || !dlg.isConnected) return;
        beispiele.append(h("p", { class: "einw-klein" }, "Ohne Mikrofon ausprobieren:"),
          h("div", { class: "einw-bsp" }, liste.map((u) => h("a", { class: "chip", href: "/" + lab + "?beispiel=" + encodeURIComponent(u.id), onclick: () => schliessen(false) }, u.titel))));
        beispiele.hidden = false;
      }).catch(() => { /* ohne Katalog bleibt der Dialog schlicht */ });
    });
  }

  /* Laufende Kamera- und Mikrofonstroeme merken, damit ein Widerruf sie sofort stoppen kann */
  const strome = new Set();
  try {
    const md = navigator.mediaDevices;
    if (md && md.getUserMedia) {
      const orig = md.getUserMedia.bind(md);
      md.getUserMedia = (c) => orig(c).then((st) => { strome.add(st); return st; });
    }
  } catch (e) { /* ohne Zugriff bleibt es beim normalen Stoppen der Labore */ }

  KL.einwilligung = {
    /** true, wenn der Besucher schon zugestimmt hat. art: "kamera" | "mikro" (wie verlangen) oder direkt "bild" | "ton" | "biometrisch". */
    gegeben(art, opt) { const t = ARTEN[art] ? art : typVon(art, opt); return gespeichert(t); },
    /** Zeigt bei Bedarf die Einwilligung. Loest bei Zustimmung auf, sonst Error "EinwilligungFehlt". opt: {sendet, typ} */
    verlangen(art, opt) {
      const typ = ARTEN[art] ? art : typVon(art, opt);
      if (!ARTEN[typ]) return Promise.reject(new Error("Unbekannte Einwilligung: " + art));
      if (gespeichert(typ)) return Promise.resolve(true);
      if (!offen) offen = dialogOeffnen(typ, Object.assign({ sendet: true }, opt || {}));
      return offen;
    },
    /** Nimmt die Zustimmung zurueck (typ leer: alle), loescht den gemerkten Eintrag und stoppt laufende Kamera und Mikrofon. */
    widerrufen(typ) {
      const alle = !typ;
      for (const t of Object.keys(ARTEN)) {
        if (!alle && t !== typ) continue;
        delete imSpeicher[t];
        if (t === "biometrisch") { try { sessionStorage.removeItem(BIO); } catch (e) { /* egal */ } continue; }
        try { const o = JSON.parse(localStorage.getItem(SCHLUESSEL) || "{}") || {}; delete o[SPEICHER_KEY[t]]; delete o[t]; localStorage.setItem(SCHLUESSEL, JSON.stringify(o)); } catch (e) { /* egal */ }
      }
      for (const st of strome) { try { st.getTracks().forEach((x) => x.stop()); } catch (e) { /* egal */ } }
      strome.clear();
      document.dispatchEvent(new CustomEvent("kl:widerruf", { detail: { typ: typ || "alle" } }));
      aktualisiereFuss();
    },
    arten: () => Object.keys(ARTEN),
    name: (typ) => ARTEN[typ].frei,
  };

  /* Knopf "Einwilligung widerrufen" in der Fusszeile, sichtbar nur, solange eine Zustimmung gemerkt ist */
  let fussKnopf = null;
  function aktualisiereFuss() {
    const fuss = document.getElementById("fuss");
    if (!fuss) return;
    if (!fussKnopf) {
      fussKnopf = h("p", { class: "fuss-widerruf" }, h("button", { type: "button", class: "btn klein", onclick: () => KL.einwilligung.widerrufen() }, KL.icon("undo-2"), "Einwilligung für Kamera und Mikrofon widerrufen"));
      fuss.append(fussKnopf);
    }
    fussKnopf.hidden = !KL.einwilligung.arten().some((t) => gespeichert(t));
  }
  document.addEventListener("DOMContentLoaded", aktualisiereFuss);
  setTimeout(aktualisiereFuss, 0);

  /* ============================================================ Last und Warteschlange */
  const MAX_WIEDERHOLUNGEN = 3;
  const TEXT_BELEGT = "Der Rechner ist gerade ausgelastet, weil viele Menschen das Labor nutzen. Du hast nichts falsch gemacht. Versuch es gleich noch einmal.";

  class BelegtFehler extends Error {
    constructor(text, info) { super(text); this.name = "BelegtFehler"; this.info = info || {}; }
  }
  function schlafen(ms, signal) {
    return new Promise((ok, fehl) => {
      const abbruch = () => { clearTimeout(t); const e = new Error("abgebrochen"); e.name = "AbortError"; fehl(e); };
      const t = setTimeout(() => { if (signal) signal.removeEventListener("abort", abbruch); ok(); }, ms);
      if (signal) { if (signal.aborted) abbruch(); else signal.addEventListener("abort", abbruch, { once: true }); }
    });
  }

  KL.last = {
    MAX_WIEDERHOLUNGEN,
    TEXT: TEXT_BELEGT,
    BelegtFehler,
    schlafen,
    istBelegtText: (t) => /ausgelastet|gerade belegt/i.test(String(t || "")),
    /** Gemessene Antworten dieser Sitzung (nur im Arbeitsspeicher, nichts wird gespeichert): Sekunden von Senden bis Antwortende, die letzten fuenf. */
    messungen: [],
    /** Mittlere Dauer einer Antwort in Sekunden aus den letzten Antworten dieser Sitzung, ohne Messwert null (dann gibt es keine Schaetzung, nur die ehrliche Spanne). */
    mittlere() {
      const m = KL.last.messungen;
      return m.length ? Math.round(m.reduce((a, b) => a + b, 0) / m.length) : null;
    },
    /** Merkt die Gesamtdauer einer fertigen Antwort (Sekunden, Warten eingerechnet). */
    dauerMerken(sek) {
      if (!(sek > 0) || !isFinite(sek)) return;
      KL.last.messungen.push(Math.round(sek));
      if (KL.last.messungen.length > 5) KL.last.messungen.shift();
    },
    /** Sekunden als Text: "etwa 30 Sekunden" oder "etwa 2 Minuten". */
    sekundenText(sek) {
      if (sek < 75) return "etwa " + Math.max(10, Math.round(sek / 10) * 10) + " Sekunden";
      const min = Math.round(sek / 60);
      return min <= 1 ? "etwa eine Minute" : "etwa " + min + " Minuten";
    },
    /** Geschaetzte Wartezeit bei Platz n (Mittel der letzten Antworten mal Platz, Platz 1 wartet nur auf den Rest der laufenden Antwort).
        Ohne eigenen Messwert: der gemessene Standard (STANDARD.gesamtWarm). */
    wartezeitText(n) {
      const mit = KL.last.mittlere() == null ? KL.last.STANDARD.gesamtWarm : KL.last.mittlere();
      return KL.last.sekundenText(Math.max(10, n === 1 ? mit / 2 : (n - 0.5) * mit));
    },
    /** Gemessene Standardwerte (Live-Seite, Dezember 2026), solange diese Sitzung noch keine eigene Messung hat: Sekunden bis zum ersten Wort (kalt = Modell nicht im Speicher) und bis zur fertigen Antwort. */
    STANDARD: { ersteKalt: 30, ersteWarm: 4, gesamtWarm: 15 },
    /** Zeit bis zum ersten Wort (Sekunden), die letzten fuenf Antworten dieser Sitzung, getrennt nach kalt und warm, nur im Speicher. */
    erste: { kalt: [], warm: [] },
    ersteMerken(sek, kalt) {
      if (!(sek >= 0) || !isFinite(sek)) return;
      const l = KL.last.erste[kalt ? "kalt" : "warm"];
      l.push(sek);
      if (l.length > 5) l.shift();
    },
    ersteMittel(kalt) { const m = KL.last.erste[kalt ? "kalt" : "warm"]; return m.length ? m.reduce((x, y) => x + y, 0) / m.length : null; },
    /** Die eine Zahl der Warteanzeige: Sekunden bis zum ersten Wort fuer den gemessenen Zustand (kalt oder warm). */
    ersteSekunden(kalt) { const e = KL.last.ersteMittel(kalt); return e == null ? KL.last.STANDARD[kalt ? "ersteKalt" : "ersteWarm"] : e; },
    ersteText(kalt) {
      const e = KL.last.ersteSekunden(kalt);
      return "etwa " + (e < 10 ? Math.max(1, Math.round(e)) : Math.round(e / 5) * 5) + " Sekunden";
    },
    /** Satz zur Platznummer mit geschaetzter Wartezeit, z. B. "Du bist Nr. 2 in der Warteschlange. Geschätzte Wartezeit: etwa 40 Sekunden." */
    platzText(info, anrede) {
      const n = info && info.position;
      if (!n) return "";
      const w = KL.last.wartezeitText(n);
      const sie = anrede === "sie";
      return (n === 1 ? (sie ? "Sie sind als Nächster dran." : "Du bist als Nächster dran.") : (sie ? "Sie sind Nr. " : "Du bist Nr. ") + n + " in der Warteschlange.") + " Geschätzte Wartezeit: " + w + ".";
    },
    /** Satz zum automatischen Wiederholen, z. B. "Neuer Versuch in 20 s (einmal automatisch)." */
    warteText(info) {
      return "Der Rechner ist gerade ausgelastet, nichts falsch gemacht. Neuer Versuch in " + info.sekunden + " s " + (info.von > 1 ? "(Wiederholung " + info.versuch + " von " + info.von + ")." : "(einmal automatisch).");
    },
    /** POST mit JSON. Bei "ausgelastet" wiederholen (Standard dreimal; opt.max und opt.sek ueberschreiben, der Chat wiederholt einmal nach 20 s), danach BelegtFehler. */
    async post(pfad, obj, signal, bei, opt) {
      const max = (opt && opt.max) || MAX_WIEDERHOLUNGEN;
      for (let versuch = 1; ; versuch++) {
        const r = await fetch(pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj || {}), signal });
        if (r.status !== 503 && r.status !== 429) return r;
        let d = null;
        try { d = await r.clone().json(); } catch (e) { /* kein JSON */ }
        if (!d || !(d.belegt || d.limit)) return r;
        if (d.limit) throw new BelegtFehler(String(d.fehler || "Bitte warte einen Moment."), { art: "limit" });
        if (versuch > max) throw new BelegtFehler(TEXT_BELEGT, { art: "belegt", versuche: versuch });
        const sek = opt && opt.sek ? opt.sek : Math.max(3, Math.min(20, Number(d.wiederholen_s) || 8));
        for (let rest = sek; rest > 0; rest--) {
          if (bei) bei({ art: "warte", versuch, von: max, sekunden: rest });
          await schlafen(1000, signal);
        }
      }
    },
    /** Fragt die eigene Platznummer ab, solange gewartet wird. bei({art:"platz", position, wartend}). Gibt die Stopp-Funktion zurueck. */
    beobachten(bei) {
      let weg = false, timer = null;
      const runde = async () => {
        if (weg) return;
        try {
          const r = await fetch("/api/warteschlange", { cache: "no-store" });
          const d = r.ok ? await r.json() : null;
          if (!weg && d && d.meine_position > 0) bei({ art: "platz", position: d.meine_position, wartend: d.wartend });
        } catch (e) { /* kein Platzzaehler, die Anfrage laeuft trotzdem */ }
        if (!weg) timer = setTimeout(runde, 1500);
      };
      timer = setTimeout(runde, 1200);
      return () => { weg = true; clearTimeout(timer); };
    },
    /** Hinweisbox mit Wiederholknopf. */
    box(text, wiederholen) {
      return h("div", { class: "last-box", role: "status" },
        KL.icon("hourglass"),
        h("div", { class: "last-text" }, h("p", null, text),
          wiederholen ? h("button", { type: "button", class: "btn klein", onclick: wiederholen }, KL.icon("refresh-cw"), "Noch einmal versuchen") : null));
    },
    /** Karte "Der Jetson ist gerade ausgelastet": Titel, Text, Knopf "Noch einmal versuchen", Hinweis, was inzwischen hilft (opt.hilfe: Knoten),
        und auf Wunsch (opt.auto Sekunden) ein automatischer Versuch, genau einmal. Gibt {el, stop} zurueck; stop beendet den Zaehler (Seitenwechsel, Klick). */
    karte(opt) {
      const o = opt || {};
      let rest = o.auto || 0, timer = null, fertig = false;
      const satz = h("p", { class: "last-auto", hidden: !rest });
      const stop = () => { fertig = true; clearInterval(timer); satz.hidden = true; };
      const los = () => { if (fertig) return; stop(); if (o.wiederholen) o.wiederholen(); };
      const zeige = () => { satz.textContent = "Ich versuche es in " + rest + " Sekunden automatisch noch einmal, genau einmal."; };
      const el = h("div", { class: "last-box last-karte", role: "status", dataset: { testid: "chat-ausfall" } },
        KL.icon("hourglass"),
        h("div", { class: "last-text" },
          h("h3", { class: "last-titel" }, o.titel || "Der Jetson ist gerade ausgelastet"),
          h("p", null, o.text || "Das liegt nicht an dir. Der Rechner bearbeitet gerade andere Fragen."),
          satz,
          o.wiederholen ? h("button", { type: "button", class: "btn klein last-nochmal", onclick: los }, KL.icon("refresh-cw"), "Noch einmal versuchen") : null,
          o.hilfe ? h("div", { class: "last-hilfe" }, h("p", null, h("b", null, "Bis dahin hilft: ")), o.hilfe) : null));
      if (rest) {
        zeige();
        timer = setInterval(() => { if (!el.isConnected) { stop(); return; } rest--; if (rest <= 0) { los(); return; } zeige(); }, 1000);
      }
      return { el, stop };
    },
  };

  /* ============================================================ Willkommen (Rollenwahl als kleines Fenster)
     KL.willkommen.beimStart()  nach dem ersten Rendern: zeigt das Fenster nur beim ersten Besuch der Startseite (Pfad /), nie auf Lektionsseiten,
                                nicht mit gespeichertem Weg (kl-weg), nicht mit ?weg= in der Adresse, nicht nach "Später" (kl-willkommen),
                                nicht bei navigator.webdriver (Tests, Crawler), ausser die Adresse hat ?willkommen=1.
     KL.willkommen.oeffnen({aendern})  dasselbe Fenster auf Wunsch ("Rollenname wie im Fenster (z. B. "Ich will KI verstehen)" in der Kopfzeile). Die Wahl laeuft ueber KL.wegWaehlen (app.js),
                                es wird nichts gesendet. Texte: INHALT.willkommen (content-laien.js). */
  const WK = "kl-willkommen";
  const wkGesehen = () => { try { if (localStorage.getItem(WK)) return true; } catch (e) { /* ohne Speicher */ } try { return !!sessionStorage.getItem(WK); } catch (e) { return false; } };
  const wkMerken = () => { try { localStorage.setItem(WK, "1"); } catch (e) { try { sessionStorage.setItem(WK, "1"); } catch (e2) { /* nur bis zum Neuladen */ } } };
  function wkErstbesuch() {
    try {
      const q = new URLSearchParams(location.search);
      if (location.pathname.replace(/\/+$/, "") !== "") return false;                  // nur die Startseite
      if (q.has("weg")) return false;                                                   // Klassenlink oder Verweis mit Weg
      if (navigator.webdriver && q.get("willkommen") !== "1") return false;             // Tests und Crawler nicht stoeren
      return !KL.weg && !wkGesehen();
    } catch (e) { return false; }
  }
  let wkOffen = null;
  function willkommenOeffnen(opt) {
    if (wkOffen) return wkOffen;
    const T = KL.INHALT && KL.INHALT.willkommen;
    const wege = KL.wegListe ? KL.wegListe() : [];
    if (!T || !wege.length || !KL.wegWaehlen) return null;
    const aendern = !!(opt && opt.aendern);
    const vorher = document.activeElement;
    const aktiv = KL.weg;
    let wahl = null;
    const dlg = h("dialog", { class: "wk", "aria-labelledby": "wk-t", "aria-describedby": "wk-s" });
    const zu = (w) => { wahl = w || null; if (dlg.close) dlg.close(); else { dlg.removeAttribute("open"); dlg.dispatchEvent(new Event("close")); } };
    const knoepfe = wege.map((w) => h("button", { type: "button", class: "wk-weg" + (aendern && aktiv === w.id ? " aktiv" : ""), dataset: { weg: w.id },
      "aria-pressed": aendern ? String(aktiv === w.id) : null, onclick: () => zu(w.id) },
      h("span", { class: "wk-ic", "aria-hidden": "true" }, KL.icon(w.symbol)),
      h("span", { class: "wk-text" }, h("b", null, w.titel), w.kurz ? h("span", { class: "wk-kurz" }, w.kurz) : null, (T.kamera || {})[w.id] ? h("small", null, T.kamera[w.id]) : null)));
    // Fortschritt merken: kleiner Schalter, nie vorbelegt (ausser es ist schon eingewilligt); wirkt erst beim Schliessen
    let merken = !!KL.merken;
    const schalter = h("button", { type: "button", class: "wk-merken", role: "switch", "aria-checked": String(merken),
      onclick: () => { merken = !merken; schalter.setAttribute("aria-checked", String(merken)); } },
      h("span", { class: "wk-merken-knopf", "aria-hidden": "true" }), h("span", { class: "wk-merken-text" }, T.merken));
    // Ein Name je Aktion: das X heisst "Schliessen" (nur als aria-label, es zeigt kein Wort), der Knopf in der Fusszeile "Später entscheiden" (Erstbesuch) bzw. "Schließen" (Weg ändern)
    const x = h("button", { type: "button", class: "wk-x", "aria-label": "Schließen", title: "Schließen", onclick: () => zu(null) }, KL.icon("x"));
    dlg.append(
      x,
      h("h2", { id: "wk-t", tabindex: "-1" }, T.titel),
      h("p", { class: "wk-satz", id: "wk-s" }, T.satz),
      h("div", { class: "wk-wege" }, knoepfe),
      schalter,
      h("div", { class: "wk-aktion" }, h("button", { type: "button", class: "btn wk-spaeter", onclick: () => zu(null) }, aendern ? "Schließen" : "Später entscheiden")),
      h("p", { class: "wk-klein" }, h("span", { "aria-hidden": "true" }, KL.icon("lock")), h("span", null, T.hinweis)));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) zu(null); });          // Klick neben das Fenster wie "Später"
    dlg.addEventListener("close", () => {
      if (dlg.parentNode) dlg.remove();
      wkOffen = null;
      wkMerken();                                                                       // gesehen: erscheint nicht wieder von selbst
      if (merken !== !!KL.merken && KL.merkenSetzen) KL.merkenSetzen(merken);            // Einwilligung zum Merken des Fortschritts, nur auf ausdruecklichen Schalter
      if (wahl) KL.wegWaehlen(wahl);
      if (document.activeElement && document.activeElement !== document.body) return;      // die Rollenwahl hat den Fokus schon auf die neue Ueberschrift gesetzt
      const ziel = vorher && vorher.isConnected && vorher !== document.body ? vorher : document.getElementById("inhalt");
      try { if (ziel) ziel.focus({ preventScroll: true }); } catch (e) { /* egal */ }
    }, { once: true });                                                                 // Esc: dialog schliesst selbst, close folgt wie bei "Später"
    wkOffen = dlg;
    fokusFalle(dlg);
    document.body.append(dlg);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    try { dlg.querySelector("#wk-t").focus({ preventScroll: true }); } catch (e) { /* egal */ }      // Fokus auf die Überschrift: keine Kachel wirkt vorgewählt; Tab führt zur ersten Kachel (focus-visible)
    return dlg;
  }
  KL.willkommen = {
    oeffnen: willkommenOeffnen,
    /** Schliesst ein offenes Fenster wie "Spaeter" (Adresswechsel); ohne offenes Fenster geschieht nichts. */
    schliessen() { const d = wkOffen; if (d) { if (d.close) d.close(); else { d.removeAttribute("open"); d.dispatchEvent(new Event("close")); } } },
    beimStart() {
      if (!wkErstbesuch()) return;
      requestAnimationFrame(() => setTimeout(() => { if (wkErstbesuch() && !document.querySelector("dialog[open]")) willkommenOeffnen({}); }, 500));
    },
  };

  /* ============================================================ Baustein: Zustimmungen ansehen und zuruecknehmen (Seite sicherheit-einfach) */
  KL.widgets["einwilligung-verwalten"] = function (root) {
    const status = h("p", { class: "g-fuss", role: "status", "aria-live": "polite" });
    const zeilen = KL.einwilligung.arten().map((art) => {
      const text = h("span", { class: "chip" });
      const knopf = h("button", { type: "button", class: "btn klein" }, "Widerrufen");
      const zeigen = () => {
        const ja = KL.einwilligung.gegeben(art);
        text.textContent = ja ? "Zugestimmt" : "Nicht zugestimmt";
        text.classList.toggle("live", ja);
        knopf.disabled = !ja;
      };
      knopf.addEventListener("click", () => {
        KL.einwilligung.widerrufen(art);
        zeigen();
        status.textContent = KL.einwilligung.name(art) + ": Deine Einwilligung ist widerrufen, der gemerkte Eintrag ist gelöscht und eine laufende Kamera ist aus. Beim nächsten Start fragt die Seite wieder.";
      });
      zeigen();
      return KL.zeile(KL.einwilligung.name(art), [text, knopf]);
    });
    root.append(KL.gruppe(null, zeilen, { fuss: "Die Zustimmung gilt nur in diesem Browser. Für Gesichtserkennung gilt sie nur für die laufende Sitzung. Der Browser selbst fragt zusätzlich nach." }), status);
    return { destroy() {} };
  };
})();
