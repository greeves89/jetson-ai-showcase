// node tests/start-schaufenster.mjs   (LABOR_URL=<Labor-Adresse>, mit LOKAL_STATIC=1 gegen die Arbeitskopie)
// Prueft das Schaufenster der Startseite ohne Rolle: Mini-Labor (Punkte, Abstimmung der fuenf Nachbarn) laeuft von selbst und stoppt per Knopf, Maus und
// Pfeiltasten; bei prefers-reduced-motion steht es still; Live-Werte aus der Status-API (fehlende Werte weg); Rollenwahl im Kopf (umbrechend, im ersten Bildschirm); Lernpfade und Bereiche
// eingeklappt unter "Alle Pfade und Bereiche"; Zeitangaben als eine Summe ("rund N Minuten"); mit Rolle bleibt die Startseite wie sie war.
// Screenshots nach tests/ausgabe/start-schaufenster-*.png.
import { starte, oeffneSeite } from "./browser.mjs";
import { mkdirSync } from "node:fs";
mkdirSync("tests/ausgabe", { recursive: true });
let ok = true;
const pruefe = (name, bed, info = "") => { console.log((bed ? "ok    " : "FEHLT ") + name + (info ? "  " + info : "")); if (!bed) ok = false; };

async function lauf(breite, hoehe, dunkel, tag) {
  const t = await starte({ breite, hoehe, kamera: false, dunkel });
  const { page } = t;
  await oeffneSeite(page, "start");
  await page.waitForSelector("#schaufenster .sf-feld");
  await page.waitForTimeout(1500);
  pruefe(tag + " Schaufenster vorhanden, Titel und Satz zum Gerät", /Zu wem gehört der Punkt/.test(await page.textContent("#sf-titel")) && /Die Sprachmodelle rechnen auf einem Jetson im Labor\./.test(await page.textContent("#sf-rechner")));
  pruefe(tag + " 26 Beispielpunkte und ein Ring", (await page.locator("#schaufenster .sf-p").count()) === 26 && (await page.locator("#schaufenster .sf-neu").count()) === 1);
  pruefe(tag + " genau fünf Nachbarn markiert", (await page.locator("#schaufenster .sf-p.nah").count()) === 5 && (await page.locator("#schaufenster .sf-linien line").count()) === 5);
  const pos = () => page.getAttribute("#schaufenster .sf-neu", "transform");
  const p1 = await pos(); await page.waitForTimeout(900); const p2 = await pos();
  pruefe(tag + " der Ring bewegt sich von selbst", p1 !== p2, p1 + " -> " + p2);
  pruefe(tag + " Satz nennt Abstimmung", /(blau|orange) eingeordnet: [3-5] von 5 Nachbarn/.test(await page.textContent(".sf-satz")), await page.textContent(".sf-satz"));
  const werte = await page.$$eval(".sf-wert", (d) => d.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
  pruefe(tag + " Live-Werte (Leistung, Temperatur, Auslastung)", werte.length === 3 && /W$/.test(werte[0]) && /°C$/.test(werte[1]) && /%$/.test(werte[2]), werte.join(" | "));
  pruefe(tag + " Status im Schaufenster", /Der Rechner (ist bereit|meldet sich)|Gerade viel los/.test(await page.textContent("#schaufenster .statuschip")));
  pruefe(tag + " Rollenwahl im Kopf, alle sechs Chips im ersten Bildschirm, nichts läuft seitlich über", await page.evaluate(() => {
    const c = [...document.querySelectorAll("#rollen-zeile .rollen-chip")].map((e) => e.getBoundingClientRect());
    const kopf = document.querySelector("#inhalt .hero"), sf = document.querySelector("#schaufenster").getBoundingClientRect();
    return c.length === 6 && !!kopf && kopf.contains(document.querySelector("#rollen-zeile")) && c.every((r) => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight) && c.every((r) => r.bottom <= sf.top + 1) && document.documentElement.scrollWidth <= innerWidth + 1;
  }));
  pruefe(tag + " Lernpfade und Bereiche eingeklappt unter Alle Pfade und Bereiche", await page.evaluate(() => { const d = document.querySelector("#weitere"); return !!d && !d.open && /Alle Pfade und Bereiche/.test(d.querySelector("summary").textContent) && d.contains(document.querySelector("#lernpfade")) && d.contains(document.querySelector("#bereiche")) && !document.querySelector("#lernpfade").checkVisibility(); }));
  const zeiten = await page.$$eval("#einstiege .karte-meta", (m) => m.map((x) => x.textContent.replace(/ /g, " ")));
  pruefe(tag + " Zeitangaben als eine Summe", zeiten.length === 3 && zeiten.every((z) => /^rund \d+ Minuten?$/.test(z)), zeiten.join(" | "));
  pruefe(tag + " ohne Gedankenstrich im sichtbaren Teil", !/[–—]/.test(await page.textContent("#schaufenster")));
  await page.screenshot({ path: `tests/ausgabe/start-schaufenster-${tag}.png` });
  // Anhalten
  await page.click(".sf-knopf");
  const a1 = await pos(); await page.waitForTimeout(500); const a2 = await pos();
  pruefe(tag + " Anhalten stoppt die Bewegung", a1 === a2 && (await page.getAttribute(".sf-knopf", "aria-pressed")) === "true" && /Weiterlaufen/.test(await page.textContent(".sf-knopf")));
  // Pfeiltasten
  await page.focus("#schaufenster .sf-feld");
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
  const k = await pos();
  pruefe(tag + " Pfeiltasten verschieben den Ring", k !== a2, a2 + " -> " + k);
  // Maus: Ring in den orangen Haufen ziehen
  const b = await page.locator("#schaufenster .sf-feld").boundingBox();
  await page.mouse.move(b.x + b.width * 0.1, b.y + b.height * 0.5); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.78, b.y + b.height * 0.5, { steps: 6 }); await page.mouse.up();
  pruefe(tag + " Ziehen mit der Maus: Ergebnis orange", /orange eingeordnet/.test(await page.textContent(".sf-satz")), await page.textContent(".sf-satz"));
  await page.screenshot({ path: `tests/ausgabe/start-schaufenster-${tag}-orange.png` });
  await page.mouse.move(b.x + b.width * 0.1, b.y + b.height * 0.5); await page.mouse.down(); await page.mouse.up();
  pruefe(tag + " Klick in den blauen Haufen: Ergebnis blau", /blau eingeordnet/.test(await page.textContent(".sf-satz")), await page.textContent(".sf-satz"));
  if (breite < 500) pruefe(tag + " kein waagerechtes Scrollen der Seite", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "scrollWidth " + (await page.evaluate(() => document.documentElement.scrollWidth)));
  if (t.fehler.length) { console.log("Konsole:", t.fehler.slice(0, 5)); ok = false; }
  await t.schliessen();
}

