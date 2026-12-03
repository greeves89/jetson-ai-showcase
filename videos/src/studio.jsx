// Studio-Stil: Kamera, Ebenen, Licht, Fokus, Chat-Fenster, Marker, Zähler, Zeichen-Symbole, Übergänge.
// Alles hängt an useCurrentFrame (über useCues); keine CSS-Animationen. Vorgabe: docs/videos-stil-studio.md
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, FPS, useCues, useSzene, sp, ease, lin, lerp, rnd } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";

const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const weich = (p) => p * p * (3 - 2 * p);

// ---------------------------------------------------------------- Ton (Soundeffekte aus videos/sfx, bildgenau)
// Pegel: Spitze etwa 24 dB unter Vollaussteuerung, also deutlich unter der Stimme (-16 LUFS). render.mjs mischt den
// Effektkanal des Bildvideos unter die Stimme. at = Szenensekunden, gain = Faktor auf den Grundpegel, dauer kürzt (Tippen).
const SFX = { tippen: 0.1, klick: 0.07, pop: 0.06, whoosh: 0.07, wisch: 0.07, klingeln: 0.15, vibration: 0.13, erfolg: 0.08, fehler: 0.07, tick: 0.05, senden: 0.07, zeichnen: 0.07 };
const SFX_LEN = { tippen: 3.3, klick: 0.4, pop: 0.18, whoosh: 0.31, wisch: 0.39, klingeln: 1.56, vibration: 1.64, erfolg: 1.82, fehler: 0.6, tick: 0.05, senden: 0.33, zeichnen: 0.75 };
export const Ton = ({ name, at, gain = 1, dauer }) => {
  const c = useSzene();
  const from = Math.max(0, Math.round((at + (c.vor ?? 0)) * FPS));
  const n = Math.max(2, Math.round(Math.min(dauer ?? SFX_LEN[name], dauer ?? 99) * FPS));
  const g = (SFX[name] ?? 0.06) * gain;
  return (
    <Sequence from={from} durationInFrames={n} layout="none">
      <Audio src={staticFile(`${name}.wav`)} loop={name === "tippen"} volume={(f) => g * Math.min(1, (n - f) / 4)} />
    </Sequence>
  );
};

// ---------------------------------------------------------------- Kamera
const KamCtx = createContext({ x: 960, y: 540, s: 1 });
export const useKamera = () => useContext(KamCtx);

// keys: [{t, x, y, s, d}] in Szenensekunden; Mitte der Ansicht = (x, y) in Weltkoordinaten, s = Maßstab.
// Die Bewegung zu jedem Schlüssel ist eine weiche Feder (zusätzlich geglättet), Zoom in logarithmischem Maß.
// Begrenzung (frei = false): Der Inhaltsbereich x 110..1810, y 200..995 bleibt mit Rand >= 60 px im Bild und rutscht nie in die
// Titelzone (y < 170). Dadurch sind nur leichte Zoom- und Schwenkbewegungen möglich; sichtbare Elemente werden nie angeschnitten.
// Nur bewusste Fahrten über mehrere Bilder (frei) sind ausgenommen.
export function kamBegrenzt(k) {
  const s = Math.max(1, Math.min(k.s, 1.04));
  const xlo = 1810 - 900 / s, xhi = 110 + 900 / s, ylo = 995 - 500 / s, yhi = 200 + 370 / s;
  return { s, x: Math.min(Math.max(k.x, xlo), xhi), y: Math.min(Math.max(k.y, ylo), Math.max(yhi, ylo)) };
}
export function kamAt(keys, t) {
  let cur = { x: keys[0].x, y: keys[0].y, s: keys[0].s };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const p = weich(sp(t, k.t, k.d ?? 1.3));
    cur = { x: lerp(cur.x, k.x, p), y: lerp(cur.y, k.y, p), s: Math.exp(lerp(Math.log(cur.s), Math.log(k.s), p)) };
  }
  return cur;
}

