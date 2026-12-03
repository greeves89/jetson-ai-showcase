// Studio-Stil (docs/videos-stil-studio.md): Kamera, Fokus, echte Chat-Ausgaben, kein Platzhalter.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, Erscheint, ZeichenSymbol, Marker, Zaehler, Bewegt, sendeZeit, Ton } from "../studio.jsx";

const R = (t, x, y, w, h, f, extra) => ({ t, x, y, w, h, f, ...extra });
const NEUTRAL = (t, d = 1.3) => ({ t, x: 960, y: 540, s: 1, d });

// Beschriftung mit Symbol, erscheint an einer Zeit
const Etikett = ({ x, y, w, h = 90, ab, f = C.blue, icon, t: text, size = 40, sub }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={26}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
      {icon && <ZeichenSymbol name={icon} size={Math.min(72, h * 0.6)} color={f} sw={1.7} ab={ab + 0.2} />}
      <div><div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>{sub && <div style={{ fontSize: 34, color: C.mute, fontWeight: 500, marginTop: 4 }}>{sub}</div>}</div>
    </div>
  </Karte>
);

// ---------- 1 Die Textwand
const WAND = "# Bruchrechnung\nDie Bruchrechnung ist ein Teilgebiet der Arithmetik und befasst sich mit dem Rechnen mit rationalen Zahlen, die als Quotient zweier ganzer Zahlen dargestellt werden. Ein Bruch besteht aus einem Zähler, einem Nenner und einem Bruchstrich.\n# Grundbegriffe\n- Zähler: gibt an, wie viele Teile betrachtet werden.\n- Nenner: gibt an, in wie viele gleiche Teile das Ganze zerlegt ist.\n- Unterschieden werden echte Brüche, unechte Brüche und gemischte Zahlen.\n# Rechenregeln\nBeim Addieren und Subtrahieren gleichnamiger Brüche werden die Zähler addiert beziehungsweise subtrahiert, während der Nenner unverändert bleibt. Ungleichnamige Brüche müssen zunächst auf den Hauptnenner erweitert werden, der als kleinstes gemeinsames Vielfaches der Nenner bestimmt wird.\nBei der Multiplikation werden Zähler mit Zähler und Nenner mit Nenner multipliziert. Die Division durch einen Bruch entspricht der Multiplikation mit dem Kehrwert.\n# Kürzen und Erweitern\nDurch Kürzen mit dem größten gemeinsamen Teiler wird ein Bruch vereinfacht, ohne seinen Wert zu verändern. Weitere Ausführungen betreffen Dezimalbrüche, Prozentrechnung und Bruchgleichungen.";

const Textwand = () => {
  const { t } = useCues();
  const A = [
    { wer: "du", text: "Erklär Bruchrechnung", ab: 0.9, cps: 16 },
    { wer: "ki", text: WAND, ab: 2.75, denk: 0.6, bis: 7.5, p: 1.7 },
  ];
  const B = [
    { wer: "du", text: "Ich bin in Klasse 8 und verstehe das Kürzen nicht. Erklär es kurz, mit einem Beispiel.", ab: 8.1, cps: 46 },
    { wer: "ki", text: "Kürzen heißt: oben und unten durch dieselbe Zahl teilen. Beispiel: 4/8 geteilt durch 4 ergibt 1/2. Probier du: Was ist 6/9?", ab: 10.5, denk: 0.5, bis: 12.4 },
  ];
  const zzz = (t0, x, s) => {
    const a = t - t0;
    if (a < 0) return null;
    return <div key={t0} style={{ position: "absolute", left: x + Math.sin(a * 2) * 14, top: 250 - a * 70, fontSize: s, fontWeight: 900, color: C.orange, opacity: Math.max(0, 1 - a / 1.8) * Math.min(1, a * 3) }}>Z</div>;
  };
  return (
    <Buehne titel="Die Textwand" f={C.orange}
      kamera={[{ t: 0, x: 960, y: 540, s: 1 }, { t: 0.7, x: 760, y: 760, s: 1.3, d: 1 }, { t: 2.6, x: 960, y: 520, s: 1.06, d: 1.3 }, { t: 7.7, x: 960, y: 540, s: 1, d: 1.4 }]}
      fokus={[R(0.9, 210, 883, 1500, 112, C.blue), R(2.9, 210, 281, 1500, 590, C.orange), R(7.7, 0, 0, 0, 0, C.orange, { aus: true }), R(8.0, 1000, 235, 820, 700, C.green)]} dim={0.45}>
      <Bewegt ab={7.7} bis={9.0} dx={-170} dy={60} s={0.6} hell={0.55} ursprung="210px 205px">
        <ChatFenster x={210} y={205} w={1500} h={790} titel="KI-Chat" msgs={A} size={34} f={C.blue} fk={C.orange} />
        <div style={{ position: "absolute", left: 1430, top: 216, width: 250, height: 54, borderRadius: 27, background: "#2c2c2e", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 32, fontWeight: 700, color: C.orange, opacity: sp(t, 3.2, 0.5) }}>
          <Zaehler von={0} bis={150} ab={3.35} dauer={4.1} /> Wörter
        </div>
        {zzz(6.4, 1520, 90)}{zzz(7.0, 1590, 120)}{zzz(7.6, 1480, 70)}
      </Bewegt>
      <Etikett x={60} y={800} w={900} h={110} ab={8.4} f={C.red} icon="frown" t="Ohne Kontext: eine Textwand" />
      <Etikett x={1000} y={176} w={420} h={52} ab={8.0} f={C.green} t="Mit Kontext" size={34} />
      <ChatFenster x={1000} y={235} w={820} h={700} titel="KI-Chat" msgs={B} size={36} ab={7.85} f={C.green} fk={C.green} />
    </Buehne>
  );
};

