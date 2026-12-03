// Studio-Stil (docs/videos-stil-studio.md): echte Laborseite, Mitschrift in Echtzeit, Spektrogramm, Netz.
import React from "react";
import { useCues, sp, ease, lin, lerp, C, rnd } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Welle, Ton } from "../studio.jsx";
import { Etikett, Fenster, Bildkarte, Balken, R, NEUTRAL } from "../studio-r2a.jsx";
import labor from "../img/studio/sprache-zu-text-aufnahme.png";

// Spektrogramm: cols x rows Zellen, bis zur Spalte teil (0..1) gefüllt
const Spek = ({ x, y, w, h, cols = 56, rows = 18, teil = 1, f = C.blue }) => {
  const cw = w / cols, rh = h / rows;
  const n = Math.floor(cols * teil);
  const cells = [];
  for (let c = 0; c < n; c++) {
    for (let r = 0; r < rows; r++) {
      const tief = 1 - r / rows;
      const laut = 0.5 + 0.5 * Math.sin(c * 0.33 + 1.3) * Math.sin(c * 0.11);
      const band = Math.exp(-Math.pow((r - (4 + 5 * Math.sin(c * 0.21 + 0.5))) / 2.4, 2)) + 0.6 * Math.exp(-Math.pow((r - (11 + 3 * Math.sin(c * 0.37))) / 2, 2));
      const v = Math.min(1, Math.max(0, (band * laut + 0.35 * tief * rnd(c * 31 + r) * 0.6) * (0.55 + 0.45 * tief)));
      cells.push(<div key={c * rows + r} style={{ position: "absolute", left: c * cw, top: r * rh, width: cw + 0.5, height: rh + 0.5, background: `hsl(${265 - 235 * v}, 85%, ${14 + 46 * v}%)` }} />);
    }
  }
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, overflow: "hidden", background: "#12121a", border: `2px solid ${f}55` }}>{cells}</div>;
};

// kleines Netz mit laufenden Impulsen
const Netz = ({ x, y, w, h, f = C.orange, ab = 0 }) => {
  const { t } = useCues();
  const L = [4, 5, 5, 3];
  const pos = (l, i) => [x + (l * w) / (L.length - 1), y + ((i + 0.5) * h) / L[l]];
  const lines = [], nodes = [];
  const lauf = (t * 1.1) % 1;
  L.forEach((n, l) => {
    for (let i = 0; i < n; i++) {
      const [px, py] = pos(l, i);
      if (l < L.length - 1) for (let j = 0; j < L[l + 1]; j++) {
        const [qx, qy] = pos(l + 1, j);
        lines.push(<line key={`${l}-${i}-${j}`} x1={px} y1={py} x2={qx} y2={qy} stroke={f} strokeWidth={2} opacity={0.35} />);
        if (rnd(l * 50 + i * 7 + j) > 0.55) lines.push(<circle key={`p${l}-${i}-${j}`} cx={lerp(px, qx, (lauf + rnd(i + j)) % 1)} cy={lerp(py, qy, (lauf + rnd(i + j)) % 1)} r={6} fill="#fff" opacity={0.9} />);
      }
      nodes.push(<circle key={`n${l}-${i}`} cx={px} cy={py} r={20} fill="#101012" stroke={f} strokeWidth={4} />);
    }
  });
  return <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", opacity: sp(t, ab, 0.8) }}>{lines}{nodes}</svg>;
};

