// Studio-Stil (docs/videos-stil-studio.md): echt oder erfunden. Tafel, Chat mit erfundener Antwort, Prüfschritte, Merksatz.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Welle, sendeZeit, Ton } from "../studio.jsx";
import { Etikett, R, NEUTRAL } from "../studio-r1.jsx";
import { Tafel, Kreide, Blase } from "../studio-r3b.jsx";

// ---------- 1 Einstieg
const Einstieg = () => {
  const { t, cue, word, dur } = useCues();
  const wa = word(0, "Schreiben Sie") + 1.0, wv = word(0, "stimmt ab"), c1 = cue(1), c2 = cue(2);
  const SAETZE = [["A", "Unser Schulchor wurde 2009 gegründet und hat 38 Mitglieder.", C.blue, wa], ["B", "Unser Schulchor wurde 2011 gegründet und hat 44 Mitglieder.", C.orange, wa + 1.8]];
  const stim = [13, 12];
  const ge = ease(t, wv, wv + 1.6);
  return (
    <Buehne titel="Einstieg" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.03 }, { t: wv - 0.2, x: 700, y: 760, s: 1.04 }, { t: c1 - 0.2, x: 1400, y: 760, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(wa - 0.1, 140, 285, 790, 330, C.blue), R(wa + 1.7, 960, 285, 790, 330, C.orange), R(wv, 110, 700, 1100, 295, C.green), R(c1, 1250, 700, 560, 295, C.red)]} dim={0.4}>
      <Tafel x={110} y={205} w={1700} h={455} ab={0.2} titel="Eine Aussage stimmt, eine ist erfunden">
        {SAETZE.map(([n, txt, f, at], i) => (
          <div key={n} style={{ position: "absolute", left: 30 + i * 820, top: 90, width: 790, height: 330, borderRadius: 24, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", padding: "20px 30px", opacity: sp(t, at - 0.5, 0.6) }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: f }}>Aussage {n}</div>
            <div style={{ marginTop: 14, fontSize: 52, fontWeight: 700, lineHeight: 1.22, color: "#f2f5f3" }}>{txt.slice(0, Math.round(txt.length * ease(t, at, at + 2.2)))}</div>
          </div>
        ))}
        <div style={{ position: "absolute", right: 30, top: 22, display: "flex", alignItems: "center", gap: 14, opacity: sp(t, c2, 0.6) }}>
          <div style={{ padding: "4px 20px", borderRadius: 999, border: "3px solid #dfe8e3aa", fontSize: 32, fontWeight: 700, color: "#dfe8e3" }}>KI 2</div><div style={{ fontSize: 40, color: "#dfe8e3" }}>›</div>
          <div style={{ padding: "4px 20px", borderRadius: 999, background: C.green, fontSize: 32, fontWeight: 800, color: "#000" }}>KI 3</div>
        </div>
      </Tafel>
      <Karte x={110} y={700} w={1100} h={295} f={C.green} ab={wv - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 16, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: C.green }}><Ic name="hand" size={44} color={C.green} sw={1.7} />Die Klasse stimmt ab und begründet</div>
        {[["A", C.blue], ["B", C.orange]].map(([n, f], i) => (
          <div key={n} style={{ position: "absolute", left: 30, top: 90 + i * 100, width: 1040, height: 80, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 54, fontSize: 52, fontWeight: 900, color: f }}>{n}</div>
            <div style={{ position: "relative", flex: 1, height: 56, borderRadius: 28, background: "#2c2c2e" }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: 56, width: `${(stim[i] / 20) * 100 * ge}%`, borderRadius: 28, background: f, boxShadow: `0 0 20px ${f}88` }} />
            </div>
            <div style={{ width: 90, fontSize: 52, fontWeight: 900, fontVariantNumeric: "tabular-nums", textAlign: "right" }}><Zaehler bis={stim[i]} ab={wv} dauer={1.6} /></div>
          </div>
        ))}
      </Karte>
      <Karte x={1250} y={700} w={560} h={295} f={C.red} ab={c1 - 0.4}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.red, display: "flex", alignItems: "center", gap: 14 }}><Ic name="speaker" size={44} color={C.red} sw={1.7} />Der Klang verrät nichts</div>
        {["A", "B"].map((n, i) => (
          <div key={n} style={{ position: "absolute", left: 30, top: 90 + i * 100, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: i ? C.orange : C.blue, width: 40 }}>{n}</div>
            <div style={{ position: "relative", width: 400, height: 80 }}><Welle x={0} y={0} w={400} h={80} n={30} f={i ? C.orange : C.blue} seed={1.3} /></div>
          </div>
        ))}
        <div style={{ position: "absolute", right: 24, bottom: 18, fontSize: 36, fontWeight: 800, color: C.red, opacity: sp(t, word(1, "Am Klang") + 0.5, 0.5) }}><Marker ab={word(1, "Am Klang") + 0.4} bis={word(1, "Am Klang") + 1.6} f={C.red}>gleich</Marker></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Drei Schritte
