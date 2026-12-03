// Studio-Stil (docs/videos-stil-studio.md): echte Bildschirmfotos der Handreichung, Arbeitsblatt-Seiten, Zeitbalken, Checkliste.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Kreis } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett, Pfeil } from "../studio-r1.jsx";
import imgSeite from "../img/studio/lehrkraefte-seite.jpg";
import imgBlaetter from "../img/studio/lehrkraefte-blaetter.jpg";

const PH = [["Einstieg", C.blue], ["Erarbeitung", C.green], ["Sicherung", C.orange], ["Reflexion", "#bf5af2"]];

// ---------- 1 Zehn Einheiten
const Zehn = () => {
  const { t, cue, word } = useCues();
  const K = Array.from({ length: 10 }, (_, i) => (i < 3 ? { n: "KI " + (i + 1), ic: "bot", f: C.blue } : { n: "Medien " + (i - 2), ic: "news", f: C.green }));
  const wP = [word(1, "Einstieg"), word(1, "Erarbeitung"), word(1, "Sicherung"), word(1, "Reflexion")];
  const wS = [word(2, "verstehen"), word(2, "anwenden"), word(2, "erstellen"), word(2, "bewerten")];
  const S = [["bulb", "Verstehen", C.blue], ["play", "Anwenden", C.green], ["edit", "Erstellen", C.orange], ["scale", "Bewerten", "#bf5af2"]];
  return (
    <Buehne titel="Zehn Einheiten" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.8, x: 700, y: 560, s: 1.04 }, { t: 6.4, x: 1100, y: 640, s: 1.04 }, { t: 12.8, x: 960, y: 640, s: 1.03 }, NEUTRAL(18.0, 1.3)]}
      fokus={[R(1.0, 130, 235, 1000, 240, C.blue), R(word(0, "sieben") - 0.1, 130, 505, 1680, 240, C.green), R(wP[0] - 0.2, 110, 790, 1700, 190, C.orange), R(word(2, "ohne Kamera") - 0.2, 1400, 790, 410, 190, C.red)]} dim={0.3}>
      {K.map((k, i) => {
        const x = 130 + (i % 5) * 340, y = 235 + Math.floor(i / 5) * 270;
        const at = i < 3 ? 1.0 + i * 0.35 : word(0, "sieben") + (i - 3) * 0.28;
        return (
          <Karte key={i} x={x} y={y} w={320} h={240} f={k.f} ab={at} r={26}>
            <div style={{ position: "absolute", left: 24, top: 22, width: 56, height: 56, borderRadius: 28, background: k.f, color: "#000", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", right: 26, top: 18 }}><Ic name={k.ic} size={72} color={k.f} sw={1.6} /></div>
            <div style={{ position: "absolute", left: 24, top: 150, fontSize: 46, fontWeight: 800 }}>{k.n}</div>
          </Karte>
        );
      })}
      <Zeit von={6.0} bis={wP[0] - 0.1}>
        <Etikett x={110} y={790} w={1700} h={190} ab={6.3} f={C.orange} icon="repeat" t="Jede Einheit läuft nach demselben Schema" size={50} />
      </Zeit>
      <Zeit von={12.6} bis={wS[0] - 0.1}>
        <Etikett x={110} y={790} w={1700} h={190} ab={12.9} f={C.blue} icon="target" t="Am Ende kann die Klasse ..." size={54} />
      </Zeit>
      <Zeit von={6.0} bis={12.4}>
        {PH.map(([n, f], i) => {
          const an = t >= wP[i] - 0.2;
          return (
            <Karte key={n} x={110 + i * 430} y={790} w={410} h={190} f={f} ab={wP[i] - 0.3} r={26} glow={an ? 24 : 0}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", fontSize: 42, fontWeight: 800 }}>
                <div style={{ width: 60, height: 60, borderRadius: 30, background: f, color: "#000", fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>{n}
              </div>
            </Karte>
          );
        })}
      </Zeit>
      <Zeit von={12.6}>
        {S.map(([ic, n, f], i) => (
          <Karte key={n} x={110 + i * 340} y={790} w={320} h={190} f={f} ab={wS[i] - 0.3} r={26}>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 40, fontWeight: 800 }}><ZeichenSymbol name={ic} size={72} color={f} sw={1.7} ab={wS[i]} dauer={0.7} />{n}</div>
          </Karte>
        ))}
        <Karte x={1470} y={790} w={340} h={190} f={C.red} ab={word(2, "ohne Kamera") - 0.4} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 38, fontWeight: 800 }}>
            <div style={{ position: "relative", width: 72, height: 72 }}><Ic name="camera" size={72} color={C.red} sw={1.7} /><div style={{ position: "absolute", left: -6, top: 32, width: 84 * ease(t, word(2, "ohne Kamera") + 0.3, word(2, "ohne Kamera") + 0.8), height: 7, borderRadius: 4, background: C.red, transform: "rotate(-40deg)" }} /></div>ohne Kamera
          </div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

