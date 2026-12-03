// Studio-Stil (docs/videos-stil-studio.md): Wer, Was, Wie mit echten Prompt-Karten der Live-Seite, tippenden Eingaben und strömenden Antworten.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Bewegt, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, anteil } from "../studio-r3a.jsx";
import karte0 from "../img/studio/prompts-alltag-karte0.png";
import karte1 from "../img/studio/prompts-alltag-karte1.png";

const KARTE = { x: 110, y: 215, w: 1700 };
const K0 = { ...KARTE, h: Math.round((1700 * 314) / 1792) };
const K1 = { ...KARTE, h: Math.round((1700 * 362) / 1792) };

// ---------- 1 Drei Bausteine
const DreiBausteine = () => {
  const { t, cue, word, end } = useCues();
  const B = [
    ["user", "Wer", "Rolle der KI", C.blue, word(1, "Wer antwortet"), "Du bist Reiseberater."],
    ["target", "Was", "die Aufgabe", C.orange, word(1, "Was soll"), "Plane drei Tage Hamburg für zwei Erwachsene und ein Kind."],
    ["list", "Wie", "Form und Länge", C.green, word(1, "Wie soll"), "Gib mir je Tag eine Liste."],
  ];
  const kopf = [word(0, "Wer"), word(0, "Was"), word(0, "Wie")];
  return (
    <Buehne titel="Drei Bausteine" f={C.blue}
      kamera={[NEUTRAL(0), { t: cue(1) - 0.2, x: 960, y: 580, s: 1.04, d: 1.3 }, NEUTRAL(end(1) + 0.2, 1.4)]}
      fokus={[...B.map((b, i) => R(b[4] - 0.1, 110 + i * 580, 215, 540, 330, b[3])), R(end(1) - 0.9, 110, 590, 1700, 405, C.blue)]} dim={0.4}>
      {B.map(([ic, n, sub, f, at], i) => (
        <Kachel key={n} x={110 + i * 580} y={215} w={540} h={330} ab={0.3 + i * 0.4} f={f} icon={ic} t={n} sub={sub} size={72} />
      ))}
      <Karte x={110} y={590} w={1700} h={405} f={C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 34, fontWeight: 700, color: C.mute }}>So sieht die Frage aus</div>
      </Karte>
      {B.map(([ic, n, sub, f, at, text], i) => (
        <React.Fragment key={n}>
          <div style={{ position: "absolute", left: 150, top: 668 + i * 108, width: 150, height: 70, borderRadius: 35, background: f + "30", border: `3px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 36, fontWeight: 800, color: f, opacity: sp(t, 1.4 + i * 0.4, 0.4) }}>{n}</div>
          <Tipp ab={at + 0.15} cps={34} text={text} x={330} y={672 + i * 108} w={1450} size={46} color={C.text} f={f} ende={at + 0.15 + text.length / 34 + 0.3} />
        </React.Fragment>
      ))}
    </Buehne>
  );
};

// ---------- 2 Beispiel Einkauf
const ANT_EINKAUF = "# Fünf Abendessen\n- Montag: Linsensuppe mit Brot\n- Dienstag: Spaghetti mit Tomatensauce\n- Mittwoch: Kartoffelpfanne mit Quark\n- Donnerstag: Reis mit Gemüse\n- Freitag: Nudelauflauf\n# Einkaufsliste\n- Obst und Gemüse: Kartoffeln, Möhren, Zwiebeln, Paprika\n- Kühlregal: Quark, Käse, Milch\n- Nudeln und Reis: Spaghetti, Reis, Linsen";
const Einkauf = () => {
  const { t, cue, word, end, dur } = useCues();
  const m1 = { wer: "du", text: "Du bist Ernährungsberaterin. Plane fünf günstige Abendessen für zwei Erwachsene und zwei Kinder. Schreibe die Einkaufsliste dazu, sortiert nach Supermarktabteilung.", ab: cue(1) + 0.4, cps: 95 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: ANT_EINKAUF, ab: s1 + 0.1, denk: 0.6, bis: dur - 1.0 }];
  const wer = word(0, "Du bist"), was = word(0, "Plane"), wie = cue(1);
  const a = (ax, ay, aw, ah) => anteil(K0, ax, ay, aw, ah);
  const f1 = a(0.015, 0.26, 0.26, 0.17), f2 = a(0.25, 0.26, 0.47, 0.17), f3 = a(0.02, 0.42, 0.6, 0.17);
  return (
    <Buehne titel="Beispiel Einkauf" f={C.green}
      kamera={[NEUTRAL(0), { t: wer, x: 960, y: 420, s: 1.04, d: 1.3 }, { t: wie + 0.4, x: 960, y: 600, s: 1.04, d: 1.4 }, NEUTRAL(dur - 1.2, 1.4)]}
      fokus={[R(wer - 0.1, f1.x, f1.y, f1.w, f1.h, C.blue), R(was - 0.1, f2.x, f2.y, f2.w, f2.h, C.orange), R(wie - 0.1, f3.x, f3.y, f3.w, f3.h, C.green), R(s1 + 0.2, 110, 480, 1700, 515, C.green)]} dim={0.4}>
      <Bewegt ab={wie + 0.3} bis={wie + 1.3} s={0.6} hell={0.7} ursprung="110px 215px">
        <Bild {...K0} src={karte0} ab={0.2} f={C.green} fit="fill" zoom={[1, 1]} />
        <Karte x={110} y={535} w={1700} h={460} f={C.green} ab={0.8}>
          <div style={{ position: "absolute", left: 36, top: 18, fontSize: 32, fontWeight: 700, color: C.mute }}>In drei Bausteine zerlegt</div>
        </Karte>
        {[["Wer", C.blue, wer, "Du bist Ernährungsberaterin."], ["Was", C.orange, was, "Plane fünf günstige Abendessen für zwei Erwachsene und zwei Kinder."], ["Wie", C.green, wie, "Schreibe die Einkaufsliste dazu, sortiert nach Supermarktabteilung."]].map(([n, f, at, tx], i) => (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 150, top: 625 + i * 118, width: 150, height: 66, borderRadius: 33, background: f + "30", border: `3px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, color: f, opacity: sp(t, at - 0.2, 0.4) }}>{n}</div>
            <Tipp ab={at} cps={34} text={tx} x={330} y={628 + i * 118} w={1450} size={42} f={f} ende={at + tx.length / 34 + 0.3} />
          </React.Fragment>
        ))}
      </Bewegt>
      <ChatFenster x={110} y={480} w={1700} h={515} titel="Im Chat ausprobiert" msgs={msgs} size={34} eingabe={false} f={C.green} fk={C.green} ab={wie + 0.5} />
    </Buehne>
  );
};

