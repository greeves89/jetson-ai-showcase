// node tests/runde4-bedienung.mjs: Runde 4 (UI/UX-Funde ausserhalb des Klassenmodus).
//   LABOR_URL=http://127.0.0.1:<port> node tests/runde4-bedienung.mjs
// Prueft: Reglerfokus als deckender 3-px-Ring, Trefferflaechen (44 px Touch, 24 px Maus), deaktivierte Knoepfe lesbar (>= 4,5:1),
// theme-color, Namen der Video-Ueberlagerung, Tablet-Menue (Abdunklung, inert), Glossar-Tooltip (Abstand >= 12 px, unterhalb),
// ML-Labor am Handy (Spielfeld klebt nur ab 700 px Hoehe, hoechstens 27 % der Hoehe), "Gegenstaende" nicht abgeschnitten, Druck oeffnet alle Aufklapper.
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
const pruefe = (ok, text) => { console.log((ok ? "OK    " : "FEHLT ") + text); if (!ok) process.exitCode = 1; };
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);

async function geraet({ breite, hoehe, dunkel = false, touch = false }) {
  const t = await starte({ dunkel, kamera: false, breite, hoehe });
  if (!touch) return t;
  await t.schliessen();
  const t2 = await starte({ dunkel, kamera: false, breite, hoehe });
  const k = await t2.browser.newContext({ viewport: { width: breite, height: hoehe }, ignoreHTTPSErrors: true, colorScheme: dunkel ? "dark" : "light", hasTouch: true, isMobile: true });
  await k.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); localStorage.setItem("kl-einwilligung", JSON.stringify({ kamera: "2026-11-22", mikro: "2026-11-22" })); } catch (e) { /* egal */ } });
  t2.page = await k.newPage(); t2.kontext = k;
  return t2;
}
const geh = async (p, id) => { await p.goto(URL_LABOR + "/" + id, { waitUntil: "load" }); await p.waitForSelector("#inhalt h1", { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600); };

// ---------------------------------------------------------------- Maus, hell
{
  const t = await geraet({ breite: 1280, hoehe: 900 });
  const p = t.page;
  await p.emulateMedia({ reducedMotion: "reduce" });
  await geh(p, "ml");
  const hm = await p.evaluate(() => [...document.querySelectorAll("meta[name=theme-color]")].map((m) => m.media + "=" + m.content));
  pruefe(hm.length === 2 && hm.some((x) => /light/.test(x)) && hm.some((x) => /dark/.test(x)), "theme-color hell und dunkel vorhanden (" + hm.join("; ") + ")");

  await geh(p, "ml");
  // Reglerfokus: Pixel im Ring ueber dem Griff (Screenshot, denn die Teile des Reglers lassen sich nicht per getComputedStyle lesen)
  const regler = p.locator("input[type=range]").first();
  if (await regler.count()) {
    await regler.scrollIntoViewIfNeeded(); await regler.focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(400);
    const b = await regler.boundingBox();
    const w = await regler.evaluate((e) => ({ v: Number(e.value), min: Number(e.min || 0), max: Number(e.max || 100) }));
    const cx = b.x + 14 + ((w.v - w.min) / (w.max - w.min)) * (b.width - 28), cy = b.y + b.height / 2;
    const png = (await p.screenshot({ clip: { x: cx - 30, y: cy - 30, width: 60, height: 60 } })).toString("base64");
    const px = await p.evaluate(async (b64) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0); const s = img.width / 60; return [...x.getImageData(Math.round(30 * s), Math.round(14.5 * s), 1, 1).data].slice(0, 3); }, png);
    pruefe(Math.abs(px[0] - 0) < 12 && Math.abs(px[1] - 102) < 12 && Math.abs(px[2] - 204) < 12, `Regler-Fokus: deckender Ring #0066cc ueber dem Griff (gemessen rgb(${px.join(", ")}), ${kontrast(px, [255, 255, 255]).toFixed(2)}:1 gegen Weiss)`);
  } else console.log("INFO  /ml hat keinen Regler, Reglerprobe uebersprungen");
  // Video-Ueberlagerung
  await oeffneSeite(p, "referat");
  await p.waitForTimeout(1200);
  const sichtbar = await p.locator(".video-block:not([hidden])").count();
  if (sichtbar) {
    await p.locator(".video-block").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    const tipp = await p.evaluate(() => [...document.querySelectorAll(".spieler-tipp")].map((b) => b.getAttribute("aria-label") || ""));
    pruefe(tipp.length > 0 && tipp.every((x) => x.length > 3), `Video-Ueberlagerung hat einen Namen (${tipp.length} gefunden: "${tipp[0] || ""}")`);
  } else {       // ohne Videodateien (lokaler Start) bleibt der Videoblock verborgen: Quelltext pruefen
    const quelle = await (await fetch(URL_LABOR + "/static/app.js")).text();
    const zeile = quelle.split("\n").find((l) => l.includes('class: "spieler-tipp"')) || "";
    pruefe(/"aria-label": "[^"]{4,}"/.test(zeile) && !/aria-hidden/.test(zeile), "Video-Ueberlagerung (Quelltext): aria-label statt aria-hidden");
  }
  // Glossar-Tooltip, Maus: unten
  // Aufklapper im Druck
  await p.emulateMedia({ media: "print", reducedMotion: "reduce" });
  await p.waitForTimeout(300);
  const zu = await p.evaluate(() => document.querySelectorAll("details:not([open])").length);
  pruefe(zu === 0, "Druck: alle Aufklapper offen (" + zu + " geschlossen)");
  await p.emulateMedia({ media: "screen", reducedMotion: "reduce" });
  await p.waitForTimeout(300);
  await disabledPruefen(p, "hell");
  const wieder = await p.evaluate(() => document.querySelectorAll("details[data-druck-offen]").length);
  pruefe(wieder === 0, "Nach dem Druck: Aufklapper wieder wie vorher (" + wieder + " offen gemerkt)");
  // rr-zeilenknopf, Maus >= 24
  await geh(p, "rag-bewertung");
  const rr = await p.evaluate(() => [...document.querySelectorAll(".rr-zeilenknopf")].map((e) => Math.round(e.getBoundingClientRect().height)));
  pruefe(rr.length === 0 || Math.min(...rr) >= 24, `rr-zeilenknopf Maus: kleinste Hoehe ${rr.length ? Math.min(...rr) : "-"} px (${rr.length} Knoepfe)`);
  // Gegenstaende
  await geh(p, "genki");
  const tk = await p.evaluate(() => [...document.querySelectorAll(".kand .tk")].map((e) => ({ t: e.textContent, abgeschnitten: e.scrollWidth > e.clientWidth + 1, h: e.scrollHeight - e.clientHeight })));
  pruefe(tk.length > 0 && tk.every((x) => !x.abgeschnitten), `"Gegenstaende" und Nachbarn nicht abgeschnitten, 1280 px (${tk.length} Zeilen)`);
  await t.schliessen();
}

