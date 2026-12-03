// Studio-Stil (docs/videos-stil-studio.md): KI-Bild eines glänzenden Teils, gezeichnete Labor-Beispiele, Fließband, Taktbalken, Waage.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil } from "../studio-r1.jsx";
import { Streich, Chip } from "../studio-r2b.jsx";
import bildGlanz from "../img/studio/kamera-grenzen-glanz.jpg";
import gut1 from "../img/uc/fertigung-sichtpruefung-gut-01.jpg";
import aus1 from "../img/uc/fertigung-sichtpruefung-ausschuss-01.jpg";
import aus2 from "../img/uc/fertigung-sichtpruefung-ausschuss-02.jpg";

const Scheibe = ({ src, x, y, w, ab, f = C.mute }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.5);
  return <img src={src} style={{ position: "absolute", left: x, top: y, width: w, height: (w * 3) / 4, borderRadius: 18, border: `3px solid ${f}`, boxSizing: "border-box", opacity: p, transform: `scale(${0.9 + 0.1 * p})`, objectFit: "cover" }} />;
};

// ---------- 1 Wo die Kamera scheitert
const Scheitert = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const tl = word(0, "Licht");
  const dunkel = ease(t, tl, tl + 0.9) * (1 - ease(t, tl + 1.8, tl + 2.8)) * 0.5;
  return (
    <Buehne titel="Wo die Kamera scheitert" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 540, y: 520, s: 1.04 }, { t: t1 - 0.3, x: 1360, y: 520, s: 1.04, d: 1.4 }, { t: t2 - 0.3, x: 960, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 4.5, 1.4)]}
      fokus={[R(word(0, "glänzen") - 0.2, 110, 205, 860, 645, C.orange), R(t1, 1010, 530, 800, 320, C.blue), R(t2, 110, 880, 1700, 115, C.green)]} dim={0.3}>
      <Bild x={110} y={205} w={860} h={645} src={bildGlanz} ratio={1400 / 1050} ab={0.3} f={C.orange} tag="KI-Bild">
        {({ px }) => {
          const [gx, gy] = px(0.62, 0.22), [fx, fy] = px(0.86, 0.5);
          const a = sp(t, word(0, "spiegeln"), 0.5), b = sp(t, word(0, "Fehler"), 0.5);
          return (
            <>
              <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dunkel})` }} />
              <div style={{ position: "absolute", left: gx - 90, top: gy - 90, width: 180, height: 180, borderRadius: "50%", border: `5px solid ${C.orange}`, boxShadow: `0 0 26px ${C.orange}`, opacity: a }} />
              <div style={{ position: "absolute", left: gx + 95, top: gy - 20, fontSize: 32, fontWeight: 800, color: "#000", background: C.orange, borderRadius: 10, padding: "0 12px", opacity: a }}>Spiegelung</div>
              <div style={{ position: "absolute", left: fx - 70, top: fy - 70, width: 140, height: 140, borderRadius: "50%", border: `5px solid ${C.red}`, boxShadow: `0 0 26px ${C.red}`, opacity: b }} />
              <div style={{ position: "absolute", left: fx - 250, top: fy + 78, fontSize: 32, fontWeight: 800, color: "#fff", background: C.red, borderRadius: 10, padding: "0 12px", opacity: b }}>Fehler an beliebiger Stelle</div>
              <div style={{ position: "absolute", left: 24, top: 22, display: "flex", alignItems: "center", gap: 12, padding: "6px 18px", borderRadius: 30, background: "#000000b0", fontSize: 32, fontWeight: 800, color: C.orange, opacity: sp(t, tl - 0.2, 0.4) }}><Ic name="sun" size={40} color={C.orange} sw={2} />{dunkel > 0.1 ? "anderes Licht" : "Licht"}</div>
            </>
          );
        }}
      </Bild>
      <Karte x={1010} y={205} w={800} h={300} f={C.mute} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 38, fontWeight: 800, color: C.mute }}>Im Labor: gezeichnete Teile</div>
        <Scheibe src={gut1} x={30} y={90} w={228} ab={1.4} f={C.green} />
        <Scheibe src={aus1} x={286} y={90} w={228} ab={1.7} f={C.red} />
        <Scheibe src={aus2} x={542} y={90} w={228} ab={2.0} f={C.red} />
        <div style={{ position: "absolute", left: 30, top: 270, fontSize: 28, fontWeight: 600, color: C.mute, opacity: 0 }} />
      </Karte>
      <Karte x={1010} y={530} w={800} h={320} f={C.blue} ab={1.4}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="target" size={56} color={C.blue} sw={1.8} ab={t1} />Ein Pilot zeigt es</div>
        {[["Ihre Teile", t1 + 0.6], ["Ihr Licht", t1 + 1.3], ["Ihr Platz", t1 + 2.0]].map(([n, at], i) => (
          <div key={n} style={{ position: "absolute", left: 30, top: 100 + i * 74, width: 740, height: 62, display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700, opacity: 0.3 + 0.7 * sp(t, at - 0.2, 0.4) }}>
            <ZeichenSymbol name="check" size={50} color={C.blue} sw={2.6} ab={at} dauer={0.5} />{n}
          </div>
        ))}
      </Karte>
      <Etikett x={110} y={880} w={1700} h={115} ab={t2} f={C.green} icon="info" t="Die Beispiele im Labor sind gezeichnet. Echte Teile sind schwieriger." size={42} />
    </Buehne>
  );
};

// ---------- 2 Wer haftet?
const Haftet = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const Q = [["shield", "Versicherung", word(1, "Versicherung")], ["factory", "Hersteller", word(1, "Hersteller")], ["user", "Kunden", word(1, "Kunden")], ["paper", "Vertrag", word(0, "Vertrag")]];
  const tf = word(0, "Fehlteil");
  const teil = (i) => { const x = ((t * 190 + i * 300) % 1800) - 100; return x; };
  return (
    <Buehne titel="Wer haftet?" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 1000, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4.5, 1.4)]}
      fokus={[R(tf - 0.2, 110, 205, 1700, 330, C.red), R(t1, 110, 570, 1700, 300, C.orange), R(t1 + 3.3, 110, 900, 1700, 95, C.green)]} dim={0.3}>
      <Karte x={110} y={205} w={1700} h={330} f={C.red} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 200, width: 1620, height: 22, borderRadius: 11, background: "#2c2c2e" }} />
        <div style={{ position: "absolute", left: 20, top: 60, width: 1660, height: 200, overflow: "hidden" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = teil(i);
          const bad = i === 3;
          const rutsch = bad && x > 820 && x < 1000;
          return <div key={i} style={{ position: "absolute", left: 20 + x, top: 60, width: 100, height: 80, borderRadius: 18, background: bad ? "linear-gradient(135deg, #d1d1d6, #7a2a2a)" : "linear-gradient(135deg, #d1d1d6, #8e8e93)", border: "3px solid #f2f2f7", boxSizing: "border-box", opacity: sp(t, 0.5, 0.4) }}>{bad && <div style={{ position: "absolute", right: 16, top: 14, width: 22, height: 22, borderRadius: 11, background: C.red }} />}</div>;
        })}
        </div>
        <div style={{ position: "absolute", left: 800, top: 70, width: 120, height: 160, borderRadius: 20, border: `4px dashed ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 10, fontSize: 28, fontWeight: 800, color: C.green }}>Weiche</div>
        <div style={{ position: "absolute", left: 40, top: 24, fontSize: 38, fontWeight: 800, color: C.red }}>Ein Fehlteil rutscht durch</div>
        <div style={{ position: "absolute", right: 40, top: 20, opacity: sp(t, tf + 0.8, 0.4) }}><ZeichenSymbol name="alert" size={80} color={C.red} sw={2} ab={tf + 0.9} dauer={0.6} /></div>
        <div style={{ position: "absolute", left: 40, top: 250, fontSize: 36, fontWeight: 700, opacity: sp(t, word(0, "hängt") - 0.2, 0.5) }}>Haftung: <Marker ab={word(0, "Vertrag")} bis={word(0, "Vertrag") + 0.9} f={C.orange}>Vertrag</Marker> und <Marker ab={word(0, "Einzelfall")} bis={word(0, "Einzelfall") + 0.9} f={C.orange}>Einzelfall</Marker>. Das beurteilt dieses Video nicht.</div>
      </Karte>
      {Q.map(([ic, n, at], i) => {
        const ok = t > t1 + 0.8 + i * 0.5;
        return (
          <Karte key={n} x={110 + i * 430} y={570} w={410} h={300} f={ok ? C.green : C.orange} ab={0.9 + i * 0.2}>
            <div style={{ position: "absolute", left: 20, top: 24 }}><ZeichenSymbol name={ic} size={90} color={ok ? C.green : C.orange} sw={1.6} ab={at} /></div>
            <div style={{ position: "absolute", left: 20, top: 140, fontSize: 40, fontWeight: 800 }}>{n}</div>
            <div style={{ position: "absolute", right: 30, top: 20, fontSize: 130, fontWeight: 900, color: C.orange, opacity: ok ? 0 : 0.9, transform: `translateY(${Math.sin(t * 4 + i) * 6}px)` }}>?</div>
            <div style={{ position: "absolute", right: 28, top: 28, opacity: ok ? 1 : 0 }}><ZeichenSymbol name="check" size={110} color={C.green} sw={2.8} ab={t1 + 0.8 + i * 0.5} dauer={0.5} /></div>
            <div style={{ position: "absolute", left: 20, top: 220, fontSize: 32, fontWeight: 700, color: ok ? C.green : C.mute }}>{ok ? "schriftlich geklärt" : "offen"}</div>
          </Karte>
        );
      })}
      <Etikett x={110} y={900} w={1700} h={95} ab={t1 + 3.3} f={C.green} icon="edit" t="Vorher schriftlich klären" size={44} />
    </Buehne>
  );
};

