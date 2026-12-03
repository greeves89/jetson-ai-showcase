// Zusatzbausteine für den Studio-Stil (Runde 2a): Etikett, Tipp, Fenster, Bildkarte, Pfeil, Balken, Papier, Quellenhinweis.
// Baut auf studio.jsx auf; nichts hier ersetzt einen vorhandenen Baustein.
import React from "react";
import { useCues, sp, ease, lin, lerp, C, FONT } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";
import { Karte, ZeichenSymbol, Ton } from "./studio.jsx";

export const R = (t, x, y, w, h, f, extra) => ({ t, x, y, w, h, f, ...extra });
export const NEUTRAL = (t, d = 1.3) => ({ t, x: 960, y: 540, s: 1, d });
export const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

// Karte mit Symbol und Text
export const Etikett = ({ x, y, w, h = 90, ab, f = C.blue, icon, t: text, size = 40, sub, ton = true }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={26} ton={ton}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
      {icon && <ZeichenSymbol name={icon} size={Math.min(72, h * 0.6)} color={f} sw={1.7} ab={ab + 0.2} />}
      <div><div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>{sub && <div style={{ fontSize: 34, color: C.mute, fontWeight: 500, marginTop: 4 }}>{sub}</div>}</div>
    </div>
  </Karte>
);

// Text, der sich Zeichen für Zeichen tippt (Cursor blinkt, solange er tippt)
export const Tipp = ({ ab, text, x, y, w, size = 44, f = C.blue, cps = 26, weight = 600, color = C.text, mono, nowrap }) => {
  const { t } = useCues();
  const n = Math.max(0, Math.min(text.length, Math.floor((t - ab) * cps)));
  const aktiv = t >= ab && n < text.length;
  return (
    <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, fontFamily: mono ? MONO : undefined, whiteSpace: nowrap ? "nowrap" : "normal" }}>
      {text.slice(0, n)}
      {aktiv && <span style={{ display: "inline-block", width: 4, height: size * 0.95, marginLeft: 3, background: f, verticalAlign: "text-bottom", opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }} />}
    </div>
  );
};

// Fenster mit Titelleiste (Weltkoordinaten)
export const Fenster = ({ x, y, w, h, titel, icon, f = C.blue, ab = 0, leise = 1, children, style }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.9);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 30, background: "#17171b", border: "3px solid #4a4a4e", overflow: "hidden", opacity: Math.min(1, p * 1.5) * leise, transform: `translateY(${(1 - p) * 50}px) scale(${0.94 + 0.06 * p})`, boxShadow: "0 40px 100px rgba(0,0,0,0.6)", ...style }}>
      <div style={{ height: 70, background: "#1c1c1f", display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "2px solid #2c2c2e" }}>
        {["#ff453a", "#ff9f0a", "#30d158"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700 }}>
          {icon && <Ic name={icon} size={34} color={f} sw={1.8} />}{titel}
        </div>
        <div style={{ width: 90 }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 70, width: w, height: h - 70 }}>{children}</div>
    </div>
  );
};

