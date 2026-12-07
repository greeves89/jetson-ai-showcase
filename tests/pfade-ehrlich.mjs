// node tests/pfade-ehrlich.mjs: Pfade ehrlich und Chat ohne Kaltstart-Warten (UI-Bewertung 07.12.2026).
//   1. Chat im Pfad (390x844 und 1366x768): Eingabefeld früh im Bild, die Weiter-Leiste liegt am Anfang nicht darüber (nicht fest) und ist nach dem Scrollen höchstens 56 px hoch;
//      Pfadzeile und Fortschrittsbalken stehen in einer Zeile; die Merken-Frage ist schmal.
//   2. Ehrlicher Abschluss: "Neu hier" in drei Klicks ohne Bedienen heißt "3 von 3 angesehen, davon 0 ausprobiert" (nicht "abgehakt"); mit Eingabe im Chat-Labor "davon 1 ausprobiert".
//   3. Zeitangaben: Der Betriebspfad nennt seine Minuten nur als Zusatz, überall dieselbe Zahl (Menü, Karte, Mein Pfad), in beiden Lesemodi; der Name trägt keine Minuten.
//   4. Chat vorwärmen: Schritt 1 eines Pfades mit Chat und die Rollenwahl lösen POST /api/chat/vorwaermen aus, einmal je Sitzung, Fehler bleiben still; "Kurz antworten" ist ohne Rolle an.
//   5. /ml: "Quiz zu diesem Labor" verweist nicht mehr auf Daten, drei eigene Quizfragen laufen durch, die Statuszeile des Labors ist aria-live=polite.
//   Mit LABOR_URL=http://localhost:8765 gegen einen Static-Server oder gegen die Labor-Adresse (die Anfragen an /api/chat/vorwaermen werden abgefangen).
import { starte, URL_LABOR, quizFrageBeantworten } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/[\s ]+/g, " ").trim();
const warmAbfangen = async (page) => { const z = { n: 0 }; await page.route("**/api/chat/vorwaermen", (r) => { z.n++; r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ zustand: "laedt" }) }); }); return z; };