// ---------- 1 Du sprichst, er schreibt
const Sprechen = () => {
  const { t, cue, word, end } = useCues();
  const msgs = [{ wer: "ki", text: "Du sprichst in dein Mikrofon, und der Jetson schreibt mit. Ganz ohne Cloud.", ab: 1.2, denk: 0.5, bis: end(0) - 0.2 }];
  const puls = (k) => { const u = (t * 0.9 + k / 3) % 1; return u; };
  return (
    <Buehne titel="Du sprichst, er schreibt" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 540, s: 1 }, { t: 0.4, x: 700, y: 560, s: 1.03, d: 1.2 }, { t: cue(1) - 0.2, x: 1200, y: 560, s: 1.03, d: 1.3 }, NEUTRAL(cue(2) + 1.5, 1.4)]}
      fokus={[R(0.5, 110, 215, 900, 462, C.blue), R(1.1, 1060, 215, 750, 560, C.green), R(cue(1) - 0.1, 1060, 800, 750, 90, C.orange), R(cue(2), 1060, 905, 750, 90, C.blue)]} dim={0.4}>
      <Bildkarte src={labor} W={1792} H={920} x={110} y={215} w={900} h={462} ab={0.2} f={C.blue}>
        {({ s, m }) => [0, 1, 2].map((k) => { const u = puls(k); const [cx, cy] = m(159, 256); const rr = 115 * s * (1 + u * 0.9); return <div key={k} style={{ position: "absolute", left: cx - rr, top: cy - rr, width: 2 * rr, height: 2 * rr, borderRadius: "50%", border: `4px solid ${C.blue}`, opacity: (1 - u) * 0.8, boxSizing: "border-box" }} />; })}
      </Bildkarte>
      <Karte x={110} y={710} w={900} h={285} f={C.blue} ab={0.7}>
        <div style={{ position: "absolute", left: 32, top: 20, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, color: C.mute }}><Ic name="mic" size={40} color={C.blue} />Ton vom Mikrofon</div>
        <Welle x={34} y={85} w={830} h={170} n={46} f={C.blue} teil={lin(t, 0.8, end(0) - 0.3)} laut={1 - 0.8 * ease(t, end(0), end(0) + 0.8)} />
      </Karte>
      <ChatFenster x={1060} y={215} w={750} h={560} titel="Mitschrift" icon="edit" msgs={msgs} size={50} eingabe={false} ab={0.9} f={C.green} fk={C.green} rollen={{ ki: { f: C.green, icon: "mic" } }} />
      <Etikett x={1060} y={800} w={750} ab={cue(1)} f={C.orange} icon="help" t="Wie wird aus Ton Text?" size={42} />
      <Etikett x={1060} y={905} w={750} ab={cue(2)} f={C.blue} icon="sparkles" t="Das Modell heißt Whisper" size={42} />
    </Buehne>
  );
};

// ---------- 2 Der Weg des Tons
const Weg = () => {
  const { t, cue, word, end } = useCues();
  const pakete = Array.from({ length: 13 }).map((_, i) => {
    const u = ((t * 0.42 + i / 13) % 1);
    const px = lerp(640, 1290, u);
    const h = 30 + 90 * Math.abs(Math.sin(i * 1.7 + t * 5));
    return <div key={i} style={{ position: "absolute", left: px - 9, top: 510 - h / 2, width: 18, height: h, borderRadius: 9, background: C.blue, opacity: Math.min(1, u * 6, (1 - u) * 6) * sp(t, 1.0, 0.6), boxShadow: `0 0 16px ${C.blue}` }} />;
  });
  const kreuz = ease(t, word(1, "ohne Cloud") + 0.1, word(1, "ohne Cloud") + 0.7);
  return (
    <Buehne titel="Der Weg des Tons" f={C.blue}
      kamera={[{ t: 0, x: 700, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1220, y: 560, s: 1.03, d: 1.4 }, NEUTRAL(cue(2), 1.4)]}
      fokus={[R(0.3, 110, 300, 500, 420, C.blue), R(cue(1) - 0.1, 1310, 300, 500, 420, C.orange), R(word(1, "ohne Cloud") - 0.1, 790, 215, 340, 200, C.red), R(cue(2) + 0.2, 980, 790, 830, 200, C.red)]} dim={0.4}>
      <Fenster x={110} y={300} w={500} h={420} titel="Dein Browser" icon="laptop" f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 130, top: 34, width: 240, height: 130, display: "flex", alignItems: "center", justifyContent: "center" }}><Kreis flow s={130} f={C.blue} icon="mic" ab={0.5} glow={20} /></div>
        <Welle x={50} y={190} w={400} h={120} n={22} f={C.blue} laut={sp(t, 0.8, 0.6)} />
      </Fenster>
      {pakete}
      <Karte x={1310} y={300} w={500} h={420} f={C.orange} ab={0.5}>
        <div style={{ position: "absolute", left: 0, top: 36, width: 500, textAlign: "center", fontSize: 40, fontWeight: 800, color: C.orange }}>Jetson</div>
        <div style={{ position: "absolute", left: 160, top: 110 }}><ZeichenSymbol name="cpu" size={180} color={C.orange} sw={1.3} ab={0.8} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 0, top: 320, width: 500, textAlign: "center", fontSize: 44, fontWeight: 800, opacity: sp(t, cue(1), 0.5) }}>Whisper läuft hier</div>
      </Karte>
      <div style={{ position: "absolute", left: 800, top: 225, width: 320, textAlign: "center", opacity: sp(t, word(1, "ohne Cloud") - 0.6, 0.6) }}>
        <ZeichenSymbol name="cloud" size={150} color={C.mute} sw={1.4} ab={word(1, "ohne Cloud") - 0.5} />
        <svg style={{ position: "absolute", left: 85, top: 5, width: 150, height: 150, overflow: "visible" }}>
          <line x1={10} y1={10} x2={10 + 130 * kreuz} y2={10 + 130 * kreuz} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </svg>
      </div>
      <Etikett x={110} y={790} w={840} h={110} ab={cue(1)} f={C.green} icon="shield" t="Läuft lokal, ohne Cloud" size={46} />
      <Etikett x={980} y={790} w={830} h={200} ab={cue(2)} f={C.red} icon="trash" t="Die Aufnahme wird nicht gespeichert" size={46} sub="Keine Cloud hört mit" />
    </Buehne>
  );
};

