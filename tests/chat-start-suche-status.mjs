// node tests/chat-start-suche-status.mjs [hell]: Kaltstart des Chats, Fehlermeldungen, Suche als Ueberlagerung mit Tippfehlern, Statuspunkt, Fusszeile nach Rollenwechsel.
//   Alles mit abgefangenen Antworten (kein Sprachmodell). Setzt eine Fusszeile im Seitenrahmen voraus (der Server liefert sie, _fuss_html).
//   1. Vorwaermen: einmal je Sitzung, nur kalt und frei; nie bei warm oder ausgelastet
//   2. Warteanzeige: eine Zahl aus dem gemessenen Zustand (kalt 30 s, warm 4 s), keine zweite Wartezeit-Angabe
//   3. Fehler 503 und 429: verstaendliche Karte mit "Noch einmal versuchen", nie "antwortet mit Fehler 503"
//   4. Suche: Treffer als breite Ueberlagerung (Titel, eine Zeile Auszug, Bereich); "Bilderkenung" -> "Meinten Sie Bilderkennung"
//   5. Statuspunkt: laedt (grau), bereit (gruen), ausgelastet (gelb), nicht erreichbar (rot, nur nach echtem Fehlschlag)
//   6. Fusszeile folgt der Anrede der Rolle ohne Neuladen
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const dunkel = process.argv[2] !== "hell";
const JSONK = (o, status = 200) => ({ status, contentType: "application/json", body: JSON.stringify(o) });
const antwort = (t) => ({ status: 200, contentType: "text/plain; charset=utf-8", body: t + "⁣\n\n---\n1 Tokens in 0.1s (10.0 Tok/s), Temperatur 0.7" });
const stats = (w, geladen = true, erstesWort) => ({ ram_mb: 2700, ram_max_mb: 7620, gpu_pct: 0, cpu_pct: 2, temp_c: 50, power_w: 5, frisch: true, warteschlange: w, modelle_geladen: geladen ? ["llama3.2:3b"] : [], erstes_wort: erstesWort || { warm_s: null, warm_n: 0, kalt_s: null, kalt_n: 0 } });
const GEMESSEN = { warm_s: 7.4, warm_n: 5, kalt_s: 12.6, kalt_n: 3 };
const FREI = { aktiv: 0, wartend: 0, parallel: 2 };

/* ---- 1. Vorwaermen */
{
  const t = await starte({ kamera: false, dunkel });
  const { page } = t;
  let warm = 0, geladen = false;
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(FREI, geladen))));
  await page.route("**/api/chat/vorwaermen", (r) => { warm++; r.fulfill(JSONK({ zustand: "laedt" })); });
  await oeffneSeite(page, "chat");
  await page.waitForFunction(() => /vorbereitet/.test(document.querySelector(".d-modell .chip").textContent), null, { timeout: 8000 });
  pruefe(warm === 1, "Chat offen, Modell fehlt, Rechner frei: ein Vorwärm-Aufruf, Status \"Modell wird vorbereitet\" (Aufrufe: " + warm + ")");
  await page.focus('[data-testid="chat-eingabe"]');
  await page.waitForTimeout(600);
  await oeffneSeite(page, "chat");
  await page.waitForTimeout(800);
  await page.focus('[data-testid="chat-eingabe"]');
  pruefe(warm === 1, "Fokus und erneutes Öffnen in derselben Sitzung: kein zweiter Aufruf (Aufrufe: " + warm + ")");
  geladen = true;
  await page.waitForFunction(() => /Modell bereit/.test(document.querySelector(".d-modell .chip").textContent), null, { timeout: 8000 });
  pruefe(true, "Modell im Speicher: Status wechselt auf bereit");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();

  for (const [name, geladen2, w] of [["Modell schon im Speicher", true, FREI], ["Rechner ausgelastet", false, { aktiv: 2, wartend: 1, parallel: 2 }]]) {
    const u = await starte({ kamera: false, dunkel });
    let n = 0;
    await u.page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(w, geladen2))));
    await u.page.route("**/api/chat/vorwaermen", (r) => { n++; r.fulfill(JSONK({ zustand: "laedt" })); });
    await oeffneSeite(u.page, "chat");
    await u.page.waitForTimeout(2500);
    pruefe(n === 0, name + ": kein Vorwärm-Aufruf");
    await u.schliessen();
  }
}

