# Entscheidung: Navigation und Lernpfade (03.12.2026)

Grundlage: Persona-Prüfung der Live-Seite (Schülerin 15 am Handy, Rentner 68, Lehrkraft, Betriebsleiter),
Gesamtnote je 7/10, Navigation 6,0 und Lernpfade 6,0 im Schnitt. Danach moderierte Diskussion in zwei Runden.
Abstimmung über A bis E: 4 von 4 tragen mit, kein Veto.

## Leitsatz
Die Seite sagt, was als Nächstes kommt, statt alles zur Wahl zu stellen. Ein Gerüst für alle Rollen,
gleiche Plätze und Knöpfe, anderer Inhalt je Rolle.

## A. Kapitel statt langer Pfade
- Ein Kapitel hat höchstens 5 Schritte und ein eigenes "Geschafft".
- Längere Pfade (heute bis 19 Schritte) werden in Kapitel geteilt. Anzeige: "Kapitel 2 von 4 · Schritt 3 von 5".
- Ehrliche Zeit als eine Summe (Lesen, Video, Labor). Für Unterricht zusätzlich die 45 Minuten.

## B. Fortschritt
- Ein Schritt ist abgehakt, wenn man selbst auf "Weiter" drückt, nicht durch Scrollen.
- Haken lassen sich zurücknehmen.
- Quiz freiwillig, erklärt die Antwort, sperrt nie.
- Lehrkräfte haken Phasen (Vorbereiten, Durchführen, Nachbereiten) selbst ab.

## C. Anrede
- Startseite, Menü und Knöpfe folgen der Rolle: Schüler "du"; Verstehen, Eltern, Lehrkraft, Betrieb "Sie".
- Lektionstexte gibt es nur einmal, sie werden nicht doppelt geschrieben. In Sie-Rollen einmal der Hinweis
  "Die Lektionen duzen".
- Seiten für genau eine Zielgruppe nutzen deren Anrede: Betrugskapitel "Sie", Schülerseiten,
  Arbeitsblätter und Klassenaufgaben "du" (auch wenn eine Lehrkraft sie öffnet).
- Nie gemischt auf einer Seite.

## D. Direkt-Einstiege je Rolle (je drei, ohne Scrollen sichtbar)
| Rolle | Einstiege (Reihenfolge) |
|---|---|
| Schüler | Referat, Ausprobieren, Hausaufgaben |
| Verstehen | Betrug am Telefon, Ist KI gefährlich?, Meine Daten |
| Lehrkraft | KI-Stunden, Medienkompetenz, Klassenlink (auf die gewählte Stunde, Schüleransicht ohne Lösungen) |
| Betrieb | Beispiele (fragt zuerst: Fertigung, Büro, Handwerk, Praxis), Kosten, Datenschutz |

## E. Menü und Bedienung
- Seitenleiste höchstens 8 Punkte, auch am Handy: Suche, Start, Mein Pfad (x von y) bzw. In 15 Minuten,
  die 3 Einstiege der Rolle, Alle Bereiche (zugeklappt), Rolle ändern.
- Knopf "Schrift größer" in Worten.
- Merken wird beim Pfadstart als nicht blockierender Streifen gefragt. Verdeckt nie "Weiter" und keine
  Inhalte am Beamer, kommt nach "Nein" nicht wieder.

## Startseite mit Rolle
```
[ Weiter: Kapitel 1 · Schritt 4 von 5 · Titel ]   (erster Besuch: Mit Schritt 1 starten)
Mein Pfad: Kapitelliste mit Haken
Direkt zu: drei Einstiege der Rolle
Alle Pfade und Bereiche (zugeklappt)
```
Ohne Rolle: Überschrift, Rollenwahl, drei Einstiegskarten, Lernpfade (Stufen), Alle Bereiche.

## Im Pfad
- Oben Balken "Schritt 3 von 5".
- Unten genau ein Knopf "Weiter: <nächste Seite>", am Handy fest unten. Andere Verweise eingeklappt.
- Kein Pfadwechsel ohne Klick; Pfadangaben nur, wenn man im Pfad ist.
- Kapitelende: "Geschafft", drei Merksätze, Blatt zum Drucken, nächster Vorschlag.
  Betrieb: Merkzettel mit Einsatzfall und offenen Punkten aus den sechs Fragen.
  Verstehen: Merkzettel fürs Telefon (Auflegen, zurückrufen, 110, Codewort).
- Pfadende: Der letzte Schritt führt auf die Abschlussseite `/pfad-geschafft?pfad=<id>` ("Geschafft"): drei Merksätze aus dem ganzen Pfad,
  eigener Quizstand (nur im Browser: mit Einwilligung `kl-quiz-<Seite>` im lokalen Speicher, sonst sessionStorage, nichts wird gesendet),
  eine Frage zum Nachdenken, "Merkblatt drucken" (lokal, ohne Konto) und der Weg danach: Ziel des Pfades (Betrieb: "Ihre Entscheidung", sechs Fragen),
  Folgepfad je Rolle und Stufe (`INHALT.pfadAbschluss` in content-laien.js), Einstiege der Rolle. Auf der Startseite ist nach dem Abschluss der Folgepfad
  die Hauptaktion, "noch einmal von vorn" nur ein kleiner Link.

## Was wegfällt oder zuklappt
- Vier Stufen und "Nach Rolle" als große Karten bei gewählter Rolle (unter "Alle Pfade").
- "Weitere Wege" als zweiter Sammelblock.
- "Was ist ein Jetson?", "Ab wann?" und Abzeichen auf Startseiten mit Rolle.
- "Oberstufe und Abitur" als eigener Block auf der Schülerstartseite.

## Reihenfolge der Umsetzung
1. Gerüst: Startseite mit Rolle, Seitenleiste (8 Punkte), Weiter-Knopf, Pfadangaben nur im Pfad.
2. Kapitel: Pfade teilen, Abhaken per Weiter, Zurücknehmen, Merken-Streifen, Kapitelende.
3. Anrede je Rolle, Schrift größer, Betrieb-Beispiele nach Branche.
4. Unterrichtsweg: Phasen, Schüleransicht ohne Lösungen, Klassenlink.
5. Prüfung mit vier neuen Prüfern, Ziel 8,5.
