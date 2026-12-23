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
- Ein Schritt ist abgehakt, wenn man selbst auf "Weiter" drückt ODER das Seitenende sichtbar war (Änderung 07.12.2026: Abschlusskarte "Schritt n erledigt" am Ende jeder Pfadlektion,
  IntersectionObserver, Zähler im Menü sofort). Die 5-Sekunden-Regel der Einzelseiten gilt im Pfad nicht.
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
  eine Frage zum Nachdenken, "Merkblatt drucken" (lokal, ohne Konto) und der Weg danach: Ziel des Pfades (Betrieb: "Ihre Entscheidung" ist seit 07.12. Schritt 5 des Pfades und kein Ziel mehr),
  Folgepfad je Rolle und Stufe (`INHALT.pfadAbschluss` in content-laien.js), Einstiege der Rolle. Auf der Startseite ist nach dem Abschluss der Folgepfad
  die Hauptaktion, "noch einmal von vorn" nur ein kleiner Link.

## Eine Führung, eine Bibliothek (Änderung 07.12.2026)
Prüfung der Live-Seite: fünf überlappende Ordnungen (6 Rollen, 4 Stufenpfade, 11 Rollenpfade, Neu hier, Betrieb, 14 Bereiche), aufgeklappter Block 3392 px hoch mit 182 Links.
- Der Rollenpfad ist die einzige Führung, die Bereiche sind die Bibliothek.
- "Neu hier" ist ein echter Pfad (`neu-hier`, drei Schritte, Pfadleiste, Weiter, Abschlussseite), "Hier anfangen" und die Schrittlinks tragen `?pfad=neu-hier`.
- Block "Alle Pfade und Bereiche" in zwei Teilen: Lernpfade (ohne Rolle höchstens vier Einstiegspfade `INHALT.startPfade`, mit Rolle nur die weiteren Pfade der Rolle; Stufenpfade und alle
  übrigen Pfade zugeklappt darunter) und Bibliothek (zugeklappt mit Seitenzahl). Keine zweite Rollenauswahl im Block, keine doppelten Karten "Neu hier" und "in 15 Minuten".
- Auf einer Seite nur ein Zusammenhang: im Pfad die Pfadangabe (Bereichsverweise liegen zugeklappt unter "Mehr Seiten"), sonst nur der Bereich.
- Betriebspfad: "Ihre Entscheidung" ist Schritt 5, die Abschlussseite verweist nicht noch einmal darauf. Die Entscheidungshilfe zeigt eine Empfehlung, die mit den Haken mitläuft
  (6 von 6: Starten mit Pilot; 4 oder 5: Nachbessern, die offenen Fragen stehen als Aufgaben; unter 4: Lassen oder später) und druckt das Merkblatt mit diesem Stand (nur lokal).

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

## Seitenleiste mit Bereichsfarben und Live-Chip (Änderung 23.12.2026)
- Breite Fenster (ab 961 px): Die fünf Bereiche stehen von Anfang an sichtbar da, jeder zugeklappt. Vorher war die halbe Leiste leer und die Bibliothek hinter einem Klick versteckt.
  Bis 960 px gilt weiter: höchstens 8 Punkte, "Alle Bereiche" zugeklappt. Wer den Block selbst schaltet, behält seine Wahl, bis die Seite neu lädt.
- Jeder Bereich hat eine Farbe (`INHALT.menue.bereiche[].farbe`, Werte in `leiste.css`). Sie erscheint an der Kachel, an den Seitenzeichen, im Seitenkopf und im Fortschrittsbalken. Knöpfe und Links bleiben blau.
- Gruppen und Seiten stehen im offenen Bereich auf einer Kante, ohne Führungslinien. "Ohne Kamera" und die Legende stehen darunter.
- Unten zeigt der Chip gemessene Werte: 6 Prozessorkerne (`/api/stats` `cpu_kerne`), 32 Felder für die Grafikeinheit, 8 Segmente Speicher. Ohne frische Messung bleibt er dunkel.
- Der Fortschrittsbalken erscheint erst, wenn eine Seite gelesen ist.
