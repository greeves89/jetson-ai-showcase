// Studio-Stil (docs/videos-stil-studio.md): Wegweiser, echte Fragenliste aus dem Labor, Aufgabenliste, Waage, Druckblatt.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil, Tipp } from "../studio-r1.jsx";
import { Chip } from "../studio-r2b.jsx";
import bildSechs from "../img/studio/betrieb-entscheidung-sechs.png";
import bildDruck from "../img/studio/betrieb-entscheidung-druck.png";

// ---------- 1 Das Ende des Pfads
const Ende = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const S = [["arrow", "Starten", C.green, "klein anfangen", word(0, "Starten")], ["wrench", "Nachbessern", C.orange, "erst Aufgaben erledigen", word(0, "nachbessern")], ["stop", "Lassen", C.blue, "bewusst verzichten", word(0, "lassen")]];
  const P = ["Prototyp zu Betrieb", "Kosten und Energie", "KI einführen", "Deine Entscheidung"];
  return (
    <Buehne titel="Das Ende des Pfads" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 780, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3, 1.4)]}
      fokus={[...S.map((s, i) => R(s[4] - 0.2, 110 + i * 577, 205, 546, 470, s[2])), R(t1, 110, 710, 1700, 285, C.green)]} dim={0.3}>
      {S.map(([ic, n, f, sub, at], i) => (
        <Karte key={n} x={110 + i * 577} y={205} w={546} h={470} f={f} ab={0.3 + i * 0.3}>
          <div style={{ position: "absolute", left: 0, top: 36, width: 546, display: "flex", justifyContent: "center" }}><ZeichenSymbol name={ic} size={190} color={f} sw={1.3} ab={at} dauer={1.1} /></div>
          <div style={{ position: "absolute", left: 0, top: 270, width: 546, textAlign: "center", fontSize: 60, fontWeight: 900, color: f }}>{n}</div>
          <div style={{ position: "absolute", left: 0, top: 360, width: 546, textAlign: "center", fontSize: 34, fontWeight: 600, color: C.mute, opacity: sp(t, at + 0.8, 0.5) }}>{sub}</div>
        </Karte>
      ))}
      <Karte x={110} y={710} w={1700} h={285} f={C.green} ab={1.4}>
        <div style={{ position: "absolute", left: 40, top: 22, fontSize: 36, fontWeight: 800, color: C.green }}>Alle drei sind gute Ergebnisse, wenn Sie sie begründen können.</div>
        <div style={{ position: "absolute", left: 40, top: 110, width: 1620, display: "flex", alignItems: "center" }}>
          {P.map((n, i) => {
            const letzt = i === 3;
            const an = letzt ? t > t1 : true;
            return (
              <React.Fragment key={n}>
                <div style={{ width: 360, height: 100, borderRadius: 50, background: letzt ? (an ? C.green : "#2c2c2e") : C.green + "28", border: `3px solid ${letzt ? C.green : C.green + "88"}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 32, fontWeight: 800, color: letzt && an ? "#000" : C.text, opacity: sp(t, 1.6 + i * 0.3, 0.4), boxShadow: letzt && an ? `0 0 30px ${C.green}` : "none", whiteSpace: "nowrap" }}>
                  {!letzt && <Ic name="check" size={36} color={C.green} sw={2.6} />}{n}
                </div>
                {i < 3 && <div style={{ width: 60, height: 6, borderRadius: 3, background: C.line, margin: "0 4px" }}><div style={{ width: `${ease(t, 1.9 + i * 0.3, 2.2 + i * 0.3) * 100}%`, height: 6, borderRadius: 3, background: C.green }} /></div>}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 40, top: 232, fontSize: 32, fontWeight: 700, color: C.mute, opacity: sp(t, t1 + 0.2, 0.5) }}>Das ist der letzte Schritt des Betriebspfads.</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Sechs Fragen
const Sechs = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const Q = [
    ["alert", "Problem", "Was lösen Sie?", word(0, "Problem"), [0.10, 0.20], C.blue],
    ["target", "Ziel", "Was wollen Sie erreichen?", word(0, "Ziel"), [0.21, 0.30], C.blue],
    ["database", "Daten", "Dürfen Sie sie nutzen?", word(0, "Daten"), [0.31, 0.49], C.blue],
    ["userCheck", "Verantwortung", "Wer trägt es?", word(1, "verantwortlich"), [0.49, 0.59], C.orange],
    ["users", "Betroffene", "Wen trifft es?", word(1, "betroffen"), [0.59, 0.69], C.orange],
    ["repeat", "Rückfall", "Was tun Sie sonst?", word(1, "nicht klappt"), [0.70, 0.80], C.orange],
  ];
  const aktiv = Q.reduce((a, q, i) => (t >= q[3] - 0.2 ? i : a), -1);
  return (
    <Buehne titel="Sechs Fragen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 560, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 6, 1.4)]}
      fokus={[R(0.6, 110, 205, 1000, 790, C.blue)]} dim={0.2}>
      <Bild x={110} y={205} w={1000} h={790} src={bildSechs} ratio={1800 / 1420} ab={0.3} f={C.blue} tag="Das Labor: Deine Entscheidung">
        {({ px }) => Q.map(([, , , at, [a, b], f], i) => {
          const [x0, y0] = px(0.02, a), [x1, y1] = px(0.98, b);
          const an = aktiv === i;
          return <div key={i} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 14, boxSizing: "border-box", border: `5px solid ${f}`, background: f + "22", boxShadow: `0 0 28px ${f}`, opacity: an ? ease(t, at - 0.2, at + 0.1) : 0 }} />;
        })}
      </Bild>
      {Q.map(([ic, n, sub, at, , f], i) => {
        const an = aktiv === i;
        return (
          <Karte key={n} x={1150 + (i % 2) * 340} y={205 + Math.floor(i / 2) * 270} w={320} h={250} f={f} ab={0.8 + i * 0.15} r={26} glow={an ? 36 : 0} ton={false} style={{ background: an ? `linear-gradient(160deg, ${f}55, rgba(24,24,27,0.94) 70%)` : undefined }}>
            <div style={{ position: "absolute", left: 24, top: 20 }}><ZeichenSymbol name={ic} size={80} color={f} sw={1.7} ab={at} dauer={0.9} /></div>
            <div style={{ position: "absolute", right: 22, top: 18, width: 50, height: 50, borderRadius: 25, background: f, color: "#000", fontSize: 32, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", left: 24, top: 118, width: 280, fontSize: 38, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            <div style={{ position: "absolute", left: 24, top: 170, width: 280, fontSize: 28, fontWeight: 600, color: C.mute, lineHeight: 1.15 }}>{sub}</div>
          </Karte>
        );
      })}
    </Buehne>
  );
};

// ---------- 3 Jedes Nein ist eine Aufgabe
const Nein = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const tn = word(0, "einzelnen Nein") ;
  const wand = ease(t, tn + 0.8, tn + 1.5);
  const Z = [["Pilot", word(1, "Pilot")], ["Ausgangswert", word(1, "Ausgangswert")], ["Ziel", word(1, "einem Ziel")], ["Abbruchregel", word(1, "Abbruchregel")]];
  const R3 = [["Ziel klar", true, 0.8], ["Daten erlaubt", false, 1.3], ["Verantwortliche benannt", true, 1.8]];
  return (
    <Buehne titel="Jedes Nein ist eine Aufgabe" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 520, s: 1.04 }, { t: t1 - 0.3, x: 1300, y: 520, s: 1.04, d: 1.4 }, { t: t2 - 0.3, x: 960, y: 720, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 3.5, 1.4)]}
      fokus={[R(tn, 110, 205, 1000, 560, C.orange), R(t1, 1150, 205, 660, 560, C.green), R(t2, 110, 800, 1700, 195, C.orange)]} dim={0.3}>
      <Karte x={110} y={205} w={1000} h={560} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 42, fontWeight: 800 }}>Prüfliste</div>
        {R3.map(([n, ja, at], i) => {
          const nein = !ja;
          const f = ja ? C.green : wand > 0.5 ? C.orange : C.red;
          return (
            <div key={n} style={{ position: "absolute", left: 30, top: 110 + i * 140, width: 940, height: 118, borderRadius: 30, background: "#101012", border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 22, padding: "0 30px", fontSize: 44, fontWeight: 700, opacity: sp(t, at, 0.4) }}>
              <div style={{ flex: 1, whiteSpace: "nowrap" }}>{n}</div>
              {ja && <ZeichenSymbol name="check" size={70} color={C.green} sw={2.8} ab={at + 0.3} dauer={0.5} />}
              {nein && (
                <>
                  <div style={{ fontSize: 30, color: C.orange, fontWeight: 800, opacity: wand, whiteSpace: "nowrap" }}>Aufgabe: Rechtsgrundlage</div>
                  <div style={{ position: "relative", width: 76, height: 76 }}>
                    <div style={{ position: "absolute", opacity: 1 - wand, transform: `scale(${1 - 0.4 * wand})` }}><ZeichenSymbol name="x" size={76} color={C.red} sw={2.8} ab={at + 0.3} dauer={0.5} /></div>
                    <div style={{ position: "absolute", opacity: wand, transform: `rotate(${(1 - wand) * -60}deg) scale(${0.6 + 0.4 * wand})` }}><Ic name="wrench" size={76} color={C.orange} sw={2} /></div>
                  </div>
                </>
              )}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 36, top: 520, fontSize: 32, fontWeight: 700, color: C.mute, opacity: sp(t, tn + 1.4, 0.5) }}>Erst die Aufgabe erledigen, dann weiter.</div>
      </Karte>
      <Karte x={1150} y={205} w={660} h={560} f={C.green} ab={0.8}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.green, opacity: 0.4 + 0.6 * sp(t, t1, 0.5) }}><Ic name="check" size={50} color={C.green} sw={2.6} />Lauter Ja: klein starten</div>
        {Z.map(([n, at], i) => <Chip key={n} x={30} y={110 + i * 108} w={600} h={88} ab={at - 0.2} f={C.green} t={n} icon={["rocket", "gauge", "target", "stop"][i]} size={40} />)}
      </Karte>
      <Karte x={110} y={800} w={1700} h={195} f={C.orange} ab={1.6} r={30}>
        <div style={{ position: "absolute", left: 40, top: 34, display: "flex", alignItems: "center", gap: 28, opacity: 0.4 + 0.6 * sp(t, t2, 0.5) }}>
          <Ic name="wrench" size={110} color={C.orange} sw={1.5} />
          <div style={{ fontSize: 58, fontWeight: 900 }}>Jedes Nein ist eine <Marker ab={t2 + 0.4} bis={t2 + 1.6} f={C.orange}>Aufgabe</Marker>.<div style={{ fontSize: 38, fontWeight: 600, color: C.mute, marginTop: 6 }}>Kein Grund zum Aufgeben.</div></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Lassen ist erlaubt
const Lassen = () => {
  const { t, cue, word } = useCues();
  const tn = word(0, "nicht in");
  const tl = word(0, "ist Lassen");
  const winkel = lerp(0, -9, ease(t, tn, tn + 1.4));
  return (
    <Buehne titel="Lassen ist erlaubt" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 540, s: 1.04 }, { t: tl - 0.3, x: 1300, y: 540, s: 1.04, d: 1.4 }, NEUTRAL(tl + 3, 1.4)]}
      fokus={[R(0.6, 110, 205, 700, 790, C.blue), R(tl - 0.2, 1130, 205, 680, 790, C.green)]} dim={0.3}>
      <Karte x={110} y={205} w={700} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="target" size={64} color={C.blue} sw={1.8} ab={0.5} />Der Nutzen</div>
        <div style={{ position: "absolute", left: 36, top: 130, width: 628, fontSize: 40, fontWeight: 700, color: C.mute }}>In einem Satz begründen:</div>
        <div style={{ position: "absolute", left: 36, top: 210, width: 628, height: 250, borderRadius: 28, background: "#101012", border: `4px solid ${t > tn + 0.6 ? C.red : C.blue}`, boxSizing: "border-box", padding: "28px 30px", fontSize: 46, fontWeight: 600, color: C.mute }}>
          <span style={{ opacity: Math.sin(t * 5) > -0.3 ? 1 : 0, color: C.blue, fontWeight: 900 }}>|</span>
          {t > tn + 0.6 && <div style={{ marginTop: 26, fontSize: 38, fontWeight: 800, color: C.red, display: "flex", alignItems: "center", gap: 14 }}><Ic name="help" size={46} color={C.red} sw={2.2} />fällt Ihnen kein Satz ein</div>}
        </div>
        <div style={{ position: "absolute", left: 36, top: 520, display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700, opacity: sp(t, tn + 1.0, 0.5) }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: C.red + "30", border: `3px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 900, color: C.red }}>0</div>Sätze, die den Nutzen belegen
        </div>
      </Karte>
      <div style={{ position: "absolute", left: 830, top: 330, transform: `rotate(${winkel}deg)`, transformOrigin: "150px 100px", opacity: sp(t, 0.8, 0.5) }}><Ic name="scale" size={300} color={C.mute} sw={1} /></div>
      <Karte x={1130} y={205} w={680} h={790} f={C.green} ab={0.9}>
        <div style={{ position: "absolute", left: 0, top: 70, width: 680, textAlign: "center", opacity: 0.35 + 0.65 * sp(t, tl, 0.5) }}><ZeichenSymbol name="check" size={260} color={C.green} sw={2.4} ab={tl + 0.1} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 0, top: 400, width: 680, textAlign: "center", fontSize: 100, fontWeight: 900, color: C.green, letterSpacing: -2, opacity: 0.3 + 0.7 * sp(t, tl, 0.5) }}>Lassen</div>
        <div style={{ position: "absolute", left: 40, top: 540, width: 600, textAlign: "center", fontSize: 44, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, tl + 0.6, 0.5) }}>Ist die richtige Entscheidung, wenn der Nutzen fehlt.</div>
        <div style={{ position: "absolute", left: 90, top: 700, width: 500, height: 14, borderRadius: 7, background: C.green, opacity: sp(t, tl + 1.4, 0.5) }} />
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Zum Mitnehmen
const Mit = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const notiz = "Frage 3 mit dem Datenschutz klären.";
  return (
    <Buehne titel="Zum Mitnehmen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 560, s: 1.04 }, { t: cue(0) + 3, x: 1300, y: 560, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1300, y: 720, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 4, 1.4)]}
      fokus={[R(0.6, 110, 205, 640, 790, C.blue), R(cue(0) + 2.8, 790, 205, 1020, 160, C.blue), R(t1, 790, 620, 1020, 180, C.orange), R(t2, 790, 825, 1020, 170, C.green)]} dim={0.3}>
      <Karte x={110} y={205} w={640} h={790} f={C.blue} ab={0.3} style={{ background: "linear-gradient(160deg, #f2f2f7, #dcdce2 80%)", border: "3px solid #bdbdc4" }}>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 44, fontWeight: 900, color: "#1c1c1e" }}>Entscheidungshilfe</div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 40, top: 120 + i * 78, width: 46, height: 46, borderRadius: 10, border: "5px solid #48484a", boxSizing: "border-box", opacity: sp(t, 0.8 + i * 0.25, 0.3) }} />
            <div style={{ position: "absolute", left: 110, top: 134 + i * 78, width: 360 + (i % 3) * 60, height: 18, borderRadius: 9, background: "#8e8e93", opacity: sp(t, 0.8 + i * 0.25, 0.3) }} />
            {i === 2 && <div style={{ position: "absolute", left: 100, top: 112 + i * 78, width: 500, height: 62, borderRadius: 14, border: `4px solid ${C.orange}`, boxSizing: "border-box", opacity: ease(t, t1, t1 + 0.5) }} />}
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: 40, top: 610, width: 560, height: 150, borderRadius: 16, border: "4px dashed #8e8e93", boxSizing: "border-box", padding: "12px 20px", fontSize: 28, fontWeight: 600, color: "#6e6e73", opacity: sp(t, 2.6, 0.4) }}>
          Notizen
          <div style={{ marginTop: 6, fontSize: 32, fontWeight: 700, color: "#1c1c1e", fontFamily: "Georgia, serif" }}>{notiz.slice(0, Math.round(notiz.length * lin(t, 3.2, 6)))}</div>
        </div>
      </Karte>
      <Bild x={790} y={205} w={1020} h={160} src={bildDruck} ratio={1800 / 280} ab={cue(0) + 1.8} f={C.blue} tag="Das Labor: Zum Ausdrucken" />
      <Karte x={790} y={395} w={1020} h={200} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 28 }}><ZeichenSymbol name="printer" size={120} color={C.blue} sw={1.4} ab={cue(0) + 0.6} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 200, top: 36, width: 780, fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Ein Blatt mit Kästchen und Notizfeld</div>
        <div style={{ position: "absolute", left: 200, top: 130, fontSize: 34, fontWeight: 600, color: C.mute }}>zum Ausdrucken</div>
      </Karte>
      <Karte x={790} y={620} w={1020} h={180} f={C.orange} ab={1.4}>
        <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="lock" size={110} color={C.orange} sw={1.5} ab={t1} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 190, top: 30, width: 800, fontSize: 40, fontWeight: 800, lineHeight: 1.15, opacity: 0.4 + 0.6 * sp(t, t1, 0.5) }}>Berufsgeheimnis: Frage drei mit besonderer Sorgfalt</div>
      </Karte>
      <Karte x={790} y={825} w={1020} h={170} f={C.green} ab={1.8}>
        <div style={{ position: "absolute", left: 36, top: 26 }}><ZeichenSymbol name="mail" size={110} color={C.green} sw={1.5} ab={t2} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 190, top: 30, width: 800, fontSize: 40, fontWeight: 800, lineHeight: 1.15, opacity: 0.4 + 0.6 * sp(t, t2, 0.5) }}>Konkretes Vorhaben: Betreiber über die Kontaktseite</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "das-ende-des-pfads": Ende, "sechs-fragen": Sechs, "jedes-nein-ist-eine-aufgabe": Nein, "lassen-ist-erlaubt": Lassen, "zum-mitnehmen": Mit,
};
