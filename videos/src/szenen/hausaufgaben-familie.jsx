// Studio-Stil (docs/videos-stil-studio.md): Vereinbarung zu Hause mit dem echten Blatt der Live-Seite und einem KI-Bild vom Kühlschrank.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Bewegt, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, Pfeil2, anteil } from "../studio-r3a.jsx";
import kuehl from "../img/studio/hausaufgaben-familie-kuehlschrank.jpg";
import blatt from "../img/studio/hausaufgaben-familie-blatt1.png";

// ---------- 1 Warum aufschreiben?
const Warum = () => {
  const { t, cue, word, end, dur } = useCues();
  const bl = word(1, "Eine kurze");
  const p = sp(t, bl, 0.7);
  return (
    <Buehne titel="Warum aufschreiben?" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04, d: 1.3 }, { t: bl - 0.2, x: 700, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 1100, 616, C.orange), R(word(0, "Die Schule") - 0.1, 1250, 205, 560, 190, C.blue), R(word(0, "Zu Hause") - 0.1, 1250, 420, 560, 200, C.green), R(bl, 668, 255, 365, 516, C.orange), R(word(1, "Streit") - 0.1, 1250, 640, 560, 355, C.red)]} dim={0.4}>
      <Bild x={110} y={205} w={1100} h={616} src={kuehl} ab={0.2} f={C.orange} ki zoom={[1, 1.04]} />
      <div style={{ position: "absolute", left: 668, top: 255, width: 365, height: 516, opacity: Math.min(1, p * 2), transform: `scale(${lerp(1.35, 1, p)}) rotate(${lerp(-4, 0.8, p)}deg)`, boxShadow: `0 ${30 * (1 - p) + 8}px ${60 * (1 - p) + 20}px rgba(0,0,0,0.6)`, borderRadius: 4, overflow: "hidden", background: "#fff" }}>
        <img src={blatt} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />
      </div>
      <Etikett x={110} y={845} w={1100} h={150} ab={cue(1)} f={C.orange} icon="paper" t="Ein Blatt am Kühlschrank" sub="Eltern und Kind unterschreiben" size={44} />
      <Etikett x={1250} y={205} w={560} h={190} ab={word(0, "Die Schule") - 0.2} f={C.blue} icon="school" t="Die Schule legt fest, was gilt" size={40} />
      <Etikett x={1250} y={420} w={560} h={200} ab={word(0, "Zu Hause") - 0.2} f={C.green} icon="house" t="Zu Hause: Wie geht Ihr Kind mit der Hilfe um?" size={38} />
      <Karte x={1250} y={640} w={560} h={355} f={C.red} ab={word(1, "Streit") - 0.4}>
        <div style={{ position: "absolute", left: 28, top: 20, fontSize: 34, fontWeight: 800, color: C.red }}>Streit im Alltag</div>
        {["Darf ich das?", "Nein!", "Doch!"].map((tx, i) => (
          <div key={tx} style={{ position: "absolute", left: 28 + (i % 2) * 160, top: 90 + i * 70, padding: "8px 24px", borderRadius: 26, background: "#2c2c2e", border: `3px solid ${C.red}`, fontSize: 34, fontWeight: 700, opacity: sp(t, word(1, "Streit") + i * 0.4, 0.4) * (1 - ease(t, word(1, "weiß") - 0.2, word(1, "weiß") + 0.3)) }}>{tx}</div>
        ))}
        <div style={{ position: "absolute", left: 28, top: 250, width: 500, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green, opacity: ease(t, word(1, "weiß") - 0.1, word(1, "weiß") + 0.5) }}>
          <ZeichenSymbol name="check" size={64} color={C.green} sw={2.8} ab={word(1, "weiß")} dauer={0.5} />Jeder weiß, was gilt
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Gemeinsam aushandeln
const Aushandeln = () => {
  const { t, cue, word, end, dur } = useCues();
  const BL = { x: 110, y: 205, w: 560, h: 792 };
  const sw = ease(t, cue(1) - 0.3, cue(1) + 0.3);
  const six = [
    ["check", "Wann KI erlaubt ist", C.green, word(1, "wann KI")],
    ["ban", "Wann nicht", C.red, word(1, "wann nicht")],
    ["tag", "Wie gekennzeichnet wird", C.blue, word(1, "gekennzeichnet")],
    ["search", "Wie geprüft wird", C.orange, word(1, "geprüft")],
    ["clock", "Welche Zeiten gelten", C.blue, word(1, "Zeiten")],
    ["users", "Was bei Streit passiert", C.red, word(1, "Streit")],
  ];
  const tb = anteil(BL, 0.04, 0.2, 0.92, 0.38);
  const bars = [["verordnet", 0.3, C.mute, 1.2], ["mit ausgehandelt", 0.92, C.green, word(0, "mit aushandelt") - 0.1]];
  return (
    <Buehne titel="Gemeinsam aushandeln" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 1000, y: 580, s: 1.04, d: 1.3 }, { t: cue(1), x: 1000, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, BL.x, BL.y, BL.w, BL.h, C.blue), R(bars[1][3], 1020, 205, 400, 790, C.green), R(cue(1), tb.x, tb.y, tb.w, tb.h, C.blue), ...six.map((s, i) => R(s[3] - 0.1, 720 + (i % 2) * 560, 205 + Math.floor(i / 2) * 260, 530, 235, s[2]))]} dim={0.4}>
      <Bild {...BL} src={blatt} ab={0.2} f={C.blue} fit="fill" zoom={[1, 1]} />
      <div style={{ opacity: 1 - sw }}>
        <Karte x={720} y={205} w={1090} h={790} f={C.green} ab={0.6}>
          <div style={{ position: "absolute", left: 36, top: 24, fontSize: 38, fontWeight: 800, color: C.mute }}>Regeln, die wirken</div>
        </Karte>
        {bars.map(([n, v, f, at], i) => {
          const h = 520 * v * ease(t, at, at + 1.0);
          return (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: 860 + i * 430, top: 880 - h, width: 300, height: h, borderRadius: 18, background: f, boxShadow: i ? `0 0 40px ${C.green}` : "none" }} />
              <div style={{ position: "absolute", left: 800 + i * 430, top: 900, width: 420, textAlign: "center", fontSize: 40, fontWeight: 800, color: f, opacity: sp(t, at, 0.5) }}>{n}</div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 740, top: 150 + 100, width: 1050, textAlign: "center", fontSize: 44, fontWeight: 800, opacity: sp(t, bars[1][3] + 0.8, 0.5) }}>
          <Marker ab={bars[1][3] + 0.9} bis={bars[1][3] + 2.2} f={C.green}>werden eher eingehalten</Marker>
        </div>
      </div>
      <div style={{ opacity: sw }}>
        {six.map(([ic, n, f, at], i) => (
          <Kachel key={n} x={720 + (i % 2) * 560} y={205 + Math.floor(i / 2) * 260} w={530} h={235} ab={at - 0.3} f={f} icon={ic} t={n} nr={i + 1} size={38} />
        ))}
      </div>
    </Buehne>
  );
};

