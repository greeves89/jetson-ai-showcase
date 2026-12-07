// node tests/bedienflaechen.mjs  (LABOR_URL wie in browser.mjs; LOKAL_STATIC=1 nimmt die Dateien der Arbeitskopie)
//   Pruefungen zu den Bedienflaechen: Quiz wertet erst nach "Antwort pruefen" (Maus, Touch, Tastatur gleich), Quiz-Antworten ohne
//   verschachtelten Glossarknopf, Suche (sichtbarer Kuerzel-Hinweis, Pfeil runter springt bei leerem Feld ins Menue), Trefferflaeche von
//   Fachwoertern und Zeilenknoepfen (mindestens 24 px mit feinem Zeiger), Fusszeile ohne verwaiste Trennpunkte am Handy,
//   Marker-Beschriftung in der Skala bleibt bei 390 px im Bild, Merkmalszeile im Seitenkopf einheitlich hoch, Quellenlisten ohne Seitenueberlauf.
//   Der Kontrast der Flaechen steht in tests/kontrast-bedien.mjs.
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };

/* ---- Quiz: zwei Schritte, auch bei Maus und Touch */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await oeffneSeite(page, "ml");
  await page.waitForSelector(".quiz-frage");
  const f = page.locator(".quiz-frage").first();
  await f.scrollIntoViewIfNeeded();
  pruefe(await f.locator(".quiz-pruefen").isHidden(), "Quiz: vor der Wahl ist „Antwort prüfen“ nicht da");
  await f.locator("label").first().click();
  pruefe(await f.locator("input:disabled").count() === 0 && (await f.locator(".quiz-rueck").innerText()) === "", "Quiz: ein Mausklick wählt nur, wertet nicht");
  pruefe(await f.locator(".quiz-pruefen").isVisible(), "Quiz: nach der Wahl erscheint „Antwort prüfen“");
  await f.locator("label").nth(1).click();
  pruefe(await f.locator("input:checked").count() === 1 && await f.locator("input:disabled").count() === 0, "Quiz: die Wahl lässt sich vor dem Prüfen ändern");
  await f.locator(".quiz-pruefen").click();
  pruefe(/^(Richtig|Nicht ganz)/.test((await f.locator(".quiz-rueck").innerText()).trim()) && await f.locator("input:disabled").count() > 0, "Quiz: „Antwort prüfen“ wertet");
  pruefe(await page.locator(".quiz-frage label .gl, .quiz-frage label button").count() === 0, "Quiz: kein Knopf in einer Antwortzeile (nicht verschachtelt)");
  await t.schliessen();
  // Touch: gleiches Verhalten
  const k = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844 });
  await oeffneSeite(k.page, "ml");
  await k.page.waitForSelector(".quiz-frage");
  const g = k.page.locator(".quiz-frage").first();
  await g.scrollIntoViewIfNeeded();
  await g.locator("label").first().tap().catch(() => g.locator("label").first().click());
  pruefe(await g.locator("input:disabled").count() === 0, "Quiz (390 px): ein Tipp wertet nicht endgültig");
  await k.schliessen();
}

/* ---- Suche: Hinweis und Pfeil runter */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" }); await page.waitForSelector("#nav-suche"); await page.waitForTimeout(400);
  const kz = page.locator(".such-kuerzel");
  pruefe(await kz.isVisible() && /^(\/|⌘K)$/.test((await kz.innerText()).trim()), "Suche: Kürzel-Hinweis sichtbar (" + (await kz.innerText()).trim() + ")");
  await page.focus("#nav-suche");
  pruefe(await kz.isHidden(), "Suche: Hinweis verschwindet im fokussierten Feld");
  await page.keyboard.press("ArrowDown");
  const innen = await page.evaluate(() => !!document.activeElement.closest("#nav-liste"));
  pruefe(innen, "Suche: Pfeil runter im leeren Feld springt in die Menüliste");
  await page.keyboard.press("Escape");
  await t.schliessen();
}

/* ---- Trefferflaechen mit feinem Zeiger */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  for (const [id, sel, name] of [["ml", "button.gl:not(.gl-info)", "Fachwort"], ["rag-bewertung", ".rr-zeilenknopf", "Zeilenknopf"]]) {
    await oeffneSeite(page, id);
    await page.evaluate(() => { const b = document.querySelector('.lesemodus button[data-modus="ausfuehrlich"]'); if (b) b.click(); });
    await page.waitForTimeout(200);
    const r = await page.evaluate((s) => {
      const aus = []; let n = 0;
      for (const e of document.querySelectorAll(s)) {
        const b = e.getBoundingClientRect(); if (!b.width || e.closest("[hidden]")) continue; n++;
        const cs = getComputedStyle(e, "::before");
        const h = cs.position === "absolute" ? b.height - parseFloat(cs.top) - parseFloat(cs.bottom) : b.height;
        if (h < 24) aus.push(Math.round(b.height) + "->" + Math.round(h));
      }
      return { n, aus };
    }, sel);
    pruefe(r.n > 0 && !r.aus.length, name + " (" + id + "): " + r.n + " Ziele, Trefferfläche mindestens 24 px" + (r.aus.length ? " (zu klein: " + r.aus.slice(0, 5).join(", ") + ")" : ""));
  }
  await t.schliessen();
}

/* ---- Handy: Fusszeile, Marker-Beschriftung, Quellenliste */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844 });
  const { page } = t;
  await oeffneSeite(page, "genki");
  const punkte = await page.evaluate(() => [...document.querySelectorAll("#fuss span[aria-hidden]")].filter((s) => s.textContent.trim() === "·" && getComputedStyle(s).display !== "none").length);
  pruefe(punkte === 0, "Fußzeile (390 px): keine Trennpunkte, die am Zeilenende allein stehen (" + punkte + ")");
  await page.evaluate(() => { const b = document.querySelector('.lesemodus button[data-modus="ausfuehrlich"]'); if (b) b.click(); });
  await page.waitForTimeout(200);
  const raus = await page.evaluate(() => [...document.querySelectorAll(".v-mlabel")].map((e) => e.getBoundingClientRect()).filter((r) => r.width && (r.left < 0 || r.right > document.documentElement.clientWidth)).length);
  pruefe(raus === 0, "Marker-Beschriftung (genki, 390 px) liegt im Bild");
  await oeffneSeite(page, "ki-schule-ueberblick");
  await page.evaluate(() => { const b = document.querySelector('.lesemodus button[data-modus="ausfuehrlich"]'); if (b) b.click(); });
  await page.waitForTimeout(200);
  const sw = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  pruefe(sw[0] <= sw[1] + 1, "ki-schule-ueberblick (390 px): kein Seitenüberlauf (" + sw.join(" / ") + ")");
  await t.schliessen();
}

/* ---- Merkmalszeile im Seitenkopf: gleiche Hoehe fuer Klartext und Links (feiner Zeiger) */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await oeffneSeite(page, "genki");
  const h = await page.evaluate(() => [...document.querySelectorAll(".kennzahlen .kennzahl")].filter((e) => e.getBoundingClientRect().width).map((e) => Math.round(e.getBoundingClientRect().height)));
  pruefe(h.length >= 2 && new Set(h).size === 1, "Merkmalszeile: alle Einträge gleich hoch (" + h.join(", ") + ")");
  await t.schliessen();
}
console.log(schlecht ? "bedienflaechen: " + schlecht + " Fehler" : "bedienflaechen: alles ok");