// ---------- 2 Sie muss raten
const Raten = () => {
  const { t, cue, word } = useCues();
  const zeilen = [["cap", "Klasse", C.blue, word(0, "Klasse")], ["check", "Was du schon kannst", C.green, word(0, "was du schon")], ["frown", "Was dich nervt", C.red, word(0, "nervt")]];
  const bars = [["Klasse 5", 0.32], ["Klasse 8", 0.6], ["Klasse 12", 0.95], ["Studium", 0.5], ["Profi", 0.28]];
  const bt = cue(1) + 0.2;
  return (
    <Buehne titel="Sie muss raten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.5, x: 800, y: 520, s: 1.06 }, { t: 4.4, x: 960, y: 540, s: 1, d: 1.4 }, { t: cue(1) - 0.1, x: 1030, y: 520, s: 1.05 }, NEUTRAL(10.4, 1.4)]}
      fokus={[R(word(0, "Klasse") - 0.1, 110, 290, 620, 170, C.blue), R(word(0, "was du schon") - 0.1, 110, 485, 620, 170, C.green), R(word(0, "nervt") - 0.1, 110, 680, 620, 170, C.red), R(5.6, 760, 340, 280, 280, C.orange), R(cue(1), 1180, 210, 630, 700, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={620} h={700} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 36, fontWeight: 700, color: C.mute }}>Was die KI nicht sieht</div>
      </Karte>
      {zeilen.map(([ic, n, f, at], i) => (
        <Karte key={n} x={130} y={290 + i * 195} w={580} h={170} f={f} ab={0.3 + i * 0.25} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
            <ZeichenSymbol name={ic} size={80} color={f} sw={1.6} ab={0.5 + i * 0.25} />
            <div style={{ flex: 1, fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            <div style={{ fontSize: 96, fontWeight: 900, color: f, transform: `translateY(${Math.sin(t * 4 + i) * 6}px) rotate(${Math.sin(t * 3 + i) * 8}deg)` }}>?</div>
          </div>
        </Karte>
      ))}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {zeilen.map(([, , f, at], i) => {
          const p = ease(t, 0.9 + i * 0.25, 1.6 + i * 0.25);
          const y0 = 375 + i * 195;
          return <line key={i} x1={715} y1={y0} x2={lerp(715, 790, p)} y2={lerp(y0, 480, p)} stroke={f} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 14" />;
        })}
      </svg>
      <Kreis x={760} y={340} s={280} f={C.orange} icon="bot" ab={0.4} glow={30} />
      {[0, 1, 2].map((i) => {
        const a = sp(t, 1.0 + i * 0.3, 0.6), ang = t * 1.4 + i * 2.1;
        return <div key={i} style={{ position: "absolute", left: 900 + Math.cos(ang) * 170 - 20, top: 480 + Math.sin(ang) * 170 - 40, fontSize: 80, fontWeight: 900, color: C.orange, opacity: a * 0.9 }}>?</div>;
      })}
      <Karte x={1180} y={205} w={630} h={700} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 36, fontWeight: 700, color: C.mute }}>{t < bt ? "Sie probiert Erklärungen aus ..." : "Wie sie die Erklärung wählt"}</div>
        {bars.map(([n, v], i) => {
          const unruhe = 1 - ease(t, bt, bt + 0.8);
          const h = Math.max(8, 360 * (v * ease(t, bt, bt + 0.9) + (1 - ease(t, bt, bt + 0.9)) * (0.5 + 0.4 * Math.sin(t * 3.1 + i * 1.7))) * ease(t, 0.6 + i * 0.1, 1.2 + i * 0.1) * (0.85 + 0.15 * unruhe));
          const mitte = i === 2 && t > bt;
          return (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: 40 + i * 112, top: 470 - h, width: 84, height: h, borderRadius: 12, background: mitte ? C.orange : "#48484a", boxShadow: mitte ? `0 0 28px ${C.orange}` : "none" }} />
              <div style={{ position: "absolute", left: 28 + i * 112, top: 485, width: 108, textAlign: "center", fontSize: 28, fontWeight: 600, color: C.mute, lineHeight: 1.1 }}>{n}</div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 30, top: 570, width: 570, fontSize: 44, fontWeight: 800, lineHeight: 1.25, opacity: sp(t, cue(1) - 0.2, 0.5) }}>
          <Marker ab={word(1, "Raten ergibt")} bis={word(1, "Raten ergibt") + 1.4}>Raten ergibt Durchschnitt.</Marker>
          <div style={{ fontSize: 36, fontWeight: 500, color: C.mute, marginTop: 12 }}>Passt für kaum jemanden.</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Rolle und Kontext
const Rolle = () => {
  const { t, cue, word } = useCues();
  const m1 = { wer: "du", text: "Du bist ein geduldiger Nachhilfelehrer.", ab: word(0, "Du bist") - 0.1, cps: 20 };
  const s1 = sendeZeit(m1);
  const m2 = { wer: "du", text: "Ich bin in Klasse acht und verstehe das Kürzen nicht.", ab: 7.7, cps: 28 };
  const s2 = sendeZeit(m2);
  const msgs = [
    { wer: "ki", text: "Hallo! Womit kann ich dir helfen?", ab: 0.5, denk: 0.5, bis: 2.4 },
    { ...m1, marks: [{ text: "geduldiger Nachhilfelehrer", ab: s1 + 0.15, f: C.blue }] },
    { wer: "ki", text: "Gern, das mache ich. Worum geht es?", ab: s1 + 0.1, denk: 0.3, bis: s1 + 0.7 },
    { ...m2, marks: [{ text: "Klasse acht", ab: s2 + 0.15, f: C.green }, { text: "Kürzen", ab: s2 + 0.5, f: C.green }] },
    { wer: "ki", text: "Alles klar. Fangen wir mit einem Beispiel an: 4/8 sind eine halbe Pizza.", ab: s2 + 0.1, denk: 0.4, bis: 11.8 },
  ];
  return (
    <Buehne titel="Rolle und Kontext" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.9, x: 1300, y: 560, s: 1.12 }, { t: 4.3, x: 640, y: 640, s: 1.22 }, { t: 7.5, x: 960, y: 560, s: 1.04 }, NEUTRAL(10.6, 1.3)]}
      fokus={[R(1.0, 1230, 205, 580, 360, C.blue), R(2.6, 1230, 600, 580, 390, C.green), R(m1.ab, 110, 878, 1060, 112, C.blue), R(m2.ab, 110, 878, 1060, 112, C.green)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1060} h={785} titel="KI-Chat" msgs={msgs} size={36} f={C.blue} />
      <Karte x={1230} y={205} w={580} h={360} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 28, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: C.blue, color: "#000", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
          <div style={{ fontSize: 56, fontWeight: 800, color: C.blue }}>Rolle</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 150 }}><ZeichenSymbol name="user" size={150} color={C.blue} sw={1.4} ab={1.3} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 220, top: 170, width: 330, fontSize: 40, fontWeight: 600, lineHeight: 1.2 }}>Wer soll sie sein?</div>
      </Karte>
      <Karte x={1230} y={600} w={580} h={390} f={C.green} ab={2.6}>
        <div style={{ position: "absolute", left: 36, top: 28, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: C.green, color: "#000", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
          <div style={{ fontSize: 56, fontWeight: 800, color: C.green }}>Kontext</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 150 }}><ZeichenSymbol name="cap" size={150} color={C.green} sw={1.4} ab={2.9} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 220, top: 160, width: 330, fontSize: 40, fontWeight: 600, lineHeight: 1.2 }}>Wer bist du, was weißt du?</div>
      </Karte>
      {/* Ankersymbol für den Match-Cut zur nächsten Szene */}
      <div style={{ position: "absolute", left: 1260, top: 740, opacity: ease(t, 9.4, 10.2) }}>
        <Kreis flow s={170} f={C.green} icon="cap" ab={0} glow={0} />
      </div>
    </Buehne>
  );
};

