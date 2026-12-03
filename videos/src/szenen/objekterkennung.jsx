// Studio-Stil (docs/videos-stil-studio.md): echte Beispielfotos mit den echten Erkennungsrahmen (boxen-uc.json, YOLOX-tiny).
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Etikett, Bildkarte, Balken, R, NEUTRAL } from "../studio-r2a.jsx";
import { Foto, Quelle, Gross, boxenVon } from "../bausteine-uc.jsx";
import schwelleBild from "../img/studio/objekterkennung-schwelle.png";

const METRO = "baustelle-metro-pause.jpg", HAFEN = "logistik-hafenhof-container.jpg", HALLE = "baustelle-halle-montage.jpg";
const komma = (v, n = 2) => v.toFixed(n).replace(".", ",");
const FARBE = (b) => (b.c >= 0.7 ? C.green : b.c >= 0.5 ? C.orange : C.red);

// ---------- 1 Ein Blick reicht
const Blick = () => {
  const { t, cue, word, end } = useCues();
  const g = ease(t, 0.6, 1.8);
  const scan = ease(t, 2.0, 3.6);
  const n = lin(t, 3.6, 5.2) * 5;
  return (
    <Buehne titel="Ein Blick reicht" f={C.blue}
      kamera={[{ t: 0, x: 600, y: 590, s: 1.03 }, { t: cue(1) - 0.3, x: 1050, y: 590, s: 1.02, d: 1.4 }, NEUTRAL(cue(2) + 0.5, 1.4)]}
      fokus={[R(0.6, 110, 225, 1000, 750, C.blue), R(word(0, "wo etwas") - 0.1, 1160, 225, 650, 150, C.blue), R(word(0, "was es") - 0.1, 1160, 405, 650, 150, C.blue), R(cue(1), 1160, 585, 650, 150, C.green), R(cue(2), 1160, 765, 650, 150, C.orange)]} dim={0.35}>
      <Foto name={METRO} x={110} y={225} w={1000} h={750} n={n} labels={false} bw={5} rand={C.blue}>
        {() => (
          <>
            {Array.from({ length: 7 }).map((_, i) => <div key={"v" + i} style={{ position: "absolute", left: (i + 1) * 125, top: 0, width: 3, height: 750 * g, background: "#ffffff77" }} />)}
            {Array.from({ length: 5 }).map((_, i) => <div key={"h" + i} style={{ position: "absolute", top: (i + 1) * 125, left: 0, height: 3, width: 1000 * g, background: "#ffffff77" }} />)}
            {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: scan * 1000 - 4, top: 0, width: 8, height: 750, background: C.blue, boxShadow: `0 0 40px ${C.blue}` }} />}
          </>
        )}
      </Foto>
      <Quelle x={130} y={920} a={sp(t, 1, 0.5)} />
      <Etikett x={1160} y={225} w={650} h={150} ab={word(0, "wo etwas") - 0.2} f={C.blue} icon="target" t="Wo ist etwas?" size={48} />
      <Etikett x={1160} y={405} w={650} h={150} ab={word(0, "was es") - 0.2} f={C.blue} icon="search" t="Was ist es?" size={48} />
      <Etikett x={1160} y={585} w={650} h={150} ab={cue(1)} f={C.green} icon="zap" t="Schnell genug für Video" size={44} />
      <Etikett x={1160} y={765} w={650} h={150} ab={cue(2)} f={C.orange} icon="eye" t="YOLO-Familie" size={48} sub="You Only Look Once" />
    </Buehne>
  );
};

