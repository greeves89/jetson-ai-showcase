// node tests/objekt-erkennung.mjs: Ergebnisansicht der Objekterkennung (app/static/demo-erkennung.js).
//   Der Jetson wird durch einen Ersatz ersetzt (routeWebSocket): Er schickt das Bild unbeschriftet zurück und 34 Treffer in einem engen Regal.
//   Geprüft: Rahmen als SVG über dem Bild, Beschriftungen ohne Überlappung und im Bild, Trefferliste mit Umlauten und Prozent,
//   Hover/Fokus in beide Richtungen, Vergrößern im Dialog (Esc, Fokus zurück), Vorschau-Titel umbrechen, Bild größer als vorher.
//   Mit LABOR_URL=http://localhost:<port> (Static-Server) oder gegen die Labor-Adresse (dann mit LOKAL_STATIC=1).
import { starte, URL_LABOR } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const OUT = process.env.AUSGABE || "tests/ausgabe";

const NAMEN = ["Flasche", "Flasche", "Tasse", "Kühlschrank", "Weinglas", "Vase", "Flasche", "Löffel"];
function treffer34() {
  const t = [];
  for (let z = 0; z < 4; z++) for (let s = 0; s < 11 && t.length < 34; s++) {
    const nr = t.length + 1;
    t.push({ nr, name: NAMEN[nr % NAMEN.length], p: Math.round((0.95 - nr * 0.012) * 1000) / 1000, x: 24 + s * 54, y: 60 + z * 100, b: 46, h: 90 });
  }
  t[3] = { nr: 4, name: "Kühlschrank", p: 0.61, x: 380, y: 20, b: 220, h: 40 };       // Rahmen am oberen Bildrand
  return t;
}