// ---------- 4 Aufgabe und Format
const ANTWORT = "# Kürzen in drei Schritten\n1. Suche eine Zahl, durch die oben und unten teilbar sind.\n2. Teile Zähler und Nenner durch diese Zahl.\n3. Prüfe, ob es noch weiter geht.\nBeispiel: Du hast 4 von 8 Pizzastücken. Das ist 4/8. Teile oben und unten durch 4, dann bleibt 1/2. Du hast die Hälfte.\nDen Nenner (die Zahl unten) erkläre ich dir gern noch einmal.";
const Aufgabe = () => {
  const { t, word } = useCues();
  const R4 = [
    ["Thema", "book", C.blue, "Brüche kürzen.", 0.4],
    ["Aufgabe", "list", C.blue, "Erkläre es in drei Schritten,", word(0, "Erkläre")],
    ["Beispiel", "edit", C.orange, "mit einem Beispiel aus dem Alltag,", word(0, "mit einem Beispiel")],
    ["Format", "scale", C.green, "in kurzen Sätzen.", word(0, "in kurzen")],
    ["Grenze", "ban", C.red, "Keine Fachwörter ohne Erklärung.", word(1, "Zum Beispiel")],
  ];
  const msgs = [{ wer: "ki", text: ANTWORT, ab: 2.9, denk: 0.5, bis: 13.8 }];
  return (
    <Buehne titel="Aufgabe und Format" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 800, y: 540, s: 1.05 }, { t: 8.3, x: 1150, y: 540, s: 1.05, d: 1.5 }, NEUTRAL(13.4, 1.4)]}
      fokus={[...R4.map((r, i) => R(r[4] - 0.1, 130, 322 + i * 128, 840, 120, r[2])), R(13.0, 1040, 205, 770, 790, C.orange, {})]} dim={0.4}>
      <Karte x={110} y={205} w={880} h={785} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 160, top: 26, fontSize: 40, fontWeight: 800 }}>Dein Prompt</div>
      </Karte>
      <div style={{ position: "absolute", left: 135, top: 222 }}><Kreis flow s={96} f={C.orange} icon="edit" ab={0.3} glow={10} /></div>
      {R4.map(([n, ic, f, txt, at], i) => {
        const p = lin(t, at, at + 1.5);
        return (
          <div key={n} style={{ position: "absolute", left: 150, top: 335 + i * 128, width: 800, opacity: sp(t, at - 0.15, 0.5) }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "4px 22px 4px 14px", borderRadius: 999, background: f + "30", border: `3px solid ${f}`, fontSize: 34, fontWeight: 800, color: f }}>
              <Ic name={ic} size={38} color={f} sw={2} />{n}
            </div>
            <div style={{ fontSize: 46, fontWeight: 600, marginTop: 10, whiteSpace: "nowrap" }}>{txt.slice(0, Math.round(txt.length * p))}<span style={{ display: "inline-block", width: 4, height: 46, background: f, marginLeft: 3, opacity: p < 1 && Math.sin(t * 14) > -0.2 ? 1 : 0, verticalAlign: "text-bottom" }} /></div>
          </div>
        );
      })}
      <ChatFenster x={1040} y={205} w={770} h={785} titel="Antwort" msgs={msgs} size={34} eingabe={false} ab={2.6} f={C.orange} fk={C.orange} />
    </Buehne>
  );
};

