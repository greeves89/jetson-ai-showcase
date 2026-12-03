// Studio-Stil (docs/videos-stil-studio.md): gedrucktes Blatt, Helligkeitswerte, Zeilen und Zeichen, echte Laborseite.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Welle, Ton } from "../studio.jsx";
import { Etikett, Bildkarte, Tipp, Blatt, Balken, Pfeil, ZEILEN, ZEILE_Y, R, NEUTRAL, MONO } from "../studio-r2a.jsx";
import karte from "../img/studio/text-lesen-karte.png";

const WERTE = [
  [243, 241, 244, 60, 35, 40, 38, 242, 240, 244, 243],
  [244, 242, 48, 41, 236, 241, 52, 36, 243, 241, 244],
  [243, 240, 42, 238, 243, 244, 237, 44, 242, 244, 243],
  [241, 244, 45, 43, 39, 41, 46, 243, 244, 242, 241],
  [244, 243, 44, 239, 242, 243, 238, 47, 244, 243, 242],
];
const BREITE = [440, 400, 290, 300, 330, 330];

// ---------- 1 Der Computer liest anders
const Anders = () => {
  const { t, cue, word, end } = useCues();
  const g = ease(t, 1.0, 2.4);
  const n = lin(t, 1.8, word(0, "Er weiß") + 0.5) * 55;
  const steps = [["search", "Finden", C.blue, word(1, "finden")], ["help", "Raten", C.orange, word(1, "raten")], ["layers", "Zusammensetzen", C.green, word(1, "zusammensetzen")]];
  return (
    <Buehne titel="Der Computer liest anders" f={C.blue}
      kamera={[{ t: 0, x: 500, y: 600, s: 1.03 }, { t: 2.0, x: 1000, y: 560, s: 1.02, d: 1.4 }, { t: cue(1) - 0.2, x: 1100, y: 640, s: 1.03, d: 1.3 }]}
      fokus={[R(0.6, 110, 215, 572, 770, C.blue), R(1.6, 760, 215, 1050, 500, C.orange), ...steps.map((s, i) => R(s[3] - 0.1, 760 + i * 360, 770, 330, 205, s[2]))]} dim={0.35}>
      <Blatt x={110} y={215} s={1.1} a={sp(t, 0.2, 0.8)}>
        {Array.from({ length: 12 }).map((_, i) => <div key={"v" + i} style={{ position: "absolute", left: (i + 1) * 40, top: 0, width: 2, height: 700 * g, background: "#2a6df455" }} />)}
        {Array.from({ length: 16 }).map((_, i) => <div key={"h" + i} style={{ position: "absolute", top: (i + 1) * 40, left: 0, height: 2, width: 520 * g, background: "#2a6df455" }} />)}
        <div style={{ position: "absolute", left: 28, top: 345, width: 340, height: 80, border: `5px solid ${C.orange}`, borderRadius: 6, opacity: sp(t, 1.4, 0.5) }} />
      </Blatt>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        <path d="M 505 640 L 760 330 M 505 700 L 760 700" stroke={C.orange} strokeWidth={4} strokeDasharray="6 12" fill="none" opacity={sp(t, 1.6, 0.5)} />
      </svg>
      <Karte x={760} y={215} w={1050} h={500} f={C.orange} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.orange }}><Ic name="grid" size={46} color={C.orange} sw={1.8} />Das sieht der Computer: Helligkeit von 0 bis 255</div>
        {WERTE.map((row, r) => row.map((v, c) => {
          const i = r * 11 + c;
          const a = Math.min(1, Math.max(0, n - i));
          return <div key={i} style={{ position: "absolute", left: 30 + c * 90, top: 100 + r * 66, width: 86, height: 62, borderRadius: 8, background: `rgb(${v},${v},${v})`, color: v > 128 ? "#222" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700, fontFamily: MONO, opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>{v}</div>;
        }))}
        <div style={{ position: "absolute", left: 36, top: 440, width: 980, fontSize: 42, fontWeight: 800 }}>
          <Marker ab={word(0, "Er weiß")} bis={word(0, "Er weiß") + 2.2} f={C.orange}>Er weiß nicht, dass dort Wörter stehen.</Marker>
        </div>
      </Karte>
      {steps.map(([ic, name, f, at], i) => (
        <React.Fragment key={name}>
          <Karte x={760 + i * 360} y={770} w={330} h={205} f={f} ab={at - 0.3} r={26}>
            <div style={{ position: "absolute", left: 0, top: 24, width: 330, display: "flex", justifyContent: "center" }}><ZeichenSymbol name={ic} size={80} color={f} sw={1.6} ab={at} /></div>
            <div style={{ position: "absolute", left: 0, top: 125, width: 330, textAlign: "center", fontSize: name.length > 10 ? 36 : 46, fontWeight: 800 }}>{name}</div>
          </Karte>
          {i < 2 && <Pfeil x1={760 + i * 360 + 335} y1={872} x2={760 + (i + 1) * 360 - 6} y2={872} ab={steps[i + 1][3] - 0.4} f={C.mute} w={7} />}
        </React.Fragment>
      ))}
    </Buehne>
  );
};