// ---------- 3 Beispiel Brief
const Brief = () => {
  const { t, cue, word, end, dur } = useCues();
  const zeilen = [
    ["Betreff: Heizung im Wohnzimmer ausgefallen", 800, null],
    ["Sehr geehrte Frau Beispiel,", 800, null],
    ["die Heizung im Wohnzimmer ist seit zwei Wochen kalt.", 800, "seit zwei Wochen"],
    ["Ich bitte Sie um einen Reparaturtermin in dieser Woche.", 800, null],
    ["Mit freundlichen Grüßen", 800, null],
  ];
  const t0 = word(0, "Schreibe") + 0.2;
  const dok = (i) => t0 + i * 0.95;
  const jb = cue(1), uf = cue(2);
  const A = [["alert", "Problem: Heizung kalt", C.red], ["clock", "Seit: zwei Wochen", C.orange], ["calendar", "Wunsch: Reparaturtermin", C.green]];
  const U = [["pin", "Ziel: Hamburg", C.blue], ["calendar", "Dauer: drei Tage", C.orange], ["heart", "Wichtig: wenig Fußwege", C.green]];
  const wechsel = ease(t, uf - 0.1, uf + 0.5);
  return (
    <Buehne titel="Beispiel Brief" f={C.blue}
      kamera={[NEUTRAL(0), { t: t0, x: 700, y: 640, s: 1.04, d: 1.3 }, { t: jb, x: 1200, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.3, K1.x, K1.y, K1.w, K1.h, C.blue), R(t0, 110, 590, 960, 405, C.blue), R(word(1, "genauer") - 0.1, 1110, 590, 700, 405, C.orange), R(uf, 1110, 590, 700, 405, C.green)]} dim={0.4}>
      <Bild {...K1} src={karte1} ab={0.2} f={C.blue} fit="fill" zoom={[1, 1]} />
      <Karte x={110} y={590} w={960} h={405} f={C.blue} ab={t0 - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 18, fontSize: 30, fontWeight: 700, color: C.mute }}>Antwort der KI</div>
      </Karte>
      <div style={{ position: "absolute", left: 150, top: 668, width: 880 }}>
        {zeilen.map(([z, w, mk], i) => {
          const n = Math.max(0, Math.min(z.length, Math.floor((t - dok(i)) * 46)));
          const txt = z.slice(0, n);
          const eiter = mk && n >= z.length;
          return (
            <div key={i} style={{ fontSize: 38, fontWeight: i === 0 ? 800 : 500, lineHeight: 1.45, height: 56, whiteSpace: "nowrap", color: i === 0 ? C.text : "#e5e5ea" }}>
              {eiter ? <>{z.slice(0, z.indexOf(mk))}<Marker ab={word(1, "genauer")} bis={word(1, "genauer") + 1.0} f={C.orange}>{mk}</Marker>{z.slice(z.indexOf(mk) + mk.length)}</> : txt}
            </div>
          );
        })}
      </div>
      {A.map(([ic, tx, f], i) => (
        <div key={tx} style={{ opacity: 1 - wechsel }}>
          <Etikett x={1110} y={590 + i * 140} w={700} h={125} size={40} ab={jb + 0.2 + i * 0.5} f={f} icon={ic} t={tx} ton={i === 0} />
        </div>
      ))}
      {U.map(([ic, tx, f], i) => (
        <div key={tx} style={{ opacity: wechsel }}>
          <Etikett x={1110} y={590 + i * 140} w={700} h={125} size={40} ab={uf + 0.2 + i * 0.5} f={f} icon={ic} t={tx} ton={i === 0} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 1110, top: 560, fontSize: 30, fontWeight: 800, color: wechsel > 0.5 ? C.green : C.orange, opacity: sp(t, jb, 0.5) }}>{wechsel > 0.5 ? "Urlaubsplan" : "Ihre Angaben ersetzen die Beispiele"}</div>
    </Buehne>
  );
};