// ---------- 2 Rahmen, Klasse, Sicherheit
const Drei = () => {
  const { t, cue, word, end } = useCues();
  const n = Math.min(2, lin(t, 0.9, 1.5) + lin(t, word(0, "Konfidenz") - 0.5, word(0, "Konfidenz")));
  const gauge = ease(t, cue(1) - 0.4, cue(1) + 1.2);
  const KL = ["Person", "Auto", "Tasse", "Flasche", "Fahrrad", "Hund"];
  const tAcht = word(0, "achtzig");
  return (
    <Buehne titel="Rahmen, Klasse, Sicherheit" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: word(0, "eine von") - 0.2, x: 1260, y: 560, s: 1.03, d: 1.3 }]}
      fokus={[R(0.9, 110, 215, 900, 780, C.green), R(0.9, 1060, 215, 750, 150, C.blue, { aus: false }), R(tAcht - 0.5, 1060, 395, 750, 260, C.blue), R(word(0, "Konfidenz") - 0.1, 1060, 690, 750, 305, C.orange)]} dim={0.3}>
      <Foto name={METRO} x={110} y={215} w={900} h={780} zoom={3} fx={0.222} fy={0.52} n={n} sel={(b) => b.k === "person"} ls={34} bw={7} rand={C.green} farbe={() => C.green} />
      <Etikett x={1060} y={215} w={750} h={150} ab={0.8} f={C.blue} icon="box" t="1  Ein Rahmen" size={46} />
      <Karte x={1060} y={395} w={750} h={260} f={C.blue} ab={tAcht - 0.6}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 800 }}><Ic name="list" size={56} color={C.blue} sw={1.8} />2  Eine von 80 Klassen</div>
        <div style={{ position: "absolute", left: 30, top: 105, width: 700, display: "flex", flexWrap: "wrap", gap: 12 }}>
          {KL.map((k, i) => (
            <div key={k} style={{ fontSize: 34, fontWeight: 700, padding: "6px 20px", borderRadius: 999, border: `3px solid ${i === 0 ? C.green : C.line}`, background: i === 0 ? C.green + "33" : "#2c2c2e", color: i === 0 ? "#fff" : C.mute, opacity: sp(t, tAcht + i * 0.12, 0.4) }}>{k}</div>
          ))}
          <div style={{ fontSize: 34, fontWeight: 700, color: C.mute, padding: "6px 10px", opacity: sp(t, tAcht + 1.1, 0.4) }}>… bis 80</div>
        </div>
      </Karte>
      <Karte x={1060} y={690} w={750} h={305} f={C.orange} ab={word(0, "Konfidenz") - 0.6}>
        <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 800 }}><Ic name="target" size={56} color={C.orange} sw={1.8} />3  Konfidenz</div>
        <Balken x={36} y={130} w={678} h={64} p={0.86 * gauge} f={C.orange} />
        <div style={{ position: "absolute", left: 36, top: 205, fontSize: 34, fontWeight: 700, color: C.mute }}>0</div>
        <div style={{ position: "absolute", left: 600, top: 205, width: 114, textAlign: "right", fontSize: 34, fontWeight: 700, color: C.mute }}>1</div>
        <div style={{ position: "absolute", left: 36, top: 200, width: 678, textAlign: "center", fontSize: 48, fontWeight: 800, color: C.orange }}>
          <Zaehler von={0} bis={86} ab={cue(1) - 0.4} dauer={1.6} fmt={(v) => "0," + String(v).padStart(2, "0")} /> <span style={{ fontSize: 34, color: C.mute, fontWeight: 600 }}>so sicher ist sich das Netz</span>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Die Schwelle
