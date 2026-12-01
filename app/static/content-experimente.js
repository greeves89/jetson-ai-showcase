/* Seite "Experimente, leicht erklärt": Raster aller Labore in zwei Gruppen ("denken" und "sinne"). Die Liste INHALT.experimente steht hier einmal
   und wird von der Seite selbst und vom Start der Rolle "Schule" (app.js, experimenteRaster) benutzt.
   Felder je Eintrag: id (vorhandene Seite), titel, satz (ein Satz in einfacher Sprache), symbol (lucide), hinweis (optional, kurzer Zusatz),
   gruppe ("sinne" für Labore mit Kamera oder Mikrofon, sonst "denken"). Der Start der Rolle "Schule" zeigt nur die Gruppe "denken". */
(function () {

INHALT.experimentGruppen = [
  {id: "denken", h: "Sprache, Daten und Agenten", symbol: "brain", satz: "Fragen stellen, Punkte sortieren, Netze bauen: alles direkt im Browser."},
  {id: "sinne", h: "Sehen und Hören", symbol: "scan-eye", satz: "Der Rechner wertet Bild und Ton aus. Kamera und Mikrofon starten erst, wenn du zustimmst."},
];

INHALT.experimente = [
  {id: "ml", titel: "Punkte-Labor", symbol: "chart-scatter", satz: "Setze bunte Punkte und sieh, wie der Computer neue Punkte einsortiert."},
  {id: "chat", titel: "Chat", symbol: "message-square", satz: "Stell einem Sprachmodell eine Frage und sieh Wort für Wort, wie es antwortet."},
  {id: "prompts-schule", titel: "Prompt-Vergleich", symbol: "split", satz: "Schwache und gute Frage mit Schulbeispielen, zum Kopieren und Ausprobieren."},
  {id: "sprachausgabe", titel: "Text zu Sprache", symbol: "volume-2", satz: "Schreib einen Satz und hör, wie eine Computerstimme ihn spricht."},
  {id: "neuronale-netze", titel: "Netz-Spielplatz", symbol: "network", satz: "Baue ein kleines Netz und schau zu, wie es lernt."},
  {id: "bild-als-zahlen", titel: "Pixel-Labor", symbol: "grid-3x3", satz: "Ein Bild besteht aus Zahlen. Verändere sie und sieh, was passiert.", hinweis: "Kamera nur freiwillig"},
  {id: "empfehlungen", titel: "Empfehlungs-Labor", symbol: "thumbs-up", satz: "So kommt ein Video oder Lied in deinen Feed."},
  {id: "llm-grenzen", titel: "Fehler-Spiel", symbol: "bug", satz: "Finde heraus, wo eine KI überzeugend danebenliegt."},
  {id: "echt-oder-ki", titel: "Echt oder KI?", symbol: "images", satz: "Sortiere Bilder und begründe, woran du es erkennst."},
  {id: "tokens-sprachmodelle", titel: "Token-Labor", symbol: "scissors", satz: "Sieh, in welche Stücke ein Sprachmodell deinen Text zerlegt."},
  {id: "rag", titel: "RAG-Werkstatt", symbol: "file-search", satz: "Stell Fragen an vier erfundene Dokumente und sieh, woher die Antwort kommt."},
  {id: "agent", titel: "Agent mit Werkzeugen", symbol: "wrench", satz: "Ein Sprachmodell wählt selbst ein Werkzeug und rechnet damit. Du siehst jeden Schritt."},
  {id: "agenten-planung", titel: "Agenten-Spiel", symbol: "route", satz: "Plane die Schritte eines Agenten und sieh, wo er scheitert."},
  {id: "anomalien", titel: "Anomalien-Labor", symbol: "activity", satz: "Der Rechner markiert auffällige Messwerte einer Maschine. Du stellst die Schwelle ein."},
  {id: "zeitreihen", titel: "Prognose-Labor", symbol: "trending-up", satz: "Sieh Trend und Saison einer Kurve und lass ein Stück vorhersagen."},
  {id: "tabellen-ml", titel: "Entscheidungsbaum", symbol: "git-fork", satz: "Teile Tabellendaten Schritt für Schritt und sieh, wie ein Baum entsteht."},
  {id: "bewertung", titel: "Bewertungs-Labor", symbol: "check", satz: "Verschiebe die Schwelle und sieh, wie Treffer, Fehlalarme und Übersehenes kippen."},
  {id: "verzerrung-ethik", titel: "Verzerrungs-Labor", symbol: "scale", satz: "Ein Bewerbungsmodell lernt aus schiefen Daten. Sieh, warum es unfair einlädt, auch ohne das Merkmal Gruppe."},
  {id: "agenten-sicherheit", titel: "Angriff auf einen Agenten", symbol: "shield-alert", satz: "Versuche, einen Agenten auszutricksen, und sieh, was ihn schützt."},
  {id: "klassenmodus", titel: "Klassenmodus", symbol: "users", satz: "Eine Lehrkraft startet eine Frage, die Klasse antwortet anonym, die Wand zeigt das Ergebnis.", hinweis: "Für Lehrkräfte"},
  {id: "koerperhaltung", titel: "Körperhaltung", symbol: "person-standing", satz: "Der Rechner zeichnet ein Skelett in dein Bild und zählt Kniebeugen.", gruppe: "sinne"},
  {id: "fingeralphabet", titel: "Fingeralphabet", symbol: "hand", satz: "Zeige einen Buchstaben mit der Hand und sieh, was der Rechner erkennt.", gruppe: "sinne"},
  {id: "text-lesen", titel: "Text auf Papier", symbol: "file-text", satz: "Halte ein Blatt ins Bild und lass den Text lesen, mit Warnung bei unsicheren Wörtern.", gruppe: "sinne"},
  {id: "bild-schuetzen", titel: "Bild schützen", symbol: "shield-check", satz: "Hintergrund freistellen und Gesichter verpixeln: Datenschutz zum Anfassen.", gruppe: "sinne"},
  {id: "hand-gesicht", titel: "Hände und Gesichter", symbol: "scan-face", satz: "Handpunkte, Gesten und Gesichtsausdruck im selben Bild.", gruppe: "sinne"},
  {id: "objekt", titel: "Objekterkennung", symbol: "box", satz: "Der Rechner benennt, was er sieht, und markiert es mit einem Rahmen.", gruppe: "sinne"},
  {id: "anlernen", titel: "Selbst anlernen", symbol: "focus", satz: "Zeige Beispiele und bring dem Rechner einen Gegenstand bei.", gruppe: "sinne"},
  {id: "gesicht", titel: "Gesichtserkennung", symbol: "eye", satz: "Der Rechner findet Gesichter. Was er dabei kann und was nicht, siehst du selbst.", gruppe: "sinne"},
  {id: "whisper", titel: "Sprache zu Text", symbol: "mic", satz: "Sprich einen Satz und sieh, wie der Rechner ihn aufschreibt.", gruppe: "sinne"},
];

INHALT.registriere({
  seiten: {
    experimente: {
      nav: "Experimente", typ: "lektion", gruppe: "Experimente", titel: "Experimente, leicht erklärt", symbol: "flask-conical",
      kurz: "Probiere aus, wie KI arbeitet. Zwei Gruppen: Sprache, Daten und Agenten sowie Sehen und Hören.",
      experimente: true,
      lernziele: ["Du kannst ein Experiment aussuchen und selbst ausprobieren.", "Du kannst mit eigenen Worten sagen, was dabei passiert ist."],
      abschnitte: [
        {h: "So gehst du vor",
         kurz: "Such dir ein Experiment aus, probiere es zwei Minuten aus und beschreibe dann, was passiert ist.",
         visual: {typ: "ablauf", schritte: [
          {icon: "hand", text: "Aussuchen", sub: "Ein Experiment antippen"},
          {icon: "flask-conical", text: "Ausprobieren", sub: "Zwei Minuten spielen"},
          {icon: "message-square", text: "Erklären", sub: "Mit eigenen Worten"}]},
         p: ["Die meisten Experimente haben oben das Labor zum Ausprobieren und darunter eine kurze Erklärung. Beim Prompt-Vergleich kopierst du die Beispiele in den Chat. Du musst nichts installieren und dich nirgends anmelden."]},
        {h: "Was du dabei beachten solltest",
         kurz: "Gib keine echten Namen, Passwörter oder privaten Daten ein. Zum Üben reichen erfundene Beispiele.",
         p: ["Der Chat läuft auf einem kleinen Rechner und braucht manchmal einen Moment. Wenn viel los ist, wartest du kurz oder probierst es gleich noch einmal. Die Antworten einer KI können falsch sein, prüfe sie also nach."]},
      ],
      mitnehmen: ["Eine KI lernt aus Beispielen, nicht aus Regeln.", "Zum Verstehen hilft Ausprobieren mehr als Lesen.", "Antworten einer KI prüfst du nach."],
      weiter: ["ki-hausaufgaben-fair", "prompts-fuer-schueler"],
    },
  },
  gruppen: [{name: "Experimente", seiten: ["experimente"], nach: "Start"}],
});

})();
