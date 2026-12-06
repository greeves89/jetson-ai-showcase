// node tests/fokus-zeiten.mjs   (LABOR_URL=<Labor-Adresse>, mit LOKAL_STATIC=1 gegen die Arbeitskopie)
// Prueft: Rollenwahl nach Enter (Fokus auf der neuen Ueberschrift, Seite oben, Ansage), Quiz (Fokus nach der Antwort auf der Rueckmeldung),
// Einwilligungsdialog (Tab bleibt im Fenster), Zeitangaben (Summe aus Lesen, Video, Quiz, Labor, aufgerundet; Pfadtitel folgt der Summe).
import { starte, oeffneSeite } from "./browser.mjs";
let ok = true;
const pruefe = (name, bed, info = "") => { console.log((bed ? "ok    " : "FEHLT ") + name + (info ? "  " + info : "")); if (!bed) ok = false; };

/* ---- 1. Rollenwahl per Tastatur, drei Groessen */
for (const [tag, b, h] of [["Handy", 390, 844], ["Tablet", 820, 1180], ["Desktop", 1440, 900]]) {
  const t = await starte({ breite: b, hoehe: h, kamera: false, dunkel: false });
  const { page } = t;
  await oeffneSeite(page, "start");
  const ersterBildschirm = await page.evaluate(() => [...document.querySelectorAll("#rollen-zeile .rollen-chip")].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
  pruefe(tag + ": alle sechs Rollen im ersten Bildschirm", ersterBildschirm);
  await page.focus("#rollen-zeile .rollen-chip[data-weg=schule]");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("#inhalt h1") && !document.querySelector("#rollen-zeile"), null, { timeout: 5000 });
  await page.waitForTimeout(300);
  const n = await page.evaluate(() => { const h1 = document.querySelector("#inhalt h1"), r = h1.getBoundingClientRect(); return { aktiv: document.activeElement === h1, oben: r.top >= 0 && r.bottom <= innerHeight, y: Math.round(scrollY), ansage: (document.querySelector("#kl-ansage") || {}).textContent || "" }; });
  pruefe(tag + ": nach Enter steht der Fokus auf der neuen Überschrift", n.aktiv);
  pruefe(tag + ": die Überschrift ist sichtbar, Seite oben", n.oben && n.y === 0, "scrollY " + n.y);
  pruefe(tag + ": Ansage nennt die Rolle", /Rolle gewählt: Ich bin Schüler:in/.test(n.ansage), n.ansage);
  pruefe(tag + ": keine Konsolenfehler", t.fehler.length === 0, t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Quiz: Fokus bleibt nach der Antwort auf der Seite */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await oeffneSeite(page, "quellen-pruefen");
  await page.waitForSelector(".quiz-frage");
  await page.locator(".quiz-frage").first().locator("label").first().click();
  await page.waitForTimeout(200);
  const aufRueck = await page.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && !!a.closest(".quiz-frage"); });
  pruefe("Quiz: nach einer Antwort per Maus steht der Fokus auf der Rückmeldung", aufRueck);
  await page.locator(".quiz-frage").nth(1).locator("input").first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const aufRueck2 = await page.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && !!a.closest(".quiz-frage") && /^(Richtig|Nicht ganz)/.test(a.textContent.trim()); });
  pruefe("Quiz: nach Leertaste und Enter liegt der Fokus auf der Rückmeldung", aufRueck2);
  await t.schliessen();
}

/* ---- 3. Einwilligungsdialog: Tab bleibt im Fenster */
{
  const t = await starte({ einwilligung: false });
  const { page } = t;
  await oeffneSeite(page, "gesicht");
  await page.click("button:has-text('Kamera starten')");
  await page.waitForSelector("dialog.einw[open]");
  let drin = true;
  for (let i = 0; i < 14; i++) { await page.keyboard.press("Tab"); drin = drin && await page.evaluate(() => !!document.activeElement.closest("dialog.einw")); }
  for (let i = 0; i < 14; i++) { await page.keyboard.press("Shift+Tab"); drin = drin && await page.evaluate(() => !!document.activeElement.closest("dialog.einw")); }
  pruefe("Einwilligung: 14 Mal Tab und 14 Mal Umschalt+Tab bleiben im Dialog", drin);
  await t.schliessen();
}

/* ---- 4. Zeitangaben */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  for (const id of ["quellen-pruefen", "uc-handwerk"]) {
    await oeffneSeite(page, id);
    await page.waitForTimeout(1500);
    const m = await page.evaluate(async (sid) => {
      const sd = window.KL.INHALT.seiten[sid];
      const katalog = await (await fetch("/api/videos")).json();
      const vids = sd.videos || (sd.video ? [sd.video] : []);
      const videoSek = vids.reduce((n, v) => n + ((katalog.videos.find((x) => x.id === v) || {}).dauer_s || 0), 0);
      const text = [...document.querySelectorAll(".lz-kopf")].map((e) => e.textContent.replace(/ /g, " ").trim())[0] || "";
      return { text, videoSek, quiz: (sd.quiz || []).length };
    }, id);
    const min = Math.ceil((m.videoSek + m.quiz * 30) / 60);
    const angabe = +(/rund (\d+) Minuten?/.exec(m.text) || [0, 0])[1];
    pruefe(id + ": Zeit ist nicht kürzer als Video plus Quiz (" + m.videoSek + " s Video, " + m.quiz + " Fragen)", angabe >= min + 1, m.text + " (mindestens " + (min + 1) + ")");
  }
  await oeffneSeite(page, "start");
  await page.waitForTimeout(1200);
  const titel = await page.evaluate(() => {
    document.querySelectorAll("details").forEach((d) => { d.open = true; });
    return [...document.querySelectorAll(".pfad-karte")].map((k) => ({ t: k.querySelector(".karte-titel").textContent.replace(/ /g, " ").trim(), m: k.querySelector(".karte-meta").textContent.replace(/ /g, " ") }));
  });
  const fest = titel.filter((x) => /in 15 Minuten/.test(x.t));
  pruefe("Pfadtitel mit fester Zeitangabe nur, wenn die Summe höchstens 15 Minuten ist", fest.every((x) => +(/rund (\d+) Minuten/.exec(x.m) || [0, 99])[1] <= 15), fest.map((x) => x.t + " / " + x.m).join(" | "));
  const rund = titel.filter((x) => /in rund \d+ Minuten/.test(x.t));
  pruefe("Pfadtitel mit Summe nennt dieselbe Zahl wie die Karte", rund.length > 0 && rund.every((x) => x.t.includes((/rund \d+ Minuten/.exec(x.m) || [""])[0])), rund.map((x) => x.t + " / " + x.m).join(" | "));
  await t.schliessen();
}
process.exitCode = ok ? 0 : 1;
console.log(ok ? "alles ok" : "FEHLER");
