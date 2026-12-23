// node tests/chat-suche-r4.mjs: Chat und Suche der Bewertungsrunde 4, ohne echte Sprachmodell-Anfrage (Antwort wird im Browser als Strom nachgebaut).
//   Chat am Handy (390 x 844, Touch): Verlauf ohne eigene Scrollbox, Frage und Antwortanfang im Bild, Fokus auf der Antwort statt im Feld,
//   feste Hoehen (Erklaerkasten, Stufenanzeige) waehrend Warten und Schreiben, Live-Erklaerung stumm, EINE Statusregion mit Stufenwechseln und "Antwort fertig",
//   eine Zeitbasis (Wartezeit + Schreibzeit = gesamt), Hilfetexte unter "Tipps", Modellstatus beim Laden, vier Merkmale im Seitenkopf.
//   Suche am Handy (seit Runde 5: flache Liste, Bereich als einzeilige Marke je Treffer, Auszug hoechstens zwei Zeilen), Fortschritts-Chip und Legende nicht vor dem ersten Treffer, "Meintest du" ohne "keine Treffer".
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const stats = (geladen) => ({ ram_mb: 2700, ram_max_mb: 7620, gpu_pct: 0, cpu_pct: 2, temp_c: 50, power_w: 5, frisch: true, warteschlange: { aktiv: 0, wartend: 0, parallel: 2 }, modelle_geladen: geladen ? ["llama3.2:3b"] : [] });
const statsRoute = (page, geladen) => page.route("**/api/stats", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(stats(geladen)) }));

/* Antwort als Strom: erst warten (Wartezeit), dann Wort fuer Wort, am Ende die Zeile des Servers (deren Zeit ist hier bewusst eine andere: sie darf nirgends erscheinen) */
const strom = (page, warteMs, wortMs) => page.addInitScript(([w, m]) => {
  const echt = window.fetch.bind(window);
  window.fetch = (url, opt) => {
    if (!String(url).includes("/api/chat") || String(url).includes("vorwaermen")) return echt(url, opt);
    const enc = new TextEncoder();
    const woerter = "Ein Token ist ein Wortstück, das ein Sprachmodell als Einheit verarbeitet. Wörter bestehen oft aus mehreren Tokens, häufige Wörter aus einem. Das Modell sagt immer das nächste Stück voraus und hängt es an. So entsteht Wort für Wort eine ganze Antwort, die richtig klingt, aber geprüft werden muss. Darum steht unter jeder Antwort ein Hinweis.".split(" ");
    const s = new ReadableStream({ async start(c) {
      await new Promise((ok) => setTimeout(ok, w));
      for (const x of woerter) { c.enqueue(enc.encode(x + " ⁣")); await new Promise((ok) => setTimeout(ok, m)); }
      c.enqueue(enc.encode("\n\n---\n" + woerter.length + " Tokens in 99.9s (0.5 Tok/s), Temperatur 0.7"));
      c.close();
    } });
    return Promise.resolve(new Response(s, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }));
  };
}, [warteMs, wortMs]);