// ---------- 3 Sätze zum Übernehmen
const Saetze = () => {
  const { t, cue, word, end, dur } = useCues();
  const S = [["edit", "Selbst versuchen", "Zuerst der eigene Kopf", C.blue, word(0, "zuerst selbst"), "Wir versuchen zuerst selbst,"], ["bot", "Die KI fragen", "mit einer klaren Frage", C.orange, word(0, "dann fragen"), "dann fragen wir die KI,"], ["search", "Prüfen", "Fakten kontrollieren", C.green, word(0, "dann prüfen"), "dann prüfen wir."]];
  const ef = word(1, "Kannst du es nicht");
  return (
    <Buehne titel="Sätze zum Übernehmen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 500, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...S.map((s, i) => R(s[4] - 0.2, 110 + i * 600, 205, 500, 270, s[3])), R(cue(1), 110, 730, 1000, 265, C.blue), R(ef - 0.1, 1150, 730, 660, 125, C.green), R(ef + 1.2, 1150, 870, 660, 125, C.orange)]} dim={0.4}>
      {S.map(([ic, n, sub, f, at], i) => (
        <Kachel key={n} x={110 + i * 600} y={205} w={500} h={270} ab={0.4 + i * 0.3} f={f} icon={ic} t={n} sub={sub} nr={i + 1} size={42} />
      ))}
      <Pfeil2 x1={620} y1={340} x2={700} y2={340} ab={S[1][4] - 0.5} f={C.mute} />
      <Pfeil2 x1={1220} y1={340} x2={1300} y2={340} ab={S[2][4] - 0.5} f={C.mute} />
      <Karte x={110} y={500} w={1700} h={200} f={C.blue} ab={0.9}>
        <div style={{ position: "absolute", left: 40, top: 26, fontSize: 30, fontWeight: 700, color: C.mute }}>Ein Satz, der trägt</div>
        <div style={{ position: "absolute", left: 40, top: 84, width: 1620, fontSize: 56, fontWeight: 800, lineHeight: 1.2 }}>
          {S.map(([, , , f, at, tx], i) => <span key={i}>{t >= at - 0.1 ? <Marker ab={at} bis={at + 1.4} f={f}>{tx}</Marker> : <span style={{ opacity: 0.25 }}>{tx}</span>}{i < 2 ? " " : ""}</span>)}
        </div>
      </Karte>
      <Karte x={110} y={730} w={1000} h={265} f={C.blue} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 40, top: 26, fontSize: 30, fontWeight: 700, color: C.mute }}>Und</div>
        <div style={{ position: "absolute", left: 40, top: 76, width: 920, fontSize: 52, fontWeight: 800, lineHeight: 1.2 }}>
          Was du abgibst, <Marker ab={word(1, "erklärst") } bis={word(1, "erklärst") + 1.4} f={C.blue}>erklärst du in eigenen Worten.</Marker>
        </div>
      </Karte>
      <Etikett x={1150} y={730} w={660} h={125} ab={ef - 0.2} f={C.green} icon="check" t="Kannst du es erklären: verstanden" size={34} />
      <Etikett x={1150} y={870} w={660} h={125} ab={ef + 1.0} f={C.orange} icon="hourglass" t="Kannst du es nicht: noch nicht verstanden" size={34} />
    </Buehne>
  );
};

