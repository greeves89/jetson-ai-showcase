// node tests/chat-labor-fixe.mjs: Chat ohne echte Sprachmodell-Anfrage (Antworten abgefangen).
//   Sprunglink "Direkt ausprobieren", Warteanzeige am Eingabefeld, Antwort an der Laengengrenze (Server meldet ", gekuerzt"):
//   endet am Satzende und ist markiert, Hinweis "Kleines Modell", Beispiel-Notiz von uc-handwerk im Chat-Feld (sessionStorage).
import { starte, oeffneSeite } from "./browser.mjs";
let schlecht = 0;
const pruefe = (ok, text) => { console.log((ok ? "OK     " : "FEHLER ") + text); if (!ok) { schlecht++; process.exitCode = 1; } };
const T = "⁣";
const wort = (s) => s.split(" ").map((w) => w + " " + T).join("");
const meta = (extra) => "\n\n---\n40 Tokens in 3.1s (12.9 Tok/s), Temperatur 0.7" + extra;

const t = await starte({ kamera: false, dunkel: false });
const { page } = t;
let antwortText = "";
await page.route("**/api/warteschlange", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ aktiv: 0, wartend: 0, parallel: 2, max_wartend: 6, meine_position: 0, frei: true }) }));
await page.route("**/api/chat", async (r) => { await new Promise((ok) => setTimeout(ok, 2500)); r.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: antwortText }); });
await oeffneSeite(page, "chat");

// Sprunglink steht ueber der Einleitung und fuehrt ins Eingabefeld
const link = page.locator('[data-testid="direkt-ausprobieren"]');
pruefe(await link.count() === 1 && /Direkt ausprobieren/.test(await link.textContent()), "Sprunglink \"Direkt ausprobieren\" vorhanden");
const yLink = (await link.boundingBox()).y, yTitel = (await page.locator("#inhalt h1").boundingBox()).y;
pruefe(yLink > yTitel && await link.evaluate((e) => !e.classList.contains("btn")), "Sprunglink steht unter der Seitenüberschrift und ist ein dezenter Textlink (kein großer Knopf)");
await link.click();
await page.waitForFunction(() => document.activeElement && document.activeElement.id === "chat-eingabe", null, { timeout: 4000 });
pruefe(true, "Sprunglink setzt den Cursor ins Eingabefeld");

// Hinweis vor dem Chat
const hinweis = await page.locator('[data-testid="daten-hinweis"]').first().textContent();
pruefe(/Kleines Modell zum Verstehen/.test(hinweis) && /Antworten eines KI-Modells können falsch sein/.test(hinweis) && /nichts davon ungeprüft verwenden/.test(hinweis), "Hinweis: kleines Modell, Antworten können falsch sein, nichts ungeprüft");
pruefe(await page.locator('[data-testid="daten-hinweis"]').count() === 1, "genau EINE Warnung am Chat (kein Doppelblock im Seitenkopf)");
pruefe(/Unter 16: bitte gemeinsam mit einer erwachsenen Person\./.test(hinweis) && /Personendaten eingeben/.test(hinweis) && /Built with Llama/.test(hinweis), "Hinweis: Altersregel, keine Personendaten, Kennzeichnung (Built with Llama)");