// ---------------------------------------------------------------- Tablet 820: Menue
{
  const t = await geraet({ breite: 820, hoehe: 1180, touch: true });
  const p = t.page;
  await geh(p, "ml");
  await p.click(".menueknopf");
  await p.waitForTimeout(400);
  const m = await p.evaluate(() => { const h = document.querySelector(".haupt"); const v = getComputedStyle(h, "::before"); return { inert: h.hasAttribute("inert"), pos: v.position, bg: v.backgroundColor, z: v.zIndex }; });
  pruefe(m.inert && m.pos === "fixed" && /rgba\(0, 0, 0, 0\.4/.test(m.bg), `Tablet: Menue offen, Inhalt inert, Abdunklung ${m.bg}`);
  const fokus = await p.evaluate(() => { const k = document.querySelector("main a[href], main button"); k.focus(); return document.activeElement === k; });
  pruefe(!fokus, "Tablet: Inhalt dahinter nicht fokussierbar");
  await p.mouse.click(60, 700);
  await p.waitForTimeout(300);
  const zu = await p.evaluate(() => ({ klasse: document.body.classList.contains("menue-offen"), inert: document.querySelector(".haupt").hasAttribute("inert") }));
  pruefe(!zu.klasse && !zu.inert, "Tablet: Tipp auf die Abdunklung schliesst das Menue, inert weg");
  await p.click(".menueknopf"); await p.waitForTimeout(200);
  await p.setViewportSize({ width: 1280, height: 900 }); await p.waitForTimeout(400);
  const breit = await p.evaluate(() => ({ klasse: document.body.classList.contains("menue-offen"), inert: document.querySelector(".haupt").hasAttribute("inert") }));
  pruefe(!breit.klasse && !breit.inert, "Fenster wird breit: Menue zu, Inhalt wieder bedienbar");
  await t.schliessen();
}

// ---------------------------------------------------------------- Handy 390: Touch, Tooltip, Labor
{
  const t = await geraet({ breite: 390, hoehe: 844, touch: true });
  const p = t.page;
  await geh(p, "ml");
  const lz = await p.evaluate(() => { const s = document.querySelector(".lz-kompakt>summary"); return s ? Math.round(s.getBoundingClientRect().height) : null; });
  pruefe(lz === null || lz >= 44, `Lernziele-Zeile Handy: ${lz} px hoch`);
  const feld = await p.evaluate(() => { const f = document.querySelector(".w-knn .w-feld"); if (!f) return null; const r = f.getBoundingClientRect(); return { h: Math.round(r.height), anteil: r.height / window.innerHeight, pos: getComputedStyle(f).position }; });
  if (feld) pruefe(feld.pos === "sticky" && feld.anteil <= 0.27, `ML-Labor 390x844: Spielfeld klebt, ${feld.h} px = ${(feld.anteil * 100).toFixed(0)} % der Hoehe`); else console.log("INFO  kein .w-knn .w-feld auf /ml");
  // Tooltip
  const gl = p.locator(".gl:not(.gl-info)").first();
  if (await gl.count()) {
    await gl.evaluate((e) => e.scrollIntoView({ block: "center" })); await gl.tap();
    await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gl[aria-describedby]"); if (g) window.scrollBy(0, g.getBoundingClientRect().top - window.innerHeight * 0.4); });       // Begriff in die Bildmitte, der Tooltip folgt beim Scrollen
    await p.waitForTimeout(400);
    const tip = await p.evaluate(() => { const t = document.getElementById("tip"); const r = t.getBoundingClientRect(); const g = document.querySelector(".gl[aria-describedby]"); const gr = g ? g.getBoundingClientRect() : null; return { l: Math.round(r.left), rechts: Math.round(window.innerWidth - r.right), oben: Math.round(r.top), unten: Math.round(window.innerHeight - r.bottom), unterhalb: gr ? r.top >= gr.bottom : null, auf: t.classList.contains("auf") }; });
    pruefe(tip.auf && tip.l >= 12 && tip.rechts >= 12 && tip.unten >= 12 && tip.unterhalb === true, `Tooltip Handy: Rand links ${tip.l}, rechts ${tip.rechts}, unten ${tip.unten} px; unterhalb des Begriffs: ${tip.unterhalb}`);
  } else console.log("INFO  kein Glossarbegriff auf /ml");
  // Trefferflaechen Eingaben
  await geh(p, "kosten-energie");
  const ein = await p.evaluate(() => [...document.querySelectorAll(".g-steuer>select,.g-steuer>input[type=text],.g-steuer>input[type=number],.pg-eingabe input,.pg-schalter")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => Math.round(e.getBoundingClientRect().height)));
  pruefe(ein.length === 0 || Math.min(...ein) >= 44, `Labor-Eingaben Handy: kleinste Hoehe ${ein.length ? Math.min(...ein) : "-"} px (${ein.length} Felder)`);
  await geh(p, "empfehlungen");
  const z = await p.evaluate(() => [...document.querySelectorAll(".pg-zelle")].map((e) => Math.round(e.getBoundingClientRect().height)));
  pruefe(z.length === 0 || Math.min(...z) >= 44, `pg-zelle Handy: kleinste Hoehe ${z.length ? Math.min(...z) : "-"} px (${z.length})`);
  await geh(p, "rag-bewertung");
  const rr = await p.evaluate(() => [...document.querySelectorAll(".rr-zeilenknopf")].map((e) => Math.round(e.getBoundingClientRect().height)));
  pruefe(rr.length === 0 || Math.min(...rr) >= 44, `rr-zeilenknopf Handy: kleinste Hoehe ${rr.length ? Math.min(...rr) : "-"} px (${rr.length})`);
  await geh(p, "genki");
  const tk = await p.evaluate(() => [...document.querySelectorAll(".kand .tk")].map((e) => ({ t: e.textContent, abgeschnitten: e.scrollWidth > e.clientWidth + 1 })));
  pruefe(tk.length > 0 && tk.every((x) => !x.abgeschnitten), `"Gegenstaende" Handy 390 nicht abgeschnitten (${tk.length} Zeilen, zu schmal: ${tk.filter((x) => x.abgeschnitten).map((x) => x.t).join(", ") || "keine"})`);
  await t.schliessen();
}
// ---------------------------------------------------------------- Handy niedrig: Spielfeld klebt nicht
{
  const t = await geraet({ breite: 390, hoehe: 640, touch: true });
  const p = t.page;
  await geh(p, "ml");
  const pos = await p.evaluate(() => { const f = document.querySelector(".w-knn .w-feld"); return f ? getComputedStyle(f).position : null; });
  pruefe(pos === null || pos !== "sticky", `ML-Labor 390x640: Spielfeld klebt nicht (${pos})`);
  await t.schliessen();
}
async function disabledPruefen(p, modus) {
  for (const klasse of ["btn", "btn primary", "btn klein"]) {
    const m = await p.evaluate((kl) => {
      const lumi = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
      const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const ueber = (v, h) => [v[0] * v[3] + h[0] * (1 - v[3]), v[1] * v[3] + h[1] * (1 - v[3]), v[2] * v[3] + h[2] * (1 - v[3]), 1];
      const grund = rgba(getComputedStyle(document.querySelector("main")).backgroundColor); const seite = grund[3] ? ueber(grund, [255, 255, 255, 1]) : ueber(rgba(getComputedStyle(document.body).backgroundColor), [255, 255, 255, 1]);
      const wrap = document.createElement("div"); wrap.className = "flaeche pad"; const b = document.createElement("button"); b.className = kl; b.disabled = true; b.textContent = "Text"; wrap.append(b); document.querySelector("main").append(wrap);
      const s = getComputedStyle(b); const op = Number(s.opacity);
      const fl = ueber(rgba(getComputedStyle(wrap).backgroundColor), seite);
      const bg0 = rgba(s.backgroundColor); const bg = ueber(bg0, fl); const fg0 = rgba(s.color);
      const mitOp = (c, u) => [c[0] * op + u[0] * (1 - op), c[1] * op + u[1] * (1 - op), c[2] * op + u[2] * (1 - op), 1];
      const bgE = mitOp(bg, fl), fgE = mitOp(ueber(fg0, bg), fl);
      wrap.remove();
      const x = lumi(bgE), y = lumi(fgE);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    }, klasse);
    pruefe(m >= 4.5, `Deaktivierter Knopf "${klasse}" ${modus}: ${m.toFixed(2)}:1`);
  }
}
// ---------------------------------------------------------------- dunkel: deaktivierter Primaerknopf, Hover
{
  const t = await geraet({ breite: 1280, hoehe: 900, dunkel: true });
  const p = t.page;
  await geh(p, "klasse-mitmachen");
  await disabledPruefen(p, "dunkel");
  await t.schliessen();
}
