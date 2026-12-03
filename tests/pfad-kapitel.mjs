// node tests/pfad-kapitel.mjs: Lernpfade in Kapiteln (Entscheidung 03.12.2026, A, B, E; Schritt 2 der Navigation).
//   1. Datenmodell: kein Kapitel hat mehr als 5 Schritte, die Kapitel eines Pfades ergeben genau seine flache Liste "seiten".
//   2. Pfad "KI verstehen" (Rolle erwachsene) mit Ja zum Merken: Startseite mit Kapiteln (aktuelles offen), Merken-Streifen beim ersten Pfadstart,
//      Weiter hakt ab (nicht Scrollen), Kapitelende mit drei Merksaetzen, Merkblatt, Weiter mit Kapitel 2, Haken zuruecknehmen, Neuladen behaelt den Stand.
//   3. Nein zum Merken: Streifen kommt nicht wieder, nach dem Neuladen ist der Fortschritt weg, Fusszeile sagt "aus".
//   4. Rolle schule (du) am Handy 390x844: Weiter-Knopf fest unten, deckt Fusszeile nicht, Anrede "du"; Rolle erwachsene sagt "Sie".
//   Mit LABOR_URL=http://localhost:8765 gegen einen Static-Server oder gegen die Labor-Adresse.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const ls = (page, k) => page.evaluate((key) => localStorage.getItem(key), k);
const gelesen = async (page) => JSON.parse((await ls(page, "kl-gelesen")) || "[]");
const weiterZur = async (page, vonId) => { await page.click(".pfad-weiter a"); await page.waitForFunction((v) => location.pathname !== "/" + v, vonId, { timeout: 8000 }); await page.waitForSelector("#inhalt h1"); await page.waitForTimeout(200); };

/* ---- 1. Datenmodell */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  const pfade = await page.evaluate(() => window.KL.INHALT.lernpfade.map((p) => ({ id: p.id, kap: (p.kapitel || []).map((k) => k.seiten.length), flach: p.seiten.length, gleich: !p.kapitel || p.kapitel.flatMap((k) => k.seiten).every((id) => p.seiten.includes(id)) })));
  pruefe(pfade.every((p) => p.kap.every((n) => n >= 1 && n <= 5)), "kein Kapitel hat mehr als 5 Schritte: " + pfade.filter((p) => p.kap.length).map((p) => p.id + " " + p.kap.join("+")).join("; "));
  pruefe(pfade.every((p) => p.gleich), "seiten enthält alle Seiten der Kapitel (später eingefügte Schritte wie Kamera-Labore kommen am Ende als weitere Schritte)");
  pruefe(pfade.filter((p) => p.flach > 5).every((p) => p.kap.length >= 2), "jeder Pfad mit mehr als 5 Schritten hat Kapitel: " + pfade.filter((p) => p.flach > 5 && !p.kap.length).map((p) => p.id).join(","));
  await t.schliessen();
}

