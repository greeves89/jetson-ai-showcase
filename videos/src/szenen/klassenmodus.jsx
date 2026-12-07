// Studio-Stil (docs/videos-stil-studio.md): echtes Bildschirmfoto der Sitzungsseite (nur gezeigt, keine Sitzung angelegt), Handys, Wand, Löschprotokoll.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Telefon, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Etikett, Pfeil, Tipp } from "../studio-r1.jsx";
import bildSitzung from "../img/studio/klassenmodus-sitzung.png";

const CODE = "K7M2 9QXA";

// ---------- 1 Eine Sitzung starten
const Start = () => {
  const { t, cue, word } = useCues();
  const tk = 2.6;            // Klick auf "Sitzung starten"
  const tc = cue(1);
  const code = CODE.slice(0, Math.round(CODE.length * lin(t, tk + 0.5, tk + 1.9)));
  const codes = ["K7M2 9QXA", "K7M2 9QXA", "K7M2 9QXA"];
  return (
    <Buehne titel="Eine Sitzung starten" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 480, s: 1.04 }, { t: tk + 1, x: 1300, y: 480, s: 1.04, d: 1.4 }, { t: tc - 0.4, x: 960, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(tc + 4.5, 1.4)]}
      fokus={[R(0.8, 110, 205, 860, 361, C.blue), R(tk + 0.5, 1060, 205, 750, 330, C.green), R(tc, 110, 580, 1000, 415, C.green), R(tc + 2.2, 1160, 650, 650, 345, C.red)]} dim={0.4}>
      <Bild x={110} y={205} w={860} h={361} src={bildSitzung} ratio={1792 / 752} ab={0.3} f={C.blue} tag="Das Labor: Klassenmodus" />
      <Zeiger x1={700} y1={520} x2={225} y2={481} ab={1.2} bis={tk} klick={tk} />
      <Karte x={1060} y={205} w={750} h={330} f={C.green} ab={0.6} style={{ background: "linear-gradient(160deg, #1f3a2e, #14261e 70%)", border: "6px solid #7a6a4f" }}>
        <div style={{ position: "absolute", left: 0, top: 28, width: 750, textAlign: "center", fontSize: 38, fontWeight: 600, color: "#cfe6d6" }}>Code an der Tafel</div>
        <div style={{ position: "absolute", left: 0, top: 110, width: 750, textAlign: "center", fontSize: 112, fontWeight: 800, fontFamily: "ui-monospace, Menlo, monospace", letterSpacing: 6, color: "#f5f5f7", whiteSpace: "pre" }}>
          {t < tk + 0.5 ? <span style={{ color: "#4d6a58" }}>---- ----</span> : code}{t >= tk + 0.5 && code.length < CODE.length && <span style={{ opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }}>|</span>}
        </div>
        <div style={{ position: "absolute", left: 0, top: 262, width: 750, textAlign: "center", fontSize: 34, fontWeight: 600, color: "#9fc0aa", opacity: sp(t, tk + 2.0, 0.5) }}>acht Zeichen, zwei Vierergruppen</div>
      </Karte>
      {[0, 1, 2].map((i) => {
        const at = tc + 0.2 + i * 0.5;
        return (
          <Telefon key={i} x={110 + i * 340} y={580} w={300} h={415} f={C.green} ab={0.8 + i * 0.2}>
            <div style={{ position: "absolute", left: 0, top: 70, width: 282, textAlign: "center", fontSize: 28, fontWeight: 700, color: C.mute }}>Code eingeben</div>
            <div style={{ position: "absolute", left: 18, top: 120, width: 246, height: 70, borderRadius: 16, background: "#1f1f23", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800, fontFamily: "ui-monospace, Menlo, monospace", whiteSpace: "pre" }}>
              {codes[i].slice(0, Math.round(codes[i].length * lin(t, at, at + 0.9)))}
            </div>
            <div style={{ position: "absolute", left: 18, top: 215, width: 246, height: 62, borderRadius: 31, background: sp(t, at + 1.0, 0.3) > 0.5 ? C.green : "#2c2c2e", color: sp(t, at + 1.0, 0.3) > 0.5 ? "#000" : C.mute, fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {sp(t, at + 1.0, 0.3) > 0.5 ? "Beigetreten" : "Beitreten"}
            </div>
          </Telefon>
        );
      })}
      <Karte x={1160} y={650} w={650} h={345} f={C.red} ab={1.2}>
        {[["user", "Konto"], ["mail", "E-Mail"], ["edit", "Name"]].map(([ic, n], i) => (
          <div key={n} style={{ position: "absolute", left: 40, top: 40 + i * 98, width: 570, height: 80, borderRadius: 40, background: "#101012", border: `3px solid ${C.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 26px", fontSize: 40, fontWeight: 700, opacity: sp(t, 1.5 + i * 0.3, 0.4) }}>
            <Ic name={ic} size={42} color={C.mute} sw={1.8} />
            <span style={{ position: "relative" }}>{n}<div style={{ position: "absolute", left: -6, top: 24, width: (n.length * 24 + 12) * ease(t, tc + 2.8 + i * 0.4, tc + 3.2 + i * 0.4), height: 5, borderRadius: 3, background: C.red }} /></span>
            <div style={{ marginLeft: "auto" }}><ZeichenSymbol name="x" size={44} color={C.red} sw={2.6} ab={tc + 3.0 + i * 0.4} dauer={0.4} /></div>
          </div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Nur Auswahlwerte
const Auswahl = () => {
  const { t, cue } = useCues();
  const tc = cue(0), tl = cue(1), ts = cue(2);
  const antw = [["A", 9], ["B", 6], ["C", 4], ["D", 2]];
  const tap = [1.6, 2.3, 3.0, 3.8];
  const sel = (i) => (i === 0 ? t > tap[0] : false);
  const z = (i) => lin(t, 1.8 + i * 0.5, 4.8) * antw[i][1];
  const arten = ["Auswahl", "Richtig oder falsch", "Reihenfolge", "Skala", "Zuordnen", "Zahl wählen", "Umfrage"];
  return (
    <Buehne titel="Nur Auswahlwerte" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 940, y: 520, s: 1.04 }, { t: tl - 0.3, x: 960, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(ts + 3.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 640, 575, C.blue), R(1.8, 790, 205, 1020, 575, C.blue), R(tc + 1.0, 110, 820, 550, 175, C.green), R(tl, 690, 820, 550, 175, C.blue), R(ts, 1270, 820, 540, 175, C.orange)]} dim={0.35}>
      {[0, 1].map((k) => (
        <Telefon key={k} x={110 + k * 330} y={205} w={300} h={575} f={C.blue} ab={0.2 + k * 0.2}>
          <div style={{ position: "absolute", left: 0, top: 68, width: 282, textAlign: "center", fontSize: 28, fontWeight: 700, color: C.mute }}>Frage 3</div>
          <div style={{ position: "absolute", left: 14, top: 112, width: 254, textAlign: "center", fontSize: 30, fontWeight: 800, lineHeight: 1.2 }}>Wie lernt ein Computer?</div>
          {["A", "B", "C", "D"].map((b, i) => {
            const hit = k === 0 ? (i === 0 && t > tap[0]) : (i === 1 && t > tap[1]);
            return (
              <div key={b} style={{ position: "absolute", left: 18, top: 215 + i * 78, width: 246, height: 64, borderRadius: 18, background: hit ? C.blue : "#2c2c2e", color: hit ? "#000" : C.text, fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: hit && t < tap[k] + 0.3 ? "scale(0.94)" : "none" }}>{b}</div>
            );
          })}
          <Ton name="klick" at={tap[k]} />
        </Telefon>
      ))}
      <Pfeil x1={770} y1={490} x2={820} y2={490} ab={1.8} f={C.blue} sw={8} dauer={0.4} />
      <Karte x={790} y={205} w={1020} h={575} f={C.blue} ab={1.2}>
        <div style={{ position: "absolute", left: 40, top: 24, fontSize: 38, fontWeight: 700, color: C.mute }}>Wand der Klasse</div>
        <div style={{ position: "absolute", right: 40, top: 22, fontSize: 40, fontWeight: 800, color: C.blue }}><Zaehler von={0} bis={21} ab={1.8} dauer={3} /> Antworten</div>
        {antw.map(([b, v], i) => {
          const h = (v / 9) * 330 * ease(t, 1.8 + i * 0.3, 4.8);
          return (
            <React.Fragment key={b}>
              <div style={{ position: "absolute", left: 90 + i * 230, top: 450 - h, width: 150, height: h, borderRadius: 14, background: i === 0 ? C.blue : "#48484a", boxShadow: i === 0 ? `0 0 26px ${C.blue}` : "none" }} />
              <div style={{ position: "absolute", left: 90 + i * 230, top: 436 - h, width: 150, textAlign: "center", fontSize: 40, fontWeight: 800, opacity: ease(t, 4.0 + i * 0.1, 4.6) }}>{Math.round(z(i))}</div>
              <div style={{ position: "absolute", left: 90 + i * 230, top: 468, width: 150, textAlign: "center", fontSize: 44, fontWeight: 800 }}>{b}</div>
            </React.Fragment>
          );
        })}
      </Karte>
      <Etikett x={110} y={820} w={550} h={175} ab={tc + 1.0} f={C.green} icon="check" t="Nur Auswahl, nie Text" sub="darum keine Moderation" size={40} subsize={32} />
      <Etikett x={690} y={820} w={550} h={175} ab={tl} f={C.blue} icon="book" t="Aus den Lektionen" sub="dieses Labors" size={40} subsize={32} />
      <Karte x={1270} y={820} w={540} h={175} f={C.orange} ab={ts}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 40, fontWeight: 800, color: C.orange }}><Zaehler von={0} bis={7} ab={ts + 0.2} dauer={1.6} /> Arten von Aufgaben</div>
        <div style={{ position: "absolute", left: 30, top: 98, display: "flex", gap: 14 }}>
          {arten.map((a, i) => <div key={a} style={{ width: 52, height: 52, borderRadius: 26, background: C.orange, color: "#000", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, ts + 0.3 + i * 0.25, 0.4), transform: `scale(${lerp(0.5, 1, sp(t, ts + 0.3 + i * 0.25, 0.4))})` }}>{i + 1}</div>)}
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Die Wand zeigt Summen
const Wand = () => {
  const { t, cue, word } = useCues();
  const tl = cue(1);
  const tz = 0.8, tk = word(0, "Knopfdruck") - 0.3;
  const n = Math.round(lerp(0, 7, ease(t, tz, tz + 2.2)));
  const auf = ease(t, tk + 0.3, tk + 1.6);
  const V = [["A", 12, true], ["B", 8, true], ["C", 2, false], ["D", 1, false]];
  const klein = word(1, "Kleine");
  return (
    <Buehne titel="Die Wand zeigt Summen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 520, s: 1.04 }, { t: tk, x: 1000, y: 560, s: 1.04, d: 1.4 }, { t: klein - 0.3, x: 1200, y: 620, s: 1.04, d: 1.4 }, NEUTRAL(tl + 6, 1.4)]}
      fokus={[R(0.8, 110, 205, 1000, 790, C.blue), R(tk + 0.2, 1160, 205, 650, 790, C.blue), R(klein, 1480, 700, 290, 200, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={1000} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 0, top: 50, width: 1000, textAlign: "center", fontSize: 220, fontWeight: 900, color: C.blue, letterSpacing: -6, lineHeight: 1 }}>{n} <span style={{ fontSize: 100, color: C.mute, fontWeight: 700 }}>von 23</span></div>
        <div style={{ position: "absolute", left: 0, top: 300, width: 1000, textAlign: "center", fontSize: 46, fontWeight: 600, color: C.mute }}>haben geantwortet</div>
        <div style={{ position: "absolute", left: 80, top: 400, width: 840, display: "flex", flexWrap: "wrap", gap: 20 }}>
          {Array.from({ length: 23 }).map((_, i) => {
            const an = i < n;
            return <div key={i} style={{ width: 56, height: 56, borderRadius: 28, background: an ? C.blue : "#2c2c2e", border: `3px solid ${an ? C.blue : C.line}`, boxShadow: an ? `0 0 14px ${C.blue}` : "none", boxSizing: "border-box" }} />;
          })}
        </div>
        <div style={{ position: "absolute", left: 300, top: 640, width: 400, height: 100, borderRadius: 50, background: t > tk ? C.green : C.blue, color: "#000", fontSize: 48, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, transform: t > tk - 0.08 && t < tk + 0.25 ? "scale(0.92)" : "none", boxShadow: `0 0 ${t > tk ? 40 : 0}px ${C.green}` }}>
          <Ic name={t > tk ? "check" : "play"} size={48} color="#000" sw={2.4} />{t > tk ? "Aufgelöst" : "Auflösen"}
        </div>
        <Ton name="klick" at={tk} />
        <div style={{ position: "absolute", left: 0, top: 770, width: 1000, textAlign: "center", fontSize: 36, fontWeight: 600, color: C.mute, opacity: sp(t, tz + 2.4, 0.5) * (1 - auf) }}>Vorher sieht die Klasse nur die Zahl</div>
      </Karte>
      <Karte x={1160} y={205} w={650} h={790} f={C.blue} ab={0.5}>
        <div style={{ position: "absolute", left: 36, top: 28, fontSize: 38, fontWeight: 700, color: C.mute }}>Verteilung</div>
        {V.map(([b, v, ok], i) => {
          const x = 60 + i * 140;
          const hidden = !ok && t > klein;
          const h = (ok ? v * 38 : 150) * auf;
          return (
            <React.Fragment key={b}>
              <div style={{ position: "absolute", left: x, top: 640 - h, width: 110, height: h, borderRadius: 12, boxSizing: "border-box", background: ok ? C.blue : hidden ? "#1f1f23" : "#48484a", border: hidden ? `4px dashed ${C.orange}` : "none", boxShadow: ok ? `0 0 22px ${C.blue}` : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {hidden && <ZeichenSymbol name="eyeOff" size={56} color={C.orange} sw={2} ab={klein + 0.1 + i * 0.2} dauer={0.6} />}
              </div>
              {ok && <div style={{ position: "absolute", left: x, top: 600 - h, width: 110, textAlign: "center", fontSize: 40, fontWeight: 800, opacity: auf }}>{Math.round(v * auf)}</div>}
              <div style={{ position: "absolute", left: x, top: 660, width: 110, textAlign: "center", fontSize: 44, fontWeight: 800 }}>{b}</div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 36, top: 725, width: 580, fontSize: 36, fontWeight: 700, color: C.orange, opacity: sp(t, klein + 0.2, 0.5) }}>Kleine Felder bleiben verdeckt</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Nichts bleibt liegen
const Liegen = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const std = Math.round(lerp(120, 0, ease(t, 3.5, 6.5)));
  const loesch = word(0, "sofort") + 0.3;
  const wg = ease(t, loesch, loesch + 0.8);
  const L = ["Sitzung K7M2 9QXA läuft", "gelöscht um 14:32:07", "Antworten: 0 gespeichert", "Teilnehmerdaten: 0 gespeichert"];
  return (
    <Buehne titel="Nichts bleibt liegen" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 800, y: 700, s: 1.04, d: 1.4 }, { t: t2 - 0.3, x: 1400, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 4.6, 1.4)]}
      fokus={[R(0.6, 110, 205, 540, 340, C.blue), R(word(0, "zwei Stunden") - 0.2, 680, 205, 540, 340, C.orange), R(loesch - 0.2, 1250, 205, 560, 340, C.red), R(t1, 110, 580, 1100, 415, C.green), R(t2, 1260, 580, 550, 415, C.orange)]} dim={0.35}>
      <Karte x={110} y={205} w={540} h={340} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 170, top: 36 }}><ZeichenSymbol name="cpu" size={200} color={C.blue} sw={1.3} ab={0.5} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 0, top: 255, width: 540, textAlign: "center", fontSize: 38, fontWeight: 800, lineHeight: 1.15 }}>Nur im Arbeitsspeicher</div>
      </Karte>
      <Karte x={680} y={205} w={540} h={340} f={C.orange} ab={0.6}>
        <div style={{ position: "absolute", left: 0, top: 40, width: 540, textAlign: "center", fontSize: 130, fontWeight: 900, color: C.orange, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{Math.floor(std / 60)}:{String(std % 60).padStart(2, "0")}</div>
        <div style={{ position: "absolute", left: 0, top: 190, width: 540, textAlign: "center", fontSize: 36, fontWeight: 600, color: C.mute }}>Stunden, dann Schluss</div>
        <div style={{ position: "absolute", left: 40, top: 260, width: 460, height: 14, borderRadius: 7, background: "#2c2c2e" }}><div style={{ width: 460 * (1 - std / 120), height: 14, borderRadius: 7, background: C.orange, boxShadow: `0 0 14px ${C.orange}` }} /></div>
        <div style={{ position: "absolute", left: 0, top: 285, width: 540, textAlign: "center", fontSize: 32, fontWeight: 700 }}>höchstens zwei Stunden</div>
      </Karte>
      <Karte x={1250} y={205} w={560} h={340} f={C.red} ab={0.9}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 480, height: 150, borderRadius: 75, background: wg > 0.5 ? "#3a1b1a" : C.red, border: `5px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 48, fontWeight: 800, color: wg > 0.5 ? C.red : "#000", transform: t > loesch - 0.05 && t < loesch + 0.25 ? "scale(0.94)" : "none" }}>
          <Ic name="trash" size={64} color={wg > 0.5 ? C.red : "#000"} sw={2.2} />{wg > 0.5 ? "Gelöscht" : "Löschen"}
        </div>
        <Ton name="klick" at={loesch} />
        <div style={{ position: "absolute", left: 0, top: 235, width: 560, textAlign: "center", fontSize: 38, fontWeight: 800 }}>Sofort per Knopfdruck</div>
      </Karte>
      <Karte x={110} y={580} w={1100} h={415} f={C.green} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 20, fontSize: 46, fontWeight: 800, color: C.green }}>
          <ZeichenSymbol name="paper" size={60} color={C.green} sw={1.8} ab={1.0} />Löschprotokoll
        </div>
        <div style={{ position: "absolute", left: 36, top: 110, width: 1030, height: 250, borderRadius: 20, background: "#0b0b0d", border: `3px solid ${C.line}`, boxSizing: "border-box", padding: "20px 28px", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 36, fontWeight: 600, lineHeight: 1.5 }}>
          {L.map((l, i) => { const a0 = i === 0 ? 1.6 : loesch + 0.9 + (i - 1) * 0.9; return <div key={l} style={{ whiteSpace: "nowrap", color: i === 1 ? C.green : C.text }}>{l.slice(0, Math.round(l.length * lin(t, a0, a0 + 0.8)))}</div>; })}
        </div>
        <div style={{ position: "absolute", left: 36, top: 372, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, t1 + 4.5, 0.5) }}>gilt für die Anwendung, nicht für Zugriffsprotokolle des Webservers</div>
      </Karte>
      <Karte x={1260} y={580} w={550} h={415} f={C.orange} ab={0.9}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 40, fontWeight: 800, color: C.orange }}>Für Klassen gedacht</div>
        <div style={{ position: "absolute", left: 34, top: 100, width: 482, display: "flex", flexWrap: "wrap", gap: 10 }}>
          {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ width: 54, height: 54, borderRadius: 27, background: C.orange + "55", border: `3px solid ${C.orange}`, boxSizing: "border-box", opacity: sp(t, 1.2 + i * 0.05, 0.3) }} />)}
        </div>
        <div style={{ position: "absolute", left: 30, top: 350, fontSize: 36, fontWeight: 700, opacity: sp(t, t2 + 1.8, 0.5) }}>nicht für Dreiergruppen</div>
        <div style={{ position: "absolute", left: 30, top: 280, display: "flex", gap: 14, opacity: sp(t, t2 + 1.6, 0.4) }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 54, height: 54, borderRadius: 27, background: C.red, border: `3px solid ${C.red}`, boxSizing: "border-box" }} />)}
          <div style={{ marginLeft: 14, marginTop: 4 }}><ZeichenSymbol name="x" size={48} color={C.red} sw={2.8} ab={t2 + 2.0} dauer={0.4} /></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Für die Schulleitung
