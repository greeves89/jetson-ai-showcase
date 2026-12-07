// node tests/beamer-klasse-begriffe.mjs   (mit LOKAL_STATIC=1 LABOR_URL=<Labor> gegen die Arbeitskopie)
// Prueft: Elternbrief im Klassenmodus (pre-wrap, nicht breiter als das Fenster, Knopf "Brief kopieren"), Technikdetails in "Für Admins" (zu), Abschnitt zur Geräte-Grenze,
// antippbare Begriffe im Kurz-Modus (Kernsaetze und Reglerbeschriftungen) samt Lesehinweis, Kopfzeile ohne falsche Lektionsnummer, Wortwahl je Geraet (Maus oder Touch),
// Trefferflaeche der Punkte in /rag-embedding am Handy.
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let ok = true;
const pruefe = (name, bed, info = "") => { console.log((bed ? "ok    " : "FEHLT ") + name + (info ? "  " + info : "")); if (!bed) ok = false; };
const sichtbar = (page) => page.evaluate(() => [...document.querySelectorAll("#inhalt .gl")].filter((g) => !g.closest("details.mehr:not([open])") && g.getClientRects().length).map((g) => g.dataset.gl));

async function modus(page, m) { await page.evaluate((x) => localStorage.setItem("kl-lesemodus", x), m); await page.reload(); await page.waitForSelector("#inhalt h1"); await page.waitForTimeout(1200); }

// 1. Klassenmodus, Tablet, Genau lesen
{
  const t = await starte({ breite: 820, hoehe: 1100, kamera: false, dunkel: false });
  await t.page.goto(URL_LABOR + "/klassenmodus?weg=lehrende", { waitUntil: "load" });
  await t.page.waitForSelector("#inhalt h1");
  await modus(t.page, "ausfuehrlich");
  const r = await t.page.evaluate(() => {
    const pre = document.querySelector(".codeblock pre");
    const miss = [...document.querySelectorAll("section.abschnitt")].find((s) => /Missbrauch/.test(s.querySelector("h2").textContent));
    const oben = [...miss.querySelectorAll("p")].filter((p) => !p.closest("details.fuer-admins")).map((p) => p.textContent).join(" ");
    const ger = [...document.querySelectorAll("section.abschnitt")].find((s) => /Schuladresse/.test(s.querySelector("h2").textContent));
    return { ws: getComputedStyle(pre).whiteSpace, w: pre.scrollWidth, c: pre.clientWidth, seite: document.documentElement.scrollWidth, fenster: innerWidth,
      knopf: document.querySelector(".codeblock button").textContent.trim(), admin: miss.querySelector("details.fuer-admins"), adminOffen: miss.querySelector("details.fuer-admins").open,
      technikOben: /IPv6|\/64|128-Bit|HMAC/.test(oben), adminTechnik: /IPv6/.test(miss.querySelector(".fuer-admins-in").textContent),
      geraete: ger ? ger.textContent : "" };
  });
  pruefe("Klassenmodus: Elternbrief bricht um (pre-wrap)", r.ws === "pre-wrap", r.ws);
  pruefe("Klassenmodus: Brief nicht breiter als sein Rahmen, Seite nicht breiter als das Fenster", r.w <= r.c + 1 && r.seite <= r.fenster, `pre ${r.w}/${r.c}, Seite ${r.seite}/${r.fenster}`);
  pruefe("Klassenmodus: Knopf heißt \"Brief kopieren\"", r.knopf === "Brief kopieren", r.knopf);
  pruefe("Klassenmodus: Technikdetails zugeklappt unter \"Für Admins\"", !!r.admin && !r.adminOffen && r.adminTechnik);
  pruefe("Klassenmodus: oben im Abschnitt keine IPv6-, /64- oder Schlüssel-Technik", !r.technikOben);
  pruefe("Klassenmodus: Geräte-Grenze erklärt (Standard 40 ohne Einstellung, 3 oder 10 wählbar, Abweisung mit Hinweis, Beitritte statt gleichzeitig)", /bis zu 40 Geräte/.test(r.geraete) && /ohne Einstellung/.test(r.geraete) && /3 oder 10/.test(r.geraete) && /abgewiesen/.test(r.geraete) && !/bevor die Klasse beitritt/.test(r.geraete) && /nicht gleichzeitig/.test(r.geraete));
  await t.schliessen();
}

