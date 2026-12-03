import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl, Dok } from "../bausteine.jsx";
import { Etikett, Pf, Mark } from "../neu.jsx";
import { Num, Quer, Stempel, Schalter } from "../bausteine-schule.jsx";
import { Ic, K } from "../bausteine-r1.jsx";
import { Ring } from "../bausteine-uc.jsx";

const PH = [["Einstieg", C.blue], ["Erarbeitung", C.green], ["Sicherung", C.orange], ["Reflexion", "#bf5af2"]];

// ---------- 1 Zehn Einheiten
const Zehn = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const E = ["verstehen", "anwenden", "erstellen", "bewerten"];
  return (
    <Szene titel="Zehn Einheiten" tiefe={["school", 1500, 640, 800]}>
      {[0, 1, 2].map((i) => <K key={i} x={110 + i * 580} y={240} w={540} h={150} icon="bulb" t={`KI-Stunde ${i + 1}`} f={C.blue} size={44} isize={70} a={o(word(0, "drei KI") + i * 0.25)} />)}
      {Array.from({ length: 7 }).map((_, i) => (
        <K key={i} x={110 + i * 244} y={420} w={220} h={170} v icon="news" t={`Medien ${i + 1}`} f={C.orange} size={32} isize={60} a={o(word(0, "sieben") + i * 0.18)} />
      ))}
      {PH.map(([n, f], i) => (
        <React.Fragment key={n}>
          <div style={{ position: "absolute", left: 110 + i * 430, top: 640, width: 380, height: 80, borderRadius: 22, background: f + "28", border: `4px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800, opacity: o(cue(1) + i * 0.5) }}>{n}</div>
          {i < 3 && <Pf x1={495 + i * 430} y1={680} x2={535 + i * 430} y2={680} p={ease(t, cue(1) + i * 0.5 + 0.3, cue(1) + i * 0.5 + 0.7)} f={C.mute} w={5} />}
        </React.Fragment>
      ))}
      <Lbl x={110} y={745} w={900} t="Am Ende kann die Klasse:" size={36} weight={600} color={C.mute} a={o(cue(2))} />
      {E.map((n, i) => <div key={n} style={{ position: "absolute", left: 110 + i * 430, top: 795, width: 380, height: 80, borderRadius: 40, background: C.green + "22", border: `3px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 700, color: C.green, opacity: o(word(2, n) - 0.2) }}>{n}</div>)}
      <Etikett x={110} y={895} t="Ganz ohne Kamera" f={C.blue} size={44} a={o(word(2, "ohne Kamera") - 0.2)} />
    </Szene>
  );
};