const Schwelle = () => {
  const { t, cue, word, end } = useCues();
  const tN = word(1, "Niedrig"), tH = word(1, "Hoch");
  const thr = t < tN ? lerp(0.5, 0.3, ease(t, word(0, "Regler"), tN + 0.8)) : t < tH ? 0.3 : lerp(0.3, 0.8, ease(t, tH, tH + 2.0));
  const n = boxenVon(HAFEN, "0.3").filter((b) => b.c >= thr).length;
  const sx = 920, sw = 890;
  return (
    <Buehne titel="Die Schwelle" f={C.orange}
      kamera={[{ t: 0, x: 560, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1260, y: 600, s: 1.03, d: 1.4 }, NEUTRAL(cue(2), 1.4)]}
      fokus={[R(0.6, 110, 215, 760, 507, C.blue), R(word(0, "Regler"), 920, 225, 890, 100, C.orange), R(tN - 0.2, 920, 620, 890, 170, C.orange), R(tH - 0.2, 920, 810, 890, 170, C.blue), R(cue(2), 1370, 350, 440, 240, C.green)]} dim={0.3}>
      <Foto name={HAFEN} x={110} y={215} w={760} h={507} th="0.3" n={9} sel={(b) => b.c >= thr} labels={false} bw={7} farbe={FARBE} rand={C.blue} />
      <Quelle x={130} y={670} a={sp(t, 1, 0.5)} size={26} />
      <Gross x={110} y={760} w={760} h={235} wert={String(n)} label="Rahmen im Bild" f={n >= 3 ? C.orange : C.green} size={110} ic="box" a={sp(t, 0.6, 0.6)} />
      <Karte x={sx} y={225} w={sw} h={100} f={C.orange} ab={0.4} r={26}>
        <div style={{ position: "absolute", left: 28, top: 0, height: 100, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800 }}>Schwelle</div>
        <div style={{ position: "absolute", left: 250, top: 44, width: 470, height: 12, borderRadius: 6, background: "#48484a" }} />
        <div style={{ position: "absolute", left: 250, top: 44, width: 470 * thr, height: 12, borderRadius: 6, background: C.orange }} />
        <div style={{ position: "absolute", left: 250 + 470 * thr - 26, top: 24, width: 52, height: 52, borderRadius: 26, background: "#fff", boxShadow: `0 0 24px ${C.orange}` }} />
        <div style={{ position: "absolute", right: 28, top: 0, height: 100, display: "flex", alignItems: "center", fontSize: 44, fontWeight: 800, color: C.orange, fontVariantNumeric: "tabular-nums" }}>{komma(thr)}</div>
      </Karte>
      <Etikett x={sx} y={620} w={sw} h={170} ab={tN - 0.2} f={C.orange} icon="alert" t="Niedrig: mehr Funde, mehr Fehlalarme" size={42} />
      <Etikett x={sx} y={810} w={sw} h={170} ab={tH - 0.2} f={C.blue} icon="eye" t="Hoch: weniger Irrtum, aber Übersehenes" size={42} />
      <Etikett x={1370} y={350} w={440} h={240} ab={cue(2)} f={C.green} icon="scale" t="Abwägung bei jedem System" size={36} />
      <div style={{ position: "absolute", left: sx, top: 350, width: lerp(890, 430, ease(t, cue(2) - 0.5, cue(2) - 0.1)), height: 240, borderRadius: 30, border: `3px solid ${C.line}`, background: "#18181b", boxSizing: "border-box", padding: "20px 26px", opacity: sp(t, 0.8, 0.6), fontSize: 34, fontWeight: 600, color: C.mute, lineHeight: 1.3 }}>
        Zu sehen sind nur Rahmen ab der Schwelle.
        <div style={{ marginTop: 12 }}>{[["≥ 0,80", C.green], ["≥ 0,50", C.orange], ["≥ 0,30", C.red]].map(([l, f]) => <span key={l} style={{ display: "inline-block", marginRight: 14, color: f, fontWeight: 800 }}>{l}</span>)}</div>
      </div>
    </Buehne>
  );
};

