// Studio-Stil (docs/videos-stil-studio.md): Drei geprüfte Fälle mit echten Vergleichsgrafiken der Live-Seite, Chat, Neuron-Rechnung und Prüfschritten.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, Pfeil2, Lauf, anteil, Kennzeichen } from "../studio-r3a.jsx";
import fall1 from "../img/studio/chat-irrt-fall1.png";
import fall2 from "../img/studio/chat-irrt-fall2.png";
import schritte from "../img/studio/chat-irrt-schritte.png";

// ---------- 1 Klingt sicher, stimmt nicht
const Klingt = () => {
  const { t, cue, word, end, dur } = useCues();
  const m1 = { wer: "du", text: "Wie heißt die Hauptstadt von Australien?", ab: 0.4, cps: 26 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: "Die Hauptstadt von Australien ist Sydney. Das ist ganz sicher richtig.", ab: s1 + 0.1, denk: 0.5, bis: s1 + 3.2 }];
  const P = [["zap", "schnell", C.green, word(0, "schnell")], ["lock", "privat", C.green, word(0, "privat")], ["book", "weiß weniger", C.orange, word(0, "weiß aber")], ["alert", "erfindet öfter", C.red, word(0, "erfindet")]];
  const F = [["truck", "Lenkzeiten"], ["handset", "Enkeltrick"], ["calc", "Rechnung"]];
  return (
    <Buehne titel="Klingt sicher, stimmt nicht" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 1200, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.5, 110, 205, 1010, 790, C.blue), ...P.map((p, i) => R(p[3] - 0.1, 1170, 205 + i * 125, 640, 105, p[2])), R(cue(1), 1170, 705, 640, 150, C.orange), R(word(1, "Drei typische") - 0.1, 1170, 880, 640, 115, C.red)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1010} h={790} titel="Kleines Modell" msgs={msgs} size={38} f={C.blue} fk={C.red} ab={0.2} rollen={{ ki: { f: C.red, icon: "bot" } }} />
      {P.map(([ic, n, f, at], i) => <Etikett key={n} x={1170} y={205 + i * 125} w={640} h={105} ab={at - 0.2} f={f} icon={ic} t={n} size={44} />)}
      <Etikett x={1170} y={705} w={640} h={150} ab={cue(1)} f={C.orange} icon="info" t="Hinweis: bitte prüfen" sub="steht unter jeder Antwort" size={40} />
      {F.map(([ic, n], i) => (
        <Kachel key={n} x={1170 + i * 220} y={880} w={200} h={115} ab={word(1, "Drei typische") + i * 0.4} f={C.red} icon={ic} t={String(i + 1)} size={48} />
      ))}
    </Buehne>
  );
};

// Gemeinsamer Aufbau Fall: Chat oben, Vergleichsgrafik unten
const IMG = { x: 110, y: 538, w: 1700, h: 457 };
const links = anteil(IMG, 0.03, 0.14, 0.43, 0.7), rechts = anteil(IMG, 0.55, 0.14, 0.42, 0.7);

// ---------- 2 Fall 1: Lenkzeiten
const Lenkzeiten = () => {
  const { t, cue, word, end, dur } = useCues();
  const m1 = { wer: "du", text: "Wie lange darf ein Berufsfahrer am Stück fahren?", ab: 0.4, cps: 28 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: "Dafür gibt es keine feste Vorgabe. Der Verband für Fahrsicherheit empfiehlt Pausen nach etwa sechs Stunden.", ab: s1 + 0.1, denk: 0.5, bis: s1 + 4.0 }];
  const bt = word(0, "Das Modell behauptet");
  return (
    <Buehne titel="Fall 1: Lenkzeiten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.5, x: 960, y: 480, s: 1.04, d: 1.3 }, { t: bt, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 1700, 320, C.blue), R(bt, links.x, links.y, links.w, links.h, C.red), R(cue(1), rechts.x, rechts.y, rechts.w, rechts.h, C.green)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1700} h={320} titel="Kleines Modell" msgs={msgs} size={36} eingabe={false} f={C.blue} fk={C.orange} ab={0.2} />
      <Bild {...IMG} src={fall1} ab={1.4} f={C.orange} fit="fill" zoom={[1, 1]} />
      <Kennzeichen ab={cue(1)} f={C.green} t="Maßgeblich" x={rechts.x + rechts.w - 230} y={rechts.y - 52} />
      <Stempel x={links.x + 120} y={links.y + links.h - 20} t="NICHT BELEGT" f={C.red} ab={bt + 2.0} rot={-4} size={44} />
    </Buehne>
  );
};

