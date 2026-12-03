// Studio-Stil (docs/videos-stil-studio.md): echtes Chat-Fenster mit Strom-Antwort, Warteschlange, Prüfen mit Markern, Waage.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Etikett, Pfeil, Ring } from "../studio-r1.jsx";
import { Chip } from "../studio-r2b.jsx";
import bildChat from "../img/studio/alltag-chat-demo.png";

// ---------- 1 Eine Frage stellen
const Frage = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const frage = "Drei Ideen für ein schnelles Abendessen mit Kartoffeln.";
  const m1 = { wer: "du", text: frage, ab: word(0, "Zum Beispiel") + 0.5, cps: 22 };
  const s1 = sendeZeit(m1);
  const antwort = "# Drei Ideen mit Kartoffeln\n- Bratkartoffeln mit Ei: Kartoffeln in Scheiben braten, Spiegelei darauf.\n- Ofenkartoffel mit Kräuterquark: halbieren, 25 Minuten backen.\n- Kartoffelsuppe: würfeln, mit Brühe 15 Minuten kochen.";
  const ladeBis = t1 + 4.0;
  const msgs = [m1, { wer: "ki", text: antwort, ab: s1 + 0.1, denk: Math.max(1, ladeBis - s1 - 0.1), bis: t2 + 3.8 }];
  const lade = ease(t, t1 + 0.2, ladeBis);
  const sek = Math.round(lade * 60);
  return (
    <Buehne titel="Eine Frage stellen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 560, s: 1.04 }, { t: m1.ab - 0.3, x: 1300, y: 560, s: 1.04, d: 1.4 }, { t: t1, x: 520, y: 700, s: 1.04, d: 1.4 }, { t: t2 - 0.3, x: 1300, y: 600, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 6, 1.4)]}
      fokus={[R(0.6, 110, 205, 800, 355, C.blue), R(m1.ab, 960, 878, 850, 112, C.blue), R(t1, 110, 590, 800, 230, C.orange), R(ladeBis, 960, 205, 850, 650, C.green), R(t2 + 0.5, 110, 850, 800, 145, C.green)]} dim={0.35}>
      <Bild x={110} y={205} w={800} h={355} src={bildChat} ratio={2.25} ab={0.3} f={C.blue} tag="Das Labor: Sprachmodell im Chat" />
      <Zeiger x1={600} y1={500} x2={420} y2={395} ab={1.0} bis={2.0} klick={2.1} />
      <Karte x={110} y={590} w={800} h={230} f={C.orange} ab={1.4}>
        <div style={{ position: "absolute", left: 34, top: 22, display: "flex", alignItems: "center", gap: 18, fontSize: 42, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="download" size={56} color={C.orange} sw={1.8} ab={1.6} />Erstes Mal: Das Modell lädt</div>
        <div style={{ position: "absolute", left: 34, top: 105, width: 732, height: 26, borderRadius: 13, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${lade * 100}%`, height: 26, borderRadius: 13, background: C.orange, boxShadow: `0 0 16px ${C.orange}` }} /></div>
        <div style={{ position: "absolute", left: 34, top: 150, fontSize: 44, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>0:{String(sek).padStart(2, "0")} <span style={{ fontSize: 34, color: C.mute, fontWeight: 600 }}>bis zu einer Minute</span></div>
      </Karte>
      <Karte x={110} y={850} w={800} h={145} f={C.green} ab={t2 + 0.3} r={26}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 22 }}>
          <ZeichenSymbol name="check" size={80} color={C.green} sw={2.6} ab={t2 + 0.6} dauer={0.6} />
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15 }}>Fragen. Antwort prüfen.<div style={{ fontSize: 34, color: C.mute, fontWeight: 600 }}>Das ist der ganze Trick.</div></div>
        </div>
      </Karte>
      <ChatFenster x={960} y={205} w={850} h={790} titel="Labor-Chat" msgs={msgs} size={34} f={C.blue} fk={C.green} ab={0.5} />
    </Buehne>
  );
};

// ---------- 2 Geduld
const Geduld = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const ruck = Math.min(4, Math.floor(lin(t, 2.5, 7) * 4.99));
  return (
    <Buehne titel="Geduld" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: t1 - 0.3, x: 1350, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4, 1.4)]}
      fokus={[R(0.6, 110, 205, 940, 790, C.orange), R(t1, 1090, 205, 720, 790, C.blue)]} dim={0.35}>
      <Karte x={110} y={205} w={940} h={790} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 28, display: "flex", alignItems: "center", gap: 20, fontSize: 46, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="cpu" size={70} color={C.orange} sw={1.6} ab={0.5} />Ein kleiner Rechner</div>
        <div style={{ position: "absolute", left: 40, top: 130, width: 860, height: 190, borderRadius: 28, background: "#101012", border: `4px solid ${C.green}`, boxSizing: "border-box", padding: "22px 30px", boxShadow: `0 0 ${24 + 10 * Math.sin(t * 4)}px ${C.green}55` }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: C.green }}>Antwortet gerade</div>
          <div style={{ marginTop: 22, height: 26, borderRadius: 13, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${(t * 38) % 100}%`, height: 26, background: C.green, borderRadius: 13 }} /></div>
          <div style={{ marginTop: 16, height: 26, borderRadius: 13, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${(t * 27 + 40) % 100}%`, height: 26, background: C.green, borderRadius: 13 }} /></div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 370, fontSize: 38, fontWeight: 800, color: C.mute, opacity: sp(t, 1.2, 0.5) }}>Schlange</div>
        {[0, 1, 2, 3, 4].map((i) => {
          const pos = i - ruck;
          return (
            <div key={i} style={{ position: "absolute", left: 40 + Math.max(0, pos) * 172, top: 430, width: 150, height: 220, borderRadius: 26, background: "#1c1c1e", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: sp(t, 1.0 + i * 0.25, 0.4) * (pos < 0 ? 0 : 1), transform: pos < 0 ? "translateY(-80px)" : "none" }}>
              <Ic name="phone" size={80} color={C.orange} sw={1.7} /><div style={{ fontSize: 48, fontWeight: 900, color: C.orange }}>{pos + 1}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 40, top: 690, width: 860, fontSize: 38, fontWeight: 600, lineHeight: 1.3, opacity: sp(t, 1.8, 0.5) }}>Ist viel los, warten Sie in einer Schlange.</div>
      </Karte>
      <Karte x={1090} y={205} w={720} h={790} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 0, top: 36, width: 720, textAlign: "center", fontSize: 40, fontWeight: 800, color: C.blue }}>Die Antwort dauert</div>
        <Ring x={150} y={130} s={420} ab={1.4} dauer={t1 + 4.0 - 1.4} von={120} nach={0} f={C.blue} />
        <div style={{ position: "absolute", left: 0, top: 590, width: 720, textAlign: "center", fontSize: 54, fontWeight: 900 }}>bis zu <Marker ab={word(1, "zwei Minuten")} bis={word(1, "zwei Minuten") + 1.2} f={C.blue}>zwei Minuten</Marker></div>
        <div style={{ position: "absolute", left: 0, top: 690, width: 720, textAlign: "center", fontSize: 36, fontWeight: 600, color: C.mute }}>bei viel Betrieb</div>
        <div style={{ position: "absolute", left: 600, top: 24 }}><ZeichenSymbol name="hourglass" size={90} color={C.blue} sw={1.5} ab={1.4} dauer={1.0} /></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Die Antwort prüfen
const Pruefen = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const txt = [["Die Regelung gilt seit dem ", C.blue, "1. März 2023", word(0, "Zahlen")], [". Ansprechpartnerin ist ", C.green, "Frau Meier", word(0, "Namen")], [". Die Frist beträgt ", C.orange, "14 Tage", word(0, "Fristen")], [".", null, "", 0]];
  const Q = [["bank", "Behörde", word(1, "Behörde")], ["factory", "Hersteller", word(1, "Hersteller")], ["shield", "Verbraucherzentrale", word(1, "Verbraucherzentrale")]];
  const tipp = (s, a, b) => s.slice(0, Math.round(s.length * lin(t, a, b)));
  return (
    <Buehne titel="Die Antwort prüfen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 560, s: 1.04 }, { t: t1 - 0.3, x: 1320, y: 520, s: 1.04, d: 1.4 }, { t: t2 - 0.3, x: 960, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 4, 1.4)]}
      fokus={[R(0.6, 110, 205, 880, 790, C.blue), R(t1, 1030, 205, 780, 560, C.blue), R(t2, 1030, 790, 780, 205, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={880} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700, color: C.mute }}><Ic name="bot" size={50} color={C.mute} sw={1.8} />Antwort des Chats</div>
        <div style={{ position: "absolute", left: 36, top: 110, width: 808, fontSize: 46, fontWeight: 600, lineHeight: 1.45 }}>
          {txt.map(([a, f, m, at], i) => (
            <React.Fragment key={i}>
              {tipp(a, 0.8 + i * 1.0, 1.7 + i * 1.0)}
              {m && t > 1.7 + i * 1.0 && <Marker ab={at} bis={at + 0.9} f={f} style={{ fontWeight: 800 }}>{m}</Marker>}
            </React.Fragment>
          ))}
        </div>
        <div style={{ position: "absolute", left: 36, top: 450, display: "flex", flexDirection: "column", gap: 18 }}>
          {[["Zahl", C.blue, "1. März 2023", txt[0][3]], ["Name", C.green, "Frau Meier", txt[1][3]], ["Frist", C.orange, "14 Tage", txt[2][3]]].map(([n, f, v, at], i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 20, width: 808, height: 74, borderRadius: 37, background: f + "20", border: `3px solid ${f}`, boxSizing: "border-box", padding: "0 28px", fontSize: 38, fontWeight: 800, opacity: sp(t, at + 0.8, 0.4) }}>
              <Ic name="edit" size={40} color={f} sw={2} />{n}: <span style={{ color: f }}>{v}</span>
            </div>
          ))}
        </div>
      </Karte>
      <Karte x={1030} y={205} w={780} h={560} f={C.blue} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="search" size={60} color={C.blue} sw={1.8} ab={1.4} />Zweite Quelle</div>
        {Q.map(([ic, n, at], i) => (
          <div key={n} style={{ position: "absolute", left: 36, top: 130 + i * 140, width: 708, height: 120, borderRadius: 60, background: C.blue + "20", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 34px", fontSize: 42, fontWeight: 800, opacity: 0.25 + 0.75 * sp(t, at - 0.2, 0.4) }}>
            <ZeichenSymbol name={ic} size={70} color={C.blue} sw={1.7} ab={at} />{n}
          </div>
        ))}
      </Karte>
      <Karte x={1030} y={790} w={780} h={205} f={C.green} ab={1.6} glow={t2 + 1 < t ? 30 : 0}>
        <div style={{ position: "absolute", left: 36, top: 28, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ display: "flex", gap: 10 }}>{[C.blue, C.blue].map((c, i) => <ZeichenSymbol key={i} name="check" size={90} color={C.green} sw={2.8} ab={t2 + 0.3 + i * 0.4} dauer={0.5} />)}</div>
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15, opacity: 0.3 + 0.7 * sp(t, t2, 0.5) }}>Beide stimmen überein<div style={{ fontSize: 38, color: C.green }}>ein gutes Zeichen</div></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Je größer die Folgen
const Folgen = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const k = ease(t, 1.0, 4.0);                 // Folgen wachsen
  const winkel = lerp(0, 14, k);               // rechte Seite wird schwerer
  const E = [["clock", "Arbeitszeiten", word(1, "Arbeitszeiten")], ["calendar", "Fristen", word(1, "Fristen")], ["heart", "Dosierung eines Medikaments", word(1, "Dosierung")]];
  return (
    <Buehne titel="Je größer die Folgen" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: t1 - 0.3, x: 1300, y: 580, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4.8, 1.4)]}
      fokus={[R(0.6, 110, 205, 900, 790, C.red), R(t1, 1050, 205, 760, 790, C.green)]} dim={0.3}>
      <Karte x={110} y={205} w={900} h={790} f={C.red} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 28, fontSize: 44, fontWeight: 800 }}>Folgen: <span style={{ color: k > 0.5 ? C.red : C.green }}>{k < 0.35 ? "klein" : k < 0.7 ? "mittel" : "groß"}</span></div>
        <div style={{ position: "absolute", left: 40, top: 100, width: 820, height: 22, borderRadius: 11, background: "#2c2c2e" }}><div style={{ width: `${k * 100}%`, height: 22, borderRadius: 11, background: `linear-gradient(90deg, ${C.green}, ${C.orange}, ${C.red})` }} /></div>
        <div style={{ position: "absolute", left: 190, top: 210, transform: `rotate(${winkel}deg)`, transformOrigin: "260px 130px" }}><Ic name="scale" size={520} color={C.mute} sw={0.9} /></div>
        <div style={{ position: "absolute", left: 80, top: 660 - winkel * 1.2, width: 280, height: 110, borderRadius: 24, background: C.blue + "24", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 40, fontWeight: 800, opacity: 1 - 0.6 * k }}><Ic name="message" size={48} color={C.blue} sw={1.8} />Chat</div>
        <div style={{ position: "absolute", left: 540, top: 660 + winkel * 1.2, width: 320, height: 110, borderRadius: 24, background: C.green + "24", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 36, fontWeight: 800, transform: `scale(${1 + 0.1 * k})` }}><Ic name="userCheck" size={48} color={C.green} sw={1.8} />Zuständige Stelle</div>
        <div style={{ position: "absolute", left: 40, top: 150, width: 820, fontSize: 36, fontWeight: 600, color: C.mute }}>Je größer die Folgen, desto weniger reicht der Chat allein.</div>
      </Karte>
      {E.map(([ic, n, at], i) => (
        <Karte key={n} x={1050} y={205 + i * 270} w={760} h={240} f={C.green} ab={0.8 + i * 0.3}>
          <div style={{ position: "absolute", left: 36, top: 36 }}><ZeichenSymbol name={ic} size={110} color={C.green} sw={1.5} ab={at} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 180, top: 40, width: 540, fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>{n}</div>
          <div style={{ position: "absolute", left: 180, top: 150, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 700, color: C.green, opacity: sp(t, at + 0.8, 0.5) }}><Ic name="arrow" size={40} color={C.green} sw={2.4} />fragen Sie die zuständige Stelle</div>
        </Karte>
      ))}
    </Buehne>
  );
};

// ---------- 5 Mehr dazu
const Mehr = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const F = [["truck", "Lenkzeiten", "Es gebe keine feste Grenze.", "9 Stunden Tageslenkzeit", C.orange, word(0, "Lenkzeiten")], ["phone", "Enkeltrick", "Das Gespräch weiterführen.", "Sofort auflegen", C.red, word(0, "zum Beispiel") + 1.0], ["receipt", "Rechnung", "Klingt sicher und freundlich.", "Beleg selbst prüfen", C.blue, word(0, "Rechnung") - 0.2]];
  return (
    <Buehne titel="Mehr dazu" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3.2, 1.4)]}
      fokus={[R(0.6, 110, 205, 1700, 480, C.orange), R(t1, 110, 720, 1700, 275, C.blue)]} dim={0.3}>
      {F.map(([ic, n, q, ok, f, at], i) => (
        <Karte key={n} x={110 + i * 577} y={205} w={546} h={480} f={f} ab={0.3 + i * 0.35}>
          <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 900, color: f }}><ZeichenSymbol name={ic} size={70} color={f} sw={1.7} ab={at} />{n}</div>
          <div style={{ position: "absolute", left: 30, top: 126, width: 486, padding: "14px 22px", borderRadius: 22, background: C.orange + "1c", border: `3px solid ${C.orange}`, boxSizing: "border-box", opacity: sp(t, at + 0.3, 0.5) }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.orange }}>Das sagte das Modell</div>
            <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.25, marginTop: 4 }}>{q.slice(0, Math.round(q.length * lin(t, at + 0.5, at + 1.8)))}</div>
          </div>
          <div style={{ position: "absolute", left: 30, top: 300, width: 486, padding: "14px 22px", borderRadius: 22, background: C.green + "1c", border: `3px solid ${C.green}`, boxSizing: "border-box", opacity: sp(t, at + 2.2, 0.5) }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.green }}>Das stimmt</div>
            <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.25, marginTop: 4 }}>{ok}</div>
          </div>
        </Karte>
      ))}
      <Karte x={110} y={720} w={1700} h={275} f={C.blue} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 28, display: "flex", alignItems: "center", gap: 24, fontSize: 48, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="search" size={90} color={C.blue} sw={1.6} ab={1.5} />Quellen prüfen: fünf Schritte</div>
        <div style={{ position: "absolute", left: 36, top: 160, display: "flex", gap: 20, alignItems: "center" }}>
          {[1, 2, 3, 4, 5].map((n, i) => (
            <React.Fragment key={n}>
              <div style={{ width: 84, height: 84, borderRadius: 42, background: C.blue, color: "#000", fontSize: 48, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.25 + 0.75 * sp(t, t1 + 0.8 + i * 0.4, 0.4), transform: `scale(${lerp(0.8, 1, sp(t, t1 + 0.8 + i * 0.4, 0.4))})` }}>{n}</div>
              {i < 4 && <div style={{ width: 230, height: 6, borderRadius: 3, background: C.line }}><div style={{ width: `${ease(t, t1 + 1.0 + i * 0.4, t1 + 1.3 + i * 0.4) * 100}%`, height: 6, borderRadius: 3, background: C.blue }} /></div>}
            </React.Fragment>
          ))}
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "eine-frage-stellen": Frage, "geduld": Geduld, "die-antwort-pruefen": Pruefen, "je-groesser-die-folgen": Folgen, "mehr-dazu": Mehr,
};
