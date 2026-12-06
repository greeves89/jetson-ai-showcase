// Fehlermuster der Sie-Fassung (gemeinsam fuer tests/anrede-grammatik.mjs und tests/anrede-zusie.mjs).
// finde(text, KLAnrede) -> [{ muster, treffer, satz }]; Zitate („...“), Schreibmaschinenschrift (`...`) und Anfuehrungszeichen "..." zaehlen nicht.
export const MUSTER = {
  ichBefehl: "Ich-Satz mit Befehlsform (\"Ich ... <Verb>en Sie\")",
  duVerb: "Du-Verbform (-st) in der Sie-Fassung",
  duWort: "du/dein/dich/dir in der Sie-Fassung",
  befehlOhneSie: "Befehl ohne Sie in einer Reihe mit \"... Sie\"",
  doppelpunkt: "Befehl klein nach Doppelpunkt (\"...: bitten Sie\")",
  sieKleinVerb: "Sie-Befehl mit kleingeschriebenem Satzanfang",
};

// Die Endung -st ist mehrdeutig (er liest, es passt, sie lässt, bremst, bewusst, möglichst ...). Als Du-Form zaehlt ein Wort nur,
// wenn es zu den eindeutigen Formen gehoert (bist, hast, kannst, weißt ...) oder regelmaessig auf -st endet und kein Stamm auf s, ß, x, z ist.
const EINDEUTIG = new Set(("bist hast wirst kannst musst darfst willst sollst magst weißt gibst siehst nimmst hilfst sprichst fährst läufst schläfst trägst hältst triffst wirfst brichst " +
  "empfiehlst tust fängst rätst fällst lädst schlägst gefällst wäschst könntest würdest hättest wärst solltest müsstest dürftest möchtest wolltest konntest musstest warst hattest wusstest " +
  "durftest gabst sahst ließest gingst kamst fandest gehst stehst bleibst").split(/\s+/));
const KEIN_DU = new Set(("erst zuerst meist meistens nächst nächsten höchst längst zuletzt jüngst mindest wenigst größt kleinst best beste besten bestens möglichst zunächst bewusst " +
  "ernst angst herbst obst kunst dienst gunst dunst durst forst last list mist post host most test kost frost lust faust brust gast vorerst allerdings wenigstens schnellst " +
  "höchstens spätestens frühestens mindestens größtenteils zumindest ehest nächstens baldigst").split(/\s+/));
const MEHRDEUTIG = /(?:[sßxz]t|chst|[sßxz]st)$/;
/** Ein Wort in der Sie-Fassung, das nach 2. Person Singular aussieht? */
function istDuVerb(w, K) {
  if (KEIN_DU.has(w) || /^(?:ge|zu|ab|vor|aus|an|auf|ein|er|ver|be)[a-zäöüß]*(?:mst|nst|tst|lst|rst)$/.test(w) && /^ge/.test(w)) return false;
  if (EINDEUTIG.has(w)) return true;
  if (MEHRDEUTIG.test(w) || /(?:ichst|ächst|öchst|ngst)$/.test(w)) return false;
  return !!(K.duVerb && K.duVerb(w, false));
}
// Sie als Anrede im Satz (nicht "Sie" = sie am Satzanfang)
const SIE_ANREDE = /[a-zäöüß,;:)] Sie\b|(?:^|[.!?]\s*)Sie (?:können|müssen|dürfen|sollten|sind|haben|werden|wollen|möchten|verstehen|wissen|sehen|brauchen|erkennen|lernen|bekommen|erhalten|finden|prüfen)\b|\bIhn?(?:en|e|re[nms]?)\b/;

const ohneZitate = (t) => t.replace(/`[^`]*`/g, " ").replace(/„[^“]*“/g, " ").replace(/"[^"]*"/g, " ").replace(/\[\[[^\]]*\]\]/g, " ").replace(/\*\*/g, "").replace(/\{\{[^|}]*\|([^}]*)\}\}/g, "$1");

export function finde(text, K) {
  const gefunden = [];
  if (typeof text !== "string" || !text) return gefunden;
  const t = ohneZitate(text);
  // Satzteile: an Satzzeichen und Zeilenumbruechen trennen; der Doppelpunkt bleibt im Text fuer das Muster "doppelpunkt"
  const saetze = t.split(/(?<=[.!?])\s+|\n+/);
  const melde = (muster, treffer, satz) => gefunden.push({ muster, treffer, satz: satz.trim().slice(0, 140) });
  for (const s of saetze) {
    if (!s.trim()) continue;
    // Ich-Satz mit Befehlsform: "Ich lege auf und rufen Sie ...", "Ich gebe nichts heraus, legen Sie auf"
    // (Fragesaetze mit Modalverb wie "..., können Sie meinen Weg prüfen?" sind in Ordnung)
    let m = /\b(?:[Ii]ch|[Ww]ir|[Mm]an)\b[^.!?;:]*?(?<![A-Za-zÄÖÜäöüß])((?!(?:können|könnten|müssen|dürfen|wollen|sollen|sollten|möchten|würden|haben|sind|werden|wissen|mögen|brauchen)(?![A-Za-zÄÖÜäöüß]))[a-zäöüß]+en Sie)\b/.exec(s);
    if (m) melde("ichBefehl", m[1], s);
    // Du-Verbformen
    if (SIE_ANREDE.test(s)) for (const w of s.match(/(?<![A-Za-zÄÖÜäöüß])[a-zäöüß]{4,}(?![A-Za-zÄÖÜäöüß-])/g) || []) {
      if (/st$/.test(w) && istDuVerb(w, K)) melde("duVerb", w, s);
    }
    // du/dein/dich/dir
    const r = K.reste ? K.reste(s, "sie") : [];
    if (r.length) melde("duWort", r.join(","), s);
    // Befehl ohne Sie: Satzanfang oder nach "und"/"oder"/Komma ein Du-Befehl, im Satz kommt "<Verb>en Sie" vor
    if (/\b[A-Za-zäöüÄÖÜß]+en Sie\b/.test(s)) {
      const toks = [...s.matchAll(/[A-Za-zÄÖÜäöüß]+/g)].map((x) => ({ w: x[0], i: x.index }));
      for (let i = 0; i < toks.length - 1; i++) {
        const vor = i ? s.slice(toks[i - 1].i + toks[i - 1].w.length, toks[i].i) : "";
        const anfang = i === 0 || (/^\s+$/.test(vor) && /^(und|oder|dann)$/i.test(toks[i - 1].w)) || /^\s*,\s*$/.test(vor);
        if (!anfang || (i > 0 && /^[A-ZÄÖÜ]/.test(toks[i].w)) || toks[i + 1].w === "Sie" || !K.duBefehlWort || !K.duBefehlWort(toks[i].w)) continue;
        if (i === 0 && /^[A-ZÄÖÜ]/.test(toks[i + 1].w) && /^(Frage|Suche|Rede|Liebe|Rate|Stimme|Teile|Reihe|Ruhe|Stelle|Lade)$/.test(toks[i].w) && !/\b(und|oder)\b/.test(s)) continue;
        melde("befehlOhneSie", toks[i].w, s);
        break;
      }
    }
    // Doppelpunkt: danach beginnt ein ganzer Befehl klein
    m = /:\s+([a-zäöüß]+en Sie\b)/.exec(s);
    if (m) melde("doppelpunkt", m[1], s);
  }
  return gefunden;
}