/* ---- 2. Pfad mit Ja */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  const kapitel = await page.$$eval("#mein-pfad details.kapitel", (d) => d.map((x) => ({ offen: x.open, kopf: x.querySelector("summary").textContent.replace(/\s+/g, " ").trim() })));
  pruefe(kapitel.length === 4 && kapitel[0].offen && kapitel.slice(1).every((k) => !k.offen), "Mein Pfad: 4 Kapitel, nur das aktuelle offen: " + kapitel.map((k) => k.kopf).join(" | "));
  pruefe(kapitel.every((k, i) => new RegExp("^Kapitel " + (i + 1) + ": .+0 von \\d+ · ca\\. \\d+ Min").test(k.kopf)), "jedes Kapitel nennt Namen, Stand und EINE Zeitsumme");
  const start = norm(await page.textContent("#mein-pfad a.pfad-start"));
  pruefe(/Mit Schritt 1 starten/.test(start) && /Kapitel 1 von 4 · Schritt 1 von 3/.test(start), "Startknopf: " + start);
  await page.click("#mein-pfad a.pfad-start");
  await page.waitForSelector(".pfad-weiter a");
  const ersteId = await page.evaluate(() => location.pathname.slice(1));
  pruefe(/pfad=erwachsene/.test(page.url()) && ersteId === "falscher-anruf", "Start öffnet Schritt 1 im Pfad (" + page.url() + ")");
  pruefe(/Kapitel 1 von 4 · Schritt 1 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Balken oben: " + norm(await page.textContent(".pfad-balken")));
  // Merken-Streifen: oben, vor der Ueberschrift, Weiter bleibt erreichbar
  const streifen = page.locator(".merken-streifen");
  pruefe(await streifen.isVisible() && /Fortschritt auf diesem Gerät merken\?/.test(await streifen.textContent()), "Merken-Streifen beim ersten Pfadstart");
  pruefe(await page.evaluate(() => { const s = document.querySelector(".merken-streifen").getBoundingClientRect(), h = document.querySelector("#inhalt h1").getBoundingClientRect(); return s.bottom <= h.top && s.height < 80; }), "Streifen schmal und über der Überschrift");
  pruefe(await page.evaluate(() => { const w = document.querySelector(".pfad-weiter a"); w.scrollIntoView({ block: "center", behavior: "instant" }); const r = w.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return document.elementFromPoint(x, y).closest(".pfad-weiter") !== null; }), "nichts verdeckt den Weiter-Knopf");
  pruefe((await ls(page, "kl-merken")) === null, "vor der Antwort ist nichts gemerkt");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click(".merken-streifen button[data-merken=ja]");
  pruefe(await streifen.isHidden() && (await ls(page, "kl-merken")) === "1", "Ja: Streifen weg, Merken ist an");
  // Scrollen und Warten hakt nicht ab
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(5600);
  pruefe((await gelesen(page)).length === 0, "Scrollen und Lesezeit haken im Pfad nicht ab");
  // Zwei Schritte per Weiter
  await weiterZur(page, "falscher-anruf");
  pruefe((await gelesen(page)).join() === "falscher-anruf", "Weiter hakt den Schritt ab: " + (await gelesen(page)).join());
  pruefe(!(await page.locator(".merken-streifen:visible").count()), "Streifen kommt nach Ja nicht wieder");
  const zweite = await page.evaluate(() => location.pathname.slice(1));
  await weiterZur(page, zweite);
  const dritte = await page.evaluate(() => location.pathname.slice(1));
  pruefe((await gelesen(page)).length === 2 && /Kapitel 1 von 4 · Schritt 3 von 3/.test(norm(await page.textContent(".pfad-balken"))), "zwei Haken, dritter Schritt: " + norm(await page.textContent(".pfad-balken")));
  // Kapitelende
  const ende = page.locator(".kapitel-ende");
  const endeText = norm(await ende.textContent());
  pruefe(/Kapitel geschafft/.test(endeText) && /Das nehmen Sie mit/.test(endeText) && !/Das nimmst du mit/.test(endeText), "Kapitelende, Rolle erwachsene spricht Sie: " + endeText.slice(0, 80));
  const saetze = await ende.locator(".merk-saetze li").allTextContents();
  pruefe(saetze.length === 3 && saetze.every((s) => s.length > 15 && s.length <= 175 && !/…$/.test(s)) && new Set(saetze).size === 3, "drei verschiedene ganze Merksätze: " + saetze.map(norm).join(" / "));
  const nk = norm(await page.textContent(".pfad-weiter a"));
  pruefe(/^Weiter mit Kapitel 2: Wie KI lernt/.test(nk) && /Schritt 1 von 3 · ca\. \d+ Min/.test(nk), "Knopf Weiter mit Kapitel 2: " + nk);
  // Merkblatt: print() wird aufgerufen, Druckansicht zeigt nur den Abschluss
  await page.evaluate(() => { window.__gedruckt = 0; window.print = () => { window.__gedruckt++; window.__klasse = document.documentElement.classList.contains("druck-merkblatt"); }; });
  await page.click(".kapitel-ende button:has-text('Merkblatt drucken')");
  pruefe(await page.evaluate(() => window.__gedruckt === 1 && window.__klasse === true), "Merkblatt drucken ruft window.print mit Druckklasse auf");
  pruefe((await gelesen(page)).length === 3, "auch das Merkblatt zählt als Abschluss des Schritts");
  await page.emulateMedia({ media: "print" });
  const druck = await page.evaluate(() => {
    const sichtbar = (e) => !!e && getComputedStyle(e).display !== "none";
    const wurzel = document.querySelector(".seitenbreite");
    return { ende: sichtbar(document.querySelector(".kapitel-ende")), kopf: sichtbar(document.querySelector(".merk-kopf")), hero: sichtbar(document.querySelector(".hero")), leiste: sichtbar(document.querySelector(".pfad-leiste")),
      knopf: sichtbar(document.querySelector(".kapitel-ende button")), kinder: [...wurzel.children].filter((c) => sichtbar(c)).length };
  });
  pruefe(druck.ende && druck.kopf && !druck.hero && !druck.leiste && !druck.knopf && druck.kinder === 1, "Druck: nur der Abschluss-Block mit Kopfzeile " + JSON.stringify(druck));
  await page.screenshot({ path: process.env.NAV2_BILDER ? process.env.NAV2_BILDER + "/merkblatt-druck.png" : "/tmp/pfad-merkblatt.png" }).catch(() => {});
  await page.evaluate(() => document.documentElement.classList.remove("druck-merkblatt"));
  await page.emulateMedia({ media: "screen" });
  const normalDruck = await (async () => { await page.emulateMedia({ media: "print" }); const v = await page.evaluate(() => getComputedStyle(document.querySelector(".kapitel-ende")).display); await page.emulateMedia({ media: "screen" }); return v; })();
  pruefe(normalDruck === "none", "normaler Seitendruck lässt den Abschluss-Block weg");
  // weiter in Kapitel 2
  await page.click(".pfad-weiter a");
  await page.waitForFunction((v) => location.pathname !== "/" + v, dritte); await page.waitForSelector("#inhalt h1");
  pruefe((await gelesen(page)).length === 3 && /Kapitel 2 von 4 · Schritt 1 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Kapitel 2 beginnt: " + norm(await page.textContent(".pfad-balken")));
  // Startseite: Kapitel 1 fertig, Kapitel 2 offen; Haken zuruecknehmen
  await page.click("a.nav[data-id='start']");
  await page.waitForSelector("#mein-pfad");
  let kap = await page.$$eval("#mein-pfad details.kapitel", (d) => d.map((x) => ({ offen: x.open, fertig: x.classList.contains("fertig") })));
  pruefe(kap[0].fertig && !kap[0].offen && kap[1].offen && !kap[1].fertig, "Mein Pfad: Kapitel 1 mit Haken und zu, Kapitel 2 offen " + JSON.stringify(kap));
  pruefe(/Kapitel 2 von 4 · Schritt 1 von 3/.test(norm(await page.textContent("#mein-pfad a.pfad-start"))), "Weiter-Knopf zeigt Kapitel 2, Schritt 1");
  await page.click("#mein-pfad details.kapitel:nth-child(1) summary");
  const haken = page.locator("#mein-pfad details.kapitel:nth-child(1) .pfad-haken-knopf").first();
  pruefe(await haken.getAttribute("aria-pressed") === "true", "Haken ist ein Knopf mit aria-pressed=true");
  await haken.click();
  pruefe((await gelesen(page)).length === 2 && !(await gelesen(page)).includes(ersteId), "Haken antippen nimmt ihn zurück (gespeichert)");
  pruefe(await page.locator("#mein-pfad details.kapitel:nth-child(1) .pfad-haken-knopf").first().getAttribute("aria-pressed") === "false" && await page.evaluate(() => document.activeElement.classList.contains("pfad-haken-knopf")), "Knopf zeigt aria-pressed=false, Fokus bleibt auf dem Haken");
  pruefe(/2 von 11/.test(norm(await page.textContent("#mein-pfad h2"))) && /Weiter: /.test(norm(await page.textContent("#mein-pfad a.pfad-start"))), "Zähler und Weiter-Knopf folgen dem Haken: " + norm(await page.textContent("#mein-pfad a.pfad-start")));
  // Neuladen mit Ja: Stand bleibt
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" }); await page.waitForSelector("#mein-pfad");
  pruefe((await gelesen(page)).length === 2 && /2 von 11/.test(norm(await page.textContent("#mein-pfad h2"))), "Neuladen mit Ja: der Stand bleibt (" + norm(await page.textContent("#mein-pfad h2")) + ")");
  pruefe(/Fortschritt merken: an/.test(norm(await page.textContent(".fuss-speicher"))), "Fußzeile sagt: merken an");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 3. Pfad mit Nein */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  await page.click("#mein-pfad a.pfad-start");
  await page.waitForSelector(".merken-streifen");
  const id1 = await page.evaluate(() => location.pathname.slice(1));
  await page.click(".merken-streifen button[data-merken=nein]");
  pruefe(await page.locator(".merken-streifen").isHidden() && (await ls(page, "kl-merken")) === null, "Nein: Streifen weg, nichts gemerkt");
  await weiterZur(page, id1);
  pruefe((await page.locator(".merken-streifen:visible").count()) === 0 && (await ls(page, "kl-gelesen")) === null, "nach Nein kommt der Streifen nicht wieder, nichts liegt im Browser");
  await page.reload({ waitUntil: "load" }); await page.waitForSelector(".pfad-weiter a");
  pruefe((await page.locator(".merken-streifen:visible").count()) === 0, "auch nach dem Neuladen keine Frage mehr (diese Sitzung)");
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" }); await page.waitForSelector("#mein-pfad");
  pruefe(/0 von 11/.test(norm(await page.textContent("#mein-pfad h2"))) && /Mit Schritt 1 starten/.test(await page.textContent("#mein-pfad a.pfad-start")), "Neuladen mit Nein: Fortschritt ist weg");
  pruefe(/Fortschritt merken: aus/.test(norm(await page.textContent(".fuss-speicher"))) && !/gemerkte Lernfortschritt/.test(await page.textContent("#fuss")), "Fußzeile behauptet nichts, was aus ist");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 4. Schule, Handy */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844 });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=schule", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  const kapitel = await page.$$eval("#mein-pfad details.kapitel", (d) => d.length);
  pruefe(kapitel === 3, "Schule: Einstieg hat 3 Kapitel (" + kapitel + ")");
  await page.click("#mein-pfad a.pfad-start");
  await page.waitForSelector(".pfad-weiter a");
  await page.click(".merken-streifen button[data-merken=nein]");
  const leiste = async () => page.evaluate(() => {
    const l = document.querySelector(".pfad-leiste").getBoundingClientRect(), f = document.querySelector("#fuss").getBoundingClientRect();
    return { pos: getComputedStyle(document.querySelector(".pfad-leiste")).position, unten: Math.round(window.innerHeight - l.bottom), hoehe: window.innerHeight, fussTop: Math.round(f.top - window.scrollY), leisteBottom: Math.round(l.bottom), scroll: window.scrollY };
  });
  let l = await leiste();
  pruefe(l.pos === "sticky" && l.unten >= 0 && l.unten <= 2, "Handy: Weiter-Knopf steht fest unten im Bild " + JSON.stringify(l));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(200);
  const ende = await page.evaluate(() => { const l = document.querySelector(".pfad-leiste").getBoundingClientRect(), f = document.querySelector("#fuss").getBoundingClientRect(), m = document.querySelector(".mehr-seiten"); return { leisteBottom: l.bottom, fussTop: f.top, mehrBottom: m ? m.getBoundingClientRect().bottom : 0, leisteTop: l.top, vp: window.innerHeight }; });
  pruefe(ende.leisteBottom <= ende.fussTop + 1 && ende.leisteTop >= ende.mehrBottom - 1, "am Seitenende deckt der Knopf weder Fußzeile noch Inhalt ab " + JSON.stringify(ende));
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "kein seitliches Scrollen am Handy");
  await page.screenshot({ path: process.env.NAV2_BILDER ? process.env.NAV2_BILDER + "/handy-seitenende.png" : "/tmp/pfad-handy-ende.png" }).catch(() => {});
  // zwei Schritte weiter bis zum Kapitelende, Anrede "du"
  const id1 = await page.evaluate(() => location.pathname.slice(1));
  await weiterZur(page, id1);
  const id2 = await page.evaluate(() => location.pathname.slice(1));
  await weiterZur(page, id2);
  const endeText = norm(await page.textContent(".kapitel-ende"));
  pruefe(/Kapitel geschafft/.test(endeText) && /Das nimmst du mit/.test(endeText) && !/Das nehmen Sie mit/.test(endeText), "Schule: Kapitelende spricht du");
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(150);
  l = await leiste();
  pruefe(l.pos === "sticky" && l.unten >= 0 && l.unten <= 2 && /Weiter mit Kapitel 2/.test(await page.textContent(".pfad-leiste")), "Kapitelende: Knopf Weiter mit Kapitel 2 fest unten " + JSON.stringify(l));
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} FEHLER` : "\nalles OK");