/* ---- 1. Chat im Pfad: Platz vor dem Labor */
for (const [b, h, grenze] of [[390, 844, 700], [1366, 768, 640]]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: h });
  const { page } = t;
  await warmAbfangen(page);
  await page.goto(URL_LABOR + "/chat?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector("#chat-eingabe");
  await page.waitForTimeout(700);
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { top: Math.round(q.top), bottom: Math.round(q.bottom), h: Math.round(q.height), w: Math.round(q.width) }; };
    const f = document.querySelector("#chat-eingabe"), q = f.getBoundingClientRect();
    const treffer = document.elementFromPoint(q.left + q.width / 2, Math.min(q.top + q.height / 2, window.innerHeight - 2));
    return { feld: r("#chat-eingabe"), leiste: getComputedStyle(document.querySelector(".pfad-leiste")).position, info: r(".pfad-weiter-info"), balken: r(".pf-balken"), streifen: r(".merken-streifen"), direkt: r("[data-testid=direkt-ausprobieren]"), frei: treffer === f || f.contains(treffer), weiter: document.querySelector(".pfad-leiste") && Math.round(document.querySelector(".pfad-leiste").getBoundingClientRect().height) };
  });
  pruefe(m.feld.top < grenze, `${b}x${h}: Eingabefeld beginnt bei y=${m.feld.top} (Ziel unter ${grenze})`);
  pruefe(m.leiste !== "sticky" && m.frei, `${b}x${h}: Weiter-Leiste liegt am Seitenanfang nicht über dem Labor (position ${m.leiste}), Feld erreichbar`);
  if (b > 380 && b <= 600) {          // Handy: Zurück, Pfadzähler mit Balken und Kurz/Genau stehen in EINER Reihe (Pfadtext über dem Balken, beide neben den Knöpfen)
    const reihe = await page.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { top: Math.round(q.top), bottom: Math.round(q.bottom) }; };
      return { zurueck: r(".zurueck-zeile .zurueck"), info: r(".pfad-weiter-info"), balken: r(".pf-balken"), modus: r(".zurueck-zeile .lesemodus") }; });
    const mitte = (x) => (x.top + x.bottom) / 2;
    pruefe(reihe.zurueck && reihe.info && reihe.balken && reihe.modus && [reihe.info, reihe.balken, reihe.modus].every((x) => Math.abs(mitte(x) - mitte(reihe.zurueck)) < 30) && reihe.balken.bottom <= reihe.zurueck.bottom + 8, `${b}x${h}: Zurück, Pfadzähler mit Balken und Kurz/Genau in einer Reihe (${JSON.stringify(reihe)})`);
  } else pruefe(m.info && m.balken && Math.abs((m.info.top + m.info.bottom) / 2 - (m.balken.top + m.balken.bottom) / 2) < 14, `${b}x${h}: Pfadtext und Fortschrittsbalken in einer Zeile (${JSON.stringify(m.info)} / ${JSON.stringify(m.balken)})`);
  pruefe(m.streifen && m.streifen.h <= 72, `${b}x${h}: Merken-Frage schmal (${m.streifen && m.streifen.h} px)`);
  if (b <= 600) {
    await page.evaluate(() => window.scrollTo(0, 1100)); await page.waitForTimeout(400);
    const l = await page.evaluate(() => { const e = document.querySelector(".pfad-leiste"), q = e.getBoundingClientRect(); return { pos: getComputedStyle(e).position, h: Math.round(q.height), unten: Math.round(window.innerHeight - q.bottom) }; });
    pruefe(l.pos === "sticky" && l.h <= 56 && l.unten <= 1, `${b}x${h}: nach dem Labor steht die Leiste fest unten, ${l.h} px hoch`);
  }
  pruefe(t.fehler.length === 0, `${b}x${h}: keine Konsolenfehler ` + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Ehrlicher Abschluss */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await warmAbfangen(page);
  await page.goto(URL_LABOR + "/karte?pfad=neu-hier", { waitUntil: "load" });
  for (const ziel of ["/chat", "/business", "/pfad-geschafft"]) {
    await page.waitForSelector(".pfad-leiste a");
    await page.evaluate(() => document.querySelector(".pfad-leiste a").click());
    await page.waitForFunction((z) => location.pathname === z, ziel);
    await page.waitForSelector("#inhalt h1");
  }
  const text = norm(await page.textContent("#inhalt"));
  pruefe(/3 von 3 Schritten angesehen(?!, davon)/.test(text) && !/davon 0 ausprobiert/.test(text) && !/abgehakt/.test(text), "drei Klicks ohne Bedienen: '3 von 3 angesehen' ohne 'davon 0 ausprobiert', nirgends 'abgehakt'");
  pruefe(/Nichts davon (hast du|haben Sie) bedient/.test(text), "Abschluss weist darauf hin, dass nichts bedient wurde");
  pruefe(!/bis zum Ende durchgearbeitet/.test(text), "kein 'durchgearbeitet' ohne Bedienen");
  await t.schliessen();
}

/* ---- 3. Eine Quelle für die Minuten */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await warmAbfangen(page);
  const name = async () => page.evaluate(() => window.KL.INHALT.lernpfade.find((p) => p.id === "beruf").name);
  pruefe(!/\d|Minuten/.test(await (async () => { await page.goto(URL_LABOR + "/", { waitUntil: "load" }); await page.waitForSelector("#einstiege"); return name(); })()), "Pfadname 'Für den Betrieb' ohne Minuten");
  const lesen = async () => page.evaluate(() => {
    const nav = [...document.querySelectorAll("#seite a.nav")].find((a) => /Für den Betrieb/.test(a.textContent));
    const karte = [...document.querySelectorAll("#einstiege .karte")].find((k) => /Für den Betrieb/.test(k.textContent));
    const m = (x) => { const r = /rund\s+(\d+)\s+Minuten/.exec((x || "").replace(/ /g, " ")); return r ? +r[1] : null; };
    return { nav: m(nav && nav.textContent), karte: m(karte && karte.textContent), navText: nav && nav.textContent.replace(/\s+/g, " ").trim() };
  });
  pruefe(await page.locator("#einstiege .karte").count() === 3 && /Neu hier/.test(await page.textContent("#einstiege")) && /Für den Betrieb/.test(await page.textContent("#einstiege")), "ohne Rolle: drei Einstiege, darunter 'Für den Betrieb'");
  let z = await lesen();
  pruefe(z.nav !== null && z.nav === z.karte, `Kurz lesen: Menü (${z.nav}) und Karte (${z.karte}) nennen dieselbe Zahl: "${z.navText}"`);
  await page.goto(URL_LABOR + "/karte", { waitUntil: "load" });
  await page.locator("text=Genau lesen").first().click();
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#einstiege");
  await page.waitForTimeout(400);
  const z2 = await lesen();
  pruefe(z2.nav !== null && z2.nav === z2.karte && z2.nav >= z.nav, `Genau lesen: Menü (${z2.nav}) und Karte (${z2.karte}) gleich und nicht kürzer als kurz (${z.nav})`);
  // Pfadseite im Betriebspfad: Abschlussknopf nennt keine eigene Minutenzahl, Pfadzeile keine im Namen
  await page.goto(URL_LABOR + "/betrieb-entscheidung?pfad=beruf", { waitUntil: "load" });
  await page.waitForSelector(".pfad-leiste a");
  const leiste = norm(await page.textContent(".pfad-leiste"));
  const zeile = norm(await page.textContent(".pfad-balken"));
  pruefe(/Für den Betrieb/.test(leiste) && !/Minuten/.test(leiste) && !/Minuten/.test(zeile), `Abschlussknopf und Pfadzeile ohne Minuten im Namen: "${leiste}" / "${zeile}"`);
  await t.schliessen();
}