// ---------- 2 Das Arbeitsblatt
const Blatt = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const S = ["Ziele", "Aufgaben", "Quiz", "Nachdenken"];
  const ST = [["I", "nennen, beschreiben", 130], ["II", "erklären, vergleichen", 175], ["III", "beurteilen", 220]];
  return (
    <Szene titel="Das Arbeitsblatt" tiefe={["paper", 1500, 640, 800]}>
      {S.map((n, i) => (
        <React.Fragment key={n}>
          <Lbl x={110 + i * 440} y={240} w={380} t={`Seite ${i + 1}: ${n}`} size={34} weight={700} align="center" color={C.mute} a={o(0.4 + i * 0.3)} />
          <Dok x={110 + i * 440} y={290} w={380} h={290} a={o(0.4 + i * 0.3)} n={6} seed={i + 2} hl={C.mute} rand={C.mute} />
        </React.Fragment>
      ))}
      <Etikett x={110} y={610} t="Vier Seiten, schwarzweiß druckbar" f={C.blue} size={38} a={o(word(0, "schwarzweiß") - 0.2)} />
      <Panel x={110} y={700} w={780} h={230} a={o(word(1, "Jede Aufgabe") - 0.2)} />
      <div style={{ position: "absolute", left: 150, top: 735, fontSize: 54, fontWeight: 800, opacity: o(word(1, "Operator")) }}>
        <span style={{ color: C.blue }}>Beschreibe</span> den Weg ...
      </div>
      <div style={{ position: "absolute", left: 150, top: 835, opacity: o(word(1, "Das Kürzel")), display: "flex", gap: 16, alignItems: "center", fontSize: 36, fontWeight: 700, color: C.orange }}>
        <Ic name="tag" size={52} color={C.orange} />Kürzel zeigt den Anforderungsbereich
      </div>
      {ST.map(([r, n, h], i) => (
        <div key={r} style={{ position: "absolute", left: 960 + i * 292, top: 930 - h * Math.min(1, o(word(2, "gestaffelt") + i * 0.8 )), width: 270, height: h, borderRadius: 18, background: [C.blue, C.green, C.orange][i] + "28", border: `4px solid ${[C.blue, C.green, C.orange][i]}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700, textAlign: "center", padding: 8, opacity: o(word(2, "gestaffelt") + i * 0.8) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: [C.blue, C.green, C.orange][i] }}>{r}</div>{n}
        </div>
      ))}
    </Szene>
  );
};

// ---------- 3 Einzel- oder Doppelstunde
const Stunden = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const W4 = [200, 300, 200, 150];
  const bar = (y, extra, a0, label) => {
    let x = 110;
    return (
      <>
        <Lbl x={110} y={y - 50} w={600} t={label} size={42} weight={800} a={o(a0)} />
        {W4.map((w, i) => { const px = x; x += w; return <div key={i} style={{ position: "absolute", left: px, top: y, width: w - 6, height: 130, borderRadius: 18, background: PH[i][1] + "30", border: `4px solid ${PH[i][1]}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, textAlign: "center", opacity: o(a0 + i * 0.25) }}>{PH[i][0]}</div>; })}
        {extra(x, y, a0)}
      </>
    );
  };
  return (
    <Szene titel="Einzel- oder Doppelstunde" tiefe={["clock", 1500, 640, 800]}>
      {bar(300, (x, y, a0) => (
        <div style={{ position: "absolute", left: x + 20, top: y, width: 1810 - x - 20, height: 130, borderRadius: 18, border: `4px dashed ${C.mute}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 34, fontWeight: 700, color: C.mute, opacity: o(word(0, "Einzelstunde") + 0.6) }}><Ic name="house" size={60} color={C.mute} />Quiz und Nachdenken als Hausaufgabe</div>
      ), 0.5, "Einzelstunde: 45 Minuten")}
      {bar(560, (x, y, a0) => (
        <>
          <div style={{ position: "absolute", left: x, top: y, width: 414, height: 130, borderRadius: 18, background: C.red + "28", border: `4px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800, opacity: o(word(0, "zwei Pläne") + 0.4) }}>Quiz</div>
          <div style={{ position: "absolute", left: x + 420, top: y, width: 1810 - x - 420, height: 130, borderRadius: 18, background: C.mute + "30", border: `4px solid ${C.mute}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800, opacity: o(word(0, "zwei Pläne") + 0.8) }}>Nachdenken</div>
        </>
      ), 1.0, "Doppelstunde: 90 Minuten")}
      <K x={110} y={770} w={1700} h={130} icon="file" t="Das Lösungsblatt enthält beide Pläne mit allen Schritten" f={C.blue} size={42} isize={70} a={o(cue(1))} />
    </Szene>
  );
};

// ---------- 4 Vorbereitung in zehn Minuten
const Vorb = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const R = [["link", "Klassenlink testen", word(0, "Testen")], ["target", "Labore der Stunde ausprobieren", word(0, "probieren")], ["users", "Vierergruppen, ein Gerät je Gruppe", word(1, "Bilden")], ["printer", "Arbeitsblatt kopieren", word(1, "kopieren")]];
  return (
    <Szene titel="Vorbereitung in zehn Minuten" tiefe={["clipboard", 1500, 640, 800]}>
      <Panel x={110} y={240} w={500} h={660} a={o(0.3)} />
      <Ring cx={360} cy={540} r={150} p={lin(t, 0.6, R[3][2] + 1.5)} f={C.blue} w={28} t="10" sub="Minuten" tsize={110} a={o(0.4)} />
      {R.map(([ic, n, at], i) => (
        <React.Fragment key={n}>
          <K x={660} y={240 + i * 170} w={1150} h={140} icon={ic} t={n} f={C.blue} size={44} isize={76} a={o(at - 0.2)} />
          <Mark x={1690} y={265 + i * 170} ok size={90} a={o(at + 0.5)} />
        </React.Fragment>
      ))}
    </Szene>
  );
};

// ---------- 5 Grenzen und Kamera
const Grenzen = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const aus = ease(t, word(0, "Sie können") + 0.3, word(0, "Sie können") + 1.0);
  return (
    <Szene titel="Grenzen und Kamera" tiefe={["lock", 1500, 640, 800]}>
      <K x={110} y={240} w={830} h={200} icon="camera" t="Kamera und Mikrofon schalten sich nie von allein ein" f={C.green} size={40} isize={90} a={o(0.4)} />
      <Schalter x={110} y={480} w={830} h={130} icon="camera" t="Kamera für die Seite" v={1 - aus} f={C.green} a={o(word(0, "Sie können") - 0.1)} size={42} />
      <Schalter x={110} y={640} w={830} h={130} icon="mic" t="Mikrofon für die Seite" v={1 - aus} f={C.green} a={o(word(0, "Sie können") - 0.1)} size={42} />
      <Lbl x={110} y={800} w={830} t="Beides lässt sich sperren" size={40} weight={700} color={C.mute} align="center" a={o(word(0, "sperren") - 0.2)} />
      <K x={980} y={240} w={830} h={260} icon="flag" t="Lehrplanbezug: ein Vorschlag, keine amtliche Zuordnung" f={C.orange} size={42} isize={90} a={o(cue(1))} />
      <Stempel x={1160} y={540} t="VORSCHLAG" f={C.orange} rot={-5} size={64} a={o(word(1, "keine amtliche") + 0.3)} />
      <K x={980} y={690} w={830} h={210} icon="scale" t="Bewerten Sie die Begründung der Klasse, nicht den Wortlaut" f={C.blue} size={40} isize={90} a={o(word(1, "Bewerten"))} />
    </Szene>
  );
};

export default { "zehn-einheiten": Zehn, "das-arbeitsblatt": Blatt, "einzel-oder-doppelstunde": Stunden, "vorbereitung-in-zehn-minuten": Vorb, "grenzen-und-kamera": Grenzen };