// Ebene mit Tiefe: z = 1 bewegt sich voll mit der Kamera, kleinere Werte langsamer (Parallaxe)
export function Ebene({ z = 1, children, style }) {
  const k = useContext(KamCtx);
  const s = 1 + (k.s - 1) * z, cx = 960 + (k.x - 960) * z, cy = 540 + (k.y - 540) * z;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(960px, 540px) scale(${s}) translate(${-cx}px, ${-cy}px)`, ...style }}>{children}</div>
  );
}

// ---------------------------------------------------------------- Licht
let KORN = null;
function kornBild() {
  if (KORN) return KORN;
  const c = document.createElement("canvas");
  c.width = c.height = 192;
  const g = c.getContext("2d");
  const d = g.createImageData(192, 192);
  for (let i = 0; i < 192 * 192; i++) {
    const v = Math.floor(rnd(i * 1.37 + 5) * 255);
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
    d.data[i * 4 + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  KORN = c.toDataURL();
  return KORN;
}

function Licht({ f, T }) {
  const f2 = C.blue;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#050507" }} />
      <Ebene z={0.15}>
        <div style={{ position: "absolute", left: 80 + Math.sin(T / 7) * 140, top: 120 + Math.cos(T / 9) * 90, width: 1150, height: 1000, borderRadius: "50%", background: `radial-gradient(closest-side, ${f}38, transparent)` }} />
        <div style={{ position: "absolute", left: 1000 + Math.cos(T / 8) * 130, top: 380 + Math.sin(T / 6) * 100, width: 1100, height: 900, borderRadius: "50%", background: `radial-gradient(closest-side, ${f2}26, transparent)` }} />
        <div style={{ position: "absolute", left: 600 + Math.sin(T / 11) * 200, top: -240 + Math.cos(T / 5) * 60, width: 900, height: 700, borderRadius: "50%", background: `radial-gradient(closest-side, ${f}1c, transparent)` }} />
      </Ebene>
      <Ebene z={0.4}>
        <div style={{ position: "absolute", left: -2000, top: -1400, width: 5920, height: 3880, backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.10) 1.6px, transparent 2.2px)", backgroundSize: "64px 64px", opacity: 0.5 }} />
      </Ebene>
    </>
  );
}

function Nachlicht({ f }) {
  const fr = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.72) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${kornBild()})`, backgroundPosition: `${Math.floor(rnd(fr) * 192)}px ${Math.floor(rnd(fr + 99) * 192)}px`, opacity: 0.06, mixBlendMode: "overlay", pointerEvents: "none" }} />
    </>
  );
}

