// Studio-Stil (docs/videos-stil-studio.md): Bildschirmzeit mit echten Seitengrafiken, Stoppuhr, Skala, Familienregeln und Wegweiser.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, anteil } from "../studio-r3a.jsx";
import bild0 from "../img/studio/bildschirmzeit-bild0.png";
import bild2 from "../img/studio/bildschirmzeit-bild2.png";
import tisch from "../img/studio/bildschirmzeit-esstisch.jpg";

// ---------- 1 Keine Zahl für alle
const KeineZahl = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: 258 };
  const ang = t < cue(1) ? t * 220 : 80 + Math.sin(t * 5) * 14;
  const fa = [["user", "Alter", C.blue, word(1, "Alter")], ["book", "Inhalt", C.orange, word(1, "Inhalt")], ["users", "Begleitung", C.green, word(1, "Begleitung")]];
  const aus = word(1, "ausfällt");
  const weg = [["moon", "Schlaf"], ["activity", "Bewegung"], ["book", "Bücher"]];
  const cell = (i) => anteil(B, 0.03 + i * 0.325, 0.12, 0.3, 0.78);
  return (
    <Buehne titel="Keine Zahl für alle" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 620, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 500, 560, 495, C.orange), R(fa[1][3] - 0.1, cell(1).x, cell(1).y, cell(1).w, cell(1).h, C.orange), R(fa[2][3] - 0.1, cell(2).x, cell(2).y, cell(2).w, cell(2).h, C.green), R(aus - 0.2, 1290, 500, 520, 495, C.red)]} dim={0.4}>
      <Bild {...B} src={bild0} ab={cue(1) - 0.3} f={C.blue} fit="fill" zoom={[1, 1]} />
      <Karte x={110} y={500} w={560} h={495} f={C.orange} ab={0.3}>
        <svg width={560} height={495} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={280} cy={260} r={190} fill="#101012" stroke={C.orange} strokeWidth={10} />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={280 + 165 * Math.sin((i * Math.PI) / 6)} y1={260 - 165 * Math.cos((i * Math.PI) / 6)} x2={280 + 185 * Math.sin((i * Math.PI) / 6)} y2={260 - 185 * Math.cos((i * Math.PI) / 6)} stroke={C.mute} strokeWidth={6} strokeLinecap="round" />)}
          <line x1={280} y1={260} x2={280 + 140 * Math.sin((ang * Math.PI) / 180)} y2={260 - 140 * Math.cos((ang * Math.PI) / 180)} stroke={C.orange} strokeWidth={9} strokeLinecap="round" />
          <circle cx={280} cy={260} r={14} fill={C.orange} />
        </svg>
        <div style={{ position: "absolute", left: 0, top: 330, width: 560, textAlign: "center", fontSize: 80, fontWeight: 900, color: C.orange, opacity: 0.5 + 0.5 * Math.sin(t * 5) ** 2 }}>?</div>
        <div style={{ position: "absolute", left: 0, top: 26, width: 560, textAlign: "center", fontSize: 34, fontWeight: 800, color: C.mute }}>Eine Zahl für alle</div>
      </Karte>
      <Streich x={150} y={540} w={480} h={0} ab={word(0, "nicht") + 0.4} f={C.red} sw={9} />
      {fa.map(([ic, n, f, at], i) => <Etikett key={n} x={700} y={500 + i * 175} w={560} h={150} ab={at - 0.2} f={f} icon={ic} t={n} sub="zählt mehr als die Stoppuhr" size={44} />)}
      <Karte x={1290} y={500} w={520} h={495} f={C.red} ab={aus - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 22, width: 460, fontSize: 36, fontWeight: 800, color: C.red, lineHeight: 1.15 }}>Was dafür ausfällt</div>
        {weg.map(([ic, n], i) => {
          const at = aus + 0.2 + i * 0.5;
          return (
            <div key={n} style={{ position: "absolute", left: 30, top: 120 + i * 120, width: 460, height: 98, borderRadius: 22, background: "#1f1f23", border: "3px solid #3a3a3c", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", boxSizing: "border-box", fontSize: 40, fontWeight: 700, opacity: sp(t, at, 0.4) * (1 - 0.55 * ease(t, at + 0.8, at + 1.3)) }}>
              <Ic name={ic} size={56} color={C.red} sw={1.7} />{n}
            </div>
          );
        })}
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Richtwerte
const Richtwerte = () => {
  const { t, cue, word, end, dur } = useCues();
  const a = word(0, "ein bis zwei");
  const X0 = 180, W = 1560;
  const f = ease(t, a, a + 1.2);
  const ink = word(1, "Inhalt");
  return (
    <Buehne titel="Richtwerte" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 450, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 1700, 400, C.green), R(a - 0.2, X0 + W * 0.25, 330, W * 0.25, 130, C.green), R(word(1, "Anregungen") - 0.1, 110, 640, 830, 355, C.orange), R(ink - 0.1, 980, 640, 830, 355, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={1700} h={400} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 24, fontSize: 40, fontWeight: 800, color: C.green }}>12 bis 16 Jahre</div>
        <div style={{ position: "absolute", left: 1090, top: 24, display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, word(0, "klicksafe"), 0.5) }}><Ic name="link" size={44} color={C.blue} sw={1.8} />Richtwert von klicksafe</div>
        <div style={{ position: "absolute", left: X0 - 110, top: 190, width: W, height: 70, borderRadius: 18, background: "#2c2c2e" }} />
        <div style={{ position: "absolute", left: X0 - 110 + W * 0.25, top: 190, width: W * 0.25 * f, height: 70, borderRadius: 14, background: C.green, boxShadow: `0 0 ${30 * f}px ${C.green}` }} />
        {[0, 1, 2, 3, 4].map((h) => <div key={h} style={{ position: "absolute", left: X0 - 110 + (W * h) / 4 - 40, top: 275, width: 80, textAlign: "center", fontSize: 32, fontWeight: 700, color: C.mute }}>{h} h</div>)}
        <div style={{ position: "absolute", left: X0 - 110 + W * 0.25, top: 90, width: W * 0.25, textAlign: "center", fontSize: 52, fontWeight: 900, color: C.green, opacity: f }}>
          <Zaehler von={0} bis={2} ab={a} dauer={1.2} fmt={(v) => (v <= 1 ? "1" : "1 bis 2")} /> Std.
        </div>
        <div style={{ position: "absolute", left: 40, top: 335, width: 1620, fontSize: 38, fontWeight: 700, opacity: sp(t, a + 1.2, 0.5) }}>freie Bildschirmzeit am Tag</div>
      </Karte>
      <Karte x={110} y={640} w={830} h={355} f={C.orange} ab={1.6}>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 800, color: C.orange }}>Anregung, kein Regelwerk</div>
        <div style={{ position: "absolute", left: 40, top: 130, fontSize: 72, fontWeight: 900, color: C.mute, textDecoration: "line-through", textDecorationColor: C.red, textDecorationThickness: 8 }}>Grenzwert</div>
        <div style={{ position: "absolute", left: 40, top: 240, fontSize: 72, fontWeight: 900, color: C.orange, opacity: ease(t, word(1, "Das sind") + 0.8, word(1, "Das sind") + 1.4) }}>Richtwert</div>
      </Karte>
      <Karte x={980} y={640} w={830} h={355} f={C.blue} ab={2.2}>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 800, color: C.blue }}>Auch der Inhalt entscheidet</div>
        {[["book", "Lernvideo, Videoanruf", C.green], ["repeat", "Endloses Scrollen", C.orange]].map(([ic, tx, f2], i) => (
          <div key={tx} style={{ position: "absolute", left: 40, top: 110 + i * 112, width: 750, height: 92, borderRadius: 24, background: f2 + "22", border: `3px solid ${f2}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 38, fontWeight: 700, opacity: sp(t, ink + 0.3 + i * 0.6, 0.4) }}><Ic name={ic} size={52} color={f2} sw={1.8} />{tx}</div>
        ))}
        <div style={{ position: "absolute", left: 40, top: 76, fontSize: 1, opacity: 0 }} />
        <div style={{ position: "absolute", left: 40, top: 322, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, ink + 1.6, 0.5) }}>Beide Stellen betonen das</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Regeln gemeinsam
const Regeln = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 130, y: 675, w: 1660, h: 313 };
  const R3 = [
    ["moon", "Geräte aus: beim Essen und eine Stunde vor dem Schlafen", word(0, "Wann sind"), C.blue],
    ["grid", "Erlaubte Apps: Nachrichten, Lernen, Musik", word(0, "Welche Apps"), C.green],
    ["alert", "Bei Verstößen: Gerät einen Abend in den Korb", word(0, "Was passiert"), C.orange],
  ];
  const sf = (i) => anteil(B, 0.03 + i * 0.34, 0.1, 0.28, 0.85);
  return (
    <Buehne titel="Regeln gemeinsam" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 450, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 780, 439, C.orange), ...R3.map((r, i) => R(r[2] - 0.2, 930, 205 + 25 + i * 135, 880, 125, r[3])), R(cue(1), B.x, B.y, B.w, B.h, C.green), R(word(1, "nach ein paar") - 0.2, sf(2).x, sf(2).y, sf(2).w, sf(2).h, C.green)]} dim={0.4}>
      <Bild x={110} y={205} w={780} h={439} src={tisch} ab={0.2} f={C.orange} ki zoom={[1, 1.06]} />
      <Karte x={930} y={205} w={880} h={439} f={C.blue} ab={0.5}>
        <div style={{ position: "absolute", left: 36, top: 10, fontSize: 28, fontWeight: 700, color: C.mute }}>Unsere Familienregeln</div>
      </Karte>
      {R3.map(([ic, tx, at, f], i) => (
        <div key={tx} style={{ position: "absolute", left: 956, top: 255 + i * 135, width: 830, height: 115, opacity: sp(t, at - 0.2, 0.5), display: "flex", alignItems: "center", gap: 20 }}>
          <Ic name={ic} size={60} color={f} sw={1.7} />
          <div style={{ width: 720, position: "relative", height: 90 }}>
            <Tipp ab={at} cps={44} text={tx} x={0} y={0} w={720} size={32} f={f} lines={2} ende={at + tx.length / 44 + 0.2} />
          </div>
        </div>
      ))}
      <Bild {...B} src={bild2} ab={cue(1) - 0.3} f={C.green} fit="fill" zoom={[1, 1]} />
    </Buehne>
  );
};

// ---------- 4 Gespräch statt Verbot
const Gespraech = () => {
  const { t, cue, word, end, dur } = useCues();
  const k1 = { wer: "ki", text: "Was machst du gerade am liebsten am Handy? Zeig es mir.", ab: 0.4, denk: 0.4, bis: word(0, "Zeig es") + 1.2, blase: true };
  const m2 = { wer: "du", text: "Schau mal, mein Lieblingsspiel!", ab: word(0, "Zeig es") + 1.0, cps: 20 };
  const k2 = { wer: "ki", text: "Wenn dich etwas online ärgert oder erschreckt, komm zu mir. Du bekommst keinen Ärger.", ab: cue(1) + 0.1, denk: 0.4, bis: word(1, "Du bekommst") + 2.4, blase: true };
  const m3 = { wer: "du", text: "Okay, mach ich.", ab: word(1, "Du bekommst") + 2.0, cps: 12 };
  const msgs = [k1, m2, k2, m3];
  return (
    <Buehne titel="Gespräch statt Verbot" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 1150, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.5, 110, 205, 1000, 790, C.blue), R(word(0, "Zeig es") - 0.2, 1150, 205, 660, 190, C.blue), R(word(1, "Wenn dich") - 0.1, 1150, 420, 660, 575, C.green)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1000} h={790} titel="Gespräch zu Hause" icon="users" msgs={msgs} size={38} eingabe={false} f={C.blue} fk={C.blue} ab={0.2} rollen={{ ki: { f: C.blue, icon: "user" }, du: { f: C.green } }} />
      <Etikett x={1150} y={205} w={660} h={190} ab={word(0, "Was machst") - 0.1} f={C.blue} icon="heart" t="Interesse zeigen" sub="statt ein Verbot auszusprechen" size={44} />
      <Karte x={1150} y={420} w={660} h={575} f={C.green} ab={word(1, "Wenn dich") - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: C.green }}><ZeichenSymbol name="shield" size={80} color={C.green} ab={word(1, "Wenn dich")} dauer={1.1} />Ein sicherer Ort</div>
        {[["alert", "Ärgert dich etwas?", C.orange], ["frown", "Erschreckt dich etwas?", C.red], ["heart", "Komm zu mir. Kein Ärger.", C.green]].map(([ic, tx, f], i) => (
          <div key={tx} style={{ position: "absolute", left: 36, top: 150 + i * 135, width: 590, height: 108, borderRadius: 26, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 26px", fontSize: 38, fontWeight: 700, opacity: sp(t, word(1, "Wenn dich") + 0.8 + i * 0.9, 0.4) }}><Ic name={ic} size={56} color={f} sw={1.8} />{tx}</div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Wenn Sie sich sorgen
const Sorgen = () => {
  const { t, cue, word, end, dur } = useCues();
  const S = [["eyeOff", "Zieht sich stark zurück", C.orange, word(0, "zurück")], ["moon", "Schläft schlecht", C.blue, word(0, "schläft")], ["phone", "Alles dreht sich um Streit ums Gerät", C.red, word(0, "Streit")]];
  const a1 = word(0, "Kinderärztin"), a2 = word(0, "Beratungsstelle");
  const board = (x, y, w, f, tx, ic, ab, links) => {
    const p = sp(t, ab, 0.6);
    const pts = links ? `0,60 60,0 ${w},0 ${w},120 60,120` : `0,0 ${w - 60},0 ${w},60 ${w - 60},120 0,120`;
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: 120, opacity: Math.min(1, p * 2), transform: `translateX(${(links ? -1 : 1) * (1 - p) * 120}px)` }}>
        <svg width={w} height={120} style={{ position: "absolute", left: 0, top: 0, filter: `drop-shadow(0 8px 20px rgba(0,0,0,0.5))` }}><polygon points={pts} fill={f + "33"} stroke={f} strokeWidth={5} strokeLinejoin="round" /></svg>
        <div style={{ position: "absolute", left: links ? 84 : 30, top: 0, height: 120, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800 }}><Ic name={ic} size={48} color={f} sw={1.8} />{tx}</div>
      </div>
    );
  };
  return (
    <Buehne titel="Wenn Sie sich sorgen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 600, s: 1.04, d: 1.3 }, { t: a1 - 0.3, x: 1300, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...S.map((s, i) => R(s[3] - 0.3, 110, 205 + i * 265, 830, 240, s[2])), R(a1 - 0.1, 1010, 280, 760, 120, C.green), R(a2 - 0.1, 1040, 480, 760, 120, C.blue), R(cue(1), 1000, 830, 810, 165, C.mute)]} dim={0.4}>
      {S.map(([ic, n, f, at], i) => <Kachel key={n} x={110} y={205 + i * 265} w={830} h={240} ab={0.4 + i * 0.4} f={f} icon={ic} t={n} size={44} sub={["Rückzug von Freunden und Familie", "Einschlafen oder Durchschlafen fällt schwer", "Jeder Tag endet im Streit"][i]} />)}
      <div style={{ position: "absolute", left: 1385, top: 250, width: 40, height: 550, borderRadius: 8, background: "#3a3a3c", opacity: sp(t, a1 - 0.8, 0.8), transformOrigin: "50% 100%", transform: `scaleY(${sp(t, a1 - 0.8, 0.8)})` }} />
      <div style={{ position: "absolute", left: 1330, top: 790, width: 150, height: 24, borderRadius: 12, background: "#3a3a3c", opacity: sp(t, a1 - 0.8, 0.8) }} />
      {board(1010, 280, 760, C.green, "Kinderärztin, Kinderarzt", "heart", a1, false)}
      {board(1040, 480, 760, C.blue, "Beratungsstelle", "users", a2, true)}
      <Etikett x={1000} y={830} w={810} h={165} ab={cue(1)} f={C.mute} icon="info" t="Keine medizinische Beratung" sub="Diese Seite ersetzt sie nicht" size={40} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "keine-zahl-fuer-alle": KeineZahl, richtwerte: Richtwerte, "regeln-gemeinsam": Regeln, "gespraech-statt-verbot": Gespraech, "wenn-sie-sich-sorgen": Sorgen,
};