// ---------- 4 Dann prüfen
const Pruefen = () => {
  const { t, cue, word, end, dur } = useCues();
  const zusatz = "Sag mir am Ende, was du nicht sicher weißt und was ich selbst nachprüfen sollte.";
  const m1 = { wer: "du", text: "Plane mir drei Abendessen für die Woche. " + zusatz, ab: 0.3, cps: 40, marks: [{ text: zusatz, ab: word(0, "Sag mir"), f: C.orange }] };
  const s1 = sendeZeit(m1);
  const ant = "# Drei Abendessen\n- Montag: Linsensuppe\n- Dienstag: Gemüsepfanne mit Reis\n- Mittwoch: Nudeln mit Tomatensauce\n# Nicht sicher\n- Preise schwanken je nach Geschäft.\n- Prüfe selbst: Allergien und Haltbarkeit.";
  const ka = Math.max(s1 + 0.1, cue(0) + 2.2);
  const msgs = [m1, { wer: "ki", text: ant, ab: ka, denk: 0.5, bis: ka + 5.5 }];
  return (
    <Buehne titel="Dann prüfen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.5, x: 800, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.3, x: 1100, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.3, 110, 860, 1010, 135, C.blue), R(word(0, "Sag mir") - 0.1, 1170, 205, 640, 330, C.orange), R(ka + 0.2, 110, 205, 1010, 640, C.orange), R(word(1, "erinnert") - 0.1, 1170, 570, 640, 205, C.green), R(word(1, "ersetzt") - 0.1, 1170, 790, 640, 205, C.red)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1010} h={790} titel="KI-Chat" msgs={msgs} size={34} f={C.blue} fk={C.green} ab={0.1} />
      <Karte x={1170} y={205} w={640} h={330} f={C.orange} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 30, fontWeight: 700, color: C.mute }}>Der Satz am Ende jeder Frage</div>
        <div style={{ position: "absolute", left: 36, top: 84, width: 570, fontSize: 40, fontWeight: 700, lineHeight: 1.3 }}>
          „<Marker ab={word(0, "Sag mir")} bis={word(0, "Sag mir") + 2.0} f={C.orange}>{zusatz}</Marker>“
        </div>
      </Karte>
      <Karte x={1170} y={570} w={640} h={205} f={C.green} ab={word(1, "erinnert") - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 38 }}><ZeichenSymbol name="search" size={120} color={C.green} sw={1.5} ab={word(1, "erinnert")} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 190, top: 42, width: 430, fontSize: 44, fontWeight: 800, color: C.green, lineHeight: 1.15 }}>Erinnert Sie ans Prüfen</div>
        <div style={{ position: "absolute", left: 190, top: 140, width: 430, fontSize: 32, fontWeight: 500, color: C.mute }}>Ein Haken mit Lupe</div>
      </Karte>
      <Karte x={1170} y={790} w={640} h={205} f={C.red} ab={word(1, "ersetzt") - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 38 }}><ZeichenSymbol name="alert" size={110} color={C.red} sw={1.7} ab={word(1, "ersetzt")} dauer={0.9} /></div>
        <div style={{ position: "absolute", left: 180, top: 22, width: 440, fontSize: 34, fontWeight: 800, color: C.red, lineHeight: 1.15 }}>Ersetzt das Prüfen nicht</div>
        <div style={{ position: "absolute", left: 180, top: 110, width: 440, fontSize: 30, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, word(1, "Das Modell"), 0.5) }}>
          <Marker ab={word(1, "Das Modell") + 0.1} bis={word(1, "Das Modell") + 1.6} f={C.red}>Das Modell kann sich auch dann irren.</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Zum Mitnehmen