// ---------------------------------------------------------------- Kopf (fest im Bild, baut sich Wort für Wort auf)
function Kopf({ titel, f, zoom = 1 }) {
  const { t } = useCues();
  const c = useSzene();
  const w = titel.split(" ");
  const { dur } = useCues();
  const spaet = c.rein ? 0.3 : 0;
  const weg = 1 - ease(t, dur - 0.35, dur - 0.05);
  const leise = (1 - 0.9 * klemm((zoom - 1.02) / 0.08)) * (c.raus ? weg : 1);
  return (
    <div style={{ opacity: leise }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 190, background: "linear-gradient(rgba(0,0,0,0.78), transparent)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 110, top: 46, width: 1500 }}>
        <div style={{ fontSize: 30, fontWeight: 600, color: f, opacity: sp(t, 0.05 + spaet, 0.6) }}>{c.label}</div>
        <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.05, marginTop: 4, display: "flex", gap: 20 }}>
          {w.map((x, i) => {
            const p = sp(t, 0.12 + spaet + i * 0.1, 0.7);
            return <span key={i} style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 22}px)`, filter: p < 1 ? `blur(${(1 - p) * 9}px)` : "none" }}>{x}</span>;
          })}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Fokus
// keys: [{t, x, y, w, h, f?, aus?}] Rechteck in Weltkoordinaten. Der Rand läuft leuchtend um, der Rest wird abgedunkelt.
function rechtAt(keys, t) {
  let cur = { x: keys[0].x, y: keys[0].y, w: keys[0].w, h: keys[0].h, f: keys[0].f, an: sp(t, keys[0].t, 0.6) };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const p = t > k.t && cur.an < 0.2 ? 1 : weich(sp(t, k.t, 0.9));
    cur = { x: lerp(cur.x, k.x, p), y: lerp(cur.y, k.y, p), w: lerp(cur.w, k.w, p), h: lerp(cur.h, k.h, p), f: p > 0.5 && k.f ? k.f : cur.f, an: k.aus ? cur.an * (1 - sp(t, k.t, 0.5)) : lerp(cur.an, 1, sp(t, k.t, 0.5)) };
  }
  return cur;
}
export function Fokus({ keys, f = C.blue, dim = 0.5, pad = 14, r = 30 }) {
  const { t } = useCues();
  if (!keys || !keys.length) return null;
  const q = rechtAt(keys, t);
  if (q.an < 0.01) return null;
  const col = q.f ?? f;
  const ang = (t * 140) % 360;
  return (
    <>
      <div style={{ position: "absolute", left: q.x - pad, top: q.y - pad, width: q.w + 2 * pad, height: q.h + 2 * pad, borderRadius: r + pad / 2, boxShadow: `0 0 0 6000px rgba(0,0,0,${dim * q.an})`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: q.x - pad, top: q.y - pad, width: q.w + 2 * pad, height: q.h + 2 * pad, borderRadius: r + pad / 2, boxSizing: "border-box", border: `2px solid ${col}55`, opacity: q.an, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: q.x - pad, top: q.y - pad, width: q.w + 2 * pad, height: q.h + 2 * pad, borderRadius: r + pad / 2, boxSizing: "border-box", padding: 6, background: `conic-gradient(from ${ang}deg, ${col}00 0deg, ${col} 80deg, ${col}00 160deg, ${col}77 240deg, ${col}00 330deg)`, WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude", filter: `drop-shadow(0 0 16px ${col})`, opacity: q.an, pointerEvents: "none" }} />
    </>
  );
}

// ---------------------------------------------------------------- Bühne (Kamera + Licht + Kopf + Übergänge)
// kamera: Schlüssel für kamAt, fokus: Schlüssel für Fokus, vorn: Bildschirm-Überlagerung (ohne Kamera)
export function Buehne({ titel, f = C.blue, kamera, fokus, dim, vorn, kopf = true, frei = false, children }) {
  const { t, dur } = useCues();
  const c = useSzene();
  const keys = kamera && kamera.length ? kamera : [{ t: 0, x: 960, y: 540, s: 1 }];
  // leichtes Aufziehen am Ende, falls die Szene keine eigene Schlussfahrt hat
  const kam = frei ? kamAt(keys, t) : kamBegrenzt(kamAt(keys, t));
  const T = (c.start ?? 0) + t;
  const VOR = c.vor ?? 0, NACH = c.nach ?? 0;
  const wrap = {};
  let streifen = null, schatten = 0;
  if (VOR > 0 && t < VOR) {
    const e = weich(klemm((t + VOR) / (2 * VOR)));
    const a = c.rein ?? "licht";
    if (a === "licht") {
      const edge = lerp(-300, 2250, e);
      wrap.clipPath = `polygon(0px 0px, ${edge + 260}px 0px, ${edge - 260}px 1080px, 0px 1080px)`;
      streifen = edge;
    } else if (a === "durchflug") {
      wrap.transform = `scale(${lerp(0.8, 1, e)})`;
      wrap.opacity = klemm(e * 1.8);
      wrap.filter = e < 1 ? `blur(${(1 - e) * 14}px)` : undefined;
    } else {
      wrap.opacity = e;
      wrap.transform = `scale(${lerp(1.03, 1, e)})`;
    }
  }
  if (NACH > 0 && t > dur - NACH) {
    const q = weich(klemm((t - (dur - NACH)) / (2 * NACH)));
    const a = c.raus ?? "licht";
    if (a === "durchflug") wrap.transform = `scale(${lerp(1, 1.55, q)})`;
    else if (a === "licht") { wrap.transform = `translateX(${-90 * q}px)`; schatten = 0.5 * q; }
    else wrap.transform = `scale(${lerp(1, 1.04, q)})`;
  }
  return (
    <>
      <AbsoluteFill style={{ background: "#000", fontFamily: FONT, color: C.text, overflow: "hidden", ...wrap }}>
        <KamCtx.Provider value={kam}>
          <Licht f={f} T={T} />
          <Ebene z={1}>
            {children}
            {fokus && <Fokus keys={fokus} f={f} dim={dim ?? 0.5} />}
          </Ebene>
        </KamCtx.Provider>
        <Nachlicht f={f} />
        {VOR > 0 && c.rein && <Ton name={c.rein === "licht" ? "wisch" : "whoosh"} at={-VOR + 0.02} gain={c.rein === "match" ? 0.6 : 1} />}
        {kopf && <Kopf titel={titel} f={f} zoom={kam.s} />}
        {vorn}
        {schatten > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${schatten})` }} />}
      </AbsoluteFill>
      {streifen !== null && (
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
          <defs>
            <linearGradient id="lw" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          </defs>
          <polygon points={`${streifen + 330},0 ${streifen + 190},0 ${streifen - 330},1080 ${streifen - 190},1080`} fill="url(#lw)" />
          <line x1={streifen + 260} y1={0} x2={streifen - 260} y2={1080} stroke="#fff" strokeWidth="5" opacity="0.9" style={{ filter: "drop-shadow(0 0 22px #ffffff)" }} />
        </svg>
      )}
    </>
  );
}