const Leitung = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const muster = word(0, "Muster-Satz");
  const lines = ["Liebe Eltern,", "im Unterricht nutzen wir das KI-Labor ohne Konto und ohne Namen.", "Es werden keine Texte oder Daten der Kinder dauerhaft gespeichert.", "Bei Fragen melden Sie sich gern."];
  const hash = "a41f 09c7 5e2b d83a";
  return (
    <Buehne titel="Für die Schulleitung" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: muster + 1, x: 1300, y: 460, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1300, y: 720, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4, 1.4)]}
      fokus={[R(0.6, 110, 205, 880, 790, C.mute), R(muster, 135, 480, 830, 260, C.green), R(muster + 0.8, 1030, 205, 780, 380, C.blue), R(t1, 1030, 620, 780, 375, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={880} h={790} f={C.mute} ab={0.3} style={{ background: "#e8e8ed", border: "3px solid #bdbdc4" }}>
        <div style={{ position: "absolute", left: 50, top: 40, fontSize: 52, fontWeight: 800, color: "#1c1c1e" }}>Elternbrief</div>
        <div style={{ position: "absolute", left: 50, top: 130, fontSize: 38, fontWeight: 700, color: "#1c1c1e", opacity: sp(t, 0.8, 0.4) }}>{lines[0].slice(0, Math.round(lines[0].length * lin(t, 0.8, 1.6)))}</div>
        <div style={{ position: "absolute", left: 50, top: 190, width: 780, fontSize: 38, lineHeight: 1.3, fontWeight: 500, color: "#1c1c1e", opacity: sp(t, 1.6, 0.4) }}>{lines[1].slice(0, Math.round(lines[1].length * lin(t, 1.6, 3.4)))}</div>
        <div style={{ position: "absolute", left: 50, top: 640, width: 780, fontSize: 38, fontWeight: 500, color: "#1c1c1e", opacity: sp(t, muster + 2.6, 0.4) }}>{lines[3].slice(0, Math.round(lines[3].length * lin(t, muster + 2.6, muster + 3.8)))}</div>
        <div style={{ position: "absolute", left: 30, top: 350, width: 820, height: 230, borderRadius: 24, background: "#cdeed8", border: `5px solid ${C.green}`, boxSizing: "border-box", padding: "22px 30px", opacity: sp(t, muster - 0.2, 0.5), boxShadow: `0 0 ${24 * sp(t, muster, 0.8)}px ${C.green}` }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#1f7a3c", marginBottom: 10 }}>Muster-Satz</div>
          <div style={{ fontSize: 38, fontWeight: 700, color: "#1c1c1e", lineHeight: 1.25 }}>{lines[2].slice(0, Math.round(lines[2].length * lin(t, muster + 0.3, muster + 2.2)))}</div>
        </div>
      </Karte>
      <Karte x={1030} y={205} w={780} h={380} f={C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 34, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 42, fontWeight: 800, color: C.blue }}>
          <ZeichenSymbol name="paper" size={60} color={C.blue} sw={1.8} ab={1.0} />Einzelheiten
        </div>
        {[["school", "Schulleitung"], ["shield", "Datenschutzbeauftragte"]].map(([ic, n], i) => (
          <div key={n} style={{ position: "absolute", left: 34, top: 120 + i * 110, width: 710, height: 90, borderRadius: 45, background: C.blue + "22", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", fontSize: 40, fontWeight: 700, opacity: sp(t, 1.5 + i * 0.5, 0.4) }}>
            <Ic name={ic} size={48} color={C.blue} sw={1.8} />{n}
          </div>
        ))}
        <div style={{ position: "absolute", left: 34, top: 335, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, muster + 2.2, 0.4) }}>plus Muster-Satz für den Elternbrief</div>
      </Karte>
      <Karte x={1030} y={620} w={780} h={375} f={C.green} ab={1.4}>
        <div style={{ position: "absolute", left: 34, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 42, fontWeight: 800, color: C.green }}>
          <ZeichenSymbol name="badge" size={60} color={C.green} sw={1.8} ab={1.6} />Öffentliche Prüfseite
        </div>
        <div style={{ position: "absolute", left: 34, top: 120, width: 710, height: 84, borderRadius: 20, background: "#0b0b0d", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 26px", fontSize: 38, fontWeight: 700, fontFamily: "ui-monospace, Menlo, monospace", whiteSpace: "pre" }}>
          {hash.slice(0, Math.round(hash.length * lin(t, t1 + 0.5, t1 + 2.0)))}
        </div>
        <div style={{ position: "absolute", left: 34, top: 235, width: 710, height: 100, borderRadius: 50, background: sp(t, t1 + 2.6, 0.4) > 0.5 ? C.green : "#2c2c2e", color: "#000", fontSize: 42, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
          {sp(t, t1 + 2.6, 0.4) > 0.5 && <ZeichenSymbol name="check" size={56} color="#000" sw={3} ab={t1 + 2.7} dauer={0.5} />}
          <span style={{ color: sp(t, t1 + 2.6, 0.4) > 0.5 ? "#000" : C.mute }}>{sp(t, t1 + 2.6, 0.4) > 0.5 ? "Protokoll ist echt" : "Protokoll prüfen"}</span>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "eine-sitzung-starten": Start, "nur-auswahlwerte": Auswahl, "die-wand-zeigt-summen": Wand, "nichts-bleibt-liegen": Liegen, "fuer-die-schulleitung": Leitung,
};
