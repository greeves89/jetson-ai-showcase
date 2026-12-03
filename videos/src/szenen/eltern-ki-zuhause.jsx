import React from "react";
import { Szene, useCues, sp, ease, lerp, lin, C } from "../lib.jsx";
import { Panel, Lbl } from "../bausteine.jsx";
import { Etikett, Pf, Mark } from "../neu.jsx";
import { Bubble, Quer } from "../bausteine-schule.jsx";
import { Ic, K, Fig } from "../bausteine-r1.jsx";

// Zeile mit festem Symbol links, optional durchgestrichen
const Zeile = ({ x, y, w = 950, h = 150, icon, t, f = C.green, a = 1, strich = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: a, borderRadius: 28, background: f + "18", border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 30, padding: "0 36px", transform: `translateY(${(1 - Math.min(1, a)) * 24}px)` }}>
    <div style={{ position: "relative", width: 90, height: 90, flex: "none" }}>
      <Ic name={icon} size={90} color={f} sw={1.6} />
      {strich > 0 && <Quer x={0} y={0} w={90} h={90} a={strich} />}
    </div>
    <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.12 }}>{t}</div>
  </div>
);

// ---------- 1 Ist das sicher?
const Sicher = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const R = [["user", "Kein Konto nötig", word(1, "kein Konto")], ["megaphone", "Keine Werbung", word(1, "keine Werbung")], ["database", "Keine dauerhafte Speicherung", word(1, "nicht dauerhaft")]];
  return (
    <Szene titel="Ist das sicher?" tiefe={["shield", 1500, 640, 800]}>
      <Panel x={110} y={240} w={700} h={520} a={o(0.3)} />
      <div style={{ position: "absolute", left: 360, top: 265, opacity: o(0.4) }}><Ic name="laptop" size={200} color={C.blue} sw={1.2} /></div>
      <Fig x={230} y={560} s={150} f={C.blue} a={o(0.5)} />
      <Fig x={440} y={600} s={110} f={C.orange} a={o(0.7)} />
      <Lbl x={110} y={485} w={700} t="Zum Lernen und Ausprobieren" size={38} weight={700} align="center" color={C.mute} a={o(0.9)} />
      <Etikett x={110} y={800} t="Ja, sicher für Kinder" f={C.green} size={56} a={o(word(0, "Zum Lernen") + 0.4)} />
      {R.map(([ic, n, at], i) => <Zeile key={n} x={860} y={240 + i * 180} w={950} h={150} icon={ic} t={n} f={C.green} a={o(at - 0.3)} strich={ease(t, at + 0.2, at + 0.7)} />)}
    </Szene>
  );
};

// ---------- 2 Sicher heißt nicht fehlerfrei
const Fehlerfrei = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Sicher heißt nicht fehlerfrei" tiefe={["alert", 1500, 640, 800]}>
      <Panel x={110} y={240} w={830} h={300} a={o(0.3)} rand={C.green} />
      <Lbl x={140} y={260} w={770} t="Sicher heißt hier" size={40} weight={800} color={C.green} a={o(0.4)} />
      <div style={{ position: "absolute", left: 150, top: 340, display: "flex", flexDirection: "column", gap: 28, fontSize: 46, fontWeight: 700 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: o(word(0, "wenig Daten") - 0.2) }}><Mark flow ok size={64} />Wenig Daten</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: o(word(0, "keine Werbung") - 0.2) }}><Mark flow ok size={64} />Keine Werbung</div>
      </div>
      <Panel x={980} y={240} w={830} h={300} a={o(word(0, "Es heißt nicht") - 0.2)} rand={C.red} />
      <Lbl x={1010} y={260} w={770} t="Nicht gemeint" size={40} weight={800} color={C.red} a={o(word(0, "Es heißt nicht") - 0.1)} />
      <div style={{ position: "absolute", left: 1020, top: 340, display: "flex", alignItems: "center", gap: 22, fontSize: 46, fontWeight: 700, opacity: o(word(0, "Es heißt nicht")) }}><Mark flow ok={false} size={64} />Jede Antwort passt</div>
      <Bubble x={110} y={600} w={830} h={190} t="Das Sprachmodell erfindet manchmal Antworten." size={42} f={C.orange} a={o(cue(1))} />
      <K x={980} y={600} w={830} h={190} icon="shield" t="Einen Jugendschutzfilter, auf den Sie sich verlassen können, gibt es nicht" f={C.red} size={36} isize={80} a={o(word(1, "einen Jugendschutzfilter") - 0.2)} />
      <Etikett x={110} y={840} t="Antworten gemeinsam prüfen" f={C.blue} size={50} a={o(cue(1) + 2.5)} />
    </Szene>
  );
};

