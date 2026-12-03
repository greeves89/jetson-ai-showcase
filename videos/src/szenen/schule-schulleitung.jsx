// Studio-Stil (docs/videos-stil-studio.md): Infoblatt und Seitenabschnitte des Labors als echte Bildschirmfotos, Datenfluss zum Server, Entscheidungsliste.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Bild, Etikett, Pfeil, Tipp, R, NEUTRAL } from "../studio-r1.jsx";
import imgBlatt from "../img/studio/schule-schulleitung-infoblatt.jpg";
import imgDaten from "../img/studio/schule-schulleitung-daten.jpg";
import imgEntsch from "../img/studio/schule-schulleitung-entscheidung.jpg";

// Durchgestrichenes Symbol: roter Strich wächst ab Zeit ab
const Weg = ({ ic, n, f = C.red, ab, x, y, w = 250, h = 190, show }) => {
  const { t } = useCues();
  const p = sp(t, show ?? ab - 0.3, 0.5), s = ease(t, ab + 0.5, ab + 1.0);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 24, background: "#1c1c1f", border: `3px solid ${f}66`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: Math.min(1, p * 1.6), transform: `scale(${0.9 + 0.1 * p})` }}>
      {ab > 0.3 && <Ton name="fehler" at={ab + 0.55} gain={0.6} />}
      <div style={{ position: "relative", width: 80, height: 80 }}>
        <Ic name={ic} size={80} color={s > 0.5 ? C.mute : C.text} sw={1.6} />
        <div style={{ position: "absolute", left: -12, top: 36, width: 104 * s, height: 9, borderRadius: 5, background: f, transform: "rotate(-38deg)", transformOrigin: "0 50%", boxShadow: `0 0 12px ${f}` }} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, color: s > 0.5 ? C.mute : C.text, textAlign: "center", lineHeight: 1.1 }}>{n}</div>
    </div>
  );
};

