// node tests/leiste.mjs   (LABOR_URL, LOKAL_STATIC=1 wie in browser.mjs)
//   Seitenleiste: Live-Chip folgt den Messwerten und bleibt ohne frische Messung dunkel; fuenf Bereiche mit eigener Farbe, breit sichtbar, am Handy zugeklappt;
//   eigene Wahl an "Alle Bereiche" bleibt beim Seitenwechsel; Seitenkopf traegt die Farbe des Bereichs; Fortschritt erst ab der ersten gelesenen Seite;
//   Zeichenkontrast auf den Kacheln; kein waagerechter Ueberlauf in der Leiste.
import { starte, oeffneSeite } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const WERTE = { ram_mb: 3810, ram_max_mb: 7620, gpu_pct: 50, cpu_pct: 40, cpu_kerne: [100, 0, 25, 0, 0, 0], temp_c: 58.4, power_w: 11.8, frisch: true, warteschlange: { aktiv: 1, wartend: 0, parallel: 2 }, modelle_geladen: [] };
const mitWerten = async (t, w) => { await t.kontext.unroute("**/api/stats").catch(() => {}); await t.kontext.route("**/api/stats", (r) => r.fulfill({ json: w })); };
const an = (page, sel) => page.$$eval(sel, (f) => f.map((x) => +x.style.getPropertyValue("--an")));
const summe = (a) => a.reduce((x, y) => x + y, 0);

async function breit() {
  const t = await starte({ kamera: false, dunkel: false }); const { page } = t;
  await mitWerten(t, WERTE);
  await oeffneSeite(page, "start"); await page.waitForTimeout(1800);
  for (const [name, wurzel] of [["Leiste", ".livebox"], ["Startseite", "#schaufenster"]]) {
    const gpu = await an(page, wurzel + " .cb-gpu i"), cpu = await an(page, wurzel + " .cb-cpu i"), ram = await an(page, wurzel + " .cb-ram i");
    pruefe(gpu.length === 32 && summe(gpu) === 16, `${name}: 50 % Grafikchip lassen 16 von 32 Feldern leuchten (${summe(gpu)})`);
    pruefe(cpu.length === 6 && cpu[0] === 1 && cpu[1] === 0 && cpu[2] === 0.5, `${name}: jeder Prozessorkern zeigt seine eigene Last (${cpu.join(", ")})`);
    pruefe(ram.length === 8 && summe(ram) === 4, `${name}: halber Speicher füllt 4 von 8 Segmenten (${summe(ram)})`);
  }
  await mitWerten(t, { ...WERTE, frisch: false }); await page.waitForTimeout(1900);
  pruefe(summe(await an(page, ".chipbild i")) === 0, "ohne frische Messung bleibt der Chip dunkel");
  const { cpu_kerne, ...alt } = WERTE; void cpu_kerne;
  await mitWerten(t, alt); await page.waitForTimeout(1900);
  pruefe((await an(page, ".livebox .cb-cpu i")).every((x) => x > 0.6 && x < 0.65), "Server ohne Kernwerte: der Mittelwert steht in allen Kernen");
  await page.click(".livebox summary");
  pruefe(/Prozessor.*40 %.*Grafikchip.*50 %.*3,7 von 7,4 GB.*11,8 W.*58 °C/.test((await page.textContent(".live-liste")).replace(/\s+/g, " ")), "aufgeklappt stehen die Werte als Text da");

  const kacheln = await page.$$eval(".nav-ober", (o) => o.map((x) => { const k = x.querySelector(".nav-kachel"); return { b: x.dataset.b, farbe: getComputedStyle(k).backgroundColor, sichtbar: k.getClientRects().length > 0 }; }));
  pruefe(kacheln.length === 5 && kacheln.every((k) => k.b && k.sichtbar) && new Set(kacheln.map((k) => k.farbe)).size === 5, "fünf Bereiche sind sichtbar und haben fünf verschiedene Farben");
  const lum = (c) => { const f = c.match(/\d+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  pruefe(kacheln.every((k) => 1.05 / (lum(k.farbe) + 0.05) >= 4.5), "weißes Zeichen auf jeder Kachel mindestens 4,5:1");
  pruefe(await page.locator(".nav-fortschritt:visible").count() === 0, "ohne gelesene Seite steht kein leerer Fortschrittsbalken da");
  pruefe(await page.evaluate(() => { const n = document.querySelector("#nav-liste"); return n.scrollWidth <= n.clientWidth; }), "die Leiste läuft waagerecht nicht über");
  // eigene Wahl bleibt
  await page.click(".nav-alle"); await page.click("a.nav[data-id=start]"); await page.waitForTimeout(400);
  pruefe(await page.getAttribute(".nav-alle", "aria-expanded") === "false", "selbst zugeklappt bleibt „Alle Bereiche“ zu");
  await page.click(".nav-alle");
  // Farbe im Seitenkopf und in "Fuer dich"
  await page.locator("a.nav[data-id=uc-handwerk]").evaluate((a) => a.click()); await page.waitForTimeout(700);
  const f = await page.evaluate(() => ({ bereich: document.documentElement.dataset.bereich, kopf: getComputedStyle(document.querySelector(".hero .ueber")).color, zeile: getComputedStyle(document.querySelector("a.nav[data-id=uc-handwerk] svg")).color }));
  pruefe(f.bereich === "betrieb" && f.kopf === f.zeile, "Seitenkopf und Menüzeile tragen die Farbe des Bereichs Betrieb " + JSON.stringify(f));
  await page.locator("a.nav[data-id=schule-stunde-1]").evaluate((a) => a.click()); await page.waitForTimeout(700);
  const start = await page.evaluate(() => [getComputedStyle(document.querySelector("a.nav[data-id=start] svg")).color, getComputedStyle(document.querySelector("a.textlink, #inhalt a") || document.body).color, getComputedStyle(document.documentElement).getPropertyValue("--akzent").trim()]);
  pruefe(start[0] === "rgb(0, 102, 204)", "„Start“ bleibt blau, auch auf einer Schulseite (" + start[0] + ")");
  pruefe(t.fehler.filter((x) => !/inline script/.test(x)).length === 0, "keine Konsolenfehler " + t.fehler.join("; ").slice(0, 200));
  await t.schliessen();
}
async function handy() {
  const t = await starte({ kamera: false, dunkel: true, breite: 390, hoehe: 844, touch: true }); const { page } = t;
  await oeffneSeite(page, "start"); await page.click(".menueknopf");
  pruefe(await page.getAttribute(".nav-alle", "aria-expanded") === "false", "Handy: „Alle Bereiche“ ist zugeklappt");
  await page.click(".nav-alle"); await page.waitForTimeout(300);
  const klein = await page.$$eval("#nav-liste a.nav, #nav-liste .navkopf, #nav-liste .nav-filter", (e) => e.filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 44).map((x) => x.textContent.trim()));
  pruefe(klein.length === 0, "Handy: alle Zeilen mindestens 44 px hoch " + klein.join(", "));
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Handy: kein waagerechter Überlauf");
  await t.schliessen();
}
await Promise.all([breit(), handy()]);
console.log(schlecht ? `\n${schlecht} Fehler` : "\nalles OK");
