import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl } from "../bausteine.jsx";
import { Etikett, Pf, Zettel } from "../neu.jsx";
import { Bubble, Figur, Quer, Fenster } from "../bausteine-schule.jsx";
import { Ic, K, Strich } from "../bausteine-r1.jsx";
import { Ring } from "../bausteine-uc.jsx";

// ---------- 1 Ausprobieren statt lesen
const Kacheln = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const A = [["message", "Sprache"], ["database", "Daten"], ["bot", "Agenten"]];
  const B = [["image", "Bilder"], ["camera", "Kamera"], ["mic", "Ton"]];
  const tap = cue(1) - 0.2;
  const px = lerp(1500, 1010, ease(t, tap - 1.2, tap)), py = lerp(900, 480, ease(t, tap - 1.2, tap));
  const druck = t > tap && t < tap + 0.5 ? 1 : 0;
  return (
    <Szene titel="Ausprobieren statt lesen" tiefe={["grid", 1500, 640, 800]}>
      <Lbl x={110} y={235} w={1700} t="Sprache, Daten und Agenten" size={38} weight={700} color={C.blue} a={o(word(2, "Sprache"))} />
      {A.map(([ic, n], i) => <K key={n} x={110 + i * 580} y={290} w={540} h={250} v icon={ic} t={n} f={C.blue} size={50} isize={100} a={o(0.4 + i * 0.25)} />)}
      <Lbl x={110} y={585} w={1700} t="Sehen und Hören" size={38} weight={700} color={C.green} a={o(word(2, "Sehen"))} />
      {B.map(([ic, n], i) => <K key={n} x={110 + i * 580} y={640} w={540} h={250} v icon={ic} t={n} f={C.green} size={50} isize={100} a={o(0.7 + i * 0.25)} />)}
      <div style={{ position: "absolute", left: 690, top: 290, width: 540, height: 250, borderRadius: 28, border: `6px solid ${C.text}`, boxSizing: "border-box", opacity: o(tap) * (druck ? 1 : 0.0), transform: `scale(${druck ? 1.04 : 1})` }} />
      <div style={{ position: "absolute", left: px, top: py, opacity: o(tap - 1.3), transform: `scale(${druck ? 0.88 : 1})` }}><Ic name="pointer" size={110} color={C.text} sw={1.6} /></div>
    </Szene>
  );
};

// ---------- 2 Zwei Minuten reichen
const Zwei = () => {
  const { t, cue, word, dur } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const p = lin(t, 0.6, cue(1) + 0.5);
  return (
    <Szene titel="Zwei Minuten reichen" tiefe={["timer", 1500, 640, 800]}>
      <Panel x={110} y={240} w={500} h={620} a={o(0.3)} />
      <Ring cx={360} cy={500} r={140} p={p} f={C.blue} w={26} t="2:00" tsize={70} a={o(0.4)} />
      <Lbl x={110} y={700} w={500} t="Ein Experiment" size={40} weight={700} align="center" a={o(0.7)} />
      <Fenster x={660} y={240} w={720} h={620} url="labor" a={o(0.8)}>
        <div style={{ margin: 24, height: 270, borderRadius: 20, background: C.blue + "22", border: `3px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 40, fontWeight: 800, opacity: o(word(2, "Labor"))}}><Ic name="target" size={70} color={C.blue} />Labor zum Ausprobieren</div>
        <div style={{ margin: "0 24px", height: 200, borderRadius: 20, background: C.panel2, border: `3px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 40, fontWeight: 800, opacity: o(word(2, "darunter"))}}><Ic name="book" size={70} color={C.mute} />Kurze Erklärung</div>
      </Fenster>
      <Zettel x={1430} y={300} w={380} h={330} rot={3} a={o(cue(1))} style={{ fontSize: 40, padding: 24 }}>Ein Satz: Was ist passiert?</Zettel>
      <Ic name="edit" size={90} color={C.orange} sw={1.5} style={{ position: "absolute", left: 1560, top: 680, opacity: o(cue(1) + 0.8) }} />
    </Szene>
  );
};

