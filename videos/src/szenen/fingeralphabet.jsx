// Studio-Stil (docs/videos-stil-studio.md): echte Handformen aus den Vorlagen des Labors, Labor-Bildschirmfotos.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, Erscheint, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Bild, Etikett, R, NEUTRAL, Pfeil } from "../studio-r1.jsx";
import { Hand, formP, formText, folge, aktuell, handPunkte } from "../studio-r3b.jsx";
import imgAlphabet from "../img/studio/fingeralphabet-alphabet.jpg";
import imgTabelle from "../img/studio/fingeralphabet-tabelle.jpg";
import imgWort from "../img/studio/fingeralphabet-wort.jpg";

const ALLE = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "Ä", "Ö", "Ü", "ß"];
const SICHER = { A: 1, B: 1, G: 1, I: 1, K: 1, L: 1, M: 1, S: 1, T: 1, W: 1, X: 1, Y: 1 };

// ---------- 1 Buchstaben auf der Hand
const Buchstaben = () => {
  const { t, cue, word, dur } = useCues();
  const l0 = word(1, "L, E"), l3 = word(1, "A.");
  const dt = Math.max(0.55, (l3 - l0) / 3);
  const LENA = [["L", l0 - 0.1], ["E", l0 + dt - 0.1], ["N", l0 + 2 * dt - 0.1], ["A", l0 + 3 * dt - 0.1]];
  const seq = [{ t: 0, b: "A" }, { t: 0.9, b: "B" }, { t: 1.7, b: "W" }, { t: 2.5, b: "Y" }, ...LENA.map(([b, at]) => ({ t: at - 0.05, b }))];
  const cur = aktuell(t, seq).b;
  const P = folge(t, seq, 0.4);
  const slotAn = (i) => t >= LENA[i][1];
  const tc = cue(2), tg = 1.0;
  return (
    <Buehne titel="Buchstaben auf der Hand" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: cue(1) - 0.2, x: 1150, y: 560, s: 1.03 }, { t: tc, x: 1100, y: 640, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 760, 790, C.blue), R(cue(1), 920, 205, 890, 400, C.orange), R(tc - 0.2, 920, 640, 890, 355, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={760} h={790} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 60 }}><Hand P={P} size={700} sk={70} /></div>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 150, fontWeight: 900, color: C.blue, lineHeight: 1 }}>{cur}</div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 28, fontSize: 34, fontWeight: 500, color: C.mute, lineHeight: 1.25, minHeight: 90 }}>{formText(cur)}</div>
      </Karte>
      <Karte x={920} y={205} w={890} h={400} f={C.orange} ab={0.4}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 36, fontWeight: 700, color: C.mute }}>Das Wort</div>
        {LENA.map(([b, at], i) => (
          <div key={b} style={{ position: "absolute", left: 40 + i * 205, top: 90, width: 185, height: 270, borderRadius: 26, boxSizing: "border-box", border: `3px solid ${slotAn(i) ? C.orange : "#3a3a3c"}`, background: slotAn(i) ? C.orange + "20" : "#1c1c1f", opacity: sp(t, 0.6 + i * 0.1, 0.6) }}>
            {slotAn(i) && <div style={{ position: "absolute", left: 0, top: 4, transform: `scale(${0.92 + 0.08 * sp(t, at, 0.5)})` }}><Hand P={formP(b)} size={185} sk={66} /></div>}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontSize: 76, fontWeight: 900, color: slotAn(i) ? C.orange : "#48484a" }}>{b}</div>
          </div>
        ))}
      </Karte>
      <Karte x={920} y={640} w={890} h={355} f={C.green} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 16, display: "flex", alignItems: "baseline", gap: 14 }}>
          <div style={{ fontSize: 76, fontWeight: 900, color: C.green }}><Zaehler von={0} bis={30} ab={tg} dauer={3.2} /></div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>Formen: <Marker ab={word(2, "26 Buchstaben")} bis={word(2, "26 Buchstaben") + 1.4} f={C.green}>26 Buchstaben + Sonderzeichen</Marker></div>
        </div>
        <div style={{ position: "absolute", left: 36, top: 110, width: 830, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {ALLE.map((b, i) => {
            const on = sp(t, tg + i * 0.1, 0.4);
            const son = i >= 26;
            return <div key={b} style={{ width: 66, height: 62, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 800, background: (son ? C.orange : C.green) + "22", border: `3px solid ${son ? C.orange : C.green}`, color: son ? C.orange : C.text, opacity: on, transform: `scale(${0.7 + 0.3 * on})` }}>{b}</div>;
          })}
          <div style={{ width: 66, height: 62, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800, background: C.orange + "22", border: `3px solid ${C.orange}`, color: C.orange, opacity: sp(t, tg + 30 * 0.1, 0.4) }}>Sch</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Nicht dasselbe wie Gebärdensprache
const Nicht = () => {
  const { t, cue, word, dur } = useCues();
  const w1 = word(0, "Die Deutsche"), w2 = word(0, "eigenen Wortschatz");
  const c1 = cue(1);
  return (
    <Buehne titel="Nicht dasselbe wie Gebärdensprache" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 540, s: 1.04 }, { t: w1 - 0.2, x: 1220, y: 540, s: 1.04 }, { t: c1 - 0.1, x: 960, y: 700, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 760, 600, C.blue), R(w1, 1010, 205, 800, 600, C.orange), R(c1, 110, 835, 1700, 150, C.green)]} dim={0.4}>
      <Bild x={110} y={205} w={760} h={600} src={imgAlphabet} ratio={1696 / 1235} ab={0.2} fx={0.5} fy={0} fy2={0.6} ab2={1.0} bis2={w1 - 0.3} f={C.blue} tag="Aus dem Labor: Alphabet" />
      <div style={{ position: "absolute", left: 880, top: 400, width: 120, textAlign: "center", fontSize: 190, fontWeight: 900, color: C.red, opacity: sp(t, word(0, "nicht dasselbe"), 0.6), transform: `scale(${0.6 + 0.4 * sp(t, word(0, "nicht dasselbe"), 0.6)})`, lineHeight: 1 }}>≠</div>
      <Karte x={1010} y={205} w={800} h={600} f={C.orange} ab={w1 - 0.5}>
        <div style={{ position: "absolute", left: 40, top: 28, fontSize: 48, fontWeight: 800, color: C.orange }}>Deutsche Gebärdensprache</div>
        {[["hand", "Hände"], ["smile", "Gesicht"], ["wave", "Bewegung"]].map(([ic, n], i) => (
          <div key={n} style={{ position: "absolute", left: 40 + i * 245, top: 120, width: 225, height: 250, borderRadius: 26, background: C.orange + "18", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: sp(t, w1 + 0.1 + i * 0.3, 0.5) }}>
            <ZeichenSymbol name={ic} size={110} color={C.orange} sw={1.5} ab={w1 + 0.25 + i * 0.3} />
            <div style={{ fontSize: 36, fontWeight: 700 }}>{n}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 40, top: 410, width: 720, fontSize: 54, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={w2} bis={w2 + 1.0}>Eigener Wortschatz</Marker>
        </div>
        <div style={{ position: "absolute", left: 40, top: 500, width: 720, fontSize: 54, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={w2 + 0.9} bis={w2 + 1.9} f={C.blue}>Eigene Grammatik</Marker>
        </div>
      </Karte>
      <Karte x={110} y={835} w={1700} h={150} f={C.green} ab={c1 - 0.3}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30 }}>
          <Ic name="edit" size={80} color={C.green} sw={1.7} />
          <div style={{ fontSize: 50, fontWeight: 800 }}>Fingeralphabet: ein Werkzeug für <Marker ab={word(1, "Namen")} bis={word(1, "Namen") + 0.9} f={C.green}>Namen</Marker> und <Marker ab={word(1, "Fremdwörter")} bis={word(1, "Fremdwörter") + 1.0} f={C.green}>Fremdwörter</Marker></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Wie das Labor liest
const merk = (b) => {
  const P = formP(b);
  const d = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
  return d(4, 8);
};
// Abstand zweier Handformen in normierten 2D-Koordinaten (wie ein Vergleich der Merkmale, hier einfach Punktabstände)
const abstand = (A, B) => {
  const a = handPunkte(A, 1), b = handPunkte(B, 1);
  return Math.sqrt(a.reduce((s, q, i) => s + (q[0] - b[i][0]) ** 2 + (q[1] - b[i][1]) ** 2, 0)) / 14;
};
const Liest = () => {
  const { t, cue, word, dur } = useCues();
  const wp = word(0, "21 Punkte"), wk = word(0, "kein Netz");
  const cm = cue(1), cs = cue(2);
  const R0 = formP("L");
  // Eingabe: leicht verrauschte Hand L
  const rau = R0.map((q, i) => [q[0] + (((i * 37) % 11) - 5) * 0.012, q[1] + (((i * 53) % 9) - 4) * 0.012, q[2]]);
  const kand = ["L", "G", "E", "A"];
  const ab = kand.map((k) => abstand(rau, formP(k)));
  const best = Math.min(...ab);
  const hl = ease(t, cm + 2.4, cm + 3.0);
  const feat = [["Abstand der Spitzen", merk("L"), 2], ["Finger gekreuzt?", null, 0], ["Richtung der Hand", null, 0]];
  return (
    <Buehne titel="Wie das Labor liest" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: cm - 0.2, x: 960, y: 560, s: 1.03 }, { t: cm + 1.5, x: 1280, y: 560, s: 1.04 }, { t: cs, x: 960, y: 700, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 520, 640, C.orange), R(cm, 690, 205, 520, 640, C.blue), R(cm + 1.5, 1270, 205, 520, 640, C.green), R(cs, 110, 880, 1680, 110, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={520} h={640} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 28, top: 20, fontSize: 40, fontWeight: 800, color: C.orange }}>Das Netz setzt Punkte</div>
        <div style={{ position: "absolute", left: 14, top: 90 }}><Hand P={R0} size={500} sk={66} punkte={Math.round(21 * ease(t, wp, wp + 1.6))} /></div>
        <div style={{ position: "absolute", left: 28, bottom: 24, fontSize: 80, fontWeight: 900, color: C.orange }}><Zaehler bis={21} ab={wp} dauer={1.6} /><span style={{ fontSize: 36, marginLeft: 12, color: C.text }}>Punkte</span></div>
      </Karte>
      <Pfeil x1={632} y1={525} x2={688} y2={525} ab={1.2} f={C.blue} sw={8} dauer={0.4} />
      <Karte x={690} y={205} w={520} h={640} f={C.blue} ab={0.5}>
        <div style={{ position: "absolute", left: 28, top: 20, fontSize: 40, fontWeight: 800, color: C.blue }}>Merkmale rechnen</div>
        {feat.map(([n, v], i) => {
          const at = cm + 0.2 + i * 0.5;
          const txt = i === 0 ? Math.round(lerp(0, v * 100, ease(t, at, at + 0.8))) / 100 : i === 1 ? (t > at + 0.5 ? "nein" : "…") : (t > at + 0.5 ? "nach oben" : "…");
          return (
            <div key={n} style={{ position: "absolute", left: 28, top: 100 + i * 150, width: 464, height: 128, borderRadius: 22, background: C.blue + "18", border: `3px solid ${C.blue}`, boxSizing: "border-box", padding: "14px 22px", opacity: sp(t, at, 0.5) }}>
              <div style={{ fontSize: 30, fontWeight: 600, color: C.mute }}>{n}</div>
              <div style={{ fontSize: 56, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{typeof txt === "number" ? String(txt.toFixed(2)).replace(".", ",") : txt}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 28, top: 560, width: 464, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, wk, 0.5), display: "flex", alignItems: "center", gap: 12 }}>
          <Ic name="network" size={44} color={C.mute} sw={1.6} /><Marker ab={wk + 0.1} bis={wk + 1.0} f={C.mute}>Hier arbeitet kein Netz mehr</Marker>
        </div>
      </Karte>
      <Pfeil x1={1212} y1={525} x2={1268} y2={525} ab={1.4} f={C.blue} sw={8} dauer={0.4} />
      <Karte x={1270} y={205} w={520} h={640} f={C.green} ab={0.7}>
        <div style={{ position: "absolute", left: 28, top: 20, fontSize: 40, fontWeight: 800, color: C.green }}>Mit Vorlagen vergleichen</div>
        {kand.map((k, i) => {
          const at = cm + 1.5 + i * 0.35;
          const gewinn = ab[i] === best;
          const col = gewinn && hl > 0.5 ? C.green : C.mute;
          return (
            <div key={k} style={{ position: "absolute", left: 24, top: 100 + i * 128, width: 472, height: 112, borderRadius: 22, background: gewinn && hl > 0.5 ? C.green + "28" : "#1c1c1f", border: `3px solid ${col}`, boxSizing: "border-box", opacity: sp(t, at, 0.5), display: "flex", alignItems: "center", gap: 16, padding: "0 16px" }}>
              <div style={{ fontSize: 56, fontWeight: 900, width: 50, color: col }}>{k}</div>
              <Hand P={formP(k)} size={96} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 26, fontWeight: 600, color: C.mute }}>Abstand</div>
                <div style={{ fontSize: 44, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: col }}>{ab[i].toFixed(2).replace(".", ",")}</div>
              </div>
              {gewinn && <div style={{ opacity: hl }}><ZeichenSymbol name="check" size={56} color={C.green} sw={2.6} ab={cm + 2.6} dauer={0.5} /></div>}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 28, top: 620 - 30, width: 464, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, cm + 3.0, 0.5) }}>Kleinster Abstand gewinnt</div>
      </Karte>
      <Karte x={110} y={880} w={1680} h={110} f={C.green} ab={cs - 0.3} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 28, padding: "0 36px" }}>
          <div style={{ position: "relative", width: 76, height: 76, flex: "none" }}>
            <Ic name="database" size={76} color={C.green} sw={1.6} />
            <div style={{ position: "absolute", left: -6, top: 32, width: 88 * ease(t, cs + 0.5, cs + 1.0), height: 8, borderRadius: 4, background: C.red, transform: "rotate(-35deg)", transformOrigin: "0 50%" }} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>Besucherdaten dienen <Marker ab={word(2, "nie") + 0.1} bis={word(2, "nie") + 0.8} f={C.green}>nie</Marker> als Trainingsmaterial</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Ehrlich unsicher
const Unsicher = () => {
  const { t, cue, word, dur } = useCues();
  const w60 = word(0, "sechzig"), wn = word(0, "nicht sicher");
  const c1 = cue(1), wv = word(1, "Verdeckte"), wa = word(1, "ähnliche"), wz = word(1, "Zweifeln");
  const fill = 0.46 * ease(t, 0.7, 2.2);
  const BW = 860;
  const decke = ease(t, wv, wv + 0.8);
  const nicht = t > w60 + 0.2;
  return (
    <Buehne titel="Ehrlich unsicher" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 480, s: 1.04 }, { t: c1 - 0.2, x: 960, y: 700, s: 1.04 }, { t: wz - 0.2, x: 1330, y: 720, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1000, 260, C.orange), R(wn, 1150, 205, 660, 260, C.orange), R(wv - 0.1, 110, 505, 520, 490, C.blue), R(wa - 0.1, 670, 505, 520, 490, C.blue), R(wz - 0.1, 1230, 505, 580, 490, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={1000} h={260} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 22, fontSize: 38, fontWeight: 700, color: C.mute }}>Sicherheit der Erkennung</div>
        <div style={{ position: "absolute", left: 40, top: 100, width: BW, height: 78, borderRadius: 39, background: "#2c2c2e" }} />
        <div style={{ position: "absolute", left: 40, top: 100, width: BW * fill, height: 78, borderRadius: 39, background: C.orange, boxShadow: `0 0 24px ${C.orange}88` }} />
        <div style={{ position: "absolute", left: 40 + BW * 0.6 - 3, top: 74, width: 6, height: 130, background: C.red, opacity: sp(t, w60, 0.5) }} />
        <div style={{ position: "absolute", left: 40 + BW * 0.6 - 80, top: 208, width: 160, textAlign: "center", fontSize: 38, fontWeight: 800, color: C.red, opacity: sp(t, w60, 0.5) }}>60 %</div>
        <div style={{ position: "absolute", left: 60, top: 116, fontSize: 44, fontWeight: 800, color: "#000" }}><Zaehler bis={46} ab={0.7} dauer={1.5} fmt={(v) => v + " %"} /></div>
      </Karte>
      <Karte x={1150} y={205} w={660} h={260} f={C.orange} ab={wn - 0.4} glow={nicht ? 30 : 0}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30 }}>
          <Kreis flow s={150} f={C.orange} icon="help" ab={wn} glow={20} />
          <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>nicht<br />sicher</div>
        </div>
      </Karte>
      <Karte x={110} y={505} w={520} h={490} f={C.blue} ab={0.6}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 42, fontWeight: 800, color: C.blue }}>Verdeckte Finger</div>
        <div style={{ position: "absolute", left: 60, top: 70, opacity: sp(t, 1.4, 0.6) }}><Hand P={formP("U")} size={400} sk={70} /></div>
        <div style={{ position: "absolute", left: 70, top: 200, width: 380 * decke, height: 110, borderRadius: 30, background: "#101012", border: `3px solid ${C.blue}`, overflow: "hidden", opacity: decke > 0 ? 1 : 0, boxShadow: "0 0 30px #000" }} />
        <div style={{ position: "absolute", left: 30, bottom: 22, opacity: decke }}><Ic name="eyeOff" size={64} color={C.blue} sw={1.7} /></div>
      </Karte>
      <Karte x={670} y={505} w={520} h={490} f={C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 42, fontWeight: 800, color: C.blue }}>Ähnliche Handformen</div>
        {["R", "U"].map((b, i) => (
          <div key={b} style={{ position: "absolute", left: 0 + i * 250, top: 90, opacity: sp(t, wa + i * 0.3, 0.5), transform: `translateX(${(1 - ease(t, wa + 0.8, wa + 1.6)) * 0}px)` }}>
            <Hand P={formP(b)} size={270} sk={72} />
            <div style={{ textAlign: "center", fontSize: 60, fontWeight: 900, marginTop: -30 }}>{b}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 30, top: 430, fontSize: 36, fontWeight: 700, color: C.mute, opacity: sp(t, wa + 1.2, 0.5) }}>Abstand nur <span style={{ color: C.blue }}>0,7</span></div>
      </Karte>
      <Bild x={1230} y={505} w={580} h={310} src={imgTabelle} ratio={1792 / 640} ab={1.0} fx={0.05} fy={0.6} zoom={1.6} f={C.green} tag="Aus dem Labor: Test an den Vorlagen" />
      <Etikett x={1230} y={845} w={580} h={150} ab={1.2} f={C.green} icon="check" t="Zweifeln ist die richtige Antwort" size={38} />
    </Buehne>
  );
};

