// Studio-Stil (docs/videos-stil-studio.md): Handy mit Apps, Signale laufen in ein Modell, Gesicht mit Punkten, Feed-Strom.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Telefon, Ton } from "../studio.jsx";
import { Etikett, Tipp, Pfeil, Rund, R, NEUTRAL, MONO } from "../studio-r2a.jsx";
import { Gesicht } from "../bausteine-uc.jsx";

// ---------- 1 Eine Liste, die du kennst
const Liste = () => {
  const { t, cue, word, end } = useCues();
  const A = [["news", "Feed", C.blue, word(0, "Feed"), "Das nächste Video wird für dich ausgesucht"], ["play", "Playlist", C.green, word(0, "Playlist"), "Lieder, die zu deinem Geschmack passen"], ["smile", "Filter", C.orange, word(0, "Filter"), "Der Effekt sitzt genau auf deinem Gesicht"], ["globe", "Übersetzer", C.red, word(0, "Übersetzer"), "Ein Text wird in eine andere Sprache gebracht"]];
  const kein = ease(t, word(1, "kein Roboter") + 0.2, word(1, "kein Roboter") + 0.9);
  const K = [["database", "Daten", C.blue, word(1, "Daten")], ["network", "Muster", C.orange, word(1, "Muster")], ["cpu", "Programm", C.green, word(1, "Programm")]];
  return (
    <Buehne titel="Eine Liste, die du kennst" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: word(0, "Feed") + 0.5, x: 1060, y: 580, s: 1.03, d: 1.5 }, { t: cue(1) - 0.2, x: 1100, y: 700, s: 1.03, d: 1.3 }]}
      fokus={[...A.map((a, i) => R(a[3] - 0.2, 700 + (i % 2) * 570, 215 + Math.floor(i / 2) * 225, 540, 200, a[2])), R(cue(1), 700, 670, 1110, 325, C.green)]} dim={0.3}>
      <Telefon x={160} y={200} w={430} h={800} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 0, top: 70, width: 412, textAlign: "center", fontSize: 32, fontWeight: 600, color: C.mute }}>9:41</div>
        {A.map(([ic, n, f, at], i) => {
          const p = sp(t, at - 0.1, 0.6);
          return (
            <div key={n} style={{ position: "absolute", left: 26 + (i % 2) * 188, top: 150 + Math.floor(i / 2) * 230, width: 172, height: 200, opacity: Math.min(1, p * 1.6), transform: `scale(${0.6 + 0.4 * p})` }}>
              <div style={{ width: 172, height: 160, borderRadius: 38, background: f + "33", border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${24 * p}px ${f}66` }}><Ic name={ic} size={86} color={f} sw={1.6} /></div>
              <div style={{ textAlign: "center", fontSize: 30, fontWeight: 700, marginTop: 8 }}>{n}</div>
            </div>
          );
        })}
      </Telefon>
      {A.map(([ic, n, f, at, tx], i) => (
        <Karte key={n} x={700 + (i % 2) * 570} y={215 + Math.floor(i / 2) * 225} w={540} h={200} f={f} ab={at - 0.3}>
          <div style={{ position: "absolute", left: 28, top: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: f }}><ZeichenSymbol name={ic} size={60} color={f} sw={1.7} ab={at} />{n}</div>
          <div style={{ position: "absolute", left: 28, top: 105, width: 490, fontSize: 32, fontWeight: 600, color: C.text, lineHeight: 1.25 }}>{tx}</div>
        </Karte>
      ))}
      <Karte x={700} y={670} w={1110} h={325} f={C.green} ab={cue(1) - 0.5}>
        <div style={{ position: "absolute", left: 40, top: 60, width: 190, height: 190 }}>
          <Ic name="bot" size={190} color={C.mute} sw={1.3} />
          <svg style={{ position: "absolute", left: 0, top: 0, width: 190, height: 190, overflow: "visible" }}><line x1={10} y1={10} x2={10 + 170 * kein} y2={10 + 170 * kein} stroke={C.red} strokeWidth={14} strokeLinecap="round" /></svg>
        </div>
        <div style={{ position: "absolute", left: 40, top: 14, fontSize: 36, fontWeight: 800, color: C.red, opacity: kein }}>Kein Roboter</div>
        {K.map(([ic, n, f, at], i) => (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 300 + i * 270, top: 60, width: 230, height: 200, borderRadius: 28, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: sp(t, at - 0.2, 0.5), transform: `scale(${0.85 + 0.15 * sp(t, at - 0.2, 0.5)})` }}>
              <Ic name={ic} size={76} color={f} sw={1.6} /><div style={{ fontSize: 38, fontWeight: 800 }}>{n}</div>
            </div>
            {i < 2 && <svg style={{ position: "absolute", left: 300 + i * 270 + 232, top: 145, width: 38, height: 30, opacity: sp(t, K[i + 1][3] - 0.3, 0.4) }}><path d="M 2 15 H 30 M 20 5 L 34 15 L 20 25" stroke={C.mute} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: 300, top: 268, width: 780, fontSize: 28, fontWeight: 600, color: C.mute, opacity: sp(t, word(1, "gelernt"), 0.5) }}>Ein Programm hat aus Daten Muster gelernt.</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Wie ein Feed entscheidet
const Feed = () => {
  const { t, cue, word, end } = useCues();
  const S = [["thumb", "Angesehen", C.blue, word(0, "ansiehst")], ["heart", "Geliked", C.red, word(0, "likest")], ["send", "Geteilt", C.green, word(0, "teilst")], ["message", "Kommentiert", C.orange, word(0, "kommentierst")]];
  const tN = word(1, "Nächste");
  const cx = 830, cy = 540;
  return (
    <Buehne titel="Wie ein Feed entscheidet" f={C.orange}
      kamera={[{ t: 0, x: 600, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1100, y: 560, s: 1.03, d: 1.4 }]}
      fokus={[...S.map((s, i) => R(s[3] - 0.2, 110, 215 + i * 168, 480, 150, s[2])), R(tN - 0.3, 1130, 215, 680, 640, C.orange), R(word(1, "festhält") - 0.2, 110, 885, 1700, 110, C.red)]} dim={0.3}>
      {S.map(([ic, n, f, at], i) => (
        <Karte key={n} x={110} y={215 + i * 168} w={480} h={150} f={f} ab={Math.min(at - 0.3, 0.4 + i * 0.3)} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", fontSize: 44, fontWeight: 800 }}>
            <ZeichenSymbol name={ic} size={76} color={f} sw={1.7} ab={at} />{n}
          </div>
        </Karte>
      ))}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        {S.map(([, , f, at], i) => {
          const y0 = 290 + i * 168;
          const p = ease(t, at + 0.2, at + 0.9);
          const x2 = lerp(595, cx - 120, p), y2 = lerp(y0, cy, p);
          const u = (t * 0.7 + i * 0.25) % 1;
          return (
            <g key={i} opacity={p > 0 ? 1 : 0}>
              <line x1={595} y1={y0} x2={x2} y2={y2} stroke={f + "88"} strokeWidth={5} />
              {p >= 1 && <circle cx={lerp(595, cx - 120, u)} cy={lerp(y0, cy, u)} r={9} fill={f} style={{ filter: `drop-shadow(0 0 8px ${f})` }} />}
            </g>
          );
        })}
        {t > tN - 1.0 && <line x1={cx + 120} y1={cy} x2={lerp(cx + 120, 1125, ease(t, tN - 0.9, tN - 0.2))} y2={cy} stroke={C.orange} strokeWidth={7} strokeLinecap="round" />}
      </svg>
      <Kreis x={cx - 120} y={cy - 120} s={240} f={C.orange} icon="network" ab={word(0, "ansiehst") + 0.8} glow={30} />
      <div style={{ position: "absolute", left: cx - 120, top: cy + 135, width: 240, textAlign: "center", fontSize: 34, fontWeight: 800, color: C.orange, opacity: sp(t, word(1, "Modell") - 0.3, 0.5) }}>Modell</div>
      <Karte x={1130} y={215} w={680} h={640} f={C.orange} ab={tN - 1.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.orange }}>Das nächste Video</div>
        <div style={{ position: "absolute", left: 36, top: 100, width: 608, height: 340, borderRadius: 22, background: "linear-gradient(150deg, #3a2a10, #1a1a22)", border: `3px solid ${C.orange}`, boxSizing: "border-box", opacity: sp(t, tN, 0.7), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: "#ffffffcc", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="play" size={64} color="#000" sw={2.4} /></div>
        </div>
        <div style={{ position: "absolute", left: 36, top: 470, width: 608, fontSize: 44, fontWeight: 800, opacity: sp(t, tN + 0.3, 0.5) }}>Noch ein Skate-Trick</div>
        <div style={{ position: "absolute", left: 36, top: 540, width: 608, fontSize: 32, fontWeight: 600, color: C.mute, opacity: sp(t, tN + 0.6, 0.5) }}>Passt zu dem, was du gestern gesehen hast.</div>
      </Karte>
      <Karte x={110} y={885} w={1700} h={110} f={C.red} ab={word(1, "festhält") - 0.8} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 36px", fontSize: 42, fontWeight: 800 }}>
          <Marker ab={word(1, "festhält") - 0.2} bis={word(1, "festhält") + 0.9} f={C.red}>Es rät, was dich festhält</Marker>
          <span style={{ color: C.mute, fontWeight: 600, margin: "0 18px" }}>und nicht,</span>
          <span style={{ opacity: sp(t, word(1, "gut für dich") - 0.2, 0.5) }}>was gut für dich ist.</span>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Musik und Kamera
const Kamera = () => {
  const { t, cue, word, end } = useCues();
  const tF = word(1, "Gesicht");
  const bild = Math.round(lin(t, tF, tF + 4.0) * 240) + 1;
  const pu = (k) => sp(t, word(1, k) - 0.1, 0.5);
  const fx = 1395, fy = 520, r = 170;
  const sonne = sp(t, word(1, "filter") + 0.8, 0.6);
  return (
    <Buehne titel="Musik und Kamera" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1360, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 830, 780, C.green), R(word(0, "ähnlichem") - 0.2, 110, 215, 830, 560, C.blue), R(cue(1), 980, 215, 830, 780, C.orange)]} dim={0.3}>
      <Karte x={110} y={215} w={830} h={560} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 38, fontWeight: 800, color: C.green }}>Playlist</div>
        <div style={{ position: "absolute", left: 90, top: 100, width: 380, height: 380, borderRadius: 190, background: C.blue + "33", border: `4px solid ${C.blue}`, boxSizing: "border-box", opacity: sp(t, 0.6, 0.7), transform: `translateX(${(1 - sp(t, 0.6, 0.9)) * -60}px)` }}>
          <div style={{ position: "absolute", left: 40, top: 160, fontSize: 38, fontWeight: 800, color: C.blue }}>Du</div>
        </div>
        <div style={{ position: "absolute", left: 360, top: 100, width: 380, height: 380, borderRadius: 190, background: C.orange + "33", border: `4px solid ${C.orange}`, boxSizing: "border-box", opacity: sp(t, word(0, "andere") - 0.2, 0.7), transform: `translateX(${(1 - sp(t, word(0, "andere") - 0.2, 0.9)) * 60}px)` }}>
          
        </div>
        <div style={{ position: "absolute", left: 420, top: 62, width: 380, fontSize: 30, fontWeight: 800, color: C.orange, opacity: sp(t, word(0, "andere") - 0.2, 0.5) }}>Andere, ähnlicher Geschmack</div>
        {["Lied A", "Lied B", "Lied C"].map((l, i) => <div key={l} style={{ position: "absolute", left: 360 + 20, top: 200 + i * 62, width: 150, height: 50, borderRadius: 25, background: C.green, color: "#000", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, word(0, "ähnlichem") + i * 0.25, 0.4) }}>{l}</div>)}
        <div style={{ position: "absolute", left: 36, top: 500, width: 758, fontSize: 36, fontWeight: 700, opacity: sp(t, word(0, "ähnlichem") + 0.9, 0.5) }}>In der Mitte steckt deine <span style={{ color: C.green }}>Playlist</span>.</div>
      </Karte>
      <Karte x={110} y={800} w={830} h={195} f={C.blue} ab={word(0, "vergleicht") - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 800 }}><ZeichenSymbol name="scale" size={64} color={C.blue} sw={1.7} ab={word(0, "vergleicht")} />Dein Geschmack gegen andere</div>
        <div style={{ position: "absolute", left: 30, top: 110, fontSize: 32, fontWeight: 600, color: C.mute }}>Ein Dienst vergleicht, wer ähnlich hört.</div>
      </Karte>
      <Karte x={980} y={215} w={830} h={780} f={C.orange} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 38, fontWeight: 800, color: C.orange }}>Kamerafilter</div>
        <div style={{ position: "absolute", right: 36, top: 20, fontSize: 36, fontWeight: 800, color: C.mute, fontFamily: MONO, opacity: sp(t, tF, 0.5) }}>Bild {String(bild).padStart(3, "0")}</div>
      </Karte>
      <Gesicht cx={fx} cy={fy} r={r} a={sp(t, 0.9, 0.6)} />
      {[[-0.3, -0.15, "Augen"], [0.3, -0.15, "Augen"], [0, 0.5, "Mund"]].map(([dx, dy, k], i) => (
        <div key={i} style={{ position: "absolute", left: fx + dx * r - 14, top: fy + dy * r - 14, width: 28, height: 28, borderRadius: 14, background: C.orange, border: "4px solid #fff", boxShadow: `0 0 16px ${C.orange}`, opacity: pu(k) * (1 - sonne * 0.0), transform: `scale(${0.4 + 0.6 * pu(k)})` }} />
      ))}
      <div style={{ position: "absolute", left: fx - 0.82 * r * 0.95, top: fy - 0.15 * r - 40, width: 0.82 * r * 1.9, height: 80, borderRadius: 40, background: "#0a0a0aee", border: `4px solid ${C.orange}`, boxSizing: "border-box", opacity: sonne, transform: `scale(${0.8 + 0.2 * sonne})` }} />
      <div style={{ position: "absolute", left: 1010, top: 790, width: 770, fontSize: 40, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, word(1, "Gesicht"), 0.5) }}>Erst finden, wo dein Gesicht ist, dann Augen und Mund.</div>
      <div style={{ position: "absolute", left: 1010, top: 900, width: 770, fontSize: 36, fontWeight: 600, color: C.orange, opacity: sp(t, word(1, "Sekunde") - 0.2, 0.5) }}>Das passiert viele Male pro Sekunde.</div>
    </Buehne>
  );
};

// ---------- 4 Du lenkst mit
const Lenkst = () => {
  const { t, cue, word, end } = useCues();
  const tK = word(0, "Nicht interessiert") + 0.4;
  const druck = ease(t, tK - 0.2, tK) * (1 - ease(t, tK + 0.1, tK + 0.3));
  const slide = ease(t, tK + 0.2, tK + 1.2);
  const tV = word(1, "Verlauf") + 0.6;
  const druck2 = ease(t, tV - 0.2, tV) * (1 - ease(t, tV + 0.1, tV + 0.3));
  const weg = (i) => ease(t, tV + 0.3 + i * 0.35, tV + 0.8 + i * 0.35);
  const H = ["Skate-Trick Nr. 14", "Skate-Trick Nr. 9", "Skate für Anfänger"];
  const Post = ({ titel, f, dx = 0 }) => (
    <div style={{ position: "absolute", left: 36 + dx, top: 100, width: 758, height: 520 }}>
      <div style={{ width: 758, height: 360, borderRadius: 24, background: `linear-gradient(150deg, ${f}55, #17171b)`, border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 110, height: 110, borderRadius: 55, background: "#ffffffcc", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="play" size={60} color="#000" sw={2.4} /></div>
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, marginTop: 22 }}>{titel}</div>
    </div>
  );
  return (
    <Buehne titel="Du lenkst mit" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1350, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 830, 780, C.blue), R(tK - 0.3, 262, 895, 430, 110, C.red), R(cue(1) - 0.1, 980, 215, 830, 780, C.green), R(tV - 0.4, 1010, 850, 770, 125, C.green)]} dim={0.3}>
      <Karte x={110} y={215} w={830} h={780} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.blue }}>Dein Feed</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 830, height: 700, overflow: "hidden" }}>
          <Post titel="Skate-Trick Nr. 14" f={C.orange} dx={-slide * 830} />
          <Post titel="Backen: Brownies in 20 Minuten" f={C.green} dx={(1 - slide) * 830} />
        </div>
        <div style={{ position: "absolute", left: 36, top: 690, display: "flex", gap: 20 }}>
          <div style={{ width: 120, height: 90, borderRadius: 30, background: "#2c2c2e", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="heart" size={48} color={C.mute} sw={1.8} /></div>
          <div style={{ width: 400, height: 90, borderRadius: 30, background: druck > 0.3 ? C.red : C.red + "33", border: `3px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 36, fontWeight: 800, transform: `scale(${1 - 0.1 * druck})`, color: druck > 0.3 ? "#000" : C.text }}><Ic name="eyeOff" size={44} color={druck > 0.3 ? "#000" : C.red} sw={2} />Nicht interessiert</div>
        </div>
      </Karte>
      <Karte x={980} y={215} w={830} h={780} f={C.green} ab={cue(1) - 0.7}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green }}><Ic name="sliders" size={48} color={C.green} sw={1.8} />Einstellungen</div>
        <div style={{ position: "absolute", left: 36, top: 100, fontSize: 34, fontWeight: 700, color: C.mute }}>Verlauf</div>
        {H.map((h, i) => (
          <div key={h} style={{ position: "absolute", left: 36, top: 160 + i * 110, width: 758, height: 92, borderRadius: 22, background: "#232327", border: `3px solid ${C.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 26px", fontSize: 40, fontWeight: 600, opacity: sp(t, cue(1) - 0.2 + i * 0.2, 0.5) * (1 - weg(i)), transform: `translateX(${weg(i) * 160}px)` }}><Ic name="play" size={40} color={C.mute} sw={1.8} />{h}</div>
        ))}
        <div style={{ position: "absolute", left: 36, top: 545, width: 758, textAlign: "center", fontSize: 40, fontWeight: 800, color: C.green, opacity: weg(2) }}>Verlauf ist leer.</div>
        <div style={{ position: "absolute", left: 30, top: 640, width: 770, height: 110, borderRadius: 36, background: druck2 > 0.3 ? C.green : C.green + "26", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 40, fontWeight: 800, color: druck2 > 0.3 ? "#000" : C.text, transform: `scale(${1 - 0.06 * druck2})`, opacity: sp(t, tV - 1.4, 0.5) }}>
          <div style={{ transform: `rotate(${ease(t, tV, tV + 1.6) * 360}deg)`, width: 56, height: 56 }}><Ic name="refresh" size={56} color={druck2 > 0.3 ? "#000" : C.green} sw={2} /></div>Verlauf zurücksetzen
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Dein Feed ist kein Schicksal
const Schicksal = () => {
  const { t, cue, word, end } = useCues();
  const tL = word(1, "beeinflussen") - 2.6;
  const lenk = ease(t, tL, tL + 1.8);
  const pt = (u) => {
    const cy = lerp(960, 760, lenk), ey = lerp(880, 700, lenk);
    const a = [130, 860], c = [900, cy], b = [1790, ey];
    return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  };
  const mixc = (u) => (lenk > 0.5 ? (u > 0.4 ? C.green : C.blue) : (u > 0.4 ? C.orange : C.red));
  const hand = ease(t, tL - 0.3, tL + 0.6);
  return (
    <Buehne titel="Dein Feed ist kein Schicksal" f={C.green}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 640, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 830, 330, C.orange), R(word(1, "Und") - 0.1, 980, 215, 830, 330, C.blue), R(tL, 110, 580, 1700, 415, C.green)]} dim={0.3}>
      <Karte x={110} y={215} w={830} h={330} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.orange }}><Ic name="play" size={46} color={C.orange} sw={1.8} />Spielgegner</div>
        <div style={{ position: "absolute", left: 36, top: 100, width: 758, height: 120, borderRadius: 18, background: "#18181b", border: `3px solid ${C.line}`, boxSizing: "border-box", padding: "20px 26px" }}>
          <Tipp ab={0.9} text={"wenn Spieler links: blocke links"} size={36} f={C.orange} cps={20} mono weight={600} nowrap />
        </div>
        <div style={{ position: "absolute", left: 36, top: 245, display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 800, opacity: sp(t, word(0, "festen Regeln"), 0.5) }}><ZeichenSymbol name="x" size={50} color={C.red} sw={2.6} ab={word(0, "festen Regeln") + 0.2} dauer={0.5} />Feste Regeln, keine KI</div>
      </Karte>
      <Karte x={980} y={215} w={830} h={330} f={C.blue} ab={0.7}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.blue }}>Dein Feed</div>
        <div style={{ position: "absolute", left: 36, top: 100, width: 758, fontSize: 56, fontWeight: 800, lineHeight: 1.15, opacity: sp(t, word(1, "Und") - 0.3, 0.5) }}>
          <Marker ab={word(1, "kein Schicksal") - 0.2} bis={word(1, "kein Schicksal") + 1.2} f={C.blue}>Kein Schicksal.</Marker>
        </div>
        <div style={{ position: "absolute", left: 36, top: 200, width: 758, fontSize: 36, fontWeight: 600, color: C.mute, lineHeight: 1.25 }}>Du kannst ihn lenken.</div>
      </Karte>
      <Karte x={110} y={580} w={1700} h={415} f={C.green} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 18, fontSize: 36, fontWeight: 800, color: C.green }}>Der Strom deiner Videos</div>
        <div style={{ position: "absolute", right: 36, top: 18, fontSize: 36, fontWeight: 800, color: C.green, opacity: lenk }}>durch dein Verhalten und deine Einstellungen</div>
      </Karte>
      {Array.from({ length: 10 }).map((_, i) => {
        const u = (t * 0.07 + i / 10) % 1;
        const [x, y] = pt(u);
        return <div key={i} style={{ position: "absolute", left: x - 70, top: y - 46, width: 140, height: 92, borderRadius: 18, background: mixc(u) + "55", border: `4px solid ${mixc(u)}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, 1.0, 0.6) * Math.min(1, u * 8, (1 - u) * 8) }}><Ic name="play" size={44} color={mixc(u)} sw={2} /></div>;
      })}
      <div style={{ position: "absolute", left: 800, top: lerp(1090, 790, hand), opacity: hand, transform: `rotate(${lerp(10, -10, lenk)}deg)` }}>
        <Ic name="hand" size={170} color={C.text} sw={1.4} />
      </div>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "eine-liste-die-du-kennst": Liste, "wie-ein-feed-entscheidet": Feed, "musik-und-kamera": Kamera, "du-lenkst-mit": Lenkst, "dein-feed-ist-kein-schicksal": Schicksal,
};
