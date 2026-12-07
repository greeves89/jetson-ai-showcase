// node tests/menue-bereiche.mjs: Seitenleiste mit fuenf Oberbereichen (Verstehen, Ausprobieren, Schule, Betrieb, Über und Sicherheit).
//   Genau fuenf Oberbereiche; jede sichtbare Seite aus INHALT ist im Menue als Link erreichbar (auch bei 390 px nach Aufklappen); eine Seite hat genau einen Hauptlink;
//   Querverweise sind gekennzeichnet und zaehlen nicht als Seitenlink; aktive Seite ist markiert, ihre Gruppe und ihr Oberbereich sind offen;
//   aria-expanded stimmt mit hidden ueberein; Tastatur (Enter am Oberbereich, Pfeil rechts oeffnet die Gruppe); Suche findet Seiten in zugeklappten Bereichen;
//   die Legende der Merkmal-Symbole bleibt sichtbar.
import { starte, URL_LABOR, oeffneSeite } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };

const OBER = ["Verstehen", "Ausprobieren", "Schule", "Betrieb", "Über und Sicherheit"];

async function bereiche(page) {
  return page.evaluate(() => [...document.querySelectorAll(".nav-ober")].map((s) => {
    const k = s.querySelector(":scope > h3 > .navkopf");
    return { name: k.querySelector("span").textContent.trim(), expanded: k.getAttribute("aria-expanded"), hidden: s.querySelector(":scope > .nav-ober-inhalt").hidden, controls: k.getAttribute("aria-controls"), hatId: !!document.getElementById(k.getAttribute("aria-controls")) };
  }));
}

