// Studio-Stil (docs/videos-stil-studio.md): Skelett mit den 33 Punkten (Topologie von MediaPipe Pose), Kniewinkel, Zähler mit zwei Schwellen.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Etikett, R, NEUTRAL } from "../studio-r1.jsx";
import { Skelett, Silhouette, Bein, beinPunkte, POSE, POSE_VERB, winkel, posePt } from "../studio-r3b.jsx";

const dez = (v, n = 2) => v.toFixed(n).replace(".", ",");
const pr = (k) => `(${dez(POSE[k][0] / 400)} | ${dez(POSE[k][1] / 900)})`;

// ---------- 1 Ein Strichmännchen aus Zahlen
const Strich = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const SK = { x: 285, y: 250, s: 700 };
  const n = Math.round(33 * ease(t, 0.9, c1 - 0.4));
  const ZEILEN = [["Nase", 0], ["Linke Schulter", 11], ["Linker Ellbogen", 13], ["Linkes Handgelenk", 15], ["Linke Hüfte", 23], ["Linkes Knie", 25], ["Linker Knöchel", 27]];
  const rt = (i) => c1 + 0.2 + i * 0.5;
  const aktiv = ZEILEN.reduce((a, z, i) => (t >= rt(i) ? i : a), -1);
  const ring = aktiv >= 0 && t < c2 ? posePt(ZEILEN[aktiv][1], SK.x, SK.y, SK.s) : null;
  const winkelDaten = [["Ellbogen", 11, 13, 15], ["Hüfte", 11, 23, 25], ["Knie", 23, 25, 27]].map(([nm, a, b, c]) => [nm, b, winkel(POSE[a], POSE[b], POSE[c])]);
  return (
    <Buehne titel="Ein Strichmännchen aus Zahlen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 600, s: 1.04 }, { t: c1 - 0.2, x: 1100, y: 600, s: 1.03 }, { t: c2 - 0.1, x: 700, y: 620, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.6, 110, 205, 640, 790, C.green), R(c1 + 0.1, 800, 205, 1010, 580, C.blue), R(word(1, "Schätzung") - 0.1, 800, 815, 1010, 180, C.orange), R(c2, 110, 205, 640, 790, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={640} h={790} f={C.green} ab={0.2} />
      <Silhouette x={SK.x} y={SK.y} s={SK.s} a={0.1 + 0.1 * ease(t, 0.5, 1.2)} />
      <Skelett x={SK.x} y={SK.y} s={SK.s} n={n} f={C.green} />
      <div style={{ position: "absolute", left: 136, top: 222, fontSize: 90, fontWeight: 900, color: C.green, lineHeight: 1 }}><Zaehler bis={33} ab={0.9} dauer={c1 - 1.3} /></div>
      <div style={{ position: "absolute", left: 140, top: 322, fontSize: 36, fontWeight: 700, color: C.mute, opacity: sp(t, 1.0, 0.5) }}>Punkte</div>
      {ring && <div style={{ position: "absolute", left: ring[0] - 30, top: ring[1] - 30, width: 60, height: 60, borderRadius: 30, border: `5px solid ${C.blue}`, boxShadow: `0 0 24px ${C.blue}`, transform: `scale(${1 + 0.15 * Math.sin(t * 9)})` }} />}
      {winkelDaten.map(([nm, k, w], i) => {
        const p = posePt(k, SK.x, SK.y, SK.s);
        const at = c2 + 0.2 + i * 0.5;
        const side = i === 0 ? 70 : i === 1 ? -230 : 70;
        return (
          <div key={nm} style={{ position: "absolute", left: p[0] + side, top: p[1] - 34, padding: "4px 18px", borderRadius: 22, background: "#101012ee", border: `3px solid ${C.orange}`, fontSize: 38, fontWeight: 800, color: C.orange, opacity: sp(t, at, 0.5), transform: `scale(${0.8 + 0.2 * sp(t, at, 0.5)})`, whiteSpace: "nowrap" }}>{dez(w, 0)}°</div>
        );
      })}
      <Karte x={800} y={205} w={1010} h={580} f={C.blue} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 18, display: "flex", fontSize: 30, fontWeight: 700, color: C.mute, gap: 0 }}>
          <div style={{ width: 80 }}>Nr.</div><div style={{ width: 380 }}>Punkt</div><div>Zahlenpaar (x | y) im Bild</div>
        </div>
        {ZEILEN.map(([nm, k], i) => {
          const on = sp(t, rt(i), 0.4), act = i === aktiv && t < c2;
          return (
            <div key={nm} style={{ position: "absolute", left: 24, top: 66 + i * 64, width: 962, height: 56, borderRadius: 16, background: act ? C.blue + "33" : "#1c1c1f", border: `2px solid ${act ? C.blue : "#2c2c2e"}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 38, fontWeight: 700, opacity: on, transform: `translateX(${(1 - on) * 40}px)` }}>
              <div style={{ width: 80, color: C.blue }}>{k}</div><div style={{ width: 380 }}>{nm}</div><div style={{ fontVariantNumeric: "tabular-nums", color: act ? "#fff" : C.mute }}>{pr(k)}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 36, bottom: 12, fontSize: 28, fontWeight: 600, color: C.mute, opacity: sp(t, rt(6) + 0.5, 0.5) }}>und 26 weitere Punkte bis zu den Fußspitzen</div>
      </Karte>
      <div style={{ position: "absolute", left: 800, top: 815, width: 1010, height: 180, opacity: Math.min(sp(t, 1.0, 0.6), 1 - ease(t, word(1, "Das ist eine") - 0.5, word(1, "Das ist eine") - 0.1)) }}>
        {[["Gesicht", "11 Punkte", C.blue, 0], ["Arme und Hände", "12 Punkte", C.orange, 1], ["Hüfte und Beine", "10 Punkte", C.green, 2]].map(([n, v, f, i]) => (
          <div key={n} style={{ position: "absolute", left: i * 340, top: 0, width: 320, height: 180, borderRadius: 26, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", padding: "12px 20px", opacity: sp(t, 1.4 + i * 0.6, 0.5) }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: f, lineHeight: 1.1 }}>{n}</div><div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{v.split(" ")[0]}</div><div style={{ fontSize: 26, fontWeight: 600, color: C.mute }}>Punkte</div>
          </div>
        ))}
      </div>
      <Etikett x={800} y={815} w={1010} h={180} ab={word(1, "Das ist eine") - 0.2} f={C.orange} icon="scale" t="Eine Schätzung, keine Diagnose" size={50} sub="Das Modell rät die Lage jedes Punkts" />
    </Buehne>
  );
};

// ---------- 2 Drei Punkte, ein Winkel
const Drei = () => {
  const { t, cue, word, dur } = useCues();
  const w180 = word(0, "180 Grad"), w90 = word(0, "90 Grad"), c1 = cue(1);
  const th = lerp(lerp(150, 180, ease(t, 0.4, w180 + 0.2)), 90, ease(t, w90 + 0.1, w90 + 1.5));
  const OX = 430, OY = 940;
  const B = beinPunkte(th);
  const lab = (q, txt, at, dx, dy) => (
    <div style={{ position: "absolute", left: OX + q[0] + dx, top: OY + q[1] + dy, fontSize: 40, fontWeight: 800, opacity: sp(t, at, 0.5), whiteSpace: "nowrap", textShadow: "0 2px 8px #000" }}>{txt}</div>
  );
  const kar = [["Ellbogen", "Schulter, Ellbogen, Handgelenk", 11, 13, 15, C.blue], ["Hüfte", "Schulter, Hüfte, Knie", 11, 23, 25, C.green]];
  return (
    <Buehne titel="Drei Punkte, ein Winkel" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 620, s: 1.04 }, { t: w90 - 0.3, x: 900, y: 620, s: 1.03 }, { t: c1 - 0.1, x: 1150, y: 640, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 880, 790, C.green), R(w180 - 0.1, 1040, 205, 770, 200, C.green), R(w90 - 0.1, 1040, 425, 770, 200, C.orange), R(c1, 1040, 645, 770, 350, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={880} h={790} f={C.green} ab={0.2} />
      <Bein ox={OX} oy={OY} th={th} />
      {lab(B.H, "Hüfte", 0.8, -30, -66)}
      {lab(B.K, "Knie", 1.1, 80, 30)}
      {lab(B.A, "Knöchel", 1.4, -230, -10)}
      <Karte x={1040} y={205} w={770} h={200} f={C.green} ab={w180 - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: C.green, minWidth: 250 }}>180°</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>gestreckt</div>
        </div>
      </Karte>
      <Karte x={1040} y={425} w={770} h={200} f={C.orange} ab={w90 - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: C.orange, minWidth: 250 }}>90°</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>rechter Winkel</div>
          <svg width={110} height={110} viewBox="0 0 110 110"><path d="M20 10 V90 H100" fill="none" stroke={C.orange} strokeWidth={9} strokeLinecap="round" /><rect x="20" y="64" width="26" height="26" fill="none" stroke={C.orange} strokeWidth={5} /></svg>
        </div>
      </Karte>
      {kar.map(([nm, drei, a, b, c, f], i) => {
        const at = c1 + 0.1 + i * 0.9;
        const w = winkel(POSE[a], POSE[b], POSE[c]);
        return (
          <Karte key={nm} x={1040} y={645 + i * 185} w={770} h={165} f={f} ab={at - 0.2} r={26}>
            <div style={{ position: "absolute", left: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 28, right: 30 }}>
              <svg width={110} height={110} viewBox="0 0 110 110" style={{ flex: "none" }}>
                <polyline points={i === 0 ? "20,10 45,60 35,100" : "30,10 60,60 90,100"} fill="none" stroke={f} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                {(i === 0 ? [[20, 10], [45, 60], [35, 100]] : [[30, 10], [60, 60], [90, 100]]).map(([x, y], k) => <circle key={k} cx={x} cy={y} r={9} fill="#101012" stroke={k === 1 ? C.orange : f} strokeWidth={5} />)}
              </svg>
              <div style={{ flex: 1 }}><div style={{ fontSize: 46, fontWeight: 800 }}>{nm}</div><div style={{ fontSize: 32, fontWeight: 500, color: C.mute }}>{drei}</div></div>
              <div style={{ fontSize: 56, fontWeight: 900, color: f, fontVariantNumeric: "tabular-nums" }}>{Math.round(w)}°</div>
            </div>
          </Karte>
        );
      })}
    </Buehne>
  );
};

// ---------- 3 Zähler mit zwei Schwellen
const PER = 2.8;
const kniewinkel = (tt) => {
  if (tt < 0) return 175;
  const u = tt % PER;
  if (u < 1.2) return lerp(175, 92, (1 - Math.cos((u / 1.2) * Math.PI)) / 2);
  if (u < 1.5) return 92;
  if (u < 2.7) return lerp(92, 175, (1 - Math.cos(((u - 1.5) / 1.2) * Math.PI)) / 2);
  return 175;
};
const Zaehlen = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), t0 = c1 - 0.2, ws = word(0, "zwei Schwellen");
  const th = kniewinkel(t - t0);
  // Zustand und Zählung mit Hysterese
  let unten = false, zahl = 0;
  const marken = [];
  for (let u = t0; u <= t; u += 0.04) {
    const a = kniewinkel(u - t0);
    if (!unten && a < 110) unten = true;
    else if (unten && a > 160) { unten = false; zahl++; marken.push(u); }
  }
  const GX = 850, GY = 255, GW = 920, GH = 440, T0 = 190, T1 = 70;
  const yv = (a) => GY + ((T0 - a) / (T0 - T1)) * GH;
  const fenster = 8, tsc = Math.max(0, t - t0 - fenster + 0.5);
  const pts = [];
  for (let u = Math.max(t0, t0 + tsc); u <= t; u += 0.05) pts.push([GX + ((u - t0 - tsc) / fenster) * GW, yv(kniewinkel(u - t0))]);
  const schw = ease(t, ws, ws + 0.8);
  return (
    <Buehne titel="Zähler mit zwei Schwellen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 1000, y: 540, s: 1.03 }, { t: c1 - 0.2, x: 800, y: 620, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 800, 205, 1010, 560, C.green), R(c1, 110, 205, 640, 790, C.green), R(c1 + 2.5, 800, 800, 1010, 195, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={640} h={790} f={C.green} ab={0.2} />
      <Bein ox={300} oy={940} th={th} zahl />
      <Karte x={800} y={205} w={1010} h={560} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Kniewinkel über die Zeit</div>
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        {[[160, "obere Schwelle: 160°", C.green], [110, "untere Schwelle: 110°", C.orange]].map(([a, txt, f], i) => (
          <g key={a} opacity={schw}>
            <line x1={GX} y1={yv(a)} x2={GX + GW * schw} y2={yv(a)} stroke={f} strokeWidth={5} strokeDasharray="18 12" />
            <text x={GX + 12} y={yv(a) - 12} fontSize={34} fontWeight={800} fill={f} fontFamily="inherit">{txt}</text>
          </g>
        ))}
        {pts.length > 1 && <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={C.blue} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${C.blue})` }} />}
        {pts.length > 1 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={13} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${C.blue})` }} />}
      </svg>
      {marken.map((u, i) => <Ton key={i} name="erfolg" at={u} gain={0.8} />)}
      <Karte x={800} y={800} w={1010} h={195} f={C.orange} ab={ws - 0.3} glow={marken.length && t - marken[marken.length - 1] < 0.4 ? 40 : 0}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 40 }}>
          <div style={{ fontSize: 140, fontWeight: 900, color: C.orange, fontVariantNumeric: "tabular-nums", minWidth: 150, transform: `scale(${1 + 0.2 * Math.max(0, 1 - (marken.length ? t - marken[marken.length - 1] : 9) / 0.35)})` }}>{zahl}</div>
          <div><div style={{ fontSize: 50, fontWeight: 800 }}>Kniebeugen</div><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>Zustand: {unten ? "unten, wartet aufs Aufrichten" : "oben, bereit"}</div></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Wo es danebenliegt
const Daneben = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wb = word(0, "Verdeckte");
  const SK = { x: 255, y: 250, s: 700 };
  const bar = ease(t, wb - 0.2, wb + 0.8);
  const blass = t > wb + 0.5 ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] : [];
  const yb = posePt(13, SK.x, SK.y, SK.s)[1];
  const kopf = 70 * ease(t, c2 + 0.3, c2 + 1.4);
  return (
    <Buehne titel="Wo es danebenliegt" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 600, s: 1.04 }, { t: wb + 1.5, x: 1100, y: 480, s: 1.03 }, { t: c2 - 0.1, x: 1330, y: 700, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 700, 790, C.red), R(wb + 1.4, 850, 205, 960, 330, C.orange), R(c1, 850, 205, 960, 330, C.red), R(c2, 850, 565, 960, 430, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={700} h={790} f={C.red} ab={0.2} />
      <Silhouette x={SK.x} y={SK.y} s={SK.s} a={0.14} />
      <Skelett x={SK.x} y={SK.y} s={SK.s} n={33} f={C.green} blass={blass} />
      <div style={{ position: "absolute", left: posePt(14, SK.x, SK.y, SK.s)[0] - 130 + 130 * (1 - bar), top: yb - 24, width: 640 * bar * 0.0 + 600, height: 38, borderRadius: 19, background: "linear-gradient(#8e8e93, #48484a)", border: "3px solid #c7c7cc", opacity: bar, transform: `translateX(${(1 - bar) * -300}px)`, boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: -26, top: -40, width: 30, height: 116, borderRadius: 8, background: "#48484a", border: "3px solid #c7c7cc" }} />
        <div style={{ position: "absolute", right: -26, top: -40, width: 30, height: 116, borderRadius: 8, background: "#48484a", border: "3px solid #c7c7cc" }} />
      </div>
      {blass.length > 0 && [13, 14, 15, 16].map((k, i) => { const p = posePt(k, SK.x, SK.y, SK.s); return <div key={k} style={{ position: "absolute", left: p[0] - 14, top: p[1] + 26 + (i % 2) * 36, fontSize: 44, fontWeight: 900, color: C.orange, opacity: sp(t, wb + 0.8 + i * 0.15, 0.4) }}>?</div>; })}
      <Karte x={850} y={205} w={960} h={330} f={C.orange} ab={wb - 0.5}>
        <div style={{ position: "absolute", left: 40, top: 28, display: "flex", alignItems: "center", gap: 24, fontSize: 40, fontWeight: 700 }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: "#101012", border: `5px solid ${C.green}` }} />Punkt sichtbar: sicher
        </div>
        <div style={{ position: "absolute", left: 40, top: 112, display: "flex", alignItems: "center", gap: 24, fontSize: 40, fontWeight: 700, opacity: sp(t, wb + 0.6, 0.5) }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: "#2a2a2c", border: "4px dashed #ffffff77" }} />Punkt verdeckt: blass, <span style={{ color: C.orange }}>geraten</span>
        </div>
        <div style={{ position: "absolute", left: 40, top: 212, display: "flex", alignItems: "center", gap: 24, fontSize: 52, fontWeight: 800, opacity: sp(t, c1, 0.5) }}>
          <Ic name="help" size={70} color={C.red} sw={1.7} /><Marker ab={word(1, "Vermutung") - 0.2} bis={word(1, "Vermutung") + 0.9} f={C.red}>Wer folgt, folgt einer Vermutung</Marker>
        </div>
      </Karte>
      <Karte x={850} y={565} w={470} h={430} f={C.blue} ab={c2 - 0.5}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 40, fontWeight: 800, color: C.blue }}>Von der Seite</div>
        <svg style={{ position: "absolute", left: 0, top: 70, width: 470, height: 360 }} viewBox="0 0 470 360">
          <line x1="190" y1="40" x2="190" y2="340" stroke="#ffffff33" strokeWidth="3" strokeDasharray="8 8" />
          <polyline points={`${190 + kopf},70 190,150 190,270 190,340`} fill="none" stroke={C.green} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          {[[190 + kopf, 70], [190, 150], [190, 270], [190, 340]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill="#101012" stroke={i === 0 ? C.orange : C.green} strokeWidth={5} />)}
          <line x1="190" y1="42" x2={190 + kopf} y2="42" stroke={C.orange} strokeWidth="6" />
          <text x="190" y="30" fontSize="30" fontWeight="800" fill={C.orange} fontFamily="inherit" opacity={sp(t, c2 + 1.2, 0.5)}>Kopf steht vor</text>
        </svg>
      </Karte>
      <Karte x={1340} y={565} w={470} h={430} f={C.mute} ab={c2 + 0.6}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 40, fontWeight: 800, color: C.mute }}>Von vorn</div>
        <svg style={{ position: "absolute", left: 0, top: 70, width: 470, height: 360 }} viewBox="0 0 470 360">
          <polyline points="235,70 235,150 235,270 235,340" fill="none" stroke={C.green} strokeWidth="9" strokeLinecap="round" />
          {[[235, 70], [235, 150], [235, 270], [235, 340]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill="#101012" stroke={C.green} strokeWidth={5} />)}
        </svg>
        <div style={{ position: "absolute", left: 30, bottom: 22, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, word(2, "Tiefe") - 0.3, 0.5) }}>Dem Bild fehlt die Tiefe</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Kein Gesicht, trotzdem persönlich
const Gang = () => {
  const { t, cue, word, dur } = useCues();
  const wg = word(0, "Haltung und Gang"), c1 = cue(1);
  const SK = { x: 245, y: 290, s: 640 };
  const GX = 760, GW = 440;
  const p = ease(t, wg - 0.2, wg + 2.2);
  const spur = (ph, amp) => Array.from({ length: Math.round(90 * p) + 1 }, (_, i) => `${GX + (i / 90) * GW},${620 + Math.sin(i * 0.42 + ph) * amp + Math.sin(i * 0.11) * 18}`).join(" ");
  const verb = ease(t, wg + 2.0, wg + 2.9);
  const gesicht = POSE_VERB.filter(([a, b]) => a > 10 && b > 10);
  return (
    <Buehne titel="Kein Gesicht, trotzdem persönlich" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 600, s: 1.04 }, { t: wg - 0.2, x: 1000, y: 600, s: 1.03 }, { t: c1 - 0.1, x: 1350, y: 700, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 590, 790, C.green), R(wg - 0.1, 740, 205, 520, 790, C.orange), R(wg + 2.0, 1300, 205, 510, 560, C.red), R(c1, 1300, 795, 510, 200, C.red)]} dim={0.4}>
      <Karte x={110} y={205} w={590} h={790} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.green }}>Skelett</div>
      </Karte>
      <Skelett x={SK.x} y={SK.y} s={SK.s} n={33} f={C.green} verb={gesicht} nur={Array.from({ length: 23 }, (_, i) => i + 11)} />
      <div style={{ position: "absolute", left: SK.x + 200 * (SK.s / 900) - 52, top: SK.y + 30, width: 104, height: 112, borderRadius: 52, border: "4px dashed #ffffff44", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="eyeOff" size={56} color="#ffffff77" sw={1.6} /></div>
      <div style={{ position: "absolute", left: 150, top: 940, fontSize: 30, fontWeight: 600, color: C.mute, width: 500, opacity: sp(t, 0.8, 0.5) }}>kein Gesicht im Bild</div>
      <Karte x={740} y={205} w={520} h={790} f={C.orange} ab={wg - 0.5}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.orange }}>Gangspur</div>
        <div style={{ position: "absolute", left: 36, top: 76, fontSize: 28, fontWeight: 600, color: C.mute }}>Knöchel links und rechts über die Zeit</div>
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        <polyline points={spur(0, 90)} fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${C.orange})` }} />
        <polyline points={spur(2.4, 90)} fill="none" stroke={C.blue} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${C.blue})` }} />
        <line x1={1205} y1={620} x2={lerp(1205, 1330, verb)} y2={lerp(620, 520, verb)} stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 16" opacity={verb > 0 ? 1 : 0} />
      </svg>
      <Karte x={1300} y={205} w={510} h={560} f={C.red} ab={wg + 1.6}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.red }}>Eine Person</div>
        <div style={{ position: "absolute", left: 190, top: 60, width: 130, height: 130, borderRadius: 65, opacity: 0 }} />
        <div style={{ position: "absolute", right: 30, top: 24, fontSize: 80, fontWeight: 900, color: C.red, opacity: sp(t, wg + 2.6, 0.5) }}>?</div>
      </Karte>
      <div style={{ opacity: sp(t, wg + 1.8, 0.6) }}><Silhouette x={1300 + 105} y={270} s={470} a={0.4} f="#ffffff" /></div>
      <Karte x={1300} y={795} w={510} h={200} f={C.red} ab={c1 - 0.3} r={26}>
        <div style={{ position: "absolute", left: 30, top: 0, bottom: 0, right: 30, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
          <div style={{ fontSize: 38, fontWeight: 800 }}><Marker ab={word(1, "nicht anonym") - 0.1} bis={word(1, "nicht anonym") + 1.0} f={C.red}>Nicht anonym</Marker></div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, opacity: sp(t, word(1, "Frag darum"), 0.5) }}><Ic name="help" size={46} color={C.orange} sw={1.7} />Wer wertet das aus, und wozu?</div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ein-strichmaennchen-aus-zahlen": Strich, "drei-punkte-ein-winkel": Drei, "zaehler-mit-zwei-schwellen": Zaehlen, "wo-es-danebenliegt": Daneben, "kein-gesicht-trotzdem-persoenlich": Gang,
};
