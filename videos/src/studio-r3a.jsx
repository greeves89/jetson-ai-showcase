// Zusatzbausteine für die Studio-Videos der Runde 3a (Bilder, Fenster, Terminal, Ring, Stempel, Lauf, Pfeil).
// Nutzt nur Bausteine aus studio.jsx und lib.jsx; nichts hier ändert gemeinsame Dateien.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";
import { Karte, ZeichenSymbol, Ton, klemm, weich } from "./studio.jsx";

export const R = (t, x, y, w, h, f, extra) => ({ t, x, y, w, h, f, ...extra });
export const NEUTRAL = (t, d = 1.3) => ({ t, x: 960, y: 540, s: 1, d });
export const MONO = '"SF Mono", Menlo, Consolas, monospace';

// Beschriftung mit Symbol, erscheint an einer Zeit
export const Etikett = ({ x, y, w, h = 90, ab, f = C.blue, icon, t: text, size = 40, sub, ton = true, glow = 0 }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={26} ton={ton} glow={glow}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 26px" }}>
      {icon && <ZeichenSymbol name={icon} size={Math.min(76, h * 0.62)} color={f} sw={1.7} ab={ab + 0.2} />}
      <div style={{ minWidth: 0 }}><div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>{sub && <div style={{ fontSize: Math.max(32, size * 0.8), color: C.mute, fontWeight: 500, marginTop: 4, lineHeight: 1.2 }}>{sub}</div>}</div>
    </div>
  </Karte>
);