// ---------- 3 Keine Anmeldung
const Anmeldung = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Keine Anmeldung" tiefe={["lock", 1500, 640, 800]}>
      <K x={110} y={260} w={520} h={420} v icon="user" t="Anmelden" f={C.mute} size={54} isize={130} a={o(0.4)} />
      <Quer x={300} y={345} w={140} h={140} a={o(word(0, "nichts installieren") - 0.5)} />
      <K x={690} y={260} w={520} h={420} v icon="download" t="Installieren" f={C.mute} size={54} isize={130} a={o(0.7)} />
      <Quer x={880} y={345} w={140} h={140} a={o(word(0, "nirgends") - 0.2)} />
      <K x={1290} y={260} w={520} h={420} v icon="play" t="Seite öffnen und loslegen" f={C.green} size={50} isize={130} a={o(cue(1))} />
      <Etikett x={560} y={770} t="Kein Konto, keine Installation" f={C.blue} size={54} a={o(word(0, "nirgends"))} />
    </Szene>
  );
};

// ---------- 4 Der Chat braucht Geduld
const Geduld = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const punkte = Math.floor(t * 2.5) % 4;
  const rueck = ease(t, cue(1) + 1.5, cue(1) + 2.1);
  return (
    <Szene titel="Der Chat braucht Geduld" tiefe={["hourglass", 1500, 640, 800]}>
      <K x={110} y={250} w={420} h={300} v icon="cpu" t="Kleiner Rechner" f={C.blue} size={42} isize={110} a={o(0.4)} />
      <Pf x1={550} y1={400} x2={640} y2={400} p={ease(t, 0.9, 1.4)} f={C.blue} w={7} />
      <Panel x={670} y={250} w={1140} h={420} a={o(0.7)} />
      <Bubble x={720} y={290} w={600} h={100} me t="Erkläre mir KI in einem Satz." size={38} a={o(1.0)} />
      <Bubble x={720} y={420} w={420} h={100} t={".".repeat(punkte + 1)} size={60} a={o(1.6)} />
      <div style={{ position: "absolute", left: 1500, top: 330, opacity: o(word(0, "Moment")), transform: `rotate(${(t * 40) % 360 > 180 ? 180 : 0}deg)` }}><Ic name="hourglass" size={190} color={C.orange} sw={1.3} /></div>
      {[0, 1, 2].map((i) => <Figur key={i} x={160 + i * 170 - rueck * 0 } y={760} s={120} f={[C.orange, C.blue, C.green][i]} a={o(cue(1) + i * 0.3)} />)}
      <Pf x1={650} y1={820} x2={790} y2={820} p={ease(t, cue(1) + 1.0, cue(1) + 1.5)} f={C.mute} w={6} />
      <K x={830} y={750} w={980} h={140} icon="refresh" t="Kurz warten oder gleich noch einmal probieren" f={C.green} size={40} isize={70} a={o(word(1, "wartest") - 0.2)} />
    </Szene>
  );
};

// ---------- 5 Erfundene Beispiele
const Erfunden = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Erfundene Beispiele" tiefe={["shield", 1500, 640, 800]}>
      <Bubble x={110} y={250} w={860} h={150} me t="Max Muster, Musterstraße 1" f={C.red} size={48} a={o(0.4)} />
      <Strich x={140} y={317} w={800} a={ease(t, word(0, "Tippe keine") + 0.4, word(0, "Tippe keine") + 0.9)} />
      <Lbl x={110} y={415} w={860} t="Echte Namen und Daten bleiben draußen" size={36} weight={600} color={C.red} a={o(word(0, "Tippe keine") + 0.8)} />
      <Bubble x={1010} y={250} w={800} h={150} me t="Beispiel: Anna und ein Hund namens Bello" f={C.green} size={40} a={o(word(0, "Zum Üben") - 0.1)} />
      <Lbl x={1010} y={415} w={800} t="Erfunden reicht zum Üben" size={36} weight={600} color={C.green} a={o(word(0, "Zum Üben"))} />
      <K x={110} y={480} w={1700} h={120} icon="search" t="Antworten nachprüfen: Eine KI kann sich irren" f={C.orange} size={44} isize={70} a={o(cue(1))} />
      <K x={110} y={650} w={830} h={230} v icon="bulb" t="Eine KI lernt aus Beispielen, nicht aus Regeln" f={C.blue} size={38} isize={80} a={o(word(2, "Eine KI lernt"))} />
      <K x={980} y={650} w={830} h={230} v icon="play" t="Ausprobieren hilft mehr als Lesen" f={C.green} size={38} isize={80} a={o(word(2, "Ausprobieren"))} />
    </Szene>
  );
};

export default { "ausprobieren-statt-lesen": Kacheln, "zwei-minuten-reichen": Zwei, "keine-anmeldung": Anmeldung, "der-chat-braucht-geduld": Geduld, "erfundene-beispiele": Erfunden };
