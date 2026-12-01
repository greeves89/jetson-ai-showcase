/* KI-Labor: Baustein "verzerrung-labor" der Seite verzerrung-ethik.
   Erfundenes Bewerbungs-Szenario, alles rechnet im Browser. Zufall nur aus festem Startwert (rng aus widgets-grundlagen.js).
   Die reine Rechnung steht in KL.vzKern (Tests rufen sie direkt auf). Es kommen nur erfundene Daten vor, nie echte Personen. */
(function () {
  "use strict";
  const KL = window.KL;
  const G = KL.glHelfer;
  if (!G) return;
  const { de, klemme, proz, rng, gaussVon } = G;

  /* ============================================================ Rechenkern (ohne DOM) */
  const N_TRAIN = 200, N_TEST = 800, SEED_TRAIN = 4711, SEED_TEST = 9001;
  const SCHNITT = 0.35;          // ab diesem Eignungswert gilt jemand als wirklich geeignet
  const MAX_VERSCHIEBUNG = 1.6;  // so stark drückt die frühere Entscheidung Gruppe B bei 100 % Schiefe herunter

  /* Gruppe B hat dieselbe Eignung wie Gruppe A, wohnt aber viel seltener in der Stadt. Das macht den Wohnort zum Stellvertreter. */
  function bewerbungen(n, seed) {
    const r = rng(seed), g = gaussVon(r), out = [];
    for (let i = 0; i < n; i++) {
      const b = r() < 0.4 ? 1 : 0;
      const stadt = r() < (b ? 0.25 : 0.8) ? 1 : 0;
      const erf = klemme(Math.round(5 + 3 * g()), 0, 15);
      const note = klemme(Math.round(65 + 15 * g()), 0, 100);
      const eig = 0.5 * ((erf - 5) / 3) + 0.85 * ((note - 65) / 15) + 0.45 * g();
      out.push({ b, stadt, erf, note, eig, geeignet: eig > SCHNITT ? 1 : 0, rausch: 0.35 * g() });
    }
    return out;
  }
  /* Frühere Entscheidung: gleiche Eignung, aber Gruppe B wird um die Schiefe heruntergedrückt */
  const frueher = (p, schiefe) => (p.eig - (schiefe / 100) * MAX_VERSCHIEBUNG * p.b + p.rausch > SCHNITT ? 1 : 0);
  const merkmale = (p, mitGruppe) => {
    const x = [(p.erf - 5) / 3, (p.note - 65) / 15, p.stadt - 0.5];
    if (mitGruppe) x.push(p.b - 0.4);
    return x;
  };
  const sig = (z) => 1 / (1 + Math.exp(-z));
  /* Logistische Regression: feste Zahl Schritte Gradientenabstieg, Start bei null, deshalb ohne Zufall */
  function trainiere(daten, schiefe, mitGruppe) {
    const X = daten.map((p) => merkmale(p, mitGruppe)), Y = daten.map((p) => frueher(p, schiefe));
    const d = X[0].length, w = new Array(d).fill(0);
    let b0 = 0;
    for (let it = 0; it < 400; it++) {
      const gw = new Array(d).fill(0);
      let gb = 0;
      for (let i = 0; i < X.length; i++) {
        let z = b0;
        for (let k = 0; k < d; k++) z += w[k] * X[i][k];
        const e = sig(z) - Y[i];
        gb += e;
        for (let k = 0; k < d; k++) gw[k] += e * X[i][k];
      }
      b0 -= 0.5 * gb / X.length;
      for (let k = 0; k < d; k++) w[k] -= 0.5 * (gw[k] / X.length + 0.002 * w[k]);
    }
    return { w, b0, mitGruppe };
  }
  const wahrsch = (m, p) => { const x = merkmale(p, m.mitGruppe); let z = m.b0; for (let k = 0; k < x.length; k++) z += m.w[k] * x[k]; return sig(z); };
  const anteil = (a, b) => (b ? a / b : null);
  function rechne(schiefe, mitGruppe, schwelle) {
    const train = bewerbungen(N_TRAIN, SEED_TRAIN), test = bewerbungen(N_TEST, SEED_TEST);
    const m = trainiere(train, schiefe, mitGruppe);
    const gr = [0, 1].map(() => ({ n: 0, fr: 0, ein: 0, geeignet: 0, treffer: 0, stadt: 0 }));
    for (const p of train) { gr[p.b].fr += frueher(p, schiefe); gr[p.b].nTrain = (gr[p.b].nTrain || 0) + 1; gr[p.b].stadt += p.stadt; }
    for (const p of test) {
      const t = gr[p.b], ein = wahrsch(m, p) >= schwelle ? 1 : 0;
      t.n++; t.ein += ein;
      if (p.geeignet) { t.geeignet++; t.treffer += ein; }
    }
    const aus = gr.map((t) => ({ frueher: anteil(t.fr, t.nTrain), quote: anteil(t.ein, t.n), treffer: anteil(t.treffer, t.geeignet), stadtAnteil: anteil(t.stadt, t.nTrain), nTrain: t.nTrain, nGeeignet: t.geeignet }));
    const iw = mitGruppe ? 3 : -1;
    return { A: aus[0], B: aus[1], wStadt: m.w[2], wGruppe: iw >= 0 ? m.w[iw] : null, nTrain: train.length };
  }
  KL.vzKern = { bewerbungen, frueher, trainiere, rechne, N_TRAIN, N_TEST };
  if (typeof document === "undefined" || !document.createElement) return;

  /* ============================================================ Oberfläche */
  const { h } = KL;
  const { knopf, regler, schalter, livezeile, leben } = G;
  const STD = { schiefe: 50, ohneGruppe: false, schwelle: 0.4 };

  KL.widgets["verzerrung-labor"] = function (root) {
    root.classList.add("gl-wid", "vz-wid");
    const z = Object.assign({}, STD);
    const erkl = h("p", { class: "erklaerung", "aria-live": "polite" });
    const live = livezeile(erkl, 500);

    const rSchief = regler("Schiefe der früheren Entscheidungen", 0, 100, 5, z.schiefe, (v) => v + " %", (v) => { z.schiefe = v; zeige(); });
    const sw = schalter("Merkmal Gruppe weglassen", z.ohneGruppe, (an) => { z.ohneGruppe = an; zeige(); });
    const rSchw = regler("Schwelle zum Einladen", 0.1, 0.9, 0.05, z.schwelle, (v) => de(v, 2), (v) => { z.schwelle = v; zeige(); });
    const bReset = knopf("Zurücksetzen", "zurueck", () => {
      Object.assign(z, STD); rSchief.setze(z.schiefe); rSchw.setze(z.schwelle); sw.input.checked = z.ohneGruppe; zeige(true);
    });

    /* Anzeige: je Gruppe drei Balken */
    const teile = {};
    function gruppeKarte(key, name, farbe) {
      const t = (teile[key] = {});
      const zeile = (k, titel) => {
        const wert = h("b", null, ""), fuell = h("i", { class: "vz-" + farbe });
        t[k] = { wert, fuell };
        return h("div", { class: "vz-zeile" },
          h("div", { class: "vz-kopf" }, h("span", null, titel), wert),
          h("div", { class: "vz-bahn", "aria-hidden": "true" }, fuell));
      };
      return h("section", { class: "vz-karte", "aria-label": name },
        h("h4", null, h("span", { class: "vz-punkt vz-" + farbe, "aria-hidden": "true" }), name),
        zeile("frueher", "Früher eingeladen"),
        zeile("quote", "Einladungsquote des Modells"),
        zeile("treffer", "Trefferquote bei Geeigneten"));
    }
    const wGruppeTxt = h("b", null, ""), wStadtTxt = h("b", null, ""), stadtTxt = h("span", null, "");
    const gewichte = h("div", { class: "gl-standreihe vz-gewichte" },
      h("span", { class: "chip gl-stand" }, "Gewicht Gruppe B ", wGruppeTxt),
      h("span", { class: "chip gl-stand" }, "Gewicht Wohnort Stadt ", wStadtTxt));

    root.append(
      KL.gruppe("Frühere Entscheidungen und Modell", [rSchief.el, sw.el, rSchw.el],
        { fuss: "Das Modell lernt aus 200 erfundenen Bewerbungen der letzten Jahre: Berufserfahrung, Test-Note, Wohnort und Gruppe. Gelernt wird, wer damals eingeladen wurde. Geprüft wird an 800 neuen, ebenfalls erfundenen Bewerbungen.", aktion: [bReset] }),
      h("div", { class: "vz-haupt" }, gruppeKarte("A", "Gruppe A", "a"), gruppeKarte("B", "Gruppe B", "b")),
      gewichte,
      h("p", { class: "gl-klein gl-leise vz-proxy" }, stadtTxt),
      erkl,
      h("p", { class: "gl-klein gl-leise vz-fuss" }, "Erfundene Daten zur Veranschaulichung."));

    const vorz = (v) => (v >= 0 ? "+" : "-") + de(Math.abs(v), 1);
    function satz(r) {
      const q = (v) => proz(v, 0);
      const lueckeFr = r.A.frueher - r.B.frueher, lueckeQ = r.A.quote - r.B.quote;
      let s = "Früher wurden " + q(r.A.frueher) + " der Gruppe A und " + q(r.B.frueher) + " der Gruppe B eingeladen. ";
      s += "Das Modell lädt " + q(r.A.quote) + " der Gruppe A und " + q(r.B.quote) + " der Gruppe B ein. ";
      s += "Von den wirklich Geeigneten erkennt es in Gruppe A " + q(r.A.treffer) + ", in Gruppe B " + q(r.B.treffer) + ". ";
      if (z.schiefe === 0 && Math.abs(lueckeQ) < 0.06) s += "Die Daten sind nicht schief, und die Quoten liegen nah beieinander.";
      else if (lueckeQ < 0.06) s += "Der Abstand ist hier klein.";
      else if (z.ohneGruppe) s += "Das Merkmal Gruppe fehlt, doch der Abstand bleibt: Der Wohnort verrät die Gruppe und übernimmt die Rolle (Gewicht " + vorz(r.wStadt) + ").";
      else s += "Das Modell hat die Schieflage der früheren Entscheidungen übernommen. Gleich Geeignete in Gruppe B werden seltener eingeladen.";
      return s;
    }
    function zeige(sofort) {
      const r = rechne(z.schiefe, !z.ohneGruppe, z.schwelle);
      for (const k of ["A", "B"]) for (const m of ["frueher", "quote", "treffer"]) {
        const v = r[k][m], e = teile[k][m];
        e.wert.textContent = v == null ? "keine Angabe" : proz(v, 0);
        e.fuell.style.width = (v == null ? 0 : v * 100) + "%";
      }
      wGruppeTxt.textContent = r.wGruppe == null ? "nicht verwendet" : vorz(r.wGruppe);
      wStadtTxt.textContent = vorz(r.wStadt);
      stadtTxt.textContent = "Wohnort als Stellvertreter: In der Stadt wohnen " + proz(r.A.stadtAnteil, 0) + " der Gruppe A, aber nur " + proz(r.B.stadtAnteil, 0) + " der Gruppe B. Wer das Merkmal Gruppe weglässt, lässt den Wohnort trotzdem mitrechnen.";
      if (sofort) live.sofort(satz(r)); else live.setze(satz(r));
    }
    const lb = leben(root, () => {});
    zeige(true);
    return { destroy() { live.ende(); lb.ende(); } };
  };
})();