// Bild (Bildschirmfoto oder Foto) mit Rahmen, Einblendung und leichtem Zoom. ki = Etikett "KI-Bild" unten rechts.
export const Bild = ({ x, y, w, h, src, ab = 0, f = C.blue, ki = false, fit = "cover", pos = "50% 50%", zoom = [1, 1.05], r = 26, dim = 1 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  const z = lerp(zoom[0], zoom[1], lin(t, ab, ab + 18));
  return (
    <>
      {ab > 0.2 && <Ton name="pop" at={ab} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", overflow: "hidden", borderRadius: r, border: `3px solid ${f}77`, background: "#0b0b0d", opacity: Math.min(1, p * 1.5) * dim, transform: `translateY(${(1 - p) * 44}px) scale(${0.95 + 0.05 * p})`, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
        <img src={src} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${z})`, display: "block" }} />
        {ki && <div style={{ position: "absolute", right: 16, bottom: 14, padding: "6px 18px", borderRadius: 999, background: "rgba(0,0,0,0.68)", border: "2px solid #ffffff55", fontSize: 28, fontWeight: 700, color: "#fff" }}>KI-Bild</div>}
      </div>
    </>
  );
};

// Zeichenweise getippter Text mit Cursor
export const Tipp = ({ ab, cps = 24, text, size = 44, color = C.text, x, y, w, weight = 600, mono = false, f = C.blue, lines = 1, ende }) => {
  const { t } = useCues();
  const n = Math.max(0, Math.min(text.length, Math.floor((t - ab) * cps)));
  const fertig = n >= text.length;
  const aktiv = t >= ab && !(ende != null && t > ende);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.3, fontFamily: mono ? MONO : undefined, whiteSpace: lines === 1 ? "nowrap" : "pre-wrap", opacity: t >= ab ? 1 : 0 }}>
      {text.slice(0, n)}
      {aktiv && <span style={{ display: "inline-block", width: 4, height: size * 0.95, marginLeft: 3, background: f, verticalAlign: "text-bottom", opacity: !fertig || Math.sin(t * 14) > -0.2 ? 1 : 0 }} />}
    </div>
  );
};

// Fenster mit Titelleiste (Weltkoordinaten)
export const Fenster = ({ x, y, w, h, titel, icon, ab = 0, f = C.blue, children, bg = "#17171b", leise = 1 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.9);
  return (
    <>
      {ab > 0.2 && <Ton name="pop" at={ab} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 30, background: bg, border: "3px solid #4a4a4e", overflow: "hidden", opacity: Math.min(1, p * 1.5) * leise, transform: `translateY(${(1 - p) * 50}px) scale(${0.94 + 0.06 * p})`, boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 68, background: "#1c1c1f", display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "2px solid #2c2c2e" }}>
          {["#ff453a", "#ff9f0a", "#30d158"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
          <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700, color: C.text }}>
            {icon && <Ic name={icon} size={32} color={f} sw={1.8} />}{titel}
          </div>
          <div style={{ width: 80 }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 68, width: w, height: h - 68 }}>{children}</div>
      </div>
    </>
  );
};

// Terminal: lines = [{ at, text, f?, cps?, prompt? }]; jede Zeile tippt sich ab 'at' (Szenensekunden)
export const Terminal = ({ x, y, w, h, ab = 0, titel = "Terminal", lines, size = 32 }) => {
  const { t } = useCues();
  const lh = size * 1.42;
  const sichtbar = lines.filter((l) => t >= l.at);
  const maxZ = Math.floor((h - 68 - 36) / lh);
  const start = Math.max(0, sichtbar.length - maxZ);
  const letzte = sichtbar[sichtbar.length - 1];
  return (
    <Fenster x={x} y={y} w={w} h={h} titel={titel} icon="list" f={C.green} ab={ab} bg="#0d0f12">
      <div style={{ position: "absolute", left: 28, top: 20, width: w - 56, fontFamily: MONO, fontSize: size, lineHeight: `${lh}px`, color: "#d7dbe0" }}>
        {sichtbar.slice(start).map((l, i) => {
          const cps = l.cps ?? (l.prompt ? 22 : 90);
          const n = Math.min(l.text.length, Math.floor((t - l.at) * cps));
          const fertig = n >= l.text.length;
          return (
            <div key={i} style={{ whiteSpace: "pre", overflow: "hidden", color: l.f ?? (l.prompt ? "#fff" : "#d7dbe0") }}>
              {l.prompt && <span style={{ color: C.green }}>$ </span>}
              {l.text.slice(0, n)}
              {l === letzte && <span style={{ display: "inline-block", width: size * 0.55, height: size * 1.05, background: C.green, verticalAlign: "text-bottom", marginLeft: 2, opacity: !fertig || Math.sin(t * 12) > -0.1 ? 0.9 : 0 }} />}
            </div>
          );
        })}
      </div>
    </Fenster>
  );
};

// Messring mit Zähler: wert/max, fmt für die Anzeige in der Mitte
export const Ring = ({ x, y, s = 220, wert, max = 100, ab = 0, dauer = 1.4, f = C.blue, label, sub, fmt, von = 0 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.6);
  const e = ease(t, ab + 0.2, ab + 0.2 + dauer);
  const v = lerp(von, wert, e);
  const R0 = s / 2 - 14, U = 2 * Math.PI * R0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: s, opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * p})` }}>
      <svg width={s} height={s} style={{ display: "block" }}>
        <circle cx={s / 2} cy={s / 2} r={R0} fill="none" stroke="#2c2c2e" strokeWidth={18} />
        <circle cx={s / 2} cy={s / 2} r={R0} fill="none" stroke={f} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${U * klemm(v / max)} ${U}`} transform={`rotate(-90 ${s / 2} ${s / 2})`} style={{ filter: `drop-shadow(0 0 10px ${f}88)` }} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: s, height: s, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.19, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{fmt ? fmt(v) : Math.round(v)}</div>
      {label && <div style={{ textAlign: "center", marginTop: 8, fontSize: 36, fontWeight: 800 }}>{label}</div>}
      {sub && <div style={{ textAlign: "center", fontSize: 30, color: C.mute, fontWeight: 500 }}>{sub}</div>}
    </div>
  );
};

// Stempel, der aufschlägt
export const Stempel = ({ x, y, t: text, f = C.red, ab, rot = -6, size = 54 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.35);
  if (t < ab) return null;
  return (
    <>
      <Ton name="klick" at={ab} />
      <div style={{ position: "absolute", left: x, top: y, padding: "8px 30px", border: `7px solid ${f}`, borderRadius: 18, color: f, fontSize: size, fontWeight: 900, letterSpacing: 4, background: "rgba(0,0,0,0.55)", opacity: Math.min(1, p * 2), transform: `rotate(${rot}deg) scale(${lerp(2.1, 1, p)})`, boxShadow: `0 0 ${24 * p}px ${f}88`, whiteSpace: "nowrap" }}>{text}</div>
    </>
  );
};

// Linie, die sich zeichnet; diagonal = Durchstreichen von links oben nach rechts unten
export const Streich = ({ x, y, w, h = 0, ab, dauer = 0.4, f = C.red, sw = 8 }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  if (p <= 0) return null;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w + 20, height: h + 20, overflow: "visible", pointerEvents: "none" }}>
      <line x1={0} y1={h ? 0 : 0} x2={w * p} y2={h * p} stroke={f} strokeWidth={sw} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${f})` }} />
    </svg>
  );
};

