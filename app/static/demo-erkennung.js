/* demo-erkennung: Ergebnisansicht der Objekterkennung (Labor /objekt und alle Beispiele mit Objekterkennung).
   Der Jetson schickt das Bild unbeschriftet zurueck und dazu die Liste d.treffer = [{nr, name, p (0 bis 1), x, y, b, h}] in Bildpunkten
   des gesendeten Bildes (d.breite mal d.hoehe). Der Browser legt die Rahmen als SVG ueber das Bild: skalierbar, mit echten Umlauten,
   Beschriftungen ohne Ueberlappung (reicht der Platz nicht, steht nur die Nummer im Rahmen) und einer Trefferliste, die mit den Rahmen
   verbunden ist (Maus oder Tastaturfokus auf dem einen hebt den anderen hervor). Ein Klick auf das Bild oeffnet es gross in einem Dialog.
   Alle Namen vom Server gelangen nur per textContent ins DOM.
   Schnittstelle: KL.erkennung.bauen() -> { bild (Element fuer die Bildflaeche), liste (Element fuer die Trefferliste), zeige(d) }.
   Aufgerufen von webcam() in demos.js. */
(function () {
  "use strict";
  const KL = window.KL;
  const h = KL.h;
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, attrs, ...kinder) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, String(v));
    kinder.forEach((c) => { if (c != null) e.append(c); });
    return e;
  };
  const proz = (p) => Math.round((p || 0) * 100) + " %";
  const SCHRIFT_PX = 13;               // Beschriftung in Bildschirmpixeln, unabhaengig von der Bildgroesse
  let messZeug = null;
  function textBreite(text) {         // Breite in Bildschirmpixeln
    if (!messZeug) { const c = document.createElement("canvas"); messZeug = c.getContext("2d"); messZeug.font = "600 " + SCHRIFT_PX + "px system-ui, -apple-system, sans-serif"; }
    return messZeug.measureText(text).width * 1.1;
  }
  const schneidet = (a, b) => a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h;

  /* Platzierung der Beschriftungen in Bildpunkten. s = Bildschirmpixel je Bildpunkt. Gibt je Treffer {art: "text"|"nummer"|"keine", x, y, b, h} zurueck.
     Reihenfolge: grosse Rahmen zuerst. Vier Orte fuer den ganzen Text (ueber der Oberkante, innen oben, unter der Unterkante, innen unten),
     danach nur die Nummer als kleines Feld an den Ecken des Rahmens; findet sich nichts Freies, bleibt der Rahmen ohne Beschriftung (die Liste nennt ihn). */
  function platzieren(treffer, W, H, s) {
    const pad = 4 / s, zeile = (SCHRIFT_PX + 8) / s, ergebnis = new Array(treffer.length);
    const belegt = [];
    const frei = (r) => r.x >= 0 && r.y >= 0 && r.x + r.b <= W && r.y + r.h <= H && !belegt.some((o) => schneidet(r, o));
    const reihenfolge = treffer.map((t, i) => i).sort((i, j) => treffer[j].b * treffer[j].h - treffer[i].b * treffer[i].h);
    for (const i of reihenfolge) {
      const t = treffer[i];
      const text = t.nr + " " + t.name + " " + proz(t.p);
      const b = textBreite(text) / s + 2 * pad;
      const kandidaten = [[t.x, t.y - zeile], [t.x, t.y], [t.x, t.y + t.h], [t.x, t.y + t.h - zeile], [t.x + t.b - b, t.y - zeile], [t.x + t.b - b, t.y + t.h]];
      let gesetzt = null;
      for (const [x0, y0] of kandidaten) {
        const x = Math.min(Math.max(0, x0), Math.max(0, W - b));                // am Rand zurueckschieben
        const r = { x, y: y0, b, h: zeile };
        if (frei(r)) { gesetzt = { art: "text", text, ...r }; break; }
      }
      if (!gesetzt) {
        const nb = Math.max(zeile, textBreite(String(t.nr)) / s + 2 * pad);
        const ecken = [[t.x, t.y], [t.x + t.b - nb, t.y], [t.x, t.y + t.h - zeile], [t.x + t.b - nb, t.y + t.h - zeile], [t.x, t.y - zeile]];
        for (let k = 1; k <= 3; k++) ecken.push([t.x + k * nb, t.y], [t.x + k * nb, t.y + t.h - zeile]);     // entlang der Kanten verschieben
        for (const [x, y] of ecken) {
          const r = { x, y, b: nb, h: zeile };
          if (x >= t.x - 0.5 && x + nb <= t.x + t.b + 0.5 && frei(r)) { gesetzt = { art: "nummer", text: String(t.nr), ...r }; break; }
        }
      }
      if (gesetzt) { belegt.push({ x: gesetzt.x, y: gesetzt.y, b: gesetzt.b, h: gesetzt.h }); ergebnis[i] = gesetzt; }
      else ergebnis[i] = { art: "keine" };
    }
    return ergebnis;
  }

  /* Eine Bildansicht (klein im Labor oder gross im Dialog): Bild plus SVG. hervor(nr) setzt die Hervorhebung. */
  function ansicht(beiHover) {
    const bildEl = h("img", { alt: "Kamerabild mit den Markierungen des Jetson", draggable: "false" });
    const svg = sv("svg", { class: "d-erk-svg", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
    const rahmen = h("div", { class: "d-erk-rahmen" }, bildEl, svg);
    let letzte = null, aktiv = null;
    const slots = [];
    const zeichnen = () => {
      if (!letzte) return;
      const W = letzte.breite, H = letzte.hoehe, t = letzte.treffer || [];
      const breitePx = rahmen.clientWidth || W;
      const s = breitePx / W;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      const lage = platzieren(t, W, H, s);
      while (slots.length > t.length) slots.pop().g.remove();
      while (slots.length < t.length) {
        const nr = slots.length + 1;
        const rect = sv("rect", { class: "d-erk-box", "vector-effect": "non-scaling-stroke", rx: 2 });
        const hg = sv("rect", { class: "d-erk-etikett-hg", rx: 3 });
        const tx = sv("text", { class: "d-erk-etikett" });
        const g = sv("g", { class: "d-erk-treffer" }, rect, hg, tx);
        g.addEventListener("pointerenter", () => beiHover(slots.indexOf(slot) + 1));
        g.addEventListener("pointerleave", () => beiHover(null));
        const slot = { g, rect, hg, tx, nr };
        slots.push(slot); svg.append(g);
      }
      t.forEach((tr, i) => {
        const sl = slots[i], l = lage[i], px = 1 / s;
        sl.nr = tr.nr;
        sl.g.dataset.nr = String(tr.nr);
        sl.rect.setAttribute("x", tr.x); sl.rect.setAttribute("y", tr.y); sl.rect.setAttribute("width", tr.b); sl.rect.setAttribute("height", tr.h);
        if (l.art === "keine") { sl.hg.setAttribute("width", 0); sl.tx.textContent = ""; return; }
        sl.hg.setAttribute("x", l.x); sl.hg.setAttribute("y", l.y); sl.hg.setAttribute("width", l.b); sl.hg.setAttribute("height", l.h);
        sl.tx.setAttribute("x", l.x + 4 * px); sl.tx.setAttribute("y", l.y + l.h / 2);
        sl.tx.setAttribute("font-size", SCHRIFT_PX * px);
        sl.tx.setAttribute("dominant-baseline", "central");
        sl.tx.textContent = l.text;
      });
      hervor(aktiv);
    };
    function hervor(nr) {
      aktiv = nr;
      svg.classList.toggle("hat-aktiv", nr != null);
      slots.forEach((sl) => sl.g.classList.toggle("aktiv", sl.nr === nr));
    }
    if (window.ResizeObserver) new ResizeObserver(() => zeichnen()).observe(rahmen);
    return {
      el: rahmen,
      zeige(d) {
        letzte = d;
        if (d.bild && bildEl.src !== d.bild) bildEl.src = d.bild;
        if (d.breite && d.hoehe) { rahmen.style.aspectRatio = d.breite + " / " + d.hoehe; rahmen.style.setProperty("--ar", String(d.breite / d.hoehe)); }
        zeichnen();
      },
      hervor,
    };
  }

  KL.erkennung = {
    bauen() {
      let letzte = null, aktiv = null, gross = null;
      const ansichten = [];
      const hervorAlle = (nr) => {
        aktiv = nr;
        ansichten.forEach((a) => a.hervor(nr));
        eintraege.forEach((e) => e.li.classList.toggle("aktiv", e.nr === nr));
      };
      const klein = ansicht(hervorAlle);
      ansichten.push(klein);
      const vergroessern = h("button", { type: "button", class: "d-erk-gross", "aria-label": "Bild vergrößern", title: "Bild vergrößern", hidden: true }, KL.icon("maximize-2"));
      const bild = h("div", { class: "d-erk-bild" }, klein.el, vergroessern);
      const kopf = h("p", { class: "d-erk-kopf", role: "status" });
      const ul = h("ul", { class: "d-erk-liste", "aria-label": "Gefundene Objekte" });
      const liste = h("div", { class: "d-erk d-eigen" }, kopf, ul);
      const eintraege = [];

      function dialogOeffnen() {
        if (!letzte || typeof HTMLDialogElement === "undefined") return;
        const dlg = h("dialog", { class: "d-erk-dialog", "aria-label": "Erkanntes Bild, groß" });
        const zu = h("button", { type: "button", class: "btn klein d-erk-zu", "aria-label": "Schließen" }, KL.icon("x"), "Schließen");
        gross = ansicht(hervorAlle);
        ansichten.push(gross);
        dlg.append(zu, gross.el);
        document.body.append(dlg);
        const schliessen = () => { ansichten.splice(ansichten.indexOf(gross), 1); gross = null; dlg.close(); dlg.remove(); };
        zu.addEventListener("click", schliessen);
        dlg.addEventListener("cancel", (e) => { e.preventDefault(); schliessen(); });
        dlg.addEventListener("click", (e) => { if (e.target === dlg) schliessen(); });
        dlg.showModal();
        gross.zeige(letzte);
        gross.hervor(aktiv);
        zu.focus();
      }
      vergroessern.addEventListener("click", dialogOeffnen);
      klein.el.addEventListener("click", dialogOeffnen);

      function listeZeigen(t) {
        while (eintraege.length > t.length) eintraege.pop().li.remove();
        while (eintraege.length < t.length) {
          const nrEl = h("span", { class: "d-erk-nr" }), name = h("span", { class: "d-erk-name" }), p = h("span", { class: "d-erk-proz" });
          const balken = h("span", { class: "d-erk-balken", "aria-hidden": "true" }, h("span"));
          const knopf = h("button", { type: "button", class: "d-erk-eintrag" }, nrEl, name, p, balken);
          const li = h("li", null, knopf);
          const eintrag = { li, nrEl, name, p, balken, nr: 0 };
          const an = () => hervorAlle(eintrag.nr), aus = () => hervorAlle(null);
          knopf.addEventListener("pointerenter", an); knopf.addEventListener("focus", an);
          knopf.addEventListener("pointerleave", aus); knopf.addEventListener("blur", aus);
          eintraege.push(eintrag); ul.append(li);
        }
        t.forEach((tr, i) => {
          const e = eintraege[i];
          e.nr = tr.nr;
          e.nrEl.textContent = String(tr.nr); e.name.textContent = tr.name; e.p.textContent = proz(tr.p);
          e.balken.firstChild.style.width = Math.round((tr.p || 0) * 100) + "%";
          e.li.classList.toggle("aktiv", tr.nr === aktiv);
        });
      }

      return {
        bild, liste,
        zeige(d) {
          letzte = d;
          const t = d.treffer || [];
          ansichten.forEach((a) => a.zeige(d));
          vergroessern.hidden = !d.bild;
          kopf.textContent = t.length === 0 ? "Nichts gefunden. Senke die Schwelle oder wähle ein anderes Bild."
            : t.length + (t.length === 1 ? " Objekt gefunden." : " Objekte gefunden.") + " " + (KL.zeigerFein() ? "Fahre mit der Maus über eine Zeile oder einen Rahmen, dann wird der Rahmen hervorgehoben." : "Tippe eine Zeile oder einen Rahmen an, dann wird der Rahmen hervorgehoben.");
          listeZeigen(t);
          if (aktiv != null && aktiv > t.length) hervorAlle(null);
        },
      };
    },
  };
})();
