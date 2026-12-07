// node tests/pfade-rolle-r4.mjs: Runde 4 (Pfade und Rolle). Läuft ohne Sprachmodell.
//   1. Pfadkopf bis 320 px kompakt: kein Überlauf, Balken unter der Schrittzeile in voller Breite, Überschrift höher, keine Silbentrennung in H1
//   2. Ein Pfadkontext je Seite: Kicker nennt den Pfad, nur eine Zeitangabe, Titel und Vorspann ohne eigene Minutenzahl
//   3. Rolle und Pfad: ein Wort je Sache, ein Wechsel-Einstieg, Pfadliste einspaltig und nummeriert, Dialogkarten gleich hoch, ehrlicher Datenschutzsatz
//   4. Merken: Bestätigung als Statuszeile, Lesemodus nur mit Merken dauerhaft, Schritt zählt erst nach der Mindestverweildauer
//   LABOR_URL=http://127.0.0.1:<Port> (uvicorn app.app:app) oder die Labor-Adresse.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/[\s ]+/g, " ").trim();
const ls = (page, k) => page.evaluate((x) => localStorage.getItem(x), k);
const ss = (page, k) => page.evaluate((x) => sessionStorage.getItem(x), k);

/* ---- 1. Pfadkopf schmal */
for (const b of [320, 360, 375, 390]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: 700 });
  const { page } = t;
  await page.goto(URL_LABOR + "/schule-stunde-1?pfad=lehrende", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1"); await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const bx = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
    return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h1: bx("#inhalt h1"), balken: bx(".pf-balken"), info: bx(".pfad-weiter-info"), zeile: bx(".zurueck-zeile"),
      silben: getComputedStyle(document.querySelector("#inhalt h1")).hyphens, h1fs: parseFloat(getComputedStyle(document.querySelector("#inhalt h1")).fontSize) };
  });
  pruefe(m.sw <= m.cw, `${b} px: kein Seitenüberlauf (scrollWidth ${m.sw}, Fenster ${m.cw})`);
  pruefe(m.balken && m.balken.x >= 0 && m.balken.r <= m.cw, `${b} px: Fortschrittsbalken im Bild (x ${Math.round(m.balken.x)} bis ${Math.round(m.balken.r)})`);
  if (b <= 380) {
    pruefe(m.balken.b > m.info.b - 1 && m.balken.w >= m.cw - 40, `${b} px: Balken unter der Schrittzeile in voller Breite (${Math.round(m.balken.w)} px)`);
    pruefe(m.zeile.h <= 100, `${b} px: Pfadkopf kompakt (${Math.round(m.zeile.h)} px hoch)`);
    pruefe(m.h1.y <= 340, `${b} px: Überschrift steht bei y ${Math.round(m.h1.y)} (vorher 396 bis 405)`);
  }
  pruefe(m.silben === "manual" && m.h1fs <= (b < 400 ? 26.5 : 40), `${b} px: H1 ohne automatische Trennung (${m.silben}), ${m.h1fs} px`);
  await t.schliessen();
}

/* ---- 2. Pfadkontext */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/alltag-ki-kurz?pfad=beruf", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const k = await page.evaluate(() => ({ ueber: document.querySelector(".hero .ueber").textContent, h1: document.querySelector("#inhalt h1").textContent, lead: document.querySelector(".hero .lead").textContent, pfad: (document.querySelector(".pfad-weiter-info") || {}).textContent }));
  pruefe(/^Für den Betrieb/.test(norm(k.ueber)) && !/15 Minuten/.test(k.ueber), "Im Pfad nennt die Zeile über der Überschrift den Pfad: " + norm(k.ueber));
  pruefe((k.ueber.match(/Minute/g) || []).length === 1, "Genau eine Zeitangabe in der Zeile");
  pruefe(!/\d+ Minuten?|Zwei Minuten|zwei Minuten/.test(k.h1 + " " + k.lead), "Titel und Vorspann tragen keine eigene Minutenzahl: " + k.h1);
  const t2 = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  await t2.page.goto(URL_LABOR + "/alltag-ki-kurz", { waitUntil: "load" });
  await t2.page.waitForSelector("#inhalt h1");
  const ohne = norm(await t2.page.textContent(".hero .ueber"));
  pruefe(/KI im Alltag in 15 Minuten/.test(ohne) || /^[^·]+ · /.test(ohne), "Ohne gewählten Pfad: Gruppe oder Pfad der Seite in der Zeile: " + ohne);
  await t2.schliessen();
  await page.goto(URL_LABOR + "/?weg=beruf", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  const fs = await page.evaluate(() => [...document.querySelectorAll(".fs-text")].map((e) => e.textContent));
  pruefe(fs.every((x) => /Noch nichts gelesen|aller Seiten gelesen|\(\d+ von \d+ Seiten\)/.test(x)), "Fortschrittschip im Menü sagt, wovon die Prozent gelten: " + fs.join(" | "));
  await t.schliessen();
}

