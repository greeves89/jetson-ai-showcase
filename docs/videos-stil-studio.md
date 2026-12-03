# Videostil "Studio" (ab 03.12.2026)

Anlass: Daniel zu den Erklärvideos: "Ausgaben sind nicht animiert", "das muss detaillierter sein",
"ich brauch hier GEILE Videos, nicht einfach nur hingerotzt". Der bisherige Stil ist eine Folie, auf der
Karten nacheinander aufploppen: graue Platzhalterbalken statt Text, viel leere Fläche, harte Blenden über
Schwarz, keine Kamera. Ziel: ein Film, kein Foliensatz.

Gilt für alle neuen Videos und für jedes alte, das neu gerendert wird. Stimme und Zeitplan (src/plan) bleiben
unverändert; geändert wird nur das Bild.

## 1. Kein Platzhalter, echter Inhalt
- `Skel` (graue Balken) ist in Szenen verboten. Wo ein Text, eine Antwort, ein Dokument oder ein Code steht,
  steht echter, lesbarer deutscher Text, passend zum gesprochenen Satz.
- Chat-Fenster: Die Frage tippt sich Zeichen für Zeichen mit blinkendem Cursor. Die Antwort strömt Wort für
  Wort (wie ein Sprachmodell), das gerade erzeugte Wort leuchtet kurz auf. Lange Antworten scrollen weich.
- Dokumente, Listen, Tabellen: echte Zeilen, wichtige Stellen werden mit einem wandernden Leuchtmarker
  hervorgehoben, während der Satz sie nennt.
- Zahlen zählen hoch, Häkchen zeichnen sich, Kreuze streichen durch.

## 2. Kamera
- Jede Szene hat eine virtuelle Kamera (Position und Maßstab), gesteuert über Satzmarken (`cue`, `word`):
  Wenn ein Satz ein Element nennt, fährt die Kamera weich darauf zu (Feder, keine lineare Bewegung).
- Zwischen den Gruppen einer Szene schwenkt sie, am Szenenende zieht sie leicht auf.
- Ebenen mit Tiefe (Parallaxe): Hintergrund bewegt sich langsamer als der Vordergrund.

## 3. Übergänge zwischen Szenen
- Kein Ausblenden auf Schwarz. Die Szenen überlappen um etwa 0,5 s.
- Formen: Durchflug (Kamera fliegt in ein Element, das zur nächsten Szene wird), Lichtwischer (heller Streifen
  wischt über das Bild), gemeinsames Element (Match-Cut: ein Symbol wandert und verwandelt sich).
- Je Video höchstens drei Übergangsarten, damit es ruhig bleibt.

## 4. Licht und Tiefe
- Hintergrund: langsam treibende, weiche Farbflächen in der Akzentfarbe der Szene (stark gedämpft), dazu
  Vignette und feines Korn. Das Punktfeld bleibt als leiser Untergrund.
- Fokus: Das Element, über das gerade gesprochen wird, bekommt einen leuchtenden, umlaufenden Rand;
  die übrigen Elemente werden leicht abgedunkelt und unscharf.
- Symbole zeichnen sich beim Erscheinen mit dem Strich (Strichlänge animiert), statt nur einzublenden.

## 5. Schrift
- Überschriften bauen sich Wort für Wort auf (Feder, kurze Unschärfe, die sich löst).
- Kernsätze bekommen eine Markierung, die mit dem gesprochenen Wort mitläuft.
- Lesbarkeit geht vor: mindestens 34 px für Fließtext im Bild, jede Zeile steht lange genug.

## 6. Bildaufbau
- Die ganze Fläche nutzen (1920 x 1080, Rand 110 px). Keine Szene mit einer leeren Bildhälfte.
- Pro Szene ein Hauptmotiv plus zwei bis drei Details, die das Gesagte zeigen (Beispiel, Zahl, Folge).
- Bewegung hat einen Grund: Sie zeigt, was der Satz sagt. Nichts wackelt dauerhaft ohne Bedeutung.

## 7. Technik (Remotion)
- Alles hängt an `useCurrentFrame()`; keine CSS-Animationen. Federn über `spring`, Kurven über `interpolate`
  mit Easing.
- Neue gemeinsame Bausteine in `src/studio.jsx` (Kamera, Ebene, Licht, Fokusrand, ChatFenster, Strom-Text,
  Tipptext, Marker, Zähler, Zeichen-Symbol, Übergänge). Szenen nutzen diese Bausteine statt eigener Kopien.
- `Szene` und `Film` (lib.jsx, Root.jsx) bekommen den Überlapp der Übergänge, ohne die Zeitpläne zu ändern.
- Renderzeit im Blick behalten: Unschärfe sparsam (teuer), höchstens zwei unscharfe Ebenen gleichzeitig.

## Abnahme je Video
1. Standbilder je Satz UND aus der Mitte jeder Animation und jedes Übergangs (Kontaktbogen).
2. Prüfen: kein Platzhalter, nichts abgeschnitten, keine leere Hälfte, Fokus stimmt mit dem Satz, Text lesbar.
3. Erst dann rendern, danach 6 zufällige Standbilder aus dem fertigen Video ansehen.
