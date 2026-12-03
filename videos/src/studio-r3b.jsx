// Zusatzbausteine Runde 3b: echte Handformen (aus den Vorlagen des Labors), Pose-Skelett mit 33 Punkten, Kniewinkel,
// Dokumentblatt, Stundenleiste, Tafel, Sprechblase. Nutzt Bausteine aus studio.jsx und studio-r1.jsx.
import React from "react";
import { useCues, sp, ease, lerp, C, FONT } from "./lib.jsx";
import { Ic } from "./bausteine-r1.jsx";
import { Karte, ZeichenSymbol, Ton, klemm } from "./studio.jsx";
import vorlagen from "./daten-gebaerde.json";

// ---------------------------------------------------------------- Hand (Port von handZeichnung in app/static/demo-gebaerde.js)
const GL = { zeige: [5, 6, 7, 8], mittel: [9, 10, 11, 12], ring: [13, 14, 15, 16], klein: [17, 18, 19, 20], daumen: [0, 1, 2, 3, 4] };
const BR = { zeige: 0.17, mittel: 0.18, ring: 0.17, klein: 0.15, daumen: 0.2 };
const VERB = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
export const FORMEN = vorlagen.vorlagen;
export const formP = (b) => FORMEN[b].punkte;
export const formText = (b) => FORMEN[b].beschreibung;
export const mischP = (A, B, p) => A.map((a, i) => a.map((v, k) => v + (B[i][k] - v) * p));
// Punkte (21 x [x,y,z]) in 200er Feld; liefert Bildpunkte
export function handPunkte(P, sk = 56) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return P.map((q) => [100 + (q[0] - cx) * sk, 100 + (q[1] - cy) * sk]);
}
const mz = (P, ids) => ids.reduce((s, i) => s + (P[i][2] || 0), 0) / ids.length;

// P: 21 Punkte. punkte = Anzahl sichtbarer Punkte (0..21) als Skelett-Überlagerung, nur = nur Punkte ohne Haut
export function Hand({ P, size = 300, sk = 56, haut = "#bcd6f5", kontur = "#1f3a5f", punkte = 0, pf = C.orange, hautA = 1, style }) {
  const pt = handPunkte(P, sk);
  const L = (ids) => ids.map((i) => `${pt[i][0].toFixed(1)},${pt[i][1].toFixed(1)}`).join(" ");
  const z = [{ n: "palm", z: mz(P, [0, 5, 9, 13, 17]) - 0.02 }, ...Object.keys(GL).map((n) => ({ n, z: mz(P, n === "daumen" ? [2, 3, 4] : GL[n].slice(1)) }))].sort((a, b) => a.z - b.z);
  const pl = L([1, 5, 9, 13, 17, 0]);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ flex: "none", overflow: "visible", ...style }}>
      <g opacity={hautA}>
        {z.map((e) => e.n === "palm" ? (
          <g key="palm"><polygon points={pl} fill={kontur} stroke={kontur} strokeWidth={0.1 * sk + 4} strokeLinejoin="round" /><polygon points={pl} fill={haut} stroke="none" /></g>
        ) : (
          <g key={e.n}>
            <polyline points={L(GL[e.n])} fill="none" stroke={kontur} strokeWidth={BR[e.n] * sk + 4} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={L(GL[e.n])} fill="none" stroke={haut} strokeWidth={BR[e.n] * sk} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </g>
      {punkte > 0 && (
        <g>
          {VERB.map(([a, b], i) => (a < punkte && b < punkte ? <line key={i} x1={pt[a][0]} y1={pt[a][1]} x2={pt[b][0]} y2={pt[b][1]} stroke={pf} strokeWidth={2.2} strokeLinecap="round" /> : null))}
          {pt.map((q, i) => (i < punkte ? <circle key={i} cx={q[0]} cy={q[1]} r={3.6} fill="#101012" stroke={pf} strokeWidth={2} /> : null))}
        </g>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------- Pose-Skelett mit 33 Punkten (Topologie von MediaPipe Pose)
export const POSE = [
  [200, 95], [210, 80], [222, 80], [234, 81], [190, 80], [178, 80], [166, 81], [252, 92], [148, 92], [212, 118], [188, 118],
  [275, 200], [125, 200], [305, 330], [95, 330], [320, 450], [80, 450], [330, 485], [70, 485], [322, 495], [78, 495], [305, 478], [95, 478],
  [250, 480], [150, 480], [258, 650], [142, 650], [262, 820], [138, 820], [266, 845], [134, 845], [290, 868], [110, 868],
];
export const POSE_VERB = [[0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8], [9, 10], [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19], [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [27, 29], [29, 31], [27, 31], [24, 26], [26, 28], [28, 30], [30, 32], [28, 32]];
// x, y = linke obere Ecke, s = Höhe in px. n = Anzahl sichtbarer Punkte (0..33), blass = Indizes mit geringer Sicherheit
export function Skelett({ x, y, s = 700, n = 33, f = C.green, blass = [], pts = POSE, verb = POSE_VERB, r = 8, sw = 5, zeig = 1, nur }) {
  const k = s / 900;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: 400 * k, height: 900 * k, overflow: "visible", opacity: zeig }} viewBox="0 0 400 900">
      {verb.map(([a, b], i) => {
        if (a >= n || b >= n) return null;
        const bl = blass.includes(a) || blass.includes(b);
        return <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={bl ? "#ffffff44" : f} strokeWidth={sw / k * k} strokeLinecap="round" strokeDasharray={bl ? "10 12" : undefined} strokeOpacity={bl ? 1 : 0.9} />;
      })}
      {pts.map((q, i) => {
        if (i >= n) return null;
        if (nur && !nur.includes(i)) return null;
        const bl = blass.includes(i);
        return <circle key={i} cx={q[0]} cy={q[1]} r={r * (bl ? 0.9 : 1)} fill={bl ? "#2a2a2c" : "#101012"} stroke={bl ? "#ffffff55" : f} strokeWidth={bl ? 3 : 4} />;
      })}
    </svg>
  );
}

// Umriss einer Person (Silhouette) für die Skelett-Szenen
export function Silhouette({ x, y, s = 700, f = "#ffffff", a = 0.12 }) {
  const k = s / 900;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: 400 * k, height: 900 * k, overflow: "visible" }} viewBox="0 0 400 900">
      <g fill={f} opacity={a}>
        <ellipse cx="200" cy="98" rx="52" ry="64" />
        <path d="M120 180 Q200 160 280 180 L330 440 L300 470 L270 300 L262 480 L268 840 L300 880 L240 880 L228 560 L200 520 L172 560 L160 880 L100 880 L132 840 L138 480 L130 300 L100 470 L70 440 Z" />
      </g>
    </svg>
  );
}

