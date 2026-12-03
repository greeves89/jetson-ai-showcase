import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl, Zahlen } from "../bausteine.jsx";
import { Etikett, Pf, Zettel, Mark } from "../neu.jsx";
import { Bubble, Figur, Quer, Foto, Handy } from "../bausteine-schule.jsx";
import { Ic, K } from "../bausteine-r1.jsx";

const Wort = ({ x, y, w, t, f = C.blue, a = 1, size = 40, bg }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, opacity: a, fontSize: size, fontWeight: 700, color: f, background: bg ?? f + "22", border: `3px solid ${f}`, borderRadius: 18, padding: "8px 20px", textAlign: "center", boxSizing: "border-box" }}>{t}</div>
);

// ---------- 1 Was ist KI?
const Was = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Was ist KI?" tiefe={["bulb", 1500, 640, 800]}>
      {[0, 1, 2, 3].map((i) => <Foto key={i} x={110 + (i % 2) * 150} y={290 + Math.floor(i / 2) * 140 + i * 6} w={220} h={140} a={o(0.4 + i * 0.12)} />)}
      <Pf x1={560} y1={470} x2={680} y2={470} p={ease(t, 1.2, 1.7)} f={C.blue} w={8} />
      <div style={{ position: "absolute", left: 710, top: 340, opacity: o(1.3) }}><Ic name="cpu" size={260} color={C.blue} sw={1.2} /></div>
      <Lbl x={680} y={620} w={320} t="Software" size={44} weight={800} align="center" a={o(1.4)} />
      <Pf x1={1030} y1={470} x2={1150} y2={470} p={ease(t, 1.8, 2.3)} f={C.blue} w={8} />
      {[["Natur", C.blue], ["Stadt", C.green], ["Tiere", C.orange]].map(([n, f], i) => <K key={n} x={1180} y={270 + i * 150} w={630} h={125} icon="folder" t={n} f={f} size={44} isize={64} a={o(1.9 + i * 0.25)} />)}
      <K x={110} y={720} w={830} h={170} icon="database" t="Sehr viele Beispiele" sub="Niemand schreibt jede Regel auf" f={C.orange} size={46} isize={90} a={o(cue(1))} />
      <K x={980} y={720} w={830} h={170} icon="sparkles" t="Fotos sortieren, übersetzen, Fragen beantworten" f={C.green} size={38} isize={80} a={o(cue(2))} />
    </Szene>
  );
};