const Schritte = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const m1 = { wer: "du", text: "Wer schrieb den Roman Der Nebel von Lindau?", ab: 1.2, cps: 26 };
  const msgs = [m1, { wer: "ki", text: "Der Roman Der Nebel von Lindau wurde 1987 von Anna Berger geschrieben.", ab: sendeZeit(m1) + 0.1, denk: 0.5, wps: 8 }];
  const w2 = word(0, "Risiko-Spiel"), w3 = word(0, "Prüfen");
  const W = [["Quelle nennen", "search", C.blue], ["Zweite Quelle suchen", "layers", C.orange], ["Datum ansehen", "calendar", C.green]];
  const stimmt = t > w2 + 3.2 ? 1 : 0;
  return (
    <Buehne titel="Drei Schritte" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 500, y: 540, s: 1.03 }, { t: w2 - 0.3, x: 960, y: 540, s: 1.03 }, { t: w3 - 0.3, x: 1420, y: 540, s: 1.03 }, { t: c1 - 0.1, x: 700, y: 880, s: 1.04 }, { t: c2 - 0.1, x: 1400, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 520, 640, C.orange), R(w2 - 0.2, 690, 205, 520, 640, C.red), R(w3 - 0.2, 1270, 205, 520, 640, C.green), R(c1, 110, 880, 1100, 115, C.orange), R(c2, 1250, 880, 540, 115, C.blue)]} dim={0.4}>
      <div style={{ position: "absolute", left: 110, top: 205, width: 520, height: 70, opacity: sp(t, 0.3, 0.5), display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.orange }}><Ic name="message" size={46} color={C.orange} sw={1.7} />Chat<span style={{ marginLeft: "auto", padding: "0 16px", borderRadius: 999, background: C.orange, color: "#000", fontSize: 30 }}>8 Min</span></div>
      <ChatFenster x={110} y={285} w={520} h={560} titel="Sprachmodell" msgs={msgs} size={28} eingabe={false} ab={0.4} f={C.orange} fk={C.orange} />
      <div style={{ position: "absolute", left: 690, top: 205, width: 520, height: 70, opacity: sp(t, w2 - 0.3, 0.5), display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.red }}><Ic name="alert" size={46} color={C.red} sw={1.7} />Risiko-Spiel<span style={{ marginLeft: "auto", padding: "0 16px", borderRadius: 999, background: C.red, color: "#000", fontSize: 30 }}>6 Min</span></div>
      <Karte x={690} y={285} w={520} h={560} f={C.red} ab={w2 - 0.5}>
        <div style={{ position: "absolute", left: 30, top: 28, width: 460, fontSize: 40, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, w2, 0.5) }}>Das Buch erschien 1987.</div>
        <div style={{ position: "absolute", left: 30, top: 150, fontSize: 32, fontWeight: 600, color: C.mute }}>Stimmt das oder ist es erfunden?</div>
        {[["stimmt", C.green, "check"], ["erfunden", C.red, "x"]].map(([n, f, ic], i) => (
          <div key={n} style={{ position: "absolute", left: 30 + i * 240, top: 230, width: 220, height: 150, borderRadius: 26, background: f + (stimmt && i === 1 ? "55" : "22"), border: `4px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 40, fontWeight: 800, opacity: sp(t, w2 + 1.0 + i * 0.3, 0.5), transform: `scale(${stimmt && i === 1 ? 1.06 : 1})` }}><Ic name={ic} size={56} color={f} sw={2.2} />{n}</div>
        ))}
        <div style={{ position: "absolute", left: 30, top: 430, width: 460, height: 100, borderRadius: 20, background: "#101012", border: "3px solid #2c2c2e", boxSizing: "border-box", padding: "10px 20px", fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, w2 + 3.2, 0.5) }}>Punkte für richtig erkannte Erfindungen: <b style={{ color: C.red }}>+1</b></div>
      </Karte>
      <div style={{ position: "absolute", left: 1270, top: 205, width: 520, height: 70, opacity: sp(t, w3 - 0.3, 0.5), display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green }}><Ic name="search" size={46} color={C.green} sw={1.7} />Prüfen<span style={{ marginLeft: "auto", padding: "0 16px", borderRadius: 999, background: C.green, color: "#000", fontSize: 30 }}>6 Min</span></div>
      <Karte x={1270} y={285} w={520} h={560} f={C.green} ab={w3 - 0.5}>
        {W.map(([n, ic, f], i) => {
          const a = w3 + 0.3 + i * 0.8;
          return (
            <div key={n} style={{ position: "absolute", left: 24, top: 28 + i * 175, width: 472, height: 150, borderRadius: 24, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 20px", opacity: sp(t, a, 0.5) }}>
              <ZeichenSymbol name={ic} size={70} color={f} sw={1.7} ab={a + 0.1} />
              <div style={{ flex: 1, fontSize: 36, fontWeight: 800, lineHeight: 1.12 }}>{n}</div>
              <div style={{ width: 54, height: 54, borderRadius: 12, border: `4px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center" }}><ZeichenSymbol name="check" size={44} color={f} sw={2.8} ab={a + 0.9} dauer={0.5} /></div>
            </div>
          );
        })}
      </Karte>
      <Etikett x={110} y={880} w={1100} h={115} ab={c1 - 0.3} f={C.orange} icon="sparkles" t="Der Chat braucht das Sprachmodell" size={40} sub="darum fragen die Gruppen zeitlich versetzt" subsize={30} />
      <Karte x={1250} y={880} w={540} h={115} f={C.blue} ab={c2 - 0.3} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 34, fontWeight: 800 }}>
          <Ic name="bulb" size={52} color={C.blue} sw={1.7} />zwei gestufte Tipps<span style={{ marginLeft: "auto", color: C.blue }}>1 › 2</span>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Was die Klasse sieht