// ---------- 5 Brücke, kein Ersatz
const Bruecke = () => {
  const { t, cue, word, dur } = useCues();
  const wn = word(0, "Namen"), c1 = cue(1), wd = word(1, "weder Dolmetscher"), wb = word(1, "Und dein");
  const seq = [{ t: 0, b: "L" }, { t: wn + 0.3, b: "E" }, { t: wn + 1.0, b: "N" }, { t: wn + 1.7, b: "A" }];
  const cur = aktuell(t, seq).b, P = folge(t, seq, 0.4);
  const stift = ease(t, word(0, "ohne Stift"), word(0, "ohne Stift") + 0.7);
  const buch = "LENA".split("");
  const W = lerp(1700, 1000, ease(t, c1 - 0.3, c1 + 0.7));
  return (
    <Buehne titel="Brücke, kein Ersatz" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 540, s: 1.04 }, { t: c1 - 0.1, x: 1250, y: 600, s: 1.04 }, { t: wb - 0.2, x: 1250, y: 700, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1700, 560, C.green), R(c1 + 0.3, 110, 205, 1000, 560, C.green), R(wd - 0.2, 1150, 205, 660, 290, C.red), R(wb, 1150, 525, 660, 240, C.green), R(wd + 1.5, 110, 800, 1700, 190, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={W} h={560} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 60, top: 150 }}><Kreis flow s={200} f={C.blue} icon="user" ab={0.4} glow={14} /></div>
        <div style={{ position: "absolute", left: W - 260, top: 150 }}><Kreis flow s={200} f={C.orange} icon="smile" ab={0.6} glow={14} /></div>
        <div style={{ position: "absolute", left: W / 2 - 220, top: 0 }}><Hand P={P} size={440} sk={62} /></div>
        <div style={{ position: "absolute", left: 0, top: 440, width: W, display: "flex", justifyContent: "center", gap: 26 }}>
          {buch.map((b, i) => {
            const on = t >= (i === 0 ? 0.5 : wn + 0.3 + (i - 1) * 0.7);
            return <div key={i} style={{ width: 100, height: 100, borderRadius: 22, border: `3px solid ${on ? C.green : "#3a3a3c"}`, background: on ? C.green + "22" : "#1c1c1f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 66, fontWeight: 900, color: on ? C.green : "#48484a" }}>{on ? b : ""}</div>;
          })}
        </div>
        <div style={{ position: "absolute", right: 30, top: 24, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, word(0, "ohne Stift") - 0.2, 0.5) }}>
          <div style={{ position: "relative", width: 52, height: 52 }}><Ic name="edit" size={52} color={C.mute} sw={1.7} /><div style={{ position: "absolute", left: -4, top: 24, width: 60 * stift, height: 6, borderRadius: 3, background: C.red, transform: "rotate(-40deg)", transformOrigin: "0 50%" }} /></div>ohne Stift
        </div>
      </Karte>
      <Karte x={1150} y={205} w={660} h={290} f={C.red} ab={c1 + 0.4}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ position: "relative", width: 140, height: 140 }}>
            <Ic name="users" size={140} color={C.red} sw={1.4} />
            <div style={{ position: "absolute", left: -12, top: 62, width: 164 * ease(t, wd + 0.5, wd + 1.1), height: 12, borderRadius: 6, background: C.red, transform: "rotate(-38deg)", transformOrigin: "0 50%" }} />
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>Kein Ersatz für<br /><span style={{ color: C.red }}>Dolmetscher</span></div>
        </div>
      </Karte>
      <Karte x={1150} y={525} w={660} h={240} f={C.green} ab={c1 + 0.9}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30 }}>
          <Kreis flow s={130} f={C.green} icon="lock" ab={wb + 0.1} glow={16} />
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Dein Bild wird <Marker ab={wb + 0.6} bis={wb + 1.4} f={C.green}>nicht gespeichert</Marker></div>
        </div>
      </Karte>
      <Karte x={110} y={800} w={1700} h={190} f={C.orange} ab={wd + 1.3}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, right: 40, display: "flex", alignItems: "center", gap: 30 }}>
          <Ic name="users" size={90} color={C.orange} sw={1.6} />
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>Technik ersetzt weder Dolmetscher noch den <Marker ab={word(1, "den Kontakt") + 0.1} bis={word(1, "den Kontakt") + 1.5}>Kontakt zu Gehörlosen</Marker></div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "buchstaben-auf-der-hand": Buchstaben, "nicht-dasselbe-wie-gebaerdensprache": Nicht, "wie-das-labor-liest": Liest, "ehrlich-unsicher": Unsicher, "bruecke-kein-ersatz": Bruecke,
};