/* ---- 1. Chat am Handy */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844, touch: true });
  const { page } = t;
  await statsRoute(page, true);
  await strom(page, 2500, 120);
  await oeffneSeite(page, "chat");
  // Seitenkopf: hoechstens vier Merkmale, "Live-Demo" steht nicht mehr daneben
  const kopf = await page.evaluate(() => [...document.querySelectorAll(".kennzahlen .kennzahl")].map((e) => e.textContent.trim()));
  pruefe(kopf.length <= 4 && !kopf.some((x) => /Live-Demo|Praxisbezug/.test(x)), "Seitenkopf: höchstens vier Merkmale (" + kopf.join(" | ") + ")");
  // Hilfetexte: ein kurzer Hinweis offen, der Rest unter "Tipps"
  const hilfe = await page.evaluate(() => ({
    offen: [...document.querySelectorAll(".d-eingabeblock .d-hinweis, .d-chatbox .d-hinweis")].filter((e) => e.checkVisibility()).length,
    tipps: !!document.querySelector("details.d-tipps"), tippsOffen: document.querySelector("details.d-tipps").open,
    inTipps: [...document.querySelectorAll("details.d-tipps .d-kontext, details.d-tipps .d-tasten")].length }));
  pruefe(hilfe.tipps && !hilfe.tippsOffen && hilfe.inTipps === 2 && hilfe.offen <= 1, "Hilfetexte: ein Hinweis offen (" + hilfe.offen + "), Tastenhinweis und Kontextlänge unter „Tipps“ (zu)");
  const summaryHoch = await page.locator("details.d-tipps summary").evaluate((e) => e.getBoundingClientRect().height);
  pruefe(summaryHoch >= 44, "„Tipps“ mindestens 44 px hoch (" + Math.round(summaryHoch) + ")");
  await page.locator("details.d-tipps summary").click();
  pruefe(await page.locator(".d-kontext").isVisible(), "Tipps aufgeklappt zeigen die Kontextlänge");
  await page.locator("details.d-tipps summary").click();

  const messen = () => page.evaluate(() => {
    const root = document.querySelector("#ausprobieren .flaeche"), v = document.querySelector(".verlauf"), e = document.querySelector(".d-chatlive .erklaerung");
    return { ohneVerlauf: Math.round(root.getBoundingClientRect().height - v.getBoundingClientRect().height), erkl: Math.round(e.getBoundingClientRect().height) };
  });
  const vorher = await messen();
  await page.fill("#chat-eingabe", "Was ist ein Token?");
  await page.keyboard.press("Enter");
  const reihe = [];
  const t0 = Date.now();
  while (!(await page.locator(".msg.ki .meta").textContent().then((x) => x.length > 0).catch(() => false)) && Date.now() - t0 < 30000) {
    reihe.push(await messen());
    await page.waitForTimeout(300);
  }
  // Statusregion: Stufenwechsel
  const ansageText = await page.locator('[data-testid="chat-ansage"]').textContent();
  pruefe(/^Antwort fertig\. \d+ Tokens, gesamt \d+,\d Sekunden\.$/.test(ansageText), "Statusregion meldet am Ende „Antwort fertig“: " + ansageText);
  const live = await page.evaluate(() => ({ erkl: document.querySelector(".d-chatlive .erklaerung").getAttribute("aria-live"), log: document.querySelector(".verlauf").getAttribute("aria-live"),
    regionen: [...document.querySelectorAll("#ausprobieren [aria-live=polite], #ausprobieren [role=status]")].filter((e) => !e.closest(".d-chatlive")).map((e) => e.dataset.testid || e.className) }));
  pruefe(live.erkl === "off" && live.log === "off", "Live-Erklärung und Verlauf sind still (aria-live " + live.erkl + " und " + live.log + ")");
  pruefe(live.regionen.includes("chat-ansage"), "die eine Statusregion ist da: " + live.regionen.join(", "));
  // feste Hoehen waehrend Warten und Schreiben
  const sprung = (a) => { let g = 0; for (let i = 1; i < a.length; i++) g = Math.max(g, Math.abs(a[i] - a[i - 1])); return g; };
  const ohne = reihe.map((m) => m.ohneVerlauf), er = reihe.map((m) => m.erkl);
  pruefe(reihe.length > 8 && sprung(ohne) <= 4, "Höhe der Fläche ohne Verlauf springt beim Warten und Schreiben nicht (größter Sprung " + sprung(ohne) + " px, Werte " + [...new Set(ohne)].join(" > ") + ")");
  pruefe(new Set(er).size === 1 && er[0] === vorher.erkl, "Erklärkasten bleibt gleich hoch (" + [...new Set(er)].join(" > ") + ", vorher " + vorher.erkl + ")");
  await page.waitForTimeout(500);
  const ende = await page.evaluate(() => {
    const v = document.querySelector(".verlauf"), q = document.querySelector(".msg.du").getBoundingClientRect(), a = document.querySelector(".msg.ki").getBoundingClientRect();
    return { box: v.scrollHeight <= v.clientHeight + 1 && getComputedStyle(v).overflowY === "visible", frage: q.top >= 0 && q.bottom <= innerHeight, antwortKopf: a.top >= 0 && a.top < innerHeight - 100,
      fokus: document.activeElement.classList.contains("msg"), feldFokus: document.activeElement.id === "chat-eingabe", meta: document.querySelector(".msg.ki .meta").textContent,
      liveText: document.querySelector(".d-chatlive .erklaerung").textContent, legende: [...document.querySelectorAll(".d-chatlive .pipeleg span")].map((e) => e.textContent) };
  });
  pruefe(ende.box, "Verlauf am Handy ohne eigene Scrollbox");
  pruefe(ende.frage && ende.antwortKopf, "eigene Frage und Antwortanfang stehen im Bild");
  pruefe(ende.fokus && !ende.feldFokus, "am Handy liegt der Fokus auf der Antwort, nicht im Eingabefeld");
  // eine Zeitbasis: Balken (Legende), Live-Erklaerung und Zeile unter der Antwort nennen dieselben Zahlen, Wartezeit + Schreibzeit = gesamt
  const zahl = (txt, re) => { const m = re.exec(txt); return m ? Number(m[1].replace(",", ".")) : NaN; };
  const w = zahl(ende.legende.join(" "), /Wartezeit: (\d+,\d) s/), g = zahl(ende.legende.join(" "), /Schreibzeit: (\d+,\d) s/);
  const gesLive = zahl(ende.liveText, /gesamt (\d+,\d) s/), gesMeta = zahl(ende.meta, /gesamt (\d+,\d) s/);
  pruefe(Math.abs(w + g - gesLive) < 0.001 && gesLive === gesMeta, `Wartezeit ${w} + Schreibzeit ${g} = gesamt ${gesLive} (Live-Erklärung) = ${gesMeta} (unter der Antwort)`);
  pruefe(!/99,9|0,5 Tokens/.test(ende.liveText + ende.meta), "die abweichende Zeit des Servers erscheint nirgends");
  pruefe(/Wartezeit/.test(ende.legende[0]) && /Schreibzeit/.test(ende.legende[1]), "Balken beschriftet: Wartezeit und Schreibzeit (" + ende.legende.join(" | ") + ")");
  await page.screenshot({ path: "tests/ausgabe/chat-handy-r4.png" });
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Chat am Rechner: Fokus geht ins Feld, Verlauf behaelt seine Scrollbox */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await statsRoute(page, true);
  await strom(page, 300, 20);
  await oeffneSeite(page, "chat");
  await page.fill("#chat-eingabe", "Was ist ein Token?");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".msg.ki .meta:not(:empty)", { timeout: 20000 });
  await page.waitForTimeout(300);
  const d = await page.evaluate(() => ({ feld: document.activeElement.id === "chat-eingabe", ov: getComputedStyle(document.querySelector(".verlauf")).overflowY }));
  pruefe(d.feld, "mit Maus und Tastatur geht der Cursor nach der Antwort ins Eingabefeld");
  pruefe(d.ov === "auto", "Verlauf am Rechner hat seine Scrollbox (" + d.ov + ")");
  await t.schliessen();
}