// ---------- 3 Fenster und Frequenzbild
const Fenster3 = () => {
  const { t, cue, word, end } = useCues();
  const p = ease(t, 0.9, end(1) - 0.4);
  const cols = 56;
  const ww = 150;
  return (
    <Buehne titel="Fenster und Frequenzbild" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 540, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 640, s: 1.03, d: 1.3 }]}
      fokus={[R(0.6, 110, 215, 1700, 250, C.blue), R(cue(1), 110, 500, 1700, 495, C.orange)]} dim={0.35}>
      <Karte x={110} y={215} w={1700} h={250} f={C.blue} ab={0.2}>
        <Welle x={30} y={20} w={1640} h={210} n={80} f={C.blue} />
        {t > 0.8 && <div style={{ position: "absolute", left: 30 + p * (1640 - ww), top: 6, width: ww, height: 238, borderRadius: 14, border: `4px solid ${C.green}`, background: C.green + "26", boxShadow: `0 0 28px ${C.green}` }} />}
      </Karte>
      <Karte x={110} y={500} w={1700} h={495} f={C.orange} ab={0.5}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 38, fontWeight: 800 }}>
          {t < cue(1) ? "Aus jedem Fenster wird ein Streifen" : <Marker ab={word(1, "So sieht") } bis={word(1, "So sieht") + 1.6} f={C.orange}>So sieht ein Netz Töne</Marker>}
        </div>
        <Spek x={110} y={78} w={1530} h={390} cols={cols} teil={p} f={C.orange} />
        <div style={{ position: "absolute", left: 28, top: 96, fontSize: 30, fontWeight: 700, color: C.mute }}>hoch</div>
        <div style={{ position: "absolute", left: 28, top: 410, fontSize: 30, fontWeight: 700, color: C.mute }}>tief</div>
        <div style={{ position: "absolute", left: 110, top: 470, fontSize: 28, fontWeight: 600, color: C.mute, opacity: 0 }} />
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        {t > 0.8 && t < end(1) && <line x1={140 + p * (1640 - ww) + ww / 2} y1={465} x2={110 + 110 + p * 1530} y2={578} stroke={C.green} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />}
      </svg>
    </Buehne>
  );
};

