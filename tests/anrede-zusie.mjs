// Einheitstest KLAnrede.zuSie (Du -> Sie) ohne Browser: Ich-Sätze, Verbreihen mit "und", Befehlsreihen, Doppelpunkt, Zitate.
//   Aufruf: node tests/anrede-zusie.mjs
await import("../app/static/anrede.js");
const K = globalThis.KLAnrede;
let rot = 0, n = 0;
const gleich = (eingabe, soll) => {
  n++;
  const ist = K.zuSie(eingabe);
  if (ist === soll) return;
  rot++;
  console.log(`FAIL ${eingabe}\n     soll: ${soll}\n     ist:  ${ist}`);
};

// 1. Ich-, wir-, man-Sätze bleiben unverändert (1. Person, kein Befehl)
for (const t of [
  "Ich lege auf und rufe meinen Enkel selbst an",
  "Ich gebe nichts heraus, lege auf und wähle selbst die 110",
  "Ich gebe die Hälfte mit und behalte den Rest",
  "Ich lasse mir die Dienstnummer nennen und gebe sie dann mit",
  "Ich wähle bei Verdacht die 110 und erzähle jemandem davon.",
  "Ich frage mehrmals nach und nehme die häufigste Antwort",
  "Ich suche das Original und streiche sie, wenn es fehlt",
  "Ich frage die KI, ob sie sich sicher ist, und glaube ihr",
  "Wir legen auf und rufen zurück.",
  "Man legt auf und ruft zurück.",
]) gleich(t, t);

// 2. Verben nach "und" gehören zum Subjekt der Klausel
gleich("Du verstehst, wie sie funktionieren, und weißt, was du tun kannst.", "Sie verstehen, wie sie funktionieren, und wissen, was Sie tun können.");
gleich("Du schaust nach, was in der Küche steht, und kannst das Buch jederzeit austauschen.", "Sie schauen nach, was in der Küche steht, und können das Buch jederzeit austauschen.");
gleich("Du kennst nur gut, was auf deinem Konto passiert, und siehst, was nicht dazu passt.", "Sie kennen nur gut, was auf Ihrem Konto passiert, und sehen, was nicht dazu passt.");
gleich("Du siehst, wer dir ähnelt, und empfiehlst, was diese Nachbarn hatten.", "Sie sehen, wer Ihnen ähnelt, und empfehlen, was diese Nachbarn hatten.");
gleich("Ein Buchstabe zählt, wenn du die Form etwa 0,8 Sekunden ruhig hältst.", "Ein Buchstabe zählt, wenn Sie die Form etwa 0,8 Sekunden ruhig halten.");

// 3. Befehlsreihen werden vollständig umgeformt
gleich("Stelle Schichten und Neuronen ein und sieh zu, wie die Grenze entsteht.", "Stellen Sie Schichten und Neuronen ein und sehen Sie zu, wie die Grenze entsteht.");
gleich("Stelle einem Sprachmodell eine Frage und sieh Wort für Wort, wie es antwortet.", "Stellen Sie einem Sprachmodell eine Frage und sehen Sie Wort für Wort, wie es antwortet.");
gleich("Teile Tabellendaten Schritt für Schritt und sieh, wie ein Baum entsteht.", "Teilen Sie Tabellendaten Schritt für Schritt und sehen Sie, wie ein Baum entsteht.");
gleich("Plane Alternativen und teste nach Änderungen.", "Planen Sie Alternativen und testen Sie nach Änderungen.");
gleich("Starte oben die Kamera und zeige einen Buchstaben.", "Starten Sie oben die Kamera und zeigen Sie einen Buchstaben.");
gleich("Frage dich, ob es stimmt.", "Fragen Sie sich, ob es stimmt.");
gleich("Lies den Text, prüfe die Quelle und frag nach.", "Lesen Sie den Text, prüfen Sie die Quelle und fragen Sie nach.");
gleich("Öffne die Seite und klicke auf Start.", "Öffnen Sie die Seite und klicken Sie auf Start.");
gleich("Sag nichts und leg auf.", "Sagen Sie nichts und legen Sie auf.");
gleich("Wenn du unsicher bist, frag nach.", "Wenn Sie unsicher sind, fragen Sie nach.");

// 4. Satzanfang nach Doppelpunkt
gleich("Trenne nach Zeit: trainiere mit der Vergangenheit, prüfe mit dem, was danach kam.", "Trennen Sie nach Zeit: Trainieren Sie mit der Vergangenheit, prüfen Sie mit dem, was danach kam.");
gleich("Unter 16: bitte gemeinsam mit einer erwachsenen Person.", "Unter 16: bitte gemeinsam mit einer erwachsenen Person.");
gleich("Merke dir: lege auf und rufe selbst zurück.", "Merken Sie sich: Legen Sie auf und rufen Sie selbst zurück.");

// 5. Hauptwörter und Werkzeugnamen sind keine Befehle
gleich("Die Frage ist, ob du es glaubst.", "Die Frage ist, ob Sie es glauben.");
gleich("Das Agent-Labor hat drei Werkzeuge: **rechne**, **uhrzeit** und **dokumentsuche**.", "Das Agent-Labor hat drei Werkzeuge: **rechne**, **uhrzeit** und **dokumentsuche**.");
gleich("Runde 1: rechne: 240 mal 0,18 = 43,2", "Runde 1: rechne: 240 mal 0,18 = 43,2");
gleich("Er hat nur die Werkzeuge rechne, uhrzeit und dokumentsuche.", "Er hat nur die Werkzeuge rechne, uhrzeit und dokumentsuche.");

// 6. Zitate, Code und Zahlen
gleich("Schreibe „Ich lege auf und rufe zurück“ in den Chat.", "Schreiben Sie „Ich lege auf und rufe zurück“ in den Chat.");
gleich("Tippe `hilf mir` ein, wenn du Hilfe brauchst.", "Tippen Sie `hilf mir` ein, wenn Sie Hilfe brauchen.");
gleich("Wenn du 0,5 Sekunden wartest, siehst du das Ergebnis.", "Wenn Sie 0,5 Sekunden warten, sehen Sie das Ergebnis.");
gleich("Um 12:30 rufst du an.", "Um 12:30 rufen Sie an.");

// 7. Du-Formen, Besitz und Reflexivpronomen
gleich("Du kannst dein Bild prüfen und dir Zeit lassen.", "Sie können Ihr Bild prüfen und sich Zeit lassen.");
gleich("Was machst du, wenn du das Thema nicht kennst?", "Was machen Sie, wenn Sie das Thema nicht kennen?");
gleich("Du darfst widersprechen.", "Sie dürfen widersprechen.");
gleich("Hast du es gemerkt?", "Haben Sie es gemerkt?");

// 8. Sätze ohne Du bleiben unverändert
gleich("Das Modell rechnet auf dem Jetson.", "Das Modell rechnet auf dem Jetson.");
gleich("Er liest den Text und gibt eine Antwort.", "Er liest den Text und gibt eine Antwort.");
gleich("Sie lässt sich etwas erklären.", "Sie lässt sich etwas erklären.");

console.log(`${n} Beispielsätze, ${rot} Fehler`);
process.exit(rot ? 1 : 0);