// ---------- 3 Kamera und Alter
const Alter = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Kamera und Alter" tiefe={["camera", 1500, 640, 800]}>
      <Panel x={110} y={240} w={830} h={420} a={o(0.3)} rand={C.orange} />
      {[["camera", 160], ["mic", 360], ["smile", 560]].map(([ic, x], i) => <div key={ic} style={{ position: "absolute", left: x, top: 290, opacity: o(0.5 + i * 0.3) }}><Ic name={ic} size={150} color={C.orange} sw={1.4} /></div>)}
      <Lbl x={110} y={470} w={830} t="ab 16" size={130} weight={800} color={C.orange} align="center" a={o(word(0, "ab 16"))} />
      <Lbl x={110} y={620} w={830} t="Kamera, Mikrofon, Gesicht" size={34} weight={600} color={C.mute} align="center" a={o(0.9)} />
      <K x={980} y={240} w={830} h={190} icon="eyeOff" t="Die Seite prüft das Alter nicht" f={C.red} size={44} isize={84} a={o(word(0, "Die Seite") - 0.1)} />
      <Etikett x={980} y={470} t="Sie sind der Alterscheck" f={C.orange} size={54} a={o(cue(1))} />
      <Fig x={140} y={720} s={150} f={C.orange} a={o(word(1, "Kinder unter") - 0.1)} />
      <Fig x={320} y={720} s={150} f={C.blue} a={o(word(1, "Kinder unter") + 0.3)} />
      <K x={520} y={715} w={1290} h={170} icon="users" t="Unter 16: Chat nur gemeinsam mit einer erwachsenen Person" f={C.green} size={44} isize={80} a={o(word(1, "Kinder unter") + 0.5)} />
    </Szene>
  );
};

// ---------- 4 Drei Gespräche
const Gespraeche = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  const Q = [["image", "Echt oder KI?", "Echt oder KI"], ["link", "Woher weißt du das?", "Woher weißt"], ["book", "Wie machen wir es bei den Hausaufgaben?", "Hausaufgaben"]];
  return (
    <Szene titel="Drei Gespräche" tiefe={["message", 1500, 640, 800]}>
      <K x={110} y={240} w={830} h={110} icon="check" t="Mit Fragen anfangen" f={C.green} size={44} isize={64} a={o(0.4)} />
      <K x={980} y={240} w={830} h={110} icon="ban" t="Nicht mit Verboten" f={C.red} size={44} isize={64} a={o(word(0, "nicht mit Verboten") - 0.3)} />
      {Q.map(([ic, n, key], i) => <K key={n} x={110 + i * 580} y={400} w={540} h={330} v icon={ic} t={n} f={C.blue} size={i === 2 ? 38 : 46} isize={100} a={o(word(0, key) - 0.2)} />)}
      <Etikett x={110} y={790} t="Gespräche wirken besser als verordnete Regeln" f={C.orange} size={50} a={o(cue(1))} />
    </Szene>
  );
};

// ---------- 5 Ohne Kamera anfangen
const Anfang = () => {
  const { t, cue, word } = useCues();
  const o = (a) => sp(t, a, 0.7);
  return (
    <Szene titel="Ohne Kamera anfangen" tiefe={["users", 1500, 640, 800]}>
      <Panel x={110} y={240} w={830} h={560} a={o(0.3)} />
      <div style={{ position: "absolute", left: 345, top: 300, width: 360, height: 250, borderRadius: 30, border: `7px solid ${C.line}`, background: "#0d0d0f", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: o(0.5) }}><Ic name="message" size={120} color={C.blue} sw={1.4} /></div>
      <Fig x={150} y={420} s={150} f={C.blue} a={o(0.7)} />
      <Fig x={740} y={420} s={150} f={C.orange} a={o(0.9)} />
      <div style={{ position: "absolute", left: 480, top: 595, width: 100, height: 100, opacity: o(1.2) }}>
        <Ic name="camera" size={100} color={C.mute} sw={1.4} />
        <Quer x={0} y={0} w={100} h={100} a={o(1.3)} />
      </div>
      <Lbl x={110} y={740} w={830} t="Ein Gerät, zwei Personen" size={38} weight={700} align="center" color={C.mute} a={o(1.3)} />
      <K x={980} y={240} w={830} h={150} icon="edit" t="Nur erfundene Beispiele eintippen" f={C.blue} size={42} isize={72} a={o(word(1, "tippen Sie nur") - 0.2)} />
      <Bubble x={980} y={430} w={830} h={190} me t="Wenn dir etwas komisch vorkommt, sag es mir." size={42} a={o(word(1, "Wenn dir etwas") - 0.1)} />
      <K x={980} y={660} w={830} h={140} icon="heart" t="Du bekommst keinen Ärger" f={C.green} size={44} isize={72} a={o(word(1, "Du bekommst") - 0.1)} />
    </Szene>
  );
};

export default { "ist-das-sicher": Sicher, "sicher-heisst-nicht-fehlerfrei": Fehlerfrei, "kamera-und-alter": Alter, "drei-gespraeche": Gespraeche, "ohne-kamera-anfangen": Anfang };
