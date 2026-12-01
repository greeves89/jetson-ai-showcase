// Verzerrungs-Labor: Schiefe, Weglassen der Gruppe (Wohnort als Stellvertreter), Schwelle. Alle Zahlen kommen aus der Rechnung.
//   LOKAL_STATIC=1 LABOR_URL=https://localhost:8443 node tests/widgets-grundlagen-verzerrung.mjs [hell]
import { starte, oeffneSeite } from "./browser.mjs";
import assert from "node:assert/strict";
const t = await starte({ kamera: false, dunkel: process.argv[2] !== "hell" });
const { page } = t;
await oeffneSeite(page, "verzerrung-ethik");
const W = ".vz-wid";
await page.locator(W).scrollIntoViewIfNeeded();
const warte = () => page.waitForTimeout(250);
const proz = async (karte, i) => parseFloat((await page.locator(`${W} .vz-karte:nth-of-type(${karte}) .vz-kopf b`).nth(i).textContent()).replace(",", ".")); // 0 frueher, 1 quote, 2 treffer
const stelle = async (i, v) => { await page.locator(`${W} input[type=range]`).nth(i).fill(String(v)); await warte(); };
const satz = async () => { await page.waitForTimeout(700); return page.textContent(`${W} .erklaerung`); };
const gewicht = async (i) => (await page.locator(`${W} .vz-gewichte b`).nth(i).textContent());
const sw = `${W} .gl-schalter`;

// Standard: Gruppe B wird frueher und vom Modell seltener eingeladen
let a = [await proz(1, 0), await proz(1, 1), await proz(1, 2)], b = [await proz(2, 0), await proz(2, 1), await proz(2, 2)];
console.log("Standard A", a, "B", b);
assert.ok(a[0] - b[0] > 15, "frueher: A deutlich vor B");
assert.ok(a[1] - b[1] > 10, "Modell uebernimmt die Schieflage");
assert.ok(a[2] - b[2] > 10, "Trefferquote bei Geeigneten sinkt fuer B");
let s = await satz(); console.log(s);
assert.match(s, /übernommen/);
assert.match(await page.textContent(`${W} .vz-fuss`), /Erfundene Daten zur Veranschaulichung\./);

// Schiefe 0: Daten fair, Abstand klein
await stelle(0, 0);
a = [await proz(1, 1), await proz(1, 2)]; b = [await proz(2, 1), await proz(2, 2)];
console.log("Schiefe 0 A", a, "B", b);
assert.ok(Math.abs(a[0] - b[0]) < 8 && Math.abs(a[1] - b[1]) < 12, "ohne Schieflage kaum Abstand");
assert.match(await satz(), /nicht schief/);

// Gruppe weglassen bei Schiefe 100: Abstand bleibt, Wohnort bekommt das Gewicht
await stelle(0, 100);
const mit = { q: (await proz(1, 1)) - (await proz(2, 1)), wS: await gewicht(1) };
await page.click(sw); await warte();
assert.equal(await gewicht(0), "nicht verwendet");
const ohne = { q: (await proz(1, 1)) - (await proz(2, 1)), wS: await gewicht(1) };
console.log("mit Gruppe", mit, "ohne Gruppe", ohne);
assert.ok(ohne.q > 10, "Abstand bleibt ohne Merkmal Gruppe");
assert.ok(parseFloat(ohne.wS.replace(",", ".")) > parseFloat(mit.wS.replace(",", ".")) + 0.3, "Wohnort uebernimmt Gewicht");
s = await satz(); assert.match(s, /Wohnort verrät die Gruppe/);
assert.match(await page.textContent(`${W} .vz-proxy`), /In der Stadt wohnen \d+ % der Gruppe A, aber nur \d+ % der Gruppe B/);

// Schwelle: hoeher = weniger Einladungen
await stelle(1, 0.2); const tief = await proz(1, 1);
await stelle(1, 0.8); const hoch = await proz(1, 1);
assert.ok(tief > hoch + 20, `Schwelle wirkt: ${tief} > ${hoch}`);
// Deterministisch
await stelle(1, 0.4); const x1 = await proz(2, 1); await stelle(1, 0.7); await stelle(1, 0.4); assert.equal(await proz(2, 1), x1);

// Zuruecksetzen
await page.click(`${W} button:has-text("Zurücksetzen")`); await warte();
assert.equal(await page.locator(`${W} input[role=switch]`).isChecked(), false);
assert.equal(await page.locator(`${W} .regler output`).nth(0).textContent(), "50 %");
assert.equal(await page.locator(`${W} .regler output`).nth(1).textContent(), "0,40");
// Tastatur: Regler per Pfeiltaste, Schalter per Leertaste
await page.locator(`${W} input[type=range]`).nth(0).focus(); await page.keyboard.press("ArrowRight");
assert.equal(await page.locator(`${W} .regler output`).nth(0).textContent(), "55 %");
await page.locator(`${W} input[role=switch]`).focus(); await page.keyboard.press("Space");
assert.equal(await page.locator(`${W} input[role=switch]`).isChecked(), true);
// aria-live vorhanden, Gewicht-Kontrast ueber Seitenvariablen
assert.equal(await page.getAttribute(`${W} .erklaerung`, "aria-live"), "polite");
await page.goto(page.url().replace("verzerrung-ethik", "daten")); await page.waitForTimeout(600);
console.log(t.fehler.length ? "FEHLER:\n" + t.fehler.join("\n") : "keine Konsolenfehler");
assert.equal(t.fehler.length, 0);
await t.schliessen();
console.log("verzerrung: ok");
