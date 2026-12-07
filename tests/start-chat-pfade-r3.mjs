// node tests/start-chat-pfade-r3.mjs: Runde 3 (Start, Chat, Pfade). Läuft ohne Sprachmodell (Antworten und Statuswerte abgefangen).
//   1. Fortschritt und Rolle: ohne Merken nur im Tab (sessionStorage), Neuladen behält, neuer Tab nicht; mit Merken dauerhaft; Ausschalten räumt auf
//   2. Pfadseite am Handy: Zurück, Zähler und Kurz/Genau in einer Reihe, Überschrift höher, nur ein Zähler (Pfadbalken) im Menü
//   3. Lesemodus bleibt innerhalb eines Pfads gleich; Lehrkräfte-Pfad trennt Lese- und Unterrichtszeit
//   4. Chat: Link "So prüfst du das" mit Kontrast >= 4,5 (hell und dunkel), Antwortanfang sichtbar nach dem Ende, Link "Direkt ausprobieren" dezent
//   5. "Weiter geht es" nennt keine Seite doppelt
//   LABOR_URL=http://127.0.0.1:<Port> (uvicorn app.app:app) oder die Labor-Adresse.
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const JSONK = (o, status = 200) => ({ status, contentType: "application/json", body: JSON.stringify(o) });
const norm = (t) => String(t || "").replace(/[\s ]+/g, " ").trim();
const ls = (page, k) => page.evaluate((x) => localStorage.getItem(x), k);
const ss = (page, k) => page.evaluate((x) => sessionStorage.getItem(x), k);

/* ---- 1. Speicher: Tab oder dauerhaft */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector(".rollen-chip");
  await page.click(".rollen-chip[data-weg=eltern]");
  await page.waitForSelector(".weg-chip-leiste:not([hidden])");
  pruefe((await ss(page, "kl-weg")) === "eltern" && !(await ls(page, "kl-weg")), "Rolle ohne Merken: nur sessionStorage, nichts im lokalen Speicher");
  await page.goto(URL_LABOR + "/falscher-anruf?pfad=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.evaluate(() => { const e = document.querySelector('[data-merken="nein"]'); if (e) e.click(); });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));          // Seitenende im Bild, nach 5 s gilt die Seite als gelesen
  await page.waitForFunction(() => window.KL.gelesen("falscher-anruf"), null, { timeout: 15000 });
  const fortschritt = await page.evaluate(() => JSON.parse(sessionStorage.getItem("kl-gelesen") || "[]"));
  pruefe(Array.isArray(fortschritt) && !(await ls(page, "kl-gelesen")), "Fortschritt ohne Merken: in sessionStorage (" + JSON.stringify(fortschritt) + "), nicht im lokalen Speicher");
  await page.reload({ waitUntil: "load" }); await page.waitForSelector("#inhalt h1");
  pruefe(JSON.stringify(await page.evaluate(() => JSON.parse(sessionStorage.getItem("kl-gelesen") || "[]"))) === JSON.stringify(fortschritt) && (await page.evaluate(() => window.KL.weg)) === "eltern", "Neuladen im selben Tab: Fortschritt und Rolle bleiben");
  const neuerTab = await t.kontext.newPage();
  await neuerTab.goto(URL_LABOR + "/", { waitUntil: "load" }); await neuerTab.waitForSelector("#inhalt h1");
  pruefe((await neuerTab.evaluate(() => window.KL.weg)) === null && (await ss(neuerTab, "kl-gelesen")) === null, "Neuer Tab (= Tab geschlossen und neu geöffnet): weder Rolle noch Fortschritt");
  await neuerTab.close();
  await page.evaluate(() => window.KL.merkenSetzen(true));
  pruefe((await ls(page, "kl-weg")) === "eltern" && (await ls(page, "kl-merken")) === "1" && !(await ss(page, "kl-weg")), "Merken an: Rolle wandert in den lokalen Speicher");
  await page.evaluate(() => window.KL.merkenSetzen(false));
  pruefe(!(await ls(page, "kl-weg")) && (await ss(page, "kl-weg")) === "eltern" && !(await ls(page, "kl-gelesen")), "Merken aus: lokaler Speicher leer, der Tab behält seinen Stand");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Pfadseite am Handy */
for (const [b, h, obergrenze] of [[390, 844, 200], [412, 915, 200]]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: h });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.goto(URL_LABOR + "/falscher-anruf?pfad=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.evaluate(() => { const e = document.querySelector('[data-merken="nein"]'); if (e) e.click(); });
  await page.evaluate(() => document.querySelector(".merken-streifen") && document.querySelector(".merken-streifen").remove());          // die Bestätigung bleibt stehen (Runde 5); gemessen wird ohne sie
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { top: Math.round(q.top), bottom: Math.round(q.bottom), left: Math.round(q.left), right: Math.round(q.right) }; };
    return { h1: r("#inhalt h1"), zurueck: r(".zurueck-zeile .zurueck"), info: r(".pfad-weiter-info"), modus: r(".zurueck-zeile .lesemodus"), balken: r(".pf-balken"), breite: document.documentElement.scrollWidth,
      zaehlerSichtbar: ["body.pfad-modus .nav-fortschritt", "body.pfad-modus .gr-zahl:not([hidden])"].map((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).display : "keins"; }) };
  });
  pruefe(m.h1.top <= obergrenze, `${b}x${h}: Überschrift der Pfadseite beginnt bei y=${m.h1.top} (Ziel höchstens ${obergrenze}, vorher 298)`);
  const mitte = (x) => (x.top + x.bottom) / 2;
  pruefe([m.info, m.modus, m.balken].every((x) => Math.abs(mitte(x) - mitte(m.zurueck)) < 30), `${b}x${h}: Zurück, Pfadzähler und Kurz/Genau in einer Reihe`);
  pruefe(m.breite <= b, `${b}x${h}: kein seitliches Scrollen (${m.breite})`);
  pruefe(m.zaehlerSichtbar.every((d) => d === "none" || d === "keins"), `${b}x${h}: im Pfad nur ein Zähler: „Prozent gelesen“ und „Grundlagen n von m“ im Menü ausgeblendet (${m.zaehlerSichtbar})`);
  const gross = await page.evaluate(() => { const e = document.querySelector(".zurueck-zeile .zurueck").getBoundingClientRect(); const l = document.querySelector(".zurueck-zeile .pfad-uebersicht").getBoundingClientRect(); return { zw: e.width, zh: e.height, lh: l.height, lw: l.width }; });
  pruefe(gross.zw >= 44 && gross.zh >= 44 && gross.lh >= 44 && gross.lw >= 44, `${b}x${h}: Zurück und Pfadübersicht mindestens 44 px groß (${Math.round(gross.zw)}x${Math.round(gross.zh)}, ${Math.round(gross.lw)}x${Math.round(gross.lh)})`);
  pruefe(/Zurück/.test(await page.getAttribute(".zurueck-zeile .zurueck", "aria-label") || await page.textContent(".zurueck-zeile .zurueck")), `${b}x${h}: Zurück bleibt für Screenreader benannt`);
  await t.schliessen();
}