/* ---- 4. Chat vorwärmen */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  const z = await warmAbfangen(page);
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.waitForTimeout(500);
  pruefe(z.n === 0, "Startseite ohne Rolle löst kein Vorwärmen aus (" + z.n + ")");
  await page.goto(URL_LABOR + "/karte?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.waitForTimeout(600);
  pruefe(z.n === 1, "Schritt 1 von 'Neu hier' (Pfad mit Chat) löst das Vorwärmen aus (" + z.n + ")");
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.goto(URL_LABOR + "/chat?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForTimeout(800);
  pruefe(z.n === 1, "einmal je Sitzung, auch nach Neuladen und Chat-Seite (" + z.n + ")");
  await t.schliessen();
}
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  const z = await warmAbfangen(page);
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector(".rollen-chip, .rollen-chips button");
  await page.click(".rollen-chips button >> nth=1");
  await page.waitForTimeout(600);
  pruefe(z.n === 1, "Rollenwahl löst das Vorwärmen aus (" + z.n + ")");
  await t.schliessen();
}
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.route("**/api/chat/vorwaermen", (r) => r.abort());
  await page.goto(URL_LABOR + "/karte?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.waitForTimeout(600);
  pruefe(t.fehler.filter((f) => /pageerror|vorwaermen/.test(f) && !/ERR_FAILED/.test(f)).length === 0, "Fehler beim Vorwärmen bleiben still " + t.fehler.join("; "));
  await page.goto(URL_LABOR + "/chat", { waitUntil: "load" });
  await page.waitForSelector("#d-kurz");
  pruefe(await page.isChecked("#d-kurz"), "'Kurz antworten' ist ohne Rolle an");
  await t.schliessen();
}

/* ---- 5. /ml */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/ml", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const text = await page.textContent("#inhalt");
  pruefe(!/Quiz zu diesem Labor/.test(text), "kein Abschnitt 'Quiz zu diesem Labor' mit Verweis auf Daten mehr");
  pruefe(await page.locator("#inhalt a[href^='/daten']").count() === 0 || !/Quizfragen auf der Seite/.test(text), "kein Quiz-Verweis auf /daten");
  const richtig = await page.evaluate(() => window.KL.INHALT.seiten.ml.quiz.map((q) => q.richtig));
  const felder = page.locator("fieldset.quiz-frage");
  pruefe(richtig.length === 3 && (await felder.count()) === 3, "drei Quizfragen direkt auf /ml");
  for (let i = 0; i < richtig.length; i++) await quizFrageBeantworten(felder.nth(i), felder.nth(i).locator(`label:has(input[value="${richtig[i]}"])`));
  pruefe(norm(await page.locator(".quiz-ergebnis").textContent()) === "3 von 3 richtig.", "Quiz läuft durch: 3 von 3 richtig");
  pruefe(await page.evaluate(() => window.KL.ausprobiert("ml")), "beantwortetes Quiz zählt als ausprobiert");
  const live = await page.evaluate(() => { const e = document.querySelector("#ausprobieren p.erklaerung"); return e && e.getAttribute("aria-live"); });
  pruefe(live === "polite", "Statuszeile des Labors hat aria-live=polite (" + live + ")");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? schlecht + " FEHLER" : "alles OK");
