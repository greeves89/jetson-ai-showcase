// node tests/kontrast-bedien.mjs [Seite ...]   (LABOR_URL wie in browser.mjs, LOKAL_STATIC=1 nimmt die Dateien der Arbeitskopie)
//   WCAG 1.4.11 (Nicht-Text-Kontrast, mindestens 3:1): Misst fuer Bedienflaechen (Knoepfe, Felder, Quiz-Antworten, Rollenwahl,
//   Schalter-Spuren, Fortschrittsspuren) hell UND dunkel den Kontrast der erkennbaren Grenze gegen den Grund:
//   Grenze = Rand (border), innerer Ring (inset box-shadow) oder die Flaeche selbst - was am staerksten ist. Der Grund ist
//   das uebereinander gelegte Hintergrundbild aller Vorfahren (Alpha wird verrechnet). Dazu der Fokusring des Suchfelds.
//   Ausgabe: je Bauteil der schwaechste gemessene Wert; Exit-Code 1, wenn ein Bauteil unter 3:1 liegt.
import { starte, URL_LABOR } from "./browser.mjs";
const SEITEN = process.argv.slice(2).length ? process.argv.slice(2) : ["start", "ml", "daten", "falscher-anruf", "rag-bewertung", "ki-schule-ueberblick", "gesicht", "chat", "agenten-planung", "tabellen-ml", "empfehlungen", "klassenmodus"];
// Bauteile: Name -> Selektor. Nur Teile, die ohne Beschriftung als Flaeche erkannt werden muessen (reine Textknoepfe ohne Flaeche zaehlen nicht).
const TEILE = {
  "Rollenknopf (Startseite)": ".rollen-chip",
  "Rollenknopf (Willkommen)": ".wk-weg",
  "Suchfeld": ".navsuche input[type=search]",
  "Sekundaerknopf": ".btn:not(.primary):not(.tint):not(.plain):not(.aktiv):not(.klein)",
  "Sekundaerknopf klein": ".btn.klein:not(.primary):not(.tint):not(.plain):not(.aktiv)",
  "Chip-Knopf": "button.chip, a.chip",
  "Zurueck-Knopf": ".zurueck",
  "Schalter (Mathe), Rahmen": ".mathe-schalter",
  "Schalter (Mathe), Spur": ".mathe-knopf",
  "Schalter (Demo), Spur": ".d-sw-bahn",
  "Schalter (Ohne Kamera), Spur": ".ok-regler",
  "Fortschrittsspur (Seitenleiste)": ".balken",
  "Fortschrittsspur (Pfad)": ".pf-balken",
  "Fortschrittsspur (Widget)": ".gl-balken, .vz-bahn",
  "Quiz-Antwort": ".quiz-frage label",
  "Eingabefeld": "textarea, input[type=text], input[type=number], select",
  "Pfad-Knopf": ".pfad-nav button, .lesemodus",
  "Labor-Werkzeug (Agenten)": ".sa-werkzeug",
  "Labor-Frage (Tabellen-ML)": ".pg-frage",
  "Labor-Zelle (Empfehlungen)": ".pg-zelle",
  "Protokoll-Eingabe (Klasse)": ".kl-protokoll-eingabe",
  "Punkte-Feld (Startseite)": ".sf-feld",
  "Schalter (Widget), Spur": ".w-sw",
};
const messen = ({ teile }) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (v, h) => { const a = v[3]; return [v[0] * a + h[0] * (1 - a), v[1] * a + h[1] * (1 - a), v[2] * a + h[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const grund = (el) => { const kette = []; for (let p = el.parentElement; p; p = p.parentElement) kette.unshift(p); let c = rgba(getComputedStyle(document.documentElement).backgroundColor); if (c[3] < 1) c = ueber(c, [255, 255, 255, 1]);
    for (const p of kette) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0) c = ueber(b, c); } return c; };
  const ringe = (cs) => { const t = cs.boxShadow; if (!t || t === "none") return []; const teile = []; let tief = 0, s = ""; for (const z of t) { if (z === "(") tief++; if (z === ")") tief--; if (z === "," && !tief) { teile.push(s); s = ""; } else s += z; } teile.push(s);
    return teile.map((x) => x.trim()).filter((x) => /inset/.test(x)).map((x) => { const f = (x.match(/(rgba?\([^)]*\)|color\([^)]*\))/) || [])[1]; const n = [...x.replace(f || "", "").matchAll(/(-?[\d.]+)px/g)].map((m) => Number(m[1])); return { farbe: f && rgba(f), spread: n[3] || 0, x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0 }; }).filter((r) => r.farbe && r.farbe[3] > 0 && !r.x && !r.y && !r.blur && r.spread >= 1); };
  const aus = {};
  const bekannt = Object.values(teile).join(",");
  const sonst = [...document.querySelectorAll("button, [role=button], select, textarea, input[type=text], input[type=search], input[type=number], a.btn")].filter((e) => !e.matches(bekannt) && !e.matches(".gl, .nav, .navkopf, .lesemodus *"));
  const lauf = Object.entries(teile).map(([n, sel]) => [n, [...document.querySelectorAll(sel)]]);
  for (const e of sonst) { const n = "Sonstige: " + e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : ""); const g = lauf.find((x) => x[0] === n); if (g) g[1].push(e); else lauf.push([n, [e]]); }
  for (const [name, liste] of lauf) {
    for (const el of liste) {
      const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 3 || el.closest("[hidden],dialog:not([open])")) continue;
      const cs = getComputedStyle(el); const gr = grund(el);
      let fl = rgba(cs.backgroundColor); const flach = fl[3] > 0 ? ueber(fl, gr) : null; const innen = flach || gr;
      let best = flach ? kontrast(flach, gr) : 0, wer = flach ? "Flaeche" : "keine";
      const rb = parseFloat(cs.borderTopWidth); if (rb >= 1 && cs.borderTopStyle !== "none") { const c = ueber(rgba(cs.borderTopColor), innen); const k = kontrast(c, gr); if (k > best) { best = k; wer = "Rand " + rb + "px"; } }
      for (const rg of ringe(cs)) { const c = ueber(rg.farbe, innen); const k = kontrast(c, gr); if (k > best) { best = k; wer = "Ring " + rg.spread + "px"; } }
      if (name.startsWith("Fortschritt") || name.includes("Spur")) { /* Spur ist ein Teil, der die Flaeche braucht */ }
      if (!flach && best === 0) continue;       // reine Textknoepfe
      const o = aus[name] || (aus[name] = { min: 99, wer: "", fl: "", gr: "", n: 0 }); o.n++;
      if (best < o.min) { o.min = best; o.wer = wer; o.fl = flach ? flach.slice(0, 3).map(Math.round).join(",") : "-"; o.gr = gr.slice(0, 3).map(Math.round).join(","); }
    }
  }
  return aus;
};
/* Runde 5: Teile, deren Grenze in einem Pseudo-Element liegt (Knopf des Widget-Schalters, Spur des Reglers) und der Fokusring des Punkte-Felds */
const pseudo = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (v, h) => { const a = v[3]; return [v[0] * a + h[0] * (1 - a), v[1] * a + h[1] * (1 - a), v[2] * a + h[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const grund = (el) => { const kette = []; for (let p = el.parentElement; p; p = p.parentElement) kette.unshift(p); let c = rgba(getComputedStyle(document.documentElement).backgroundColor); if (c[3] < 1) c = ueber(c, [255, 255, 255, 1]);
    for (const p of kette) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0) c = ueber(b, c); } return c; };
  const ring = (cs, innen) => { const m = (cs.boxShadow || "").match(/(rgba?\([^)]*\))\s+0px 0px 0px 1px(?:\s+inset)?/); return m ? ueber(rgba(m[1]), innen) : null; };
  const aus = [];
  for (const sw of document.querySelectorAll(".w-sw")) {
    if (sw.getBoundingClientRect().width < 8) continue;
    const g = grund(sw), cs = getComputedStyle(sw), spur = ueber(rgba(cs.backgroundColor), g), r1 = ring(cs, spur);
    aus.push(["Widget-Schalter: Spur/Grund", Math.max(kontrast(spur, g), r1 ? kontrast(r1, g) : 0)]);
    const ka = getComputedStyle(sw, "::after"), knopf = rgba(ka.backgroundColor), r2 = ring(ka, spur);
    aus.push(["Widget-Schalter: Knopf/Spur", Math.max(kontrast(knopf, spur), r2 ? kontrast(r2, spur) : 0)]);
  }
  for (const rg of document.querySelectorAll("input[type=range]")) {
    if (rg.getBoundingClientRect().width < 8) continue;
    // getComputedStyle liefert für UA-Pseudo-Elemente nichts: die Regel im Stylesheet lesen und die Farbvariable am Regler auflösen
    const g = grund(rg); let farbe = null;
    for (const sh of document.styleSheets) { let regeln; try { regeln = sh.cssRules; } catch (e) { continue; } for (const r of regeln) if (r.selectorText && /slider-runnable-track/.test(r.selectorText) && /inset/.test(r.style.boxShadow || "") && /1px/.test(r.style.boxShadow)) { const v = (r.style.boxShadow.match(/var\((--[a-z-]+)\)/) || [])[1]; farbe = v ? getComputedStyle(rg).getPropertyValue(v).trim() : r.style.boxShadow.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)[0]; } }
    aus.push(["Regler: Spur/Grund", farbe ? kontrast(ueber(rgba(farbe), g), g) : 0]);
  }
  return aus;
};
const fokusFeld = () => {
  const el = document.querySelector(".sf-feld"); if (!el) return null;
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (v, h) => { const a = v[3]; return [v[0] * a + h[0] * (1 - a), v[1] * a + h[1] * (1 - a), v[2] * a + h[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let c = rgba(getComputedStyle(document.documentElement).backgroundColor); if (c[3] < 1) c = ueber(c, [255, 255, 255, 1]);
  const kette = []; for (let p = el.parentElement; p; p = p.parentElement) kette.unshift(p);
  for (const p of kette) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0) c = ueber(b, c); }
  const cs = getComputedStyle(el); return { kontrast: kontrast(ueber(rgba(cs.outlineColor), c), c), sh: "outline " + cs.outlineWidth + " " + cs.outlineColor };
};
const fokus = () => {
  const el = document.querySelector(".navsuche input[type=search]"); if (!el) return null;
  const cs = getComputedStyle(el); const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ueber = (v, h) => { const a = v[3]; return [v[0] * a + h[0] * (1 - a), v[1] * a + h[1] * (1 - a), v[2] * a + h[2] * (1 - a)]; };
  let c = [255, 255, 255, 1]; const kette = []; for (let p = el.parentElement; p; p = p.parentElement) kette.unshift(p);
  c = rgba(getComputedStyle(document.documentElement).backgroundColor); if (c[3] < 1) c = [...ueber(c, [255, 255, 255]), 1];
  for (const p of kette) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0) c = [...ueber(b, c), 1]; }
  const sh = cs.boxShadow + " | outline " + cs.outlineStyle + " " + cs.outlineWidth + " " + cs.outlineColor;
  const m = (cs.boxShadow.match(/(rgba?\([^)]*\)|color\([^)]*\))/) || [])[1]; const ring = m ? ueber(rgba(m), c) : null;
  const o = rgba(cs.outlineColor); const ringO = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 ? ueber(o, c) : null;
  const k = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  return { sh, kontrast: Math.max(ring ? k(ring, c) : 0, ringO ? k(ringO, c) : 0) };
};
let schlecht = 0;
for (const dunkel of [false, true]) {
  const t = await starte({ dunkel, kamera: false, breite: 1280, hoehe: 900 });
  const ges = {};
  for (const id of SEITEN) {
    await t.page.goto(URL_LABOR + (id === "start" ? "/" : "/" + id), { waitUntil: "load" });
    await t.page.waitForSelector("#inhalt h1", { timeout: 15000 }).catch(() => {});
    await t.page.waitForTimeout(300);
    await t.page.evaluate(() => { const b = document.querySelector('.lesemodus button[data-modus="ausfuehrlich"]'); if (b) b.click(); });
    if (id === "start") { await t.page.evaluate(() => window.KL.willkommen.oeffnen({})); await t.page.waitForSelector("dialog.wk[open]").catch(() => {}); }
    await t.page.waitForTimeout(300);
    const m = await t.page.evaluate(messen, { teile: TEILE });
    for (const [n, k] of await t.page.evaluate(pseudo)) { const g = ges[n] || (ges[n] = { min: 99, n: 0, wer: "Pseudo-Element", fl: "-", gr: "-" }); g.n++; if (k < g.min) Object.assign(g, { min: k, seite: id }); }
    for (const [n, o] of Object.entries(m)) { const g = ges[n] || (ges[n] = { min: 99, n: 0 }); g.n += o.n; if (o.min < g.min) Object.assign(g, o, { n: g.n, seite: id }); }
  }
  console.log("\n== " + (dunkel ? "dunkel" : "hell") + " ==");
  for (const [n, o] of Object.entries(ges)) { const ok = o.min >= 3; if (!ok) schlecht++; console.log((ok ? "ok     " : "ZU NIEDRIG ") + n.padEnd(34) + o.min.toFixed(2) + ":1  (" + o.wer + ", Flaeche " + o.fl + " auf " + o.gr + ", " + o.n + "x, z. B. /" + o.seite + ")"); }
  await t.page.goto(URL_LABOR + "/", { waitUntil: "load" }); await t.page.waitForSelector("#inhalt h1");
  await t.page.evaluate(() => document.querySelector(".navsuche input[type=search]").focus()); await t.page.waitForTimeout(500);       // Uebergang des Rings abwarten
  const f = await t.page.evaluate(fokus);
  await t.page.evaluate(() => document.querySelector(".sf-feld") && document.querySelector(".sf-feld").focus()); await t.page.waitForTimeout(500);
  const f2 = await t.page.evaluate(fokusFeld);
  if (f) { const ok = f.kontrast >= 3; if (!ok) schlecht++; console.log((ok ? "ok     " : "ZU NIEDRIG ") + "Fokusring Suchfeld".padEnd(34) + f.kontrast.toFixed(2) + ":1  (" + f.sh + ")"); }
  if (f2) { const ok = f2.kontrast >= 3; if (!ok) schlecht++; console.log((ok ? "ok     " : "ZU NIEDRIG ") + "Fokusring Punkte-Feld".padEnd(34) + f2.kontrast.toFixed(2) + ":1  (" + f2.sh + ")"); }
  await t.schliessen();
}
process.exit(schlecht ? 1 : 0);
