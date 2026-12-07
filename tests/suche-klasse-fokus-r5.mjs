// node tests/suche-klasse-fokus-r5.mjs: Bewertungsrunde 5 (Suche am Handy, Klassenmodus, Fokus, Kleinigkeiten).
//   LABOR_URL=http://127.0.0.1:<port> LOKAL_STATIC=1 node tests/suche-klasse-fokus-r5.mjs
//   Suche 390/320: flache Trefferliste ohne Gruppenköpfe, Bereich als einzeilige Marke, "N Treffer" in der Statusregion, mehr als 5 Treffer auf 844 px.
//   Escape im Menü: Fokus kehrt zum Menüknopf zurück. Klassenmodus: Skala als fünf gleiche Spalten (320 px), Adresse ohne Silbentrennung,
//   Ja/Nein ohne Buchstaben, Wand mit Leiste (Adresse + Code mindestens 40 px), CLS der Mitmach-Seite am Desktop, Fokus nach "Code nicht gefunden" und nach dem Abschicken.
//   Kleinigkeiten: Textfeld bei /tokens-sprachmodelle mindestens 16 px, Tabellen mit Scroll-Schatten, "Weiter" in Echt oder KI in Sicht, Fußzeile fluchtet mit der Spalte.
import { starte, oeffneSeite, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };

/* ---- 1. Suche am Handy */
for (const [b, h] of [[390, 844], [320, 640]]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: h, touch: true });
  const { page } = t;
  await oeffneSeite(page, "start");
  await page.click(".menueknopf");
  await page.fill("#nav-suche", "daten");
  await page.waitForTimeout(900);
  const r = await page.evaluate(() => {
    const sicht = (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.width > 0; };
    const treffer = [...document.querySelectorAll("#nav-liste a.nav")].filter(sicht);
    return {
      koepfe: [...document.querySelectorAll("#nav-liste .navkopf")].filter(sicht).length,
      n: treffer.length, imBild: treffer.filter((e) => e.getBoundingClientRect().bottom <= innerHeight).length,
      etikett: treffer.every((e) => { const x = e.querySelector(".such-bereich"); if (!x || !sicht(x)) return false; const cs = getComputedStyle(x); return cs.whiteSpace === "nowrap" && x.getBoundingClientRect().height < 30; }),
      status: (document.querySelector("#such-status") || {}).textContent, live: (document.querySelector("#such-status") || {}).getAttribute("aria-live"),
      breit: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  pruefe(r.koepfe === 0, `Suche ${b} px: keine Gruppenköpfe mit Pfeil und Gesamtzahl (${r.koepfe})`);
  pruefe(r.etikett, `Suche ${b} px: jeder Treffer trägt den Bereich als einzeilige Marke`);
  pruefe(r.status === r.n + " Treffer" && r.live === "polite", `Suche ${b} px: Statusregion sagt "${r.status}" an (sichtbare Treffer ${r.n}, aria-live ${r.live})`);
  if (b === 390) pruefe(r.imBild >= 6, `Suche 390 x 844: ${r.imBild} ganze Treffer im Bild (vorher 5 bis 6, ohne Auszug-Kürzung)`);
  pruefe(r.breit, `Suche ${b} px: kein seitlicher Überlauf`);
  await page.fill("#nav-suche", "zzzqqq");
  await page.waitForTimeout(900);
  pruefe(/Keine Treffer|Treffer/.test(await page.textContent("#such-status")), `Suche ${b} px: Statusregion meldet auch den Leerfall ("${(await page.textContent("#such-status")).trim()}")`);
  // Escape: Fokus zurück zum Menüknopf
  await page.fill("#nav-suche", "daten");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const f1 = await page.evaluate(() => ({ klasse: document.activeElement.className, zu: !document.body.classList.contains("menue-offen") }));
  pruefe(f1.zu && /menueknopf/.test(f1.klasse), `Escape im Suchfeld (${b} px): Menü zu, Fokus auf dem Menüknopf (${f1.klasse})`);
  if (b === 390) {
    await page.click(".menueknopf");
    await page.focus("#nav-liste a.nav");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    const f2 = await page.evaluate(() => ({ klasse: document.activeElement.className, zu: !document.body.classList.contains("menue-offen") }));
    pruefe(f2.zu && /menueknopf/.test(f2.klasse), `Escape mit Fokus in der Menüliste: Fokus auf dem Menüknopf (${f2.klasse})`);
    await page.screenshot({ path: "/tmp/claude-501/p/r5-menue.png" });
  }
  await t.schliessen();
}

/* ---- 2. Klassenmodus */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1440, hoehe: 900 });
  const lehrer = t.page;
  const kontext = await t.browser.newContext({ viewport: { width: 320, height: 640 }, ignoreHTTPSErrors: true, colorScheme: "light", hasTouch: true, isMobile: true });
  await kontext.addInitScript(() => { try { localStorage.setItem("kl-willkommen", "1"); } catch (e) { /* egal */ } });
  const s = await kontext.newPage();
  try {
    await oeffneSeite(lehrer, "klassenmodus");
    await lehrer.click(".kl-start-knopf");
    await lehrer.waitForSelector(".kl-code", { timeout: 15000 });
    const code = (await lehrer.locator(".kl-code-box .kl-code").first().innerText()).replace(/[\s-]/g, "");

    await oeffneSeite(s, "klasse-mitmachen");
    // falscher Code: Fehler, Fokus im Codefeld
    await s.fill("#kl-code", "ABC");
    await s.click(".kl-zeile-form button");
    await s.waitForSelector("#kl-code-fehler");
    pruefe(await s.evaluate(() => document.activeElement && document.activeElement.id === "kl-code"), "Code zu kurz: Fokus zurück im Codefeld");
    await s.fill("#kl-code", "ZZZZ-ZZZZ");
    await s.click(".kl-zeile-form button");
    await s.waitForTimeout(1500);
    pruefe(/nicht gefunden/.test(await s.textContent(".kl-fehler").catch(() => "")) && await s.evaluate(() => document.activeElement && document.activeElement.id === "kl-code"), "Unbekannter Code: \"Code nicht gefunden\" und Fokus zurück im Codefeld");
    await s.fill("#kl-code", code);
    await s.click(".kl-zeile-form button");
    await s.waitForSelector(".kl-ich b", { timeout: 15000 });

    // Skala
    await lehrer.click(".kl-art:has-text('Skala 1 bis 5')");
    await lehrer.click(".kl-form button:has-text('Starten')");
    await s.waitForSelector(".kl-skala-knopf", { timeout: 10000 });
    const sk = await s.evaluate(() => {
      const g = document.querySelector(".kl-skala").getBoundingClientRect();
      const k = [...document.querySelectorAll(".kl-skala-knopf")].map((e) => e.getBoundingClientRect());
      const inhalt = document.querySelector(".kl-schueler").getBoundingClientRect();
      return { spalten: getComputedStyle(document.querySelector(".kl-skala")).gridTemplateColumns.split(" ").length, rechts: Math.round(k[4].right), inhalt: Math.round(inhalt.right), g: Math.round(g.right),
        breiten: k.map((x) => Math.round(x.width)), hoch: Math.round(k[0].height), scroll: document.documentElement.scrollWidth <= innerWidth };
    });
    pruefe(sk.spalten === 5 && Math.max(...sk.breiten) - Math.min(...sk.breiten) <= 1, `Skala 320 px: fünf gleiche Spalten (${sk.breiten.join("/")} px)`);
    pruefe(sk.rechts <= sk.inhalt && sk.scroll, `Skala 320 px: Knopf 5 endet bei ${sk.rechts}, Inhalt bei ${sk.inhalt} (vorher 316 gegen 292)`);
    await s.screenshot({ path: "/tmp/claude-501/p/r5-skala.png" });
    await s.locator(".kl-skala-knopf").nth(2).click();
    await s.click(".kl-senden");
    await s.waitForSelector(".kl-meine-antwort", { timeout: 10000 });
    await s.waitForTimeout(300);
    pruefe(await s.evaluate(() => document.activeElement && document.activeElement.classList.contains("kl-meine-antwort") && document.activeElement.tabIndex === -1), "Nach \"Antwort abschicken\": Fokus auf der Überschrift \"Deine Antwort\"");

    // Ja oder Nein
    await lehrer.click("button:has-text('Aufgabe beenden'), button:has-text('Nächste Aufgabe')").catch(() => {});
    await lehrer.click(".kl-art:has-text('Ja oder Nein')").catch(() => {});
    await lehrer.click(".kl-form button:has-text('Starten')").catch(() => {});
    await s.waitForFunction(() => document.querySelectorAll(".kl-wahl-knopf").length === 2, null, { timeout: 10000 }).catch(() => {});
    const jn = await s.evaluate(() => ({ knoepfe: [...document.querySelectorAll(".kl-wahl-knopf")].map((b) => b.innerText.replace(/\s+/g, " ").trim()), buchst: document.querySelectorAll(".kl-buchst").length, aufgabe: document.querySelector(".kl-aufgabe").innerText.replace(/\s+/g, " ") }));
    pruefe(jn.knoepfe.join("|") === "Ja|Nein" && jn.buchst === 0 && !/\bA\b.*\bB\b/.test(jn.aufgabe), `Ja/Nein: Knöpfe "${jn.knoepfe.join(" | ")}" ohne Buchstaben, Aufgabe "${jn.aufgabe.slice(0, 40)}"`);
    await s.locator(".kl-wahl-knopf").nth(1).click();
    await s.click(".kl-senden");
    await s.waitForSelector(".kl-meine-antwort", { timeout: 10000 });
    pruefe((await s.textContent(".kl-meine-antwort")) === "Deine Antwort: Nein", `Ja/Nein: Überschrift "${await s.textContent(".kl-meine-antwort")}" (ohne Buchstaben)`);
    const lj = await lehrer.evaluate(() => document.querySelector(".kl-laufend") ? document.querySelector(".kl-laufend").innerText.replace(/\s+/g, " ") : "");
    pruefe(!/A\.\s*Ja|B\.\s*Nein/.test(lj), "Lehrkraft: keine Liste \"A Ja / B Nein\"");

    // Adresse
    const adr = await lehrer.evaluate(() => { const e = document.querySelector(".kl-adresse"); if (!e) return null; const cs = getComputedStyle(e); return { h: cs.hyphens, w: cs.overflowWrap }; });
    pruefe(adr && adr.h === "none" && adr.w === "anywhere", `Adresse: hyphens ${adr && adr.h}, overflow-wrap ${adr && adr.w}`);

    // Wand mit laufender Aufgabe
    const [wand] = await Promise.all([lehrer.context().waitForEvent("page"), lehrer.click("button:has-text('Wand öffnen')")]);
    await wand.waitForSelector(".kl-wand", { timeout: 15000 });
    await wand.setViewportSize({ width: 1280, height: 720 });
    await wand.waitForSelector(".kl-wand-leiste", { timeout: 10000 });
    const w = await wand.evaluate(() => { const c = document.querySelector(".kl-wand-leiste .kl-code"); const l = document.querySelector(".kl-wand-leiste"); return { fs: parseFloat(getComputedStyle(c).fontSize), text: l.innerText.replace(/\s+/g, " "), anrede: document.querySelector(".kl-wand").dataset.anrede, adr: getComputedStyle(l.querySelector(".kl-adresse")).hyphens, h: Math.round(l.getBoundingClientRect().height), url: location.href }; });
    pruefe(w.fs >= 40, `Wand mit laufender Aufgabe: Leiste mit Code in ${w.fs} px (mindestens 40; vorher 20), ${w.h} px hoch: "${w.text.slice(0, 80)}"`);
    pruefe(/klasse-mitmachen/.test(w.text) && w.anrede === "aus" && !w.url.includes(code), "Wand: Adresse in der Leiste, data-anrede bleibt \"aus\", Code nie in der Adresse");
    await wand.screenshot({ path: "/tmp/claude-501/p/r5-wand.png" });
    await wand.setViewportSize({ width: 390, height: 844 });
    await wand.waitForTimeout(300);
    const w2 = await wand.evaluate(() => { const c = document.querySelector(".kl-wand-leiste .kl-code").getBoundingClientRect(); return { rechts: Math.round(c.right), fenster: innerWidth, fs: parseFloat(getComputedStyle(document.querySelector(".kl-wand-leiste .kl-code")).fontSize) }; });
    pruefe(w2.rechts <= w2.fenster, `Wand 390 px: Code bleibt im Bild (${w2.rechts} von ${w2.fenster}, ${w2.fs} px)`);
    await lehrer.click("button:has-text('Sitzung beenden und löschen')"); await lehrer.click("button:has-text('Wirklich löschen')").catch(() => {});
  } finally {
    await t.schliessen();
  }
}