// ---------- 2 Blatt finden, gerade ziehen
const Gerade = () => {
  const { t, cue, word, end } = useCues();
  const e = ease(t, word(1, "rechnet") - 0.2, word(1, "rechnet") + 2.2);
  const rz = lerp(-11, 0, e), ry = lerp(24, 0, e), rx = lerp(16, 0, e);
  const rahmen = ease(t, 1.4, cue(1) - 0.4);
  const scan = ease(t, 0.7, 2.4);
  const E = [[0, 0], [520, 0], [520, 700], [0, 700]];
  return (
    <Buehne titel="Blatt finden, gerade ziehen" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.2, x: 1020, y: 600, s: 1.02, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 780, C.green), R(cue(0) + 0.4, 1060, 215, 750, 200, C.blue), R(word(1, "rechnet") - 0.2, 1060, 445, 750, 200, C.orange), R(word(1, "von oben") - 0.2, 1060, 675, 750, 320, C.green)]} dim={0.3}>
      <div style={{ position: "absolute", left: 110, top: 215, width: 900, height: 780, borderRadius: 30, background: "linear-gradient(160deg, #6b4a2f, #3b2818)", border: "3px solid #8a6844", boxSizing: "border-box", opacity: sp(t, 0.2, 0.7), overflow: "hidden" }}>
        {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, top: i * 66, width: 900, height: 2, background: "#00000022" }} />)}
      </div>
      <div style={{ position: "absolute", left: 270, top: 250, width: 520 * 0.98, height: 700 * 0.98, perspective: 1500, opacity: sp(t, 0.3, 0.7) }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "50% 50%", transform: `scale(0.98) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg)` }}>
          <Blatt x={0} y={0}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 520, height: 700, border: `7px solid ${C.green}`, borderRadius: 10, boxSizing: "border-box", clipPath: `inset(0 ${100 - rahmen * 100}% 0 0)`, opacity: rahmen > 0 ? 1 : 0 }} />
            {E.map(([cx, cy], i) => {
              const a = sp(t, 1.6 + i * 0.3, 0.5);
              return <div key={i} style={{ position: "absolute", left: cx - 30, top: cy - 30, width: 60, height: 60, borderRadius: 30, background: C.green, color: "#000", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${a})`, boxShadow: `0 0 20px ${C.green}` }}>{i + 1}</div>;
            })}
            {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, top: scan * 700 - 3, width: 520, height: 6, background: C.blue, boxShadow: `0 0 24px ${C.blue}` }} />}
          </Blatt>
        </div>
      </div>
      <Etikett x={1060} y={215} w={750} h={200} ab={cue(0) + 0.3} f={C.blue} icon="scan" t="Ein helles Viereck mit vier Ecken" size={44} sub="Es sucht die Ecken des Blatts" />
      <Etikett x={1060} y={445} w={750} h={200} ab={word(1, "rechnet") - 0.3} f={C.orange} icon="refresh" t="Die Perspektive wird herausgerechnet" size={42} sub="Aus schräg wird gerade" />
      <Karte x={1060} y={675} w={750} h={320} f={C.green} ab={word(1, "von oben") - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 30, display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 800, color: C.green }}><ZeichenSymbol name="eye" size={70} color={C.green} sw={1.6} ab={word(1, "von oben")} />Wie von oben gesehen</div>
        <svg style={{ position: "absolute", left: 80, top: 130, width: 600, height: 170, overflow: "visible" }}>
          <polygon points={`${lerp(40, 20, e)},${lerp(40, 20, e)} ${lerp(190, 170, e)},${lerp(10, 20, e)} ${lerp(180, 170, e)},${lerp(160, 150, e)} ${lerp(30, 20, e)},${lerp(140, 150, e)}`} fill="#f4f1e8" stroke={C.green} strokeWidth={5} />
          <path d="M 240 85 L 340 85 M 320 65 L 345 85 L 320 105" stroke={C.mute} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={400} y={20} width={150} height={130} fill="#f4f1e8" stroke={C.green} strokeWidth={5} opacity={0.3 + 0.7 * e} />
        </svg>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Zeilen und Zeichen
const Zeilen = () => {
  const { t, cue, word, end } = useCues();
  const S = 0.8;
  const tz = word(0, "markiert");
  const tr = word(0, "markiert") + 1.4;
  const strips = [0, 2, 4, 5];
  const regeln = [["list", "Reihenfolge der Zeilen", word(1, "Reihenfolge")], ["scissors", "Silbentrennung", word(1, "Silbentrennung")], ["scale", "Wort- und Zahlenregeln", word(1, "Alles danach") + 2.6]];
  return (
    <Buehne titel="Zeilen und Zeichen" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: tr - 0.4, x: 960, y: 600, s: 1.02, d: 1.4 }, { t: cue(1) - 0.2, x: 1250, y: 600, s: 1.03, d: 1.4 }, { t: cue(2), x: 1250, y: 700, s: 1.03, d: 1.4 }]}
      fokus={[R(tz - 0.2, 110, 215, 416, 560, C.blue), R(tr, 680, 215, 600, 600, C.orange), R(cue(1) - 0.1, 1310, 215, 500, 380, C.green), R(cue(2), 1310, 620, 500, 375, C.blue)]} dim={0.3}>
      <Blatt x={110} y={215} s={S} a={sp(t, 0.2, 0.8)}>
        {ZEILEN.map(([, sz], i) => {
          const a = sp(t, tz + i * 0.35, 0.4);
          return <div key={i} style={{ position: "absolute", left: 26, top: ZEILE_Y[i] - 10, width: BREITE[i], height: sz + 24, border: `5px solid ${C.blue}`, borderRadius: 6, background: C.blue + "22", opacity: a, boxSizing: "border-box" }} />;
        })}
      </Blatt>
      {strips.map((z, k) => {
        const at = tr + k * 0.9;
        const [tx, sz, wt] = ZEILEN[z];
        const guess = tx;
        return (
          <React.Fragment key={z}>
            <div style={{ position: "absolute", left: 680, top: 215 + k * 150, width: 600, height: 80, borderRadius: 12, background: "#f4f1e8", overflow: "hidden", opacity: sp(t, at - 0.3, 0.5), boxShadow: "0 12px 30px rgba(0,0,0,0.5)", border: `4px solid ${C.blue}`, boxSizing: "border-box" }}>
              <div style={{ position: "absolute", left: 20, top: 0, height: 72, display: "flex", alignItems: "center", fontSize: 36, fontWeight: wt > 600 ? 800 : 500, color: "#1c1c1e", whiteSpace: "nowrap", fontFamily: undefined }}>{tx}</div>
              <div style={{ position: "absolute", left: lerp(-10, 590, ease(t, at, at + 0.9)), top: 0, width: 6, height: 80, background: C.orange, boxShadow: `0 0 16px ${C.orange}`, opacity: ease(t, at, at + 0.1) * (1 - ease(t, at + 0.85, at + 1.0)) }} />
            </div>
            <div style={{ position: "absolute", left: 692, top: 300 + k * 150, width: 590, height: 50, opacity: sp(t, at + 0.4, 0.4) }}>
              <Tipp ab={at + 0.5} text={guess} size={34} f={C.orange} cps={22} color={C.orange} weight={700} mono nowrap />
            </div>
          </React.Fragment>
        );
      })}
      <Etikett x={110} y={800} w={540} h={110} ab={tz - 0.2} f={C.blue} icon="scan" t="Netz 1: Zeilen finden" size={36} />
      <Etikett x={680} y={850} w={600} h={110} ab={tr} f={C.orange} icon="help" t="Netz 2: Zeichen raten" size={38} />
      <Karte x={1310} y={215} w={500} h={380} f={C.green} ab={cue(1) - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 800, color: C.green }}><Ic name="scale" size={46} color={C.green} sw={1.8} />Feste Regeln</div>
        {regeln.map(([ic, tx, at], i) => (
          <div key={tx} style={{ position: "absolute", left: 24, top: 100 + i * 88, width: 452, height: 76, borderRadius: 20, background: C.green + "1e", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 16, padding: "0 18px", fontSize: 32, fontWeight: 700, opacity: sp(t, at, 0.5) }}>
            <Ic name={ic} size={40} color={C.green} sw={1.8} />{tx}
          </div>
        ))}
              </Karte>
      <Karte x={1310} y={620} w={500} h={375} f={C.blue} ab={cue(2) - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 800, color: C.blue }}><Ic name="file" size={46} color={C.blue} sw={1.8} />Ergebnis</div>
        {[["notebook", "Text", "Rechnung", word(2, "Text")], ["euro", "Betrag", "1.234,56 €", word(2, "Beträge")], ["calendar", "Termin", "17.12.2026", word(2, "Termine")]].map(([ic, k, v, at], i) => (
          <div key={k} style={{ position: "absolute", left: 24, top: 96 + i * 90, width: 452, height: 78, borderRadius: 20, background: "#2c2c2e", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 14, padding: "0 16px", opacity: sp(t, at, 0.5) }}>
            <Ic name={ic} size={38} color={C.blue} sw={1.8} />
            <div style={{ fontSize: 28, fontWeight: 600, color: C.mute, width: 100 }}>{k}</div>
            <div style={{ fontSize: 30, fontWeight: 800, whiteSpace: "nowrap" }}>{v}</div>
          </div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Warum es sich irrt
const Irrt = () => {
  const { t, cue, word, end } = useCues();
  const paare = [[["0", "O"], "Null und O", word(0, "null"), C.red], [["1", "l", "I"], "Eins, l und I", word(0, "eins"), C.orange], [["rn", "m"], "rn und m", word(0, "rn"), C.blue]];
  const lage = [["Schlechtes Licht", "sun", word(1, "Schlechtes"), C.orange], ["Kleine Schrift", "search", word(1, "kleine"), C.blue], ["Handschrift", "edit", word(1, "Handschrift"), C.red]];
  return (
    <Buehne titel="Warum es sich irrt" f={C.red}
      kamera={[{ t: 0, x: 960, y: 420, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 680, s: 1.03, d: 1.4 }]}
      fokus={[...paare.map((p) => R(p[2] - 0.2, 110 + paare.indexOf(p) * 577, 215, 545, 350, p[3])), ...lage.map((p, i) => R(p[2] - 0.2, 110 + i * 577, 600, 545, 395, p[3]))]} dim={0.3}>
      {paare.map(([gl, name, at, f], i) => {
        const wackel = Math.sin(t * 3 + i) * 5;
        return (
          <Karte key={name} x={110 + i * 577} y={215} w={545} h={350} f={f} ab={Math.min(at - 0.3, 0.4 + i * 0.5)}>
            <div style={{ position: "absolute", left: 0, top: 36, width: 545, display: "flex", justifyContent: "center", alignItems: "center", gap: gl.length === 3 ? 26 : 40 }}>
              {gl.map((g, k) => (
                <React.Fragment key={k}>
                  <div style={{ fontSize: g.length > 1 ? 130 : 170, fontWeight: 500, fontFamily: '"Helvetica Neue", Arial, sans-serif', lineHeight: 1, color: "#fff" }}>{g}</div>
                  {k < gl.length - 1 && <div style={{ fontSize: 70, fontWeight: 800, color: f, transform: `rotate(${wackel}deg)`, opacity: 0.9 }}>=?</div>}
                </React.Fragment>
              ))}
            </div>
            <div style={{ position: "absolute", left: 0, top: 262, width: 545, textAlign: "center", fontSize: 42, fontWeight: 800, color: f }}>{name}</div>
          </Karte>
        );
      })}
      {lage.map(([name, ic, at, f], i) => {
        const sich = lerp(0.9, 0.3, ease(t, at, at + 1.2));
        return (
          <Karte key={name} x={110 + i * 577} y={600} w={545} h={395} f={f} ab={at - 0.3}>
            <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 16, fontSize: 42, fontWeight: 800, color: f }}><Ic name={ic} size={50} color={f} sw={1.8} />{name}</div>
            <div style={{ position: "absolute", left: 30, top: 105, width: 485, height: 140, borderRadius: 14, background: "#f4f1e8", overflow: "hidden", filter: i === 0 ? "brightness(0.28) contrast(0.9)" : "none" }}>
              <div style={{ position: "absolute", left: 18, top: 0, height: 140, display: "flex", alignItems: "center", color: "#1c1c1e", whiteSpace: "nowrap", fontSize: i === 1 ? 14 : i === 2 ? 56 : 52, fontWeight: i === 2 ? 400 : 700, fontFamily: i === 2 ? '"Bradley Hand", "Snell Roundhand", "Segoe Script", cursive' : undefined, transform: i === 2 ? "rotate(-3deg)" : "none" }}>Betrag: 1.234,56 €</div>
            </div>
            <div style={{ position: "absolute", left: 30, top: 270, fontSize: 32, fontWeight: 700, color: C.mute }}>Sicherheit des Netzes</div>
            <Balken x={30} y={315} w={485} h={50} p={sich} f={sich > 0.6 ? C.green : sich > 0.4 ? C.orange : C.red} />
          </Karte>
        );
      })}
    </Buehne>
  );
};

// ---------- 5 Nachprüfen, vor allem Zahlen
const Nachpruefen = () => {
  const { t, cue, word, end } = useCues();
  const falsch = ease(t, word(0, "Zahlen") - 0.2, word(0, "Zahlen") + 0.6);
  return (
    <Buehne titel="Nachprüfen, vor allem Zahlen" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1360, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 470, C.orange), R(word(0, "Mensch") - 0.2, 110, 710, 900, 285, C.green), R(word(1, "Vorlesen") - 0.2, 1060, 215, 750, 321, C.blue), R(word(1, "Scanner") - 0.2, 1060, 785, 750, 210, C.red)]} dim={0.3}>
      <Karte x={110} y={215} w={900} h={470} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.orange }}><Ic name="bot" size={46} color={C.orange} sw={1.8} />Das Netz liest</div>
        <div style={{ position: "absolute", left: 36, top: 90, width: 828, height: 120, borderRadius: 18, background: "#2c2c2e", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 28px", gap: 26 }}>
          <div style={{ fontSize: 70, fontWeight: 800, fontFamily: MONO, color: falsch > 0.5 ? C.red : C.text }}>1.234,56 €</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 30, fontWeight: 700, color: C.green }}>sehr sicher</div>
        </div>
        <Balken x={36} y={225} w={828} h={34} p={0.97 * sp(t, 0.8, 0.8)} f={C.green} />
        <div style={{ position: "absolute", left: 36, top: 290, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green, opacity: sp(t, word(0, "Zahlen") - 0.4, 0.5) }}><Ic name="paper" size={46} color={C.green} sw={1.8} />Das steht am Papier</div>
        <div style={{ position: "absolute", left: 36, top: 355, width: 828, height: 90, borderRadius: 14, background: "#f4f1e8", display: "flex", alignItems: "center", padding: "0 28px", opacity: sp(t, word(0, "Zahlen") - 0.3, 0.5) }}>
          <div style={{ fontSize: 56, fontWeight: 800, fontFamily: MONO, color: "#1c1c1e" }}>1.<Marker ab={word(0, "Zahlen") + 0.2} bis={word(0, "Zahlen") + 0.9} f={C.red} style={{ color: "#1c1c1e" }}>2</Marker>84,56 €</div>
        </div>
      </Karte>
      <Karte x={110} y={710} w={900} h={285} f={C.green} ab={word(0, "Mensch") - 0.5}>
        <div style={{ position: "absolute", left: 36, top: 30, display: "flex", alignItems: "center", gap: 22 }}>
          <ZeichenSymbol name="check" size={100} color={C.green} sw={2.4} ab={word(0, "Mensch")} dauer={0.7} />
          <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Zahlen, Beträge und<br />Termine prüft ein Mensch</div>
        </div>
        <div style={{ position: "absolute", left: 36, top: 195, fontSize: 36, fontWeight: 600, color: C.mute }}>Am Papier, nicht am Bildschirm.</div>
      </Karte>
      <Bildkarte src={karte} W={1730} H={740} x={1060} y={215} w={750} h={321} ab={0.8} f={C.blue}>
        {({ s, m }) => { const [bx, by] = m(413, 338); return <div style={{ position: "absolute", left: bx - 8, top: by - 8, width: 261 * s + 16, height: 90 * s + 16, borderRadius: 24, border: `5px solid ${C.blue}`, boxShadow: `0 0 28px ${C.blue}`, opacity: sp(t, word(1, "Vorlesen"), 0.5) }} />; }}
      </Bildkarte>
      <Karte x={1060} y={560} w={750} h={200} f={C.blue} ab={word(1, "Vorlesen") - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.blue }}><Ic name="speaker" size={50} color={C.blue} sw={1.8} />Vorlesen hilft beim Sehen</div>
        <Welle x={30} y={100} w={690} h={80} n={34} f={C.blue} teil={lin(t, word(1, "Vorlesen"), word(1, "Vorlesen") + 1.5)} />
      </Karte>
      <Karte x={1060} y={785} w={750} h={210} f={C.red} ab={word(1, "Scanner") - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 38, fontWeight: 800, color: C.red }}>Wohin geht das Bild?</div>
        <div style={{ position: "absolute", left: 40, top: 85, display: "flex", alignItems: "center", gap: 28 }}>
          <Ic name="phone" size={80} color={C.text} sw={1.6} />
          <svg width={110} height={30}><path d="M 5 15 H 95 M 78 4 L 98 15 L 78 26" stroke={C.mute} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Ic name="cloud" size={100} color={C.mute} sw={1.5} />
          <svg width={110} height={30}><path d="M 5 15 H 95 M 78 4 L 98 15 L 78 26" stroke={C.mute} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontSize: 100, fontWeight: 900, color: C.red, transform: `rotate(${Math.sin(t * 4) * 8}deg)` }}>?</div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "der-computer-liest-anders": Anders, "blatt-finden-gerade-ziehen": Gerade, "zeilen-und-zeichen": Zeilen, "warum-es-sich-irrt": Irrt, "nachpruefen-vor-allem-zahlen": Nachpruefen,
};
