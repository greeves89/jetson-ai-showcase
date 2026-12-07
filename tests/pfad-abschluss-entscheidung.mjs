// node tests/pfad-abschluss-entscheidung.mjs: Pfade, Abschlusskarte und Entscheidungshilfe (Entscheidung 07.12.2026).
//   1. "Neu hier" ist ein echter Lernpfad (id neu-hier): Knopf "Hier anfangen" und jeder Link tragen ?pfad=neu-hier, Balken "Schritt n von 3", Weiter, Abschlussseite.
//   2. Abschlusskarte am Lektionsende: erst offen, mit sichtbarem Seitenende "Schritt 1 angesehen" (nächster Schritt mit Titel und Zeit; "ausprobiert" erst nach Bedienen des Labors), Zähler im Menü sofort,
//      Rücknahme über "Mein Pfad"; auch Weiter ohne Scrollen hakt ab.
//   3. Betriebspfad: "Ihre Entscheidung" ist Schritt 5 ("0 von 5"), kein doppeltes Ziel auf der Abschlussseite.
//   4. Entscheidungshilfe: Empfehlung läuft mit den Haken (6 = Starten, 4 bis 5 = Nachbessern mit offenen Fragen als Aufgaben, unter 4 = Lassen oder später),
//      Merkblatt mit diesem Stand (print gestubbt, nichts wird gesendet).
//   5. Startseite ohne Rolle: Block "Alle Pfade und Bereiche" in Pfade (höchstens vier Einstiegspfade) und Bibliothek (zugeklappt, mit Seitenzahl), Stufenpfade nicht mehr oben.
//   Mit LABOR_URL=http://localhost:8765 gegen einen Static-Server oder gegen die Labor-Adresse.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const zumEnde = async (page) => { await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(300); };

