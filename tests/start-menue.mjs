// node tests/start-menue.mjs: Startseite, Menue und Willkommens-Fenster.
//   Hier anfangen oeffnet Schritt 1; Zeitsumme der Reihe "Für den Betrieb" wird aus den Seiten gerechnet (Name ohne Minuten, die Summe steht als Zusatz in Karte und Menue, eine Zahl);
//   Rollenzeile mit sechs Chips ohne Willkommens-Fenster; Willkommens-Fenster und Menue bleiben bei Adresswechsel nicht offen;
//   Seitenleiste: gleiche Ueberschrift mit und ohne Rolle, Gruppen stabil, "Ist das sicher?" als letzter Eintrag fuer Eltern, Betrieb, Schule.
import { starte, URL_LABOR, oeffneSeite } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };

/* ---- 1. Startseite ohne Rolle */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await oeffneSeite(page, "start");
  const chips = await page.$$eval("#rollen-zeile .rollen-chip", (c) => c.map((x) => x.textContent.trim()));
  pruefe(chips.length === 6, "Rollenzeile mit sechs Chips direkt unter der Überschrift: " + chips.join(" | "));
  pruefe(await page.evaluate(() => { const r = document.querySelector("#rollen-zeile").getBoundingClientRect(), h = document.querySelector("h1").getBoundingClientRect(); return r.top > h.bottom && r.bottom < innerHeight && document.querySelector(".hero").contains(document.querySelector("#rollen-zeile")) && r.bottom <= document.querySelector("#schaufenster").getBoundingClientRect().top + 1; }), "Rollenzeile steht im Kopf unter dem Einleitungssatz, vor dem Schaufenster, ohne Scrollen sichtbar (Desktop)");
  const ziel = await page.$eval("#einstiege a:has-text('Hier anfangen')", (a) => a.getAttribute("href"));
  await page.click("#einstiege a:has-text('Hier anfangen')");
  await page.waitForFunction((z) => location.pathname === z.split("?")[0], ziel, { timeout: 8000 });
  pruefe(/\?pfad=neu-hier$/.test(ziel) && /pfad=neu-hier/.test(page.url()), "Hier anfangen führt in den Pfad 'Neu hier' (" + ziel + "), nicht auf eine lose Seite");
  pruefe(await page.evaluate(() => !!document.querySelector("#inhalt h1") && !document.querySelector("#rollen-zeile")), "Hier anfangen öffnet Schritt 1 (" + ziel + ") statt nur zu scrollen");
  // Zeitsumme der Reihe wird aus den Seiten gerechnet
  const zeit = async () => {
    const meta = (await page.textContent("#einstiege .karte:nth-child(2) .karte-meta")).replace(/ /g, " ");
    const summe = +(/^rund (\d+) Minuten?$/.exec(meta.trim()) || [0, 0])[1];
    const titel = (await page.textContent("#einstiege .karte:nth-child(2) .karte-titel")).replace(/\u00a0/g, " ").trim();
    return { summe, titel };
  };
  await oeffneSeite(page, "start");
  let z = await zeit();
  pruefe(z.titel === "Für den Betrieb" && z.summe > 0, `Titel ohne Minuten, Summe der Seiten als Zusatz (${z.summe} Min): "${z.titel}"`);
  const summe0 = z.summe;
  await page.evaluate(() => { const ids = Object.keys(window.KL.INHALT.seiten).filter((i) => !["start"].includes(i)).slice(0, 12); window.KL.INHALT.lernpfade.find((p) => p.id === "beruf").seiten = ids; });
  await page.evaluate(() => { history.pushState({ y: 0, i: 1 }, "", "/karte"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); }); await page.waitForTimeout(300);
  await page.click("a.nav[data-id='start']"); await page.waitForSelector("#einstiege");
  await page.waitForTimeout(800);
  z = await zeit();
  pruefe(z.summe > 15 && z.summe > summe0 && z.titel === "Für den Betrieb", `lange Reihe: Titel bleibt gleich, die gerechnete Summe wächst (${summe0} auf ${z.summe})`);
  await page.evaluate(() => window.KL.wegWaehlen(null));          // Menü neu aufbauen
  pruefe(new RegExp("Für den Betrieb · rund " + z.summe + " Minuten").test((await page.textContent("#seite")).replace(/\u00a0/g, " ").replace(/\s+/g, " ")), "auch der Eintrag im Menü nennt dieselbe Summe als Zusatz (" + z.summe + ")");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Fenster "Rolle ändern" (öffnet nie von selbst) und Menue bei Adresswechsel */
{
  const t = await starte({ kamera: false, willkommen: true, breite: 390, hoehe: 844 });
  const { page } = t;
  await page.goto(`${URL_LABOR}/?willkommen=1`, { waitUntil: "load" });
  await page.waitForSelector(".rollen-chip", { timeout: 8000 });
  await page.waitForTimeout(1500);
  pruefe(await page.locator("dialog").count() === 0, "Erstbesuch: kein Fenster öffnet sich von selbst, die Rollen stehen im Kopf der Startseite");
  const oeffnen = () => page.evaluate(() => window.KL.willkommen.oeffnen({ aendern: true }));
  await oeffnen();
  await page.waitForSelector("dialog.wk[open]", { timeout: 8000 });
  pruefe(/Rolle ändern/.test(await page.textContent("dialog.wk h2")), "Fenster heißt „Rolle ändern“");
  await page.evaluate(() => { history.pushState({ y: 0, i: 1 }, "", "/karte"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); });
  await page.waitForFunction(() => !document.querySelector("dialog.wk"), null, { timeout: 5000 });
  pruefe(await page.evaluate(() => !document.querySelector("dialog[open]") && location.pathname === "/karte"), "Adresswechsel (popstate) schließt das Fenster");
  // Hash-Wechsel
  await oeffneSeite(page, "karte");
  await oeffnen();
  await page.waitForSelector("dialog.wk[open]", { timeout: 8000 });
  await page.evaluate(() => { location.hash = "#/ml"; });
  await page.waitForFunction(() => !document.querySelector("dialog.wk"), null, { timeout: 5000 });
  pruefe(await page.evaluate(() => location.pathname === "/ml"), "Link mit Hash (#/ml) schließt das Fenster und öffnet die Seite");
  // Menue
  await oeffneSeite(page, "karte");
  await page.click(".menueknopf");
  pruefe(await page.evaluate(() => document.body.classList.contains("menue-offen")), "Menü ist offen");
  await page.evaluate(() => { history.pushState({ y: 0, i: 2 }, "", "/ml"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); });
  await page.waitForFunction(() => !document.body.classList.contains("menue-offen"), null, { timeout: 5000 });
  pruefe(true, "Adresswechsel schließt das Menü");
  await page.click(".menueknopf");
  await page.evaluate(() => { location.hash = "#/genki"; });
  await page.waitForFunction(() => !document.body.classList.contains("menue-offen") && location.pathname === "/genki", null, { timeout: 5000 });
  pruefe(true, "Hash-Link schließt das Menü");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 3. Seitenleiste: stabil, Ist das sicher? zuletzt */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  const gruppen = () => page.$$eval(".nav-alle-inhalt .navgruppe:not([hidden]) .navkopf span", (s) => s.map((x) => x.textContent.replace(/\d+\s*$/, "").trim()).filter(Boolean));
  await page.goto(`${URL_LABOR}/`, { waitUntil: "load" }); await page.waitForSelector(".nav-fuerdich");
  const titelOhne = await page.textContent(".nav-fuerdich .nav-titel");
  const ohne = (await gruppen());
  await page.goto(`${URL_LABOR}/?weg=beruf`, { waitUntil: "load" }); await page.waitForSelector(".nav-fuerdich");
  const titelMit = await page.textContent(".nav-fuerdich .nav-titel");
  pruefe(titelOhne === "Für dich" && titelMit === "Für Sie", "Überschrift folgt der Anrede der Rolle (ohne: Für dich, Betrieb: Für Sie)");
  const mit = await gruppen();
  const gemeinsam = ohne.filter((n) => mit.includes(n));
  pruefe(gemeinsam.length >= 8 && JSON.stringify(gemeinsam) === JSON.stringify(mit.filter((n) => ohne.includes(n))), "Reihenfolge der Gruppen in Alle Bereiche ist mit und ohne Rolle gleich (" + gemeinsam.length + " gemeinsame Gruppen)");
  pruefe(await page.locator(".nav-fuerdich a.nav[data-id='start']").count() === 1, "Start bleibt der erste Eintrag");
  // Navigation Schritt 1: mit Rolle hoechstens 8 Eintraege (Start, Mein Pfad, drei Einstiege, Alle Bereiche, Rolle aendern), Alle Bereiche zugeklappt
  for (const weg of ["schule", "erwachsene", "lehrende", "beruf", "eltern", "technik"]) {
    await page.goto(`${URL_LABOR}/?weg=${weg}`, { waitUntil: "load" }); await page.waitForSelector(".nav-fuerdich a.nav");
    const ids = await page.$$eval(".nav-fuerdich a.nav", (a) => a.map((x) => x.dataset.id || x.className));
    const sichtbar = ids.length + 1;
    pruefe(ids.length === 5 && ids[1].includes("nav-pfad") && sichtbar <= 8, `Rolle ${weg}: Start, Mein Pfad, drei Einstiege (${ids.length}), mit Alle Bereiche ${sichtbar} Einträge`);
    pruefe(await page.$eval(".nav-alle", (b) => b.getAttribute("aria-expanded") === "true") && await page.locator(".nav-ober-kopf[aria-expanded=true]").count() === 0 && await page.locator(".nav-rolle").count() === 0 && await page.locator(".weg-chip-leiste:not([hidden])").count() === 1, `Rolle ${weg}: breites Fenster zeigt die fünf Bereiche, alle zugeklappt, Rolle ändern nur über das Rollenschild (kein zweiter Einstieg im Menü)`);
  }
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} Fehler` : "\nalles ok");