const Mitnehmen = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = [["Wer", C.blue, "user", word(0, "Wer"), "Du bist Reiseberater."], ["Was", C.orange, "target", word(0, "Was"), "Plane drei Tage Hamburg für zwei Erwachsene und ein Kind."], ["Wie", C.green, "list", word(0, "Wie"), "Gib mir je Tag eine Liste."], ["prüfen", C.red, "search", word(0, "prüfen"), "Sag mir am Ende, was ich nachprüfen soll."]];
  const priv = [["Passwort", "lock"], ["Adresse", "pin"], ["Krankheit", "heart"]];
  const swap = ease(t, cue(1) - 0.2, cue(1) + 0.4);
  return (
    <Buehne titel="Zum Mitnehmen" f={C.blue}
      kamera={[NEUTRAL(0), { t: cue(1) - 0.2, x: 960, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...B.map((b, i) => R(b[3] - 0.1, 110 + i * 435, 215, 395, 190, b[1])), R(cue(1), 110, 790, 830, 205, C.red), R(word(1, "Erfundene") - 0.1, 980, 790, 830, 205, C.green)]} dim={0.4}>
      {B.map(([n, f, ic, at], i) => (
        <Kachel key={n} x={110 + i * 435} y={215} w={395} h={190} ab={0.3 + i * 0.4} f={f} icon={ic} t={n} nr={i + 1} size={52} />
      ))}
      <div style={{ opacity: 1 - swap }}>
        <Karte x={110} y={440} w={1700} h={330} f={C.blue} ab={1.2}>
          <div style={{ position: "absolute", left: 36, top: 20, fontSize: 32, fontWeight: 700, color: C.mute }}>Dein Prompt zum Merken</div>
        </Karte>
        {B.map(([n, f, ic, at, text], i) => (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 150, top: 512 + i * 62, width: 150, height: 50, borderRadius: 26, background: f + "30", border: `3px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800, color: f, opacity: sp(t, at, 0.4) }}>{n}</div>
            <Tipp ab={at + 0.1} cps={36} text={text} x={330} y={510 + i * 62} w={1450} size={38} f={f} ende={at + 0.1 + text.length / 36 + 0.3} />
          </React.Fragment>
        ))}
      </div>
      <div style={{ opacity: swap }}>
        <Karte x={110} y={440} w={1700} h={330} f={C.green} ab={cue(1) - 0.2} ton={false}>
          <div style={{ position: "absolute", left: 0, top: 80, width: 1700, textAlign: "center", fontSize: 64, fontWeight: 800 }}>Mehr braucht es für den Anfang nicht.</div>
          <div style={{ position: "absolute", left: 0, top: 190, width: 1700, textAlign: "center", fontSize: 44, fontWeight: 600, color: C.mute }}>Wer, Was, Wie, dann prüfen</div>
        </Karte>
      </div>
      <Karte x={110} y={790} w={830} h={205} f={C.red} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.red, display: "flex", alignItems: "center", gap: 12 }}><Ic name="lock" size={42} color={C.red} sw={1.8} />Nicht eintippen</div>
        {priv.map(([n, ic], i) => {
          const at = cue(1) + 0.5 + i * 0.45;
          return (
            <div key={n} style={{ position: "absolute", left: 24 + i * 265, top: 96, width: 250, height: 80, borderRadius: 20, background: "#1f1f23", border: "3px solid #3a3a3c", display: "flex", alignItems: "center", gap: 12, padding: "0 16px", boxSizing: "border-box", fontSize: 32, fontWeight: 700, opacity: sp(t, at, 0.4) }}>
              <Ic name={ic} size={36} color={C.red} sw={1.8} />{n}
              <Streich x={10} y={40} w={230} ab={at + 0.5} f={C.red} />
            </div>
          );
        })}
      </Karte>
      <Karte x={980} y={790} w={830} h={205} f={C.green} ab={word(1, "Erfundene") - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.green, display: "flex", alignItems: "center", gap: 12 }}><Ic name="sparkles" size={42} color={C.green} sw={1.8} />Erfundene Beispiele</div>
        <Tipp ab={word(1, "Erfundene") + 0.3} cps={28} text="Familie Muster, Musterstraße 1" x={36} y={96} w={760} size={36} f={C.green} />
        <div style={{ position: "absolute", left: 36, top: 140, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800, color: C.green, opacity: sp(t, word(1, "zum Üben"), 0.5) }}>
          <ZeichenSymbol name="check" size={46} color={C.green} sw={2.6} ab={word(1, "zum Üben") + 0.2} dauer={0.5} />Reicht zum Üben
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "drei-bausteine": DreiBausteine, "beispiel-einkauf": Einkauf, "beispiel-brief": Brief, "dann-pruefen": Pruefen, "zum-mitnehmen": Mitnehmen,
};