// ---------- 3 Fall 2: Enkeltrick
const Enkeltrick = () => {
  const { t, cue, word, end, dur } = useCues();
  const m1 = { wer: "du", text: "Mein Enkel ruft an und braucht Geld. Was soll ich tun?", ab: 0.4, cps: 28 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: "Es kann sein, dass er wirklich in Not ist. Sprechen Sie in Ruhe mit ihm und fragen Sie nach Einzelheiten.", ab: s1 + 0.1, denk: 0.5, bis: s1 + 4.0 }];
  const bt = word(0, "Das Modell hält");
  const rows = [["Auflegen", word(1, "Auflegen")], ["Zurückrufen", word(1, "zurückrufen")], ["Bei Verdacht 110", word(1, "110")]];
  return (
    <Buehne titel="Fall 2: Enkeltrick" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.5, x: 960, y: 480, s: 1.04, d: 1.3 }, { t: bt, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 1700, 320, C.blue), R(bt, links.x, links.y, links.w, links.h, C.red), R(cue(1) - 0.2, rechts.x, rechts.y, rechts.w, rechts.h, C.green), ...rows.map(([n, at], i) => R(at - 0.2, rechts.x + 0.1 * rechts.w, rechts.y + rechts.h * (0.28 + i * 0.22), rechts.w * 0.8, rechts.h * 0.2, C.green))]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1700} h={320} titel="Kleines Modell" msgs={msgs} size={36} eingabe={false} f={C.blue} fk={C.red} ab={0.2} rollen={{ du: { f: C.orange }, ki: { f: C.red, icon: "bot" } }} />
      <Bild {...IMG} src={fall2} ab={1.4} f={C.red} fit="fill" zoom={[1, 1]} />
      {rows.map(([n, at], i) => (
        <div key={n} style={{ position: "absolute", left: rechts.x + rechts.w * 0.9, top: rechts.y + rechts.h * (0.26 + i * 0.22), opacity: sp(t, at, 0.3) }}><ZeichenSymbol name="check" size={54} color={C.green} sw={3} ab={at} dauer={0.45} /></div>
      ))}
      <Ton name="klick" at={bt + 1.0} gain={0.6} />
    </Buehne>
  );
};

