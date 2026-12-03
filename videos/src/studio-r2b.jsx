// Zusatzbausteine der Runde 2b (Streichzeile, Chip, Telefon-Anzeige). Nur Hilfen; Kamera, Licht und Übergänge liegen in studio.jsx.
import React from "react";
import { useCues, sp, ease, C } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";
import { ZeichenSymbol } from "./studio.jsx";

// Zeile mit Symbol und Text, die ab "ab" erscheint und bei "weg" durchgestrichen wird (rotes Kreuz)
export const Streich = ({ x, y, w, h = 96, ab, weg, f = C.red, icon, t: text, size = 42, ok = false }) => {
  const { t } = useCues();
  const p = ease(t, weg, weg + 0.45);
  const col = ok ? C.green : f;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: "#101012", border: `3px solid ${p > 0.5 ? col : C.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", fontSize: size, fontWeight: 700, opacity: sp(t, ab, 0.45) }}>
      <Ic name={icon} size={size * 1.1} color={p > 0.5 ? col : C.mute} sw={1.8} />
      <span style={{ position: "relative", whiteSpace: "nowrap", color: p > 0.5 && !ok ? C.mute : C.text }}>
        {text}
        {!ok && <div style={{ position: "absolute", left: -8, top: size * 0.62, width: `calc(${p * 100}% + 16px)`, height: 6, borderRadius: 3, background: col, boxShadow: `0 0 12px ${col}` }} />}
      </span>
      <div style={{ marginLeft: "auto" }}><ZeichenSymbol name={ok ? "check" : "x"} size={size * 1.1} color={col} sw={2.8} ab={weg + 0.1} dauer={0.45} /></div>
    </div>
  );
};

// Kapsel mit Symbol und Text
export const Chip = ({ x, y, w, h = 74, ab, f = C.blue, icon, t: text, size = 36 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.45);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 16, padding: "0 26px", fontSize: size, fontWeight: 700, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 16}px)`, whiteSpace: "nowrap" }}>
      {icon && <Ic name={icon} size={size * 1.15} color={f} sw={2} />}{text}
    </div>
  );
};