// Antwort an der Laengengrenze: mitten im Wort gekappt, Server meldet "gekuerzt"
antwortText = wort("Ein Dach muss gedämmt werden. Das spart Heizkosten. Bei einem Steildach wird zwischen den Sparren gedämmt, oft auch darüber. Für Flachdächer gilt Dachzie") + meta(", gekuerzt");
await page.fill('[data-testid="chat-eingabe"]', "Wie dämme ich ein Dach?");
await page.keyboard.press("Enter");
await page.waitForSelector('[data-testid="chat-warten"]:not([hidden])', { timeout: 4000 });
const warten = await page.textContent('[data-testid="chat-warten"]');
pruefe(/Modell laden/.test(warten) && /Frage lesen/.test(warten) && /Antwort schreiben/.test(warten) && /Das erste Wort kommt nach etwa \d+( bis \d+)? Sekunden/.test(warten) && await page.locator('[data-testid="chat-warten"] [role=progressbar]').count() === 1 && /Bisher \d+ s/.test(warten), "Warteanzeige am Feld: drei Phasen, Balken, Laufzeit und genau eine Zahl");
const pBox = await page.locator('[data-testid="chat-warten"]').boundingBox(), fBox = await page.locator('[data-testid="chat-eingabe"]').boundingBox();
pruefe(pBox.y >= fBox.y && pBox.y - (fBox.y + fBox.height) < 40, "Warteanzeige liegt direkt unter dem Eingabefeld");
const inSicht = await page.evaluate(() => { const r = document.querySelector('[data-testid="chat-warten"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
pruefe(inSicht, "Warteanzeige liegt im Blickfeld");
await page.waitForSelector('[data-testid="chat-gekuerzt"]', { timeout: 8000 });
pruefe(await page.locator('[data-testid="chat-warten"]:not([hidden])').count() === 0, "Warteanzeige verschwindet mit dem ersten Wort");
const ant = (await page.textContent('[data-testid="chat-antwort"] .d-text')).trim();
pruefe(/Sparren gedämmt, oft auch darüber\.$/.test(ant) && !/Dachzie/.test(ant), "gekürzte Antwort endet am letzten ganzen Satz: ..." + ant.slice(-40));
pruefe(/Antwort gekürzt/.test(await page.textContent('[data-testid="chat-gekuerzt"]')), "Markierung \"Antwort gekürzt\" sichtbar");
await page.waitForTimeout(800);
const sicht = await page.evaluate(() => { const r = document.querySelector('[data-testid="chat-antwort"]').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; });
pruefe(sicht, "Antwort liegt nach dem Senden im Blickfeld");

// Antwort an der Längengrenze, die auf einer Listeneinleitung endet ("…Ausdrücken:"): sie wird bis zum letzten ganzen Satz gekürzt, nicht am Doppelpunkt belassen
antwortText = wort("Ein Dach muss gedämmt werden. Das spart Heizkosten. Bei einem Steildach wird zwischen den Sparren gedämmt, oft auch darüber. Dafür gibt es mehrere Wege, zum Beispiel diese Ausdrücken:") + meta(", gekuerzt");
await page.fill('[data-testid="chat-eingabe"]', "Wie dämme ich noch ein Dach?");
await page.keyboard.press("Enter");
await page.waitForFunction(() => document.querySelectorAll('[data-testid="chat-gekuerzt"]').length === 2, null, { timeout: 12000 });
const ant2 = (await page.locator('[data-testid="chat-antwort"] .d-text').last().textContent()).trim();
pruefe(/darüber\.$/.test(ant2) && !/Ausdrücken:?$/.test(ant2), "gekürzte Antwort endet nicht auf einer Listeneinleitung (Doppelpunkt): ..." + ant2.slice(-40));

// Vollstaendige Antwort: keine Markierung
antwortText = wort("Kurze Antwort.") + meta("");
await page.fill('[data-testid="chat-eingabe"]', "Hallo");
await page.keyboard.press("Enter");
await page.waitForFunction(() => document.querySelectorAll('[data-testid="chat-antwort"]').length === 3 && document.querySelectorAll('[data-testid="chat-pruefen"]').length === 3, null, { timeout: 8000 });
pruefe(await page.locator('[data-testid="chat-gekuerzt"]').count() === 2, "ohne Längengrenze keine weitere Markierung");

// Beispiel-Notiz von uc-handwerk im Chat
await oeffneSeite(page, "uc-handwerk");
await page.locator('[data-testid="prompt-im-chat"]').first().click();
await page.waitForSelector('[data-testid="chat-eingabe"]');
await page.waitForTimeout(500);
const v = await page.inputValue('[data-testid="chat-eingabe"]');
pruefe(/^Schreibe aus dieser Notiz ein kurzes Angebot/.test(v) && /Fliesen/.test(v), "uc-handwerk: Knopf \"Im Chat ausprobieren\" füllt das Chat-Feld (nicht gesendet)");
pruefe(await page.locator('[data-testid="chat-antwort"]').count() === 0, "Vorlage wird nicht automatisch gesendet");

pruefe(t.fehler.filter((f) => !/api\//.test(f)).length === 0, "keine Konsolenfehler: " + t.fehler.slice(0, 2).join(" | "));
await t.schliessen();
console.log(schlecht ? `${schlecht} Fehler` : "alles OK");