// Match-Cut: Symbol wandert von der alten an die neue Stelle und verwandelt sich (liegt über beiden Szenen)
export function MatchSymbol({ cfg }) {
  const f = useCurrentFrame() / FPS;
  const e = weich(klemm((f - 0.3) / 0.55));
  const [x1, y1, s1, c1] = cfg.von, [x2, y2, s2, c2] = cfg.nach;
  const x = lerp(x1, x2, e), y = lerp(y1, y2, e) - Math.sin(e * Math.PI) * 60, s = lerp(s1, s2, e);
  const col = e < 0.5 ? c1 : c2;
  const o = Math.min(klemm(f / 0.1), klemm((1.35 - f) / 0.25));
  const wechsel = klemm((e - 0.35) / 0.3);
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s / 2, background: "#101012", border: `4px solid ${col}`, boxShadow: `0 0 ${50 * Math.sin(e * Math.PI) + 12}px ${col}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: o, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", opacity: 1 - wechsel, transform: `scale(${1 - wechsel * 0.4})` }}><Ic name={cfg.icon} size={s * 0.55} color={c1} sw={1.6} /></div>
      <div style={{ position: "absolute", opacity: wechsel, transform: `scale(${0.6 + wechsel * 0.4})` }}><Ic name={cfg.icon2 ?? cfg.icon} size={s * 0.55} color={c2} sw={1.6} /></div>
    </div>
  );
}

// ---------------------------------------------------------------- Zähler, Marker, Zeichen-Symbol
export const Zaehler = ({ von = 0, bis, ab, dauer = 1.4, fmt, style }) => {
  const { t } = useCues();
  const v = Math.round(lerp(von, bis, ease(t, ab, ab + dauer)));
  return <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>{fmt ? fmt(v) : v}</span>;
};

// Mitlaufende Hervorhebung: Der Streifen wächst zwischen den Zeiten ab und bis von links nach rechts
export const Marker = ({ ab, bis, f = C.orange, children, style }) => {
  const { t } = useCues();
  const p = ease(t, ab, bis ?? ab + 0.7);
  return (
    <span style={{ backgroundImage: `linear-gradient(${f}66, ${f}66)`, backgroundRepeat: "no-repeat", backgroundSize: `${p * 100}% 100%`, boxShadow: p > 0 ? `inset 0 -4px 0 ${f}` : "none", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone", borderRadius: 6, padding: "0 6px", margin: "0 -6px", ...style }}>{children}</span>
  );
};

function entpacke(el) {
  while (el && typeof el.type === "function") el = el.type(el.props);
  return el;
}
// Symbol, dessen Linien sich nacheinander zeichnen (Strichlänge animiert)
export function ZeichenSymbol({ name, size = 100, color = C.text, sw = 1.8, ab = 0, dauer = 0.9, style }) {
  const { t } = useCues();
  const p = ease(t, ab, ab + dauer);
  const svg = entpacke(Ic({ name, size, color, sw }));
  let kids = React.Children.toArray(svg.props.children);
  if (kids.length === 1 && kids[0].type === React.Fragment) kids = React.Children.toArray(kids[0].props.children);
  const n = kids.length;
  const span = 1 - (0.6 * (n - 1)) / n;
  const klang = name === "check" ? "erfolg" : name === "x" ? "fehler" : size >= 120 ? "zeichnen" : null;
  return (
    <>
    {klang && <Ton name={klang} at={klang === "zeichnen" ? ab : ab + dauer * 0.8} />}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", opacity: p > 0 ? 1 : 0, filter: p > 0 && p < 1 ? `drop-shadow(0 0 8px ${color})` : "none", ...style }}>
      {kids.map((k, i) => {
        const q = klemm((p - (0.6 * i) / n) / span);
        return React.cloneElement(k, { key: i, pathLength: 1, strokeDasharray: 1, strokeDashoffset: q >= 1 ? 0 : 1 - q, opacity: q > 0 ? 1 : 0 });
      })}
    </svg>
    </>
  );
}

// ---------------------------------------------------------------- Karte
export const Karte = ({ x, y, w, h, f = C.blue, ab = 0, r = 30, glow = 0, ton = true, children, style }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  return (
    <>
      {ton && ab > 0.2 && <Ton name="pop" at={ab} />}
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 44}px) scale(${0.95 + 0.05 * p})`, borderRadius: r, background: `linear-gradient(160deg, ${f}26, rgba(24,24,27,0.94) 60%)`, border: `3px solid ${f}77`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${glow}px ${f}55`, ...style }}>{children}</div>
    </>
  );
};
// einfacher Text, der an einer Zeit erscheint (Feder)
export const Erscheint = ({ ab, x, y, w, children, dy = 20, style }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.7);
  return <div style={{ position: "absolute", left: x, top: y, width: w, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * dy}px)`, ...style }}>{children}</div>;
};
// Kreis mit Symbol, das sich zeichnet
export const Kreis = ({ x, y, s = 150, f = C.blue, icon, ab = 0, glow = 14, flow }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.7);
  return (
    <div style={{ position: flow ? "relative" : "absolute", left: flow ? 0 : x, top: flow ? 0 : y, width: s, height: s, flex: "none", borderRadius: s / 2, background: "#101012", border: `4px solid ${f}`, boxShadow: `0 0 ${glow * p}px ${f}`, opacity: Math.min(1, p * 1.6), transform: `scale(${0.7 + 0.3 * p})`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
      <ZeichenSymbol name={icon} size={s * 0.55} color={f} sw={1.6} ab={ab + 0.15} />
    </div>
  );
};

// Smartphone mit Bildschirminhalt (children), vib = Drehung/Versatz für Vibration
export const Telefon = ({ x, y, w, h, f = C.blue, vib = 0, ab = 0, children }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  const sx = Math.sin(t * 61) * 7 * vib, rot = Math.sin(t * 47) * 2.2 * vib;
  return (
    <div style={{ position: "absolute", left: x + sx, top: y, width: w, height: h, borderRadius: 70, border: "9px solid #3a3a3c", background: "#0b0b0d", boxSizing: "border-box", overflow: "hidden", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px) rotate(${rot}deg)`, boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 ${60 * vib}px ${f}55` }}>
      <div style={{ position: "absolute", left: w / 2 - 70, top: 16, width: 140, height: 30, borderRadius: 15, background: "#000" }} />
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- Wellenform
export const amp = (i, n, t, seed = 0) =>
  0.18 + 0.82 * Math.abs(Math.sin(i * 0.31 + t * 3.1 + seed) * Math.sin(i * 0.083 + t * 1.3 + 1 + seed) * (0.6 + 0.4 * Math.sin(i * 0.9 + seed)));
// Balken-Wellenform; teil = sichtbarer Anteil von links (0..1)
export const Welle = ({ x, y, w, h, n = 40, f = C.blue, teil = 1, seed = 0, laut = 1 }) => {
  const { t } = useCues();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {Array.from({ length: n }).map((_, i) => {
        if (i / n > teil) return null;
        const bh = Math.max(0.05, amp(i, n, t, seed) * laut) * h;
        return <div key={i} style={{ position: "absolute", left: (i * w) / n, top: (h - bh) / 2, width: (w / n) * 0.62, height: bh, borderRadius: 6, background: f }} />;
      })}
    </div>
  );
};
// Linienzug derselben Welle, der sich von links zeichnet; dahinter ein Stift (Punkt)
export const Spur = ({ x, y, w, h, f = C.orange, p = 1, seed = 0, n = 90, sw = 6 }) => {
  const { t } = useCues();
  const pts = [];
  const m = Math.floor(n * klemm(p));
  for (let i = 0; i <= m; i++) {
    const a = amp(i, n, t, seed) * (i % 2 ? 1 : -1);
    pts.push([(i * w) / n, h / 2 + a * (h / 2)]);
  }
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible" }}>
      {pts.length > 1 && <path d={d} fill="none" stroke={f} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${f})` }} />}
      {p > 0 && p < 1 && last && <circle cx={last[0]} cy={last[1]} r={11} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${f})` }} />}
    </svg>
  );
};