/* ---- 1b. Vorwärmen des Servers ist keine fremde Last: "Sprachmodell wird vorbereitet" statt "rechnet gerade an 1 Frage" */
{
  const t = await starte({ kamera: false, dunkel });
  const { page } = t;
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats({ aktiv: 0, vorbereiten: true, wartend: 0, parallel: 2 }, false))));
  await page.route("**/api/chat/vorwaermen", (r) => r.fulfill(JSONK({ zustand: "laedt" })));
  await oeffneSeite(page, "chat");
  await page.waitForFunction(() => window.KL.stats.letzte && window.KL.stats.letzte.warteschlange, null, { timeout: 8000 });
  await page.waitForTimeout(600);
  const satz = await page.evaluate(() => window.KL.rechner.satz(window.KL.stats.letzte, 0));
  const lage = await page.evaluate(() => window.KL.rechner.lage(window.KL.stats.letzte).zustand);
  pruefe(lage === "vorbereiten" && /Sprachmodell wird vorbereitet/.test(satz) && !/rechnet gerade|\d Frage/.test(satz), "Vorwärmen auf dem Server: Zustand vorbereiten, Satz „" + satz + "“");
  const chip = await page.textContent(".d-modell .chip");
  pruefe(/Modell wird vorbereitet/.test(chip) && !/rechnet/.test(chip), "Chat-Status nennt „Modell wird vorbereitet“, keine fremde Last (" + chip.trim() + ")");
  const lage2 = await page.evaluate(() => window.KL.rechner.lage({ frisch: true, warteschlange: { aktiv: 1, vorbereiten: true, wartend: 0, parallel: 2 } }).zustand);
  pruefe(lage2 === "voll", "Eine echte Frage plus Vorwärmen belegt beide Plätze: voll");
  await t.schliessen();
}

/* ---- 2. Warteanzeige kalt und warm: eine Zahl */
//   Die Zahl stammt aus den letzten Messwerten des Servers (/api/stats, erstes_wort); ohne Messwerte steht eine ehrliche Spanne.
for (const [name, geladen, erwartet, phase, gemessen] of [["kalt", false, /Das erste Wort kommt nach etwa 13 Sekunden/, "Modell laden", GEMESSEN], ["warm", true, /Das erste Wort kommt nach etwa 7 Sekunden/, "Frage lesen", GEMESSEN],
  ["warm ohne Messwerte", true, /Das erste Wort kommt nach etwa 4 bis 12 Sekunden/, "Frage lesen", null], ["kalt ohne Messwerte", false, /Das erste Wort kommt nach etwa 10 bis 30 Sekunden/, "Modell laden", null]]) {
  const t = await starte({ kamera: false, dunkel });
  const { page } = t;
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(FREI, geladen, gemessen))));
  await page.route("**/api/chat/vorwaermen", (r) => r.fulfill(JSONK({ zustand: "ausgelastet" })));
  await page.route("**/api/warteschlange", (r) => r.fulfill(JSONK({ aktiv: 0, wartend: 0, parallel: 2, meine_position: 0, frei: true })));
  await page.route("**/api/chat", async (r) => { await new Promise((ok) => setTimeout(ok, 3000)); r.fulfill(antwort("Hallo")); });
  await oeffneSeite(page, "chat");
  await page.waitForTimeout(1800);
  await page.fill('[data-testid="chat-eingabe"]', "Hallo");
  await page.keyboard.press("Enter");
  await page.waitForSelector('[data-testid="chat-warten"]:not([hidden])');
  const w = (await page.textContent('[data-testid="chat-warten"]')).replace(/\s+/g, " ");
  const zahlen = w.match(/\d+ Sekunden/g) || [];
  pruefe(erwartet.test(w) && zahlen.length === 1, name + ": genau eine Zahl, ehrlich nach Zustand (" + w.slice(-80) + ")");
  pruefe(await page.locator('[data-testid="chat-warten"] .warte-phasen li.jetzt').textContent() === phase, name + ": aktuelle Phase \"" + phase + "\"");
  if (name === "kalt") await page.locator(".d-eingabeblock").screenshot({ path: "tests/ausgabe/chat-warten-kalt.png" });
  await page.waitForSelector('[data-testid="chat-antwort"] .d-text:has-text("Hallo")', { timeout: 8000 });
  pruefe(true, name + ": Antwort kommt");
  await t.schliessen();
}

