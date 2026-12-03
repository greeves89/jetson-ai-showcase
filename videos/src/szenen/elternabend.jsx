// Studio-Stil (docs/videos-stil-studio.md): die echten Blätter zum Elternabend (Info-Blatt, Leitfaden), Zehn-Minuten-Leiste, Elternfragen.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton, sendeZeit } from "../studio.jsx";
import { Bild, Etikett, Pfeil, R, NEUTRAL } from "../studio-r1.jsx";
import { Stundenleiste, Blase } from "../studio-r3b.jsx";
import imgInfo from "../img/studio/elternabend-infoblatt.jpg";
import imgLeit from "../img/studio/elternabend-leitfaden.jpg";
import imgFragen from "../img/studio/elternabend-fragen.jpg";
import kartA from "../img/studio/elternabend-karte-a.jpg";
import kartB from "../img/studio/elternabend-karte-b.jpg";

// Kästchen mit Hervorhebung über einem Blatt (px: Bildkoordinaten 0..1)
const Marke = ({ px, x0, y0, x1, y1, ab, f = C.orange }) => {
  const { t } = useCues();
  const p = ease(t, ab, ab + 0.6);
  const [a, b] = px(x0, y0), [c, d] = px(x1, y1);
  return <div style={{ position: "absolute", left: a, top: b, width: (c - a) * p, height: d - b, borderRadius: 8, background: f + "33", border: `4px solid ${f}`, boxShadow: `0 0 20px ${f}`, boxSizing: "border-box", opacity: p > 0 ? 1 : 0 }} />;
};

// ---------- 1 Drei Bausteine
const Bausteine = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1);
  const B = [["Info-Blatt zum Austeilen", "paper", C.blue, word(0, "Info-Blatt"), imgInfo, 0.707, 0.0], ["Gesprächsleitfaden", "list", C.orange, word(0, "Gesprächsleitfaden"), imgLeit, 0.707, 0.0], ["Antworten auf Elternfragen", "message", C.green, word(0, "Antworten auf"), imgFragen, 1792 / 1250, 0.0]];
  return (
    <Buehne titel="Drei Bausteine" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(B[0][3] - 0.3, 110, 205, 540, 560, C.blue), R(B[1][3] - 0.3, 690, 205, 540, 560, C.orange), R(B[2][3] - 0.3, 1270, 205, 540, 560, C.green), R(c1, 110, 905, 1700, 90, C.blue)]} dim={0.4}>
      {B.map(([n, ic, f, at, src, ratio], i) => (
        <React.Fragment key={n}>
          <Bild x={110 + i * 580} y={205} w={540} h={560} src={src} ratio={ratio} ab={at - 0.6} fx={0.5} fy={0.0} fy2={i === 2 ? 0.6 : 0.5} ab2={at} bis2={at + 6} f={f} tag={null} />
          <Karte x={110 + i * 580} y={785} w={540} h={100} f={f} ab={at - 0.2} r={24}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 24px" }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: f, color: "#000", fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</div>
              <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            </div>
          </Karte>
        </React.Fragment>
      ))}
      <Karte x={110} y={905} w={1700} h={90} f={C.blue} ab={c1 - 0.3} r={22}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", fontSize: 38, fontWeight: 800 }}>
          <Ic name="link" size={48} color={C.blue} sw={1.7} />Das Material nennt <Marker ab={word(1, "nur, was") + 0.1} bis={word(1, "nur, was") + 1.4}>nur, was die Seiten des Labors belegen</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Das Info-Blatt