// Kniewinkel von der Seite: Fuß fest, Kniewinkel th in Grad. Liefert Punkte Hüfte, Knie, Knöchel (Welt in px, Ursprung Knöchel)
export function beinPunkte(th, L = 320) {
  const a = ((180 - th) / 180) * 0.7;
  const K = [L * Math.sin(a), -L * Math.cos(a)];
  const u = [-K[0], -K[1]];
  const ph = (th * Math.PI) / 180;
  const c = Math.cos(ph), s = Math.sin(ph);
  const v = [u[0] * c - u[1] * s, u[0] * s + u[1] * c];
  const H = [K[0] + v[0] * 1.05, K[1] + v[1] * 1.05];
  return { A: [0, 0], K, H };
}
// Bein mit Winkelbogen. ox, oy = Lage des Knöchels
export function Bein({ ox, oy, th, f = C.green, bogen = true, zahl = true, zf }) {
  const { A, K, H } = beinPunkte(th);
  const P = (q) => [ox + q[0], oy + q[1]];
  const [ax, ay] = P(A), [kx, ky] = P(K), [hx, hy] = P(H);
  const a1 = Math.atan2(ay - ky, ax - kx), a2 = Math.atan2(hy - ky, hx - kx);
  const R = 70;
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1 = [kx + R * Math.cos(a1), ky + R * Math.sin(a1)], p2 = [kx + R * Math.cos(a1 + d), ky + R * Math.sin(a1 + d)];
  const mid = a1 + d / 2;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
      <line x1={hx} y1={hy} x2={kx} y2={ky} stroke={f} strokeWidth={14} strokeLinecap="round" />
      <line x1={kx} y1={ky} x2={ax} y2={ay} stroke={f} strokeWidth={14} strokeLinecap="round" />
      <line x1={ax} y1={ay} x2={ax + 70} y2={ay} stroke={f} strokeWidth={14} strokeLinecap="round" />
      {bogen && <path d={`M${p1[0]} ${p1[1]} A${R} ${R} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={C.orange} strokeWidth={8} strokeLinecap="round" />}
      {[[hx, hy], [kx, ky], [ax, ay]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="#101012" stroke={i === 1 ? C.orange : f} strokeWidth={6} />)}
      {zahl && <text x={kx + 100} y={ky + 24} fontSize={68} fontWeight={800} fill={zf ?? C.orange} fontFamily={FONT}>{Math.round(th)}°</text>}
    </svg>
  );
}

// ---------------------------------------------------------------- Tafel (Kreide auf Grün-Anthrazit) mit Kreidelinien
export const Tafel = ({ x, y, w, h, ab = 0, f = C.green, titel, children }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  return (
    <>
      {ab > 0.2 && <Ton name="pop" at={ab} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 22, background: "linear-gradient(160deg, #1f2f2a, #15201d)", border: "10px solid #5a4a3a", boxShadow: "0 30px 80px rgba(0,0,0,0.6), inset 0 0 80px rgba(0,0,0,0.5)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 44}px) scale(${0.95 + 0.05 * p})` }}>
        {titel && <div style={{ position: "absolute", left: 36, top: 22, fontSize: 36, fontWeight: 700, color: "#dfe8e3", opacity: 0.75 }}>{titel}</div>}
        {children}
      </div>
    </>
  );
};
// Kreideschrift, die sich von links aufdeckt
export const Kreide = ({ x, y, w, ab, text, size = 54, f = "#f2f5f3", dauer, style }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + (dauer ?? Math.max(0.5, text.length * 0.045)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontSize: size, fontWeight: 700, color: f, lineHeight: 1.2, whiteSpace: "nowrap", ...style }}>
      <div style={{ overflow: "hidden", width: `${p * 100}%`, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

// ---------------------------------------------------------------- Stundenleiste: Phasen im Verhältnis ihrer Minuten, Zeiger läuft mit
// phasen: [{n, min, f, ab}]. aktiv wird über die Zeit t >= ab bestimmt.
export function Stundenleiste({ x, y, w, phasen, h = 120, ab = 0, nameSize = 34 }) {
  const { t } = useCues();
  const sum = phasen.reduce((a, p) => a + p.min, 0);
  let cx = 0;
  const p0 = sp(t, ab, 0.8);
  const aktivI = phasen.reduce((a, p, i) => (t >= p.ab ? i : a), -1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h + 70, opacity: Math.min(1, p0 * 1.5) }}>
      {phasen.map((p, i) => {
        const bw = (p.min / sum) * (w - 12 * (phasen.length - 1));
        const left = cx;
        cx += bw + 12;
        const an = i === aktivI, fertig = i < aktivI;
        const e = sp(t, p.ab, 0.6);
        return (
          <React.Fragment key={p.n}>
            {p.ab > 0.2 && <Ton name="tick" at={p.ab} gain={2} />}
            <div style={{ position: "absolute", left, top: 0, width: bw, height: h, boxSizing: "border-box", borderRadius: 24, background: `linear-gradient(160deg, ${p.f}${an ? "55" : "22"}, rgba(24,24,27,0.94) 80%)`, border: `3px solid ${p.f}${an ? "ff" : "77"}`, boxShadow: an ? `0 0 40px ${p.f}66` : "none", overflow: "hidden", transform: `scale(${1 + 0.03 * e * (an ? 1 : 0)})` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: fertig ? "100%" : an ? `${100 * ease(t, p.ab, p.ab + Math.max(1, p.min * 0.25))}%` : 0, background: p.f + "30" }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontSize: bw > 200 ? 56 : 46, fontWeight: 800, color: p.f }}>{p.txt ?? p.min}</div>
              {p.txt == null && <div style={{ position: "absolute", left: 0, right: 0, top: 78, textAlign: "center", fontSize: 26, fontWeight: 600, color: C.mute }}>Min</div>}
            </div>
            <div style={{ position: "absolute", left, top: h + 14, width: bw, textAlign: "center", fontSize: nameSize, fontWeight: 700, color: an || fertig ? C.text : C.mute, opacity: Math.min(1, e * 1.4), whiteSpace: "nowrap" }}>{p.n}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Sprechblase (Frage, Aussage) mit Spitze
export const Blase = ({ x, y, w, ab, f = C.blue, icon, children, size = 40, links = true, h }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.7);
  return (
    <>
      {ab > 0.2 && <Ton name="pop" at={ab} gain={0.8} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", padding: "22px 30px", borderRadius: 34, background: f + "26", border: `3px solid ${f}`, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 30}px) scale(${0.92 + 0.08 * p})`, transformOrigin: links ? "0 100%" : "100% 100%", fontSize: size, fontWeight: 600, lineHeight: 1.25, display: "flex", alignItems: "center", gap: 20 }}>
        {icon && <Ic name={icon} size={size * 1.5} color={f} sw={1.7} />}
        <div style={{ flex: 1 }}>{children}</div>
        <div style={{ position: "absolute", bottom: -20, [links ? "left" : "right"]: 40, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: `22px solid ${f}` }} />
      </div>
    </>
  );
};

// Kapitelzahl-Kreis (1, 2, 3 ...)
export const Nr = ({ n, f = C.blue, s = 70 }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, background: f, color: "#000", fontSize: s * 0.62, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{n}</div>
);

// Kästchen zum Ankreuzen: zeichnet das Häkchen zum Zeitpunkt ab
export const Haken = ({ x, y, s = 64, ab, f = C.green }) => (
  <div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: 14, border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <ZeichenSymbol name="check" size={s * 0.8} color={f} sw={2.8} ab={ab} dauer={0.5} />
  </div>
);

// Winkel in Grad am Punkt b (zwischen b->a und b->c)
export const winkel = (a, b, c) => {
  const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
  const d = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
};
// Weltpunkt eines Pose-Punkts, wenn das Skelett bei (x, y) mit Höhe s steht
export const posePt = (i, x, y, s) => [x + (POSE[i][0] * s) / 900, y + (POSE[i][1] * s) / 900];

// Folge von Handformen: seq = [{t, b}], weicher Übergang d Sekunden vor jedem Schlüssel
export const folge = (t, seq, d = 0.45) => {
  let P = formP(seq[0].b);
  for (let i = 1; i < seq.length; i++) P = mischP(P, formP(seq[i].b), ease(t, seq[i].t, seq[i].t + d));
  return P;
};
export const aktuell = (t, seq) => seq.reduce((a, q) => (t >= q.t ? q : a), seq[0]);

// ---------------------------------------------------------------- Kreislauf (Tafelbild): Knoten auf einem Kreis, Pfeile zeichnen sich nacheinander
// knoten: [{icon, text, f, ab}], aktiv: Index des hervorgehobenen Knotens
export function Kreislauf({ cx, cy, r = 250, rx, ry, mitte, knoten, mitteAb = 0, aktiv = -1, nw = 300, nh = 100, mf = C.blue }) {
  const { t } = useCues();
  const n = knoten.length;
  const RX = rx ?? r, RY = ry ?? r;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pm = sp(t, mitteAb, 0.8);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        <ellipse cx={cx} cy={cy} rx={RX} ry={RY} fill="none" stroke="#ffffff14" strokeWidth={3} strokeDasharray="6 14" />
        {knoten.map((k, i) => {
          const a0 = ang(i) + 0.42, a1 = ang(i + 1) - 0.42;
          const p = ease(t, knoten[(i + 1) % n].ab - 0.45, knoten[(i + 1) % n].ab + 0.1);
          if (i === n - 1 && p <= 0) return null;
          const pt = (a) => [cx + RX * Math.cos(a), cy + RY * Math.sin(a)];
          const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
          const aE = a0 + (a1 - a0) * Math.max(p, 0.001);
          const [xe, ye] = pt(aE);
          const tang = Math.atan2(RY * Math.cos(aE), -RX * Math.sin(aE));
          const head = `${xe - 22 * Math.cos(tang - 0.5)},${ye - 22 * Math.sin(tang - 0.5)} ${xe},${ye} ${xe - 22 * Math.cos(tang + 0.5)},${ye - 22 * Math.sin(tang + 0.5)}`;
          return p > 0 ? (
            <g key={i}>
              <path d={`M${x0} ${y0} A${RX} ${RY} 0 0 1 ${xe} ${ye}`} fill="none" stroke={C.mute} strokeWidth={7} strokeLinecap="round" />
              {p > 0.85 && <polyline points={head} fill="none" stroke={C.mute} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          ) : null;
        })}
      </svg>
      <div style={{ position: "absolute", left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: 120, background: "#101012", border: `5px solid ${mf}`, boxShadow: `0 0 ${40 * pm}px ${mf}77`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 54, fontWeight: 900, textAlign: "center", lineHeight: 1.1, color: mf, opacity: Math.min(1, pm * 1.5), transform: `scale(${0.7 + 0.3 * pm})` }}>{mitte}</div>
      {knoten.map((k, i) => {
        const a = ang(i);
        const x = cx + RX * Math.cos(a) - nw / 2, y = cy + RY * Math.sin(a) - nh / 2;
        const an = i === aktiv;
        return (
          <Karte key={i} x={x} y={y} w={nw} h={nh} f={k.f ?? C.blue} ab={k.ab} r={26} glow={an ? 40 : 0} style={{ background: an ? (k.f ?? C.blue) + "44" : undefined }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
              <Ic name={k.icon} size={56} color={k.f ?? C.blue} sw={1.8} />
              <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{k.text}</div>
            </div>
          </Karte>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------- Streudiagramm (Punkte-Labor)
// pts: [[nx, ny, farbe, ab]] mit nx, ny in 0..1; grenze: Zeit, ab der die Entscheidungsflächen (links blau, rechts orange) erscheinen
export function Streu({ x, y, w, h, pts, grenze, falsch = [], falschAb = 0, probe, probeAb = 0, rand = 24 }) {
  const { t } = useCues();
  const g = grenze != null ? ease(t, grenze, grenze + 1.0) : 0;
  const px = (v) => x + rand + v * (w - 2 * rand), py = (v) => y + rand + v * (h - 2 * rand);
  const pr = probe ? sp(t, probeAb, 0.6) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 24, background: "#101012", border: "3px solid #2c2c2e", overflow: "hidden", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${50 * g}%`, height: "100%", background: C.blue + "26" }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: `${50 * g}%`, height: "100%", background: C.orange + "26" }} />
        {g > 0 && <div style={{ position: "absolute", left: "50%", top: 0, width: 4, height: `${100 * g}%`, background: "#ffffff66" }} />}
      </div>
      {pts.map(([nx, ny, col, ab], i) => {
        const p = sp(t, ab, 0.4);
        const f = falsch.includes(i) && t > falschAb;
        return p > 0 ? <div key={i} style={{ position: "absolute", left: px(nx) - 15, top: py(ny) - 15, width: 30, height: 30, borderRadius: 15, background: col, transform: `scale(${p})`, boxShadow: f ? `0 0 0 6px #101012, 0 0 0 10px ${C.red}` : `0 0 12px ${col}88` }} /> : null;
      })}
      {probe && pr > 0 && <div style={{ position: "absolute", left: px(probe[0]) - 26, top: py(probe[1]) - 26, width: 52, height: 52, borderRadius: 26, background: "#fff", border: `6px solid ${probe[2] ?? C.blue}`, transform: `scale(${pr})`, boxShadow: "0 0 24px #fff8" }} />}
    </>
  );
}

// Zufall mit fester Folge für Punktwolken
export const wolke = (n, seed, farbe, x0, x1, y0 = 0.08, y1 = 0.92, ab0 = 0, step = 0.12) => Array.from({ length: n }, (_, i) => {
  const r1 = Math.abs(Math.sin((i + seed) * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin((i + seed) * 78.233 + 1.7) * 24634.6345) % 1;
  return [x0 + r1 * (x1 - x0), y0 + r2 * (y1 - y0), farbe, ab0 + i * step];
});

// Kleines Netz (Eingabe, zwei Zwischenschichten, Ausgabe) mit laufenden Signalen
export function NetzBild({ x, y, w, h, f = C.blue, ab = 0, signal = true }) {
  const { t } = useCues();
  const cols = [2, 4, 4, 1];
  const cx = (c) => x + 60 + (c * (w - 120)) / (cols.length - 1);
  const cy = (c, i) => y + h / 2 + (i - (cols[c] - 1) / 2) * (h / 5.2);
  const p = sp(t, ab, 0.8);
  const lines = [];
  for (let c = 0; c < cols.length - 1; c++) for (let i = 0; i < cols[c]; i++) for (let j = 0; j < cols[c + 1]; j++) lines.push([cx(c), cy(c, i), cx(c + 1), cy(c + 1, j), c, i, j]);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none", opacity: p }}>
      {lines.map(([x0, y0, x1, y1, c, i, j], k) => {
        const u = signal ? ((t * 0.9 + c * 0.33 + (i + j) * 0.11) % 1) : 0;
        return (
          <g key={k}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={f} strokeOpacity={0.35} strokeWidth={3} />
            {signal && <circle cx={lerp(x0, x1, u)} cy={lerp(y0, y1, u)} r={5} fill={C.orange} opacity={0.9} />}
          </g>
        );
      })}
      {cols.map((n, c) => Array.from({ length: n }).map((_, i) => <circle key={c + "-" + i} cx={cx(c)} cy={cy(c, i)} r={24} fill="#101012" stroke={c === cols.length - 1 ? C.green : f} strokeWidth={6} />))}
    </svg>
  );
}

export { klemm };
