// node tests/pfade-chat-r5.mjs: Runde 5 (Pfade, Chat, Anrede). Läuft ohne Sprachmodell (Chat-Antwort und Messwerte kommen aus dem Test).
//   1. Wiederkehrer: "Weiter, wo du aufgehört hast" direkt unter dem Seitenkopf, Link mit ?pfad=, Stand im Pfad ("2 von 3 Schritten"), Pfad nur mit Merken dauerhaft
//   2. Chat: Stopp-Knopf bleibt beim Schreiben an seinem Platz, CLS unter 0,1 (Handy und Rechner), Status-Chip nach der Antwort, Abstand Modellzeile
//   3. Pfadbalken neutral (Grün nur für Angesehenes), Abschluss-Titel am echten Stand, Abschluss-Block erreichen zählt nach der Verweildauer
//   4. "Merken: Ja": kein Layoutsprung, Fokus bleibt im Streifen
//   5. Anrede und Sprache: "schließen", Pfad "Neu hier" bleibt Du, Rollensatz ehrlich, einmal Pfadname, Startkarte konsistent, Kopfleiste = Überschrift, Löschen als Knopf
//   LABOR_URL=http://127.0.0.1:<Port> (uvicorn app.app:app) und LOKAL_STATIC=1 für die Arbeitskopie.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/[\s ]+/g, " ").trim();

