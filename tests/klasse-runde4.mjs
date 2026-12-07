// node tests/klasse-runde4.mjs: Klassenmodus, Runde 4 (UI/UX-Funde).
//   LABOR_URL=http://127.0.0.1:<port> LOKAL_STATIC=1 node tests/klasse-runde4.mjs
//   SHOTS=<Ordner>   speichert Bildschirmfotos (Standard tests/ausgabe/klasse-runde4, git-ignoriert)
// Prüft: (1) Auswahl A bis F ohne doppelte Buchstaben (Schüler-Knopf, Lehrkraft-Liste), (2) nach dem Senden steht "Deine Antwort: B" statt
// "Wähle eine Antwort.", (3) "Sitzung verlassen" liegt abgesetzt (mindestens 24 px) und braucht einen zweiten Klick, (4) Code bricht bei 390 px
// nicht um, (5) Codefeld: Großbuchstaben, Wert normalisiert, groß, ohne abgeschnittenen Text, (6) /klasse-wand hat genau eine h1,
// (7) keine doppelte ID auf /klassenmodus, (8) Wand behält data-anrede="aus", der Code steht in keiner Adresse.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const { starte, oeffneSeite } = await import("./browser.mjs");

const pruefe = (ok, text) => { console.log((ok ? "OK    " : "FEHLT ") + text); if (!ok) process.exitCode = 1; };
const SHOTS = process.env.SHOTS || join(dirname(fileURLToPath(import.meta.url)), "ausgabe", "klasse-runde4");
mkdirSync(SHOTS, { recursive: true });
const t = await starte({ dunkel: false, kamera: false });
const lehrer = t.page;
const fehlerAlle = [];
const adressen = [];
const text = async (page, sel) => (await page.locator(sel).first().innerText().catch(() => "")).trim();