// ---------- 5 Hinweise statt Lösung
const Hinweis = () => {
  const { t, word } = useCues();
  const m1 = { wer: "du", text: "Gib mir nur einen Tipp, ich probiere es selbst.", ab: word(0, "Gib mir") - 0.15, cps: 22 };
  const s1 = sendeZeit(m1);
  const msgs = [{ wer: "ki", text: "Bereit? Zeig mir deine Aufgabe.", ab: 0.6, denk: 0.4, bis: 2.2 }, m1, { wer: "ki", text: "Tipp: Bring zuerst die 5 auf die andere Seite. Was bleibt dann übrig?", ab: s1 + 0.1, denk: 0.5, bis: s1 + 2.3 }];
  const sperre = ease(t, word(0, "Lösung") - 0.3, word(0, "Lösung") + 0.4);
  const k1 = 9.6, k2 = 10.5;
  return (
    <Buehne titel="Hinweise statt Lösung" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.5, x: 560, y: 560, s: 1.12 }, { t: m1.ab - 0.3, x: 1260, y: 620, s: 1.2 }, { t: 9.1, x: 800, y: 540, s: 1.06 }, NEUTRAL(11.1, 1.3)]}
      fokus={[R(0.6, 110, 330, 720, 130, C.blue), R(word(0, "Lösung") - 0.1, 140, 470, 660, 130, C.red), R(m1.ab, 880, 878, 930, 112, C.orange), R(k1 - 0.1, 140, 685, 660, 255, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={720} h={785} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 36, fontWeight: 700, color: C.mute }}>Aufgabe</div>
        <div style={{ position: "absolute", left: 0, top: 120, width: 720, textAlign: "center", fontSize: 100, fontWeight: 800, letterSpacing: -2 }}>3x + 5 = 20</div>
      </Karte>
      <div style={{ position: "absolute", left: 140, top: 470, width: 660, height: 130, borderRadius: 26, background: "#2c2c2e", border: `3px dashed ${lerp(0, 1, sperre) > 0.5 ? C.red : C.mute}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontSize: 46, fontWeight: 700, color: C.mute, opacity: sp(t, 0.8, 0.6) }}>
        <ZeichenSymbol name="lock" size={72} color={sperre > 0.5 ? C.red : C.mute} ab={0.9} />Lösung
        <div style={{ position: "absolute", left: 20, top: 63, width: 620 * sperre, height: 6, borderRadius: 3, background: C.red }} />
      </div>
      <Erscheint ab={k1 - 0.5} x={150} y={620} w={640}><div style={{ fontSize: 34, fontWeight: 700, color: C.green }}>Dein Weg</div></Erscheint>
      {[["3x = 15", k1], ["x = 5", k2]].map(([s, at], i) => (
        <div key={s} style={{ position: "absolute", left: 150, top: 690 + i * 120, width: 640, height: 100, borderRadius: 24, background: C.green + "22", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 30px", fontSize: 60, fontWeight: 800, opacity: sp(t, at, 0.4) }}>
          {s.slice(0, Math.round(s.length * lin(t, at, at + 0.7)))}
          {i === 1 && <div style={{ position: "absolute", right: 24, top: 12 }}><ZeichenSymbol name="check" size={72} color={C.green} sw={2.6} ab={at + 0.8} dauer={0.6} /></div>}
        </div>
      ))}
      <ChatFenster x={880} y={205} w={930} h={785} titel="KI-Chat" msgs={msgs} size={38} ab={0.4} f={C.orange} fk={C.orange} />
    </Buehne>
  );
};

// ---------- 6 Lass dich abfragen
const Abfragen = () => {
  const { t, word } = useCues();
  const m1 = { wer: "du", text: "Stell mir fünf Fragen, eine nach der anderen. Sag mir am Ende, was ich üben soll.", ab: word(0, "Stell mir") - 0.1, cps: 30 };
  const s1 = sendeZeit(m1);
  const m2 = { wer: "du", text: "1/2", ab: 7.6, cps: 6 };
  const s2 = sendeZeit(m2);
  const m3 = { wer: "du", text: "3/4", ab: 10.0, cps: 6 };
  const s3 = sendeZeit(m3);
  const msgs = [m1,
    { wer: "ki", text: "Frage 1: Was ergibt 6/12 gekürzt?", ab: s1 + 0.1, denk: 0.5, bis: 6.9 }, m2,
    { wer: "ki", text: "Richtig! Frage 2: Kürze 9/12.", ab: s2 + 0.1, denk: 0.4, bis: 9.8 }, m3,
    { wer: "ki", text: "Stark! Zwei von fünf sind geschafft.", ab: s3 + 0.1, denk: 0.4, bis: 12.0 }];
  const zustand = (i) => (i === 0 ? (t < s2 ? (t > 6.5 ? "jetzt" : "gleich") : "fertig") : i === 1 ? (t < s3 ? (t > s2 + 0.1 ? "jetzt" : "gleich") : "fertig") : i === 2 && t > s3 + 0.1 ? "jetzt" : "gleich");
  return (
    <Buehne titel="Lass dich abfragen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.5, x: 620, y: 600, s: 1.12 }, { t: 6.0, x: 1000, y: 560, s: 1.04 }, NEUTRAL(11.0, 1.3)]}
      fokus={[R(m1.ab, 110, 878, 1000, 112, C.blue), R(5.8, 1160, 270, 650, 500, C.green), R(word(0, "am Ende") - 0.1, 1160, 780, 650, 95, C.orange), R(word(1, "Vokabeln") - 0.2, 1160, 885, 650, 95, C.blue)]} dim={0.35}>
      <Ton name="erfolg" at={s2 + 0.1} gain={0.7} />
      <Ton name="erfolg" at={s3 + 0.1} gain={0.7} />
      <ChatFenster x={110} y={205} w={1000} h={785} titel="Abfrage" msgs={msgs} size={36} f={C.blue} fk={C.green} ab={0.2} />
      <Karte x={1160} y={205} w={650} h={565} f={C.green} ab={0.5}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 36, fontWeight: 700, color: C.mute }}>Fortschritt</div>
      </Karte>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const z = zustand(i);
        const f = z === "fertig" ? C.green : z === "jetzt" ? C.orange : C.mute;
        return (
          <div key={n} style={{ position: "absolute", left: 1190, top: 270 + i * 96, width: 590, height: 80, borderRadius: 22, background: f + "20", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 20px", opacity: sp(t, 0.8 + i * 0.12, 0.5) }}>
            <div style={{ width: 52, height: 52, borderRadius: 26, background: f, color: "#000", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 700, color: z === "gleich" ? C.mute : C.text }}>Frage {n}</div>
            <div style={{ fontSize: 34, fontWeight: 700, color: f }}>{z === "fertig" ? "richtig" : z === "jetzt" ? "jetzt" : "gleich"}</div>
          </div>
        );
      })}
      <Etikett x={1160} y={780} w={650} h={95} ab={word(0, "am Ende")} f={C.orange} icon="target" t="Am Ende: Das übst du noch" size={36} />
      <Etikett x={1160} y={885} w={650} h={95} ab={word(1, "Vokabeln")} f={C.blue} icon="smile" t="Partner, der nie genervt ist" size={36} />
    </Buehne>
  );
};

// ---------- 7 Erklär es zurück
const Zurueck = () => {
  const { t, word } = useCues();
  const m1 = { wer: "du", text: "Kürzen heißt: Oben und unten durch dieselbe Zahl teilen. Was stimmt, was fehlt, was ist falsch?", ab: word(0, "Erkläre der KI") - 0.2, cps: 30 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: "# Auswertung\n- Stimmt: Du teilst Zähler und Nenner durch dieselbe Zahl.\n- Fehlt: Ein Beispiel, zum Beispiel wird 4/8 zu 1/2.\n- Falsch: Nichts. Gut erklärt!", ab: s1 + 0.1, denk: 0.6, bis: 12.5 }];
  const V = [["check", "Stimmt", C.green, 6.7, "Teilen durch dieselbe Zahl"], ["help", "Fehlt", C.orange, 8.5, "Ein Beispiel"], ["x", "Falsch", C.red, 10.4, "Nichts"]];
  return (
    <Buehne titel="Erklär es zurück" f={C.blue}
      kamera={[NEUTRAL(0), { t: 1.4, x: 660, y: 620, s: 1.15 }, { t: 6.4, x: 960, y: 540, s: 1.02 }, { t: 12.6, x: 1535, y: 585, s: 1.3 }, NEUTRAL(13.8, 1.3)]}
      fokus={[R(m1.ab, 110, 878, 1100, 112, C.blue), R(V[0][3] - 0.1, 1260, 205, 550, 245, C.green), R(V[1][3] - 0.1, 1260, 470, 550, 245, C.orange), R(V[2][3] - 0.1, 1260, 735, 550, 245, C.red), R(12.6, 1260, 470, 550, 245, C.orange)]} dim={0.35}>
      <ChatFenster x={110} y={205} w={1100} h={785} titel="Erkläre es der KI" msgs={msgs} size={36} f={C.blue} fk={C.green} ab={0.2} />
      {V.map(([ic, n, f, at, sub], i) => (
        <Karte key={n} x={1260} y={205 + i * 265} w={550} h={245} f={f} ab={0.4 + i * 0.2}>
          <div style={{ position: "absolute", left: 40, top: 62 }}><ZeichenSymbol name={ic} size={110} color={f} sw={2} ab={at + 0.2} /></div>
          <div style={{ position: "absolute", left: 190, top: 52, fontSize: 60, fontWeight: 800, color: f }}>{n}</div>
          <div style={{ position: "absolute", left: 190, top: 130, width: 340, fontSize: 36, fontWeight: 500, color: C.text, lineHeight: 1.2 }}>{sub}</div>
        </Karte>
      ))}
      <div style={{ position: "absolute", left: 1285, top: 530, opacity: ease(t, 13.7, 14.3) }}>
        <Kreis flow s={110} f={C.orange} icon="help" ab={0} glow={0} />
      </div>
    </Buehne>
  );
};

// ---------- 8 Nachhaken
const Nachhaken = () => {
  const { t, word } = useCues();
  const m1 = { wer: "du", text: "Zu schwer. Noch ein Beispiel bitte.", ab: word(0, "zu schwer") - 0.1, cps: 22 };
  const s1 = sendeZeit(m1);
  const m2 = { wer: "du", text: "Frag mich, wenn dir etwas fehlt.", ab: 10.0, cps: 28 };
  const s2 = sendeZeit(m2);
  const msgs = [
    { wer: "ki", text: "Kürzen heißt, den größten gemeinsamen Teiler von Zähler und Nenner zu bestimmen und beide durch ihn zu teilen.", ab: 0.4, denk: 0.3, bis: 2.4 },
    m1,
    { wer: "ki", text: "Klar. Stell dir 4 von 8 Kuchenstücken vor: Das ist die Hälfte, also 1/2.", ab: s1 + 0.1, denk: 0.4, bis: s1 + 1.7 },
    m2,
    { wer: "ki", text: "Gern! Welche Brüche hast du schon gekürzt?", ab: s2 + 0.1, denk: 0.4, bis: 13.4 },
  ];
  const N = [["message", "Prompt", C.blue, 1420, 360, 0.6], ["bot", "Antwort", C.orange, 1650, 600, 2.4], ["edit", "Korrektur", C.red, 1420, 840, m1.ab], ["sparkles", "Besserer Prompt", C.green, 1190, 600, s1 + 0.2]];
  const aktiv = t < 2.4 ? 0 : t < m1.ab ? 1 : t < s1 + 0.2 ? 2 : t < s2 ? 3 : 0;
  const NW = 270, NH = 116;
  const Pfeile = [[0, 1], [1, 2], [2, 3], [3, 0]];
  return (
    <Buehne titel="Nachhaken" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.5, x: 570, y: 600, s: 1.12 }, { t: 4.0, x: 960, y: 540, s: 1.02 }, { t: 9.9, x: 570, y: 620, s: 1.15 }, NEUTRAL(12.2, 1.3)]}
      fokus={[R(0.6, 110, 280, 920, 600, C.orange), R(m1.ab, 110, 878, 920, 112, C.red), R(s1 + 0.3, 1055, 542, NW + 20, NH + 20, C.green), R(m2.ab, 110, 878, 920, 112, C.blue)]} dim={0.3}>
      <ChatFenster x={110} y={205} w={920} h={785} titel="KI-Chat" msgs={msgs} size={36} f={C.blue} fk={C.orange} ab={0.2} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {Pfeile.map(([a, b], i) => {
          const A = N[a], B = N[b];
          const p = ease(t, N[b][5] - 0.5, N[b][5] + 0.1);
          const sx = A[3] + (B[3] - A[3]) * 0.3, sy = A[4] + (B[4] - A[4]) * 0.3, ex = A[3] + (B[3] - A[3]) * 0.7, ey = A[4] + (B[4] - A[4]) * 0.7;
          const cx = lerp(sx, ex, p), cy = lerp(sy, ey, p);
          const ang = Math.atan2(ey - sy, ex - sx);
          return (
            <g key={i} opacity={i === 3 ? ease(t, s1 + 0.6, s1 + 1.2) : p > 0 ? 1 : 0}>
              <line x1={sx} y1={sy} x2={cx} y2={cy} stroke={C.mute} strokeWidth={7} strokeLinecap="round" />
              {p > 0.9 && <polyline points={`${ex - 24 * Math.cos(ang - 0.5)},${ey - 24 * Math.sin(ang - 0.5)} ${ex},${ey} ${ex - 24 * Math.cos(ang + 0.5)},${ey - 24 * Math.sin(ang + 0.5)}`} fill="none" stroke={C.mute} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 1320, top: 545, width: 200, textAlign: "center", opacity: sp(t, 3.0, 0.6) }}>
        <div style={{ transform: `rotate(${t * 40}deg)`, width: 80, height: 80, margin: "0 auto" }}><Ic name="repeat" size={80} color={C.mute} sw={1.6} /></div>
        <div style={{ fontSize: 36, fontWeight: 700, color: C.mute, marginTop: 8 }}>Schleife</div>
      </div>
      {N.map(([ic, n, f, cx, cy, at], i) => {
        const an = aktiv === i;
        return (
          <Karte key={n} x={cx - NW / 2} y={cy - NH / 2} w={NW} h={NH} f={f} ab={0.5 + i * 0.2} r={26} glow={an ? 40 : 0} style={{ background: an ? f + "44" : undefined }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
              <Ic name={ic} size={58} color={f} sw={1.8} />
              <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            </div>
          </Karte>
        );
      })}
    </Buehne>
  );
};

// ---------- 9 Prüfen und schützen
const Pruefen = () => {
  const { t, cue, word } = useCues();
  const msgs = [{ wer: "ki", text: "Laut einer Studie von 2019 lernen 85 Prozent der Schüler mit Karteikarten besser. Quelle: Institut für Lernforschung, Seite 14.", ab: 0.4, denk: 0.4, bis: 3.8 }];
  const P = [["Zahl: 85 Prozent", "nicht belegt", word(0, "Zahlen") - 0.2], ["Quelle: Seite 14", "nicht auffindbar", word(0, "Quellen") - 0.1]];
  const D = [["user", "Namen", "Max Mustermann", word(1, "Namen")], ["pin", "Adressen", "Musterstraße 5, Berlin", word(1, "Adressen")], ["eyeOff", "Privates", "Mein Tagebuch", word(1, "Privates")]];
  return (
    <Buehne titel="Prüfen und schützen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.4, x: 600, y: 480, s: 1.1 }, { t: P[0][2], x: 1300, y: 480, s: 1.12 }, { t: cue(1) - 0.2, x: 960, y: 640, s: 1.1 }, NEUTRAL(10.4, 1.3)]}
      fokus={[R(0.5, 110, 205, 1010, 520, C.orange), R(P[0][2] + 0.1, 1170, 320, 640, 120, C.red), R(P[1][2] + 0.1, 1170, 455, 640, 120, C.red), R(cue(1), 110, 760, 1700, 235, C.red)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1010} h={520} titel="KI-Chat" msgs={msgs} size={38} eingabe={false} f={C.blue} fk={C.orange} ab={0.2} />
      <Karte x={1170} y={205} w={640} h={520} f={C.blue} ab={P[0][2] - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 50, fontWeight: 800, color: C.blue }}>
          <ZeichenSymbol name="search" size={64} color={C.blue} sw={1.8} ab={P[0][2] - 0.3} />Prüfen
        </div>
        {P.map(([a, b, at], i) => (
          <div key={a} style={{ position: "absolute", left: 24, top: 115 + i * 135, width: 592, height: 120, borderRadius: 24, background: C.red + "18", border: `3px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 20px", opacity: sp(t, at, 0.5) }}>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 700, lineHeight: 1.15 }}>{a}<div style={{ fontSize: 34, color: C.red, fontWeight: 700 }}>{b}</div></div>
            <ZeichenSymbol name="x" size={68} color={C.red} sw={2.6} ab={at + 0.7} dauer={0.5} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 36, top: 395, width: 570, fontSize: 38, fontWeight: 700, lineHeight: 1.2, opacity: sp(t, word(0, "Sie kann"), 0.5) }}>
          <Marker ab={word(0, "Sie kann") + 0.2} bis={word(0, "Sie kann") + 1.8} f={C.orange}>Klingt überzeugend, ist falsch.</Marker>
        </div>
      </Karte>
      <Karte x={110} y={760} w={1700} h={235} f={C.red} ab={cue(1) - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 18, fontSize: 40, fontWeight: 800, color: C.red, display: "flex", alignItems: "center", gap: 16 }}>
          <ZeichenSymbol name="lock" size={50} color={C.red} sw={1.8} ab={cue(1)} />Bleibt draußen
        </div>
        {D.map(([ic, n, ex, at], i) => {
          const sw = ease(t, at + 0.5, at + 1.2);
          return (
            <div key={n} style={{ position: "absolute", left: 30 + i * 560, top: 90, width: 530, height: 120, opacity: sp(t, at - 0.1, 0.5) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 700 }}><Ic name={ic} size={46} color={C.red} sw={1.8} />{n}</div>
              <div style={{ position: "relative", marginTop: 10, fontSize: 38, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                {ex}
                <div style={{ position: "absolute", left: -6, top: 2, width: (530 + 12) * sw, maxWidth: "104%", height: 50, borderRadius: 8, background: "#000", border: `3px solid ${C.red}` }} />
              </div>
            </div>
          );
        })}
      </Karte>
    </Buehne>
  );
};