// ---------- 4 Die Schule geht vor
const SchuleVor = () => {
  const { t, cue, word, end, dur } = useCues();
  const a = word(0, "zwölf"), b = word(0, "fünfzehn");
  const x = lerp(300, 1560, ease(t, b - 0.2, b + 1.2));
  const sl = word(1, "Wenn die");
  return (
    <Buehne titel="Die Schule geht vor" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04, d: 1.3 }, { t: sl - 0.3, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 110, 205, 1700, 400, C.blue), R(a - 0.1, 140, 400, 800, 190, C.orange), R(b - 0.1, 980, 400, 800, 190, C.green), R(sl, 110, 640, 640, 355, C.red), R(cue(1) + 1.2, 950, 640, 860, 355, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={1700} h={400} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 22, fontSize: 36, fontWeight: 800, color: C.mute }}>Vorschläge, kein Regelwerk</div>
        <div style={{ position: "absolute", left: 300, top: 120, width: 1260, height: 14, borderRadius: 7, background: "#3a3a3c" }} />
        <div style={{ position: "absolute", left: 300, top: 120, width: x - 300, height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${C.orange}, ${C.green})` }} />
        <div style={{ position: "absolute", left: x - 34, top: 93, width: 68, height: 68, borderRadius: 34, background: "#fff", boxShadow: `0 0 30px ${C.blue}` }} />
        <div style={{ position: "absolute", left: 60, top: 92, fontSize: 48, fontWeight: 900, color: C.orange }}>12</div>
        <div style={{ position: "absolute", left: 1610, top: 92, fontSize: 48, fontWeight: 900, color: C.green }}>15</div>
      </Karte>
      <Kachel x={140} y={400} w={800} h={190} ab={a - 0.3} f={C.orange} icon="users" t="Mit zwölf: etwas enger" sub="erst selbst, Erwachsene in der Nähe" size={40} />
      <Kachel x={980} y={400} w={800} h={190} ab={b - 0.3} f={C.green} icon="userCheck" t="Mit fünfzehn: mehr Eigenverantwortung" sub="eigener Entwurf, Rückmeldung holen" size={38} />
      <Karte x={110} y={640} w={640} h={355} f={C.red} ab={sl - 0.3}>
        <div style={{ position: "absolute", left: 40, top: 30 }}><ZeichenSymbol name="school" size={150} color={C.red} sw={1.4} ab={sl} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 40, top: 210, width: 560, fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>Lehrkraft sagt etwas anderes</div>
      </Karte>
      <Pfeil2 x1={770} y1={800} x2={930} y2={800} ab={sl + 1.0} f={C.blue} sw={8} />
      <Karte x={950} y={640} w={860} h={355} f={C.blue} ab={sl + 1.0}>
        <div style={{ position: "absolute", left: 24, top: 24, width: 235, height: 307, borderRadius: 10, overflow: "hidden", background: "#fff" }}><img src={blatt} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></div>
        <div style={{ position: "absolute", left: 290, top: 40, width: 540, fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>Dann gilt die Schule</div>
        <div style={{ position: "absolute", left: 290, top: 190, width: 540, fontSize: 38, fontWeight: 700, color: C.orange, lineHeight: 1.25, display: "flex", gap: 14, alignItems: "center", opacity: sp(t, word(1, "Fragen Sie"), 0.5) }}><Ic name="help" size={56} color={C.orange} sw={1.8} />Im Zweifel nachfragen</div>
      </Karte>
      <Stempel x={1300} y={235} t="SCHULE GEHT VOR" f={C.red} ab={cue(1) + 1.6} rot={-5} size={44} />
    </Buehne>
  );
};

// ---------- 5 Zum Aufhängen
const Aufhaengen = () => {
  const { t, cue, word, end, dur } = useCues();
  const BL = { x: 110, y: 205, w: 560, h: 792 };
  const ch = (px, py) => ({ x: BL.x + (px / 1075) * BL.w - 17, y: BL.y + (py / 1521) * BL.h - 17 });
  const checks = [[190, 393, 0.8], [190, 537, 1.8], [610, 393, 2.8], [610, 593, 3.8]].map(([px, py, d]) => ({ ...ch(px, py), at: d }));
  const hg = word(1, "Hängen Sie"), dt = word(1, "Datum");
  const tage = Array.from({ length: 28 }, (_, i) => i + 1);
  const ring = ease(t, dt + 0.3, dt + 1.0);
  return (
    <Buehne titel="Zum Aufhängen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04, d: 1.3 }, { t: hg - 0.2, x: 1200, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, BL.x, BL.y, BL.w, BL.h, C.blue), R(hg, 720, 205, 640, 358, C.orange), R(dt - 0.1, 720, 600, 1090, 395, C.green)]} dim={0.4}>
      <Bild {...BL} src={blatt} ab={0.2} f={C.blue} fit="fill" zoom={[1, 1]} />
      {checks.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: c.x, top: c.y, opacity: sp(t, c.at, 0.3) }}><ZeichenSymbol name="check" size={34} color={C.green} sw={3.4} ab={c.at} dauer={0.4} /></div>
      ))}
      <Bild x={720} y={205} w={640} h={358} src={kuehl} ab={1.0} f={C.orange} ki zoom={[1, 1.04]} />
      <div style={{ position: "absolute", left: 1040, top: 234, width: 206, height: 290, borderRadius: 3, overflow: "hidden", background: "#fff", opacity: sp(t, hg + 0.4, 0.6), transform: `scale(${lerp(1.5, 1, sp(t, hg + 0.4, 0.6))})`, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}><img src={blatt} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></div>
      <Etikett x={1400} y={205} w={410} h={358} ab={1.6} f={C.orange} icon="pin" t="Sichtbar aufhängen" size={40} />
      <Karte x={720} y={600} w={1090} h={395} f={C.green} ab={2.5}>
        <div style={{ position: "absolute", left: 36, top: 18, fontSize: 36, fontWeight: 800, color: C.green }}>Datum zum Überprüfen</div>
        {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d, i) => <div key={d} style={{ position: "absolute", left: 50 + i * 144, top: 78, width: 120, textAlign: "center", fontSize: 28, fontWeight: 700, color: C.mute }}>{d}</div>)}
        {tage.map((n, i) => (
          <div key={n} style={{ position: "absolute", left: 50 + (i % 7) * 144, top: 112 + Math.floor(i / 7) * 66, width: 120, height: 54, borderRadius: 14, background: n === 28 && ring > 0.5 ? C.green : "#26262a", color: n === 28 && ring > 0.5 ? "#000" : C.text, fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, 2.8 + (i % 7) * 0.04 + Math.floor(i / 7) * 0.1, 0.4) }}>{n}</div>
        ))}
        <svg style={{ position: "absolute", left: 50 + 6 * 144 - 20, top: 112 + 3 * 66 - 20, width: 160, height: 94, overflow: "visible" }}>
          <ellipse cx={80} cy={47} rx={74} ry={40} fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} style={{ filter: `drop-shadow(0 0 10px ${C.orange})` }} />
        </svg>
        <div style={{ position: "absolute", left: 50, top: 358, width: 980, fontSize: 30, fontWeight: 700, color: C.orange, opacity: ease(t, dt + 0.9, dt + 1.4) }}>In ein paar Wochen: passt die Vereinbarung noch?</div>
      </Karte>
      <Ton name="klick" at={dt + 1.0} gain={0.6} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "warum-aufschreiben": Warum, "gemeinsam-aushandeln": Aushandeln, "saetze-zum-uebernehmen": Saetze, "die-schule-geht-vor": SchuleVor, "zum-aufhaengen": Aufhaengen,
};