// ---------- 4 Das Netz rät Wörter
const Raet = () => {
  const { t, cue, word, end } = useCues();
  const WORTE = ["Heute", "scheint", "die", "Sonne", "über", "Hannofa."];
  const t0 = 1.6, t1 = end(0) - 0.2;
  const n = Math.floor(lin(t, t0, t1) * (WORTE.length + 0.999));
  const mis = ease(t, word(1, "irren"), word(1, "irren") + 0.5);
  const fehler = ease(t, cue(1) - 0.2, cue(1) + 0.2);
  const bw = lerp(1700, 880, ease(t, cue(2) - 0.6, cue(2) + 0.2));
  return (
    <Buehne titel="Das Netz rät Wörter" f={C.orange}
      kamera={[{ t: 0, x: 960, y: 540, s: 1.02 }, { t: cue(1) - 0.2, x: 960, y: 640, s: 1.03, d: 1.3 }, { t: cue(2) - 0.2, x: 1300, y: 640, s: 1.03, d: 1.3 }]}
      fokus={[R(0.5, 110, 215, 420, 360, C.blue), R(0.9, 600, 215, 420, 360, C.orange), R(t0, 1100, 215, 710, 360, C.green), R(cue(1), 110, 610, 880, 385, C.red), R(cue(2), 1030, 610, 780, 385, C.blue)]} dim={0.35}>
      <Karte x={110} y={215} w={420} h={360} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Frequenzbild</div>
        <Spek x={28} y={70} w={364} h={260} cols={30} rows={14} />
      </Karte>
      <Karte x={600} y={215} w={420} h={360} f={C.orange} ab={0.5}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Neuronales Netz</div>
      </Karte>
      <Netz x={650} y={310} w={320} h={220} f={C.orange} ab={0.7} />
      <Karte x={1100} y={215} w={710} h={360} f={C.green} ab={0.9}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Text</div>
        <div style={{ position: "absolute", left: 28, top: 80, width: 650, fontSize: 56, fontWeight: 700, lineHeight: 1.25 }}>
          {WORTE.slice(0, n).map((w, i) => {
            const bad = i === 5;
            return <span key={i} style={{ color: bad && mis > 0.5 ? C.red : C.text, background: bad ? C.red + Math.round(mis * 90).toString(16).padStart(2, "0") : "none", borderRadius: 8, textDecoration: bad && mis > 0.5 ? "underline wavy" : "none" }}>{w}{" "}</span>;
          })}
        </div>
      </Karte>
      <Karte x={110} y={610} w={bw} h={385} f={fehler > 0.5 ? C.red : C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: fehler > 0.5 ? C.red : C.blue }}><Ic name={fehler > 0.5 ? "alert" : "mic"} size={48} color={fehler > 0.5 ? C.red : C.blue} sw={1.8} />{fehler > 0.5 ? "Es kann sich irren" : "Dein Satz"}</div>
        <div style={{ position: "absolute", left: 36, top: 100, fontSize: 32, fontWeight: 600, color: C.mute }}>Du hast gesagt</div>
        <div style={{ position: "absolute", left: 36, top: 140, width: bw - 60, fontSize: 40, fontWeight: 700, whiteSpace: "nowrap" }}>„Heute scheint die Sonne über Hannover.“</div>
        <div style={{ position: "absolute", left: 36, top: 230, fontSize: 32, fontWeight: 600, color: C.mute, opacity: sp(t, cue(1) - 0.3, 0.5) }}>Geschrieben steht</div>
        <div style={{ position: "absolute", left: 36, top: 270, width: bw - 60, fontSize: 40, fontWeight: 700, whiteSpace: "nowrap", opacity: sp(t, cue(1) - 0.3, 0.5) }}>„Heute scheint die Sonne über <Marker ab={word(1, "Prüfe")} bis={word(1, "Prüfe") + 0.9} f={C.red}>Hannofa</Marker>.“</div>
      </Karte>
      <Karte x={1030} y={610} w={780} h={385} f={C.blue} ab={cue(2) - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 40, fontWeight: 800, color: C.blue }}>Probiere es aus</div>
        {[["clock", "Sprich langsam", "langsam"], ["zap", "Sprich schnell", "schnell"], ["volume", "Mit Hintergrundgeräusch", "Hintergrund"]].map(([ic, tx, kw], i) => {
          const at = word(2, kw) - 0.2;
          return (
            <div key={tx} style={{ position: "absolute", left: 30, top: 100 + i * 94, width: 720, height: 80, borderRadius: 22, background: C.blue + "1e", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 22px", fontSize: 38, fontWeight: 700, opacity: sp(t, at, 0.5) }}>
              <Ic name={ic === "volume" ? "speaker" : ic} size={46} color={C.blue} sw={1.8} />{tx}
            </div>
          );
        })}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Schneller als Echtzeit
const Schnell = () => {
  const { t, cue, word, end } = useCues();
  const a = ease(t, 0.8, 2.2), b = ease(t, cue(1) - 0.6, cue(1) + 0.8);
  const SUB = "Heute scheint die Sonne über Hannover.";
  const ns = Math.floor(lin(t, 1.6, cue(1) + 1.5) * SUB.length);
  return (
    <Buehne titel="Schneller als Echtzeit?" f={C.green}
      kamera={[{ t: 0, x: 800, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1100, y: 560, s: 1.03, d: 1.4 }, NEUTRAL(cue(2), 1.4)]}
      fokus={[R(0.6, 110, 215, 1000, 780, C.blue), R(cue(1) - 0.1, 1160, 215, 650, 780, C.green)]} dim={0.3}>
      <Karte x={110} y={215} w={1000} h={780} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 700, color: C.mute }}>Aufnahme</div>
        <Balken x={40} y={85} w={920} h={130} p={a} f={C.blue} label="10 Sekunden gesprochen" size={44} />
        <div style={{ position: "absolute", left: 40, top: 255, fontSize: 36, fontWeight: 700, color: C.mute }}>Rechenzeit</div>
        <Balken x={40} y={310} w={920} h={130} p={0.3 * b} f={C.green} label={b > 0.5 ? "3 Sekunden" : undefined} size={44} />
        <div style={{ position: "absolute", left: 40, top: 500, display: "flex", alignItems: "center", gap: 24, opacity: sp(t, cue(1) + 0.3, 0.6) }}>
          <ZeichenSymbol name="check" size={130} color={C.green} sw={2.4} ab={cue(1) + 0.5} dauer={0.7} />
          <div style={{ fontSize: 66, fontWeight: 800, color: C.green, lineHeight: 1.05 }}>Schneller als<br />Echtzeit</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 700, width: 920, fontSize: 38, fontWeight: 600, color: C.text, opacity: sp(t, cue(2), 0.6) }}>
          <Marker ab={cue(2) + 0.3} bis={cue(2) + 1.8} f={C.green}>So beurteilst du es selbst</Marker>
        </div>
      </Karte>
      <Fenster x={1160} y={215} w={650} h={780} titel="Live-Untertitel" icon="message" f={C.green} ab={0.8}>
        <div style={{ position: "absolute", left: 30, top: 30, width: 590, height: 420, borderRadius: 24, background: "linear-gradient(160deg, #1f2a44, #101018)", overflow: "hidden", border: "3px solid #3a3a3c", boxSizing: "border-box" }}>
          <div style={{ position: "absolute", left: 215, top: 90, width: 160, height: 160, borderRadius: 80, background: "#2c3a5c" }} />
          <div style={{ position: "absolute", left: 140, top: 230, width: 310, height: 200, borderRadius: "150px 150px 0 0", background: "#2c3a5c" }} />
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, textAlign: "center", fontSize: 36, fontWeight: 700, background: "#000000bb", borderRadius: 12, padding: "8px 14px", opacity: ns > 0 ? 1 : 0 }}>{SUB.slice(0, ns)}</div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 480, width: 590, fontSize: 40, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, cue(1), 0.5) }}>Das Modell kommt mit dem Sprecher mit.</div>
        <div style={{ position: "absolute", left: 30, top: 600, width: 590, fontSize: 36, fontWeight: 500, color: C.mute, lineHeight: 1.25, opacity: sp(t, cue(1) + 0.5, 0.5) }}>Kürzer als die Aufnahme: reicht für Live-Untertitel.</div>
      </Fenster>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "du-sprichst-er-schreibt": Sprechen, "der-weg-des-tons": Weg, "fenster-und-frequenzbild": Fenster3, "das-netz-raet-woerter": Raet, "schneller-als-echtzeit": Schnell,
};
