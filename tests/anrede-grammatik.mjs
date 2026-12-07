// Grammatik der Sie-Fassung: alle Seiten, fuer die Rollen erwachsene, eltern, beruf, lehrende, technik, im Modus "Genau lesen".
//   Prueft (1) alle Texte aus INHALT in der Sie-Fassung (Quiz-Antworten stehen dort auch zugeklappt) und (2) den sichtbaren Text jeder Seite je Rolle
//   (Details aufgeklappt; Zitate, Code, Eingaben, Untertitel und Transkripte ausgenommen) nach den Fehlermustern aus tests/anrede-muster.mjs.
//   Aufruf: LABOR_URL=http://127.0.0.1:8847 node tests/anrede-grammatik.mjs [rolle ...]       (ohne Rollen: alle fuenf)
import { starte, URL_LABOR } from "./browser.mjs";
import { finde } from "./anrede-muster.mjs";

const ROLLEN = ["erwachsene", "eltern", "beruf", "lehrende", "technik"];
const nur = process.argv.slice(2).filter((a) => a !== "--inhalt");
const nurInhalt = process.argv.includes("--inhalt");        // nur Teil 1 (schnell, ein Seitenaufruf)
await import("../app/static/anrede.js");
const K = globalThis.KLAnrede;
const { page, kontext, fehler, schliessen } = await starte({ kamera: false });
let rot = 0, aufrufe = 0;
const ok = (b, t) => { if (b) console.log("ok   " + t); else { console.log("FAIL " + t); rot++; } };
const gesehen = new Map();       // Muster + Satz -> Fund (derselbe Satz auf mehreren Seiten zaehlt einmal)
const melde = (rolle, id, quelle, f) => {
  const k = f.muster + " | " + f.satz;
  if (gesehen.has(k)) { gesehen.get(k).seiten.add(id); return; }
  gesehen.set(k, { rolle, seiten: new Set([id]), quelle, f });
};
try {
  await page.goto(`${URL_LABOR}/`, { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1", { timeout: 15000 });
  const ids = await page.evaluate(() => Object.keys(window.KL.INHALT.seiten));

  // 1. Texte aus INHALT in der Sie-Fassung, so wie die Rolle sie bekommt (Sie-Seiten unveraendert, Du-Seiten umgeschrieben)
  const texte = await page.evaluate(() => {
    const AUS = new Set(["id", "href", "src", "symbol", "icon", "typ", "gruppe", "nav", "widget", "demo", "weiter", "downloads", "videos", "video", "query", "rollen", "anrede", "bild", "link", "richtig", "vtt", "untertitel", "transkript"]);
    const out = {};
    for (const [id, sd] of Object.entries(window.KL.INHALT.seiten)) {
      const s = sd.anrede === "sie" ? sd : window.KLAnrede.seite(sd, "sie");
      const l = [];
      (function tief(o, k) {
        if (typeof o === "string") { if (!AUS.has(k)) l.push(o); return; }
        if (Array.isArray(o)) { for (const x of o) tief(x, k); return; }
        if (o && typeof o === "object") for (const kk of Object.keys(o)) { const d = Object.getOwnPropertyDescriptor(o, kk); if (d && d.get) continue; tief(o[kk], kk); }
      })(s, "");
      out[id] = l;
    }
    return out;
  });
  // Wie im Browser: erst seite() (Urfassung -> Sie), dann schreibt domBearbeiten jeden Textblock noch einmal mit fuer() um; Schuelertexte (Aufgaben, Tipps) bleiben im Wortlaut der Klasse.
  const SCHUELER = /^[\s*]*(?:Zu Aufgabe|Aufgabe \d|Zum Zusatz|Zusatz|Tipp \d)/;
  for (const id of ids) for (const t of texte[id] || []) { if (SCHUELER.test(t)) continue; for (const f of finde(K.fuer("sie", t), K)) melde("alle", id, "INHALT", f); }
  const ausInhalt = gesehen.size;
  ok(ausInhalt === 0, `INHALT in der Sie-Fassung: ${ids.length} Seiten ohne Grammatikfehler`);

  // 2. gezeigte Seiten je Rolle, Modus "Genau lesen"
  await page.evaluate(() => { localStorage.setItem("kl-lesemodus", "ausfuehrlich"); });
  for (const rolle of ROLLEN) {
    if (nurInhalt || nur.length && !nur.includes(rolle)) continue;
    await page.evaluate((r) => { sessionStorage.setItem("kl-weg", r); }, rolle);
    const vorher = gesehen.size;
    for (const id of ids) {
      await page.goto(`${URL_LABOR}/#/${id}`, { waitUntil: "load" });
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector("#inhalt h1", { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(120);
      const blocke = await page.evaluate(() => {
        for (const d of document.querySelectorAll("details")) d.open = true;
        const AUS = "textarea,input,select,option,script,style,code,pre,kbd,samp,blockquote,q,.msg,.pb-text,.codeblock,.promptblock,[data-anrede=aus],[contenteditable=true],noscript,svg,video,track";
        const BLOCK = "p,li,h1,h2,h3,h4,td,th,dd,dt,summary,label,button,figcaption,legend,div";
        const out = [];
        for (const wurzel of [document.querySelector("#seite"), document.querySelector(".leiste"), document.querySelector("#inhalt")]) {
          if (!wurzel) continue;
          for (const b of wurzel.querySelectorAll(BLOCK)) {
            if (b.closest(AUS) || b.querySelector(BLOCK)) continue;
            const kopie = b.cloneNode(true);
            for (const x of kopie.querySelectorAll(AUS)) x.remove();
            const t = kopie.textContent.trim();
            if (t.length > 8) out.push(t);
          }
        }
        return out;
      });
      aufrufe++;
      for (const t of new Set(blocke)) for (const f of finde(t, K)) melde(rolle, id, "DOM", f);
    }
    ok(gesehen.size === vorher, `${rolle}: ${ids.length} Seiten ohne Grammatikfehler`);
  }
  const echt = fehler.filter((f) => !/Failed to load resource/.test(f));
  ok(echt.length === 0, "keine Konsolenfehler" + (echt.length ? ": " + echt.slice(0, 3).join(" / ") : ""));
  for (const [, v] of gesehen) console.log(`   [${v.f.muster}] ${v.f.treffer} (${v.quelle}, ${v.rolle}, ${[...v.seiten].slice(0, 3).join(" ")}) | ${v.f.satz}`);
  console.log(`${aufrufe} Seitenaufrufe, ${ids.length} Seiten in INHALT, ${gesehen.size} verschiedene Fehler (davon aus INHALT: ${ausInhalt}), ${rot} Fehler`);
} finally {
  await kontext.close().catch(() => {});
  await schliessen();
}
process.exit(rot ? 1 : 0);