// ---------- 10 Deine Vorlage
const Vorlage = () => {
  const { t, word } = useCues();
  const Z = [
    ["Ich bin in Klasse ", "so und so", "acht", ".", word(0, "Ich bin in Klasse")],
    ["Ich will ", "dieses Thema", "Brüche kürzen", " verstehen.", word(0, "Ich will")],
    ["Erkläre es in ", "kleinen Schritten", null, ",", word(0, "Erkläre es")],
    ["dann frag mich ", "ab", null, ".", word(0, "dann frag mich")],
  ];
  const swap = 10.0;
  const ver = Math.min(3, 1 + Math.floor(Math.max(0, t - 10.2) / 1.2));
  const copy = ease(t, 10.0, 10.3);
  return (
    <Buehne titel="Deine Vorlage" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.8, x: 960, y: 520, s: 1.12 }, { t: 9.7, x: 960, y: 600, s: 1.08 }, NEUTRAL(13.0, 1.3)]}
      fokus={[...Z.map((z, i) => R(z[4] - 0.1, 140, 290 + i * 135, 1640, 110, C.blue)), R(swap, 140, 290, 1640, 245, C.orange), R(10.1, 110, 880, 620, 110, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={1700} h={150 + 140 * Math.min(4, Z.reduce((a, z) => a + sp(t, z[4] - 0.2, 0.6), 0))} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 34, fontWeight: 700, color: C.mute, display: "flex", alignItems: "center", gap: 14 }}><Ic name="paper" size={40} color={C.mute} />Meine Vorlage</div>
      </Karte>
      {Z.map(([a, ph, neu, e, at], i) => {
        const tauscht = neu && t >= swap;
        const txt = tauscht ? neu.slice(0, Math.round(neu.length * lin(t, swap, swap + 0.8))) : ph;
        return (
          <div key={i} style={{ position: "absolute", left: 170, top: 305 + i * 135, fontSize: 64, fontWeight: 700, whiteSpace: "nowrap", opacity: sp(t, at - 0.2, 0.5) }}>
            {a.slice(0, Math.round(a.length * lin(t, at, at + 0.8)))}
            {t > at + 0.8 && <Marker ab={at + 0.9} bis={at + 1.7} f={tauscht ? C.green : C.orange} style={{ color: tauscht ? C.green : C.orange, fontWeight: 800 }}>{txt}</Marker>}
            {t > at + 1.0 && e}
          </div>
        );
      })}
      <Karte x={110} y={880} w={620} h={110} f={C.green} ab={0.6} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", fontSize: 42, fontWeight: 800 }}>
          <div style={{ position: "relative", width: 64, height: 64 }}>
            <div style={{ position: "absolute", opacity: 1 - copy }}><Ic name="copy" size={64} color={C.green} sw={1.8} /></div>
            <div style={{ position: "absolute", opacity: copy }}><ZeichenSymbol name="check" size={64} color={C.green} sw={2.6} ab={10.2} dauer={0.5} /></div>
          </div>
          {copy > 0.5 ? "Kopiert" : "Vorlage kopieren"}
        </div>
      </Karte>
      <Karte x={770} y={880} w={1040} h={110} f={C.orange} ab={0.8} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", fontSize: 42, fontWeight: 800 }}>
          <div style={{ transform: `rotate(${t * 90}deg)`, width: 64, height: 64 }}><Ic name="repeat" size={64} color={C.orange} sw={1.8} /></div>
          Ausprobieren und verbessern
          <div style={{ marginLeft: "auto", color: C.orange }}>Version {ver}</div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "match", "licht", "durchflug", "licht", "match", "durchflug", "licht"],
  MATCH: {
    3: { icon: "cap", icon2: "edit", von: [1345, 825, 170, C.green], nach: [183, 270, 96, C.orange] },
    7: { icon: "help", icon2: "message", von: [1340, 585, 110, C.orange], nach: [1334, 360, 80, C.blue] },
  },
  textwand: Textwand, raten: Raten, rolle: Rolle, aufgabe: Aufgabe, hinweis: Hinweis, abfragen: Abfragen, zurueck: Zurueck, nachhaken: Nachhaken, pruefen: Pruefen, vorlage: Vorlage,
};