try {
  await oeffneSeite(lehrer, "klassenmodus");
  lehrer.on("request", (r) => adressen.push(r.url()));
  const dup = await lehrer.evaluate(() => { const z = {}; document.querySelectorAll("[id]").forEach((e) => { z[e.id] = (z[e.id] || 0) + 1; }); return Object.entries(z).filter(([, n]) => n > 1).map(([k]) => k); });
  pruefe(dup.length === 0, "/klassenmodus: keine doppelte ID (" + (dup.join(", ") || "keine") + ")");
  pruefe((await lehrer.locator("#ausprobieren").count()) === 1, "/klassenmodus: #ausprobieren genau einmal (Sprungziel bleibt)");

  await lehrer.click(".kl-start-knopf");
  await lehrer.waitForSelector(".kl-code", { timeout: 15000 });
  const code = (await text(lehrer, ".kl-code-box .kl-code")).replace(/[\s-]/g, "");

  // (4) Code bricht bei 390 px nicht um
  await lehrer.setViewportSize({ width: 390, height: 844 });
  await lehrer.waitForTimeout(300);
  const codeBox = await lehrer.evaluate(() => { const e = document.querySelector(".kl-code-box .kl-code"); const r = e.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(e).fontSize); return { zeilen: Math.round(r.height / (fs * 1.1)), breit: Math.round(r.width), rechts: Math.round(r.right), fenster: window.innerWidth, ws: getComputedStyle(e).whiteSpace }; });
  pruefe(codeBox.zeilen === 1 && codeBox.ws === "nowrap" && codeBox.rechts <= codeBox.fenster, `Lehrkraft 390 px: Code in einer Zeile (${codeBox.zeilen} Zeile, ${codeBox.breit} px breit, rechts ${codeBox.rechts} von ${codeBox.fenster})`);
  await lehrer.screenshot({ path: join(SHOTS, "lehrer-390.png") });
  await lehrer.setViewportSize({ width: 1440, height: 900 });

  // Schüler am Handy: Codefeld
  const kontext = await t.browser.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true, colorScheme: "light", hasTouch: true, isMobile: true });
  await kontext.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const s = await kontext.newPage();
  s.on("console", (m) => { if (m.type() === "error") fehlerAlle.push("console: " + m.text()); });
  s.on("pageerror", (e) => fehlerAlle.push("pageerror: " + e.message));
  s.on("request", (r) => adressen.push(r.url()));
  await oeffneSeite(s, "klasse-mitmachen");
  await s.click("#kl-code");
  await s.keyboard.type((code.slice(0, 4) + " - " + code.slice(4)).toLowerCase(), { delay: 20 });
  const feld = await s.evaluate(() => { const e = document.getElementById("kl-code"); const cs = getComputedStyle(e); return { wert: e.value, gross: cs.textTransform, fs: parseFloat(cs.fontSize), abgeschnitten: e.scrollWidth > e.clientWidth + 1, breite: Math.round(e.getBoundingClientRect().width) }; });
  pruefe(feld.wert === code.slice(0, 4) + "-" + code.slice(4) && feld.wert === feld.wert.toUpperCase(), `Codefeld: Eingabe "${feld.wert}" ist normalisiert (Großbuchstaben, ohne Leerzeichen)`);
  pruefe(feld.fs >= 24 && !feld.abgeschnitten, `Codefeld: groß (${feld.fs.toFixed(1)} px) und nichts abgeschnitten (${feld.breite} px breit)`);
  await s.screenshot({ path: join(SHOTS, "schueler-code.png") });
  await s.click(".kl-zeile-form button");
  await s.waitForSelector(".kl-ich b", { timeout: 15000 });

  // (1) A bis D ohne doppelte Buchstaben
  await lehrer.click(".kl-art:has-text('Auswahl A bis F')");
  await lehrer.click(".kl-form button:has-text('Starten')");
  await s.waitForSelector(".kl-wahl-knopf", { timeout: 10000 });
  const knoepfe = await s.evaluate(() => [...document.querySelectorAll(".kl-wahl-knopf")].map((b) => b.innerText.replace(/\s+/g, " ").trim()));
  pruefe(knoepfe.join("|") === "A|B|C|D", `Schüler: Möglichkeiten "${knoepfe.join(" | ")}" (kein "A A")`);
  const label = await s.evaluate(() => [...document.querySelectorAll(".kl-wahl-knopf")].map((b) => b.getAttribute("aria-label")).join("|"));
  pruefe(label === "Antwort A|Antwort B|Antwort C|Antwort D", "Schüler: Knöpfe haben den Namen \"Antwort A\" usw. (" + label + ")");
  const frageDavor = await text(s, ".kl-frage");
  const liste = await text(lehrer, ".kl-laufend .kl-aufgabe");
  pruefe(!/A\.\s*A\b/.test(liste) && /Möglichkeiten: A, B, C, D/.test(liste), `Lehrkraft: keine "A. A"-Liste (${liste.replace(/\n/g, " | ")})`);
  await s.screenshot({ path: join(SHOTS, "schueler-auswahl.png") });

  // (2) nach dem Senden
  await s.locator(".kl-wahl-knopf").nth(1).click();
  await s.click(".kl-senden");
  await s.waitForSelector(".kl-meine-antwort", { timeout: 10000 });
  const nach = await s.evaluate(() => ({ kopf: document.querySelector(".kl-meine-antwort").textContent, aufgabe: document.querySelector(".kl-aufgabe").innerText }));
  pruefe(nach.kopf === "Deine Antwort: B", `Nach dem Senden: Überschrift "${nach.kopf}"`);
  pruefe(!/Wähle eine Antwort/.test(nach.aufgabe) && /endgültig/.test(nach.aufgabe), "Nach dem Senden: kein \"Wähle eine Antwort.\" mehr, Hinweis auf endgültig bleibt");
  await s.screenshot({ path: join(SHOTS, "schueler-gesendet.png") });

  // (3) Verlassen: Abstand, Rückfrage
  const abstand = await s.evaluate(() => { const k = document.querySelector(".kl-verlassen-knopf").getBoundingClientRect(); const v = [...document.querySelectorAll(".kl-aufgabe, .kl-hinweis")].map((e) => e.getBoundingClientRect().bottom).filter((b) => b <= k.top + 1); return { abstand: Math.round(k.top - Math.max(...v)), hoehe: Math.round(k.height) }; });
  pruefe(abstand.abstand >= 24 && abstand.hoehe >= 44, `Verlassen-Knopf: ${abstand.abstand} px unter dem Inhalt, ${abstand.hoehe} px hoch`);
  await s.click(".kl-verlassen-knopf");
  pruefe(/Wirklich verlassen/.test(await text(s, ".kl-verlassen-knopf")) && (await s.locator(".kl-ich").count()) === 1, "Verlassen: erster Klick fragt nach, die Sitzung bleibt");
  await s.screenshot({ path: join(SHOTS, "schueler-verlassen-frage.png") });
  await s.click(".kl-verlassen-knopf");
  await s.waitForSelector("#kl-code", { timeout: 5000 });
  pruefe(true, "Verlassen: zweiter Klick beendet die Teilnahme (zurück zur Codeeingabe)");

  // (6), (8) Wand
  const [wand] = await Promise.all([lehrer.context().waitForEvent("page"), lehrer.click("button:has-text('Wand öffnen')")]);
  wand.on("console", (m) => { if (m.type() === "error") fehlerAlle.push("wand console: " + m.text()); });
  wand.on("pageerror", (e) => fehlerAlle.push("wand pageerror: " + e.message));
  await wand.waitForSelector(".kl-wand", { timeout: 15000 });
  await wand.waitForTimeout(500);
  const w = await wand.evaluate(() => ({ h1: [...document.querySelectorAll("h1")].map((h) => h.textContent), anrede: document.querySelector(".kl-wand").dataset.anrede, url: location.href }));
  pruefe(w.h1.length === 1 && w.h1[0] === "Klassenwand", `/klasse-wand: genau eine h1 ("${w.h1.join(", ")}")`);
  pruefe(w.anrede === "aus", "Wand behält data-anrede=\"aus\"");
  pruefe(!w.url.includes(code) && !adressen.some((a) => a.includes(code)), "Der Klassencode steht in keiner Adresse");
  await wand.setViewportSize({ width: 390, height: 844 });
  await wand.waitForTimeout(300);
  const wc = await wand.evaluate(() => { const e = document.querySelector(".kl-wand .kl-code, .kl-wand-codezeile b"); if (!e) return null; const r = e.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(e).fontSize); return { zeilen: Math.round(r.height / (fs * 1.1)), rechts: Math.round(r.right), fenster: window.innerWidth }; });
  pruefe(!wc || (wc.zeilen <= 1 && wc.rechts <= wc.fenster), "Wand 390 px: Code in einer Zeile, nichts rechts abgeschnitten" + (wc ? ` (${wc.rechts} von ${wc.fenster})` : ""));
  await wand.screenshot({ path: join(SHOTS, "wand-390.png") });
  await lehrer.click("button:has-text('Sitzung beenden und löschen')"); await lehrer.click("button:has-text('Wirklich löschen')").catch(() => {});
  pruefe(fehlerAlle.length === 0, "Konsole sauber" + (fehlerAlle.length ? ": " + fehlerAlle.join("; ") : ""));
} finally {
  await t.schliessen();
}
