// node tests/kamera-fokus.mjs: Fokus nach dem Kamera-Einwilligungsdialog und Sprungziele.
//   1. Dialog schließen (Ablehnen oder Esc): Der Fokus liegt wieder auf "Kamera starten", nicht auf body.
//   2. Sprungziele (#inhalt mit tabindex=-1) zeigen auch bei Tastaturbedienung keinen Rahmen um den ganzen Inhaltsbereich.
//   Mit LABOR_URL=http://localhost:<port> oder gegen die Labor-Adresse (dann LOKAL_STATIC=1). Es wird keine echte Kamera benutzt.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };

for (const weg of ["ablehnen", "esc"]) {
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/objekt", { waitUntil: "load" });
  await page.waitForSelector(".d-steuer .btn.primary");
  await page.focus(".d-steuer .btn.primary");
  await page.keyboard.press("Enter");
  await page.waitForSelector("dialog.einw[open]");
  if (weg === "esc") await page.keyboard.press("Escape");
  else await page.click("dialog.einw .einw-aktion .btn:not(.primary)");
  await page.waitForFunction(() => !document.querySelector("dialog.einw"), null, { timeout: 5000 });
  await page.waitForTimeout(600);
  const a = await page.evaluate(() => ({ tag: document.activeElement.tagName, start: document.activeElement === document.querySelector(".d-steuer .btn.primary") }));
  pruefe(a.start, `Dialog per ${weg} geschlossen: Fokus liegt auf "Kamera starten" (aktiv: ${a.tag})`);
  // Sprungziel: Fokus auf #inhalt bei Tastaturbedienung ohne Rahmen
  await page.keyboard.press("Tab");
  await page.evaluate(() => document.querySelector("#inhalt").focus());
  const o = await page.evaluate(() => { const s = getComputedStyle(document.querySelector("#inhalt")); return { stil: s.outlineStyle, breite: s.outlineWidth, fokus: document.activeElement === document.querySelector("#inhalt") }; });
  pruefe(o.fokus && (o.stil === "none" || o.breite === "0px"), `#inhalt hat im Fokus keinen Rahmen (${o.stil} ${o.breite})`);
  pruefe(t.fehler.length === 0, "Konsole sauber " + t.fehler.join("; "));
  await t.schliessen();
}
process.exit(schlecht ? 1 : 0);