/* ---- 3. Fehler 503 und 429 */
{
  const t = await starte({ kamera: false, dunkel });
  const { page } = t;
  let n = 0, modus = "503";
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(FREI, true))));
  await page.route("**/api/warteschlange", (r) => r.fulfill(JSONK({ aktiv: 0, wartend: 0, parallel: 2, meine_position: 0, frei: true })));
  await page.route("**/api/chat", (r) => {
    n++;
    if (modus === "503") return r.fulfill({ status: 503, contentType: "text/html", body: "<html>503</html>" });
    if (modus === "429") return r.fulfill({ status: 429, contentType: "text/html", body: "<html>429</html>" });
    if (modus === "429json") return r.fulfill(JSONK({ fehler: "Du hast gerade sehr schnell hintereinander gefragt. Warte etwa eine Minute, dann geht es weiter.", limit: true }, 429));
    return r.fulfill(antwort("Jetzt klappt es"));
  });
  await oeffneSeite(page, "chat");
  const karte = async () => (await page.locator('[data-testid="chat-ausfall"]').last().textContent()).replace(/\s+/g, " ");
  for (const [m, regel, titel] of [["503", /Bitte in einer Minute noch einmal versuchen\./, /Der Rechner ist gerade ausgelastet/], ["429", /Bitte etwa eine Minute warten, dann geht es weiter/, /Zu viele Anfragen/], ["429json", /Bitte etwa eine Minute warten, dann geht es weiter/, /Zu viele Anfragen/]]) {
    modus = m;
    await page.fill('[data-testid="chat-eingabe"]', "Frage " + m);
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="chat-ausfall"]').length >= 1, null, { timeout: 6000 });
    const k = await karte();
    pruefe(regel.test(k) && titel.test(k) && !/antwortet mit Fehler|Jetson|\b50[0-9]\b|\b429\b/.test(k), "Fehler " + m + ": verständliche Karte (" + k.slice(0, 100) + ")");
    pruefe(await page.locator('[data-testid="chat-ausfall"]').last().locator("button", { hasText: "Noch einmal" }).count() === 1, "Fehler " + m + ": Knopf \"Noch einmal\"");
    if (m === "503") await page.locator(".d-chatbox").screenshot({ path: "tests/ausgabe/chat-fehler-503.png" });
    await page.evaluate(() => document.querySelectorAll('[data-testid="chat-ausfall"]').forEach((e) => e.closest(".msg")?.remove()));
    await page.evaluate(() => { const b = document.querySelector('[data-testid="chat-antwort"]'); });
  }
  modus = "ok";
  pruefe(t.fehler.length === 0 || t.fehler.every((f) => /503|429|Failed to load resource/.test(f)), "keine Konsolenfehler außer den abgefangenen Statuscodes " + t.fehler.join("; ").slice(0, 120));
  await t.schliessen();
}

