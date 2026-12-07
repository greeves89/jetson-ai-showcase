// node tests/lehrkraft-seite.mjs: Handreichung /schule-lehrkraefte: startet mit "Kurz lesen", Knopf "Alles aufklappen", gut gegliedert.
//   Vorgabe: Start mit "Kurz lesen" (kein Sonderstandard), Knopf "Alles aufklappen/zuklappen" am Inhaltsverzeichnis (aria-expanded, mind. 44 px), Inhaltsübersicht oben mit Sprungmarken,
//   lange Teile in Klappbereichen, höchstens ein Primärknopf je Abschnitt (Dateien als Textlinks/sekundär).
//   Mit LABOR_URL=http://localhost:<port> oder gegen die Labor-Adresse (dann LOKAL_STATIC=1). Ausgabe der Messwerte: AUSGABE=<Ordner> für Bilder.
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const OUT = process.env.AUSGABE || "tests/ausgabe";

for (const [breite, hoehe, name] of [[1440, 900, "Desktop"], [390, 844, "Handy"]]) {
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false, breite, hoehe });
  const { page } = t;
  await page.goto(URL_LABOR + "/schule-lehrkraefte", { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1");
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => {
    const vp = innerHeight;
    const prim = [...document.querySelectorAll("#inhalt .btn.primary, #inhalt a.primary")].filter((e) => e.getClientRects().length);
    const proAbschnitt = [...document.querySelectorAll("#inhalt section.abschnitt")].map((s) => [...s.querySelectorAll(".btn.primary")].filter((e) => e.getClientRects().length).length);
    const toc = document.querySelector("#inhalt .sprung-block");
    const ak = document.querySelector("#inhalt .alles-auf");
    const mehr = [...document.querySelectorAll("#inhalt details.mehr:not(.immer-offen)")];
    const akBox = ak ? ak.getBoundingClientRect() : { width: 0, height: 0 };
    const tocBox = toc ? toc.getBoundingClientRect() : null;
    return { akDa: !!ak, akExp: ak && ak.getAttribute("aria-expanded"), akText: ak && ak.textContent.trim(), akB: akBox.width, akH: akBox.height, mehrAnz: mehr.length, mehrOffen: mehr.filter((d) => d.open).length,
      akNachToc: !!(ak && toc && (toc.compareDocumentPosition(ak) & Node.DOCUMENT_POSITION_FOLLOWING)), hoehe: document.documentElement.scrollHeight, bildschirme: document.documentElement.scrollHeight / vp, modus: document.documentElement.dataset.lesemodus,
      primaer: prim.length, maxJeAbschnitt: Math.max(0, ...proAbschnitt), toc: !!toc && toc.open, tocLinks: toc ? toc.querySelectorAll("a[href^='#']").length : 0,
      ziele: toc ? [...toc.querySelectorAll("a[href^='#']")].every((a) => document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))) : false,
      seitlich: document.documentElement.scrollWidth <= innerWidth };
  });
  console.log(`       ${name}: ${m.hoehe} px = ${m.bildschirme.toFixed(1)} Bildschirme, Modus ${m.modus}, Primärknöpfe sichtbar ${m.primaer}, Inhaltsübersicht ${m.tocLinks} Sprungmarken`);
  pruefe(m.modus === "kompakt", `${name}: startet im Modus "Kurz lesen" (Modus ${m.modus})`);
  pruefe(m.akDa && m.mehrAnz >= 3 && m.akNachToc && m.akExp === "false" && m.akText === "Alles aufklappen" && m.akH >= 44 && m.akB >= 44 && m.mehrOffen === 0, `${name}: Knopf "Alles aufklappen" unter dem Inhaltsverzeichnis, zu, 44 px (${m.mehrAnz} Teile, Text "${m.akText}", ${Math.round(m.akB)}x${Math.round(m.akH)})`);
  await page.click("#inhalt .alles-auf");
  const a = await page.evaluate(() => { const ak = document.querySelector("#inhalt .alles-auf"); const mehr = [...document.querySelectorAll("#inhalt details.mehr:not(.immer-offen)")]; return { exp: ak.getAttribute("aria-expanded"), text: ak.textContent.trim(), offen: mehr.filter((d) => d.open).length, n: mehr.length }; });
  pruefe(a.exp === "true" && a.text === "Alles zuklappen" && a.offen === a.n, `${name}: Klick öffnet alle ${a.n} Teile, aria-expanded true, Text "${a.text}"`);
  await page.click("#inhalt .alles-auf");
  const z = await page.evaluate(() => { const ak = document.querySelector("#inhalt .alles-auf"); return { exp: ak.getAttribute("aria-expanded"), text: ak.textContent.trim(), offen: [...document.querySelectorAll("#inhalt details.mehr:not(.immer-offen)")].filter((d) => d.open).length }; });
  pruefe(z.exp === "false" && z.text === "Alles aufklappen" && z.offen === 0, `${name}: zweiter Klick schließt alle wieder`);
  await page.evaluate(() => { document.querySelector("#inhalt details.mehr:not(.immer-offen)").open = true; });
  const e1 = await page.evaluate(() => document.querySelector("#inhalt .alles-auf").getAttribute("aria-expanded"));
  pruefe(e1 === "false", `${name}: einzelnes Öffnen lässt den Knopf auf "Alles aufklappen"`);
  await page.evaluate(() => { document.querySelector("#inhalt details.mehr:not(.immer-offen)").open = false; });
  pruefe(m.toc && m.tocLinks >= 8 && m.ziele, `${name}: Inhaltsübersicht oben mit Sprungmarken, alle Ziele vorhanden`);
  pruefe(m.maxJeAbschnitt <= 1 && m.primaer <= 2, `${name}: höchstens ein Primärknopf je Abschnitt (${m.primaer} sichtbar)`);
  pruefe(m.seitlich, `${name}: kein seitliches Scrollen`);
  await page.screenshot({ path: `${OUT}/lehrkraft-${name}.png`, fullPage: false });
  pruefe(t.fehler.length === 0, `${name}: Konsole sauber ${t.fehler.join("; ")}`);
  await t.schliessen();
}
// Eigene Wahl gilt: wer "Genau lesen" gemerkt hat, bekommt die Handreichung genau (Knopf dann ausgeblendet); "Kurz lesen" bleibt kurz
{
  const t0 = await starte({ kamera: false, einwilligung: false, dunkel: false, breite: 1440, hoehe: 900 });
  await t0.kontext.addInitScript(() => { try { localStorage.setItem("kl-lesemodus", "ausfuehrlich"); } catch (e) { /* egal */ } });
  await t0.page.goto(URL_LABOR + "/schule-lehrkraefte", { waitUntil: "load" });
  await t0.page.waitForSelector("#inhalt h1");
  await t0.page.waitForTimeout(1500);
  const g = await t0.page.evaluate(() => ({ modus: document.documentElement.dataset.lesemodus, knopf: !!document.querySelector("#inhalt .alles-auf") && document.querySelector("#inhalt .alles-auf").getClientRects().length > 0 }));
  pruefe(g.modus === "ausfuehrlich" && !g.knopf, `Gemerkte Wahl "Genau lesen" gilt, Knopf ausgeblendet (Modus ${g.modus}, Knopf sichtbar ${g.knopf})`);
  await t0.schliessen();
}
{
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false, breite: 1440, hoehe: 900 });
  await t.kontext.addInitScript(() => { try { localStorage.setItem("kl-lesemodus", "kompakt"); } catch (e) { /* egal */ } });
  await t.page.goto(URL_LABOR + "/schule-lehrkraefte", { waitUntil: "load" });
  await t.page.waitForSelector("#inhalt h1");
  await t.page.waitForTimeout(800);
  const modus = await t.page.evaluate(() => document.documentElement.dataset.lesemodus);
  pruefe(modus === "kompakt", `Gemerkte Wahl "Kurz lesen" gilt vor dem Seitenstandard (Modus ${modus})`);
  await t.schliessen();
}
process.exit(schlecht ? 1 : 0);