// ---------- 3 Passt es in den Takt?
const Takt = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tw = word(1, "Wird der Takt");
  const schnell = ease(t, tw, tw + 1.6);
  const takt = lerp(6, 3, schnell);
  const px = 1500 / 6;
  const S = [["Aufnahme", 0.6, C.blue, word(0, "Aufnahme")], ["Auswertung", 1.1, C.orange, word(0, "Auswertung")], ["Weiche", 0.3, C.green, word(0, "Aussortieren")]];
  let x0 = 0;
  const reserve = Math.max(0, takt - 2);
  return (
    <Buehne titel="Passt es in den Takt?" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(tw + 5, 1.4)]}
      fokus={[R(0.6, 110, 205, 1700, 400, C.blue), R(t1, 110, 640, 1700, 355, C.orange), R(tw, 110, 205, 1700, 790, C.red)]} dim={0.25}>
      <Karte x={110} y={205} w={1700} h={400} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="clock" size={56} color={C.blue} sw={1.8} ab={0.5} />Takt: ein Teil alle {String(Math.round(takt * 10) / 10).replace(".", ",")} s</div>
        <div style={{ position: "absolute", left: 40, top: 110, width: takt * px, height: 70, borderRadius: 16, background: C.mute + "33", border: `4px solid ${C.mute}`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 40, top: 210, width: 1620, height: 70, display: "flex", gap: 0 }}>
          {S.map(([n, s, c, at], i) => { const l = x0; x0 += s * px; return <div key={n} style={{ position: "absolute", left: l, width: s * px * ease(t, at - 0.2, at + 0.6) - 4, height: 70, borderRadius: 14, background: c, overflow: "hidden", whiteSpace: "nowrap", color: "#000", fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>{s * px > 120 ? n : ""}</div>; })}
          <div style={{ position: "absolute", left: 2 * px, width: Math.max(0, reserve * px - 4), height: 70, borderRadius: 14, border: `4px dashed ${schnell > 0.8 ? C.red : C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: schnell > 0.8 ? C.red : C.green, whiteSpace: "nowrap", overflow: "hidden", opacity: sp(t, t1 + 0.5, 0.5) }}>Reserve</div>
        </div>
        {S.map(([n, s, c], i) => <div key={n} style={{ position: "absolute", left: 40 + i * 330, top: 310, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, opacity: sp(t, S[i][3], 0.4) }}><div style={{ width: 36, height: 36, borderRadius: 10, background: c }} />{n} {String(s).replace(".", ",")} s</div>)}
      </Karte>
      <Karte x={110} y={640} w={1700} h={355} f={C.orange} ab={1.2}>
        <div style={{ position: "absolute", left: 40, top: 24, fontSize: 38, fontWeight: 800, color: C.orange }}>Beispiel mit erfundenen Zahlen</div>
        <div style={{ position: "absolute", left: 40, top: 100, width: 780, display: "flex", alignItems: "center", gap: 24, fontSize: 46, fontWeight: 800, opacity: 0.3 + 0.7 * sp(t, t1 + 0.2, 0.5) }}>
          <div style={{ padding: "6px 22px", borderRadius: 18, background: C.blue + "30", border: `3px solid ${C.blue}` }}>2 s</div><span style={{ color: C.mute }}>alles zusammen</span>
        </div>
        <div style={{ position: "absolute", left: 40, top: 190, width: 780, display: "flex", alignItems: "center", gap: 24, fontSize: 46, fontWeight: 800, opacity: 0.3 + 0.7 * sp(t, t1 + 0.9, 0.5) }}>
          <div style={{ padding: "6px 22px", borderRadius: 18, background: C.mute + "30", border: `3px solid ${C.mute}` }}>{String(Math.round(takt * 10) / 10).replace(".", ",")} s</div><span style={{ color: C.mute }}>{schnell > 0.5 ? "Takt, jetzt schneller" : "Takt"}</span>
        </div>
        <div style={{ position: "absolute", left: 900, top: 90, width: 760, height: 220, borderRadius: 30, background: (schnell > 0.8 ? C.red : C.green) + "1e", border: `4px solid ${schnell > 0.8 ? C.red : C.green}`, boxSizing: "border-box", padding: "20px 34px", opacity: sp(t, t1 + 1.4, 0.5) }}>
          <div style={{ fontSize: 38, fontWeight: 700, color: C.mute }}>Reserve</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: schnell > 0.8 ? C.red : C.green, fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>{String(Math.round(reserve * 10) / 10).replace(".", ",")} s</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Bilder von Beschäftigten
const Beschaeftigte = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), tp = word(0, "Beschäftigte");
  return (
    <Buehne titel="Bilder von Beschäftigten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 540, y: 460, s: 1.04 }, { t: tp - 0.2, x: 1380, y: 460, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 960, y: 740, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 830, 470, C.green), R(tp - 0.2, 980, 205, 830, 470, C.red), R(t1, 110, 710, 1700, 285, C.orange)]} dim={0.3}>
      <Karte x={110} y={205} w={830} h={470} f={C.green} ab={0.3} style={{ background: "linear-gradient(160deg, #1b2e22, #101012 70%)" }}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800, color: C.green }}><Ic name="camera" size={44} color={C.green} sw={1.8} />Kamerabild: nur Teile</div>
        <Scheibe src={gut1} x={30} y={110} w={240} ab={0.8} f={C.green} />
        <Scheibe src={aus2} x={295} y={110} w={240} ab={1.1} f={C.green} />
        <Scheibe src={aus1} x={560} y={110} w={240} ab={1.4} f={C.green} />
        <div style={{ position: "absolute", left: 30, top: 340, display: "flex", alignItems: "center", gap: 16, fontSize: 42, fontWeight: 800, color: C.green, opacity: sp(t, 2.0, 0.5) }}><ZeichenSymbol name="check" size={60} color={C.green} sw={2.8} ab={2.0} dauer={0.5} />Am besten so</div>
      </Karte>
      <Karte x={980} y={205} w={830} h={470} f={C.red} ab={0.5} style={{ background: "linear-gradient(160deg, #3a1b1a, #101012 70%)" }}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800, color: C.red }}><Ic name="camera" size={44} color={C.red} sw={1.8} />Kamerabild: Beschäftigte erkennbar</div>
        <Scheibe src={gut1} x={30} y={150} w={200} ab={0.9} f={C.mute} />
        <div style={{ position: "absolute", left: 280, top: 110, opacity: sp(t, tp, 0.6), transform: `translateX(${(1 - sp(t, tp, 0.8)) * 120}px)` }}>
          <div style={{ width: 220, height: 220, borderRadius: 110, background: "#2c2c2e", border: `4px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="user" size={140} color={C.red} sw={1.4} /></div>
          <div style={{ position: "absolute", left: 40, top: 205, width: 280, height: 56, borderRadius: 12, background: "#e8e8ed", color: "#1c1c1e", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-3deg)" }}>Namensschild</div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 395, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.red, opacity: sp(t, tp + 1.2, 0.5) }}><ZeichenSymbol name="lock" size={54} color={C.red} sw={2} ab={tp + 1.2} />Personenbezogene Daten</div>
      </Karte>
      <Karte x={110} y={710} w={1700} h={285} f={C.orange} ab={1.4}>
        <div style={{ position: "absolute", left: 40, top: 26, fontSize: 44, fontWeight: 800, color: C.orange }}>Früh klären mit</div>
        <Chip x={40} y={120} w={780} h={110} ab={2.0} f={C.orange} icon="shield" t="Datenschutz" size={52} />
        <Chip x={870} y={120} w={790} h={110} ab={2.4} f={C.blue} icon="users" t="Betriebsrat" size={52} />
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Kosten
const Kosten = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const L = [["camera", "Kamera", word(0, "Kamera")], ["sun", "Licht", word(0, "Licht")], ["wrench", "Halterung", word(0, "Halterung")], ["sliders", "Einrichtung", word(0, "Einrichtung")], ["refresh", "Pflege", word(0, "Pflege")]];
  const th = word(0, "Handprüfung");
  const schwer = L.filter(([, , at]) => t > at).length;
  const winkel = (-Math.min(5, schwer) * 2.4) * (1 - ease(t, th, th + 1.4)) + Math.sin(t * 2.2) * 1.5 * ease(t, th + 1.4, th + 2);
  return (
    <Buehne titel="Kosten" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 540, s: 1.04 }, { t: th - 0.3, x: 1100, y: 540, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1300, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4, 1.4)]}
      fokus={[R(0.6, 110, 205, 1000, 790, C.blue), R(th, 1150, 205, 660, 480, C.orange), R(t1, 1150, 710, 660, 285, C.green)]} dim={0.3}>
      <Karte x={110} y={205} w={1000} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 24, fontSize: 42, fontWeight: 800, color: C.blue }}>Kosten der Kamera</div>
        {L.map(([ic, n, at], i) => (
          <div key={n} style={{ position: "absolute", left: 40, top: 110 + i * 112, width: 420, height: 92, borderRadius: 46, background: C.blue + "22", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 16, padding: "0 28px", fontSize: 38, fontWeight: 800, opacity: sp(t, at - 0.3, 0.4), transform: `translateY(${(1 - sp(t, at - 0.3, 0.5)) * -60}px)` }}>
            <Ic name={ic} size={46} color={C.blue} sw={1.9} />{n}
          </div>
        ))}
        <div style={{ position: "absolute", left: 500, top: 190, transform: `rotate(${winkel}deg)`, transformOrigin: "230px 100px", opacity: sp(t, 0.8, 0.5) }}><Ic name="scale" size={460} color={C.mute} sw={0.9} /></div>
        <div style={{ position: "absolute", left: 480, top: 690, width: 250, fontSize: 32, fontWeight: 800, color: C.blue, textAlign: "center", lineHeight: 1.15, opacity: sp(t, L[4][2], 0.4) }}>Kamera, Licht, Halterung, Einrichtung, Pflege</div>
        <div style={{ position: "absolute", left: 740, top: 690, width: 250, fontSize: 32, fontWeight: 800, color: C.orange, textAlign: "center", lineHeight: 1.15, opacity: sp(t, th, 0.4) }}>Handprüfung</div>
      </Karte>
      <Karte x={1150} y={205} w={660} h={480} f={C.orange} ab={th - 0.5}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 44, fontWeight: 800, color: C.orange }}>Handprüfung</div>
        <div style={{ position: "absolute", left: 40, top: 120 }}><ZeichenSymbol name="hand" size={200} color={C.orange} sw={1.3} ab={th} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 270, top: 130, width: 360, fontSize: 36, fontWeight: 600, lineHeight: 1.3, opacity: sp(t, th + 0.8, 0.5) }}>Zeit der Prüfenden, Schicht für Schicht</div>
        <div style={{ position: "absolute", left: 30, top: 370, width: 600, height: 80, borderRadius: 40, background: C.orange + "22", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 800, opacity: sp(t, th + 1.6, 0.5) }}>gegeneinander rechnen</div>
      </Karte>
      <Karte x={1150} y={710} w={660} h={285} f={C.green} ab={t1 - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 36, fontWeight: 700, color: C.mute }}>Beispielrechnung, erfundene Zahlen</div>
        <div style={{ position: "absolute", left: 30, top: 90, display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 800 }}>
          <ZeichenSymbol name="euro" size={80} color={C.green} sw={1.7} ab={t1 + 0.4} />Seite „Kosten und Energie“
        </div>
        <div style={{ position: "absolute", left: 30, top: 190, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, color: C.green, opacity: sp(t, t1 + 1.4, 0.5) }}><Ic name="link" size={42} color={C.green} sw={2} />im Labor nachlesen</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "wo-die-kamera-scheitert": Scheitert, "wer-haftet": Haftet, "passt-es-in-den-takt": Takt, "bilder-von-beschaeftigten": Beschaeftigte, "kosten": Kosten,
};
