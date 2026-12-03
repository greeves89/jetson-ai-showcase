import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl } from "../bausteine.jsx";
import { Etikett, Pf, Mark } from "../neu.jsx";
import { Quer, Fenster, Num } from "../bausteine-schule.jsx";
import { Ic, K } from "../bausteine-r1.jsx";

// ---------- 1 Das Ziel
const Ziel = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Das Ziel" tiefe={["cpu", 1500, 640, 800]}>
      <Panel x={110} y={240} w={620} h={390} a={o(0.3)} rand={C.green} />
      <div style={{ position: "absolute", left: 300, top: 280, opacity: o(0.4) }}><Ic name="cpu" size={240} color={C.green} sw={1.2} /></div>
      <Lbl x={110} y={540} w={620} t="Jetson Orin Nano" size={46} weight={800} align="center" a={o(0.5)} />
      <Pf x1={760} y1={435} x2={880} y2={435} p={ease(t, word(0, "So bringst") , word(0, "So bringst") + 0.6)} f={C.blue} w={8} />
      <Fenster x={910} y={240} w={900} h={390} url="Labor im Browser" a={o(0.8)}>
        <div style={{ display: "flex", gap: 24, padding: 28, flexWrap: "wrap" }}>
          {["message", "image", "bot", "mic", "database", "camera"].map((ic, i) => (
            <div key={ic} style={{ width: 250, height: 110, borderRadius: 20, background: C.blue + "22", border: `3px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: o(1.0 + i * 0.2) }}><Ic name={ic} size={60} color={C.blue} /></div>
          ))}
        </div>
      </Fenster>
      <K x={110} y={690} w={830} h={170} icon="cpu" t="Bisher auf einem einzigen Gerät aufgebaut" f={C.orange} size={42} isize={80} a={o(cue(1))} />
      <K x={980} y={690} w={830} h={170} icon="hourglass" t="Ein Nachbau durch Dritte steht noch aus" f={C.mute} size={42} isize={80} a={o(word(1, "Ein Nachbau") - 0.1)} />
    </Szene>
  );
};

// ---------- 2 Das brauchst du
const Brauchst = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Das brauchst du" tiefe={["box", 1500, 640, 800]}>
      <K x={110} y={240} w={540} h={340} v icon="cpu" t="Jetson Orin Nano" sub="mit 8 Gigabyte" f={C.green} size={44} isize={110} a={o(word(0, "Du brauchst"))} />
      <K x={690} y={240} w={540} h={340} v icon="ssd" t="SSD" sub="als Speicher" f={C.blue} size={50} isize={110} a={o(word(0, "eine SSD") - 0.2)} />
      <K x={1270} y={240} w={540} h={340} v icon="laptop" t="Zweiter Rechner" sub="zum Bedienen" f={C.orange} size={44} isize={110} a={o(word(0, "zweiten") - 0.2)} />
      <K x={110} y={630} w={830} h={140} icon="camera" t="Kamera und Mikrofon: aus dem Browser des Rechners" f={C.blue} size={34} isize={70} a={o(cue(1))} />
      <div style={{ position: "absolute", left: 980, top: 630, width: 830, height: 140, opacity: o(word(1, "nicht vom Jetson") - 0.2), borderRadius: 28, background: C.red + "18", border: `4px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 28, fontSize: 40, fontWeight: 800 }}>
        <div style={{ position: "relative", width: 76, height: 76 }}><Ic name="cpu" size={76} color={C.red} sw={1.6} /><Quer x={0} y={0} w={76} h={76} /></div>nicht vom Jetson
      </div>
      <K x={110} y={810} w={1700} h={120} icon="check" t="Programmieren musst du nicht" f={C.green} size={46} isize={72} a={o(word(1, "Programmieren") - 0.1)} />
    </Szene>
  );
};

// ---------- 3 Sechs Schritte
const Station = ({ x, n, ic, t, sub, f, a }) => (
  <div style={{ position: "absolute", left: x, top: 250, width: 265, height: 340, opacity: a, borderRadius: 28, background: f + "18", border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 6px", textAlign: "center", transform: `translateY(${(1 - Math.min(1, a)) * 24}px)` }}>
    <Num n={String(n)} size={56} f={f} />
    <Ic name={ic} size={86} color={f} sw={1.6} />
    <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>{t}</div>
    {sub && <div style={{ fontSize: 26, fontWeight: 500, color: C.mute, lineHeight: 1.1 }}>{sub}</div>}
  </div>
);
const Sechs = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const S = [["layers", "Betriebssystem", "JetPack 6", word(0, "JetPack") - 0.3], ["gauge", "Leistungsmodus", "prüfen", word(0, "Leistungsmodus") - 0.3], ["clip", "Vorab-Check", "nur lesen", word(0, "Vorab-Check") - 0.3], ["bot", "Ollama", "und Modelle", word(1, "Ollama") - 0.3], ["file", "Zwei Skripte", "Labor, Autostart", word(1, "Zwei Skripte") - 0.3], ["globe", "Browser", "Labor öffnen", word(1, "Autostart") + 0.8]];
  return (
    <Szene titel="Sechs Schritte" tiefe={["list", 1500, 640, 800]}>
      {S.map(([ic, n, sub, at], i) => (
        <React.Fragment key={n}>
          <Station x={110 + i * 287} n={i + 1} ic={ic} t={n} sub={sub} f={i === 5 ? C.green : C.blue} a={o(at)} />
          {i < 5 && <Pf x1={110 + i * 287 + 268} y1={420} x2={110 + i * 287 + 285} y2={420} p={ease(t, at + 0.3, at + 0.6)} f={C.mute} w={5} />}
        </React.Fragment>
      ))}
      <K x={110} y={660} w={830} h={160} icon="eye" t="Der Vorab-Check liest nur und ändert nichts" f={C.green} size={40} isize={76} a={o(word(0, "Er liest nur") - 0.2)} />
      <K x={980} y={660} w={830} h={160} icon="rocket" t="Zwei Skripte richten Labor und Autostart ein" f={C.blue} size={40} isize={76} a={o(word(1, "Zwei Skripte"))} />
    </Szene>
  );
};

// ---------- 4 Wenn etwas nicht klappt
const Speicher = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const p = ease(t, 1.2, word(0, "Speicherfragen") + 3.0, 0.15, 0.93);
  return (
    <Szene titel="Wenn etwas nicht klappt" tiefe={["database", 1500, 640, 800]}>
      <K x={110} y={240} w={400} h={120} icon="cpu" t="CPU" f={C.blue} size={46} isize={70} a={o(word(0, "CPU") - 0.2)} />
      <K x={1410} y={240} w={400} h={120} icon="zap" t="GPU" f={C.orange} size={46} isize={70} a={o(word(0, "GPU") - 0.2)} />
      <Pf x1={510} y1={300} x2={640} y2={420} p={ease(t, word(0, "CPU"), word(0, "CPU") + 0.6)} f={C.blue} w={6} />
      <Pf x1={1410} y1={300} x2={1280} y2={420} p={ease(t, word(0, "GPU"), word(0, "GPU") + 0.6)} f={C.orange} w={6} />
      <Panel x={110} y={420} w={1700} h={150} a={o(0.4)} r={26} />
      <div style={{ position: "absolute", left: 128, top: 438, width: 1664 * p, height: 114, borderRadius: 16, background: `linear-gradient(90deg, ${C.blue}, ${C.orange})`, opacity: o(0.6) }} />
      <Lbl x={110} y={445} w={1700} t={p > 0.85 ? "fast voll" : "gemeinsamer Speicher"} size={52} weight={800} align="center" color={p > 0.85 ? "#fff" : C.text} a={o(0.7)} style={{ textShadow: "0 2px 8px #000" }} />
      <K x={110} y={640} w={830} h={150} icon="clip" t="Zuerst den Check laufen lassen" f={C.green} size={42} isize={76} a={o(cue(1))} />
      <K x={980} y={640} w={830} h={150} icon="book" t="Dann die Fehlersuche der Anleitung" f={C.blue} size={42} isize={76} a={o(word(1, "schau in") - 0.2)} />
      <Etikett x={110} y={850} t="Erst Platz schaffen, dann weitersuchen" f={C.orange} size={54} a={o(word(1, "Erst Platz") - 0.2)} />
    </Szene>
  );
};

// ---------- 5 Heimnetz oder öffentlich
const Heim = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const tp = word(1, "Leite");
  return (
    <Szene titel="Heimnetz oder öffentlich" tiefe={["house", 1500, 640, 800]}>
      <Panel x={110} y={240} w={760} h={460} a={o(0.3)} rand={C.green} />
      <div style={{ position: "absolute", left: 150, top: 270, opacity: o(0.4) }}><Ic name="house" size={250} color={C.green} sw={1.2} /></div>
      <div style={{ position: "absolute", left: 480, top: 300, opacity: o(0.7) }}><Ic name="laptop" size={150} color={C.blue} sw={1.4} /></div>
      <div style={{ position: "absolute", left: 480, top: 480, opacity: o(0.9) }}><Ic name="wifi" size={150} color={C.blue} sw={1.4} /></div>
      <Lbl x={110} y={640} w={760} t="Dein Heimnetz" size={42} weight={800} align="center" color={C.green} a={o(0.5)} />
      <Pf x1={890} y1={470} x2={1170} y2={470} p={ease(t, tp, tp + 0.8)} f={C.red} w={8} dash="22 16" />
      <div style={{ position: "absolute", left: 960, top: 410, width: 120, height: 120, opacity: o(tp + 0.8) }}><Quer x={0} y={0} w={120} h={120} a={o(tp + 0.8)} /></div>
      <Panel x={1190} y={240} w={620} h={460} a={o(0.6)} rand={C.mute} />
      <div style={{ position: "absolute", left: 1370, top: 320, opacity: o(0.7) }}><Ic name="cloud" size={260} color={C.mute} sw={1.2} /></div>
      <Lbl x={1190} y={640} w={620} t="Internet" size={42} weight={800} align="center" color={C.mute} a={o(0.7)} />
      <K x={110} y={750} w={830} h={170} icon="house" t="Standard: nur im Heimnetz, der einfache Weg" f={C.green} size={40} isize={80} a={o(word(0, "Standardmäßig") - 0.1)} />
      <K x={980} y={750} w={830} h={170} icon="alert" t="Öffentlich betreiben ist ein eigenes Projekt" f={C.orange} size={40} isize={80} a={o(word(1, "Öffentlich") - 0.1)} />
    </Szene>
  );
};

export default { "das-ziel": Ziel, "das-brauchst-du": Brauchst, "sechs-schritte": Sechs, "wenn-etwas-nicht-klappt": Speicher, "heimnetz-oder-oeffentlich": Heim };
