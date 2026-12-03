// Studio-Stil (docs/videos-stil-studio.md): Punktefeld mit Grenzlinie, Chat mit Fehler, Kartenstapel, echte Bildschirmfotos aus dem Labor.
import React from "react";
import { useCues, sp, ease, lerp, rnd, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, Kreis, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett, Pfeil, Ring } from "../studio-r1.jsx";
import imgPunkte from "../img/studio/zusammen-punkte-labor.jpg";
import imgSpiel from "../img/studio/zusammen-echt-oder-ki.jpg";

const Nein = ({ x, y, w, ab, f = C.red, rot = 0 }) => {
  const { t } = useCues();
  return <div style={{ position: "absolute", left: x, top: y, width: w * ease(t, ab, ab + 0.5), height: 8, borderRadius: 4, background: f, boxShadow: `0 0 18px ${f}`, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", pointerEvents: "none" }} />;
};

// ---------- 1 Ein Gerät, zwei Stühle
const Geraet = () => {
  const { t, cue, word } = useCues();
  const E = [["grid", "Punkte-Labor", C.blue, word(0, "Drei")], ["search", "Antwort prüfen", C.orange, word(0, "Drei") + 0.7], ["image", "Echt oder KI?", C.green, word(0, "Drei") + 1.4]];
  return (
    <Buehne titel="Ein Gerät, zwei Stühle" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.7, x: 960, y: 560, s: 1.03 }, { t: 6.4, x: 1000, y: 620, s: 1.04 }, NEUTRAL(9.2, 1.3)]}
      fokus={[R(word(0, "ein Gerät") - 0.2, 110, 600, 830, 385, C.blue), R(cue(1) - 0.1, 980, 600, 830, 385, C.red)]} dim={0.3}>
      {E.map(([ic, n, f, at], i) => (
        <Karte key={n} x={110 + i * 575} y={225} w={550} h={340} f={f} ab={at - 0.3} r={32}>
          <div style={{ position: "absolute", left: 30, top: 26, width: 64, height: 64, borderRadius: 32, background: f, color: "#000", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <div style={{ position: "absolute", right: 30, top: 20 }}><ZeichenSymbol name={ic} size={96} color={f} sw={1.6} ab={at} dauer={0.9} /></div>
          <div style={{ position: "absolute", left: 30, top: 150, width: 490, fontSize: 52, fontWeight: 800 }}>{n}</div>
          <div style={{ position: "absolute", left: 30, top: 240, display: "flex", alignItems: "center", gap: 12, fontSize: 38, fontWeight: 700, color: C.mute }}><Ic name="timer" size={46} color={C.mute} sw={1.8} />etwa 10 Minuten</div>
        </Karte>
      ))}
      <Karte x={110} y={600} w={830} h={385} f={C.blue} ab={Math.min(word(0, "ein Gerät") - 0.3, 2.6)}>
        <div style={{ position: "absolute", left: 40, top: 30 }}><ZeichenSymbol name="laptop" size={180} color={C.blue} sw={1.3} ab={word(0, "ein Gerät")} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 270, top: 40, fontSize: 56, fontWeight: 800 }}>Ein Gerät</div>
        {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 270 + i * 140, top: 150, opacity: sp(t, word(0, "zwei Personen") + i * 0.4, 0.5) }}><Ic name="user" size={110} color={C.green} sw={1.6} /></div>)}
        <div style={{ position: "absolute", left: 40, top: 300, fontSize: 46, fontWeight: 800, opacity: sp(t, word(0, "zwei Personen"), 0.5) }}>Zwei Personen, zwei Stühle</div>
      </Karte>
      <Karte x={980} y={600} w={830} h={385} f={C.red} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 40, top: 40, display: "flex", gap: 40 }}>
          {[["user", "Anmeldung"], ["camera", "Kamera"]].map(([ic, n], i) => (
            <div key={n} style={{ position: "relative", textAlign: "center", width: 330 }}>
              <Ic name={ic} size={150} color={C.red} sw={1.5} />
              <div style={{ fontSize: 50, fontWeight: 800, marginTop: 10 }}>Keine {n}</div>
              <Nein x={40} y={70} w={250} ab={cue(1) + 0.4 + i * 0.7} rot={-35} />
            </div>
          ))}
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Das Punkte-Labor
const PUNKTE = Array.from({ length: 14 }, (_, i) => {
  const kat = i % 2 === 0;
  return { x: (kat ? 190 : 560) + (rnd(i * 7.3 + 1) - 0.5) * 230, y: (kat ? 300 : 450) + (rnd(i * 3.1 + 9) - 0.5) * 280, f: kat ? C.blue : C.orange };
});
const Punkte = () => {
  const { t, cue, word } = useCues();
  const a = (i) => 1.2 + i * 0.5;
  const g = ease(t, word(1, "einordnet") - 0.6, word(1, "einordnet") + 0.6);
  const np = ease(t, word(1, "einordnet") + 0.8, word(1, "einordnet") + 1.6);
  const fy = word(1, "Fragen Sie");
  const NX = 330, NY = 370;
  const farbe = np > 0.95 ? C.blue : "#fff";
  return (
    <Buehne titel="Das Punkte-Labor" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 6.0, x: 1000, y: 580, s: 1.04 }, NEUTRAL(16.0, 1.4)]}
      fokus={[R(0.9, 110, 225, 1100, 760, C.blue), R(word(1, "einordnet") + 0.6, 330, 330, 120, 120, C.blue), R(fy - 0.1, 1260, 225, 550, 330, C.orange)]} dim={0.3}>
      <Karte x={110} y={225} w={1100} h={760} f={C.blue} ab={0.4}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 36, fontWeight: 700, color: C.mute }}>Spielfeld</div>
        <svg style={{ position: "absolute", left: 20, top: 90, width: 1060, height: 640, overflow: "visible" }}>
          <rect x={0} y={0} width={1060} height={640} rx={20} fill="#0d0d10" stroke="#2c2c2e" strokeWidth={3} />
          <polygon points="0,0 560,0 360,640 0,640" fill={C.blue} opacity={0.12 * g} />
          <polygon points="560,0 1060,0 1060,640 360,640" fill={C.orange} opacity={0.12 * g} />
          <line x1={560} y1={0} x2={360} y2={640} stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={g} />
          {PUNKTE.map((p, i) => {
            const e = sp(t, a(i), 0.5);
            return t < a(i) ? null : <circle key={i} cx={p.x + 80} cy={p.y + 40} r={20 * e} fill={p.f} stroke="#000" strokeWidth={3} style={{ filter: `drop-shadow(0 0 ${14 * (1 - e) + 4}px ${p.f})` }} />;
          })}
          {np > 0 && <circle cx={lerp(560, NX, np)} cy={lerp(40, NY, np)} r={24} fill={farbe} stroke="#000" strokeWidth={3} style={{ filter: `drop-shadow(0 0 16px ${farbe})` }} />}
        </svg>
        {np > 0.95 && <div style={{ position: "absolute", left: NX + 60, top: NY + 36, fontSize: 40, fontWeight: 800, color: C.blue }}>Katze?</div>}
      </Karte>
      <Zeit von={0.3} bis={fy - 0.4}>
        <Etikett x={1260} y={225} w={550} h={130} ab={0.7} f={C.green} icon="pointer" t="Abwechselnd Punkte setzen" size={34} />
        <Etikett x={1260} y={375} w={550} h={120} ab={word(0, "Katzen") - 0.2} f={C.blue} icon="smile" t="Blau: Katzen" size={40} />
        <Etikett x={1260} y={515} w={550} h={120} ab={word(0, "Hunde") - 0.2} f={C.orange} icon="heart" t="Orange: Hunde" size={40} />
      </Zeit>
      <Zeit von={fy - 0.4}>
        <Karte x={1260} y={225} w={550} h={410} f={C.orange} ab={fy - 0.2}>
          <div style={{ position: "absolute", left: 30, top: 24 }}><ZeichenSymbol name="help" size={80} color={C.orange} sw={1.7} ab={fy} dauer={0.8} /></div>
          <Tipp x={30} y={120} w={490} ab={fy + 0.2} text="Was wäre, wenn wir nur Katzen mit langen Ohren zeigen?" cps={14} size={36} f={C.orange} />
        </Karte>
      </Zeit>
      <Bild x={1260} y={665} w={550} h={320} src={imgPunkte} ratio={0.94} fy={0.85} ab={3.0} f={C.blue} tag="Aus dem Labor" />
    </Buehne>
  );
};

