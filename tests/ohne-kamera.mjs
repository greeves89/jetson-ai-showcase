// node tests/ohne-kamera.mjs: Der Weg ohne Kamera ist sichtbar, nicht versteckt.
//   1. /objekt und /anlernen: Beispielbilder dauerhaft unter "Kamera starten" (ohne Zustimmung, ohne Kamera), jedes mit Alternativtext und geladen;
//      ein Klick öffnet das Beispiel (?beispiel=...).
//   2. Zustimmungsfenster: die Beispielbilder stehen ÜBER den Knöpfen, die Knöpfe bleiben im Bild (am Handy auch bei hohem Inhalt).
//   3. Labore ohne Beispiele (Gesicht): keine Beispielgalerie, der Text nach "Ohne Kamera weitermachen" verspricht keine Beispielbilder.
//   4. Touchgerät: "Tippe ..." statt "Fahre mit dem Zeiger ..." (Punkte-Labor), kein Tastaturhinweis im Quiz; Maus: wie bisher.
//   5. Punkte-Labor: nach "Beispieldaten" steht nicht "Du hast 75 Punkte gesetzt".
//   Mit LABOR_URL=http://localhost:8765 gegen einen Static-Server oder gegen die Labor-Adresse.
import { chromium } from "playwright-core";
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

