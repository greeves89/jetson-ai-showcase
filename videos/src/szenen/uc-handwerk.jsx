import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl, Dok, Skel } from "../bausteine.jsx";
import { Etikett, Pf, Zettel, Mark } from "../neu.jsx";
import { Bubble, Quer, Handy } from "../bausteine-schule.jsx";
import { Ic, K, Fig as Figur } from "../bausteine-r1.jsx";
import { Pic, Foto, Quelle, Ring } from "../bausteine-uc.jsx";

const METRO = "baustelle-metro-pause.jpg";

// ---------- 1 Drei Aufgaben
const Drei = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Drei Aufgaben" tiefe={["wrench", 1500, 640, 800]}>
      <Zettel x={130} y={250} w={500} h={330} rot={-3} a={o(word(0, "Zettel") - 0.3)} style={{ padding: 30 }}>
        <Skel x={30} y={40} w={430} n={5} gap={52} h={14} farbe="#9a8a5a" mark={[1]} hl="#c0392b" />
      </Zettel>
      <Handy x={760} y={240} w={400} h={360} a={o(word(0, "Handy") - 0.3)}>
        <Pic k={"fotos/" + METRO} x={0} y={30} w={400} h={330} bw={0} r={0} />
      </Handy>
      <div style={{ position: "absolute", left: 1290, top: 250, opacity: o(word(0, "Rechnungen") - 0.3) }}>
        <Dok x={30} y={50} w={380} h={310} n={5} rot={5} seed={3} />
        <Dok x={0} y={20} w={380} h={310} n={5} rot={-3} seed={7} />
      </div>
      <Lbl x={110} y={620} w={540} t="Zettel vom Aufmaß" size={38} weight={700} align="center" color={C.mute} a={o(word(0, "Zettel") - 0.1)} />
      <Lbl x={680} y={620} w={560} t="Baustellenfoto auf dem Handy" size={38} weight={700} align="center" color={C.mute} a={o(word(0, "Handy") - 0.1)} />
      <Lbl x={1270} y={620} w={540} t="Rechnungsstapel im Büro" size={38} weight={700} align="center" color={C.mute} a={o(word(0, "Rechnungen") - 0.1)} />
      <K x={110} y={720} w={830} h={170} icon="bot" t="Was kann die KI abnehmen?" f={C.blue} size={46} isize={90} a={o(cue(1))} />
      <K x={980} y={720} w={830} h={170} icon="user" t="Was bleibt bei Ihnen?" f={C.orange} size={46} isize={90} a={o(word(1, "Und was"))} />
    </Szene>
  );
};

// ---------- 2 Das Angebot
const Angebot = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const R = ["Fliesen verlegen", "Dusche einbauen", "Anschlüsse setzen"];
  return (
    <Szene titel="Das Angebot" tiefe={["file", 1500, 640, 800]}>
      <Zettel x={110} y={250} w={470} h={380} rot={-2} a={o(0.4)} style={{ fontSize: 42 }}>Stichworte:<br />Bad neu<br />Fliesen<br />Dusche</Zettel>
      <Pf x1={600} y1={440} x2={720} y2={440} p={ease(t, 1.0, 1.5)} f={C.blue} w={8} />
      <div style={{ position: "absolute", left: 745, top: 370, opacity: o(1.2) }}><Ic name="sparkles" size={120} color={C.blue} sw={1.4} /></div>
      <Panel x={900} y={240} w={910} h={470} a={o(1.4)} rand={C.blue} />
      <Lbl x={940} y={265} w={600} t="Angebot" size={48} weight={800} a={o(1.5)} />
      {R.map((r, i) => (
        <div key={r} style={{ position: "absolute", left: 940, top: 360 + i * 105, width: 830, height: 85, borderRadius: 18, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", boxSizing: "border-box", fontSize: 38, fontWeight: 600, opacity: o(1.9 + i * 0.4) }}>
          {r}<span style={{ fontSize: 30, color: C.orange, fontWeight: 700, border: `3px solid ${C.orange}`, borderRadius: 12, padding: "2px 14px" }}>Menge, Preis: Sie</span>
        </div>
      ))}
      <K x={110} y={760} w={830} h={140} icon="calc" t="Preise und Mengen geben Sie vor" f={C.orange} size={42} isize={76} a={o(cue(1))} />
      <K x={980} y={760} w={830} h={140} icon="check" t="Jede Zahl selbst nachrechnen" f={C.green} size={42} isize={76} a={o(word(1, "Rechnen Sie"))} />
    </Szene>
  );
};

// ---------- 3 Das Foto
const FotoS = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const n = Math.min(7, Math.max(0, (t - 0.9) / 0.5));
  return (
    <Szene titel="Das Foto" tiefe={["camera", 1500, 640, 800]}>
      <Foto name={METRO} x={110} y={240} w={1100} h={560} zoom={1.7} fx={0.4} fy={0.55} n={n} ls={22} bw={5} a={o(0.3)} />
      <Quelle x={130} y={740} a={o(0.6)} size={24} />
      <K x={1260} y={240} w={550} h={250} v icon="scan" t="Findet und markiert" f={C.blue} size={44} isize={90} a={o(word(0, "findet") - 0.2)} />
      <K x={1260} y={530} w={550} h={270} v icon="help" t="Fachgerecht? Beurteilt das Modell nicht" f={C.red} size={38} isize={90} a={o(cue(1))} />
      <K x={110} y={840} w={1700} h={110} icon="userCheck" t="Das bleibt bei der Fachkraft" f={C.green} size={46} isize={70} a={o(word(1, "Das bleibt"))} />
    </Szene>
  );
};