// ---------- 3 Eine Antwort prüfen
const Pruefen = () => {
  const { t, cue, word } = useCues();
  const m = { wer: "du", text: "Wie viele Spieler stehen beim Fußball pro Mannschaft auf dem Feld?", ab: 1.2, cps: 30 };
  const sm = sendeZeit(m);
  const msgs = [{ wer: "ki", text: "Hallo! Was möchtest du wissen?", ab: 0.3, denk: 0.3, bis: 1.0 }, m, { wer: "ki", text: "Auf dem Feld stehen zwölf Spieler pro Mannschaft.", ab: sm + 0.1, denk: 0.4, bis: sm + 2.0 }];
  const q = word(1, "zweite Quelle"), w = word(1, "Wo lag");
  return (
    <Buehne titel="Eine Antwort prüfen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 7.6, x: 1150, y: 580, s: 1.04 }, NEUTRAL(14.0, 1.3)]}
      fokus={[R(m.ab, 110, 878, 1000, 112, C.blue), R(q, 1160, 225, 650, 360, C.green), R(w - 0.1, 1160, 625, 650, 360, C.orange)]} dim={0.3}>
      <ChatFenster x={110} y={225} w={1000} h={760} titel="Chat" msgs={msgs} size={38} f={C.blue} fk={C.orange} ab={0.2} />
      <Zeit von={0.3} bis={q - 0.4}>
        <Karte x={1160} y={225} w={650} h={760} f={C.orange} ab={0.8}>
          <div style={{ position: "absolute", left: 40, top: 40 }}><ZeichenSymbol name="heart" size={150} color={C.orange} sw={1.4} ab={1.0} dauer={1.1} /></div>
          <div style={{ position: "absolute", left: 40, top: 240, width: 570, fontSize: 40, fontWeight: 600, color: C.mute }}>Das Kind fragt nach etwas, das es gut kennt</div>
          <div style={{ position: "absolute", left: 40, top: 400, width: 570, fontSize: 70, fontWeight: 800, lineHeight: 1.1, opacity: sp(t, word(0, "Hobby") - 0.3, 0.5) }}><Marker ab={word(0, "Hobby")} bis={word(0, "Hobby") + 1.2} f={C.orange}>Das Hobby</Marker></div>
        </Karte>
      </Zeit>
      <Zeit von={q - 0.4}>
        <Karte x={1160} y={225} w={650} h={360} f={C.green} ab={q - 0.2}>
          <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green }}><Ic name="book" size={56} color={C.green} sw={1.8} />Zweite Quelle: Regelheft</div>
          <div style={{ position: "absolute", left: 30, top: 130, width: 590, fontSize: 46, fontWeight: 700, lineHeight: 1.25 }}>Jede Mannschaft hat <span style={{ color: C.green }}>elf</span> Spieler auf dem Feld.</div>
          <div style={{ position: "absolute", right: 24, bottom: 18 }}><ZeichenSymbol name="check" size={80} color={C.green} sw={2.8} ab={q + 0.8} dauer={0.5} /></div>
        </Karte>
        <Karte x={1160} y={625} w={650} h={360} f={C.orange} ab={w - 0.2}>
          <div style={{ position: "absolute", left: 30, top: 24, fontSize: 38, fontWeight: 800, color: C.orange }}>Zum Besprechen</div>
          {[["Wo lag der Chat falsch?", w + 0.2], ["Wie habt ihr es gemerkt?", w + 1.8]].map(([tx, at], i) => (
            <div key={tx} style={{ position: "absolute", left: 30, top: 110 + i * 110, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, opacity: sp(t, at, 0.5) }}><Ic name="help" size={64} color={C.orange} sw={1.8} />{tx}</div>
          ))}
        </Karte>
      </Zeit>
      <div style={{ position: "absolute", left: 120, top: 715, opacity: ease(t, sm + 0.5, sm + 0.9) * (1 - ease(t, q, q + 0.3)) }} />
    </Buehne>
  );
};