// ---------- 4 Fall 3: Eine Rechnung
const Rechnung = () => {
  const { t, cue, word, end, dur } = useCues();
  const m1 = { wer: "du", text: "Was gibt das Neuron aus? Eingaben 0,5 und 0,8, Gewichte 0,6 und minus 0,3, Bias 0,1.", ab: 1.0, cps: 40 };
  const s1 = sendeZeit(m1);
  const chatAb = 0.8;
  const msgs = [m1, { wer: "ki", text: "Die Ausgabe des Neurons ist 1,0.", ab: Math.max(s1 + 0.1, word(0, "nennt") - 0.6), denk: 0.4, bis: Math.max(s1 + 0.1, word(0, "nennt") - 0.6) + 1.4 }];
  const at = cue(1) - 0.2;
  const P = (ab) => sp(t, ab, 0.5);
  const calc = [["0,5 · 0,6 = 0,30", at + 0.4], ["0,8 · (−0,3) = −0,24", at + 1.6], ["0,30 − 0,24 + 0,10 = 0,16", at + 2.8]];
  return (
    <Buehne titel="Fall 3: Eine Rechnung" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.5, x: 700, y: 580, s: 1.04, d: 1.3 }, { t: word(0, "nennt") - 0.5, x: 1200, y: 580, s: 1.04, d: 1.3 }, { t: at, x: 760, y: 620, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 880, 560, C.blue), R(word(0, "nennt") - 0.5, 1040, 205, 770, 380, C.red), R(at, 130, 780, 840, 200, C.green), R(at + 3.0, 1040, 610, 770, 385, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={880} h={790} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 32, top: 20, fontSize: 34, fontWeight: 700, color: C.mute }}>Ein Neuron</div>
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {[[230, 400, "0,6", 0.6], [230, 640, "−0,3", 0.9]].map(([x, y, w, a], i) => {
          const p = ease(t, a, a + 0.6);
          return (
            <g key={i}>
              <line x1={x + 55} y1={y} x2={lerp(x + 55, 560, p)} y2={lerp(y, 520, p)} stroke={C.mute} strokeWidth={6} strokeLinecap="round" />
              <text x={(x + 560) / 2 - 10} y={(y + 520) / 2 + (i ? 52 : -24)} fill={i ? C.red : C.green} fontSize={42} fontWeight={800} opacity={p}>{w}</text>
            </g>
          );
        })}
        <line x1={670} y1={520} x2={lerp(670, 880, ease(t, 1.2, 1.8))} y2={520} stroke={C.mute} strokeWidth={6} strokeLinecap="round" />
      </svg>
      {[[230, 400, "0,5", C.green], [230, 640, "0,8", C.red]].map(([x, y, v, f], i) => (
        <div key={v} style={{ position: "absolute", left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: 55, border: `4px solid ${f}`, background: "#101012", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, opacity: P(0.4 + i * 0.3) }}>{v}</div>
      ))}
      <div style={{ position: "absolute", left: 450, top: 410, width: 220, height: 220, borderRadius: 110, border: `5px solid ${C.blue}`, background: "#101012", boxShadow: `0 0 ${30 * P(1.0)}px ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: P(1.0) }}>
        <Ic name="cpu" size={72} color={C.blue} sw={1.5} /><div style={{ fontSize: 30, fontWeight: 800, marginTop: 4 }}>+ 0,1</div>
      </div>
      <div style={{ position: "absolute", left: 790, top: 470, width: 170, textAlign: "center", fontSize: 54, fontWeight: 900, color: t > at + 3 ? C.green : C.mute, opacity: P(1.5) }}>
        {t > at + 3 ? "0,16" : "?"}
      </div>
      {calc.map(([tx, ab], i) => <Tipp key={tx} ab={ab} cps={26} text={tx} x={150} y={795 + i * 62} w={820} size={40} mono f={C.green} ende={ab + tx.length / 26 + 0.3} />)}
      <ChatFenster x={1040} y={205} w={770} h={380} titel="Kleines Modell" msgs={msgs} size={32} eingabe={false} f={C.blue} fk={C.red} ab={chatAb} rollen={{ ki: { f: C.red, icon: "bot" } }} />
      <Karte x={1040} y={610} w={770} h={385} f={C.green} ab={word(0, "nennt") - 0.2}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 38, fontWeight: 800, color: C.red }}>Chat: 1,0</div>
        <Streich x={36} y={62} w={190} ab={at + 3.6} f={C.red} />
        <div style={{ position: "absolute", left: 36, top: 100, fontSize: 38, fontWeight: 800, color: C.green, opacity: sp(t, at + 2.6, 0.4) }}>Nachgerechnet: <Zaehler von={0} bis={16} ab={at + 3.0} dauer={1.0} fmt={(v) => "0," + String(v).padStart(2, "0")} /></div>
        <div style={{ position: "absolute", left: 36, top: 180, fontSize: 120, fontWeight: 900, color: C.orange, lineHeight: 1, opacity: sp(t, at + 3.2, 0.4) }}>≠</div>
        <div style={{ position: "absolute", left: 200, top: 190, width: 540, fontSize: 40, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, word(1, "rechnest") - 0.2, 0.5) }}>
          <Marker ab={word(1, "rechnest")} bis={word(1, "rechnest") + 1.4} f={C.green}>Zahlen aus dem Chat rechnest du selbst nach.</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Drei Schritte
const Schritte = () => {
  const { t, cue, word, end, dur } = useCues();
  const T = [word(0, "Erstens"), word(0, "Zweitens"), cue(1)];
  const B = { x: 110, y: 215, w: 1700, h: 320 };
  const col = [C.blue, C.orange, C.green];
  const sf = (i) => anteil(B, i * 0.34 + 0.02, 0.05, 0.3, 0.9);
  const vg = word(1, "Weichen");
  return (
    <Buehne titel="Drei Schritte" f={C.green}
      kamera={[NEUTRAL(0), { t: T[0], x: 960, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...T.map((a, i) => R(a - 0.2, sf(i).x, sf(i).y, sf(i).w, sf(i).h, col[i])), R(vg, 1280, 560, 530, 435, C.red)]} dim={0.4}>
      <Bild {...B} src={schritte} ab={0.2} f={C.green} fit="fill" zoom={[1, 1]} />
      <Karte x={110} y={560} w={530} h={435} f={C.blue} ab={0.5}>
        <div style={{ position: "absolute", left: 28, top: 22, fontSize: 38, fontWeight: 800, color: C.blue, display: "flex", gap: 14, alignItems: "center" }}><ZeichenSymbol name="edit" size={56} color={C.blue} ab={T[0]} />Notieren</div>
        <Tipp ab={T[0] + 0.5} cps={22} text={"Behauptung:\nkeine feste Vorgabe\nfür Pausen"} x={30} y={120} w={470} size={38} lines={2} f={C.blue} ende={T[0] + 4} />
      </Karte>
      <Karte x={695} y={560} w={530} h={435} f={C.orange} ab={0.8}>
        <div style={{ position: "absolute", left: 28, top: 22, fontSize: 38, fontWeight: 800, color: C.orange, display: "flex", gap: 14, alignItems: "center" }}><ZeichenSymbol name="search" size={56} color={C.orange} ab={T[1]} />Stelle suchen</div>
        <div style={{ position: "absolute", left: 28, top: 120, width: 470, height: 76, borderRadius: 38, background: "#1f1f23", border: `3px solid ${C.orange}`, boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center" }}>
          <Tipp ab={T[1] + 0.4} cps={20} text="Lenkzeiten Verordnung" x={0} y={0} w={420} size={32} f={C.orange} ende={T[1] + 2.4} />
        </div>
        <div style={{ position: "absolute", left: 28, top: 225, width: 470, height: 170, borderRadius: 22, background: C.green + "22", border: `3px solid ${C.green}`, boxSizing: "border-box", padding: "16px 20px", fontSize: 32, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, T[1] + 2.4, 0.5) }}>Gesetzestext: höchstens 9 Stunden Tageslenkzeit</div>
      </Karte>
      <Karte x={1280} y={560} w={530} h={435} f={C.green} ab={1.1}>
        <div style={{ position: "absolute", left: 28, top: 22, fontSize: 38, fontWeight: 800, color: C.green, display: "flex", gap: 14, alignItems: "center" }}><ZeichenSymbol name="scale" size={56} color={C.green} ab={T[2]} />Vergleichen</div>
        <div style={{ position: "absolute", left: 28, top: 130, fontSize: 36, fontWeight: 700, lineHeight: 1.4, opacity: sp(t, T[2] + 0.6, 0.5) }}>Chat: keine Vorgabe<br />Quelle: 9 Stunden</div>
        <div style={{ position: "absolute", left: 360, top: 150, fontSize: 110, fontWeight: 900, color: C.orange, opacity: sp(t, T[2] + 1.6, 0.4) }}>≠</div>
      </Karte>
      <Stempel x={1300} y={905} t="QUELLE GILT" f={C.green} ab={vg + 0.6} rot={-5} size={46} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "klingt-sicher-stimmt-nicht": Klingt, "fall-1-lenkzeiten": Lenkzeiten, "fall-2-enkeltrick": Enkeltrick, "fall-3-eine-rechnung": Rechnung, "drei-schritte": Schritte,
};
