import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl, Dot } from "../bausteine.jsx";
import { Etikett, Pf, Mark, Zettel } from "../neu.jsx";
import { Bubble, Quer, Num, Foto } from "../bausteine-schule.jsx";
import { Ic, K, Fig } from "../bausteine-r1.jsx";

// ---------- 1 Ein Gerät, zwei Stühle
const Geraet = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const X = [["Punkte-Labor", "target"], ["Antwort prüfen", "search"], ["Echt oder KI?", "image"]];
  return (
    <Szene titel="Ein Gerät, zwei Stühle" tiefe={["users", 1500, 640, 800]}>
      <Panel x={110} y={240} w={700} h={480} a={o(0.3)} />
      <div style={{ position: "absolute", left: 300, top: 290, width: 320, height: 220, borderRadius: 28, border: `7px solid ${C.line}`, background: "#0d0d0f", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: o(0.5) }}><Ic name="grid" size={110} color={C.blue} sw={1.4} /></div>
      <Fig x={150} y={420} s={140} f={C.blue} a={o(0.7)} />
      <Fig x={630} y={420} s={140} f={C.orange} a={o(0.9)} />
      <Lbl x={110} y={620} w={700} t="Ein Gerät, zwei Personen" size={40} weight={700} align="center" color={C.mute} a={o(1.0)} />
      {X.map(([n, ic], i) => (
        <React.Fragment key={n}>
          <K x={860} y={240 + i * 160} w={950} h={135} icon={ic} t={n} f={C.blue} size={46} isize={72} a={o(word(0, "Drei") + i * 0.5)} />
          <Num n={String(i + 1)} size={64} f={C.blue} a={o(word(0, "Drei") + i * 0.5)} style={{ position: "absolute", left: 1730, top: 275 + i * 160 }} />
        </React.Fragment>
      ))}
      <Etikett x={110} y={770} t="Je etwa zehn Minuten" f={C.orange} size={50} a={o(word(0, "je etwa") - 0.2)} />
      <K x={110} y={850} w={830} h={110} icon="user" t="Keine Anmeldung" f={C.green} size={42} isize={64} a={o(cue(1))} />
      <K x={980} y={850} w={830} h={110} icon="camera" t="Keine Kamera" f={C.green} size={42} isize={64} a={o(word(1, "keine Kamera") - 0.2)} />
    </Szene>
  );
};

// ---------- 2 Das Punkte-Labor
const Punkte = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const B = [[250, 360], [340, 480], [300, 620], [450, 410], [410, 570], [520, 330]];
  const O = [[820, 700], [920, 560], [980, 790], [790, 790], [1010, 450], [860, 400]];
  const t0 = word(0, "abwechselnd");
  const t1 = word(1, "neue Punkte");
  const u = ease(t, t1, t1 + 1.2);
  const nx = lerp(780, 540, u), ny = lerp(300, 620, u);
  return (
    <Szene titel="Das Punkte-Labor" tiefe={["target", 1500, 640, 800]}>
      <Panel x={110} y={240} w={1000} h={640} a={o(0.3)} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
        <line x1="640" y1="270" x2="720" y2="850" stroke={C.mute} strokeWidth="6" strokeDasharray="14 12" strokeLinecap="round" opacity={ease(t, t0 + 5, t0 + 6)} />
      </svg>
      {B.map(([x, y], i) => <Dot key={"b" + i} x={x} y={y} r={22} f={C.blue} a={o(t0 + i * 0.9)} />)}
      {O.map(([x, y], i) => <Dot key={"o" + i} x={x} y={y} r={22} f={C.orange} a={o(t0 + 0.45 + i * 0.9)} />)}
      <Dot x={nx} y={ny} r={26} f={u > 0.98 ? C.blue : C.text} a={o(t1 - 0.2)} ring={u > 0.98 ? C.blue : C.mute} />
      <Chip2 x={1150} y={250} t="Katzen" f={C.blue} a={o(0.6)} />
      <Chip2 x={1150} y={340} t="Hunde" f={C.orange} a={o(0.9)} />
      <K x={1150} y={450} w={660} h={190} icon="target" t="Der Computer ordnet neue Punkte ein" f={C.blue} size={40} isize={76} a={o(word(1, "Dann sehen") - 0.1)} />
      <Bubble x={1150} y={680} w={660} h={200} me t="Was wäre, wenn wir nur Katzen mit langen Ohren zeigen?" size={36} f={C.orange} a={o(word(1, "Fragen Sie") - 0.1)} />
    </Szene>
  );
};
const Chip2 = ({ x, y, t, f, a }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: a, display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 800, color: f }}>
    <div style={{ width: 44, height: 44, borderRadius: 22, background: f }} />{t}
  </div>
);