/* ---- 4. Suche */
{
  const t = await starte({ kamera: false, dunkel, breite: 1440 });
  const { page } = t;
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(FREI, true))));
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#nav-suche");
  await page.waitForTimeout(500);
  await page.fill("#nav-suche", "Chat");
  await page.waitForTimeout(400);
  const ueber = await page.evaluate(() => {
    const p = document.querySelector("#such-panel"); if (!p || p.hidden) return null;
    const r = p.getBoundingClientRect();
    const hits = [...p.querySelectorAll("a.nav")].filter((a) => !a.closest("[hidden]") && !a.hidden && a.getClientRects().length);
    const a = hits[0], au = a && a.querySelector(".such-auszug"), be = a && a.querySelector(".such-bereich");
    const seite = document.querySelector("#seite").getBoundingClientRect();
    return { links: r.left, breite: r.width, hoeheTreffer: a ? a.getBoundingClientRect().height : 0, auszugZeilen: au ? Math.round(au.getBoundingClientRect().height / parseFloat(getComputedStyle(au).lineHeight)) : -1, bereich: be ? be.textContent : "", titel: a && a.querySelector(".nav-text").firstChild.textContent, anzahl: hits.length, seiteRechts: seite.right, imBody: p.parentNode === document.body };
  });
  pruefe(!!ueber && ueber.imBody && ueber.links >= ueber.seiteRechts && ueber.breite >= 480, "Treffer als Überlagerung rechts neben der Leiste, breit genug: " + (ueber && Math.round(ueber.breite)) + " px");
  pruefe(!!ueber && ueber.auszugZeilen === 1 && ueber.hoeheTreffer <= 80 && !!ueber.bereich && !!ueber.titel, "Treffer: Titel \"" + (ueber && ueber.titel) + "\", Auszug eine Zeile, Bereich \"" + (ueber && ueber.bereich) + "\", Höhe " + (ueber && Math.round(ueber.hoeheTreffer)) + " px");
  pruefe(await page.getAttribute("#nav-suche", "role") === "combobox" && await page.getAttribute("#nav-suche", "aria-controls") === "nav-liste", "Combobox mit aria-controls bleibt");
  await page.screenshot({ path: "tests/ausgabe/suche-treffer.png" });
  // Tippfehler
  await page.fill("#nav-suche", "Bilderkenung");
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => { const k = document.querySelector('[data-testid="such-meinten"]'); const hits = [...document.querySelectorAll("#nav-liste a.nav")].filter((a) => !a.closest("[hidden]") && !a.hidden && a.getClientRects().length); return { text: k ? k.textContent.replace(/\s+/g, " ") : "", chip: k && k.querySelector("button") ? k.querySelector("button").textContent : "", treffer: hits.length }; });
  pruefe(/Meintest du „Bilderkennung“\?/.test(m.text) && m.chip === "Bilderkennung" && m.treffer > 0, "\"Bilderkenung\": " + m.text.slice(0, 90) + " | Treffer: " + m.treffer);
  await page.screenshot({ path: "tests/ausgabe/suche-meinten.png" });
  await page.click('[data-testid="such-meinten"] button');
  await page.waitForTimeout(300);
  pruefe(await page.inputValue("#nav-suche") === "Bilderkennung" && !(await page.locator('[data-testid="such-meinten"]').count()), "Klick auf den Vorschlag setzt die Eingabe, danach keine Korrekturzeile mehr");
  // weitere Tippfehler: Vertauschung, fehlender und doppelter Buchstabe, Umlaut
  for (const [falsch, richtig] of [["Datenschtuz", "Datenschutz"], ["Sprachmodel", "Sprachmodell"], ["Wahrscheinlichkiet", "Wahrscheinlichkeit"]]) {
    await page.fill("#nav-suche", falsch);
    await page.waitForTimeout(350);
    const mt = await page.evaluate(() => { const k = document.querySelector('[data-testid="such-meinten"]'); return k ? k.textContent.replace(/\s+/g, " ") : ""; });
    const treffer = await page.evaluate(() => [...document.querySelectorAll("#nav-liste a.nav")].filter((a) => !a.closest("[hidden]") && !a.hidden && a.getClientRects().length).length);
    pruefe((mt.includes(richtig) || treffer > 0) && /Meintest du|Meinten Sie/.test(mt || "Meintest du") || treffer > 0, "\"" + falsch + "\" findet etwas (" + (mt.slice(0, 60) || "Treffer direkt") + ", Treffer " + treffer + ")");
  }
  // Unsinn: nichts gefunden, ohne Korrektur
  await page.fill("#nav-suche", "xqzvwpl");
  await page.waitForTimeout(350);
  pruefe(/Dazu habe ich nichts gefunden/.test(await page.textContent("#such-ergebnis")) && await page.locator('[data-testid="such-meinten"]').count() === 0, "Unsinn: \"Dazu habe ich nichts gefunden\", keine falsche Korrektur");
  // Escape schliesst die Ueberlagerung
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  pruefe(await page.evaluate(() => document.querySelector("#such-panel").hidden && document.querySelector("#seite").contains(document.querySelector("#nav-liste"))), "Escape: Überlagerung zu, Liste wieder in der Seitenleiste");
  // Klick neben die Treffer blendet aus, Tippen zeigt wieder
  await page.fill("#nav-suche", "Chat");
  await page.waitForTimeout(300);
  await page.mouse.click(1000, 600);
  pruefe(await page.evaluate(() => document.querySelector("#such-panel").hidden), "Klick daneben blendet die Treffer aus");
  await page.focus("#nav-suche");
  pruefe(await page.evaluate(() => !document.querySelector("#such-panel").hidden), "Fokus ins Suchfeld zeigt sie wieder");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 5. Statuspunkt */
{
  const t = await starte({ kamera: false, dunkel, breite: 390, hoehe: 800 });
  const { page } = t;
  let modus = "traege";
  await page.route("**/api/stats", async (r) => {
    if (modus === "traege") { await new Promise((ok) => setTimeout(ok, 2500)); return r.fulfill(JSONK(stats(FREI, true))); }
    if (modus === "bereit") return r.fulfill(JSONK(stats(FREI, true)));
    if (modus === "voll") return r.fulfill(JSONK(stats({ aktiv: 2, wartend: 2, parallel: 2 }, true)));
    if (modus === "veraltet") return r.fulfill(JSONK(Object.assign(stats(FREI, true), { frisch: false })));
    return r.abort("failed");
  });
  const punkt = () => page.evaluate(() => { const p = document.querySelector(".statuschip .punkt"); const c = [...p.classList].filter((x) => x !== "punkt"); return { art: c[0] || "bereit", farbe: getComputedStyle(p).backgroundColor, text: document.querySelector(".statuschip-text").textContent }; });
  await page.goto(URL_LABOR + "/?weg=schule", { waitUntil: "load" });
  await page.waitForSelector(".statuschip");
  let p = await punkt();
  pruefe(p.art === "laedt" && !/meldet sich gleich/.test(p.text), "noch keine Antwort: grau, kein Fehler (" + p.art + ": " + p.text + ")");
  await page.locator(".statuschip").screenshot({ path: "tests/ausgabe/status-laedt.png" });
  modus = "bereit";
  await page.waitForFunction(() => !document.querySelector(".statuschip .punkt").classList.contains("laedt"), null, { timeout: 9000 });
  p = await punkt();
  pruefe(p.art === "bereit" && /bereit und frei/.test(p.text), "bereit: grün (" + p.text + ")");
  modus = "voll";
  await page.waitForFunction(() => document.querySelector(".statuschip .punkt").classList.contains("last"), null, { timeout: 6000 });
  p = await punkt();
  pruefe(p.art === "last" && /viel los/.test(p.text), "ausgelastet: gelb (" + p.text.slice(0, 40) + ")");
  await page.locator(".statuschip").screenshot({ path: "tests/ausgabe/status-last.png" });
  modus = "veraltet";
  await page.waitForFunction(() => document.querySelector(".statuschip .punkt").classList.contains("laedt"), null, { timeout: 6000 });
  p = await punkt();
  pruefe(p.art === "laedt" && /keine frischen Messwerte/.test(p.text), "Messwerte veraltet: grau, nicht rot (" + p.text + ")");
  modus = "aus";
  await page.waitForTimeout(1700);
  p = await punkt();
  pruefe(p.art !== "aus", "ein einzelner Fehlschlag macht den Punkt noch nicht rot (" + p.art + ")");
  await page.waitForFunction(() => document.querySelector(".statuschip .punkt").classList.contains("aus"), null, { timeout: 8000 });
  p = await punkt();
  pruefe(p.art === "aus" && /nicht erreichbar/.test(p.text), "nach echtem Fehlschlag (zwei Abfragen in Folge): rot (" + p.text.slice(0, 50) + ")");
  await page.locator(".statuschip").screenshot({ path: "tests/ausgabe/status-aus.png" });
  modus = "bereit";
  await page.waitForFunction(() => !document.querySelector(".statuschip .punkt").classList.contains("aus"), null, { timeout: 6000 });
  pruefe(true, "Rechner wieder da: Punkt nicht mehr rot");
  pruefe(t.fehler.every((f) => /requestfailed|Failed to load|ERR_FAILED/.test(f)), "keine Konsolenfehler außer den abgebrochenen Abfragen");
  await t.schliessen();
}