const InfoBlatt = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const H = [["Worum es geht", "help", C.blue, word(0, "worum es geht"), [0.088, 0.112]], ["Was Ihr Kind tut", "user", C.orange, word(0, "was das Kind tut"), [0.193, 0.216]], ["Welche Daten anfallen", "database", C.green, word(0, "welche Daten"), [0.297, 0.32]], ["Was zu Hause hilft", "house", C.red, word(0, "was zu Hause"), [0.423, 0.446]]];
  const E = ["KI erkennen", "Quellen prüfen", "KI fair nutzen"];
  return (
    <Buehne titel="Das Info-Blatt" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 500, y: 560, s: 1.03 }, { t: c1 - 0.2, x: 1250, y: 700, s: 1.03 }, { t: c2 - 0.1, x: 1250, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.6, 110, 205, 560, 790, C.orange), R(c1, 710, 655, 1100, 130, C.red), R(c2, 710, 815, 1100, 180, C.green)]} dim={0.4}>
      <Bild x={110} y={205} w={560} h={790} src={imgInfo} ratio={0.707} ab={0.2} fx={0.5} fy={0.0} fy2={0.42} ab2={H[0][3]} bis2={H[3][3] + 2} f={C.orange} tag="Info-Blatt für Eltern (1 Seite A4)">
        {({ px }) => H.map(([n, ic, f, at, [y0, y1]]) => <Marke key={n} px={px} x0={0.05} y0={y0} x1={0.5} y1={y1} ab={at} f={f} />)}
      </Bild>
      {H.map(([n, ic, f, at], i) => (
        <Karte key={n} x={710 + (i % 2) * 560} y={205 + Math.floor(i / 2) * 215} w={540} h={195} f={f} ab={at - 0.4}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 28px" }}>
            <ZeichenSymbol name={ic} size={84} color={f} sw={1.6} ab={at} />
            <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.12 }}>{n}</div>
          </div>
        </Karte>
      ))}
      <Karte x={710} y={655} w={1100} h={130} f={C.red} ab={c1 - 0.3}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 40, fontWeight: 800 }}>
          <Ic name="shield" size={64} color={C.red} sw={1.7} />Es verspricht <Marker ab={word(1, "nicht mehr") } bis={word(1, "nicht mehr") + 1.0} f={C.red}>nicht mehr</Marker>, als die Seiten belegen
        </div>
      </Karte>
      <Karte x={710} y={815} w={1100} h={180} f={C.green} ab={c2 - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Sieben Einheiten für die Kinder</div>
        <div style={{ position: "absolute", left: 30, top: 60, display: "flex", gap: 12 }}>
          {Array.from({ length: 7 }).map((_, i) => { const a = sp(t, c2 + 0.2 + i * 0.12, 0.4); return <div key={i} style={{ width: 52, height: 52, borderRadius: 26, background: C.green, color: "#000", fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: a, transform: `scale(${0.6 + 0.4 * a})` }}>{i + 1}</div>; })}
        </div>
        {E.map((n, i) => { const at = word(2, n) - 0.1; return <div key={n} style={{ position: "absolute", left: 30 + i * 345, top: 124, padding: "4px 18px", borderRadius: 999, background: C.green + "26", border: `3px solid ${C.green}`, fontSize: 30, fontWeight: 800, opacity: sp(t, at, 0.5) }}>{n}</div>; })}
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Zehn Minuten
const Zehn = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wk = word(1, "zwei Bildkarten"), wn = word(1, "Sichere Erkennung");
  const PH = [{ n: "Begrüßung", min: 2, f: C.blue, ab: word(0, "Begrüßung") - 0.1 }, { n: "Beispiel", min: 3, f: C.orange, ab: word(0, "ein Beispiel") - 0.1 }, { n: "Datenfragen", min: 2, f: C.green, ab: word(0, "Datenfragen") - 0.1 }, { n: "Fragen", min: 3, f: C.red, ab: word(0, "Fragen,") - 0.1 }, { n: "Abschluss", min: 0.7, txt: "·", f: C.mute, ab: word(0, "Abschluss") - 0.1 }];
  return (
    <Buehne titel="Zehn Minuten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 420, s: 1.03 }, { t: wk - 0.3, x: 960, y: 700, s: 1.03 }, { t: c2 - 0.1, x: 960, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.6, 110, 205, 1700, 190, C.orange), R(wk, 110, 440, 1130, 410, C.orange), R(wn, 1280, 440, 530, 410, C.red), R(c2, 110, 880, 1700, 115, C.green)]} dim={0.4}>
      <Stundenleiste x={110} y={215} w={1700} h={120} phasen={PH} ab={0.3} />
      {[[kartA, "Bildkarte 1"], [kartB, "Bildkarte 2"]].map(([src, n], i) => {
        const p = sp(t, 1.0 + i * 0.4, 0.7);
        return (
          <div key={n} style={{ position: "absolute", left: 110 + i * 580, top: 440, width: 550, height: 410, borderRadius: 26, overflow: "hidden", border: `3px solid ${C.orange}88`, boxSizing: "border-box", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 50}px) rotate(${(i ? 1 : -1) * (1 - p) * 4}deg)`, boxShadow: "0 28px 70px rgba(0,0,0,0.6)" }}>
            <img src={src} style={{ position: "absolute", left: 0, top: 0, width: 550, height: 410, objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 14, top: 12, padding: "2px 16px", borderRadius: 10, background: "#000000c0", fontSize: 30, fontWeight: 800 }}>{n}</div>
            <div style={{ position: "absolute", right: 14, bottom: 12, padding: "2px 18px", borderRadius: 10, background: C.orange, color: "#000", fontSize: 38, fontWeight: 900, opacity: sp(t, wk + 0.2 + i * 0.4, 0.5) }}>Echt oder KI?</div>
          </div>
        );
      })}
      <Karte x={1280} y={440} w={530} h={410} f={C.red} ab={1.3}>
        <div style={{ position: "absolute", left: 28, top: 22, fontSize: 36, fontWeight: 700, color: C.mute }}>Die Eltern raten ...</div>
        <div style={{ position: "absolute", left: 28, top: 80, display: "flex", gap: 20 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ opacity: sp(t, wk + 0.4 + i * 0.25, 0.4) }}><Ic name="hand" size={80} color={i % 2 ? C.orange : C.blue} sw={1.6} /></div>)}</div>
        <div style={{ position: "absolute", left: 28, top: 200, width: 480, fontSize: 48, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, wn, 0.5) }}><Marker ab={wn + 0.2} bis={wn + 1.6} f={C.red}>Sichere Erkennung gibt es nicht.</Marker></div>

      </Karte>
      <Karte x={110} y={880} w={1700} h={115} f={C.green} ab={c2 - 0.3} r={24}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 40, fontWeight: 800 }}>
          <Ic name="users" size={64} color={C.green} sw={1.7} />Die Eltern üben selbst, was die Kinder üben: <Marker ab={word(2, "das Prüfen")} bis={word(2, "das Prüfen") + 1.2} f={C.green}>das Prüfen</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Fragen und Antworten
const FuA = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1);
  const Q = ["Ist das Labor sicher für Kinder?", "Wird mein Kind gefilmt oder aufgenommen?", "Welche Daten werden gespeichert?", "Darf mein Kind damit Hausaufgaben machen?", "Gibt es einen Jugendschutzfilter?", "Muss mein Kind sich anmelden?", "Was ist mit Deepfakes und Mobbing?", "Wer ist verantwortlich?"];
  const SEL = 1, tOpen = word(0, "kurzantwort") - 0.2;
  const ant = "Nein. Im Unterricht werden weder Kamera noch Mikrofon noch Gesichtserkennung benutzt.";
  const nA = Math.round(ant.length * ease(t, tOpen + 0.8, tOpen + 3.4));
  return (
    <Buehne titel="Fragen und Antworten" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 520, s: 1.03 }, { t: tOpen, x: 1300, y: 500, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.6, 110, 205, 900, 630, C.green), R(tOpen, 1050, 205, 760, 630, C.green), R(c1, 110, 860, 1700, 135, C.blue)]} dim={0.4}>
      {Q.map((q, i) => {
        const a = 0.5 + i * 0.28, p = sp(t, a, 0.5), sel = i === SEL && t > tOpen;
        return (
          <div key={q} style={{ position: "absolute", left: 110, top: 205 + i * 79, width: 900, height: 68, borderRadius: 34, boxSizing: "border-box", background: sel ? C.green + "30" : "#1c1c1f", border: `3px solid ${sel ? C.green : "#3a3a3c"}`, display: "flex", alignItems: "center", gap: 16, padding: "0 24px", fontSize: 32, fontWeight: sel ? 800 : 600, opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * -50}px)` }}>
            <Ic name={sel ? "check" : "help"} size={36} color={sel ? C.green : C.mute} sw={2} />{q}
            <Ic name="down" size={32} color={sel ? C.green : C.mute} sw={2} style={{ marginLeft: "auto", transform: sel ? "rotate(180deg)" : "none" }} />
          </div>
        );
      })}
      <Karte x={1050} y={205} w={760} h={630} f={C.green} ab={tOpen - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 40, fontWeight: 800, color: C.green }}>{Q[SEL]}</div>
        <div style={{ position: "absolute", left: 30, top: 130, width: 700, fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>{ant.slice(0, nA)}{nA < ant.length && <span style={{ display: "inline-block", width: 5, height: 46, background: C.green, marginLeft: 4, verticalAlign: "text-bottom", opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }} />}</div>
        <div style={{ position: "absolute", left: 30, bottom: 28, display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700, color: C.mute, opacity: sp(t, tOpen + 3.0, 0.5) }}><Ic name="link" size={38} color={C.mute} sw={1.7} />Kurzantwort aus den Seiten des Labors</div>
      </Karte>
      <Karte x={110} y={860} w={1700} h={135} f={C.blue} ab={c1 - 0.3} r={24}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px" }}>
          <Ic name="flag" size={64} color={C.blue} sw={1.7} />
          <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.2 }}>Die <Marker ab={word(1, "Schule entscheidet")} bis={word(1, "Schule entscheidet") + 1.0}>Schule entscheidet</Marker> über den Einsatz. Verbindlich ist die <Marker ab={word(1, "Datenschutzerklärung")} bis={word(1, "Datenschutzerklärung") + 1.2} f={C.orange}>Datenschutzerklärung</Marker> des Betreibers.</div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  "drei-bausteine": Bausteine, "das-info-blatt": InfoBlatt, "zehn-minuten": Zehn, "fragen-und-antworten": FuA,
};