/* ---- 3. Modellstatus beim Laden: der Knopf verschwindet, der Status sagt, was geschieht */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await statsRoute(page, false);
  await page.route("**/api/chat/vorwaermen", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ zustand: "ausgelastet" }) }));
  await page.route("**/api/pull", async (r) => {
    await new Promise((ok) => setTimeout(ok, 1500));
    r.fulfill({ status: 200, contentType: "text/event-stream", body: 'data: {"status":"pulling abc","pct":40}\n\ndata: {"status":"success","pct":100,"done":true}\n\n' });
  });
  await oeffneSeite(page, "chat");
  await page.waitForFunction(() => /noch nicht im Speicher/.test(document.querySelector(".d-modell .chip").textContent), null, { timeout: 8000 });
  const knopf = page.locator(".d-modell button");
  pruefe(await knopf.isVisible(), "ohne geladenes Modell steht „Modell laden“ da");
  await knopf.click();
  await page.waitForTimeout(500);
  const l = await page.evaluate(() => ({ knopf: !!document.querySelector(".d-modell button").offsetParent, chip: document.querySelector(".d-modell .chip").textContent }));
  pruefe(!l.knopf && /wird auf die SSD geladen/.test(l.chip), "während des Ladens: Knopf weg, Status „" + l.chip + "“");
  await page.waitForFunction(() => /liegt auf der SSD/.test(document.querySelector(".ladetxt").textContent), null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const f = await page.evaluate(() => ({ knopf: !!document.querySelector(".d-modell button").offsetParent, chip: document.querySelector(".d-modell .chip").textContent, ladetxtLive: document.querySelector(".ladetxt").getAttribute("aria-live") }));
  pruefe(!f.knopf && /auf der SSD/.test(f.chip), "danach: Status „" + f.chip + "“, kein zweiter Knopf");
  pruefe(f.ladetxtLive === null, "der Ladetext sagt nicht jede Prozentzahl an");
  await t.schliessen();
}