// ---------------------------------------------------------------- ChatFenster
let _cv = null;
const _cache = new Map();
const wb = (font, w) => {
  const k = font + "|" + w;
  let v = _cache.get(k);
  if (v === undefined) {
    _cv ||= document.createElement("canvas").getContext("2d");
    _cv.font = font;
    v = _cv.measureText(w).width;
    _cache.set(k, v);
  }
  return v;
};
const zeilenZahl = (words, font, maxW) => {
  if (!words.length) return 1;
  const sw = wb(font, " ");
  let n = 1, x = 0;
  for (const w of words) {
    const ww = wb(font, w);
    if (x > 0 && x + sw + ww > maxW) { n++; x = ww; } else x += (x > 0 ? sw : 0) + ww;
  }
  return n;
};
const tailPassend = (text, font, maxW) => {
  let s = text;
  while (s.length > 1 && wb(font, s) > maxW) s = s.slice(1);
  return s;
};

function parse(text) {
  const out = [];
  for (const raw of text.split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith("# ")) out.push({ k: "h", words: l.slice(2).split(/\s+/) });
    else if (l.startsWith("- ")) out.push({ k: "li", words: l.slice(2).split(/\s+/) });
    else out.push({ k: "p", words: l.split(/\s+/) });
  }
  return out;
}
const wortZeiten = (n, start, bis, p, wps) => {
  const dur = bis != null ? bis - start : n / (wps ?? 9);
  return Array.from({ length: n }, (_, i) => start + dur * Math.pow(i / Math.max(1, n), 1 / (p ?? 1)));
};
// Zeitpunkt, an dem die Nutzer-Nachricht abgeschickt wird
export const sendeZeit = (m) => m.ab + m.text.length / (m.cps ?? 18) + 0.45;
// Ende des Stroms einer KI-Nachricht
export const stromEnde = (m) => m.bis ?? (m.ab + (m.denk ?? 0.8) + parse(m.text).reduce((a, q) => a + q.words.length, 0) / (m.wps ?? 9));