// ---------- 2 Eine Sache gut
const Eine = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Eine Sache gut" tiefe={["target", 1500, 640, 800]}>
      <K x={110} y={260} w={760} h={420} v icon="image" t="Fotos sortieren" f={C.blue} size={56} isize={140} a={o(0.4)} />
      <K x={1050} y={260} w={760} h={420} v icon="file" t="Briefe schreiben" f={C.mute} size={56} isize={140} a={o(word(0, "schreibt keine") - 0.4)} />
      <div style={{ position: "absolute", left: 905, top: 400, width: 110, height: 110, borderRadius: 55, background: "#000", border: `4px solid ${C.orange}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: o(0.9) }}><Ic name="question" size={70} color={C.orange} sw={2.4} /></div>
      <Quer x={1360} y={355} w={140} h={140} a={o(word(0, "schreibt keine") + 0.7)} />
      <Etikett x={560} y={770} t="Meist kann eine KI genau eine Sache gut" f={C.orange} size={48} a={o(0.7)} />
    </Szene>
  );
};

// ---------- 3 Wo Sie ihr begegnen
const Begegnen = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const A = [["globe", "Übersetzer", "Übersetzer"], ["speaker", "Sprachassistent", "Sprachassistenten"], ["message", "Chatbot", "Chatbots"]];
  const W = ["Heute", "scheint", "die", "Sonne"];
  const w0 = word(1, "Ein Chatbot");
  return (
    <Szene titel="Wo Sie ihr begegnen" tiefe={["phone", 1500, 640, 800]}>
      {A.map(([ic, n, key], i) => <K key={n} x={110 + i * 580} y={240} w={540} h={250} v icon={ic} t={n} f={C.blue} size={46} isize={100} a={o(word(0, key) - 0.2)} />)}
      <Lbl x={110} y={530} w={1700} t="Der Chatbot wählt Wort für Wort, was wahrscheinlich als Nächstes kommt" size={38} weight={600} color={C.mute} align="center" a={o(w0)} />
      {W.map((w, i) => <Wort key={w} x={250 + i * 340} y={620} w={300} t={w} f={C.blue} a={o(w0 + 0.6 + i * 0.7)} size={44} />)}
      <Wort x={1590} y={620} w={80} t="?" f={C.orange} a={o(w0 + 0.6 + 4 * 0.7)} size={44} />
      <K x={110} y={760} w={1700} h={130} icon="arrow" t="Erklären, zusammenfassen, formulieren. Mehr auf den nächsten Seiten." f={C.green} size={40} isize={70} a={o(word(1, "Deshalb") - 0.1)} />
    </Szene>
  );
};

// ---------- 4 Wo sie danebenliegt
const Daneben = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const R = (x, y, w, a, txt) => <div style={{ position: "absolute", left: x, top: y, width: w, opacity: a, fontSize: 46, fontWeight: 700, color: C.red, borderBottom: `6px solid ${C.red}`, lineHeight: 1.3 }}>{txt}</div>;
  return (
    <Szene titel="Wo sie danebenliegt" tiefe={["alert", 1500, 640, 800]}>
      <Panel x={110} y={240} w={1100} h={560} a={o(0.3)} />
      <Figur x={150} y={275} s={90} f={C.blue} a={o(0.4)} />
      <div style={{ position: "absolute", left: 270, top: 290, fontSize: 40, fontWeight: 500, color: C.mute, opacity: o(0.5) }}>Chatbot, ganz ruhig und sicher:</div>
      <div style={{ position: "absolute", left: 160, top: 400, width: 1000, fontSize: 46, fontWeight: 600, lineHeight: 1.7, opacity: o(0.6) }}>
        Das Werk wurde im Jahr <span style={{ color: C.red, borderBottom: `6px solid ${C.red}`, opacity: o(word(0, "Zahlen")) }}>1987</span> von <span style={{ color: C.red, borderBottom: `6px solid ${C.red}`, opacity: o(word(0, "Namen")) }}>Dr. Berger</span> gegründet, siehe <span style={{ color: C.red, borderBottom: `6px solid ${C.red}`, opacity: o(word(0, "Quellen")) }}>Studie 2019</span>.
      </div>
      <K x={1260} y={240} w={550} h={250} v icon="database" t="Muster in Texten" f={C.blue} size={44} isize={90} a={o(0.7)} />
      <K x={1260} y={530} w={550} h={270} v icon="x" t="keine Wahrheit" f={C.red} size={44} isize={90} a={o(word(0, "keine Wahrheit") - 0.2)} />
      <Etikett x={110} y={850} t="Derselbe ruhige Ton wie bei richtigen Antworten" f={C.orange} size={46} a={o(cue(1))} />
    </Szene>
  );
};

// ---------- 5 Der Merksatz
const Merk = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Der Merksatz" tiefe={["check", 1500, 640, 800]}>
      <Zettel x={110} y={245} w={1700} h={190} a={o(0.4)} style={{ fontSize: 66, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>Klingt sicher heißt nicht: stimmt.</Zettel>
      <K x={110} y={490} w={1700} h={130} icon="search" t="Bei allem, was Folgen hat, prüfen Sie nach" f={C.orange} size={46} isize={80} a={o(cue(1))} />
      <K x={110} y={670} w={540} h={220} v icon="bulb" t="KI löst Aufgaben" f={C.blue} size={38} isize={70} a={o(word(2, "KI löst"))} />
      <K x={690} y={670} w={540} h={220} v icon="message" t="Ein Chatbot wählt Wort für Wort" f={C.blue} size={38} isize={70} a={o(word(2, "Ein Chatbot"))} />
      <K x={1270} y={670} w={540} h={220} v icon="check" t="Wichtiges prüfen Sie nach" f={C.green} size={38} isize={70} a={o(word(2, "Wichtiges"))} />
    </Szene>
  );
};

export default { "was-ist-ki": Was, "eine-sache-gut": Eine, "wo-sie-ihr-begegnen": Begegnen, "wo-sie-danebenliegt": Daneben, "der-merksatz": Merk };
