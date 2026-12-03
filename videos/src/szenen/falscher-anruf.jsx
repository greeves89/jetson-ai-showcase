import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl, Dok } from "../bausteine.jsx";
import { Etikett, Pf, Zettel } from "../neu.jsx";
import { Bubble, Figur, Num } from "../bausteine-schule.jsx";
import { Ic, K, Strich } from "../bausteine-r1.jsx";
import { Welle } from "../bausteine-uc.jsx";

// ---------- 1 Das Telefon klingelt
const Klingelt = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const wackel = t < cue(1) ? Math.sin(t * 22) * 7 : 0;
  return (
    <Szene titel="Das Telefon klingelt" tiefe={["phone", 1500, 640, 800]}>
      <Panel x={110} y={240} w={720} h={650} a={o(0.3)} />
      <div style={{ position: "absolute", left: 345, top: 290, opacity: o(0.4), transform: `rotate(${wackel}deg)` }}><Ic name="handset" size={250} color={C.blue} sw={1.3} /></div>
      <Panel x={190} y={620} w={560} h={110} a={o(0.7)} r={22} bg={C.panel2} rand={C.orange} />
      <Lbl x={190} y={645} w={560} t="Unbekannte Nummer" size={44} weight={700} align="center" color={C.orange} a={o(0.7)} />
      <Lbl x={190} y={770} w={560} t="Es klingelt ..." size={38} weight={500} align="center" color={C.mute} a={o(0.9)} />
      <Bubble x={900} y={250} w={910} h={130} t="Ich hatte einen Unfall!" a={o(word(0, "Ich hatte") - 0.1)} size={54} f={C.red} me />
      <Bubble x={900} y={410} w={910} h={130} t="Ich brauche heute noch Geld." a={o(word(0, "ich brauche") - 0.1)} size={54} f={C.red} me />
      <Bubble x={900} y={570} w={910} h={130} t="Sag keinem etwas." a={o(word(0, "sag keinem") - 0.1)} size={54} f={C.red} me />
      <Figur x={900} y={760} s={140} f={C.orange} a={o(cue(1))} />
      <Etikett x={1070} y={790} t="Klingt wie Ihr Enkel" f={C.orange} size={52} a={o(cue(1) + 0.2)} />
    </Szene>
  );
};

// ---------- 2 Das Muster
const Muster = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const N = [["Enkeltrick", "heart", "Enkeltrick"], ["Schockanruf", "alert", "Schockanruf"], ["Falscher Polizist", "shield", "falscher Polizist"]];
  const G = [["clock", "Eile", "Eile"], ["lock", "Geheimnis", "Geheimnis"], ["banknote", "Bargeld", "Bargeld"]];
  return (
    <Szene titel="Das Muster" tiefe={["repeat", 1500, 640, 800]}>
      {N.map(([n, ic], i) => <K key={n} x={110 + i * 580} y={240} w={540} h={190} icon={ic} t={n} f={C.blue} size={46} isize={80} a={o(word(0, N[i][2]) - 0.2)} />)}
      <Lbl x={110} y={455} w={1700} t="Verschiedene Geschichten, immer dasselbe Muster" size={40} weight={600} color={C.mute} align="center" a={o(word(0, "das Muster") - 0.3)} />
      {G.map(([ic, n], i) => <K key={n} x={110 + i * 580} y={540} w={540} h={250} v icon={ic} t={n} f={C.orange} size={52} isize={110} a={o(word(1, G[i][2]) - 0.1)} />)}
      <Etikett x={470} y={830} t="Sie sollen nicht nachdenken" f={C.red} size={56} a={o(word(1, "Die Täter"))} />
    </Szene>
  );
};

// ---------- 3 Drei Schritte
const Schritte = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const hoerer = ease(t, word(0, "Legen") + 0.2, word(0, "Legen") + 0.9, 0, -38);
  return (
    <Szene titel="Drei Schritte" tiefe={["shield", 1500, 640, 800]}>
      <K x={110} y={250} w={540} h={440} v icon="handset" t="Auflegen" sub="Das ist nicht unhöflich" f={C.green} size={56} isize={120} a={o(word(0, "Erstens") - 0.2)} />
      <K x={690} y={250} w={540} h={440} v icon="notebook" t="Selbst zurückrufen" sub="unter einer Nummer, die Sie kennen" f={C.blue} size={50} isize={120} a={o(cue(1))} />
      <K x={1270} y={250} w={540} h={440} v icon="shield" t="110 wählen" sub="bei Verdacht" f={C.orange} size={56} isize={120} a={o(cue(2))} />
      <Num n="1" size={80} f={C.green} a={o(word(0, "Erstens") - 0.2)} style={{ position: "absolute", left: 130, top: 270 }} />
      <Num n="2" size={80} f={C.blue} a={o(cue(1))} style={{ position: "absolute", left: 710, top: 270 }} />
      <Num n="3" size={80} f={C.orange} a={o(cue(2))} style={{ position: "absolute", left: 1290, top: 270 }} />
      <div style={{ position: "absolute", left: 270, top: 740, transform: `rotate(${hoerer}deg)`, opacity: o(word(0, "Legen")) }}><Ic name="handset" size={110} color={C.green} sw={1.5} /></div>
      <Lbl x={400} y={775} w={250} t="aufgelegt" size={40} weight={700} color={C.green} a={o(word(0, "Legen") + 0.6)} />
      <K x={690} y={740} w={540} h={110} icon="ban" t="Wahlwiederholung" f={C.red} size={38} isize={64} a={o(word(1, "Nicht über die Wahl"))} />
      <K x={690} y={870} w={540} h={110} icon="ban" t="Nummer im Display" f={C.red} size={38} isize={64} a={o(word(1, "nicht über die Nummer") - 0.1)} />
    </Szene>
  );
};