// ---------- 3 Eine Antwort prüfen
const Pruefen = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Eine Antwort prüfen" tiefe={["search", 1500, 640, 800]}>
      <Panel x={110} y={240} w={900} h={430} a={o(0.3)} />
      <Fig x={150} y={265} s={90} f={C.orange} a={o(0.4)} />
      <Bubble x={260} y={265} w={720} h={95} me t="Erzähl mir etwas über mein Hobby." size={38} f={C.orange} a={o(word(0, "nach etwas") - 0.1)} />
      <Bubble x={150} y={395} w={830} h={230} t="Antwort des Chats, selbstsicher, mit einer Angabe, die nicht stimmt." size={38} a={o(word(0, "Das Kind") + 1.2)} />
      <div style={{ position: "absolute", left: 160, top: 560, width: 520, height: 7, background: C.red, borderRadius: 4, opacity: o(cue(1) + 2.0) }} />
      <Pf x1={1030} y1={450} x2={1110} y2={450} p={ease(t, cue(1), cue(1) + 0.6)} f={C.blue} w={7} />
      <K x={1140} y={240} w={670} h={430} v icon="book" t="Zweite Quelle" sub="gemeinsam vergleichen" f={C.blue} size={54} isize={130} a={o(word(1, "zweite Quelle") - 0.2)} />
      <K x={110} y={720} w={830} h={180} icon="search" t="Wo lag der Chat falsch?" f={C.orange} size={46} isize={84} a={o(word(1, "Wo lag") - 0.1)} />
      <K x={980} y={720} w={830} h={180} icon="bulb" t="Wie habt ihr es gemerkt?" f={C.green} size={46} isize={84} a={o(word(1, "und wie") - 0.1)} />
    </Szene>
  );
};

// ---------- 4 Echt oder KI?
const EchtKi = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const tp = word(0, "sortieren");
  const u = ease(t, tp + 1.0, tp + 2.0);
  return (
    <Szene titel="Echt oder KI?" tiefe={["image", 1500, 640, 800]}>
      <K x={110} y={240} w={520} h={520} v icon="camera" t="Echt" f={C.green} size={64} isize={150} a={o(0.3)} />
      <K x={1290} y={240} w={520} h={520} v icon="sparkles" t="KI" f={C.orange} size={64} isize={150} a={o(0.5)} />
      <Foto x={lerp(730, 640, u) + (u > 0.99 ? 0 : 0)} y={lerp(330, 560, u)} w={lerp(460, 340, u)} h={lerp(300, 220, u)} a={o(tp - 0.5)} v={1} />
      <Pf x1={700} y1={470} x2={640} y2={470} p={ease(t, tp + 0.3, tp + 1.0)} f={C.green} w={7} />
      <Lbl x={730} y={290} w={460} t="Eine Karte" size={38} weight={700} align="center" color={C.mute} a={o(tp - 0.5)} />
      <Bubble x={420} y={790} w={1080} h={110} me t="Ich sage echt, weil ..." size={46} a={o(cue(1))} />
      <Fig x={250} y={790} s={110} f={C.blue} a={o(cue(1))} />
      <K x={110} y={930} w={1700} h={90} icon="help" t="War das verlässlich?" f={C.blue} size={40} isize={56} a={o(word(1, "War das") - 0.2)} />
    </Szene>
  );
};

// ---------- 5 Druck herausnehmen
const Druck = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const S = [["Wir probieren etwas aus.", "Wir probieren"], ["Die KI darf sich irren.", "Die KI darf"], ["Du darfst widersprechen.", "Du darfst"]];
  return (
    <Szene titel="Druck herausnehmen" tiefe={["smile", 1500, 640, 800]}>
      {S.map(([n, key], i) => <Bubble key={n} x={110} y={250 + i * 150} w={1000} h={120} me t={n} size={50} f={[C.blue, C.orange, C.green][i]} a={o(word(0, key) - 0.2)} />)}
      <Fig x={1330} y={260} s={330} f={C.green} icon="smile" a={o(cue(1))} />
      <Bubble x={110} y={740} w={1000} h={120} me t="Was hat dich überrascht?" size={50} a={o(word(1, "Was hat dich") - 0.2)} />
      <K x={1180} y={640} w={630} h={220} v icon="heart" t="Einfach zuhören" f={C.green} size={46} isize={90} a={o(word(1, "Hören Sie") - 0.1)} />
    </Szene>
  );
};

export default { "ein-geraet-zwei-stuehle": Geraet, "das-punkte-labor": Punkte, "eine-antwort-pruefen": Pruefen, "echt-oder-ki": EchtKi, "druck-herausnehmen": Druck };