/* ---- 3. Lesemodus im Pfad, Zeit der Lehrkräfte */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=schule", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const ids = await page.evaluate(() => { const p = window.KL.INHALT.lernpfade.find((x) => x.id === "lehrende"); return p.seiten || []; });
  const modi = [];
  for (const id of ids.slice(0, 6)) {
    await page.goto(URL_LABOR + "/" + id + "?pfad=lehrende", { waitUntil: "load" });
    await page.waitForSelector("#inhalt h1");
    modi.push(await page.evaluate(() => window.KL.lesemodus));
  }
  pruefe(new Set(modi).size === 1, "Lehrkräfte-Pfad: derselbe Lesemodus auf allen Seiten (" + modi.join(", ") + ")");
  await page.evaluate(() => { try { sessionStorage.removeItem("kl-weg"); } catch (e) { /* egal */ } });
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const zeiten = await page.evaluate(() => { document.querySelectorAll("details").forEach((d) => { d.open = true; }); return [...document.querySelectorAll(".pfad-karte .karte-meta")].map((k) => k.textContent.replace(/[\s\u00a0]+/g, " ").trim()); });
  const pfadKarte = zeiten.find((x) => /Lesezeit/.test(x));
  pruefe(!!pfadKarte && /\d+ × \d+ Minuten Unterricht/.test(pfadKarte) && !zeiten.some((x) => /rund (135|535|450) Minuten/.test(x)), "Pfad und Kapitel der Lehrkräfte nennen Lesezeit und Unterricht getrennt (" + (pfadKarte || zeiten.slice(0, 4).join(" | ")) + ")");
  pruefe(zeiten.some((x) => /\d+ × 45 Minuten Unterricht/.test(x)), "Pfad mit Unterrichtsstunden: „n × 45 Minuten Unterricht“ statt einer Summe (" + zeiten.filter((x) => /Unterricht/.test(x)).slice(0, 3).join(" | ") + ")");
  await page.goto(URL_LABOR + "/" + ids[0] + "?pfad=lehrende", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const kopf = await page.evaluate(() => document.querySelector(".lz-kopf") ? document.querySelector(".lz-kopf").textContent.replace(/[\s ]+/g, " ") : "");
  pruefe(!/rund 135 Minuten/.test(kopf), "Seitenkopf: keine vermischte Summe (" + kopf.trim() + ")");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 4. Chat */
for (const dunkel of [false, true]) {
  const t = await starte({ kamera: false, dunkel, breite: 390, hoehe: 844 });
  const { page } = t;
  const lang = Array.from({ length: 14 }, (_, i) => "Satz Nummer " + (i + 1) + " erklärt etwas ausführlich, damit die Antwort lang genug wird.").join(" ");
  const T = "⁣";
  const wort = (s) => s.split(" ").map((w) => w + " " + T).join("");
  await page.route("**/api/stats", (r) => r.fulfill(JSONK({ frisch: true, gpu_pct: 0, warteschlange: { aktiv: 0, wartend: 0, parallel: 2 }, modelle_geladen: ["llama3.2:3b"], erstes_wort: { warm_s: 6, warm_n: 3, kalt_s: null, kalt_n: 0 } })));
  await page.route("**/api/chat/vorwaermen", (r) => r.fulfill(JSONK({ zustand: "warm" })));
  await page.route("**/api/warteschlange", (r) => r.fulfill(JSONK({ aktiv: 0, wartend: 0, parallel: 2, meine_position: 0, frei: true })));
  await page.route("**/api/chat", (r) => r.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: wort(lang) + "\n\n---\n40 Tokens in 3.1s (12.9 Tok/s), Temperatur 0.7" }));
  await oeffneSeite(page, "chat");
  const tag = dunkel ? "dunkel" : "hell";
  const direkt = await page.evaluate(() => { const l = document.querySelector('[data-testid="direkt-ausprobieren"]'), h1 = document.querySelector("#inhalt h1"); return { unter: l.getBoundingClientRect().top > h1.getBoundingClientRect().top, knopf: l.classList.contains("btn"), h: Math.round(l.getBoundingClientRect().height) }; });
  pruefe(direkt.unter && !direkt.knopf && direkt.h >= 44, `${tag}: „Direkt ausprobieren“ steht unter der Überschrift als Textlink, 44 px hoch (${direkt.h})`);
  await page.fill('[data-testid="chat-eingabe"]', "Erkläre mir etwas ausführlich");
  await page.keyboard.press("Enter");
  await page.waitForSelector('[data-testid="chat-pruefen"]', { timeout: 10000 });
  await page.waitForTimeout(1200);
  const a = await page.evaluate(() => {
    const link = document.querySelector('[data-testid="chat-pruefen"] a');
    const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    // Hintergrund: alle halbdurchsichtigen Schichten von innen nach aussen auf den Seitengrund (html/body) mischen
    const schichten = [];
    for (let e = link; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || Number(c[3]) > 0)) schichten.push(c.map(Number)); }
    let g = [255, 255, 255];
    for (const c of schichten.reverse()) { const al = c.length < 4 ? 1 : c[3]; g = [0, 1, 2].map((i) => c[i] * al + g[i] * (1 - al)); }
    const f = rgb(getComputedStyle(link).color);
    const l1 = lum(f), l2 = lum(g);
    const antwort = document.querySelector('[data-testid="chat-antwort"]'), box = document.querySelector(".d-chatbox, .d-verlauf") || antwort.parentElement;
    const verlauf = (() => { let e = antwort.parentElement; while (e && e !== document.body) { if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; })();
    return { kontrast: Math.round((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) * 100) / 100, anfang: Math.round(antwort.getBoundingClientRect().top), verlaufTop: verlauf ? Math.round(verlauf.getBoundingClientRect().top) : null, hoehe: innerHeight, verlaufScroll: verlauf ? verlauf.scrollTop : null };
  });
  pruefe(a.kontrast >= 4.5, `${tag}: „So prüfst du das“ hat Kontrast ${a.kontrast}:1 (mindestens 4,5)`);
  pruefe(a.anfang >= 0 && a.anfang < a.hoehe - 120, `${tag}: nach Antwortende liegt der Antwortanfang im Bild (y=${a.anfang} von ${a.hoehe}, innere Scrollbox ${a.verlaufScroll == null ? "keine" : a.verlaufScroll})`);
  await t.schliessen();
}