// ---------- 4 KI-Stimmen
const Stimmen = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const tw = word(0, "Laut dem");
  return (
    <Szene titel="KI-Stimmen" tiefe={["bot", 1500, 640, 800]}>
      <Panel x={110} y={240} w={540} h={340} a={o(0.3)} />
      <Welle x={150} y={320} w={460} h={170} n={22} t={t} f={C.blue} a={o(0.4)} />
      <Lbl x={110} y={515} w={540} t="Echte Stimme" size={40} weight={700} align="center" a={o(0.5)} />
      <Pf x1={670} y1={410} x2={780} y2={410} p={ease(t, 1.2, 1.8)} f={C.orange} w={8} />
      <div style={{ position: "absolute", left: 810, top: 330, opacity: o(1.4) }}><Ic name="bot" size={170} color={C.orange} sw={1.4} /></div>
      <Pf x1={1010} y1={410} x2={1120} y2={410} p={ease(t, 1.8, 2.4)} f={C.orange} w={8} />
      <Panel x={1150} y={240} w={660} h={340} a={o(1.6)} rand={C.orange} />
      <Welle x={1190} y={320} w={580} h={170} n={26} t={t} f={C.orange} a={o(1.7)} />
      <Lbl x={1150} y={515} w={660} t="Nachgebaut mit KI" size={40} weight={700} align="center" color={C.orange} a={o(1.8)} />
      <K x={110} y={640} w={1060} h={170} icon="clock" t="Mitunter reichen wenige Sekunden Aufnahme" f={C.red} size={46} isize={90} a={o(tw)} />
      <Lbl x={110} y={826} w={1060} t="Quelle: Bundesamt für Sicherheit in der Informationstechnik" size={30} weight={500} color={C.mute} a={o(tw + 0.6)} />
      <K x={1210} y={640} w={600} h={170} icon="handset" t="Der Rückruf klärt es" f={C.green} size={44} isize={80} a={o(cue(1) + 1.6)} />
      <Etikett x={110} y={880} t="Eine vertraute Stimme beweist nichts" f={C.orange} size={50} a={o(cue(1))} />
    </Szene>
  );
};

// ---------- 5 Das Codewort
const Code = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const P = [[560, 300], [260, 590], [860, 590]];
  return (
    <Szene titel="Das Codewort" tiefe={["lock", 1500, 640, 800]}>
      <Panel x={110} y={235} w={900} h={650} a={o(0.3)} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
        {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <line key={i} x1={P[a][0] + 75} y1={P[a][1] + 75} x2={P[b][0] + 75} y2={P[b][1] + 75} stroke={C.blue} strokeWidth="6" strokeLinecap="round" opacity={ease(t, 0.8 + i * 0.3, 1.4 + i * 0.3)} />)}
      </svg>
      {P.map(([x, y], i) => <Figur key={i} x={x} y={y} s={150} f={[C.blue, C.orange, C.green][i]} a={o(0.5 + i * 0.2)} />)}
      <div style={{ position: "absolute", left: 515, top: 470, width: 130, height: 130, borderRadius: 65, background: "#000", border: `4px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: o(1.8), transform: `scale(${lerp(0.6, 1, o(1.8))})` }}><Ic name="lock" size={74} color={C.green} /></div>
      <Lbl x={110} y={790} w={900} t="Ein Wort, das nur die Familie kennt" size={42} weight={700} align="center" color={C.mute} a={o(1.8)} />
      <Zettel x={1070} y={240} w={740} h={120} a={o(word(0, "nicht im Internet") - 1.2)} style={{ fontSize: 46, padding: "20px 28px" }}>Name des Hundes</Zettel>
      <Strich x={1090} y={298} w={660} a={o(word(0, "nicht im Internet"))} />
      <K x={1070} y={400} w={740} h={150} icon="lock" t="Niemand errät es, es steht nicht im Netz" f={C.green} size={40} isize={70} a={o(word(0, "nicht im Internet") - 0.4)} />
      <Bubble x={1070} y={620} w={740} h={110} t="Wie lautet unser Codewort?" a={o(cue(1))} size={44} />
      <K x={1070} y={760} w={740} h={125} icon="handset" t="Kennt es nicht: auflegen, zurückrufen" f={C.red} size={38} isize={64} a={o(word(1, "Dann legen") - 0.2)} />
    </Szene>
  );
};

// ---------- 6 Wenn es passiert ist
const Passiert = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Wenn es passiert ist" tiefe={["heart", 1500, 640, 800]}>
      <K x={110} y={240} w={1700} h={130} icon="heart" t="Schämen Sie sich nicht. Die Täter sind geübt." f={C.green} size={50} isize={80} a={o(0.4)} />
      <Dok x={110} y={420} w={420} h={470} a={o(cue(1) - 0.6)} n={7} mark={[0, 1]} hl={C.blue} />
      <Lbl x={110} y={845} w={420} t="Uhrzeit, Name notieren" size={32} weight={600} color={C.mute} align="center" a={o(cue(1) - 0.2)} />
      <K x={590} y={420} w={600} h={470} v icon="shield" t="Anzeige bei der Polizei" f={C.blue} size={46} isize={140} a={o(word(1, "Gehen Sie zur Polizei") - 0.1)} />
      <K x={1230} y={420} w={580} h={470} v icon="bank" t="Bank sofort anrufen" sub="wenn Geld überwiesen wurde" f={C.orange} size={46} isize={140} a={o(word(1, "Haben Sie Geld"))} />
    </Szene>
  );
};

export default { "das-telefon-klingelt": Klingelt, "das-muster": Muster, "drei-schritte": Schritte, "ki-stimmen": Stimmen, "das-codewort": Code, "wenn-es-passiert-ist": Passiert };
