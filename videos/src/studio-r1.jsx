// Zusatzbausteine für die Studio-Videos der Runde 1 (Bildschirmfotos, Tipptext, Zeitfenster, Zeiger, Ring, Etikett).
import React from "react";
import { useCues, sp, ease, lerp, C, FONT } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";
import { Karte, ZeichenSymbol, Ton } from "./studio.jsx";

export const R = (t, x, y, w, h, f, extra) => ({ t, x, y, w, h, f, ...extra });
export const NEUTRAL = (t, d = 1.3) => ({ t, x: 960, y: 540, s: 1, d });

// Bild (Bildschirmfoto oder Foto) im Rahmen. ratio = Breite/Höhe der Datei. fx/fy = Ausschnitt (0..1), fy2 fährt nach ab2..bis2 dorthin.
// children werden in Rahmenkoordinaten über das Bild gelegt; Bild-Pixel -> Rahmen über px(bx, by) (Argument der Funktion).
export const Bild = ({ x, y, w, h, src, ratio = 0.94, ab = 0, fx = 0.5, fy = 0.5, fy2, ab2 = 0, bis2 = 1, zoom = 1, f = C.blue, r = 26, tag, ton = true, leise = 1, children, style }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  const iw = Math.max(w, h * ratio) * zoom, ih = iw / ratio;
  const yy = fy2 != null ? lerp(fy, fy2, ease(t, ab2, bis2)) : fy;
  const L = -(iw - w) * fx, T = -(ih - h) * yy;
  const px = (bx, by) => [L + bx * iw, T + by * ih];
  return (
    <>
      {ton && ab > 0.2 && <Ton name="pop" at={ab} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: r, overflow: "hidden", border: `3px solid ${f}88`, background: "#111", opacity: Math.min(1, p * 1.5) * leise, transform: `translateY(${(1 - p) * 44}px) scale(${0.95 + 0.05 * p})`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 30px ${f}33`, ...style }}>
        <img src={src} style={{ position: "absolute", left: L, top: T, width: iw, height: ih, maxWidth: "none" }} />
        {children && children({ px, iw, ih, L, T })}
        {tag && <div style={{ position: "absolute", right: 14, bottom: 12, fontSize: 28, fontWeight: 700, color: "#fff", background: "#000000b8", borderRadius: 10, padding: "2px 14px" }}>{tag}</div>}
      </div>
    </>
  );
};

// Zeiger mit Klick-Welle: bewegt sich von (x1,y1) nach (x2,y2) zwischen ab und bis, klickt bei klick
export const Zeiger = ({ x1, y1, x2, y2, ab, bis, klick, f = C.orange, size = 70 }) => {
  const { t } = useCues();
  const e = ease(t, ab, bis);
  const x = lerp(x1, x2, e), y = lerp(y1, y2, e);
  const k = klick != null ? (t - klick) / 0.7 : -1;
  const dr = klick != null && t > klick - 0.08 && t < klick + 0.2 ? 0.88 : 1;
  const a = Math.min(1, ease(t, ab - 0.3, ab)) * (1 - ease(t, (klick ?? bis) + 1.6, (klick ?? bis) + 2.1));
  if (a <= 0) return null;
  return (
    <>
      {klick != null && <Ton name="klick" at={klick} />}
      {k > 0 && k < 1 && <div style={{ position: "absolute", left: x2 - 80 * k - 20, top: y2 - 80 * k - 20, width: 160 * k + 40, height: 160 * k + 40, borderRadius: "50%", border: `5px solid ${f}`, opacity: 1 - k }} />}
      <div style={{ position: "absolute", left: x, top: y, opacity: a, transform: `scale(${dr})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.7))" }}><Ic name="pointer" size={size} color="#fff" sw={1.6} /></div>
    </>
  );
};

// Inhalt, der nur zwischen von und bis sichtbar ist (weich ein- und ausgeblendet)
export const Zeit = ({ von, bis = 1e9, d = 0.4, children }) => {
  const { t } = useCues();
  if (t < von - 0.01 || t > bis + d) return null;
  const o = Math.min(ease(t, von, von + d), 1 - ease(t, bis, bis + d));
  return <div style={{ position: "absolute", inset: 0, opacity: o, transform: `translateY(${(1 - ease(t, von, von + d)) * 16}px)` }}>{children}</div>;
};

// Tipptext mit Cursor
export const Tipp = ({ x, y, w, ab, text, cps = 22, size = 46, f = C.blue, color = C.text, weight = 700, style }) => {
  const { t } = useCues();
  const n = Math.max(0, Math.min(text.length, Math.floor((t - ab) * cps)));
  if (t < ab) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.22, ...style }}>
      {text.slice(0, n)}
      {n < text.length && <span style={{ display: "inline-block", width: 4, height: size * 0.95, background: f, marginLeft: 3, verticalAlign: "text-bottom", opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }} />}
    </div>
  );
};

// Etikett: Karte mit Symbol und Text
export const Etikett = ({ x, y, w, h = 90, ab, f = C.blue, icon, t: text, size = 40, sub, subsize = 32, glow = 0 }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={26} glow={glow}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
      {icon && <ZeichenSymbol name={icon} size={Math.min(76, h * 0.62)} color={f} sw={1.7} ab={ab + 0.2} />}
      <div style={{ minWidth: 0 }}><div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>{sub && <div style={{ fontSize: subsize, color: C.mute, fontWeight: 500, marginTop: 4, lineHeight: 1.2 }}>{sub}</div>}</div>
    </div>
  </Karte>
);

// Ring mit Rückwärtszähler (Sekunden). von = Startsekunden, in Zeit ab..ab+dauer läuft er auf null.
export const Ring = ({ x, y, s = 300, ab, dauer, von = 120, f = C.orange, nach = 0 }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  const rest = Math.round(lerp(von, nach, p));
  const r = s / 2 - 16, u = 2 * Math.PI * r;
  const a = sp(t, ab - 0.4, 0.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: s, height: s, opacity: a }}>
      <svg width={s} height={s} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={s / 2} cy={s / 2} r={r} fill="#101012" stroke="#2c2c2e" strokeWidth={16} />
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={f} strokeWidth={16} strokeLinecap="round" strokeDasharray={u} strokeDashoffset={u * (1 - (1 - p))} style={{ filter: `drop-shadow(0 0 12px ${f})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.26, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: -2 }}>{Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}</div>
    </div>
  );
};

// Pfeil, der sich von (x1,y1) nach (x2,y2) zeichnet
export const Pfeil = ({ x1, y1, x2, y2, ab, f = C.mute, sw = 8, dauer = 0.6 }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  if (p <= 0) return null;
  const cx = lerp(x1, x2, p), cy = lerp(y1, y2, p), ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={cx} y2={cy} stroke={f} strokeWidth={sw} strokeLinecap="round" />
      {p > 0.85 && <polyline points={`${x2 - 26 * Math.cos(ang - 0.5)},${y2 - 26 * Math.sin(ang - 0.5)} ${x2},${y2} ${x2 - 26 * Math.cos(ang + 0.5)},${y2 - 26 * Math.sin(ang + 0.5)}`} fill="none" stroke={f} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

export { FONT };