// Bild in Karte; children als Funktion ({ s, m }) zeichnet in Bildkoordinaten (nat. Breite W, Höhe H)
export const Bildkarte = ({ src, W, H, x, y, w, h, ab = 0, f = C.line, zoom = 1, fx = 0.5, fy = 0.5, r = 22, bw = 3, kiBild, cover = true, children, style, imgStyle }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.9);
  const s = (cover ? Math.max : Math.min)((w / W) * zoom, (h / H) * (cover ? 1 : zoom));
  const L = Math.min(0, Math.max(w - W * s, w / 2 - fx * W * s)), T = Math.min(0, Math.max(h - H * s, h / 2 - fy * H * s));
  const m = (px, py) => [L + px * s, T + py * s];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, overflow: "hidden", border: `${bw}px solid ${f}`, boxSizing: "border-box", background: "#0e0e10", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) scale(${0.95 + 0.05 * p})`, boxShadow: "0 30px 80px rgba(0,0,0,0.55)", ...style }}>
      {src && <img src={src} style={{ position: "absolute", left: L, top: T, width: W * s, height: H * s, maxWidth: "none", ...imgStyle }} />}
      {children && children({ s, m, L, T })}
      {kiBild && <div style={{ position: "absolute", right: 14, bottom: 12, fontSize: 28, fontWeight: 700, color: "#fff", background: "#000000cc", border: "2px solid #98989d", borderRadius: 10, padding: "2px 14px" }}>KI-Bild</div>}
    </div>
  );
};

// Pfeil, der sich zeichnet
export const Pfeil = ({ x1, y1, x2, y2, ab, dauer = 0.7, f = C.mute, w = 8 }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  if (p <= 0) return null;
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={f} strokeWidth={w} strokeLinecap="round" />
      {p > 0.92 && <polyline points={`${x2 - 30 * Math.cos(a - 0.5)},${y2 - 30 * Math.sin(a - 0.5)} ${x2},${y2} ${x2 - 30 * Math.cos(a + 0.5)},${y2 - 30 * Math.sin(a + 0.5)}`} fill="none" stroke={f} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// Balken, der von links wächst
export const Balken = ({ x, y, w, h = 70, p = 1, f = C.blue, label, size = 36, r = 18 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, background: "#2c2c2e", overflow: "hidden", border: `3px solid ${f}55`, boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: Math.max(0, w * p), height: h, background: f, borderRadius: r, boxShadow: `0 0 30px ${f}` }} />
    {label && <div style={{ position: "absolute", left: 24, top: 0, height: h, display: "flex", alignItems: "center", fontSize: size, fontWeight: 800, color: "#fff", textShadow: "0 0 8px #000, 0 0 3px #000", whiteSpace: "nowrap" }}>{label}</div>}
  </div>
);

// Gedrucktes Blatt (Rechnung) in Eigenkoordinaten 520 x 700; children darüber in denselben Koordinaten
export const ZEILEN = [
  ["Rechnung Nr. 2026-0417", 38, 800],
  ["Beispiel GmbH, Musterweg 5", 26, 500],
  ["Datum: 03.12.2026", 28, 500],
  ["2 Hefte, 1 Lineal", 28, 500],
  ["Betrag: 1.234,56 €", 34, 800],
  ["Zahlbar bis 17.12.2026", 28, 500],
];
export const ZEILE_Y = [70, 135, 215, 285, 360, 440];
export const Blatt = ({ x, y, s = 1, rot = 0, a = 1, schatten = true, dunkel = 1, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 520 * s, height: 700 * s, opacity: a, ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 520, height: 700, transformOrigin: "0 0", transform: `scale(${s}) rotate(${rot}deg)`, background: "#f4f1e8", borderRadius: 10, boxShadow: schatten ? "0 30px 70px rgba(0,0,0,0.6)" : "none", filter: dunkel < 1 ? `brightness(${dunkel})` : "none", color: "#1c1c1e", fontFamily: FONT }}>
      {ZEILEN.map(([tx, sz, wt], i) => <div key={i} style={{ position: "absolute", left: 36, top: ZEILE_Y[i], fontSize: sz, fontWeight: wt, whiteSpace: "nowrap" }}>{tx}</div>)}
      <div style={{ position: "absolute", left: 36, top: 520, width: 440, height: 5, background: "#1c1c1e44" }} />
      <div style={{ position: "absolute", left: 36, top: 550, width: 300, height: 5, background: "#1c1c1e22" }} />
      <div style={{ position: "absolute", left: 36, top: 580, width: 380, height: 5, background: "#1c1c1e22" }} />
      {children}
    </div>
  </div>
);

// Badge mit Zahl oder Symbol
export const Rund = ({ x, y, s = 90, f = C.blue, t: text, icon, ab = 0, size }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s / 2, background: f, color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size ?? s * 0.52, fontWeight: 800, opacity: Math.min(1, p * 1.6), transform: `scale(${0.6 + 0.4 * p})` }}>
      {icon ? <Ic name={icon} size={s * 0.55} color="#000" sw={2.2} /> : text}
    </div>
  );
};

export const klang = (name, at, gain) => <Ton name={name} at={at} gain={gain} />;
export { lin };