/* ---- 1. Wiederkehrer */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page, kontext } = t;
  await kontext.addInitScript(() => {
    try { localStorage.setItem("kl-merken", "1"); localStorage.setItem("kl-gelesen", JSON.stringify(["karte", "chat"])); localStorage.setItem("kl-zuletzt", JSON.stringify({ id: "business", y: 0.4 })); localStorage.setItem("kl-pfad", "neu-hier"); } catch (e) { /* egal */ }
  });
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#weiter");
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const k = document.querySelector("#weiter"), a = k.querySelector("a.btn.primary"), l = document.querySelector("#weiter .fs-loeschen");
    return { y: Math.round(k.getBoundingClientRect().top), href: a && a.getAttribute("href"), text: k.innerText.replace(/\s+/g, " "), loeschen: l && l.className };
  });
  pruefe(m.y < 520, `Karte "Weiter" steht direkt unter dem Seitenkopf (y ${m.y}, vorher 1297)`);
  pruefe(/^\/business\?pfad=neu-hier$/.test(m.href || ""), "Link behält den Pfad: " + m.href);
  pruefe(/2 von 3 Schritten angesehen/.test(m.text) && !/von \d{3} Seiten/.test(m.text), "Stand im Pfad statt aller Seiten: " + m.text.slice(0, 160));
  pruefe(/\bbtn\b/.test(m.loeschen || ""), "„Fortschritt löschen“ ist ein gestalteter Knopf (" + m.loeschen + ")");
  pruefe(await page.evaluate(() => localStorage.getItem("kl-pfad")) === "neu-hier", "Pfad liegt mit Merken im lokalen Speicher");
  await page.click("#weiter a.btn.primary");
  await page.waitForSelector(".pfad-balken");
  pruefe(/Schritt 3 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Weiter öffnet Schritt 3 im Pfad: " + norm(await page.textContent(".pfad-balken")));
  // Merken aus: Pfad nur noch im Tab
  await page.evaluate(() => document.querySelector(".merken-schalter").click());
  await page.waitForTimeout(300);
  pruefe(await page.evaluate(() => localStorage.getItem("kl-pfad")) === null && await page.evaluate(() => sessionStorage.getItem("kl-pfad")) === "neu-hier", "Merken aus: kl-pfad nur noch in der Sitzung");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 2. Chat: nichts wandert beim Schreiben */
const stromMock = () => {
  const echt = window.fetch;
  window.__lauf = false;
  window.fetch = (u, o) => {
    const url = String(u);
    if (url.includes("/api/chat")) {
      const enc = new TextEncoder();
      const wort = "Eine Frage zu stellen heißt dem Modell einen Text zu geben den es Wort für Wort weiterschreibt".split(" ");
      window.__lauf = true;
      const body = new ReadableStream({ async start(c) {
        await new Promise((r) => setTimeout(r, 500));
        for (let i = 0; i < 60; i++) { c.enqueue(enc.encode(wort[i % wort.length] + " ⁣")); await new Promise((r) => setTimeout(r, 80)); }
        c.enqueue(enc.encode("⁣\n\n---\n60 Tokens in 5.0s (12.0 Tok/s), Temperatur 0.7")); window.__lauf = false; c.close();
      } });
      return Promise.resolve(new Response(body, { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } }));
    }
    if (url.includes("/api/stats")) {
      const d = { ram_mb: 2700, ram_max_mb: 7620, gpu_pct: 0, cpu_pct: 2, temp_c: 50, power_w: 5, frisch: true, modelle_geladen: ["llama3.2:3b"], warteschlange: { aktiv: window.__lauf ? 1 : 0, wartend: 0, parallel: 2 } };
      return Promise.resolve(new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json" } }));
    }
    return echt(u, o);
  };
  window.__cls = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
};
for (const [b, hh, touch] of [[390, 844, true], [1280, 800, false]]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: hh, touch });
  const { page } = t;
  await page.addInitScript(stromMock);
  await page.goto(URL_LABOR + "/chat", { waitUntil: "load" });
  await page.waitForSelector("#chat-eingabe");
  await page.waitForTimeout(1800);
  await page.evaluate(() => { window.__cls = 0; });
  await page.fill("#chat-eingabe", "Was ist eine Frage?");
  await page.keyboard.press("Enter");
  const ys = [];
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(500);
    ys.push(await page.evaluate(() => { const bt = [...document.querySelectorAll(".eingabe button")].find((x) => !x.hidden && /Stopp/.test(x.textContent)); return bt ? Math.round(bt.getBoundingClientRect().top + window.scrollY) : null; }));
  }
  const gesehen = ys.filter((y) => y != null);
  pruefe(gesehen.length >= 5 && Math.max(...gesehen) - Math.min(...gesehen) <= 2, `${b} px: Stopp-Knopf bleibt beim Schreiben an derselben Stelle (${[...new Set(gesehen)].join(", ")})`);
  await page.waitForFunction(() => document.querySelector(".msg.ki .meta") && /Tokens/.test(document.querySelector(".msg.ki .meta").textContent), null, { timeout: 15000 });
  await page.waitForTimeout(2200);
  const cls = await page.evaluate(() => window.__cls);
  pruefe(cls < 0.1, `${b} px: Layoutverschiebung beim Antworten ${cls.toFixed(3)} (Grenze 0,1; vorher 0,22 am Handy)`);
  const chip = norm(await page.textContent(".d-modell .chip"));
  pruefe(!/rechnet gerade/.test(chip), `${b} px: Status-Chip nach der Antwort ohne „rechnet gerade“: ${chip}`);
  const ab = await page.evaluate(() => { const c = document.querySelector(".vorschlaege").getBoundingClientRect(), m = document.querySelector(".d-modell").getBoundingClientRect(); return Math.round(m.top - c.bottom); });
  pruefe(ab >= 16, `${b} px: Modellzeile ${ab} px unter den Beispielfragen (vorher 15)`);
  pruefe(t.fehler.length === 0, `${b} px: keine Konsolenfehler ` + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 3. Pfadbalken und Abschluss */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/karte?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector(".pfad-balken");
  const s1 = await page.evaluate(() => ({ seg: document.querySelectorAll(".pfad-balken .seg").length, gesehen: document.querySelectorAll(".pfad-balken .seg.gesehen").length, hier: [...document.querySelectorAll(".pfad-balken .seg")].findIndex((e) => e.classList.contains("hier")),
    wert: document.querySelector(".pfad-balken .pf-balken").getAttribute("aria-valuenow"), name: getComputedStyle(document.querySelector(".pfad-balken .pfad-name")).display }));
  pruefe(s1.seg === 3 && s1.gesehen === 0 && s1.hier === 0 && s1.wert === "0", `Schritt 1: drei Segmente, nichts grün, Position neutral markiert (${JSON.stringify(s1)})`);
  pruefe(s1.name === "none", "Pfadname steht nicht doppelt (nur im Kicker)");
  await t.schliessen();
}
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page, kontext } = t;
  await kontext.addInitScript(() => { try { if (!sessionStorage.getItem("kl-gelesen")) sessionStorage.setItem("kl-gelesen", JSON.stringify(["karte"])); } catch (e) { /* egal */ } });
  await page.goto(URL_LABOR + "/business?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector(".kapitel-ende");
  const bal = await page.evaluate(() => ({ gesehen: document.querySelectorAll(".pfad-balken .seg.gesehen").length, text: document.querySelector(".kapitel-ende h2").textContent.trim(), offen: document.querySelector(".kapitel-ende-offen").textContent.trim() }));
  pruefe(bal.gesehen === 1, "Schritt 3 mit einem angesehenen Schritt: ein grünes Segment, nicht 100 Prozent (" + bal.gesehen + ")");
  pruefe(bal.text === "Ende des Pfades" && /2 Schritte sind noch offen/.test(bal.offen), `Abschluss-Titel am echten Stand: „${bal.text}“, ${bal.offen}`);
  // Sprung ans Ende zählt erst nach der Verweildauer (5 s ab Öffnen)
  await page.evaluate(() => document.querySelector(".kapitel-ende").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(800);
  pruefe(await page.evaluate(() => !window.KL.gelesen("business")), "Sprung ans Seitenende: noch nicht angesehen (vor Ablauf der Verweildauer)");
  await page.waitForFunction(() => window.KL.gelesen("business"), null, { timeout: 9000 });
  pruefe(true, "Abschluss-Block erreicht und Verweildauer vorbei: Schritt zählt");
  const nach = await page.evaluate(() => ({ gesehen: document.querySelectorAll(".pfad-balken .seg.gesehen").length, text: document.querySelector(".kapitel-ende h2").textContent.trim(), stand: document.querySelector(".schritt-stand").textContent }));
  pruefe(nach.gesehen === 2 && nach.text === "Ende des Pfades" && /2 von 3 Schritten angesehen/.test(nach.stand), `Balken, Titel und Zähler stimmen überein (${JSON.stringify(nach)})`);
  await t.schliessen();
}
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page, kontext } = t;
  await kontext.addInitScript(() => { try { if (!sessionStorage.getItem("kl-gelesen")) sessionStorage.setItem("kl-gelesen", JSON.stringify(["karte", "chat"])); } catch (e) { /* egal */ } });
  await page.goto(URL_LABOR + "/business?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector(".kapitel-ende");
  await page.evaluate(() => document.querySelector(".kapitel-ende").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => /Alle Schritte gelesen/.test(document.querySelector(".kapitel-ende h2").textContent), null, { timeout: 9000 });
  pruefe(true, "Alle drei Schritte angesehen: „Alle Schritte gelesen“ erst jetzt");
  await t.schliessen();
}