/* ---- 3. Mitmach-Seite am Desktop: kein Layoutsprung durch die verschwindende Seitenleiste */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1440, hoehe: 900 });
  await t.kontext.addInitScript(() => {
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch (e) { /* ohne */ }
  });
  const roh = await (await t.page.request.get(URL_LABOR + "/klasse-mitmachen")).text();
  pruefe(/<body class="fokus-klasse-mitmachen">/.test(roh), "Server-HTML von /klasse-mitmachen trägt die Fokus-Klasse schon am body (vor dem ersten Bild)");
  const roh2 = await (await t.page.request.get(URL_LABOR + "/chat")).text();
  pruefe(/<body>/.test(roh2) && !/fokus-klasse/.test(roh2), "Andere Seiten: body ohne Fokus-Klasse");
  for (const id of ["klasse-mitmachen", "klasse-wand"]) {
    await t.page.goto(URL_LABOR + "/" + id, { waitUntil: "load" });
    await t.page.waitForSelector(".kl", { timeout: 15000 });
    await t.page.waitForTimeout(1500);
    const cls = await t.page.evaluate(() => window.__cls);
    pruefe(cls < 0.1, `/${id} Desktop: CLS ${cls.toFixed(3)} (vorher 1,02)`);
  }
  await t.schliessen();
}