// ---------- 4 Echt oder KI?
const Sort = () => {
  const { t, cue, word } = useCues();
  const fl = [[2.6, "echt"], [3.8, "ki"], [5.0, "echt"], [6.2, "ki"]];
  const stapel = { echt: fl.filter((q) => q[1] === "echt" && t > q[0] + 0.9).length, ki: fl.filter((q) => q[1] === "ki" && t > q[0] + 0.9).length };
  return (
    <Buehne titel="Echt oder KI?" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 3.0, x: 1150, y: 560, s: 1.04 }, { t: 8.0, x: 1150, y: 620, s: 1.04 }, NEUTRAL(11.8, 1.3)]}
      fokus={[R(word(1, "Jeder") - 0.1, 960, 740, 410, 245, C.orange), R(word(1, "War das") - 0.1, 1400, 740, 410, 245, C.green)]} dim={0.3}>
      <Bild x={110} y={225} w={800} h={760} src={imgSpiel} ratio={0.94} fy={0.04} ab={0.3} f={C.green} />
      <Etikett x={960} y={225} w={850} h={120} ab={word(0, "ausdrucken") - 0.4} f={C.blue} icon="printer" t="Kartenset ausdrucken" size={46} />
      {[["echt", "Echt", C.green, 960], ["ki", "KI", C.orange, 1400]].map(([k, n, f, x]) => (
        <Karte key={k} x={x} y={375} w={410} h={330} f={f} ab={word(0, "sortieren") - 1.2} r={30}>
          <div style={{ position: "absolute", left: 24, top: 18, fontSize: 52, fontWeight: 800, color: f }}>{n}</div>
          {Array.from({ length: stapel[k] }).map((_, j) => <div key={j} style={{ position: "absolute", left: 40 + j * 28, top: 100 + j * 24, width: 220, height: 150, borderRadius: 14, background: "#2c2c2e", border: `3px solid ${f}` }} />)}
        </Karte>
      ))}
      {fl.map(([at, k], i) => {
        const e = ease(t, at, at + 0.9);
        if (t < at || e >= 1) return null;
        const tx = k === "echt" ? 1040 : 1480;
        return <div key={i} style={{ position: "absolute", left: lerp(1260, tx + 40, e), top: lerp(300, 460 + (i >> 1) * 24, e), width: 220, height: 150, borderRadius: 14, background: "#3a3a3c", border: `3px solid ${C.mute}`, transform: `rotate(${(1 - e) * 10}deg)`, boxShadow: "0 12px 30px #000a" }} />;
      })}
      <Etikett x={960} y={740} w={410} h={245} ab={word(1, "Jeder") - 0.2} f={C.orange} icon="message" t="Jeder begründet laut" size={40} />
      <Etikett x={1400} y={740} w={410} h={245} ab={word(1, "War das") - 0.2} f={C.green} icon="help" t="War das verlässlich?" size={40} />
    </Buehne>
  );
};