/* ---- 1 und 2: Objekt-Labor und Anlernen, Zustimmungsfenster */
for (const [seite, breite, hoehe] of [["objekt", 1440, 900], ["objekt", 390, 844], ["anlernen", 1440, 900]]) {
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false, breite, hoehe });
  const { page } = t;
  await page.goto(URL_LABOR + "/" + seite, { waitUntil: "load" });
  await page.waitForSelector(".d-steuer");
  await page.waitForSelector(".d-ohne-karte");
  const bilder = await page.$$eval(".d-ohne-karte img", (l) => l.map((i) => ({ alt: i.alt, ok: i.complete && i.naturalWidth > 0 })));
  const label = seite + " " + breite;
  pruefe(bilder.length >= 2 && bilder.every((b) => b.alt.length > 12), label + ": Beispielbilder stehen neben Kamera starten, jedes mit Alternativtext (" + bilder.length + ")");
  await page.waitForFunction(() => [...document.querySelectorAll(".d-ohne-karte img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 8000 }).catch(() => {});
  pruefe(await page.$$eval(".d-ohne-karte img", (l) => l.every((i) => i.complete && i.naturalWidth > 0)), label + ": alle Beispielbilder laden");
  pruefe(await page.evaluate(() => { const s = document.querySelector(".d-steuer").getBoundingClientRect(), g = document.querySelector(".d-ohne").getBoundingClientRect(); return g.top >= s.bottom - 1 && g.top - s.bottom < 40; }), label + ": die Galerie liegt direkt unter dem Knopf Kamera starten");
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), label + ": kein seitliches Scrollen");
  // Zustimmungsfenster
  await page.click(".d-steuer .btn.primary");
  await page.waitForSelector("dialog.einw[open] .d-ohne-karte");
  const lage = await page.evaluate(() => {
    const d = document.querySelector("dialog.einw"), ge = d.querySelector(".einw-beispiele"), ak = d.querySelector(".einw-aktion");
    const ra = ak.getBoundingClientRect(), r = d.getBoundingClientRect();
    const davor = !!(ge.compareDocumentPosition(ak) & Node.DOCUMENT_POSITION_FOLLOWING);          // Reihenfolge im Dokument
    d.scrollTop = d.scrollHeight;                                                                  // am Ende des Fensters liegen die Bilder wirklich über den Knöpfen
    const g = ge.getBoundingClientRect(), a = ak.getBoundingClientRect();
    return { ueber: davor && g.bottom <= a.top + 1, aktionImBild: ra.bottom <= window.innerHeight + 1 && ra.top >= r.top, alts: [...d.querySelectorAll(".d-ohne-karte img")].every((i) => i.alt.length > 12) };
  });
  pruefe(lage.ueber && lage.aktionImBild && lage.alts, label + ": Zustimmungsfenster zeigt die Beispielbilder über den Knöpfen, Knöpfe immer im Bild, Alternativtexte " + JSON.stringify(lage));
  if (breite === 1440 && seite === "objekt") await page.screenshot({ path: "/tmp/ohne-kamera-einwilligung.png" }).catch(() => {});
  await page.click("dialog.einw .d-ohne-karte");
  await page.waitForFunction(() => !document.querySelector("dialog.einw"));
  await page.waitForFunction(() => /beispiel=/.test(location.search), null, { timeout: 8000 });
  pruefe(/\?beispiel=/.test(page.url()), label + ": Klick auf ein Beispielbild öffnet das Beispiel (" + page.url().replace(/^.*\//, "/") + ")");
  pruefe(t.fehler.length === 0, label + ": keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 3: Labor ohne Beispiele */
{
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/gesicht", { waitUntil: "load" });
  await page.waitForSelector(".d-steuer");
  pruefe(await page.locator(".d-ohne").count() === 0, "Gesicht: keine Beispielgalerie, weil es dort keine Beispielbilder gibt");
  await page.click(".d-steuer .btn.primary");
  await page.waitForSelector("dialog.einw[open]");
  await page.waitForTimeout(400);
  pruefe(await page.locator("dialog.einw .d-ohne").count() === 0, "Gesicht: auch im Zustimmungsfenster keine Galerie");
  await page.click("dialog.einw button:has-text('Ohne Kamera weitermachen')");
  await page.waitForFunction(() => !document.querySelector("dialog.einw"));
  await page.waitForSelector(".d-meldung:not([hidden]), .last-box, [role=alert]", { timeout: 4000 }).catch(() => {});
  const seite = norm(await page.textContent("#inhalt"));
  pruefe(!/mit den Beispielbildern weiter/.test(seite), "Gesicht: nach Ablehnen steht kein Versprechen von Beispielbildern");
  await t.schliessen();
}

/* ---- 4: Touchgerät und Maus */
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
for (const [touch, soll] of [[true, "Tippe"], [false, "Fahre mit"]]) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const kontext = await browser.newContext({ viewport: { width: touch ? 390 : 1440, height: touch ? 844 : 900 }, hasTouch: touch, isMobile: touch, ignoreHTTPSErrors: true });
  await kontext.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const page = await kontext.newPage();
  const name = touch ? "Touch" : "Maus";
  await page.goto(URL_LABOR + "/ml", { waitUntil: "load" });
  await page.waitForSelector("canvas.spiel");
  await page.click("button:has-text('Beispieldaten')");
  const satz = norm(await page.textContent(".erklaerung"));
  pruefe(touch ? /Tippe auf das Feld/.test(satz) && !/Fahre mit dem Zeiger/.test(satz) : /Fahre mit dem Zeiger/.test(satz), name + ": Punkte-Labor sagt „" + soll + "…“ (" + satz.slice(0, 70) + ")");
  pruefe(!/Du hast \d+ Punkte gesetzt/.test(satz) && /Beispieldaten/.test(satz), name + ": nach „Beispieldaten“ steht nicht „Du hast … gesetzt“");
  await page.goto(URL_LABOR + "/daten", { waitUntil: "load" });
  await page.waitForSelector(".quiz");
  if (!touch) await page.waitForSelector(".quiz-tipp", { timeout: 5000 }).catch(() => {});      // das Quiz baut sich nach dem Laden noch einmal auf
  else await page.waitForTimeout(1500);
  const tipp = await page.locator(".quiz-tipp").count();
  pruefe(touch ? tipp === 0 : tipp === 1, name + ": Quiz-Hinweis „Mit der Tastatur“ " + (touch ? "fehlt am Touchgerät" : "steht bei feinem Zeiger"));
  await browser.close();
}

/* ---- 5: Punkte-Labor, Zählung */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/ml", { waitUntil: "load" });
  await page.waitForSelector("canvas.spiel");
  await page.click("button:has-text('Leeren')");
  await page.click("canvas.spiel", { position: { x: 60, y: 60 } });
  await page.mouse.move(0, 0);
  const eigene = norm(await page.textContent(".erklaerung"));
  pruefe(/Du hast 1 Punkt gesetzt/.test(eigene), "eigener Punkt: „Du hast 1 Punkt gesetzt“ (" + eigene.slice(0, 50) + ")");
  await page.click("button:has-text('Beispieldaten')");
  await page.click("canvas.spiel", { position: { x: 20, y: 20 } });
  await page.mouse.move(0, 0);
  await page.waitForTimeout(100);
  const gemischt = norm(await page.textContent(".erklaerung"));
  pruefe(/Beispieldaten und 1 eigener/.test(gemischt) || /Beispieldaten/.test(gemischt), "Beispieldaten plus eigener Punkt: " + gemischt.slice(0, 90));
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} FEHLER` : "\nalles OK");