/* ---- 1 und 2. Neu hier als Pfad, Abschlusskarte */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#einstiege");
  const href = await page.getAttribute("#einstiege a:has-text('Hier anfangen')", "href");
  pruefe(href === "/karte?pfad=neu-hier", "Hier anfangen führt in den Pfad: " + href);
  const pf = await page.evaluate(() => window.KL.INHALT.lernpfade.find((p) => p.id === "neu-hier"));
  pruefe(pf && pf.seiten.join() === "karte,chat,business", "Lernpfad neu-hier mit karte, chat, business");
  await page.click("#einstiege a:has-text('Hier anfangen')");
  await page.waitForSelector(".pfad-leiste a");
  pruefe(/Schritt 1 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Balken: " + norm(await page.textContent(".pfad-balken")));
  pruefe(/^Weiter: .+Schritt 2 von 3/.test(norm(await page.textContent(".pfad-leiste a"))), "Weiter nennt Titel und Schritt 2 von 3");
  pruefe(await page.evaluate(() => document.querySelector(".schritt-karte")?.dataset.erledigt === "0"), "Am Seitenanfang ist der Schritt noch offen");
  await zumEnde(page);
  await page.waitForFunction(() => document.querySelector(".schritt-karte")?.dataset.erledigt === "1", null, { timeout: 5000 });
  const k = norm(await page.textContent(".schritt-karte"));
  pruefe(/^Schritt 1 angesehen1 von 3 Schritten angesehen, davon 0 ausprobiert im PfadAls Nächstes: .+, (ca\.|rund) \d+ Min/.test(k), "Abschlusskarte: " + k);
  pruefe(await page.evaluate(() => window.KL.gelesen("karte")), "Schritt gilt als gelesen");
  pruefe(await page.evaluate(() => [...document.querySelectorAll("#seite .gr-zahl")].some((e) => !e.hidden && /^1 von \d+$/.test(e.textContent.trim()))), "Zähler im Menü: 1 von n, sofort");
  pruefe(!(await page.locator("#inhalt").textContent()).includes("Danach in Grundlagen") || await page.evaluate(() => !!document.querySelector("details.mehr-seiten:not([open])")), "Der Bereichs-Verweis 'Danach in Grundlagen' liegt zugeklappt unter Mehr Seiten, nicht neben dem Pfad");
  // Weiter ohne das Seitenende zu sehen: der Schritt wird mit dem Klick erledigt
  await page.click(".pfad-leiste a");
  await page.waitForFunction(() => location.pathname === "/chat");
  pruefe(/pfad=neu-hier/.test(page.url()) && /Schritt 2 von 3/.test(norm(await page.textContent(".pfad-balken"))), "Schritt 2 im Pfad: " + page.url());
  // Schritt 2 ist das Chat-Labor: Eingabe tippen zählt als ausprobiert (Senden ist dafür nicht nötig)
  await page.fill("#chat-eingabe", "Was ist ein Token?");
  await zumEnde(page);
  await page.waitForFunction(() => document.querySelector(".schritt-karte")?.dataset.ausprobiert === "1", null, { timeout: 5000 });
  pruefe(/^Schritt 2 ausprobiert2 von 3 Schritten angesehen, davon 1 ausprobiert/.test(norm(await page.textContent(".schritt-karte"))), "Chat-Schritt nach Bedienen des Labors: 'ausprobiert': " + norm(await page.textContent(".schritt-karte")));
  await page.evaluate(() => document.querySelector(".pfad-leiste a").click());
  await page.waitForFunction(() => location.pathname === "/business");
  pruefe(/Schritt 3 von 3/.test(norm(await page.textContent(".pfad-balken"))) && await page.evaluate(() => window.KL.gelesen("chat")), "Schritt 3 von 3; Schritt 2 wurde mit Weiter ohne Scrollen erledigt");
  await page.evaluate(() => document.querySelector(".pfad-leiste a").click());
  await page.waitForFunction(() => location.pathname === "/pfad-geschafft");
  await page.waitForSelector("#inhalt h1");
  pruefe(/Geschafft/.test(await page.textContent("#inhalt h1")) && /3 von 3 Schritten angesehen, davon 1 ausprobiert/.test(norm(await page.textContent("#inhalt"))) && !/abgehakt/.test(await page.textContent("#inhalt")), "Abschlussseite: Geschafft, 3 von 3 angesehen, davon 1 ausprobiert (nicht 'abgehakt')");
  pruefe(/Nächster Pfad: Verstehen/.test(norm(await page.textContent("a[data-ziel=weiter]"))), "Weg danach: Folgepfad Verstehen");
  // Rücknahme über Mein Pfad (Rolle erwachsene hat einen Rollenpfad, dort bleibt das Zurücknehmen)
  await page.goto(URL_LABOR + "/?weg=erwachsene", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  pruefe(await page.locator("#mein-pfad .pfad-haken-knopf").count() > 0, "Mein Pfad: Haken sind Knöpfe zum Zurücknehmen");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 3. Betriebspfad mit Entscheidung als Schritt 5 */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/?weg=beruf", { waitUntil: "load" });
  await page.waitForSelector("#mein-pfad");
  pruefe(/0 von 5/.test(norm(await page.textContent("#mein-pfad h2"))), "Mein Pfad: 0 von 5: " + norm(await page.textContent("#mein-pfad h2")));
  const ids = await page.$$eval("#mein-pfad .pfad-seiten a", (a) => a.map((x) => x.getAttribute("href").split("?")[0]));
  pruefe(ids.length === 5 && ids[4] === "/betrieb-entscheidung", "Schritt 5 ist Ihre Entscheidung: " + ids.join(" "));
  pruefe(await page.evaluate(() => !JSON.stringify(window.KL.INHALT.pfadAbschluss.beruf).includes("ziel")), "Abschlussseite des Betriebspfads hat kein zweites Ziel mehr");
  pruefe(await page.locator("#entscheider").count() === 0, "kein zweiter Block 'in 15 Minuten' neben Mein Pfad");
  pruefe(!/Minuten/.test(await page.evaluate(() => window.KL.INHALT.lernpfade.find((p) => p.id === "beruf").name)), "Pfadname trägt keine Minuten");
  await t.schliessen();
}

/* ---- 4. Entscheidungshilfe */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  const gesendet = [];
  page.on("request", (r) => { if (r.method() !== "GET" && !/\/api\/(stats|chat)/.test(r.url())) gesendet.push(r.method() + " " + r.url()); });
  await page.goto(URL_LABOR + "/betrieb-entscheidung", { waitUntil: "load" });
  await page.waitForSelector('[data-testid="entscheidung"]');
  const karte = page.locator('[data-testid="entscheidung"]');
  const boxen = page.locator('[data-testid="checkliste"] label');
  const titel = async () => norm(await karte.locator(".pg-ent-titel").textContent());
  const aufgaben = async () => karte.locator(".pg-ent-aufgaben li").allTextContents();
  pruefe(/erscheint hier|Haken Sie ab/.test(await titel() + norm(await karte.textContent())) && (await aufgaben()).length === 0, "ohne Haken: keine Empfehlung, keine Aufgabenliste");
  let haken = 0;
  const setze = async (n) => { for (let i = haken; i < n; i++) await boxen.nth(i).click(); haken = n; await page.waitForTimeout(150); };
  await setze(3);
  pruefe(await titel() === "Lassen oder später" && (await aufgaben()).length === 3 && await karte.getAttribute("data-stufe") === "lassen", "3 von 6: Lassen oder später, drei Aufgaben");
  await setze(4);
  pruefe(await titel() === "Nachbessern, dann starten" && (await aufgaben()).length === 2, "4 von 6: Nachbessern, zwei Aufgaben (Grenze 4)");
  await setze(5);
  const a5 = await aufgaben();
  pruefe(await titel() === "Nachbessern, dann starten" && a5.length === 1 && /Frage 6/.test(a5[0]) && /Pilot/.test(a5[0]), "5 von 6: Nachbessern, offene Frage 6 als Aufgabe: " + norm(a5[0]));
  pruefe(/5 von 6 Fragen geklärt/.test(norm(await page.textContent(".pg-notiz[role=status]"))), "Zähler bleibt: 5 von 6 Fragen geklärt");
  await setze(6);
  pruefe(await titel() === "Starten, mit einem kleinen Pilot" && (await aufgaben()).length === 0 && await karte.locator(".pg-ent-regel li.aktiv").count() === 1, "6 von 6: Starten, keine Aufgaben, Regel markiert die Stufe");
  pruefe(!/null|undefined/.test(await karte.textContent()), "Karte zeigt keinen Platzhaltertext (null, undefined)");
  await boxen.nth(2).click();
  pruefe(await titel() === "Nachbessern, dann starten" && /Frage 3/.test((await aufgaben())[0]), "Haken zurücknehmen: Empfehlung läuft mit (Frage 3 offen)");
  pruefe(/Alle 6 Fragen geklärt: Starten/.test(await page.evaluate(() => window.KL.INHALT.seiten["betrieb-entscheidung"].checkliste.ergebnis.regel)), "Regel ist dokumentiert (content-betrieb.js)");
  // Merkblatt mit dem Stand: print gestubbt
  await page.evaluate(() => { window.__gedruckt = null; window.print = () => { const b = document.getElementById("druck-entscheidung"); window.__gedruckt = b ? b.innerText : "kein Block"; window.dispatchEvent(new Event("afterprint")); }; });
  await page.click('[data-aktion=merkblatt]');
  const blatt = norm(await page.evaluate(() => window.__gedruckt));
  pruefe(/Nachbessern, dann starten/.test(blatt) && /5 von 6 Fragen geklärt/.test(blatt) && /Frage 3/.test(blatt) && /Notizen/.test(blatt) && /nur aus diesem Browser/.test(blatt), "Merkblatt enthält Empfehlung, Stand, Aufgabe und Notizfeld: " + blatt.slice(0, 120));
  pruefe(await page.locator("#druck-entscheidung").count() === 0 && await page.evaluate(() => !document.documentElement.classList.contains("druck-entscheidung")), "nach dem Druck ist der Druckblock wieder entfernt");
  pruefe(gesendet.length === 0, "nichts wird gesendet" + (gesendet.length ? ": " + gesendet.join(", ") : ""));
  // Handy: keine Überläufe
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Handy 390 px: nichts läuft seitlich über");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}

/* ---- 5. Startseite ohne Rolle: Pfade und Bibliothek */
{
  const t = await starte({ kamera: false, dunkel: false });
  const { page } = t;
  await page.goto(URL_LABOR + "/", { waitUntil: "load" });
  await page.waitForSelector("#weitere");
  await page.evaluate(() => { document.querySelector("#weitere").open = true; });
  const m = await page.evaluate(() => {
    const inn = document.querySelector("#weitere .weitere-in");
    const zu = (a) => { let d = a.closest("details"); while (d) { if (!d.open && !d.querySelector(":scope > summary").contains(a)) return true; d = d.parentElement.closest("details"); } return false; };
    const sichtbar = [...inn.querySelectorAll("a")].filter((a) => !zu(a));
    return { hoehe: Math.round(inn.getBoundingClientRect().height), sichtbar: sichtbar.length,
      einstieg: [...document.querySelectorAll("#lernpfade > .karten .pfad-karte")].map((k) => k.dataset.pfad),
      stufenOben: document.querySelectorAll("#lernpfade > .karten .pfad-karte[data-pfad=verstehen], #lernpfade > .karten .pfad-karte[data-pfad=anwenden]").length,
      weiterOffen: document.querySelector("#pfade-rollen").open, bibOffen: document.querySelector("#bibliothek").open, bib: document.querySelector("#bibliothek > summary").textContent.replace(/\s+/g, " ").trim(),
      rollenKacheln: document.querySelectorAll("#weitere .weg-kachel").length };
  });
  console.log("INFO Block Alle Pfade und Bereiche aufgeklappt: " + m.hoehe + " px, " + m.sichtbar + " sichtbare Links");
  pruefe(m.einstieg.length <= 4 && m.einstieg.includes("neu-hier"), "Pfade: höchstens vier Einstiegspfade: " + m.einstieg.join(", "));
  pruefe(m.stufenOben === 0 && !m.weiterOffen, "Stufenpfade stehen nicht oben, 'Alle Pfade' ist zugeklappt");
  pruefe(!m.bibOffen && /\d+ Bereiche, \d+ Seiten/.test(m.bib), "Bibliothek zugeklappt mit Seitenzahl: " + m.bib);
  pruefe(m.rollenKacheln === 0, "keine zweite Rollenauswahl im Block");
  pruefe(m.sichtbar < 25, "weniger sichtbare Links als vorher (25): " + m.sichtbar);
  pruefe(m.hoehe < 1500, "aufgeklappter Block deutlich kürzer als vorher (3392 px): " + m.hoehe + " px");
  // Stufenpfade bleiben erreichbar: Suche und aufgeklappte Liste
  await page.evaluate(() => { document.querySelector("#pfade-rollen").open = true; });
  pruefe(await page.locator("#pfade-rollen .pfad-karte[data-pfad=verstehen]").isVisible(), "Stufenpfad Verstehen ist unter 'Alle Pfade' erreichbar");
  pruefe(t.fehler.length === 0, "keine Konsolenfehler " + t.fehler.join("; "));
  await t.schliessen();
}
console.log(schlecht ? schlecht + " FEHLER" : "alles OK");
