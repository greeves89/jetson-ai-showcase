// node tests/lehrkraft-seite.mjs: Handreichung /schule-lehrkraefte: Standard "Genau lesen", gut gegliedert.
//   Vorgabe: Standard "Genau lesen" (ohne eigene Wahl; eine gemerkte eigene Wahl gilt vor dem Standard), Inhaltsübersicht oben mit Sprungmarken,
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
    return { hoehe: document.documentElement.scrollHeight, bildschirme: document.documentElement.scrollHeight / vp, modus: document.documentElement.dataset.lesemodus,
      primaer: prim.length, maxJeAbschnitt: Math.max(0, ...proAbschnitt), toc: !!toc && toc.open, tocLinks: toc ? toc.querySelectorAll("a[href^='#']").length : 0,
      ziele: toc ? [...toc.querySelectorAll("a[href^='#']")].every((a) => document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))) : false,
      seitlich: document.documentElement.scrollWidth <= innerWidth };
  });
  console.log(`       ${name}: ${m.hoehe} px = ${m.bildschirme.toFixed(1)} Bildschirme, Modus ${m.modus}, Primärknöpfe sichtbar ${m.primaer}, Inhaltsübersicht ${m.tocLinks} Sprungmarken`);
  pruefe(m.modus === "ausfuehrlich", `${name}: öffnet im Modus "Genau lesen" (Handreichung)`);
  pruefe(m.toc && m.tocLinks >= 8 && m.ziele, `${name}: Inhaltsübersicht oben mit Sprungmarken, alle Ziele vorhanden`);
  pruefe(m.maxJeAbschnitt <= 1 && m.primaer <= 2, `${name}: höchstens ein Primärknopf je Abschnitt (${m.primaer} sichtbar)`);
  pruefe(m.seitlich, `${name}: kein seitliches Scrollen`);
  await page.screenshot({ path: `${OUT}/lehrkraft-${name}.png`, fullPage: false });
  pruefe(t.fehler.length === 0, `${name}: Konsole sauber ${t.fehler.join("; ")}`);
  await t.schliessen();
}
// Eigene Wahl gilt vor dem Standard der Seite: wer "Kurz lesen" gemerkt hat, bekommt auch die Handreichung kurz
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