// ---------- 1 Das Angebot
const Angebot = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wk = word(0, "kostenloses");
  const W = [["Kamera", "camera", word(1, "Kamera")], ["Mikrofon", "mic", word(1, "Mikrofon")], ["Konto", "user", word(1, "Konto")], ["Namen", "edit", word(1, "Namen")]];
  return (
    <Buehne titel="Das Angebot" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 640, y: 680, s: 1.03 }, { t: c2 - 0.1, x: 900, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1020, 340, C.blue), R(c1, 110, 575, 1020, 200, C.red), R(c2, 110, 805, 1020, 190, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={1020} h={340} f={C.blue} ab={0.2}>
        <svg style={{ position: "absolute", left: 30, top: 50, width: 300, height: 260 }} viewBox="0 0 300 260">
          <rect x="30" y="90" width="240" height="150" rx="8" fill="#24262b" stroke={C.blue} strokeWidth="5" />
          <polygon points="10,95 150,20 290,95" fill="#2c2c2e" stroke={C.blue} strokeWidth="5" strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={55 + i * 55} y={120} width="32" height="40" rx="4" fill={C.blue + "55"} stroke={C.blue} strokeWidth="3" />)}
          <rect x="125" y="180" width="50" height="60" rx="4" fill="#101012" stroke={C.blue} strokeWidth="4" />
          <line x1="150" y1="20" x2="150" y2="-18" stroke={C.mute} strokeWidth="4" /><polygon points="150,-18 190,-6 150,6" fill={C.orange} />
        </svg>
        <div style={{ position: "absolute", left: 350, top: 18, fontSize: 40, fontWeight: 800 }}>Lernprojekt für <Marker ab={word(0, "Klasse 8")} bis={word(0, "Klasse 8") + 1.0}>Klasse 8</Marker></div>
        {[0, 1, 2].map((i) => {
          const at = word(0, "drei Unterrichtsstunden") + 0.2 + i * 0.5, p = sp(t, at, 0.5);
          return (
            <div key={i} style={{ position: "absolute", left: 350 + i * 220, top: 100, width: 200, height: 200, borderRadius: 26, background: C.blue + "18", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * p})` }}>
              <Ic name="clock" size={64} color={C.blue} sw={1.7} />
              <div style={{ fontSize: 70, fontWeight: 900, lineHeight: 1.05 }}>45</div>
              <div style={{ fontSize: 28, fontWeight: 600, color: C.mute }}>Minuten</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 24, top: 18, padding: "6px 22px", borderRadius: 999, background: C.green, color: "#000", fontSize: 34, fontWeight: 900, opacity: sp(t, wk, 0.5), transform: `rotate(${-4 * sp(t, wk, 0.5)}deg)` }}>kostenlos</div>
      </Karte>
      {W.map(([n, ic, at], i) => <Weg key={n} ic={ic} n={n} ab={at} x={110 + i * 257} y={575} w={243} h={200} />)}
      <Karte x={110} y={805} w={1020} h={190} f={C.green} ab={c2 - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 16, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800 }}><Ic name="scale" size={46} color={C.green} sw={1.7} />Kein Rechtsrat. Verbindlich sind:</div>
        {[["Impressum", "paper"], ["Datenschutzerklärung", "shield"]].map(([n, ic], i) => {
          const at = word(2, n) - 0.1;
          return <div key={n} style={{ position: "absolute", left: 30 + i * 330, top: 90, height: 78, padding: "0 24px", borderRadius: 22, background: C.green + "22", border: `3px solid ${C.green}`, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800, opacity: sp(t, at, 0.5) }}><Ic name={ic} size={44} color={C.green} sw={1.7} />{n}</div>;
        })}
      </Karte>
      <Bild x={1170} y={205} w={640} h={790} src={imgBlatt} ratio={0.707} ab={0.6} fx={0.5} fy={0.0} fy2={0.7} ab2={c1} bis2={c2 + 3} f={C.blue} tag="Infoblatt für die Schulleitung" />
    </Buehne>
  );
};

// ---------- 2 Welche Daten
const Daten = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wa = word(0, "Verbindungsdaten");
  const zeilen = ["192.0.2.17   14:02:11   Seite geöffnet", "192.0.2.17   14:02:19   Datei geladen", "192.0.2.44   14:03:02   Seite geöffnet"];
  const pk = (t * 0.7) % 1;
  return (
    <Buehne titel="Welche Daten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 1000, y: 780, s: 1.03 }, { t: c2 - 0.1, x: 1400, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 900, 440, C.orange), R(c1, 110, 675, 900, 320, C.red), R(c2 - 0.1, 1050, 675, 760, 320, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={900} h={440} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 40, textAlign: "center", width: 200 }}><Ic name="laptop" size={110} color={C.blue} sw={1.5} /><div style={{ fontSize: 30, fontWeight: 700, color: C.mute }}>Browser</div></div>
        <div style={{ position: "absolute", right: 40, top: 40, textAlign: "center", width: 200 }}><Ic name="server" size={110} color={C.orange} sw={1.5} /><div style={{ fontSize: 30, fontWeight: 700, color: C.mute }}>Server</div></div>
        <div style={{ position: "absolute", left: 250, top: 98, width: 400, height: 8, borderRadius: 4, background: "#3a3a3c" }} />
        {[0, 1, 2].map((i) => { const u = (pk + i / 3) % 1; return <div key={i} style={{ position: "absolute", left: 250 + u * 380, top: 82, width: 40, height: 40, borderRadius: 10, background: C.orange, opacity: sp(t, 0.6, 0.5) * Math.min(1, u * 6, (1 - u) * 6) }} />; })}
        <div style={{ position: "absolute", left: 40, top: 220, width: 820, height: 190, borderRadius: 20, background: "#0b0b0d", border: "2px solid #2c2c2e", boxSizing: "border-box", padding: "16px 24px", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 30, color: "#d2d2d7", lineHeight: 1.6, opacity: sp(t, wa - 0.6, 0.5) }}>
          <div style={{ fontSize: 24, color: C.mute, marginBottom: 6 }}>Protokoll des Servers</div>
          {zeilen.map((z, i) => <div key={i} style={{ opacity: ease(t, wa + i * 0.5, wa + i * 0.5 + 0.4) }}>{z}</div>)}
        </div>
        <div style={{ position: "absolute", left: 270, top: 20, display: "flex", gap: 14, fontSize: 30, fontWeight: 800, opacity: sp(t, wa, 0.5) }}>
          <span style={{ padding: "2px 16px", borderRadius: 999, background: C.orange + "30", border: `2px solid ${C.orange}`, color: C.orange }}>Internetadresse</span>
          <span style={{ padding: "2px 16px", borderRadius: 999, background: C.orange + "30", border: `2px solid ${C.orange}`, color: C.orange }}>Uhrzeit</span>
        </div>
      </Karte>
      <Bild x={1050} y={205} w={760} h={440} src={imgDaten} ratio={1792 / 1464} ab={0.5} fx={0.5} fy={0.0} fy2={0.6} ab2={c1} bis2={c2 + 4} f={C.orange} tag="Abschnitt Welche Daten (Labor)" />
      <Weg ic="user" n="Profile" ab={c1 + 0.3} show={1.2} x={110} y={675} w={290} h={200} />
      <Weg ic="megaphone" n="Werbung" ab={c1 + 1.1} show={1.4} x={430} y={675} w={290} h={200} />
      <Etikett x={110} y={900} w={900} h={95} ab={1.6} f={C.blue} icon="shield" t="Einzelheiten: Datenschutzerklärung" size={36} />
      <Karte x={1050} y={675} w={760} h={320} f={C.green} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 24, opacity: sp(t, c2 - 0.3, 0.5) }}>
          <div style={{ position: "relative", width: 150, height: 150 }}>
            <Ic name="cpu" size={150} color={C.green} sw={1.4} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Ein kleiner Rechner<br />des Betreibers</div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 210, display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 800, opacity: sp(t, word(2, "ohne externe") - 0.3, 0.5) }}>
          <div style={{ position: "relative", width: 76, height: 76 }}><Ic name="cloud" size={76} color={C.mute} sw={1.6} /><div style={{ position: "absolute", left: -8, top: 34, width: 92 * ease(t, word(2, "ohne externe") , word(2, "ohne externe") + 0.6), height: 8, borderRadius: 4, background: C.red, transform: "rotate(-38deg)", transformOrigin: "0 50%" }} /></div>
          <Marker ab={word(2, "ohne externe")} bis={word(2, "ohne externe") + 1.3} f={C.green}>ohne externe KI-Dienste</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Wer verantwortlich ist
const Verantwortlich = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), wi = word(0, "Impressum"), wf = word(0, "Fußzeile");
  const P = [["kostenlos", "euro", C.green, word(1, "kostenlos")], ["ohne Vertrag", "file", C.blue, word(1, "ohne Vertrag")], ["keine Zusage zur Verfügbarkeit", "wifiOff", C.orange, word(1, "ohne Zusage")]];
  return (
    <Buehne titel="Wer verantwortlich ist" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 480, s: 1.03 }, { t: wi - 0.2, x: 1250, y: 480, s: 1.03 }, { t: c1 - 0.1, x: 960, y: 760, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 700, 440, C.green), R(wi - 0.2, 760, 205, 1050, 440, C.blue), R(c1, 110, 675, 1700, 320, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={700} h={440} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 30 }}>
          <Kreis flow s={170} f={C.green} icon="user" ab={0.4} glow={20} />
          <div><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>Verantwortlich</div><div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1 }}>Der Betreiber<br />des Labors</div></div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 260, width: 620, fontSize: 38, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, 1.5, 0.6) }}>Für Rückfragen steht <Marker ab={wi} bis={wi + 1.0} f={C.blue}>Impressum</Marker> bereit.</div>
      </Karte>
      <Karte x={850} y={205} w={960} h={440} f={C.blue} ab={0.7}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 34, fontWeight: 700, color: C.mute }}>Fußzeile jeder Seite</div>
        <div style={{ position: "absolute", left: 30, top: 90, width: 900, height: 230, borderRadius: 20, background: "#050507", border: "2px solid #2c2c2e", boxSizing: "border-box", padding: "26px 30px" }}>
          {[620, 740, 560].map((w, i) => <div key={i} style={{ width: w * ease(t, wi - 0.4 + i * 0.2, wi + 0.6 + i * 0.2), height: 16, borderRadius: 8, background: "#3a3a3c", marginBottom: 20 }} />)}
          <div style={{ display: "flex", gap: 24, marginTop: 10 }}>
            {["Impressum", "Datenschutzerklärung"].map((n, i) => {
              const a = sp(t, wi + 0.2 + i * 0.6, 0.5);
              return <div key={n} style={{ padding: "6px 22px", borderRadius: 12, border: `3px solid ${C.blue}`, background: C.blue + "26", fontSize: 34, fontWeight: 800, color: "#fff", opacity: a, transform: `scale(${0.9 + 0.1 * a})`, boxShadow: `0 0 ${16 * a}px ${C.blue}` }}>{n}</div>;
            })}
          </div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 350, fontSize: 34, fontWeight: 700, opacity: sp(t, wf, 0.5) }}><Ic name="link" size={40} color={C.blue} sw={1.7} /> verlinkt in jeder Fußzeile</div>
      </Karte>
      {P.map(([n, ic, f, at], i) => (
        <Karte key={n} x={110 + i * 580} y={675} w={540} h={320} f={f} ab={1.2 + i * 0.15}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 36, display: "flex", justifyContent: "center", opacity: sp(t, at - 0.2, 0.5) }}><ZeichenSymbol name={ic} size={110} color={f} sw={1.5} ab={at} /></div>
          <div style={{ position: "absolute", left: 24, right: 24, top: 170, textAlign: "center", fontSize: 44, fontWeight: 800, lineHeight: 1.15, opacity: sp(t, at - 0.2, 0.5) }}>{n}</div>
        </Karte>
      ))}
    </Buehne>
  );
};

// ---------- 4 Das entscheidet die Schule
const Entscheidet = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const Z = [["Ob und wie das Labor im Unterricht läuft", "flag", C.blue, word(0, "Ob und wie")], ["Rechtsgrundlage: Datenschutz-Grundverordnung und Landesvorgaben", "scale", C.orange, word(0, "Rechtsgrundlage")], ["Eltern vorab informieren? Eine Kurzinfo liegt vor", "mail", C.green, word(2, "Sollen die Eltern")], ["Wie wird die Nutzung dokumentiert?", "clip", C.red, word(2, "dokumentieren")]];
  return (
    <Buehne titel="Das entscheidet die Schule" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 560, s: 1.03 }, { t: c1 - 0.2, x: 1300, y: 600, s: 1.03 }, { t: c2 - 0.1, x: 560, y: 700, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(Z[0][3] - 0.2, 110, 205, 960, 170, C.blue), R(Z[1][3] - 0.2, 110, 395, 960, 170, C.orange), R(c1, 1110, 755, 700, 240, C.red), R(Z[2][3] - 0.2, 110, 585, 960, 170, C.green), R(Z[3][3] - 0.2, 110, 775, 960, 170, C.red)]} dim={0.4}>
      {Z.map(([n, ic, f, at], i) => (
        <Karte key={n} x={110} y={205 + i * 190} w={960} h={170} f={f} ab={0.5 + i * 0.2} r={28} glow={t > at - 0.2 && t < at + 2.5 ? 30 : 0}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
            <ZeichenSymbol name={ic} size={84} color={f} sw={1.6} ab={at} />
            <div style={{ flex: 1, fontSize: 40, fontWeight: 800, lineHeight: 1.15 }}>{n}</div>
            <div style={{ fontSize: 84, fontWeight: 900, color: f, opacity: 0.85 }}>?</div>
          </div>
        </Karte>
      ))}
      <Bild x={1110} y={205} w={700} h={520} src={imgEntsch} ratio={1792 / 1198} ab={0.8} fx={0.5} fy={0.0} fy2={0.7} ab2={c1} bis2={c2 + 5} f={C.blue} tag="Abschnitt Was Ihre Schule selbst entscheidet (Labor)" />
      <Karte x={1110} y={755} w={700} h={240} f={C.red} ab={c1 - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 20 }}>
          <Kreis flow s={110} f={C.red} icon="shield" ab={c1} glow={14} />
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15 }}>Im Zweifel mit der<br />Datenschutzbeauftragten klären</div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 170, display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.red, opacity: sp(t, word(1, "kein Rechtsrat") - 0.2, 0.5) }}><Ic name="scale" size={46} color={C.red} sw={1.7} />Dieses Video ist kein Rechtsrat</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  "das-angebot": Angebot, "welche-daten": Daten, "wer-verantwortlich-ist": Verantwortlich, "das-entscheidet-die-schule": Entscheidet,
};
