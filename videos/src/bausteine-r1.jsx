// Gemeinsamer Symbolsatz für Runde 1 (Alltag, Schule, Eltern, Aufbau): Zusatzsymbole plus alle vorhandenen Sätze
import React from "react";
import { C, Icon } from "./lib.jsx";
import { X as XS } from "./bausteine-schule.jsx";
import { X as XB } from "./bausteine-betrieb.jsx";

const XE = {
  handset: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
  banknote: <><rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></>,
  laptop: <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" />,
  ssd: <><line x1="22" x2="2" y1="12" y2="12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /><line x1="6" x2="6.01" y1="16" y2="16" /><line x1="10" x2="10.01" y1="16" y2="16" /></>,
  wifi: <><path d="M12 20h.01" /><path d="M2 8.82a15 15 0 0 1 20 0" /><path d="M5 12.859a10 10 0 0 1 14 0" /><path d="M8.5 16.429a5 5 0 0 1 7 0" /></>,
  hourglass: <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />,
  download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
  notebook: <><path d="M2 6h4M2 10h4M2 14h4M2 18h4" /><rect width="16" height="20" x="4" y="2" rx="2" /><path d="M16 2v20" /></>,
  bank: <><line x1="3" x2="21" y1="22" y2="22" /><line x1="6" x2="6" y1="18" y2="11" /><line x1="10" x2="10" y1="18" y2="11" /><line x1="14" x2="14" y1="18" y2="11" /><line x1="18" x2="18" y1="18" y2="11" /><polygon points="12 2 20 7 4 7" /></>,
  printer: <><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /><rect x="6" y="14" width="12" height="8" rx="1" /></>,
  folder: <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
  calc: <><rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01M16 14v4" /></>,
  speaker: <><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></>,
  scissors: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" /></>,
};
export const Ic = ({ name, size = 64, color = C.text, sw = 1.8, style }) => {
  const g = XE[name] ?? XB[name] ?? XS[name];
  if (!g) return <Icon name={name} size={size} color={color} sw={sw} style={style} />;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", ...style }}>{g}</svg>;
};

// Karte wie K aus bausteine-schule, aber mit dem erweiterten Symbolsatz. v = senkrecht (Symbol oben)
export const K = ({ x, y, w, h, icon, t, f = C.blue, a = 1, size = 48, isize = 100, v, sub, subsize = 36, bg, tc = C.text, weight = 800 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: a, borderRadius: 28, background: bg ?? f + "18", border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 22 : 30, padding: "0 28px", textAlign: v ? "center" : "left", transform: `translateY(${(1 - Math.min(1, a)) * 24}px)` }}>
    {icon && <Ic name={icon} size={isize} color={f} sw={1.6} />}
    <div><div style={{ fontSize: size, fontWeight: weight, lineHeight: 1.12, color: tc }}>{t}</div>{sub && <div style={{ fontSize: subsize, color: C.mute, marginTop: 8, fontWeight: 500, lineHeight: 1.2 }}>{sub}</div>}</div>
  </div>
);

// Durchstreichen: waagerechter roter Strich, wächst mit a (0..1)
export const Strich = ({ x, y, w, a = 1, f = C.red, h = 9 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w * Math.min(1, a), height: h, borderRadius: h / 2, background: f, opacity: a > 0 ? 1 : 0 }} />
);

// Kreis mit Symbol (wie Figur aus bausteine-schule, aber mit dem erweiterten Symbolsatz)
export const Fig = ({ x, y, s = 150, f = C.blue, a = 1, icon = "user" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s / 2, background: C.panel, border: `3px solid ${f}`, opacity: a, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
    <Ic name={icon} size={s * 0.55} color={f} sw={1.6} />
  </div>
);