// ---------- 4 Doppelte Rahmen
const Doppelt = () => {
  const { t, cue, word, end } = useCues();
  const d1 = sp(t, word(0, "mehrfach") - 0.8, 0.6), d2 = sp(t, word(0, "mehrfach") - 0.2, 0.6);
  const weg = ease(t, word(1, "sichersten") - 0.2, word(1, "sichersten") + 1.0);
  const DUP = [[553, 83, 387, 460, 0.62, C.red, d1], [601, 45, 363, 488, 0.71, C.orange, d2]];
  return (
    <Buehne titel="Doppelte Rahmen" f={C.orange}
      kamera={[{ t: 0, x: 600, y: 580, s: 1.03 }, { t: cue(1) - 0.3, x: 1060, y: 580, s: 1.03, d: 1.4 }]}
      fokus={[R(0.6, 110, 215, 1000, 667, C.orange), R(cue(1) - 0.2, 1160, 650, 650, 345, C.green)]} dim={0.3}>
      <Foto name={HAFEN} x={110} y={215} w={1000} h={667} th="0.3" n={sp(t, 0.6, 0.6)} sel={(b) => b.k === "truck" && b.c > 0.8} ls={32} bw={7} farbe={() => C.green} rand={C.orange}>
        {({ s, m }) => DUP.map(([bx, by, bw, bh, c, f, a], i) => {
          const [px, py] = m(bx, by);
          const o = a * (1 - weg);
          if (o <= 0.01) return null;
          return (
            <div key={i} style={{ position: "absolute", left: px, top: py, width: bw * s, height: bh * s, border: `6px dashed ${f}`, borderRadius: 8, boxSizing: "border-box", opacity: o, transform: `scale(${lerp(1, 0.94, weg)})` }}>
              <div style={{ position: "absolute", left: -4, bottom: -50, fontSize: 30, fontWeight: 700, color: "#fff", background: f, borderRadius: 6, padding: "2px 10px" }}>Lastwagen {Math.round(c * 100)} %</div>
            </div>
          );
        })}
      </Foto>
      <div style={{ position: "absolute", left: 130, top: 840, fontSize: 28, fontWeight: 700, color: "#fff", background: "#000000cc", border: "2px solid #98989d", borderRadius: 10, padding: "2px 14px", opacity: sp(t, 1, 0.5) }}>Aufräumen als Schema</div>
      <Quelle x={110} y={910} a={sp(t, 1, 0.5)} />
      <Etikett x={1160} y={215} w={650} h={190} ab={0.9} f={C.orange} icon="copy" t="Ein Lastwagen, drei Rahmen" size={44} />
      <Etikett x={1160} y={435} w={650} h={190} ab={cue(1)} f={C.green} icon="check" t="Nur der sicherste bleibt" size={44} />
      <Karte x={1160} y={650} w={650} h={345} f={C.blue} ab={cue(1) - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 36, fontWeight: 700, color: C.mute }}>Sicherheit der Rahmen</div>
        {[[0.81, C.green, 0], [0.71, C.orange, 1], [0.62, C.red, 2]].map(([v, f, i]) => (
          <div key={i} style={{ opacity: i > 0 ? 1 - 0.75 * weg : 1 }}>
            <Balken x={30} y={80 + i * 85} w={590} h={64} p={v * ease(t, cue(1) - 0.2 + i * 0.15, cue(1) + 0.7 + i * 0.15)} f={f} label={komma(v)} size={34} />
            {i > 0 && weg > 0.3 && <div style={{ position: "absolute", left: 40, top: 80 + i * 85 + 30, width: 570 * ease(t, word(1, "wirft") - 0.1, word(1, "wirft") + 0.6), height: 6, background: C.red, borderRadius: 3 }} />}
          </div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Wo die Zeit bleibt
const Zeit = () => {
  const { t, cue, word, end } = useCues();
  const P = [["Holen", 0.12, C.mute], ["Erkennen", 0.68, C.blue], ["Zeichnen", 0.2, C.green]];
  const w = ease(t, 0.5, 2.0);
  const thr = 0.5 + 0.35 * (0.5 - 0.5 * Math.cos(Math.max(0, t - cue(1)) * 0.9));
  let x0 = 0;
  return (
    <Buehne titel="Wo die Zeit bleibt" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 640, s: 1.03, d: 1.4 }]}
      fokus={[R(0.6, 110, 215, 1700, 190, C.blue), R(word(0, "Erkennen") - 0.2, 110 + 0.12 * 1640 + 30, 270, 0.68 * 1640 - 10, 100, C.blue), R(cue(1), 110, 430, 1700, 565, C.green)]} dim={0.3}>
      <Karte x={110} y={215} w={1700} h={190} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 14, fontSize: 34, fontWeight: 700, color: C.mute }}>Zeit für ein Bild (Schema, nicht gemessen)</div>
        {P.map(([n, f, c]) => {
          const l = 30 + x0 * 1640; x0 += f;
          return <div key={n} style={{ position: "absolute", left: l, top: 70, width: Math.max(0, f * 1640 * w - 8), height: 100, borderRadius: 18, background: c + "55", border: `4px solid ${c}`, boxSizing: "border-box", overflow: "hidden", whiteSpace: "nowrap", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{w > 0.9 ? n : ""}</div>;
        })}
      </Karte>
      <Foto name={HALLE} x={110} y={430} w={560} h={565} th="0.3" n={40} sel={(b) => b.c >= thr} labels={false} bw={5} farbe={FARBE} rand={C.blue} a={sp(t, 0.9, 0.6)} />
      <div style={{ position: "absolute", left: 130, top: 940, fontSize: 28, fontWeight: 700, color: "#fff", background: "#000000cc", border: "2px solid #98989d", borderRadius: 10, padding: "2px 14px", opacity: sp(t, 1, 0.5) }}>Schwelle {komma(thr)}</div>
      <Etikett x={720} y={430} w={1090} h={150} ab={word(0, "Erkennen")} f={C.blue} icon="clock" t="Erkennen braucht die meiste Zeit" size={46} />
      <Bildkarte src={schwelleBild} W={1696} H={200} x={720} y={610} w={1090} h={129} ab={cue(1) - 0.6} f={C.orange} r={20} />
      <Etikett x={720} y={770} w={1090} h={225} ab={cue(1)} f={C.green} icon="edit" t="Probier verschiedene Schwellen aus" size={44} sub="Beobachte, wie sich die Rahmen und die Zeit ändern." />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ein-blick-reicht": Blick, "rahmen-klasse-sicherheit": Drei, "die-schwelle": Schwelle, "doppelte-rahmen": Doppelt, "wo-die-zeit-bleibt": Zeit,
};