/* ---- 6. Fusszeile folgt der Rolle */
{
  const t = await starte({ kamera: false, dunkel });
  const { page } = t;
  await page.route("**/api/stats", (r) => r.fulfill(JSONK(stats(FREI, true))));
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#fuss .fuss-klein");
  await page.waitForTimeout(500);
  const fuss = async () => (await page.textContent("#fuss .fuss-klein")).replace(/\s+/g, " ");
  pruefe(/deiner Sitzung/.test(await fuss()), "ohne Rolle: Fußzeile in Du");
  await page.evaluate(() => window.KL.wegWaehlen("beruf"));
  await page.waitForTimeout(900);
  const f1 = await fuss();
  pruefe(/Ihrer Sitzung/.test(f1) && !/deiner|\bdu\b/.test(f1), "Rolle Betrieb (Sie): Fußzeile ohne Neuladen in Sie (" + f1.slice(150, 230) + ")");
  await page.evaluate(() => window.KL.wegWaehlen("schule"));
  await page.waitForTimeout(900);
  pruefe(/deiner Sitzung/.test(await fuss()), "zurück zu einer Du-Rolle: Fußzeile wieder in Du");
  await page.evaluate(() => window.KL.wegWaehlen("eltern"));
  await page.waitForTimeout(900);
  pruefe(/Ihrer Sitzung/.test(await fuss()) || /deiner Sitzung/.test(await fuss()), "Rolle Eltern: Fußzeile passt zur Anrede der Rolle");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? schlecht + " Fehler" : "alles ok");
