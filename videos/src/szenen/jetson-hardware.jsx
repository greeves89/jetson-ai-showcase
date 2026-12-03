// Studio-Stil (docs/videos-stil-studio.md): Der Jetson mit KI-Bild der Platine, echten Live-Anzeigen der Seite (Ruhe und unter Last) und Speicherrechnung.
import React from "react";
import { useCues, sp, ease, lin, lerp, C, rnd } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, Pfeil2, Lauf, anteil } from "../studio-r3a.jsx";
import board from "../img/studio/jetson-hardware-board.jpg";
import schichten from "../img/studio/jetson-hardware-schichten.png";
import anzeigen from "../img/studio/jetson-hardware-anzeigen.png";
import last from "../img/studio/jetson-hardware-last.png";
import chart from "../img/studio/jetson-hardware-chart-last.png";

const komma = (v, n = 1) => v.toFixed(n).replace(".", ",");

// ---------- 1 Ein Computer im Kartenformat
const Karten = () => {
  const { t, cue, word, end, dur } = useCues();
  const kern = word(0, "sechs"), gpu = word(0, "GPU"), gl = word(1, "gleichzeitig"), wa = word(1, "wenige Watt");
  const wave = (i) => 0.25 + 0.75 * Math.max(0, Math.sin(t * 5 - (i % 10) * 0.55 + Math.floor(i / 10) * 0.8));
  return (
    <Buehne titel="Ein Computer im Kartenformat" f={C.green}
      kamera={[NEUTRAL(0), { t: kern, x: 1100, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, 110, 205, 1100, 616, C.green), R(kern - 0.1, 1250, 205, 560, 230, C.blue), R(gpu - 0.1, 1250, 460, 560, 330, C.green), R(wa - 0.1, 1250, 815, 560, 180, C.orange)]} dim={0.4}>
      <Bild x={110} y={205} w={1100} h={616} src={board} ab={0.2} f={C.green} ki zoom={[1, 1.05]} />
      <Etikett x={110} y={845} w={1100} h={150} ab={word(0, "Kartenformat") - 0.2} f={C.green} icon="card" t="Ein Computer im Kartenformat" sub="Platine mit Kühlkörper und Lüfter" size={44} />
      <Karte x={1250} y={205} w={560} h={230} f={C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 38, fontWeight: 800, color: C.blue }}><Zaehler von={0} bis={6} ab={kern} dauer={1.0} /> Prozessorkerne</div>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 30 + i * 86, top: 100, width: 72, height: 90, borderRadius: 14, background: C.blue + (sp(t, kern + 0.2 + i * 0.15, 0.3) > 0.5 ? "55" : "11"), border: `3px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="cpu" size={44} color={C.blue} sw={1.6} /></div>)}
      </Karte>
      <Karte x={1250} y={460} w={560} h={330} f={C.green} ab={1.2}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 38, fontWeight: 800, color: C.green }}>GPU: viele Rechnungen</div>
        <div style={{ position: "absolute", left: 30, top: 78, fontSize: 30, fontWeight: 600, color: C.mute }}>gleichzeitig</div>
        {Array.from({ length: 60 }).map((_, i) => {
          const a = t > gpu + 0.4 ? wave(i) : 0.15;
          return <div key={i} style={{ position: "absolute", left: 30 + (i % 10) * 51, top: 130 + Math.floor(i / 10) * 30, width: 40, height: 22, borderRadius: 6, background: C.green, opacity: a, boxShadow: a > 0.8 ? `0 0 12px ${C.green}` : "none" }} />;
        })}
      </Karte>
      <Karte x={1250} y={815} w={560} h={180} f={C.orange} ab={1.6}>
        <div style={{ position: "absolute", left: 30, top: 16, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="zap" size={52} color={C.orange} ab={wa} />Nur wenige Watt</div>
        <div style={{ position: "absolute", left: 30, top: 84, fontSize: 64, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}><Zaehler von={0} bis={55} ab={wa + 0.2} dauer={1.2} fmt={(v) => komma(v / 10) + " W"} /></div>
        <div style={{ position: "absolute", left: 270, top: 104, width: 270, fontSize: 28, fontWeight: 600, color: C.mute, lineHeight: 1.2 }}>im Ruhezustand, live gemessen</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Gemeinsamer Speicher
const Speicher = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: 442 };
  const U = 1700 / 8; // Pixel je Gigabyte
  const m = word(1, "fünf Gigabyte");
  const e = ease(t, m, m + 1.2);
  const bx = 110, by = 790;
  return (
    <Buehne titel="Gemeinsamer Speicher" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04, d: 1.3 }, { t: m - 0.4, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, B.x, B.y, B.w, B.h, C.blue), R(word(0, "teilen") - 0.2, 110, 700, 1700, 280, C.blue), R(m, bx + 2.6 * U, by - 10, 5 * U, 140, C.red), R(word(1, "Deshalb") - 0.1, 110, 700, 1700, 280, C.green)]} dim={0.4}>
      <Bild {...B} src={schichten} ab={0.2} f={C.blue} fit="fill" zoom={[1, 1]} />
      <Etikett x={560} y={690} w={400} h={86} ab={0.8} f={C.blue} icon="cpu" t="CPU" size={40} />
      <Etikett x={1010} y={690} w={400} h={86} ab={1.0} f={C.green} icon="zap" t="GPU" size={40} />
      <Pfeil2 x1={760} y1={780} x2={760} y2={by - 10} ab={word(0, "teilen")} dauer={0.5} f={C.blue} sw={6} />
      <Pfeil2 x1={1210} y1={780} x2={1210} y2={by - 10} ab={word(0, "teilen") + 0.2} dauer={0.5} f={C.green} sw={6} />
      <div style={{ position: "absolute", left: bx, top: by, width: 1700, height: 120, borderRadius: 24, background: "#26262a", border: `4px solid ${C.blue}`, boxSizing: "border-box", opacity: sp(t, 0.9, 0.6) }} />
      <div style={{ position: "absolute", left: bx, top: by, width: 2.6 * U, height: 120, borderRadius: "24px 0 0 24px", background: "#48484a", opacity: sp(t, word(0, "acht") , 0.6), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800 }}>System etwa 2,6 GB</div>
      <div style={{ position: "absolute", left: bx + 2.6 * U, top: by - 4 + (1 - e) * -30, width: 5 * U, height: 128, borderRadius: 18, background: C.blue + "cc", border: `4px solid ${e > 0.9 ? C.red : C.blue}`, boxSizing: "border-box", opacity: e, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 900, boxShadow: e > 0.9 ? `0 0 ${24 + 10 * Math.sin(t * 8)}px ${C.red}` : "none" }}>Modell: 5 GB</div>
      <div style={{ position: "absolute", left: bx + 1700 - 120, top: by - 30, width: 130, height: 180, borderRight: `6px dashed ${C.red}`, opacity: ease(t, m + 1.0, m + 1.4) }} />
      <div style={{ position: "absolute", left: bx, top: by + 135, width: 1700, textAlign: "center", fontSize: 38, fontWeight: 700, color: C.mute, opacity: sp(t, word(0, "acht"), 0.5) }}>
        {e > 0.9 ? <span style={{ color: C.red }}>Passt kaum: zusammen mehr als nutzbar</span> : "8 Gigabyte gemeinsamer Arbeitsspeicher"}
      </div>
      <Stempel x={1240} y={640} t="NUR KLEINE MODELLE" f={C.green} ab={word(1, "kleine Modelle")} rot={-4} size={38} />
    </Buehne>
  );
};

// ---------- 3 Die Anzeigen
const Anzeigen = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: 465 };
  const fx = [0.114, 0.307, 0.5, 0.694, 0.887];
  const ring = (i) => anteil(B, fx[i] - 0.075, 0.1, 0.15, 0.62);
  const W = [["GPU", word(0, "GPU")], ["Speicher", word(0, "Arbeitsspeicher")], ["CPU", word(0, "CPU")], ["Leistung", word(0, "Leistung")], ["Temperatur", word(0, "Temperatur")]];
  const st = word(1, "steigt");
  const fade = 1 - ease(t, st - 0.3, st + 0.3);
  return (
    <Buehne titel="Die Anzeigen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 520, s: 1.04, d: 1.3 }, { t: st - 0.3, x: 960, y: 680, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[...W.map((w, i) => R(w[1] - 0.2, ring(i).x, ring(i).y, ring(i).w, ring(i).h, [C.blue, C.orange, C.blue, C.orange, C.red][i])), R(st - 0.1, ring(0).x, ring(0).y, ring(0).w, ring(0).h, C.green), R(st + 0.6, 110, 700, 900, 295, C.blue), R(word(1, "Spielraum") - 0.1, 1040, 700, 770, 295, C.green)]} dim={0.4}>
      <Bild {...B} src={anzeigen} ab={0.2} f={C.orange} fit="fill" zoom={[1, 1]} />
      <Bild {...B} src={last} ab={st} f={C.green} fit="fill" zoom={[1, 1]} />
      <div style={{ opacity: fade }}>
        {W.map(([n, at], i) => <Etikett key={n} x={110 + i * 345} y={730} w={320} h={110} ab={0.8 + i * 0.25} f={[C.blue, C.orange, C.blue, C.orange, C.red][i]} t={n} size={38} />)}
        <div style={{ position: "absolute", left: 110, top: 880, width: 1700, textAlign: "center", fontSize: 48, fontWeight: 800, color: C.mute, opacity: sp(t, 3.0, 0.6) }}>Fünf Werte: so ausgelastet ist der Jetson</div>
      </div>
      <Bild x={110} y={700} w={900} h={295} src={chart} ab={st + 0.3} f={C.blue} fit="fill" zoom={[1, 1]} />
      <Karte x={1040} y={700} w={770} h={295} f={C.green} ab={st + 0.5}>
        <div style={{ position: "absolute", left: 32, top: 24, fontSize: 36, fontWeight: 800, color: C.green }}>GPU-Wert steigt</div>
        <div style={{ position: "absolute", left: 32, top: 78, fontSize: 30, fontWeight: 600, color: C.mute }}>wenn ein Modell rechnet</div>
        <div style={{ position: "absolute", left: 32, top: 120, fontSize: 100, fontWeight: 900, fontVariantNumeric: "tabular-nums", color: C.green }}><Zaehler von={0} bis={81} ab={st + 0.5} dauer={1.2} fmt={(v) => v + " %"} /></div>
        <div style={{ position: "absolute", left: 32, top: 240, fontSize: 30, fontWeight: 700, opacity: sp(t, word(1, "Spielraum"), 0.5) }}>So siehst du live den Spielraum</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Das Modell
const Modell = () => {
  const { t, cue, word, end, dur } = useCues();
  const q = word(1, "quantisiert"), vb = word(1, "vier Bit");
  const n = Math.round(448 * ease(t, 0.8, 3.2));
  const shrink = ease(t, vb, vb + 1.4);
  const w16 = 700, w4 = 175;
  const wb = lerp(w16, w4, shrink);
  return (
    <Buehne titel="Das Modell" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: q - 0.3, x: 1250, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, 110, 205, 820, 790, C.blue), R(q - 0.1, 970, 205, 840, 790, C.orange), R(vb, 970, 380, 840, 220, C.orange), R(word(1, "Darum") - 0.1, 970, 640, 840, 200, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={820} h={790} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 48, fontWeight: 800, color: C.blue }}>Llama 3.2</div>
        <div style={{ position: "absolute", left: 36, top: 88, fontSize: 58, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}><Zaehler von={0} bis={32} ab={0.8} dauer={2.4} fmt={(v) => komma(v / 10)} /> <span style={{ fontSize: 36, color: C.mute, fontWeight: 600 }}>Milliarden Parameter</span></div>
      </Karte>
      {Array.from({ length: 448 }).map((_, i) => {
        const on = i < n;
        return <div key={i} style={{ position: "absolute", left: 150 + (i % 28) * 26, top: 370 + Math.floor(i / 28) * 26, width: 14, height: 14, borderRadius: 7, background: on ? C.blue : "#2c2c2e", opacity: on ? 0.55 + 0.45 * rnd(i + Math.floor(t * 3)) : 0.5 }} />;
      })}
      <div style={{ position: "absolute", left: 150, top: 810, width: 740, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, 2.8, 0.6) }}>jeder Punkt steht für viele Millionen Zahlen</div>
      <Karte x={970} y={205} w={840} h={790} f={C.orange} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 40, fontWeight: 800, color: C.orange }}>Platzbedarf im Speicher</div>
      </Karte>
      <div style={{ position: "absolute", left: 1006, top: 300, fontSize: 36, fontWeight: 700, color: C.mute, opacity: sp(t, 1.4, 0.5) }}>{shrink > 0.5 ? "Etwa 4 Bit je Zahl" : "Voll: 16 Bit je Zahl"}</div>
      <div style={{ position: "absolute", left: 1006, top: 360, width: wb, height: 110, borderRadius: 20, background: shrink > 0.5 ? C.green : C.orange, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, color: "#000", opacity: sp(t, 1.4, 0.5), overflow: "hidden", whiteSpace: "nowrap" }}>{shrink > 0.5 ? "2 GB" : "etwa 6,4 GB"}</div>
      <div style={{ position: "absolute", left: 1006, top: 500, width: 760, fontSize: 38, fontWeight: 800, opacity: ease(t, q, q + 0.6) }}>
        <Marker ab={q + 0.3} bis={q + 1.6} f={C.orange}>quantisiert</Marker> <span style={{ fontWeight: 600, color: C.mute }}>= grober gerundet</span>
      </div>
      <div style={{ position: "absolute", left: 1006, top: 590, display: "flex", alignItems: "center", gap: 20, fontSize: 56, fontWeight: 900, fontFamily: "monospace", opacity: ease(t, q + 0.8, q + 1.4) }}>
        <span style={{ color: C.orange }}>0,8173</span><Ic name="arrow" size={56} color={C.mute} sw={2} /><span style={{ color: C.green }}>0,8</span>
      </div>
      <Karte x={1006} y={730} w={770} h={230} f={C.green} ab={word(1, "Darum") - 0.3} ton={false}>
        <div style={{ position: "absolute", left: 30, top: 30 }}><ZeichenSymbol name="check" size={110} color={C.green} sw={2.6} ab={word(1, "Darum")} dauer={0.6} /></div>
        <div style={{ position: "absolute", left: 170, top: 36, width: 560, fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Darum passt es in rund zwei Gigabyte</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Warum Edge
const Edge = () => {
  const { t, cue, word, end, dur } = useCues();
  const lo = word(1, "vor Ort"), lv = cue(2);
  const A = 337, Bv = 637;
  const barA = ease(t, 1.5, 2.2) * 150, barB = ease(t, 1.5, 6.5) * 560;
  return (
    <Buehne titel="Warum Edge" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 520, s: 1.04, d: 1.3 }, { t: lo - 0.3, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, 110, 205, 1700, 270, C.green), R(2.4, 110, 500, 1700, 270, C.red), R(lo - 0.1, 110, 790, 830, 205, C.green), R(lv - 0.1, 980, 790, 830, 205, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={1700} h={270} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 32, fontWeight: 800, color: C.green }}>Direkt am Entstehungsort</div>
      </Karte>
      <div style={{ position: "absolute", left: 170, top: A - 50, opacity: sp(t, 0.6, 0.5) }}><Ic name="camera" size={100} color={C.text} sw={1.5} /></div>
      <div style={{ position: "absolute", left: 640, top: A - 50, opacity: sp(t, 0.9, 0.5) }}><Ic name="cpu" size={100} color={C.green} sw={1.5} /></div>
      <Pfeil2 x1={290} y1={A} x2={620} y2={A} ab={1.0} dauer={0.5} f={C.green} sw={7} />
      <Lauf pts={[[290, A], [620, A]]} ab={1.6} bis={dur} dauer={0.7} f={C.green} r={13} />
      <div style={{ position: "absolute", left: 900, top: A - 62, fontSize: 34, fontWeight: 800, color: C.green, opacity: sp(t, 1.5, 0.5) }}>Wartezeit</div>
      <div style={{ position: "absolute", left: 900, top: A - 10, width: barA, height: 40, borderRadius: 12, background: C.green }} />
      <Karte x={110} y={500} w={1700} h={270} f={C.red} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 32, fontWeight: 800, color: C.red }}>Über das Netzwerk in die Wolke</div>
      </Karte>
      <div style={{ position: "absolute", left: 170, top: Bv - 50, opacity: sp(t, 0.9, 0.5) }}><Ic name="camera" size={100} color={C.text} sw={1.5} /></div>
      <div style={{ position: "absolute", left: 640, top: Bv - 50, opacity: sp(t, 1.2, 0.5) }}><Ic name="cloud" size={100} color={C.red} sw={1.5} /></div>
      <Pfeil2 x1={290} y1={Bv} x2={620} y2={Bv} ab={1.3} dauer={0.5} f={C.red} sw={7} dash="14 10" />
      <Lauf pts={[[290, Bv], [620, Bv], [290, Bv]]} ab={1.9} bis={dur} dauer={3.2} f={C.red} r={13} />
      <div style={{ position: "absolute", left: 900, top: Bv - 62, fontSize: 34, fontWeight: 800, color: C.red, opacity: sp(t, 1.5, 0.5) }}>Wartezeit</div>
      <div style={{ position: "absolute", left: 900, top: Bv - 10, width: barB, height: 40, borderRadius: 12, background: C.red }} />
      <Karte x={110} y={790} w={830} h={205} f={C.green} ab={lo - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 30 }}><ZeichenSymbol name="lock" size={110} color={C.green} sw={1.5} ab={lo} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 170, top: 32, width: 620, fontSize: 42, fontWeight: 800, lineHeight: 1.15 }}>Sensible Daten bleiben vor Ort</div>
        <div style={{ position: "absolute", left: 170, top: 140, fontSize: 30, fontWeight: 600, color: C.mute }}>Edge-Computing</div>
      </Karte>
      <Bild x={1050} y={790} w={730} h={200} src={anzeigen} ab={lv - 0.3} f={C.orange} fit="fill" zoom={[1, 1]} />
      <div style={{ position: "absolute", left: 1070, top: 800, display: "flex", alignItems: "center", gap: 10, padding: "4px 16px", borderRadius: 999, background: "rgba(0,0,0,0.7)", fontSize: 28, fontWeight: 800, color: C.green, opacity: ease(t, lv, lv + 0.4) }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.green, boxShadow: `0 0 ${12 + 8 * Math.sin(t * 6)}px ${C.green}` }} />live
      </div>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ein-computer-im-kartenformat": Karten, "gemeinsamer-speicher": Speicher, "die-anzeigen": Anzeigen, "das-modell": Modell, "warum-edge": Edge,
};