const GAP = 24, PADY = 18, PADX = 28;

function kiLayout(m, tt, S, W) {
  const denk = m.denk ?? 0.8;
  if (tt < m.ab) return { h: 0, vor: true };
  const paras = parse(m.text);
  const total = paras.reduce((a, q) => a + q.words.length, 0);
  const zeit = wortZeiten(total, m.ab + denk, m.bis ?? null, m.p, m.wps);
  let n = 0;
  while (n < total && zeit[n] <= tt) n++;
  if (tt < m.ab + denk) return { h: 64, dots: true, n: 0, paras, zeit, total };
  const lh = S * 1.38;
  const off = m.blase ? PADY : 0;
  W = m.blase ? W - 2 * PADX : W;
  let h = off, used = 0;
  const teile = [];
  for (const q of paras) {
    const take = Math.max(0, Math.min(q.words.length, n - used));
    used += take;
    if (take === 0 && teile.length) break;
    const fs = q.k === "h" ? S * 1.12 : S;
    const font = `${q.k === "h" ? 800 : 500} ${fs}px ${FONT}`;
    const indent = q.k === "li" ? 44 : 0;
    const ln = zeilenZahl(q.words.slice(0, Math.max(1, take)), font, W - indent - 8);
    const ph = ln * lh * (q.k === "h" ? 1.1 : 1);
    teile.push({ q, take, ph, y: h });
    h += ph + (q.k === "h" ? 6 : S * 0.42);
  }
  return { h: Math.max(h - S * 0.42, lh) + off, n, paras, zeit, total, teile, off, W };
}
function duLayout(m, tt, S, maxW) {
  if (tt < sendeZeit(m)) return { h: 0 };
  const font = `600 ${S}px ${FONT}`;
  const ln = zeilenZahl(m.text.split(/\s+/), font, maxW - 2 * PADX - 8);
  return { h: ln * S * 1.3 + 2 * PADY, ln };
}
function stapel(msgs, tt, S, W) {
  let y = 0;
  const out = [];
  for (const m of msgs) {
    const L = m.wer === "du" ? duLayout(m, tt, S, W * 0.8) : kiLayout(m, tt, S, W - 80);
    out.push({ m, L, y });
    if (L.h > 0) y += L.h + GAP;
  }
  return { out, H: Math.max(0, y - GAP) };
}

