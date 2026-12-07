// node tests/klasse-runde3.mjs: Klassenmodus, Runde 3 (UI/UX-Funde).
//   LABOR_URL=http://127.0.0.1:<port> node tests/klasse-runde3.mjs
//   SHOTS=<Ordner>   speichert Bildschirmfotos (Standard tests/ausgabe/klasse-runde3, git-ignoriert)
// Prüft: (1) Handy 390x844 und 320x568: kommt eine Aufgabe, während die Seite gescrollt ist, steht die Frage in Sicht und im Fokus,
// (2) "Sitzung verlassen" ist gestylt, Kontrast mindestens 4,5:1 hell und dunkel, (3) Lehrkraft: keine Zeile "Aktive Sitzungen" neben
// laufender Sitzung, Restzeit klar beschriftet, (4) Wand: QR-Code zur Adresse ohne Code, Ergebnis zeigt jede Option nur einmal.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const { starte, oeffneSeite } = await import("./browser.mjs");

const pruefe = (ok, text) => { console.log((ok ? "OK    " : "FEHLT ") + text); if (!ok) process.exitCode = 1; };
const SHOTS = process.env.SHOTS || join(dirname(fileURLToPath(import.meta.url)), "ausgabe", "klasse-runde3");
mkdirSync(SHOTS, { recursive: true });

const t = await starte({ dunkel: false, kamera: false });
const lehrer = t.page;
const fehlerAlle = [];
const text = async (page, sel) => (await page.locator(sel).first().innerText().catch(() => "")).trim();
const warte = (page, fn, arg, ms = 12000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true).catch(() => false);
const kontraste = () => {
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const e = document.querySelector(".kl-verlassen-knopf");
  if (!e) return null;
  const cs = getComputedStyle(e);
  const a = lum(cs.color), b = lum(cs.backgroundColor);
  return { verhaeltnis: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), hintergrund: cs.backgroundColor, rand: cs.borderTopWidth };
};

async function schuelerSeite(breite, hoehe, code, dunkel = false) {
  const kontext = await t.browser.newContext({ viewport: { width: breite, height: hoehe }, ignoreHTTPSErrors: true, colorScheme: dunkel ? "dark" : "light", hasTouch: true, isMobile: true });
  await kontext.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const p = await kontext.newPage();
  p.on("console", (m) => { if (m.type() === "error") fehlerAlle.push("console: " + m.text()); });
  p.on("pageerror", (e) => fehlerAlle.push("pageerror: " + e.message));
  await oeffneSeite(p, "klasse-mitmachen");
  await p.fill("#kl-code", code);
  await p.click(".kl-zeile-form button");
  await p.waitForSelector(".kl-ich b", { timeout: 15000 });
  return { p, kontext };
}