for (const [breite, hoehe] of [[1440, 900], [820, 1100]]) {
  const t = await starte({ kamera: false, einwilligung: false, dunkel: false, breite, hoehe });
  const { page } = t;
  await page.routeWebSocket(/\/ws\/vision/, (ws) => {
    ws.onMessage((nachricht) => {
      if (typeof nachricht !== "string" || !nachricht.startsWith("data:image")) return;
      ws.send(JSON.stringify({ bild: nachricht, anzahl: 34, treffer: treffer34(), ms: 40, modus: "objekt", zeiten: { dekodieren: 2, warten: 0, erkennen: 30, kodieren: 4 }, bytes_ein: 40000, bytes_aus: 40000, breite: 640, hoehe: 480, schwelle: 0.5 }));
    });
  });
  await page.goto(URL_LABOR + "/objekt?beispiel=handel-regal", { waitUntil: "load" });
  await page.waitForSelector(".d-erk-svg .d-erk-box", { timeout: 30000 });
  await page.waitForTimeout(500);
  const label = breite + " px";

  const r = await page.evaluate(() => {
    const svg = document.querySelector(".d-erk-svg"), vb = svg.viewBox.baseVal, rahmen = document.querySelector(".d-erk-rahmen");
    const etiketten = [...svg.querySelectorAll(".d-erk-etikett-hg")].map((e) => ({ x: +e.getAttribute("x"), y: +e.getAttribute("y"), b: +e.getAttribute("width"), h: +e.getAttribute("height"), text: e.parentNode.querySelector("text").textContent })).filter((e) => e.b > 0);
    let ueberlappt = 0, draussen = 0, nurNummer = 0;
    etiketten.forEach((a, i) => {
      if (a.x < -0.5 || a.y < -0.5 || a.x + a.b > vb.width + 0.5 || a.y + a.h > vb.height + 0.5) draussen++;
      if (/^\d+$/.test(a.text)) nurNummer++;
      etiketten.slice(i + 1).forEach((b) => { if (a.x < b.x + b.b - 0.01 && b.x < a.x + a.b - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01) ueberlappt++; });
    });
    const liste = [...document.querySelectorAll(".d-erk-eintrag")].map((e) => e.textContent);
    const bsp = [...document.querySelectorAll(".d-bsp-bild span")].map((s) => ({ ueber: s.scrollWidth > s.clientWidth + 1, hoch: s.scrollHeight > s.clientHeight + 1, clamp: getComputedStyle(s).webkitLineClamp }));
    return { boxen: svg.querySelectorAll(".d-erk-box").length, etiketten: etiketten.length, ueberlappt, draussen, nurNummer, liste, breitePx: rahmen.clientWidth, vb: [vb.width, vb.height],
      alt: document.querySelector(".d-erk-rahmen img").alt, bsp, kopf: document.querySelector(".d-erk-kopf").textContent, seitlich: document.documentElement.scrollWidth <= innerWidth };
  });
  pruefe(r.boxen === 34 && r.liste.length === 34, `${label}: 34 Rahmen im Bild und 34 Zeilen in der Liste`);
  pruefe(r.ueberlappt === 0, `${label}: keine überlappenden Beschriftungen (${r.etiketten} beschriftet, davon ${r.nurNummer} nur mit Nummer)`);
  pruefe(r.draussen === 0, `${label}: alle Beschriftungen liegen im Bild`);
  pruefe((breite > 1200 ? r.nurNummer > 0 : true) && r.etiketten >= r.nurNummer, `${label}: bei Platzmangel nur Nummer, sonst voller Text`);
  pruefe(r.liste.some((s) => /Kühlschrank/.test(s)) && r.liste.every((s) => /\d+ %/.test(s)) && !r.liste.some((s) => /ue|ae|oe/.test(s.replace(/\d|\s|%/g, "").replace(/Flasche|Tasse|Weinglas|Vase|Löffel|Kühlschrank/g, ""))), `${label}: Liste mit echten Umlauten und Prozent (${r.liste[3]})`);
  pruefe(r.breitePx >= (breite >= 1200 ? 520 : 640), `${label}: Ergebnisbild ${r.breitePx} px breit (vorher rund 416 px)`);
  pruefe(r.seitlich, `${label}: kein seitliches Scrollen`);
  pruefe(r.bsp.every((b) => !b.ueber && !b.hoch && b.clamp !== "2"), `${label}: Vorschau-Titel brechen um, nichts läuft über`);

  // Liste -> Rahmen
  await page.hover(".d-erk-liste li:nth-child(6) .d-erk-eintrag");
  const a1 = await page.evaluate(() => ({ nr: [...document.querySelectorAll(".d-erk-rahmen .d-erk-treffer.aktiv")].map((g) => g.dataset.nr), hat: document.querySelector(".d-erk-svg").classList.contains("hat-aktiv") }));
  pruefe(a1.nr.join() === "6" && a1.hat, `${label}: Zeile 6 mit der Maus hebt Rahmen 6 hervor`);
  await page.mouse.move(2, 2);
  pruefe(await page.evaluate(() => !document.querySelector(".d-erk-treffer.aktiv")), `${label}: Maus weg, keine Hervorhebung mehr`);
  await page.focus(".d-erk-liste li:nth-child(9) .d-erk-eintrag");
  pruefe(await page.evaluate(() => [...document.querySelectorAll(".d-erk-treffer.aktiv")].map((g) => g.dataset.nr).join() === "9"), `${label}: Tastaturfokus auf Zeile 9 hebt Rahmen 9 hervor`);
  await page.evaluate(() => document.activeElement.blur());
  // Rahmen -> Liste (Maus auf einen Rahmen, der nicht überdeckt ist: Rahmen 12 liegt in der Mitte der oberen Reihe)
  const pos = await page.evaluate(() => { const b = document.querySelector('.d-erk-treffer[data-nr="12"] .d-erk-box').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height * 0.7 }; });
  await page.mouse.move(pos.x, pos.y);
  pruefe(await page.evaluate(() => [...document.querySelectorAll(".d-erk-liste li.aktiv")].length === 1 && /^12/.test(document.querySelector(".d-erk-liste li.aktiv").textContent)), `${label}: Maus auf Rahmen 12 hebt Zeile 12 hervor`);
  await page.mouse.move(2, 2);

  await page.screenshot({ path: `${OUT}/objekt-erkennung-${breite}.png`, fullPage: true });

  // Vergrößern
  await page.focus(".d-erk-gross");
  await page.keyboard.press("Enter");
  await page.waitForSelector("dialog.d-erk-dialog[open]");
  await page.waitForTimeout(300);
  const g = await page.evaluate(() => { const d = document.querySelector("dialog.d-erk-dialog"), r = d.querySelector(".d-erk-rahmen"); return { b: r.clientWidth, n: d.querySelectorAll(".d-erk-box").length, fokus: d.contains(document.activeElement) }; });
  pruefe(g.n === 34 && g.b > r.breitePx, `${label}: Vergrößern öffnet das Bild groß (${g.b} px, vorher ${r.breitePx} px) mit allen Rahmen`);
  await page.screenshot({ path: `${OUT}/objekt-erkennung-gross-${breite}.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  pruefe(await page.evaluate(() => !document.querySelector("dialog.d-erk-dialog") && document.activeElement.classList.contains("d-erk-gross")), `${label}: Esc schließt den Dialog, der Fokus kehrt zum Knopf zurück`);

  pruefe(t.fehler.length === 0, `${label}: Konsole sauber ${t.fehler.join("; ")}`);
  await t.schliessen();
}
process.exit(schlecht ? 1 : 0);
