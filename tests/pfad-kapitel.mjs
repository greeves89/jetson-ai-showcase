// node tests/pfad-kapitel.mjs: Lernpfade in Kapiteln (Entscheidung 03.12.2026, A, B, E; Schritt 2 der Navigation).
//   1. Datenmodell: kein Kapitel hat mehr als 5 Schritte, die Kapitel eines Pfades ergeben genau seine flache Liste "seiten".
//   2. Pfad "KI verstehen" (Rolle erwachsene) mit Ja zum Merken: Startseite mit Kapiteln (aktuelles offen), Merken-Streifen beim ersten Pfadstart,
//      Weiter hakt ab (nicht Scrollen), Kapitelende mit drei Merksaetzen, Merkblatt, Weiter mit Kapitel 2, Haken zuruecknehmen, Neuladen behaelt den Stand.
//   3. Nein zum Merken: Streifen kommt nicht wieder, nach dem Neuladen ist der Fortschritt weg, Fusszeile sagt "aus".
//   4. Rolle schule (du) am Handy 390x844: Weiter-Knopf erst nach dem Scrollen fest unten (hoechstens 56 px), deckt Fusszeile nicht, Anrede "du"; Rolle erwachsene sagt "Sie".
//   5. Abschluss (/pfad-geschafft): drei Merksaetze, Quizstand nur lokal (mit Ja localStorage, sonst sessionStorage), Frage, Folgepfad bzw. Ziel (Betrieb: Entscheidungshilfe),
//      Merkblatt drucken, Startseite danach mit Folgepfad als Hauptaktion.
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
  pruefe(kapitel.every((k, i) => new RegExp("^Kapitel " + (i + 1) + ": .+0 von \\d+ · (ca\\.|rund) \\d+ Min").test(k.kopf)), "jedes Kapitel nennt Namen, Stand und EINE Zeitsumme");
  const start = norm(await page.textContent("#mein-pfad a.pfad-start"));
  pruefe(/Mit Schritt 1 starten/.test(start) && /Schritt 1 von 11 · Kapitel 1 von 4/.test(start), "Startknopf zählt im ganzen Pfad (wie „Mein Pfad 0 von 11“): " + start);
  await page.click("#mein-pfad a.pfad-start");
  await page.waitForSelector(".pfad-weiter a");
  const ersteId = await page.evaluate(() => location.pathname.slice(1));
  pruefe(/pfad=erwachsene/.test(page.url()) && ersteId === "falscher-anruf", "Start öffnet Schritt 1 im Pfad (" + page.url() + ")");
  pruefe(/Kapitel 1 von 4 · Schritt 1 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Balken oben: " + norm(await page.textContent(".pfad-balken")));
  await page.waitForTimeout(800);
  pruefe((await gelesen(page)).length === 0 && await page.evaluate(() => document.querySelector(".schritt-karte")?.dataset.erledigt === "0"), "Seitenanfang: Schritt noch offen, Abschlusskarte nicht abgehakt");
  // Merken-Streifen: oben, vor der Ueberschrift, Weiter bleibt erreichbar
  const streifen = page.locator(".merken-streifen");
  pruefe(await streifen.isVisible() && /Fortschritt merken\?/.test(await streifen.textContent()), "Merken-Streifen beim ersten Pfadstart");
  pruefe(await page.evaluate(() => { const s = document.querySelector(".merken-streifen").getBoundingClientRect(), h = document.querySelector("#inhalt h1").getBoundingClientRect(); return s.bottom <= h.top && s.height < 80; }), "Streifen schmal und über der Überschrift");
  pruefe(await page.evaluate(() => { const w = document.querySelector(".pfad-weiter a"); w.scrollIntoView({ block: "center", behavior: "instant" }); const r = w.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return document.elementFromPoint(x, y).closest(".pfad-weiter") !== null; }), "nichts verdeckt den Weiter-Knopf");
  pruefe((await ls(page, "kl-merken")) === null, "vor der Antwort ist nichts gemerkt");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click(".merken-streifen button[data-merken=ja]");
  pruefe(/^Gemerkt\./.test(norm(await streifen.textContent())) && await page.locator(".merken-streifen [data-merken]:visible").count() === 0 && (await ls(page, "kl-merken")) === "1" && (await streifen.getAttribute("class")).includes("bestaetigt") && (await streifen.locator("p").getAttribute("aria-live")) === "polite", "Ja: kurze Bestätigung in der Statuszeile (aria-live), Knöpfe weg, Merken ist an");
  await page.waitForTimeout(4600);
  pruefe(await streifen.isVisible() && /^Gemerkt\./.test(norm(await streifen.textContent())), "Bestätigung bleibt in gleicher Höhe stehen (Runde 5: kein Selbstschließen, kein zweiter Sprung)");
  // Ohne das Seitenende zu sehen bleibt der Schritt offen; ist das Seitenende (die Abschlusskarte) im Bild, gilt er als erledigt, der Zähler zieht sofort mit
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.querySelector(".schritt-karte")?.dataset.erledigt === "1", null, { timeout: 12000 });
  const karteText = norm(await page.textContent(".schritt-karte"));
  pruefe(/^Schritt 1 angesehenIm Pfad: 1 von \d+ Schritten angesehenAls Nächstes: .+, (ca\.|rund) \d+ Min/.test(karteText) && (await gelesen(page)).join() === "falscher-anruf", "Seitenende sichtbar, nichts bedient: Abschlusskarte 'Schritt 1 angesehen' (nicht 'ausprobiert') mit nächstem Schritt und Zeit, gemerkt: " + karteText);
  pruefe(await page.evaluate(() => [...document.querySelectorAll("#seite .gr-zahl")].some((e) => !e.hidden && /^1 von \d+$/.test(e.textContent.trim()))), "Zähler im Menü ('1 von n') aktualisiert sich sofort");
  // Zwei Schritte per Weiter
  await weiterZur(page, "falscher-anruf");
  pruefe((await gelesen(page)).join() === "falscher-anruf", "Weiter behält den abgehakten Schritt: " + (await gelesen(page)).join());
  pruefe(!(await page.locator(".merken-streifen:visible").count()), "Streifen kommt nach Ja nicht wieder");
  const zweite = await page.evaluate(() => location.pathname.slice(1));
  await weiterZur(page, zweite);
  const dritte = await page.evaluate(() => location.pathname.slice(1));
  pruefe((await gelesen(page)).length === 2 && /Kapitel 1 von 4 · Schritt 3 von 3/.test(norm(await page.textContent(".pfad-balken"))), "zwei Haken, dritter Schritt: " + norm(await page.textContent(".pfad-balken")));
  // Kapitelende
  const ende = page.locator(".kapitel-ende");
  // Der Titel hängt am echten Stand (Runde 5): erst wenn der Abschluss-Block nach der Verweildauer im Bild war, ist der dritte Schritt angesehen und es steht „Kapitel geschafft“
  await page.evaluate(() => document.querySelector(".kapitel-ende").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector(".kapitel-ende").dataset.fertig === "1", null, { timeout: 12000 });
  const endeText = norm(await ende.textContent());
  pruefe(/Kapitel geschafft/.test(endeText) && /Das nehmen Sie mit/.test(endeText) && !/Das nimmst du mit/.test(endeText), "Kapitelende, Rolle erwachsene spricht Sie: " + endeText.slice(0, 80));
  const saetze = await ende.locator(".merk-saetze li").allTextContents();
  pruefe(saetze.length === 3 && saetze.every((s) => s.length > 15 && s.length <= 175 && !/…$/.test(s)) && new Set(saetze).size === 3, "drei verschiedene ganze Merksätze: " + saetze.map(norm).join(" / "));
  const nk = norm(await page.textContent(".pfad-weiter a"));
  pruefe(/^Weiter mit Kapitel 2: Wie KI lernt/.test(nk) && /Schritt 1 von 3 · (ca\.|rund) \d+ Min/.test(nk), "Knopf Weiter mit Kapitel 2: " + nk);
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
  pruefe(/Schritt 4 von 11 · Kapitel 2 von 4/.test(norm(await page.textContent("#mein-pfad a.pfad-start"))), "Weiter-Knopf zeigt Schritt 4 von 11, Kapitel 2");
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
  pruefe(/^Nicht gemerkt\./.test(norm(await page.locator(".merken-streifen").textContent())) && (await ls(page, "kl-merken")) === null, "Nein: kurze Bestätigung, nichts gemerkt");
  await page.waitForTimeout(4600);
  pruefe(await page.locator(".merken-streifen").isVisible(), "Nein: Bestätigung bleibt stehen");
  await weiterZur(page, id1);
  pruefe((await page.locator(".merken-streifen:visible").count()) === 0 && (await ls(page, "kl-gelesen")) === null, "nach Nein kommt der Streifen nicht wieder, nichts liegt im Browser");
  await page.reload({ waitUntil: "load" }); await page.waitForSelector(".pfad-weiter a");
  pruefe((await page.locator(".merken-streifen:visible").count()) === 0, "auch nach dem Neuladen keine Frage mehr (diese Sitzung)");
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" }); await page.waitForSelector("#mein-pfad");
  pruefe(!/0 von 11/.test(norm(await page.textContent("#mein-pfad h2"))) && (await ls(page, "kl-gelesen")) === null && !!(await page.evaluate(() => sessionStorage.getItem("kl-gelesen"))), "Neuladen mit Nein: Fortschritt bleibt im Tab (sessionStorage), nichts im lokalen Speicher");
  { const neuerTab = await t.kontext.newPage(); await neuerTab.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" }); await neuerTab.waitForSelector("#mein-pfad");
    pruefe(/0 von 11/.test(norm(await neuerTab.textContent("#mein-pfad h2"))) && /Mit Schritt 1 starten/.test(await neuerTab.textContent("#mein-pfad a.pfad-start")), "Neuer Tab ohne Merken: Fortschritt ist weg"); await neuerTab.close(); }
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
  pruefe(l.pos === "static", "Handy: am Seitenanfang liegt die Weiter-Leiste noch nicht fest unten (verdeckt das Labor nicht) " + JSON.stringify(l));
  await page.evaluate(() => window.scrollTo(0, 700)); await page.waitForTimeout(300);
  l = await leiste();
  const hoeheLeiste = await page.evaluate(() => Math.round(document.querySelector(".pfad-leiste").getBoundingClientRect().height));
  pruefe(l.pos === "sticky" && l.unten >= 0 && l.unten <= 2 && hoeheLeiste <= 56, "Handy: nach dem Scrollen steht der Weiter-Knopf fest unten im Bild, höchstens 56 px hoch (" + hoeheLeiste + ") " + JSON.stringify(l));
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
  await page.evaluate(() => document.querySelector(".kapitel-ende").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector(".kapitel-ende").dataset.fertig === "1", null, { timeout: 12000 });
  const endeText = norm(await page.textContent(".kapitel-ende"));
  pruefe(/Kapitel geschafft/.test(endeText) && /Das nimmst du mit/.test(endeText) && !/Das nehmen Sie mit/.test(endeText), "Schule: Kapitelende spricht du");
  await page.evaluate(() => window.scrollTo(0, 700)); await page.waitForTimeout(300);
  l = await leiste();
  pruefe(l.pos === "sticky" && l.unten >= 0 && l.unten <= 2 && /Weiter mit Kapitel 2/.test(await page.textContent(".pfad-leiste")), "Kapitelende: Knopf Weiter mit Kapitel 2 fest unten " + JSON.stringify(l));
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 5. Abschluss des Pfades (/pfad-geschafft): Merksaetze, Quizstand nur lokal, Frage, Folgepfad, Merkblatt; Startseite danach */
/** Geht den Pfad der Rolle bis zur Abschlussseite durch; beantwortet das erste Quiz mit der ersten Option und meldet dessen Ergebnis. */
async function pfadBisAbschluss(page, weg) {
  await page.goto(URL_LABOR + "/?weg=" + weg, { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  await page.click("#mein-pfad a.pfad-start");
  await page.waitForSelector(".pfad-weiter a");
  let quiz = null, schritte = 0;
  while (!/\/pfad-geschafft/.test(page.url()) && schritte++ < 40) {
    const fs = await page.$$(".quiz fieldset.quiz-frage");
    if (fs.length && !quiz) {
      for (const f of fs) { const l = await f.$("label"); if (l) { await l.click(); await (await f.$(".quiz-pruefen")).click(); } }
      await page.waitForSelector(".quiz-ergebnis:not(:empty)");
      const m = norm(await page.textContent(".quiz-ergebnis")).match(/^(\d+) von (\d+) richtig/);
      quiz = { id: await page.evaluate(() => location.pathname.slice(1)), r: Number(m[1]), n: Number(m[2]) };
    }
    const von = await page.evaluate(() => location.pathname);
    await page.evaluate(() => document.querySelector(".pfad-weiter a").scrollIntoView({ block: "center", behavior: "instant" }));
    await page.click(".pfad-weiter a");
    await page.waitForFunction((v) => location.pathname !== v, von, { timeout: 8000 });
    await page.waitForSelector("#inhalt h1");
  }
  return quiz;
}
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await t.kontext.addInitScript(() => { try { localStorage.setItem("kl-merken", "1"); } catch (e) { /* egal */ } });
  const quiz = await pfadBisAbschluss(page, "schule");
  pruefe(/\/pfad-geschafft\?pfad=schule-einstieg$/.test(page.url()) && !!quiz, "letzter Schritt führt auf /pfad-geschafft?pfad=schule-einstieg (" + page.url() + ")");
  pruefe(norm(await page.textContent("#inhalt h1")) === "Geschafft", "Titel Geschafft");
  const posts = [];
  page.on("request", (r) => { if (r.method() !== "GET" && r.method() !== "HEAD") posts.push(r.method() + " " + r.url()); });
  const saetze = await page.locator(".abschluss-blatt .merk-saetze li").allTextContents();
  pruefe(saetze.length === 3 && new Set(saetze).size === 3 && saetze.every((x) => x.length > 15 && x.length <= 175 && !/…$/.test(x)), "drei verschiedene Merksätze aus dem Pfad: " + saetze.map(norm).join(" / "));
  const stand = norm(await page.textContent(".abschluss-quiz"));
  pruefe(new RegExp(quiz.r + " von " + quiz.n + " richtig").test(stand) && /noch nicht gemacht/.test(stand), "Quizstand zeigt das eigene Ergebnis (" + quiz.r + " von " + quiz.n + ") und offene Quizze");
  pruefe(await page.evaluate((id) => !!JSON.parse(localStorage.getItem("kl-quiz-" + id) || "null"), quiz.id), "mit Ja im lokalen Speicher abgelegt (kl-quiz-" + quiz.id + ")");
  const frage = await page.locator(".abschluss-frage p").textContent();
  pruefe(frage.length > 40 && /\bdu\b|\bdich\b|\bdeine/.test(frage), "Frage zum Nachdenken, Rolle schule spricht du");
  const gross = page.locator("a[data-ziel=weiter]");
  pruefe(/Schule: Vertiefung/.test(await gross.textContent()) && /pfad=schule-vertiefung/.test(await gross.getAttribute("href")), "Hauptaktion ist der Folgepfad Schule: Vertiefung");
  pruefe(!/von vorn/.test(norm(await gross.textContent())), "„noch einmal von vorn“ ist nicht die Hauptaktion");
  // Merkblatt
  await page.evaluate(() => { window.__gedruckt = 0; window.print = () => { window.__gedruckt++; window.__klasse = document.documentElement.classList.contains("druck-merkblatt"); }; });
  await page.click("button[data-aktion=merkblatt]");
  pruefe(await page.evaluate(() => window.__gedruckt === 1 && window.__klasse === true), "Merkblatt drucken ruft window.print mit Druckklasse auf");
  await page.emulateMedia({ media: "print" });
  const druck = await page.evaluate(() => {
    const sichtbar = (e) => !!e && getComputedStyle(e).display !== "none";
    const kinder = [...document.querySelector(".seitenbreite").children].filter(sichtbar);
    return { n: kinder.length, blatt: sichtbar(document.querySelector(".abschluss-blatt")), kopf: sichtbar(document.querySelector(".abschluss-blatt .merk-kopf")), knopf: sichtbar(document.querySelector(".abschluss-weiter")) };
  });
  pruefe(druck.n === 1 && druck.blatt && druck.kopf && !druck.knopf, "Druck: nur das Merkblatt mit Kopfzeile " + JSON.stringify(druck));
  await page.evaluate(() => document.documentElement.classList.remove("druck-merkblatt"));
  const normal = await page.evaluate(() => getComputedStyle(document.querySelector(".abschluss-blatt")).display);
  pruefe(normal !== "none", "auch der normale Seitendruck der Abschlussseite enthält das Merkblatt");
  await page.emulateMedia({ media: "screen" });
  pruefe(posts.length === 0, "es wird nichts gesendet (keine POST-Anfragen): " + posts.join(", "));
  // Startseite danach: Folgepfad statt "noch einmal von vorn"
  await page.click(".abschluss-links a[href='/']");
  await page.waitForSelector("#mein-pfad a.pfad-start");
  const sk = page.locator("#mein-pfad a.pfad-start");
  pruefe(await sk.getAttribute("data-fertig") === "1" && /Schule: Vertiefung/.test(await sk.textContent()) && !/von vorn/.test(norm(await sk.textContent())), "Startseite nach Abschluss: Hauptaktion ist der Folgepfad (" + norm(await sk.textContent()).slice(0, 60) + ")");
  const links = await page.textContent(".pfad-fertig-links");
  pruefe(/Pfad noch einmal von vorn/.test(links) && /Rückblick und Merkblatt/.test(links), "„noch einmal von vorn“ nur als kleiner Link, dazu Rückblick");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
{
  // Betrieb: der Abschluss führt auf die Entscheidungshilfe; ohne Ja liegt der Quizstand nur in der Sitzung
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  const quiz = await pfadBisAbschluss(page, "beruf");
  pruefe(/\/pfad-geschafft\?pfad=beruf$/.test(page.url()), "Betriebspfad endet auf /pfad-geschafft?pfad=beruf");
  const gross = page.locator("a[data-ziel=weiter]");
  pruefe(/pfad=beruf-praxis$/.test(await gross.getAttribute("href")) && /Nächster Pfad: KI im Betrieb: Praxis und Entscheidung/.test(await gross.textContent()), "Hauptaktion führt auf den Folgepfad (die Entscheidung war schon Schritt 5 des Pfades)");
  pruefe(await page.evaluate(() => window.KL.INHALT.lernpfade.find((p) => p.id === "beruf").seiten.at(-1) === "betrieb-entscheidung") && !(await page.evaluate(() => JSON.stringify(window.KL.INHALT.pfadAbschluss.beruf)).then((j) => /ziel/.test(j))), "Betriebspfad: Ihre Entscheidung ist Schritt 5, kein doppelter Verweis als Ziel");
  pruefe(/Sie sind am Ende des Pfades/.test(await page.textContent(".abschluss-seite")) && /Das nehmen Sie mit/.test(await page.textContent(".abschluss-blatt")), "Betrieb spricht Sie");
  pruefe(await page.evaluate((id) => !Object.keys(localStorage).some((k) => k.startsWith("kl-quiz-")) && !!sessionStorage.getItem("kl-quiz-" + id), quiz.id), "ohne Ja nur in der Sitzung (sessionStorage), nichts im lokalen Speicher");
  pruefe(/weg, wenn Sie den Tab schließen/.test(norm(await page.textContent(".abschluss-quiz-hinweis"))), "Hinweis nennt, dass der Stand mit dem Tab endet");
  await gross.click();
  await page.waitForSelector("#inhalt h1");
  pruefe(/pfad=beruf-praxis$/.test(page.url()), "Klick öffnet den Folgepfad");
  await page.goto(URL_LABOR + "/pfad-geschafft?pfad=gibt-es-nicht", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  pruefe(/Welcher Pfad\?/.test(await page.textContent("#inhalt h1")), "unbekannter Pfad: freundlicher Hinweis statt leerer Seite");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(URL_LABOR + "/pfad-geschafft?pfad=beruf", { waitUntil: "load" });
  await page.waitForSelector(".abschluss-blatt");
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "Abschluss am Handy ohne seitliches Scrollen");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} FEHLER` : "\nalles OK");