for (const [breite, hoehe, name] of [[1440, 900, "Desktop"], [390, 844, "Handy"]]) {
  const t = await starte({ kamera: false, dunkel: false, breite, hoehe });
  const { page } = t;
  await oeffneSeite(page, "karte");
  const schmal = breite < 900;
  if (schmal) await page.click(".menueknopf");
  if ((await page.getAttribute(".nav-alle", "aria-expanded")) !== "true") await page.click(".nav-alle");

  // 1. genau fuenf Oberbereiche in der festen Reihenfolge
  const ob = await bereiche(page);
  pruefe(JSON.stringify(ob.map((o) => o.name)) === JSON.stringify(OBER), `${name}: genau fünf Oberbereiche in fester Reihenfolge: ` + ob.map((o) => o.name).join(" | "));
  pruefe(ob.every((o) => o.controls && o.hatId && (o.expanded === "true") === !o.hidden), `${name}: aria-expanded und aria-controls stimmen mit dem Inhalt überein`);
  pruefe(ob.filter((o) => o.expanded === "true").length === 1 && ob.find((o) => o.expanded === "true").name === "Verstehen", `${name}: auf "Grundlagen" (karte) ist nur der Oberbereich Verstehen offen`);
  const grOffen = await page.$$eval(".nav-ober .navgruppe", (g) => g.filter((x) => x.querySelector(".navkopf[aria-expanded=true]")).map((x) => x.querySelector(".navkopf span").textContent.trim()));
  pruefe(grOffen.length === 1 && grOffen[0] === "Grundlagen", `${name}: die Gruppe der aktiven Seite ist offen (${grOffen.join(",")})`);
  pruefe(await page.locator('a.nav[data-id="karte"][aria-current="page"]:visible').count() === 1, `${name}: aktive Seite ist im Menü markiert und sichtbar`);

  // 1b. jede Gruppe (INHALT.gruppen und menue.zusatz) steht in genau einem Oberbereich, keine erfundene Gruppe
  const zuordnung = await page.evaluate(() => {
    const I = window.KL.INHALT, M = I.menue;
    const namen = [...I.gruppen.filter((g) => g.seiten.length && g.name !== "Start").map((g) => g.name), ...Object.keys(M.zusatz)];
    const inOber = M.bereiche.flatMap((b) => b.gruppen);
    return { fehlt: namen.filter((n) => !inOber.includes(n)), doppelt: inOber.filter((n, i) => inOber.indexOf(n) !== i), unbekannt: inOber.filter((n) => !namen.includes(n)) };
  });
  pruefe(!zuordnung.fehlt.length && !zuordnung.doppelt.length && !zuordnung.unbekannt.length, `${name}: jede Gruppe steht in genau einem Oberbereich` + JSON.stringify(zuordnung));
  // 2. jede Seite aus INHALT ist als Hauptlink erreichbar, genau einmal
  await page.evaluate(() => { document.body.dataset.t = "1"; });
  const abdeckung = await page.evaluate(() => {
    const I = window.KL.INHALT;
    const soll = Object.entries(I.seiten).filter(([id, s]) => !s.versteckt && s.typ !== "start" && s.status !== "bald").map(([id]) => id);
    const zahl = {};
    for (const a of document.querySelectorAll("#nav-liste .nav-ober a.nav[data-id]")) zahl[a.dataset.id] = (zahl[a.dataset.id] || 0) + 1;
    return { n: soll.length, fehlt: soll.filter((id) => !zahl[id]), doppelt: Object.entries(zahl).filter(([, n]) => n > 1).map(([id]) => id), fremd: Object.keys(zahl).filter((id) => !I.seiten[id]) };
  });
  pruefe(abdeckung.fehlt.length === 0, `${name}: alle ${abdeckung.n} Seiten sind im Menü erreichbar` + (abdeckung.fehlt.length ? " – fehlt: " + abdeckung.fehlt.join(", ") : ""));
  pruefe(abdeckung.doppelt.length === 0 && abdeckung.fremd.length === 0, `${name}: jede Seite hat genau einen Hauptlink` + (abdeckung.doppelt.length ? " – doppelt: " + abdeckung.doppelt.join(", ") : ""));

  // 3. Querverweise sind gekennzeichnet, fuehren auf die Seite und tragen kein data-id
  const quer = await page.$$eval("#nav-liste a.nav-quer", (as) => as.map((a) => ({ href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim(), id: a.dataset.id || null, quer: a.dataset.quer })));
  pruefe(quer.length >= 2 && quer.every((q) => q.id === null && /auch in|Lernpfad/.test(q.text) && q.href && q.quer), `${name}: ${quer.length} Querverweise sind gekennzeichnet („auch in …“/Lernpfad) und ohne zweiten Seitenlink: ` + quer.map((q) => q.text).join(" | "));

  // 4. Legende der Merkmal-Symbole
  pruefe(await page.locator(".nav-legende:visible").count() === 1 && /Kamera nötig/.test(await page.textContent(".nav-legende")), `${name}: Legende der Merkmal-Symbole bleibt sichtbar`);

  // 5. Tastatur: Enter am Oberbereich klappt auf und zu, Pfeil rechts oeffnet eine Gruppe
  const kopf = page.locator('.nav-ober > h3 > .navkopf:has-text("Betrieb")');
  await kopf.focus();
  await page.keyboard.press("Enter");
  pruefe(await kopf.getAttribute("aria-expanded") === "true" && (await bereiche(page)).filter((o) => o.expanded === "true").length === 1, `${name}: Enter am Oberbereich Betrieb öffnet ihn und schließt den vorigen`);
  await page.keyboard.press("ArrowDown");
  pruefe(await page.evaluate(() => document.activeElement.matches(".navkopf") && document.activeElement.closest(".navgruppe")), `${name}: Pfeil runter springt in die erste Gruppe des Oberbereichs`);
  await page.keyboard.press("ArrowRight");
  pruefe(await page.evaluate(() => document.activeElement.getAttribute("aria-expanded") === "true"), `${name}: Pfeil rechts öffnet die Gruppe`);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  pruefe(await page.evaluate(() => document.activeElement.matches(".nav-ober > h3 > .navkopf")), `${name}: Pfeil links von der geschlossenen Gruppe springt zum Oberbereich`);

  // 6. Seitenwechsel oeffnet Gruppe und Oberbereich der neuen Seite
  await page.evaluate(() => { history.pushState({ y: 0, i: 2 }, "", "/uc-handwerk"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); });
  await page.waitForTimeout(500);
  if (schmal && !(await page.evaluate(() => document.body.classList.contains("menue-offen")))) await page.click(".menueknopf");
  if ((await page.getAttribute(".nav-alle", "aria-expanded")) !== "true") await page.click(".nav-alle");
  const nach = await bereiche(page);
  pruefe(nach.filter((o) => o.expanded === "true").map((o) => o.name).join() === "Betrieb", `${name}: Seitenwechsel auf einen Betriebs-Anwendungsfall öffnet den Oberbereich Betrieb`);
  pruefe(await page.locator('a.nav[data-id="uc-handwerk"][aria-current="page"]:visible').count() === 1, `${name}: neue aktive Seite ist sichtbar markiert`);

  // 7. Hauptort der Sicherheitsseiten
  await page.evaluate(() => { history.pushState({ y: 0, i: 3 }, "", "/agenten-sicherheit"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); });
  await page.waitForTimeout(500);
  if (schmal && !(await page.evaluate(() => document.body.classList.contains("menue-offen")))) await page.click(".menueknopf");
  if ((await page.getAttribute(".nav-alle", "aria-expanded")) !== "true") await page.click(".nav-alle");
  const si = await page.evaluate(() => { const a = document.querySelector('a.nav[data-id="agenten-sicherheit"]'); return { ober: a.closest(".nav-ober").querySelector(":scope > h3 .navkopf span").textContent.trim(), gr: a.closest(".navgruppe").querySelector(".navkopf span").textContent.trim(), sichtbar: a.getClientRects().length > 0 }; });
  pruefe(si.ober === "Über und Sicherheit" && si.gr === "Sicherheit" && si.sichtbar, `${name}: „Agenten und Sicherheit“ hat den Hauptort Über und Sicherheit / Sicherheit und ist geöffnet sichtbar`);

  // 8. Suche zeigt Seiten aus zugeklappten Bereichen und stellt danach den Zustand wieder her
  await page.fill("#nav-suche", "Hardware");
  await page.waitForTimeout(500);
  pruefe(await page.locator('#nav-liste a.nav[data-id="hardware"]:visible, #such-panel a.nav[data-id="hardware"]:visible').count() >= 1, `${name}: Suche findet „Hardware“ auch im zugeklappten Oberbereich`);
  await page.fill("#nav-suche", "");
  await page.waitForTimeout(400);
  const zurueck = await bereiche(page);
  pruefe(zurueck.length === 5 && zurueck.filter((o) => o.expanded === "true").length === 1, `${name}: nach der Suche sind wieder fünf Oberbereiche, einer offen`);

  pruefe(t.fehler.length === 0, `${name}: keine Konsolenfehler ` + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} Fehler` : "\nalles OK");
