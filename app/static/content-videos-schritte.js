/* Videos je Lernpfad-Schritt (Studio-Stil, Dezember 2026). Wird nach allen anderen Inhalten geladen und
   ergänzt das Feld "videos" der Seiten, ohne vorhandene Videos zu entfernen. Quelle der Zuordnung: videos/texte/<id>.json (Feld "seite").
   Nur fertig gerenderte Videos stehen hier; neue kommen dazu, sobald sie gerendert und geprüft sind. */
(function () {
const ZUORDNUNG = {
  "chat": "generative-ki",
  "anlernen": "maschinelles-lernen",
  "eltern-zuhause": "eltern-ki-zuhause",
  "experimente": "experimente-ausprobieren",
  "falscher-anruf": "falscher-anruf",
  "fingeralphabet": "fingeralphabet",
  "alltag-ki-kurz": "ki-in-zwei-minuten",
  "klassenmodus": "klassenmodus",
  "koerperhaltung": "koerperhaltung",
  "lizenzen": "lizenzen",
  "objekt": "objekterkennung",
  "schule-lehrkraefte": "schule-lehrkraefte",
  "schule-stunde-1": "schule-stunde-1",
  "schule-stunde-2": "schule-stunde-2",
  "schule-stunde-3": "schule-stunde-3",
  "selbst-bauen": "selbst-bauen-jetson",
  "whisper": "sprache-zu-text",
  "uc-handwerk": "uc-handwerk",
  "zusammen-ausprobieren": "zusammen-ausprobieren",
};
for (const [seite, video] of Object.entries(ZUORDNUNG)) {
  const s = INHALT.seiten[seite];
  if (!s) continue;
  const alt = s.videos || (s.video ? [s.video] : []);
  if (!alt.includes(video)) s.videos = [video, ...alt];
}
})();