// Pfeil mit Zeichenfortschritt in Weltkoordinaten, optional gestrichelt und mit Spitze
export const Pfeil2 = ({ x1, y1, x2, y2, ab, dauer = 0.7, f = C.mute, sw = 6, dash, spitze = true }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  if (p <= 0) return null;
  const cx = lerp(x1, x2, p), cy = lerp(y1, y2, p);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const q = (da) => `${x2 - 24 * Math.cos(a + da)},${y2 - 24 * Math.sin(a + da)}`;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={cx} y2={cy} stroke={f} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} />
      {spitze && p > 0.92 && <polyline points={`${q(0.5)} ${x2},${y2} ${q(-0.5)}`} fill="none" stroke={f} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// Leuchtender Punkt, der entlang eines Linienzugs läuft (wiederholt sich alle 'dauer' Sekunden, solange t in [ab, bis])
export const Lauf = ({ pts, ab, bis = 999, dauer = 1.6, f = C.orange, r = 15, n = 1 }) => {
  const { t } = useCues();
  if (t < ab || t > bis) return null;
  const len = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(d); L += d; }
  const punkt = (u) => {
    let s = u * L;
    for (let i = 0; i < len.length; i++) {
      if (s <= len[i] || i === len.length - 1) { const k = klemm(s / len[i]); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
      s -= len[i];
    }
    return pts[0];
  };
  return (
    <>
      {Array.from({ length: n }).map((_, k) => {
        const u = (((t - ab) / dauer + k / n) % 1 + 1) % 1;
        const [px, py] = punkt(u);
        return <div key={k} style={{ position: "absolute", left: px - r, top: py - r, width: 2 * r, height: 2 * r, borderRadius: r, background: f, boxShadow: `0 0 ${r * 2}px ${f}`, opacity: Math.min(1, u * 8, (1 - u) * 8) }} />;
      })}
    </>
  );
};

// Symbolkachel mit Überschrift und Text (Weltkoordinaten), für Reihen und Raster
export const Kachel = ({ x, y, w, h, ab, f = C.blue, icon, t: titel, sub, size = 44, nr, glow = 0 }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={28} glow={glow}>
    <div style={{ position: "absolute", inset: 0, padding: "22px 28px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {nr != null && <div style={{ width: 56, height: 56, borderRadius: 28, background: f, color: "#000", fontSize: 36, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{nr}</div>}
        {icon && <ZeichenSymbol name={icon} size={Math.min(84, h * 0.5)} color={f} sw={1.7} ab={ab + 0.2} />}
        <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.1, color: f }}>{titel}</div>
      </div>
      {sub && <div style={{ fontSize: Math.max(34, size * 0.8), fontWeight: 500, lineHeight: 1.22, color: C.text }}>{sub}</div>}
    </div>
  </Karte>
);

// Fester Fokusrand (Weltkoordinaten) relativ zu einem Bild: Anteile 0..1
export const anteil = (b, ax, ay, aw, ah) => ({ x: b.x + b.w * ax, y: b.y + b.h * ay, w: b.w * aw, h: b.h * ah });
export const Kennzeichen = ({ ab, f = C.orange, t: text, x, y }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.5);
  return <div style={{ position: "absolute", left: x, top: y, padding: "6px 22px", borderRadius: 999, background: f, color: "#000", fontSize: 32, fontWeight: 800, opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`, whiteSpace: "nowrap" }}>{text}</div>;
};
export { weich };