// ---------- 4 Die Rechnungen
const Rechnungen = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const F = ["Rechnung", "Angebot", "Lieferschein"];
  return (
    <Szene titel="Die Rechnungen" tiefe={["receipt", 1500, 640, 800]}>
      <Dok x={110} y={250} w={320} h={420} a={o(0.4)} n={7} />
      <Lbl x={80} y={690} w={380} t="Scan" size={38} weight={700} align="center" a={o(0.5)} />
      <Pf x1={450} y1={460} x2={560} y2={460} p={ease(t, 1.0, 1.5)} f={C.blue} w={8} />
      <Panel x={590} y={290} w={430} h={340} a={o(1.3)} rand={C.blue} />
      <Skel x={630} y={340} w={350} n={5} gap={48} h={14} farbe={C.blue} a={o(1.4)} />
      <Lbl x={590} y={690} w={430} t="Text auslesen" size={38} weight={700} align="center" color={C.blue} a={o(1.5)} />
      <Pf x1={1040} y1={460} x2={1140} y2={460} p={ease(t, 2.0, 2.5)} f={C.blue} w={8} />
      {F.map((n, i) => <K key={n} x={1170} y={250 + i * 150} w={640} h={125} icon="folder" t={n} f={[C.blue, C.green, C.orange][i]} size={44} isize={70} a={o(2.2 + i * 0.4)} />)}
      <Lbl x={110} y={760} w={1700} t="Die Ablage bleibt, die Vorarbeit wird kürzer" size={44} weight={700} color={C.green} align="center" a={o(cue(1))} />
      <K x={110} y={840} w={1700} h={120} icon="receipt" t="Beträge und Steuerliches prüfen Sie selbst" f={C.orange} size={44} isize={70} a={o(word(1, "Beträge") - 0.1)} />
    </Szene>
  );
};

// ---------- 5 Die KI irrt
const Irrt = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Die KI irrt" tiefe={["alert", 1500, 640, 800]}>
      <Panel x={110} y={240} w={1000} h={400} a={o(0.3)} />
      <Bubble x={150} y={270} w={640} h={100} me t="Was ist ein FI-Schalter?" size={40} a={o(0.5)} />
      <Bubble x={150} y={405} w={900} h={200} t="Ein FI-Schalter ist ein Fusionsschalter mit Heizelementen." size={42} f={C.red} a={o(word(0, "Fusionsschalter") - 0.4)} />
      <Mark x={970} y={540} ok={false} size={90} a={o(word(0, "erfand") + 0.2)} />
      <Figur x={1190} y={240} s={150} f={C.green} icon="wrench" a={o(cue(1))} />
      <Lbl x={1370} y={265} w={440} t="Fachkraft: sieht den Fehler sofort" size={36} weight={700} color={C.green} a={o(cue(1))} />
      <Figur x={1190} y={440} s={150} f={C.orange} a={o(word(1, "Ein Kunde"))} />
      <Lbl x={1370} y={475} w={440} t="Kunde: merkt es nicht" size={36} weight={700} color={C.orange} a={o(word(1, "Ein Kunde"))} />
      <K x={110} y={690} w={830} h={190} icon="book" t="Erst Fachwissen, dann der Kunde" f={C.blue} size={44} isize={80} a={o(word(1, "Darum"))} />
      <K x={980} y={690} w={830} h={190} icon="userCheck" t="KI sortiert vor, Sie entscheiden" f={C.green} size={44} isize={80} a={o(cue(2))} />
    </Szene>
  );
};

export default { "drei-aufgaben": Drei, "das-angebot": Angebot, "das-foto": FotoS, "die-rechnungen": Rechnungen, "die-ki-irrt": Irrt };