// 2. /ml im Kurz-Modus: antippbare Begriffe
{
  const t = await starte({ breite: 1280, hoehe: 900, kamera: false, dunkel: false });
  await oeffneSeite(t.page, "ml");
  const hilfe = await t.page.evaluate(() => (document.querySelector(".lese-hilfe-text") || {}).textContent || "");          // erscheint nur beim ersten Aufruf
  await modus(t.page, "kompakt");
  const gl = await sichtbar(t.page);
  pruefe("Kurz lesen: Begriffe sind sichtbar antippbar", gl.length >= 3, gl.join(","));
  pruefe("Kurz lesen: Inferenz im Kernsatz markiert", gl.includes("inferenz"));
  pruefe("Lesehinweis nennt Begriffe und passt zum Gerät (Maus: anklicken)", /anklicken/.test(hilfe) && !/antippen/.test(hilfe), hilfe.slice(-80));
  const lab = await t.page.evaluate(() => [...document.querySelectorAll(".flaeche label .gl-info")].map((b) => b.dataset.gl));
  pruefe("Reglerbeschriftungen: k (Nachbarn) und Entscheidungsfläche haben Erklärknopf", lab.includes("knn") && lab.includes("entscheidungsflaeche"), lab.join(","));
  const an0 = await t.page.evaluate(() => document.querySelector(".w-schalter input").checked);
  await t.page.locator(".w-schalter .gl-info").click();
  await t.page.waitForTimeout(300);
  const tip = await t.page.evaluate(() => ({ auf: document.getElementById("tip").classList.contains("auf"), text: document.getElementById("tip").textContent, an: document.querySelector(".w-schalter input").checked }));
  pruefe("Erklärknopf öffnet die Erklärung und schaltet den Schalter nicht", tip.auf && /Karte aller Punkte/.test(tip.text) && tip.an === an0, tip.text.slice(0, 60));
  pruefe("Kopfzeile ohne Pfad: Lektion 2", /Grundlagen · Lektion 2/.test(await t.page.evaluate(() => document.querySelector(".hero").textContent)));
  const knn = await t.page.evaluate(() => document.getElementById("inhalt").textContent);
  pruefe("Mausgerät: \"klicke ins Feld\"", /klicke ins Feld/.test(knn) || /Fahre mit dem Zeiger/.test(knn));
  await t.page.goto(URL_LABOR + "/daten", { waitUntil: "load" }); await t.page.waitForSelector("#inhalt h1"); await t.page.waitForTimeout(500);
  const kopf = await t.page.evaluate(() => document.querySelector(".hero").textContent);
  pruefe("/daten: \"Grundlagen\" ohne Lektion und Nummer", /Grundlagen/.test(kopf) && !/Lektion/.test(kopf), kopf.slice(0, 40));
  await t.page.goto(URL_LABOR + "/ml?pfad=erwachsene", { waitUntil: "load" }); await t.page.waitForSelector("#inhalt h1"); await t.page.waitForTimeout(500);
  const kopf2 = await t.page.evaluate(() => document.querySelector(".hero").textContent);
  pruefe("Im Pfad: keine Lektionsnummer in der Kopfzeile", !/Lektion \d/.test(kopf2), kopf2.slice(0, 40));
  await t.schliessen();
}

// 3. Touchgeraet: Wortwahl und Trefferflaeche
{
  const t = await starte({ breite: 390, hoehe: 844, kamera: false, dunkel: false });
  await t.kontext.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/pointer:\s*fine/.test(q) ? { matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } } : mm(q)); });
  await oeffneSeite(t.page, "ml");
  const hilfe = await t.page.evaluate(() => (document.querySelector(".lese-hilfe-text") || {}).textContent || "");
  await modus(t.page, "kompakt");
  pruefe("Touch: Lesehinweis sagt antippen", /antippen/.test(hilfe) && !/anklicken/.test(hilfe), hilfe.slice(-80));
  const txt = await t.page.evaluate(() => document.getElementById("inhalt").textContent);
  pruefe("Touch: \"tippe ins Feld\" statt \"klicke\"", /tippe ins Feld/.test(txt) && !/klicke ins Feld/.test(txt));
  await oeffneSeite(t.page, "echt-oder-ki");
  await t.page.waitForTimeout(800);
  const taste = await t.page.evaluate(() => !!document.querySelector(".eok-tasten"));
  pruefe("Touch: kein Tastaturhinweis bei Echt oder KI", !taste);
  await oeffneSeite(t.page, "rag-embedding");
  await t.page.waitForSelector(".rr-pkt", { timeout: 20000 }).catch(() => {});
  await t.page.waitForTimeout(800);
  const pk = await t.page.evaluate(() => { const c = [...document.querySelectorAll(".rr-pkt .rr-treffer")]; const k = document.querySelector(".rr-karte"); const b = k.getBoundingClientRect().width / 640; return { n: c.length, min: Math.min(...c.map((e) => e.getBoundingClientRect().width)), punkte: document.querySelectorAll(".rr-pkt").length, form: Math.min(...[...document.querySelectorAll(".rr-pkt .rr-form")].map((e) => e.getBoundingClientRect().width)), b }; });
  pruefe("RAG-Karte am Handy: jeder Punkt hat eine Trefferfläche von mindestens 24 px", pk.n === pk.punkte && pk.n > 20 && pk.min >= 23.5, JSON.stringify(pk));
  await t.page.screenshot({ path: "tests/ausgabe/rag-treffer-handy.png" });
  await t.schliessen();
}
process.exit(ok ? 0 : 1);