// msgs: [{wer:"du", text, ab, cps, marks}, {wer:"ki", text, ab, denk, bis|wps, p}]
export function ChatFenster({ x, y, w, h, titel = "KI-Chat", icon = "bot", f = C.blue, fk = C.orange, msgs, size = 36, ab = 0, eingabe = true, rollen, leise = 1, zeigeBalken = true }) {
  const { t } = useCues();
  const pop = sp(t, ab, 0.9);
  const KOPF = 76, EIN = eingabe ? 112 : 0, P = 28;
  const innerH = h - KOPF - EIN - P * 0.5;
  const W = w - 2 * P - 14;
  // weiches Scrollen: Mittel des Zielwerts über ein Zeitfenster, leicht vorausschauend
  let sc = 0;
  const N = 9;
  for (let i = 0; i < N; i++) {
    const tt = t - 0.12 + (i / (N - 1)) * 0.55;
    sc += Math.max(0, stapel(msgs, tt, size, W).H - innerH + 26);
  }
  sc /= N;
  const { out, H } = stapel(msgs, t, size, W);
  const lh = size * 1.38;
  const aktiv = msgs.find((m) => m.wer === "du" && t >= m.ab && t < sendeZeit(m));
  const rn = (wer) => (rollen && rollen[wer]) || {};
  const klaenge = msgs.filter((m) => m.wer === "du").flatMap((m, i) => [
    eingabe && <Ton key={"t" + i} name="tippen" at={m.ab} dauer={m.text.length / (m.cps ?? 18)} />,
    <Ton key={"s" + i} name="senden" at={sendeZeit(m)} />,
  ]);
  const flash = msgs.some((m) => m.wer === "du" && Math.abs(t - sendeZeit(m)) < 0.12);
  return (
    <>
    {klaenge}
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 34, background: "#17171b", border: "3px solid #4a4a4e", overflow: "hidden", opacity: Math.min(1, pop * 1.5) * leise, transform: `translateY(${(1 - pop) * 50}px) scale(${0.94 + 0.06 * pop})`, boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
      <div style={{ height: KOPF, background: "#1c1c1f", display: "flex", alignItems: "center", gap: 12, padding: "0 28px", borderBottom: "2px solid #2c2c2e" }}>
        {["#ff453a", "#ff9f0a", "#30d158"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 700, color: C.text }}>
          <Ic name={icon} size={36} color={f} sw={1.8} />{titel}
        </div>
        <div style={{ width: 90 }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: KOPF, width: w, height: innerH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: P, top: P * 0.7 - sc, width: W }}>
          {out.map(({ m, L, y: my }, i) => {
            if (L.h === 0) return null;
            if (m.wer === "du") {
              const r = rn("du");
              const col = r.f ?? f;
              const pp = sp(t, sendeZeit(m), 0.5);
              return (
                <div key={i} style={{ position: "absolute", top: my, right: 0, maxWidth: W * 0.8, boxSizing: "border-box", padding: `${PADY}px ${PADX}px`, borderRadius: 30, background: col + "38", border: `3px solid ${col}`, fontSize: size, fontWeight: 600, lineHeight: 1.3, opacity: Math.min(1, pp * 2), transform: `translateY(${(1 - pp) * 30}px) scale(${0.92 + 0.08 * pp})`, transformOrigin: "right bottom" }}>
                  <Teile text={m.text} marks={m.marks} />
                </div>
              );
            }
            const r = rn("ki");
            const col = r.f ?? fk;
            const av = (
              <div style={{ position: "absolute", left: 0, top: 4, width: 58, height: 58, borderRadius: 29, background: "#101012", border: `3px solid ${col}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                <Ic name={r.icon ?? "sparkles"} size={32} color={col} sw={1.8} />
              </div>
            );
            if (L.dots) {
              return (
                <div key={i} style={{ position: "absolute", top: my, left: 0, width: W, height: 64 }}>
                  {av}
                  <div style={{ position: "absolute", left: 78, top: 4, height: 58, padding: "0 26px", borderRadius: 29, background: "#2c2c2e", display: "flex", alignItems: "center", gap: 10 }}>
                    {[0, 1, 2].map((d) => <div key={d} style={{ width: 14, height: 14, borderRadius: 7, background: C.mute, transform: `translateY(${-Math.max(0, Math.sin(t * 9 - d * 0.9)) * 9}px)`, opacity: 0.55 + 0.45 * Math.max(0, Math.sin(t * 9 - d * 0.9)) }} />)}
                  </div>
                </div>
              );
            }
            const letzt = L.n - 1;
            const volltext = L.paras.map((q) => q.words.join(" ")).join(" ");
            const bw = m.blase ? Math.min(W - 80, wb(`500 ${size}px ${FONT}`, volltext) + 2 * PADX + 12) : 0;
            const fertig = L.n >= L.total;
            let idx = 0;
            return (
              <div key={i} style={{ position: "absolute", top: my, left: 0, width: W, height: L.h }}>
                {av}
                {m.blase && <div style={{ position: "absolute", left: 80, top: 0, width: bw, height: L.h, borderRadius: 30, background: col + "26", border: `3px solid ${col}`, boxSizing: "border-box" }} />}
                <div style={{ position: "absolute", left: m.blase ? 80 + PADX : 80, top: 0, width: m.blase ? L.W : W - 80, fontSize: size, lineHeight: `${lh}px`, fontWeight: 500, color: "#e5e5ea" }}>
                  {L.teile.map(({ q, take, ph, y: py }, qi) => {
                    const ws = q.words.slice(0, take);
                    const base = idx;
                    idx += take;
                    return (
                      <div key={qi} style={{ position: "absolute", left: q.k === "li" ? 44 : 0, top: py, width: W - 80 - (q.k === "li" ? 44 : 0), height: ph, fontSize: q.k === "h" ? size * 1.12 : size, fontWeight: q.k === "h" ? 800 : 500, color: q.k === "h" ? "#fff" : "#e5e5ea" }}>
                        {q.k === "li" && <span style={{ position: "absolute", left: -34, color: col, fontWeight: 900 }}>•</span>}
                        {ws.map((wd, wi) => {
                          const gi = base + wi;
                          const alter = t - L.zeit[gi];
                          const glow = gi === letzt || alter < 0.45 ? klemm(1 - alter / 0.45) : 0;
                          return (
                            <span key={wi} style={{ color: glow > 0 ? "#fff" : undefined, background: glow > 0 ? col + Math.round(glow * 150).toString(16).padStart(2, "0") : "none", borderRadius: 6, boxShadow: glow > 0 ? `0 0 ${glow * 22}px ${col}` : "none" }}>{wd}{wi < ws.length - 1 ? " " : ""}</span>
                          );
                        })}
                        {qi === L.teile.length - 1 && !fertig && <span style={{ display: "inline-block", width: size * 0.5, height: size * 0.95, marginLeft: 6, background: col, verticalAlign: "text-bottom", borderRadius: 3 }} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        {zeigeBalken && H > innerH && (
          <div style={{ position: "absolute", right: 8, top: 10, width: 8, height: innerH - 20, borderRadius: 4, background: "#2c2c2e" }}>
            <div style={{ position: "absolute", left: 0, width: 8, borderRadius: 4, background: C.mute, height: Math.max(26, ((innerH - 20) * innerH) / (H + 26)), top: (sc / Math.max(1, H + 26 - innerH)) * ((innerH - 20) - Math.max(26, ((innerH - 20) * innerH) / (H + 26))) }} />
          </div>
        )}
      </div>
      {eingabe && (
        <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: EIN, background: "#141417", borderTop: "2px solid #2c2c2e", boxSizing: "border-box", padding: "20px 28px", display: "flex", gap: 18, alignItems: "center" }}>
          <div style={{ flex: 1, height: 72, borderRadius: 36, background: "#1f1f23", border: `3px solid ${aktiv ? f : "#3a3a3c"}`, padding: "0 30px", display: "flex", alignItems: "center", fontSize: size * 0.95, fontWeight: 500, color: aktiv ? C.text : C.mute, whiteSpace: "nowrap", overflow: "hidden", boxSizing: "border-box" }}>
            {aktiv ? (
              <>
                {tailPassend(aktiv.text.slice(0, Math.floor((t - aktiv.ab) * (aktiv.cps ?? 18))), `500 ${size * 0.95}px ${FONT}`, w - 280)}
                <span style={{ display: "inline-block", width: 4, height: size, background: f, marginLeft: 3, opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }} />
              </>
            ) : "Nachricht schreiben ..."}
          </div>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: flash ? C.green : f, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${flash ? 1.14 : 1})`, boxShadow: `0 0 ${flash ? 36 : 0}px ${f}` }}>
            <Ic name="send" size={36} color="#000" sw={2.2} />
          </div>
        </div>
      )}
    </div>
    </>
  );
}

// Text mit optionalen Markern (marks: [{text, ab, f}])
function Teile({ text, marks }) {
  if (!marks || !marks.length) return <>{text}</>;
  const out = [];
  let rest = text, key = 0;
  const m = marks.map((q) => ({ ...q, i: text.indexOf(q.text) })).filter((q) => q.i >= 0).sort((a, b) => a.i - b.i);
  let pos = 0;
  for (const q of m) {
    out.push(<span key={key++}>{text.slice(pos, q.i)}</span>);
    out.push(<Marker key={key++} ab={q.ab} bis={q.ab + 0.7} f={q.f ?? C.orange}>{q.text}</Marker>);
    pos = q.i + q.text.length;
  }
  out.push(<span key={key++}>{text.slice(pos)}</span>);
  return <>{out}</>;
}

// Bewegt ein Element nach einer Zeit (Weltkoordinaten): Verschiebung, Maßstab, Helligkeit
export const Bewegt = ({ ab, bis, dx = 0, dy = 0, s = 1, hell = 1, ursprung = "0 0", children }) => {
  const { t } = useCues();
  const e = weich(ease(t, ab, bis ?? ab + 1));
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: ursprung, transform: `translate(${dx * e}px, ${dy * e}px) scale(${lerp(1, s, e)})`, filter: hell < 1 ? `brightness(${lerp(1, hell, e)})` : "none" }}>{children}</div>;
};

export { klemm, weich, lin };