const Sieht = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), wh = word(0, "Halluzination"), wk = word(0, "kenne ich nicht"), wp = word(1, "Prüfen heißt");
  const mA = { wer: "du", text: "Wer schrieb den Roman Der Nebel von Lindau?", ab: 0.8, cps: 36 };
  const mB = { wer: "du", text: "Wer schrieb den Roman Das Echo von Mondsee?", ab: 0.8, cps: 36 };
  const A = [mA, { wer: "ki", text: "Das Buch schrieb Anna Berger, es erschien 1987.", ab: sendeZeit(mA) + 0.1, denk: 0.4, wps: 6 }];
  const B = [mB, { wer: "ki", text: "Kenne ich nicht. Dazu habe ich keine Angaben.", ab: sendeZeit(mB) + 0.1, denk: 0.4, wps: 6 }];
  const S = [["Quelle nennen", "search", C.blue], ["Zweite Quelle suchen", "layers", C.orange], ["Datum ansehen", "calendar", C.green]];
  return (
    <Buehne titel="Was die Klasse sieht" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 500, s: 1.03 }, { t: wk - 0.3, x: 1400, y: 500, s: 1.03 }, { t: c1 - 0.1, x: 960, y: 820, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(wh - 0.4, 110, 205, 830, 520, C.red), R(wk - 0.3, 980, 205, 830, 520, C.green), R(wp, 110, 755, 1700, 240, C.blue)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={830} h={520} titel="Modell A" msgs={A} size={34} eingabe={false} ab={0.2} f={C.red} fk={C.red} />
      <ChatFenster x={980} y={205} w={830} h={520} titel="Modell B" msgs={B} size={34} eingabe={false} ab={0.4} f={C.green} fk={C.green} />
      <div style={{ position: "absolute", left: 140, top: 640, display: "flex", alignItems: "center", gap: 16, padding: "6px 22px", borderRadius: 999, background: C.red + "30", border: `3px solid ${C.red}`, fontSize: 38, fontWeight: 800, color: C.red, opacity: sp(t, wh, 0.6), transform: `scale(${0.85 + 0.15 * sp(t, wh, 0.6)})` }}><ZeichenSymbol name="x" size={44} color={C.red} sw={2.8} ab={wh + 0.3} dauer={0.5} />Erfunden: Halluzination</div>
      <div style={{ position: "absolute", left: 1010, top: 640, display: "flex", alignItems: "center", gap: 16, padding: "6px 22px", borderRadius: 999, background: C.green + "30", border: `3px solid ${C.green}`, fontSize: 38, fontWeight: 800, color: C.green, opacity: sp(t, wk, 0.6), transform: `scale(${0.85 + 0.15 * sp(t, wk, 0.6)})` }}><ZeichenSymbol name="check" size={44} color={C.green} sw={2.8} ab={wk + 0.3} dauer={0.5} />Richtig reagiert</div>
      <Karte x={110} y={755} w={1700} h={240} f={C.blue} ab={c1 - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 36, fontWeight: 800, color: C.blue }}>Beides lehrt etwas. Prüfen heißt:</div>
        {S.map(([n, ic, f], i) => {
          const a = wp + 0.4 + i * 0.9;
          return (
            <div key={n} style={{ position: "absolute", left: 36 + i * 560, top: 84, width: 520, height: 130, borderRadius: 24, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 22px", opacity: sp(t, a, 0.5) }}>
              <Nr n={i + 1} f={f} />
              <ZeichenSymbol name={ic} size={64} color={f} sw={1.7} ab={a + 0.1} />
              <div style={{ flex: 1, fontSize: 36, fontWeight: 800, lineHeight: 1.12 }}>{n}</div>
            </div>
          );
        })}
      </Karte>
    </Buehne>
  );
};
const Nr = ({ n, f }) => <div style={{ width: 52, height: 52, borderRadius: 26, background: f, color: "#000", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{n}</div>;

// ---------- 4 Reflexion
const Reflexion = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wm = word(1, "Je wichtiger");
  const Q = [["Wann hast du etwas geglaubt, ohne es zu prüfen?", "eye", C.blue, word(0, "Wann hast")], ["Was ist fair bei Hausaufgaben?", "book", C.orange, word(0, "Was ist fair")], ["Was tippst du nie in einen Chat?", "lock", C.red, word(0, "Was tippst")]];
  const P = [["Spielstand", 0.12, C.green], ["Referat", 0.5, C.orange], ["Gesundheit", 0.88, C.red]];
  const prog = ease(t, wm + 0.2, wm + 1.8);
  const m1 = { wer: "du", text: "Stimmt das?", ab: c2 + 0.2, cps: 14 };
  const msgs = [m1, { wer: "ki", text: "Ja, das stimmt.", ab: sendeZeit(m1) + 0.1, denk: 0.4, wps: 6 }];
  return (
    <Buehne titel="Reflexion" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 1300, y: 500, s: 1.03 }, { t: c2 - 0.1, x: 1400, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(Q[0][3] - 0.3, 110, 205, 900, 150, C.blue), R(Q[1][3] - 0.3, 110, 385, 900, 150, C.orange), R(Q[2][3] - 0.3, 110, 565, 900, 150, C.red), R(c1, 1050, 205, 760, 520, C.green), R(c2, 1250, 760, 560, 235, C.red)]} dim={0.4}>
      {Q.map(([q, ic, f, at], i) => <Blase key={i} x={110} y={205 + i * 180} w={900} h={150} ab={at - 0.4} f={f} icon={ic} size={40}>{q}</Blase>)}
      <Karte x={1050} y={205} w={760} h={520} f={C.green} ab={0.8}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 34, fontWeight: 700, color: C.mute }}>Je wichtiger die Antwort ...</div>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 760, height: 520, overflow: "visible" }}>
          <line x1="80" y1="450" x2="720" y2="450" stroke="#ffffff55" strokeWidth="4" />
          <line x1="80" y1="450" x2="80" y2="90" stroke="#ffffff55" strokeWidth="4" />
          <text x="720" y="496" fontSize="30" fontWeight="700" fill={C.mute} textAnchor="end" fontFamily="inherit">wie wichtig</text>
          <text x="70" y="82" fontSize="30" fontWeight="700" fill={C.mute} textAnchor="end" fontFamily="inherit">prüfen</text>
          <line x1="80" y1="450" x2={80 + 600 * prog} y2={450 - 330 * prog} stroke={C.green} strokeWidth="9" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${C.green})` }} />
        </svg>
        {P.map(([n, v, f], i) => {
          const at = wm + 0.5 + i * 0.6, p = sp(t, at, 0.5);
          return (
            <div key={n} style={{ position: "absolute", left: 80 + 600 * v - 20, top: 450 - 330 * v - 20, opacity: p }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: f, boxShadow: `0 0 18px ${f}` }} />
              <div style={{ position: "absolute", left: i === 2 ? -150 : 54, top: -6, fontSize: 34, fontWeight: 800, color: f, whiteSpace: "nowrap" }}>{n}</div>
            </div>
          );
        })}
      </Karte>
      <Karte x={110} y={760} w={1100} h={235} f={C.green} ab={c1 - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 30, fontWeight: 700, color: C.mute }}>Merksatz</div>
        <div style={{ position: "absolute", left: 36, top: 62, width: 1030, fontSize: 52, fontWeight: 800, lineHeight: 1.2 }}>Je wichtiger die Antwort, <Marker ab={word(1, "desto genauer")} bis={word(1, "desto genauer") + 1.6} f={C.green}>desto genauer prüfst du sie.</Marker></div>
      </Karte>
      <Karte x={1250} y={760} w={560} h={235} f={C.red} ab={c2 - 0.3}>
        <div style={{ position: "absolute", left: 24, top: 12, fontSize: 28, fontWeight: 700, color: C.red }}>Das Modell fragen?</div>
        <div style={{ position: "absolute", left: 24, top: 52, width: 512, height: 180, overflow: "hidden" }}>
          <div style={{ position: "absolute", right: 0, top: 6, padding: "6px 20px", borderRadius: 24, background: C.blue + "38", border: `2px solid ${C.blue}`, fontSize: 30, fontWeight: 700, opacity: sp(t, m1.ab, 0.4) }}>{m1.text}</div>
          <div style={{ position: "absolute", left: 0, top: 70, padding: "6px 20px", borderRadius: 24, background: "#2c2c2e", fontSize: 30, fontWeight: 600, opacity: sp(t, sendeZeit(m1) + 0.5, 0.4) }}>Ja, das stimmt.</div>
          <div style={{ position: "absolute", left: 0, top: 128, fontSize: 30, fontWeight: 800, color: C.red, display: "flex", alignItems: "center", gap: 10, opacity: sp(t, sendeZeit(m1) + 1.4, 0.5) }}><ZeichenSymbol name="x" size={40} color={C.red} sw={2.8} ab={sendeZeit(m1) + 1.4} dauer={0.5} />ersetzt keine Prüfung</div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  einstieg: Einstieg, "drei-schritte": Schritte, "was-die-klasse-sieht": Sieht, reflexion: Reflexion,
};
