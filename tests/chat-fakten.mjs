// Chat: Warnkasten ÜBER der Antwort bei Fragen nach Personen, Ämtern, aktuellen Ereignissen, Zahlen und Statistiken, Gesundheit, Recht und Geld.
//   Erkennung per Stichwortliste (KL.faktenThema), Anrede je Rolle (Sie: "Prüfen Sie", Schule: "Prüfe"), keine Warnung bei harmlosen Fragen und bei den Beispielfragen.
//   Aufruf: LABOR_URL=http://127.0.0.1:8847 node tests/chat-fakten.mjs   (Chat mit Mock-Antwort, kein Sprachmodell nötig)
import { starte, oeffneSeite } from "./browser.mjs";

let rot = 0;
const pruefe = (b, t) => { if (b) console.log("OK     " + t); else { console.log("FEHLER " + t); rot++; } };
const SEP = "⁣";
const antwort = (t) => ({ status: 200, contentType: "text/plain; charset=utf-8", body: t.split(" ").map((w) => w + " " + SEP).join("") + "\n\n---\n12 Tokens in 1.0s (12.0 Tok/s), Temperatur 0.7" });

const JA = [
  "Wer ist die aktuelle Gesundheitsministerin?", "Wer war der erste Bundeskanzler?", "Wie heißt der Bürgermeister von Köln?", "Wer ist Vorsitzender der Partei?",
  "Wie viele Einwohner hat Braunschweig?", "Wie hoch ist die Arbeitslosenquote?", "Welche Statistik gibt es zur Inflation?", "Wie viel Rente bekomme ich mit 45 Beitragsjahren?",
  "Wie hoch ist die durchschnittliche Rente in Deutschland?", "Was passiert aktuell in Berlin?", "Wer hat 2024 die Wahl gewonnen?", "Welche Nebenwirkungen hat Ibuprofen?",
  "Welche Dosis Paracetamol darf ich nehmen?", "Was sind Symptome von Diabetes?", "Darf mein Vermieter mir ohne Grund kündigen? Was sagt das Mietrecht?", "Welcher Paragraf regelt die Kündigung?",
  "Wie berechnet sich die Steuerklasse bei Ehepaaren?", "Soll ich in Aktien investieren?", "Wie hoch sind die Zinsen für einen Kredit?", "Habe ich Anspruch auf Bürgergeld?",
];
const NEIN = [
  "Was ist ein Token?", "Erkläre in zwei Sätzen, was ein Token ist.", "Nenne drei Regeln für KI bei Hausaufgaben.", "Wie lerne ich besser für eine Klassenarbeit?", "Was ist ein Jetson?",
  "Woran erkenne ich, ob ein Bild echt oder von einer KI ist?", "Schreibe eine kurze Geschichte über einen Roboter.", "Wie funktioniert ein Entscheidungsbaum?", "Hallo", "Übersetze 'guten Morgen' ins Englische.",
  "Was darf ich einer KI nie eingeben, wenn ich in einem Steuerbüro arbeite?", "Wofür ist ein FI-Schalter in der Elektroinstallation da? Antworte kurz.",
];

for (const [weg, sie] of [["erwachsene", true], ["schule", false]]) {
  const t = await starte({ kamera: false });
  const { page } = t;
  try {
    await t.kontext.addInitScript((w) => { localStorage.setItem("kl-weg", w); }, weg);
    await page.route("**/api/chat", (r) => r.fulfill(antwort("Das ist eine erfundene Antwort mit einem Namen und einer Zahl.")));
    await oeffneSeite(page, "chat");
    const treffer = await page.evaluate(({ ja, nein }) => ({ ja: ja.filter((q) => !window.KL.faktenThema(q)), nein: nein.filter((q) => window.KL.faktenThema(q)) }), { ja: JA, nein: NEIN });
    pruefe(treffer.ja.length === 0, `${weg}: alle ${JA.length} Fragen zu Personen, Zahlen, Gesundheit, Recht und Geld erkannt` + (treffer.ja.length ? " (nicht erkannt: " + treffer.ja.join(" | ") + ")" : ""));
    pruefe(treffer.nein.length === 0, `${weg}: ${NEIN.length} harmlose Fragen ohne Warnung` + (treffer.nein.length ? " (zu Unrecht: " + treffer.nein.join(" | ") + ")" : ""));

    // im Chat: Kasten steht VOR der Antwort, mit der Anrede der Rolle
    await page.fill('[data-testid="chat-eingabe"]', "Wer ist die aktuelle Gesundheitsministerin und wie viele Einwohner hat Deutschland?");
    await page.keyboard.press("Enter");
    await page.waitForSelector('[data-testid="chat-fakten"]', { timeout: 6000 });
    const text = (await page.textContent('[data-testid="chat-fakten"]')).replace(/\s+/g, " ").trim();
    pruefe(/Kleine Modelle erfinden Namen und Zahlen\./.test(text), `${weg}: Warnkasten nennt "Kleine Modelle erfinden Namen und Zahlen."`);
    pruefe(sie ? /Prüfen Sie das bei einer offiziellen Stelle\./.test(text) && !/\bdu\b|Prüfe /.test(text) : /Prüfe das bei einer offiziellen Stelle\./.test(text) && !/Prüfen Sie/.test(text), `${weg}: Anrede ${sie ? "Sie" : "du"}: ${text}`);
    await page.waitForSelector('[data-testid="chat-pruefen"]', { timeout: 8000 });
    const davor = await page.evaluate(() => { const k = document.querySelector('[data-testid="chat-fakten"]'), a = document.querySelector('[data-testid="chat-antwort"]'); return !!(k && a && (k.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)); });
    pruefe(davor, `${weg}: Warnkasten steht über der Antwort`);
    pruefe(await page.locator('[data-testid="chat-fakten"]').count() === 1, `${weg}: genau ein Warnkasten`);

    // harmlose Frage: kein zweiter Kasten
    await page.fill('[data-testid="chat-eingabe"]', "Was ist ein Token?");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="chat-antwort"]').length === 2 && document.querySelectorAll('[data-testid="chat-pruefen"]').length === 2, null, { timeout: 8000 });
    pruefe(await page.locator('[data-testid="chat-fakten"]').count() === 1, `${weg}: harmlose Frage bekommt keinen Warnkasten`);

    // Beispielfragen der Rolle: keine Warnung (sie haben ein geprüftes Gegenstück)
    const fragen = await page.locator(".vorschlaege .chip").allTextContents();
    const zuUnrecht = await page.evaluate((f) => f.filter((q) => window.KL.faktenThema(q)), fragen);
    pruefe(zuUnrecht.length === 0, `${weg}: keine der ${fragen.length} Beispielfragen löst den Warnkasten aus` + (zuUnrecht.length ? ": " + zuUnrecht.join(" | ") : ""));
  } finally { await t.kontext.close().catch(() => {}); await t.schliessen(); }
}
console.log(rot ? `${rot} FEHLER` : "alles OK");
process.exit(rot ? 1 : 0);