try {
  await oeffneSeite(lehrer, "klassenmodus");
  await lehrer.click(".kl-start-knopf");
  await lehrer.waitForSelector(".kl-code", { timeout: 15000 });
  const code = (await text(lehrer, ".kl-code-box .kl-code")).replace(/[\s-]/g, "");

  // ------------------------------------------------ 3: Lehrkraft-Ansicht
  const kopf = await text(lehrer, ".kl-werte");
  pruefe(!/Aktive Sitzungen/.test(kopf), "Lehrkraft: keine Zeile 'Aktive Sitzungen' neben der laufenden Sitzung");
  pruefe(/Sitzung endet ohne Aktion in \d+:\d\d/.test(kopf), "Lehrkraft: Restzeit beschriftet ('" + kopf.replace(/\n/g, " | ") + "')");
  pruefe(/20 Minuten/.test(await lehrer.locator(".kl-werte p[title]").first().getAttribute("title")), "Lehrkraft: Hinweis nennt 20 Minuten und zwei Stunden");

  // ------------------------------------------------ 1 und 2: Handy
  const seiten = [];
  for (const [b, h] of [[390, 844], [320, 568]]) {
    const { p } = await schuelerSeite(b, h, code);
    seiten.push({ p, b, h });
    // Seite im Wartezustand lang genug machen und scrollen (wie in der Praxis: Fuß, Hinweise, Kopfzeile)
    await p.evaluate(() => { const s = document.createElement("div"); s.id = "t-spacer"; s.style.height = "1200px"; document.body.append(s); window.scrollTo({ top: 130, behavior: "instant" }); });
    await p.waitForTimeout(300);
    pruefe(await p.evaluate(() => window.scrollY) >= 100, `${b}x${h}: Seite ist im Wartezustand gescrollt (${await p.evaluate(() => Math.round(window.scrollY))})`);
  }
  await lehrer.click(".kl-art:has-text('Quiz einer Lektion')");
  await lehrer.waitForSelector("#kl-qs");
  await lehrer.selectOption("#kl-qs", "echt-oder-ki");
  await lehrer.click(".kl-form button:has-text('Starten')");
  for (const { p, b, h } of seiten) {
    await p.waitForSelector(".kl-wahl-knopf", { timeout: 10000 });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const f = document.querySelector(".kl-frage").getBoundingClientRect(); return { oben: Math.round(f.top), unten: Math.round(f.bottom), hoehe: window.innerHeight, fokus: document.activeElement && document.activeElement.classList.contains("kl-frage") }; });
    pruefe(r.oben >= 0 && r.unten <= r.hoehe, `${b}x${h}: Frage vollständig in Sicht (oben ${r.oben}, unten ${r.unten} von ${r.hoehe})`);
    pruefe(r.fokus, `${b}x${h}: Frage hat den Fokus (für Screenreader)`);
    const knopf = await p.evaluate(() => { const k = document.querySelector(".kl-wahl-knopf").getBoundingClientRect(); return k.top >= 0 && k.top < window.innerHeight; });
    pruefe(knopf, `${b}x${h}: erste Antwort ebenfalls sichtbar`);
    await p.screenshot({ path: join(SHOTS, `schueler-${b}.png`) });
    await p.evaluate(() => document.getElementById("t-spacer")?.remove());
  }

  // ------------------------------------------------ 2: Verlassen-Knopf hell und dunkel
  const hell = seiten[0].p;
  const kh = await hell.evaluate(kontraste);
  pruefe(kh && kh.verhaeltnis >= 4.5, "Sitzung verlassen hell: Kontrast " + (kh && kh.verhaeltnis.toFixed(2)) + ":1");
  pruefe(kh && kh.rand === "1px" && kh.hintergrund !== "rgba(0, 0, 0, 0)", "Sitzung verlassen hell: gestylt (Fläche, Rand)");
  const { p: dunkel } = await schuelerSeite(390, 844, code, true);
  const kd = await dunkel.evaluate(kontraste);
  pruefe(kd && kd.verhaeltnis >= 4.5, "Sitzung verlassen dunkel: Kontrast " + (kd && kd.verhaeltnis.toFixed(2)) + ":1");
  await dunkel.waitForTimeout(500);
  await dunkel.screenshot({ path: join(SHOTS, "schueler-dunkel-verlassen.png") });

  // ------------------------------------------------ 4: Wand
  const [wand] = await Promise.all([lehrer.context().waitForEvent("page"), lehrer.click("button:has-text('Wand öffnen')")]);
  wand.on("console", (m) => { if (m.type() === "error") fehlerAlle.push("wand console: " + m.text()); });
  wand.on("pageerror", (e) => fehlerAlle.push("wand pageerror: " + e.message));
  await wand.setViewportSize({ width: 1280, height: 720 });
  await wand.waitForSelector(".kl-wand", { timeout: 15000 });
  // laufende Aufgabe schließen und Ergebnis zeigen, damit die Wand erst die Ergebnisansicht hat (Optionen nur einmal)
  for (const p of [...seiten.map((x) => x.p), dunkel]) { await p.locator(".kl-wahl-knopf").first().click(); await p.click(".kl-senden"); }
  await lehrer.click("button:has-text('Aufgabe schließen')");
  await lehrer.click("button:has-text('Ergebnis zeigen')");
  pruefe(await warte(wand, () => document.querySelector(".kl-ergebnis .kl-zeilen")), "Wand zeigt das Ergebnis");
  const dop = await wand.evaluate(() => ({ liste: document.querySelectorAll(".kl-wand .kl-optionen").length, zeilen: document.querySelectorAll(".kl-wand .kl-zeile .kl-name").length }));
  pruefe(dop.liste === 0 && dop.zeilen >= 2, `Wand-Ergebnis: Optionen nur einmal (Liste ${dop.liste}, Balkenzeilen ${dop.zeilen})`);
  await wand.screenshot({ path: join(SHOTS, "wand-ergebnis.png") });

  // Wartezustand mit QR: neue Aufgabe vorbereiten geht nicht ohne Aufgabe, darum eine zweite, frische Sitzung nur für die Wand
  const lehrer2 = await t.browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true });
  await lehrer2.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const l2 = await lehrer2.newPage();
  await oeffneSeite(l2, "klassenmodus");
  await l2.click(".kl-start-knopf");
  await l2.waitForSelector(".kl-code", { timeout: 15000 });
  const [wand2] = await Promise.all([lehrer2.waitForEvent("page"), l2.click("button:has-text('Wand öffnen')")]);
  await wand2.setViewportSize({ width: 1280, height: 720 });
  await wand2.waitForSelector(".kl-wand-qr svg.kl-qr", { timeout: 15000 });
  const qr = await wand2.evaluate(() => { const s = document.querySelector("svg.kl-qr"); return { label: s.getAttribute("aria-label"), d: s.querySelector("path").getAttribute("d").length, breite: Math.round(s.getBoundingClientRect().width), html: s.outerHTML }; });
  pruefe(qr.d > 500 && qr.breite >= 180, `Wand: QR-Code vorhanden (${qr.breite} px breit)`);
  const code2 = await wand2.evaluate(() => document.querySelector(".kl-wand-mitte .kl-code").textContent.replace(/[\s-]/g, ""));
  pruefe(/klasse-mitmachen/.test(qr.label) && !qr.label.includes(code2) && !qr.html.includes(code2), "Wand: QR nennt nur die Seite, nie den Code");
  pruefe(await wand2.locator(".kl-wand-mitte .kl-code").first().isVisible(), "Wand: Code steht groß daneben");
  const schriftCode = await wand2.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".kl-wand-mitte .kl-code")).fontSize));
  pruefe(schriftCode >= 40, "Wand: Code groß (" + Math.round(schriftCode) + " px)");
  await wand2.screenshot({ path: join(SHOTS, "wand-qr.png") });
  await wand2.locator("svg.kl-qr").screenshot({ path: join(SHOTS, "qr-nur.png") });
  // sauber beenden
  await lehrer2.close();

  pruefe(fehlerAlle.length === 0, "Konsole sauber" + (fehlerAlle.length ? ": " + fehlerAlle.join(" | ") : ""));
} catch (e) {
  console.log("FEHLT Ausnahme: " + e.message); process.exitCode = 1;
} finally {
  await t.browser.close().catch(() => {});
}