/* ---- 4. Kleinigkeiten */
{
  const t = await starte({ kamera: false, dunkel: false, breite: 390, hoehe: 844, touch: true });
  const { page } = t;
  await oeffneSeite(page, "tokens-sprachmodelle");
  const fs = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("textarea.sp-feld")).fontSize));
  pruefe(fs >= 16, `/tokens-sprachmodelle: Textfeld ${fs} px (mindestens 16, sonst zoomt iOS)`);
  const tab = await page.evaluate(() => { const w = [...document.querySelectorAll(".tabelle-wrap")].find((e) => e.scrollWidth > e.clientWidth + 4); if (!w) return null; const bg = getComputedStyle(w).backgroundImage; return { n: (bg.match(/gradient/g) || []).length, att: getComputedStyle(w).backgroundAttachment }; });
  pruefe(tab && tab.n >= 4 && /local/.test(tab.att) && /scroll/.test(tab.att), `Tabelle mit Querlauf (390 px): Schatten an den Rändern als Scroll-Hinweis (${tab ? tab.n + " Verläufe, " + tab.att : "keine Tabelle gefunden"})`);
  const fuss = await page.evaluate(() => { const a = document.querySelector("#inhalt > *").getBoundingClientRect(), c = document.querySelector(".fuss > *").getBoundingClientRect(); return [Math.round(a.left), Math.round(c.left)]; });
  pruefe(fuss[0] === fuss[1], `Fußzeile fluchtet am Handy mit der Spalte (${fuss.join(" gegen ")})`);
  await t.schliessen();
}
{
  const t = await starte({ kamera: false, dunkel: false, breite: 1280, hoehe: 768 });
  const { page } = t;
  await oeffneSeite(page, "echt-oder-ki");
  await page.locator(".eok-wahl").first().scrollIntoViewIfNeeded();
  await page.locator(".eok-wahl").first().click();
  await page.waitForSelector(".eok-weiter");
  await page.waitForTimeout(700);
  const w = await page.evaluate(() => { const r = document.querySelector(".eok-weiter").getBoundingClientRect(); return { unten: Math.round(r.bottom), hoehe: innerHeight, fokus: document.activeElement.className }; });
  pruefe(w.unten <= w.hoehe, `Echt oder KI: "Weiter" nach der Auflösung in Sicht (unten ${w.unten} von ${w.hoehe}, Fokus ${w.fokus})`);
  await t.schliessen();
}
for (const [b, id] of [[1440, "datenschutz-alltag"], [320, "datenschutz-alltag"]]) {
  const t = await starte({ kamera: false, dunkel: false, breite: b, hoehe: 800 });
  await oeffneSeite(t.page, id);
  const fuss = await t.page.evaluate(() => { const a = document.querySelector("#inhalt > *").getBoundingClientRect(), c = document.querySelector(".fuss > *").getBoundingClientRect(); return [Math.round(a.left), Math.round(c.left)]; });
  pruefe(fuss[0] === fuss[1], `Fußzeile fluchtet bei ${b} px (${fuss.join(" gegen ")})`);
  await t.schliessen();
}
console.log(schlecht ? "\n" + schlecht + " Prüfung(en) fehlgeschlagen" : "\nalles in Ordnung");