// ---------- 2 Das Arbeitsblatt
const SEITEN = [["Ziele und Aufgaben", "Ich kann beschreiben, wie ...\nAufgabe 1 bis 4"], ["Quiz", "Ankreuzen: Was stimmt?\n5 Fragen"], ["Nachdenken", "Begründe deine\nMeinung in 3 Sätzen."], ["Zusatz", "Für Schnelle:\nEigenes Beispiel"]];
const Blatt = () => {
  const { t, cue, word } = useCues();
  const wp = [0.8, word(0, "Quiz") - 0.6, word(0, "Quiz") + 0.1, word(0, "Nachdenken")];
  const op = word(1, "Beschreibe");
  const st = [word(2, "nennen"), word(2, "erklären"), word(2, "beurteilen")];
  return (
    <Buehne titel="Das Arbeitsblatt" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: 1.6, x: 1250, y: 560, s: 1.04 }, { t: 9.4, x: 1250, y: 640, s: 1.04 }, { t: 16.4, x: 1250, y: 640, s: 1.04 }, NEUTRAL(22.0, 1.4)]}
      fokus={[R(0.9, 110, 205, 700, 790, C.green), R(op - 0.1, 860, 590, 950, 150, C.orange), R(st[0] - 0.2, 860, 590, 950, 400, C.blue)]} dim={0.3}>
      <Bild x={110} y={205} w={700} h={790} src={imgBlaetter} ratio={0.94} fy={0.4} ab={0.3} f={C.green} />
      <Zeiger x1={600} y1={900} x2={430} y2={615} ab={2.0} bis={3.0} klick={3.2} />
      {SEITEN.map(([n, tx], i) => (
        <div key={n} style={{ position: "absolute", left: 860 + i * 242, top: 225, width: 225, height: 318, opacity: Math.min(1, sp(t, wp[i], 0.7) * 1.5), transform: `translateY(${(1 - sp(t, wp[i], 0.7)) * 40}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: "#f4f1e8", boxShadow: "0 20px 50px #000a", color: "#222", padding: "18px 16px", boxSizing: "border-box" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#555" }}>Seite {i + 1}</div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 8, lineHeight: 1.1 }}>{n}</div>
            <div style={{ fontSize: 21, fontWeight: 600, marginTop: 18, color: "#444", whiteSpace: "pre-line", lineHeight: 1.35 }}>{tx}</div>
          </div>
        </div>
      ))}
      <Zeit von={word(0, "schwarzweiß") - 0.3} bis={word(1, "Beschreibe") - 0.4}>
        <Etikett x={860} y={590} w={950} h={140} ab={word(0, "schwarzweiß") - 0.2} f={C.green} icon="printer" t="Schwarzweiß druckbar" size={48} />
        <Etikett x={860} y={760} w={950} h={140} ab={word(0, "Zuerst") + 0.3} f={C.blue} icon="list" t="Erst Ziele und Aufgaben, dann Quiz und Nachdenken" size={36} />
      </Zeit>
      <Zeit von={word(1, "Beschreibe") - 0.4} bis={st[0] - 0.5}>
        <Karte x={860} y={590} w={950} h={400} f={C.orange} ab={op - 0.5}>
          <div style={{ position: "absolute", left: 36, top: 26, fontSize: 34, fontWeight: 700, color: C.mute }}>Aufgabe 1</div>
          <div style={{ position: "absolute", left: 36, top: 100, width: 880, fontSize: 52, fontWeight: 700, lineHeight: 1.25 }}><Marker ab={op} bis={op + 0.9} f={C.orange}>Beschreibe</Marker>, wie ein Computer neue Punkte einordnet.</div>
          <div style={{ position: "absolute", left: 36, top: 300, display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.orange, opacity: sp(t, word(1, "Kürzel"), 0.5) }}><div style={{ border: `3px solid ${C.orange}`, borderRadius: 12, padding: "2px 16px" }}>AFB I</div>Kürzel für den Anforderungsbereich</div>
        </Karte>
      </Zeit>
      <Zeit von={st[0] - 0.5}>
        {[["nennen, beschreiben", "AFB I", C.blue, 120], ["erklären, vergleichen", "AFB II", C.green, 230], ["beurteilen", "AFB III", C.orange, 340]].map(([n, k, f, h], i) => (
          <Karte key={k} x={860 + i * 322} y={990 - h - 20} w={310} h={h} f={f} ab={st[i] - 0.3} r={22}>
            <div style={{ position: "absolute", left: 20, top: 14, fontSize: 40, fontWeight: 800, color: f }}>{k}</div>
            <div style={{ position: "absolute", left: 20, top: 66, width: 270, fontSize: 34, fontWeight: 600, lineHeight: 1.15 }}>{n}</div>
          </Karte>
        ))}
        <div style={{ position: "absolute", left: 860, top: 590, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, st[0], 0.5) }}>Gestaffelt, von leicht zu anspruchsvoll</div>
      </Zeit>
    </Buehne>
  );
};

// ---------- 3 Einzel- oder Doppelstunde
const Stunde = () => {
  const { t, cue, word } = useCues();
  const E = [["Einstieg", 7, C.blue], ["Erarbeitung", 18, C.green], ["Sicherung", 12, C.orange], ["Reflexion", 8, "#bf5af2"]];
  const D = [["Einstieg", 10, C.blue], ["Erarbeitung", 30, C.green], ["Sicherung", 20, C.orange], ["Quiz", 15, C.red], ["Nachdenken", 15, "#bf5af2"]];
  const PX = 18;
  const bar = (liste, y, ab, hausauf) => {
    let x = 110;
    return liste.map(([n, m, f], i) => {
      const w = m * PX, x0 = x; x += w;
      const g = ease(t, ab + i * 0.35, ab + i * 0.35 + 0.7);
      return (
        <div key={n} style={{ position: "absolute", left: x0, top: y, width: (w - 6) * g, height: 120, borderRadius: 18, background: f + "44", border: `3px solid ${f}`, boxSizing: "border-box", overflow: "hidden", display: g < 0.05 ? "none" : "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>{g > 0.9 ? m : ""}</div>
      );
    });
  };
  const hausStart = 110 + 45 * PX;
  const hg = ease(t, word(0, "Hausaufgabe") - 0.4, word(0, "Hausaufgabe") + 0.6);
  return (
    <Buehne titel="Einzel- oder Doppelstunde" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 560, s: 1.03 }, { t: 7.8, x: 960, y: 600, s: 1.03 }, NEUTRAL(11.0, 1.2)]}
      fokus={[R(word(0, "Einzelstunde") - 0.2, 110, 290, 1500, 130, C.blue), R(word(0, "Quiz") - 0.1, hausStart, 290, 540, 130, C.orange), R(cue(1), 110, 810, 1700, 170, C.green)]} dim={0.3}>
      <div style={{ position: "absolute", left: 110, top: 232, fontSize: 40, fontWeight: 800, opacity: sp(t, 0.5, 0.5) }}>Einzelstunde <span style={{ color: C.mute }}>45 Minuten</span></div>
      {bar(E, 290, 0.8)}
      <div style={{ position: "absolute", left: hausStart, top: 290, width: 540 * hg, height: 120, display: hg < 0.05 ? "none" : "flex", borderRadius: 18, border: `4px dashed ${C.orange}`, boxSizing: "border-box", overflow: "hidden", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.orange, whiteSpace: "nowrap" }}>{hg > 0.9 && <><Ic name="house" size={52} color={C.orange} sw={1.8} />Hausaufgabe</>}</div>
      <div style={{ position: "absolute", left: 110, top: 470, fontSize: 40, fontWeight: 800, opacity: sp(t, 2.4, 0.5) }}>Doppelstunde <span style={{ color: C.mute }}>90 Minuten</span></div>
      {bar(D, 530, 2.8)}
      <div style={{ position: "absolute", left: 110, top: 690, display: "flex", gap: 28, opacity: sp(t, 5.0, 0.6) }}>
        {[...new Map([...E, ...D].map((q) => [q[0], q])).values()].map(([n, , f]) => <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 34, fontWeight: 700 }}><div style={{ width: 28, height: 28, borderRadius: 8, background: f }} />{n}</div>)}
      </div>
      <Etikett x={110} y={810} w={1700} h={170} ab={cue(1) - 0.2} f={C.green} icon="file" t="Das Lösungsblatt enthält beide Pläne" size={54} sub="mit allen Schritten" subsize={38} />
    </Buehne>
  );
};

// ---------- 4 Vorbereitung in zehn Minuten
const Vorb = () => {
  const { t, cue, word } = useCues();
  const P = [["link", "Klassenlink testen", word(0, "Klassenlink"), C.blue], ["sliders", "Labore der Stunde ausprobieren", word(0, "Labore"), C.green], ["users", "Vierergruppen, ein Gerät je Gruppe", word(1, "Vierergruppen"), C.orange], ["copy", "Arbeitsblatt kopieren", word(1, "kopieren"), "#bf5af2"]];
  return (
    <Buehne titel="Vorbereitung in zehn Minuten" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 5.0, x: 800, y: 600, s: 1.04 }, NEUTRAL(9.6, 1.3)]}
      fokus={P.map((p, i) => R(p[2] - 0.2, 110, 225 + i * 195, 1100, 175, p[3]))} dim={0.35}>
      {P.map(([ic, n, at, f], i) => (
        <Karte key={n} x={110} y={225 + i * 195} w={1100} h={175} f={f} ab={0.4 + i * 0.25 + 0} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 28, padding: "0 34px" }}>
            <ZeichenSymbol name={ic} size={96} color={f} sw={1.6} ab={0.6 + i * 0.25 + 0} dauer={0.9} />
            <div style={{ flex: 1, fontSize: 48, fontWeight: 800, lineHeight: 1.12 }}>{n}</div>
            <div style={{ width: 100, height: 100, borderRadius: 50, border: `4px solid ${t > at + 0.5 ? C.green : "#48484a"}`, background: t > at + 0.5 ? C.green + "30" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ZeichenSymbol name="check" size={70} color={C.green} sw={2.8} ab={at + 0.4} dauer={0.5} />
            </div>
          </div>
        </Karte>
      ))}
      <Bild x={1260} y={225} w={550} h={760} src={imgSeite} ratio={0.94} fy={0.1} ab={0.8} f={C.blue} />
      <Zeiger x1={1700} y1={820} x2={1500} y2={470} ab={1.0} bis={2.0} klick={2.2} />
    </Buehne>
  );
};

// ---------- 5 Grenzen und Kamera
const Grenzen = () => {
  const { t, cue, word } = useCues();
  const sp1 = word(0, "sperren");
  const L = [["flag", "Lehrplanbezug", "ist ein Vorschlag", C.orange], ["ban", "Keine amtliche", "Zuordnung", C.red]];
  const b = word(1, "Bewerten");
  return (
    <Buehne titel="Grenzen und Kamera" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: 6.4, x: 1100, y: 580, s: 1.04 }, NEUTRAL(14.2, 1.3)]}
      fokus={[R(sp1 - 0.2, 110, 700, 830, 280, C.green), R(6.4, 0, 0, 0, 0, C.green, { aus: true }), R(b - 0.1, 110, 640, 830, 340, C.green)]} dim={0.3}>
      <Zeit von={0} bis={6.2}>
        <Karte x={110} y={225} w={1700} h={420} f={C.blue} ab={0.3}>
          <div style={{ position: "absolute", left: 40, top: 30, display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 800 }}><Ic name="globe" size={64} color={C.blue} sw={1.8} />ki-labor.daniel-alisch.site möchte</div>
          <div style={{ position: "absolute", left: 40, top: 130, display: "flex", alignItems: "center", gap: 24, fontSize: 52, fontWeight: 700, opacity: sp(t, 1.0, 0.5) }}><Ic name="camera" size={80} color={C.mute} sw={1.7} />Kamera<span style={{ color: C.mute, fontSize: 40, fontWeight: 600 }}>und</span><Ic name="mic" size={80} color={C.mute} sw={1.7} />Mikrofon verwenden</div>
          <div style={{ position: "absolute", left: 40, top: 270, display: "flex", gap: 30 }}>
            <div style={{ width: 380, height: 100, borderRadius: 50, background: sp1 - 0.2 < t ? C.green : "#3a3a3c", color: sp1 - 0.2 < t ? "#000" : C.text, fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, boxShadow: sp1 - 0.2 < t ? `0 0 34px ${C.green}` : "none" }}><Ic name="lock" size={50} color={sp1 - 0.2 < t ? "#000" : C.text} sw={2} />Blockieren</div>
            <div style={{ width: 380, height: 100, borderRadius: 50, background: "#2c2c2e", color: C.mute, fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>Zulassen</div>
          </div>
          <div style={{ position: "absolute", right: 40, top: 230, width: 600, fontSize: 40, fontWeight: 800, lineHeight: 1.25, opacity: sp(t, word(0, "nie") - 0.2, 0.5) }}><Marker ab={word(0, "nie")} bis={word(0, "nie") + 1.4} f={C.red}>Nie von allein</Marker> an. Nur auf Klick.</div>
        </Karte>
        <Etikett x={110} y={700} w={830} h={280} ab={1.3} f={C.red} icon="ban" t="Nie von allein" size={56} sub="Kamera und Mikrofon bleiben aus" subsize={38} />
        <Etikett x={980} y={700} w={830} h={280} ab={sp1 - 0.3} f={C.green} icon="lock" t="Für die Seite sperren" size={52} sub="Sie entscheiden, nicht die Seite" subsize={38} />

      </Zeit>
      <Zeit von={6.4}>
        {L.map(([ic, a, bb, f], i) => (
          <Karte key={a} x={110 + i * 860} y={225} w={840} h={330} f={f} ab={word(1, "Lehrplanbezug") - 0.3 + i * 0.5}>
            <div style={{ position: "absolute", left: 36, top: 40 }}><ZeichenSymbol name={ic} size={130} color={f} sw={1.5} ab={word(1, "Lehrplanbezug") + i * 0.5} dauer={1.0} /></div>
            <div style={{ position: "absolute", left: 200, top: 60, fontSize: 56, fontWeight: 800, lineHeight: 1.12 }}>{a}<br /><span style={{ color: f }}>{bb}</span></div>
          </Karte>
        ))}
        <Karte x={110} y={640} w={830} h={340} f={C.green} ab={b - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 30, fontSize: 36, fontWeight: 700, color: C.green }}>Bewerten Sie</div>
          <div style={{ position: "absolute", left: 36, top: 100, fontSize: 60, fontWeight: 800, lineHeight: 1.15 }}><Marker ab={b + 0.2} bis={b + 1.4} f={C.green}>die Begründung der Klasse</Marker></div>
          <div style={{ position: "absolute", right: 36, bottom: 24 }}><ZeichenSymbol name="check" size={90} color={C.green} sw={2.8} ab={b + 1.5} dauer={0.5} /></div>
        </Karte>
        <Karte x={980} y={640} w={830} h={340} f={C.red} ab={word(1, "nicht den") - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 30, fontSize: 36, fontWeight: 700, color: C.red }}>Nicht</div>
          <div style={{ position: "absolute", left: 36, top: 100, fontSize: 60, fontWeight: 800 }}>den Wortlaut<div style={{ position: "absolute", left: -8, top: 38, width: 440 * ease(t, word(1, "nicht den") + 0.5, word(1, "nicht den") + 1.1), height: 8, borderRadius: 4, background: C.red }} /></div>
          <div style={{ position: "absolute", right: 36, bottom: 24 }}><ZeichenSymbol name="x" size={90} color={C.red} sw={2.8} ab={word(1, "nicht den") + 1.0} dauer={0.5} /></div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "zehn-einheiten": Zehn, "das-arbeitsblatt": Blatt, "einzel-oder-doppelstunde": Stunde, "vorbereitung-in-zehn-minuten": Vorb, "grenzen-und-kamera": Grenzen,
};