async function ruhig() {
  const t = await starte({ breite: 1440, hoehe: 900, kamera: false, dunkel: false });
  await t.kontext.close();
  const k = await t.browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", colorScheme: "light" });
  await k.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const page = await k.newPage();
  await page.goto(process.env.LABOR_URL + "/", { waitUntil: "load" });
  await page.waitForSelector("#schaufenster .sf-feld");
  const p1 = await page.getAttribute("#schaufenster .sf-neu", "transform"); await page.waitForTimeout(900); const p2 = await page.getAttribute("#schaufenster .sf-neu", "transform");
  pruefe("reduced-motion: Schaufenster steht still", p1 === p2 && (await page.getAttribute(".sf-knopf", "aria-pressed")) === "true", p1);
  pruefe("reduced-motion: Satz ist trotzdem da", /eingeordnet/.test(await page.textContent(".sf-satz")));
  await t.schliessen();
}

async function mitRolle() {
  const t = await starte({ breite: 1440, hoehe: 900, kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(process.env.LABOR_URL + "/?weg=schule", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  pruefe("mit Rolle: kein Schaufenster, Startseite wie bisher (alle-pfade, Status im Kopf)", (await page.locator("#schaufenster").count()) === 0 && (await page.locator("#alle-pfade").count()) === 1 && (await page.locator(".hero .statuschip").count()) === 1);
  await t.schliessen();
}

await lauf(1440, 900, false, "1440-hell");
await lauf(1440, 900, true, "1440-dunkel");
await lauf(390, 844, false, "390-hell");
await lauf(390, 844, true, "390-dunkel");
await ruhig();
await mitRolle();
process.exit(ok ? 0 : 1);