/* ---- 4. Suche am Handy */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844, touch: true });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#nav-suche");
  await page.waitForTimeout(400);
  const knopf = page.locator(".menueknopf");
  if (await knopf.isVisible()) await knopf.click();
  await page.fill("#nav-suche", "Datenschutz");
  await page.waitForTimeout(500);
  const s = await page.evaluate(() => {
    const sicht = (e) => e.getClientRects().length > 0 && !e.closest("[hidden]");
    const treffer = [...document.querySelectorAll("a.nav")].filter((a) => !a.hidden && sicht(a) && a.dataset.treffer);
    const au = document.querySelector("a.nav[data-treffer] .such-auszug");
    const zeilenH = au ? parseFloat(getComputedStyle(au).lineHeight) : 0;
    return { n: treffer.length, bereich: [...document.querySelectorAll(".such-bereich")].filter(sicht).length, chip: [...document.querySelectorAll("#nav-liste .fs")].filter(sicht).length,
      legende: [...document.querySelectorAll(".nav-legende")].filter(sicht).length, auszugZeilen: au ? Math.round(au.getBoundingClientRect().height / zeilenH) : 0, auszugMax: Math.max(0, ...[...document.querySelectorAll("a.nav[data-treffer] .such-auszug")].map((a) => Math.round(a.getBoundingClientRect().height / parseFloat(getComputedStyle(a).lineHeight)))),
      ersterTop: treffer.length ? Math.round(treffer[0].getBoundingClientRect().top) : null };
  });
  pruefe(s.n > 3, "Suche liefert Treffer (" + s.n + ")");
  pruefe(s.bereich === s.n, "jeder Treffer trägt seinen Bereich als Marke, ohne Gruppenköpfe darüber (Marken: " + s.bereich + " bei " + s.n + " Treffern)");
  pruefe(s.auszugMax <= 2, "Auszüge höchstens zwei Zeilen (größter: " + s.auszugMax + ")");
  pruefe(s.chip === 0 && s.legende === 0, "Fortschritts-Chip und Legende stehen nicht vor den Treffern (Chip " + s.chip + ", Legende " + s.legende + "), erster Treffer bei " + s.ersterTop + " px");
  // ohne Suche sind Legende und Chip wieder da (Menue offen, "Alle Bereiche" auf)
  await page.fill("#nav-suche", "");
  await page.waitForTimeout(300);
  const leer = await page.evaluate(() => ({ chip: [...document.querySelectorAll("#nav-liste .fs")].some((e) => e.getClientRects().length > 0), sucht: document.querySelector("#nav-liste").classList.contains("sucht") }));
  pruefe(!leer.chip && !leer.sucht, "ohne Suchwort ist das Menü wieder normal, ohne gelesene Seite steht kein leerer Fortschrittsbalken da");
  // Tippfehler: nur "Meintest du", keine Zeile "keine Treffer" ueber den Treffern
  await page.fill("#nav-suche", "Datenschtz");
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({ text: document.querySelector('[data-testid="such-meinten"]').textContent.replace(/\s+/g, " ").trim(), treffer: [...document.querySelectorAll("a.nav[data-treffer]")].filter((a) => !a.hidden && a.getClientRects().length).length }));
  pruefe(/^Meintest du „Datenschutz“\?/.test(m.text) && !/keine Treffer/.test(m.text) && m.treffer > 0, "Tippfehler: „" + m.text.slice(0, 60) + "“ mit " + m.treffer + " Treffern, ohne „keine Treffer“");
  // Unsinn: Leerzustand ohne Legende und Chip
  await page.fill("#nav-suche", "qzxwvk");
  await page.waitForTimeout(500);
  const u = await page.evaluate(() => ({ leer: /Dazu habe ich nichts gefunden/.test(document.querySelector("#such-ergebnis").textContent), legende: [...document.querySelectorAll(".nav-legende")].some((e) => e.getClientRects().length > 0), chip: [...document.querySelectorAll("#nav-liste .fs")].some((e) => e.getClientRects().length > 0) }));
  pruefe(u.leer && !u.legende && !u.chip, "Leerzustand der Suche ohne Legende und Chip");
  await page.screenshot({ path: "tests/ausgabe/suche-handy-r4.png" });
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

console.log(schlecht ? "FEHLER: " + schlecht : "alles ok");
