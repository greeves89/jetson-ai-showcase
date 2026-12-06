// Chat: geprüfte Antwort aus dem Labor zu jeder Beispielfrage, Anrede der Rolle, Link nach Thema, EINE Warnung, Scrollen an den Anfang der Antwort.
//   Aufruf: LABOR_URL=http://127.0.0.1:8791 node tests/chat-geprueft.mjs   (Chat mit Mock-Antwort, kein Sprachmodell nötig)
import { starte, oeffneSeite } from "./browser.mjs";

let rot = 0;
const pruefe = (b, t) => { if (b) console.log("OK     " + t); else { console.log("FEHLER " + t); rot++; } };
const SEP = "⁣";
const lang = Array.from({ length: 60 }, (_, i) => "Satz" + (i + 1) + " mit etwas Text, damit die Antwort lang wird.").join(" ");
const antwort = (t) => ({ status: 200, contentType: "text/plain; charset=utf-8", body: t.split(" ").map((w) => w + " " + SEP).join("") + "\n\n---\n12 Tokens in 1.0s (12.0 Tok/s), Temperatur 0.7" });

async function neu(weg, breite = 1280, hoehe = 800) {
  const t = await starte({ kamera: false, breite, hoehe });
  await t.kontext.addInitScript((w) => { if (w) localStorage.setItem("kl-weg", w); }, weg);
  await t.page.route("**/api/chat", (r) => r.fulfill(antwort(lang)));
  await oeffneSeite(t.page, "chat");
  return t;
}

/* ---- 1. Jede Beispielfrage jeder Rolle hat ein geprüftes Gegenstück (außer der freien Schreibaufgabe), in der Anrede der Rolle */
{
  const rollen = { schule: "du", lehrende: "sie", erwachsene: "sie", eltern: "sie", beruf: "sie", technik: "sie" };
  for (const [weg, form] of Object.entries(rollen)) {
    const t = await neu(weg);
    const { page } = t;
    const fragen = await page.locator(".vorschlaege .chip").allTextContents();
    let mit = 0, ohne = [];
    for (let i = 0; i < fragen.length; i++) {
      await page.locator(".vorschlaege .chip").nth(i).click();
      await page.waitForFunction((n) => document.querySelectorAll('[data-testid="chat-pruefen"]').length >= n, i + 1, { timeout: 15000 });
      const msg = page.locator('[data-testid="chat-antwort"]').nth(i);
      const gp = msg.locator('[data-testid="chat-geprueft"]');
      if (await gp.count()) {
        mit++;
        const text = await gp.textContent();
        const falsch = form === "sie" ? /\b(du|dich|dir|dein\w*)\b/i.test(text.replace(/„[^“]*“/g, "")) : /\b(Sie|Ihr\w*|Ihnen)\b/.test(text.replace(/[.!?:]\s+Sie\b/g, ""));
        pruefe(/Geprüfte Antwort aus dem Labor/.test(text) && /Geprüfte Erklärung: Seite/.test(text) && !falsch, `${weg}: "${fragen[i].slice(0, 50)}" mit geprüfter Antwort in der ${form}-Form`);
        pruefe(await gp.locator("a[href]").count() === 1, `${weg}: Link zur Seite mit der geprüften Erklärung`);
      } else ohne.push(fragen[i]);
    }
    pruefe(mit >= fragen.length - 1, `${weg}: ${mit} von ${fragen.length} Beispielfragen mit geprüfter Antwort` + (ohne.length ? " (ohne: " + ohne.join(" | ").slice(0, 80) + ")" : ""));
    await t.schliessen();
  }
}

/* ---- 2. Link nach Thema bei freier Frage, EINE Warnung, Scrollen an den Anfang */
{
  const t = await neu("erwachsene", 1280, 700);
  const { page } = t;
  pruefe(await page.locator('[data-testid="daten-hinweis"]').count() === 1 && await page.locator(".ki-hinweis").count() === 1, "genau eine statische Warnung am Chat");
  const fall = [["Ist dieses Bild von einer KI gemacht? Echt oder nicht?", "/echt-oder-ki"], ["Ein Anrufer will Geld, kann eine KI die Stimme nachmachen?", "/falscher-anruf"], ["Wie viele Token hat ein Satz?", "/tokens-sprachmodelle"]];
  for (let i = 0; i < fall.length; i++) {
    await page.fill("#chat-eingabe", fall[i][0]);
    await page.keyboard.press("Enter");
    await page.waitForFunction((n) => document.querySelectorAll('[data-testid="chat-pruefen"]').length >= n, i + 1, { timeout: 15000 });
    const a = page.locator('[data-testid="chat-antwort"]').nth(i);
    pruefe(await a.locator('.ki-warn a[href="' + fall[i][1] + '"]').count() === 1, `Thema "${fall[i][0].slice(0, 30)}": Link ${fall[i][1]}`);
  }
  // Scrollen: Anfang der letzten Antwort im Blickfeld, nicht deren Ende
  const lage = await page.evaluate(() => { const m = [...document.querySelectorAll('[data-testid="chat-antwort"]')].pop(); const r = m.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, hoch: innerHeight, vh: document.querySelector(".verlauf").getBoundingClientRect() }; });
  pruefe(lage.top >= 0 && lage.top < lage.hoch - 100, `Anfang der Antwort im Blickfeld (top ${Math.round(lage.top)} von ${lage.hoch})`);
  await t.schliessen();
}
console.log(rot ? rot + " Fehler" : "alles OK");
process.exit(rot ? 1 : 0);