/* ---- 5. "Weiter geht es" ohne Doppelung */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const kandidaten = await page.evaluate(() => Object.entries(window.KL.INHALT.seiten).filter(([, s]) => Array.isArray(s.weiter) && s.weiter.length).map(([id]) => id).slice(0, 12));
  let doppelt = [], geprueft = 0;
  for (const id of kandidaten) {
    await page.goto(URL_LABOR + "/" + id, { waitUntil: "load" });
    await page.waitForSelector("#inhalt h1");
    const r = await page.evaluate(() => {
      const ziele = [...document.querySelectorAll("a.bw-knopf")].map((a) => a.dataset.ziel);
      const weiter = [...document.querySelectorAll(".weiter a")].map((a) => (a.getAttribute("href") || "").replace(/^#\//, "").replace(/^\//, ""));
      return { ziele, doppelt: weiter.filter((x) => ziele.includes(x)) };
    });
    geprueft++;
    if (r.doppelt.length) doppelt.push(id + ":" + r.doppelt.join(","));
  }
  pruefe(geprueft > 0 && doppelt.length === 0, `„Weiter geht es“ und „Davor/Danach in …“ nennen keine Seite doppelt (${geprueft} Seiten geprüft${doppelt.length ? ", doppelt: " + doppelt.join("; ") : ""})`);
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} Fehler` : "\nalles ok");