/* ---- 3. Rolle und Pfad */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector(".rollen-chip");
  const lead = norm(await page.textContent(".rollen-lead small"));
  pruefe(lead === "Die Rolle bleibt in deinem Browser." && !/gesendet/.test(lead), "Rollenzeile: ehrlicher Satz statt „nichts wird gesendet“: " + lead);
  const chipH = await page.evaluate(() => [...document.querySelectorAll(".rollen-chip")].map((e) => getComputedStyle(e).hyphens));
  pruefe(chipH.every((x) => x === "manual"), "Rollen-Chips ohne automatische Trennung");
  await page.goto(URL_LABOR + "/?weg=beruf", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  const texte = await page.evaluate(() => [...document.querySelectorAll("button, a")].filter((e) => e.getClientRects().length).map((e) => (e.textContent + " " + (e.getAttribute("aria-label") || "")).replace(/\s+/g, " ").trim()));
  pruefe(!texte.some((x) => /Weg ändern|Auswahl (aufheben|ignorieren)|Dein Weg|Ihr Weg/.test(x)), "Keine Wegbegriffe für die Rolle mehr in Knöpfen und Links");
  pruefe(texte.filter((x) => /Rolle ändern/.test(x)).length === 1 && await page.locator(".nav-rolle").count() === 0, "Genau ein Wechsel-Einstieg (Rollenschild) auf der Startseite mit Rolle: " + texte.filter((x) => /Rolle ändern/.test(x)).join(" | "));
  pruefe(/^Ihre Rolle: .+Rolle aus dem Link ignorieren/.test(norm(await page.textContent(".weg-fuss"))), "Fußzeile der Rolle: Sie-Anrede, ein Wort „Rolle“: " + norm(await page.textContent(".weg-fuss")));
  const l = await page.evaluate(() => {
    const lis = [...document.querySelectorAll("#mein-pfad .pfad-seiten li, #mein-pfad details.kapitel[open] .pfad-seiten li")];
    const xs = new Set(lis.map((e) => Math.round(e.getBoundingClientRect().left)));
    const nr = lis.map((e) => getComputedStyle(e.querySelector("a"), "::before").content);
    return { n: lis.length, spalten: xs.size, nr };
  });
  pruefe(l.n >= 2 && l.spalten === 1 && l.nr.every((c) => /^counter\(schritt\) "\."$/.test(c)), `Pfadliste einspaltig und nummeriert (${l.n} Einträge, ${l.spalten} Spalte, ${l.nr.join(" ")})`);
  for (const b of [1280, 390]) {
    await page.setViewportSize({ width: b, height: 900 });
    await page.evaluate(() => window.KL.willkommen.oeffnen({ aendern: true }));
    await page.waitForSelector("dialog.wk[open]");
    await page.waitForTimeout(400);
    const hs = await page.evaluate(() => [...document.querySelectorAll("dialog.wk .wk-weg")].map((e) => Math.round(e.getBoundingClientRect().height)));
    pruefe(hs.length === 6 && Math.max(...hs) - Math.min(...hs) <= 1, `${b} px: Dialogkarten gleich hoch (${hs.join(", ")})`);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.wk[open]"));
  }
  const hint = await page.evaluate(() => window.KL.INHALT.willkommen.hinweis);
  pruefe(/^Die Rolle bleibt in deinem Browser\./.test(hint) && !/gesendet/.test(hint), "Dialog: Datenschutzsatz ehrlich");
  await t.schliessen();
}

/* ---- 4. Merken, Lesemodus, Mindestverweildauer */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/falscher-anruf?pfad=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const t0 = Date.now();
  await page.evaluate(() => { const e = document.querySelector('[data-merken="nein"]'); if (e) e.click(); });
  pruefe(/^Nicht gemerkt\./.test(norm(await page.textContent(".merken-streifen p"))) && (await page.locator(".merken-streifen p").getAttribute("role")) === "status", "Nein: Bestätigung in der Statuszeile");
  await page.click('.lesemodus button[data-modus="ausfuehrlich"]');
  pruefe((await ls(page, "kl-lesemodus")) === null && (await ss(page, "kl-lesemodus")) === "ausfuehrlich", "Lesemodus ohne Merken nur im Tab (sessionStorage), nicht im lokalen Speicher");
  await page.evaluate(() => window.KL.merkenSetzen(true));
  pruefe((await ls(page, "kl-lesemodus")) === "ausfuehrlich" && (await ss(page, "kl-lesemodus")) === null, "Mit Merken wandert der Lesemodus in den lokalen Speicher");
  await page.evaluate(() => window.KL.merkenSetzen(false));
  pruefe((await ls(page, "kl-lesemodus")) === null && (await ss(page, "kl-lesemodus")) === "ausfuehrlich", "Merken aus: Lesemodus bleibt nur im Tab");
  // Altbestand im lokalen Speicher ohne Merken wandert beim Laden in den Tab
  await page.evaluate(() => { localStorage.setItem("kl-lesemodus", "kompakt"); sessionStorage.removeItem("kl-lesemodus"); });
  await page.reload({ waitUntil: "load" }); await page.waitForSelector("#inhalt h1");
  pruefe((await ls(page, "kl-lesemodus")) === null && (await ss(page, "kl-lesemodus")) === "kompakt", "Altbestand ohne Merken wird in den Tab verschoben");
  // Mindestverweildauer: Durchscrollen in unter 5 s zählt nicht
  await page.goto(URL_LABOR + "/falscher-anruf?pfad=erwachsene", { waitUntil: "load" }); await page.waitForSelector("#inhalt h1");
  const start = Date.now();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
  pruefe(await page.evaluate(() => document.querySelector(".schritt-karte").dataset.erledigt === "0"), "Seitenende nach unter 2 s im Bild: Schritt noch offen");
  await page.waitForFunction(() => document.querySelector(".schritt-karte").dataset.erledigt === "1", null, { timeout: 12000 });
  const dauer = Date.now() - start;
  pruefe(dauer >= 3000 && dauer < 9000, `Schritt gilt nach der Mindestverweildauer als angesehen (${dauer} ms nach dem Laden)`);
  const stand = norm(await page.textContent(".schritt-stand"));
  pruefe(/^Im Pfad: 1 von \d+ Schritten angesehen$/.test(stand), "Stand ohne „davon 0 ausprobiert“: " + stand);
  void t0;
  await t.schliessen();
}
if (!schlecht) console.log("\nAlles in Ordnung.");