// ---------- 5 Druck herausnehmen
const Druck = () => {
  const { t, cue, word } = useCues();
  const S = [["smile", "Wir probieren etwas aus.", C.blue, word(0, "Wir probieren")], ["bot", "Die KI darf sich irren.", C.orange, word(0, "Die KI")], ["hand", "Du darfst widersprechen.", C.green, word(0, "Du darfst")]];
  const druck = 92 - 30 * ease(t, S[0][3] + 0.6, S[0][3] + 1.2) - 30 * ease(t, S[1][3] + 0.6, S[1][3] + 1.2) - 26 * ease(t, S[2][3] + 0.6, S[2][3] + 1.2);
  const o = word(1, "Was hat");
  return (
    <Buehne titel="Druck herausnehmen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 560, s: 1.03 }, { t: 8.8, x: 960, y: 640, s: 1.04 }, NEUTRAL(14.0, 1.3)]}
      fokus={[...S.map((s, i) => R(s[3] - 0.2, 110 + i * 575, 225, 550, 420, s[2])), R(o - 0.2, 110, 690, 1700, 295, C.orange)]} dim={0.3}>
      {S.map(([ic, tx, f, at], i) => (
        <Karte key={tx} x={110 + i * 575} y={225} w={550} h={420} f={f} ab={at - 0.3} r={34}>
          <div style={{ position: "absolute", left: 30, top: 26 }}><ZeichenSymbol name={ic} size={100} color={f} sw={1.6} ab={at} dauer={0.9} /></div>
          <div style={{ position: "absolute", left: 30, top: 170, width: 490, fontSize: 58, fontWeight: 800, lineHeight: 1.15 }}>„{tx}“</div>
        </Karte>
      ))}
      <Zeit von={0.2} bis={S[0][3] - 0.4}>
        <Karte x={110} y={225} w={1700} h={420} f={C.green} ab={0.4}>
          <div style={{ position: "absolute", left: 40, top: 40 }}><ZeichenSymbol name="gauge" size={140} color={C.green} sw={1.4} ab={0.6} dauer={1.1} /></div>
          <div style={{ position: "absolute", left: 220, top: 50, fontSize: 110, fontWeight: 800, letterSpacing: -2 }}>Drei Sätze</div>
          <div style={{ position: "absolute", left: 220, top: 190, width: 1400, fontSize: 70, fontWeight: 800, lineHeight: 1.15 }}><Marker ab={word(0, "Druck") - 0.1} bis={word(0, "Druck") + 1.4} f={C.green}>nehmen den Druck heraus.</Marker></div>
        </Karte>
      </Zeit>
      <Zeit von={0.5} bis={o - 0.4}>
        <Karte x={110} y={690} w={1700} h={295} f={C.red} ab={0.9}>
          <div style={{ position: "absolute", left: 40, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800 }}><Ic name="gauge" size={60} color={druck > 50 ? C.red : C.green} sw={1.8} />Druck im Raum</div>
          <div style={{ position: "absolute", left: 40, top: 130, width: 1620, height: 70, borderRadius: 35, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${druck}%`, height: "100%", background: druck > 50 ? C.red : druck > 20 ? C.orange : C.green, borderRadius: 35 }} /></div>
          <div style={{ position: "absolute", left: 40, top: 220, fontSize: 36, fontWeight: 600, color: C.mute }}>{druck > 50 ? "hoch" : druck > 20 ? "sinkt" : "entspannt"}</div>
        </Karte>
      </Zeit>
      <Zeit von={o - 0.4}>
        <Karte x={110} y={690} w={1700} h={295} f={C.orange} ab={o - 0.2}>
          <div style={{ position: "absolute", left: 40, top: 24, fontSize: 38, fontWeight: 700, color: C.orange }}>Danach reicht eine offene Frage</div>
          <Tipp x={40} y={100} w={1100} ab={o} text="Was hat dich überrascht?" cps={14} size={76} f={C.orange} />
          <div style={{ position: "absolute", left: 40, top: 215, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, opacity: sp(t, word(1, "Hören") - 0.2, 0.5) }}><Ic name="smile" size={64} color={C.green} sw={1.8} />Hören Sie einfach zu.</div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ein-geraet-zwei-stuehle": Geraet, "das-punkte-labor": Punkte, "eine-antwort-pruefen": Pruefen, "echt-oder-ki": Sort, "druck-herausnehmen": Druck,
};