/* ---- 4. Merken: Ja ohne Layoutsprung */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/chat?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector(".merken-streifen button");
  await page.waitForTimeout(900);                                     // die Eingangsanimation der Seite (8 px) ist vorbei
  const h1 = () => page.evaluate(() => Math.round(document.querySelector("#inhalt h1").getBoundingClientRect().top));
  const vor = await h1();
  await page.click('.merken-streifen [data-merken="ja"]');
  await page.waitForTimeout(150);
  const gleich = await h1();
  const fokus = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest(".merken-streifen")));
  await page.waitForTimeout(4600);
  const spaet = await h1();
  pruefe(vor === gleich && vor === spaet, `Überschrift springt nicht (y ${vor} > ${gleich} > ${spaet}, vorher 226 > 200 > 166)`);
  pruefe(fokus, "Fokus bleibt im Streifen (nicht auf body)");
  pruefe(/Gemerkt/.test(norm(await page.textContent(".merken-streifen"))), "Bestätigung bleibt sichtbar: " + norm(await page.textContent(".merken-streifen")));
  await t.schliessen();
}

/* ---- 5. Anrede und Sprache */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 900 });
  const { page } = t;
  await page.goto(URL_LABOR + "/business?pfad=neu-hier", { waitUntil: "load" });
  await page.waitForSelector(".pfad-balken");
  const nav = await page.evaluate(() => document.querySelector("#seite, body").innerText);
  pruefe(/Für dich/.test(nav) && !/Für Sie/.test(nav), "Ohne Rolle im Pfad „Neu hier“ bleibt die Anrede Du (Seitenleiste „Für dich“)");
  const du = await page.evaluate(() => window.KL.anredeSeite ? window.KL.anredeSeite("du", "sie") : null);
  pruefe(du === "du", "anredeSeite liefert Du im Pfad (" + du + ")");
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.evaluate(() => window.KL.willkommen.oeffnen({ aendern: true }));
  await page.waitForSelector("dialog.wk[open]");
  await page.waitForFunction(() => /Tab schließen/.test(document.querySelector("dialog.wk").textContent), null, { timeout: 4000 }).catch(() => {});
  const dtext = norm(await page.textContent("dialog.wk"));
  pruefe(/wenn Sie den Tab schließen/.test(dtext) && !/Sie den Tab schließt/.test(dtext), "Rolle ändern (Sie): „wenn Sie den Tab schließen“: " + (dtext.match(/Die Rolle gilt[^.]*\.[^.]*\./) || [""])[0]);
  await page.keyboard.press("Escape");
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector(".rollen-lead");
  pruefe(norm(await page.textContent(".rollen-lead small")) === "Die Rolle gilt in diesem Tab.", "Rollensatz ehrlich: " + norm(await page.textContent(".rollen-lead small")));
  await page.goto(URL_LABOR + "/?weg=beruf", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  const k = await page.evaluate(() => ({ knopf: document.querySelector("#mein-pfad .pfad-start small").textContent, zahl: document.querySelector("#mein-pfad h2 small").textContent }));
  const n1 = (k.knopf.match(/Schritt 1 von (\d+)/) || [])[1], n2 = (k.zahl.match(/0 von (\d+) Schritt/) || [])[1];
  pruefe(n1 && n1 === n2, `Startkarte und „Mein Pfad“ zählen gleich: „${norm(k.knopf)}“ / „${norm(k.zahl)}“`);
  await page.goto(URL_LABOR + "/?weg=schule", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.waitForTimeout(300);
  const kopf = await page.evaluate(() => ({ h1: document.querySelector("#inhalt h1").textContent.trim(), leiste: document.querySelector(".leiste-titel").textContent.trim(), tab: document.title }));
  pruefe(kopf.h1 === kopf.leiste && kopf.tab.startsWith(kopf.h1), `Kopfleiste, Tab und Überschrift gleich: „${kopf.h1}“ / „${kopf.leiste}“`);
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? `\n${schlecht} Fehler` : "\nalles ok");
