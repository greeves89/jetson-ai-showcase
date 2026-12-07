// Anrede an die Rolle gebunden: in jedem Lernpfad einer Rolle spricht die ganze Ansicht (Seite, Menue, Leisten, Hinweise) dieselbe Anrede.
//   schule = du, erwachsene, eltern, beruf, lehrende, technik = Sie. Zitate, Code, Eingaben, Modellantworten und Schuelertexte
//   (data-anrede="aus") sind ausgenommen. Aufruf: LABOR_URL=http://127.0.0.1:8791 node tests/anrede-pfade.mjs [rolle ...]
import { starte, URL_LABOR } from "./browser.mjs";

const ROLLEN = { schule: "du", erwachsene: "sie", eltern: "sie", beruf: "sie", lehrende: "sie", technik: "sie" };
const nurRollen = process.argv.slice(2);

const { page, kontext, fehler, schliessen } = await starte({ kamera: false });
let rot = 0, geprueft = 0;
const ok = (b, t) => { if (b) console.log("ok   " + t); else { console.log("FAIL " + t); rot++; } };

const fehlend = new Set();
page.on("response", (r) => { if (r.status() === 404 && !/\/api\//.test(r.url())) fehlend.add(r.url()); });
try {
  await page.goto(`${URL_LABOR}/`, { waitUntil: "load" });
  await page.waitForSelector("#inhalt h1", { timeout: 15000 });
  const pfade = await page.evaluate(() => window.KL.INHALT.lernpfade.map((p) => ({ id: p.id, rolle: p.rolle, seiten: p.seiten || [] })));
  for (const [rolle, form] of Object.entries(ROLLEN)) {
    if (nurRollen.length && !nurRollen.includes(rolle)) continue;
    const meine = pfade.filter((p) => p.rolle === rolle || (rolle === "schule" && p.rolle === "oberstufe"));
    // alle Seiten der Pfade der Rolle, dazu die Abschlussseite jedes Pfades (/pfad-geschafft?pfad=<id>)
    const ids = [...new Set(meine.flatMap((p) => p.seiten)), ...meine.map((p) => "pfad-geschafft?pfad=" + p.id)];
    await page.evaluate((r) => { sessionStorage.setItem("kl-weg", r); }, rolle);          // ohne Merken liegt die Rolle nur im Tab (sessionStorage)
    const probleme = [];
    for (const id of ids) {
      await page.goto(`${URL_LABOR}/#/${id}`, { waitUntil: "load" });
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector("#inhalt h1", { timeout: 15000 });
      await page.waitForTimeout(250);
      const reste = await page.evaluate(({ form }) => {
        const ziel = form === "sie" ? "sie" : "du";
        const AUS = "textarea,input,select,option,script,style,code,pre,kbd,samp,blockquote,q,.msg,.pb-text,.codeblock,.promptblock,[data-anrede=aus],[contenteditable=true],noscript,svg,video";
        const out = [];
        for (const wurzel of [document.querySelector("#seite"), document.querySelector(".leiste"), document.querySelector("#inhalt")]) {
          if (!wurzel) continue;
          const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            const p = n.parentElement;
            if (!p || p.closest(AUS)) continue;
            const r = window.KLAnrede.reste(n.data, ziel);
            if (r.length) out.push(r.join(",") + " | " + n.data.trim().slice(0, 110));
          }
          for (const el of wurzel.querySelectorAll("[aria-label],[title],[placeholder]")) {
            if (el.closest(AUS) && !/^(input|textarea)$/i.test(el.tagName)) continue;
            for (const a of ["aria-label", "title", "placeholder"]) { const v = el.getAttribute(a); const r = v ? window.KLAnrede.reste(v, ziel) : []; if (r.length) out.push(a + ": " + r.join(",") + " | " + v.slice(0, 110)); }
          }
        }
        return out;
      }, { form });
      geprueft++;
      if (reste.length) probleme.push([id, reste]);
    }
    ok(probleme.length === 0, `${rolle} (${form}): ${ids.length} Seiten ohne falsche Anrede`);
    for (const [id, r] of probleme) { console.log("   " + id); for (const x of r.slice(0, 6)) console.log("      " + x); }
  }
  const echt = fehler.filter((f) => !/Failed to load resource/.test(f));
  ok(echt.length === 0, "keine Konsolenfehler" + (echt.length ? ": " + echt.slice(0, 3).join(" / ") : ""));
  ok(fehlend.size === 0, "keine fehlenden Dateien" + (fehlend.size ? ": " + [...fehlend].slice(0, 5).join(" ") : ""));
} finally {
  await kontext.close().catch(() => {});
  await schliessen();
}
console.log(`${geprueft} Seiten geprueft, ${rot} Fehler`);
process.exit(rot ? 1 : 0);
