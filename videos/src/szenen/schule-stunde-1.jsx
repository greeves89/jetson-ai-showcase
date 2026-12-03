// Studio-Stil (docs/videos-stil-studio.md): Tafel mit Kreide, echte Bildschirmfotos aus dem Labor, Kreislauf-Tafelbild.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Ton, sendeZeit } from "../studio.jsx";
import { Bild, Etikett, Ring, Tipp, R, NEUTRAL } from "../studio-r1.jsx";
import { Tafel, Kreide, Blase, Kreislauf, Streu, wolke } from "../studio-r3b.jsx";
import imgLabor from "../img/studio/schule-stunde-1-punkte-labor.jpg";

// ---------- 1 Einstieg
const Einstieg = () => {
  const { t, cue, word, dur } = useCues();
  const SP = [["erkennen", "eye", C.blue, word(0, "erkennen")], ["lernen", "book", C.orange, word(0, "lernen,")], ["entscheiden", "scale", C.green, word(0, "entscheiden.")]];
  const BSP = [[["Sprachassistent", "versteht dich", "mic"], ["Autokorrektur", "ergänzt Wörter", "edit"]], [["Musik", "Vorschläge für dich", "speaker"], ["Videofeed", "sortiert Clips", "play"]], [["Spamfilter", "sortiert Mails", "mail"], ["Übersetzer", "Text in andere Sprache", "globe"]]];
  const c1 = cue(1), c2 = cue(2), wp = word(2, "programmiert");
  return (
    <Buehne titel="Einstieg" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 900, y: 520, s: 1.03 }, { t: c1 - 0.2, x: 700, y: 740, s: 1.04 }, { t: c2 - 0.1, x: 1250, y: 740, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1700, 600, C.green), R(c1, 110, 835, 1100, 160, C.blue), R(c2, 1250, 835, 560, 160, C.orange)]} dim={0.4}>
      <Tafel x={110} y={205} w={1700} h={600} ab={0.2}>
        <Kreide x={36} y={20} w={900} ab={0.5} text="Wo steckt KI schon in deinem Tag?" size={44} f="#dfe8e3" />
        <div style={{ position: "absolute", right: 36, top: 22, padding: "4px 22px", borderRadius: 999, border: "3px solid #dfe8e3aa", fontSize: 34, fontWeight: 700, color: "#dfe8e3", opacity: sp(t, 0.8, 0.6) }}>5 Minuten</div>
        {SP.map(([n, ic, f, at], i) => (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 30 + i * 555, top: 100, width: 520, height: 100, borderRadius: 24, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", opacity: sp(t, at - 0.2, 0.6), transform: `translateY(${(1 - sp(t, at - 0.2, 0.6)) * 20}px)` }}>
              <ZeichenSymbol name={ic} size={64} color={f} sw={1.7} ab={at} />
              <div style={{ fontSize: 50, fontWeight: 800, color: f }}>{n}</div>
            </div>
            {BSP[i].map(([nm, sub, ic2], k) => {
              const a = at + 0.45 + k * 0.5, p = sp(t, a, 0.7);
              return (
                <React.Fragment key={nm}>
                  {a > 0.3 && <Ton name="pop" at={a} gain={0.7} />}
                  <div style={{ position: "absolute", left: 30 + i * 555, top: 235 + k * 160 - (1 - p) * -260, width: 520, height: 130, borderRadius: 24, background: "#24262b", border: "2px solid #ffffff22", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", opacity: Math.min(1, p * 1.6), boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
                    <Ic name={ic2} size={60} color={f} sw={1.7} />
                    <div><div style={{ fontSize: 42, fontWeight: 800 }}>{nm}</div><div style={{ fontSize: 30, color: C.mute, fontWeight: 500 }}>{sub}</div></div>
                  </div>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        ))}
      </Tafel>
      <Blase x={110} y={835} w={1100} h={150} ab={c1 - 0.2} f={C.blue} icon="help" size={44}>Woher weiß das Programm, was es tun soll?</Blase>
      <Karte x={1250} y={835} w={560} h={150} f={C.orange} ab={c2 - 0.2} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
          <ZeichenSymbol name="cpu" size={76} color={C.orange} sw={1.6} ab={c2 + 0.1} />
          <div><div style={{ fontSize: 46, fontWeight: 800 }}><Marker ab={wp} bis={wp + 1.0}>programmiert</Marker></div><div style={{ fontSize: 30, color: C.mute, fontWeight: 500, marginTop: 4 }}>kommt in der Sicherung zurück</div></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Zwei Stationen
const Stationen = () => {
  const { t, cue, word, dur } = useCues();
  const wl = word(0, "Punkte-Labor"), wpw = word(0, "Prompt-Werkstatt"), c1 = cue(1), c2 = cue(2);
  const m1 = { wer: "du", text: "Schreib was über Wale", ab: wpw - 0.2, cps: 30 };
  const m3 = { wer: "du", text: "Erkläre Wale in fünf Sätzen für Klasse 8, mit einem Beispiel.", ab: c1 + 0.1, cps: 38 };
  const msgs = [m1,
    { wer: "ki", text: "Wale sind große Säugetiere, die im Meer leben. Es gibt viele Arten, und sie sind sehr interessant.", ab: sendeZeit(m1) + 0.1, denk: 0.5, wps: 12 },
    m3,
    { wer: "ki", text: "1. Wale sind Säugetiere, keine Fische. 2. Sie atmen Luft durch ein Atemloch. 3. Es gibt Zahnwale und Bartenwale. 4. Blauwale sind die größten Tiere der Erde. 5. Ein Beispiel: Delfine sind kleine Zahnwale.", ab: sendeZeit(m3) + 0.1, denk: 0.6, wps: 11 }];
  const MIN = (v) => 110 + 250 + (v / 20) * (1100 - 250 - 250);
  const dots = [3, 7, 11, 15];
  const notizen = [["Punkte gesetzt: Beispiele", C.blue], ["Nachbarn stimmen ab: Muster", C.orange], ["Prompt B ist genauer", C.green]];
  return (
    <Buehne titel="Zwei Stationen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 480, s: 1.03 }, { t: wpw - 0.2, x: 1300, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 700, y: 800, s: 1.04 }, { t: c2 - 0.1, x: 1250, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(wl - 0.2, 110, 205, 830, 520, C.blue), R(wpw - 0.2, 980, 205, 830, 520, C.orange), R(c1, 110, 755, 1100, 240, C.orange), R(c2, 1250, 755, 560, 240, C.green)]} dim={0.4}>
      <Bild x={110} y={205} w={830} h={520} src={imgLabor} ratio={1792 / 1608} ab={wl - 0.6} fx={0.5} fy={0.78} fy2={0.3} ab2={wl} bis2={c1} f={C.blue} tag="Punkte-Labor (12 Min)" />
      <ChatFenster x={980} y={205} w={830} h={520} titel="Prompt-Werkstatt (8 Min)" icon="edit" msgs={msgs} size={30} eingabe={false} ab={wpw - 0.6} f={C.orange} fk={C.orange} />
      <Karte x={110} y={755} w={1100} h={240} f={C.orange} ab={c1 - 0.4} r={28}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800 }}>Gruppen starten versetzt</div>
        <div style={{ position: "absolute", left: 30, top: 74, fontSize: 30, fontWeight: 600, color: C.mute, width: 200, lineHeight: 1.15 }}>„Beide senden“ je Gruppe</div>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1100, height: 240, overflow: "visible" }}>
          {[0, 5, 10, 15, 20].map((m) => <g key={m}><line x1={MIN(m) - 110} y1={92} x2={MIN(m) - 110} y2={200} stroke="#ffffff22" strokeWidth={2} /><text x={MIN(m) - 110} y={228} fontSize={28} fill={C.mute} textAnchor="middle" fontFamily="inherit">{m}</text></g>)}
          {dots.map((m, i) => {
            const at = c1 + 0.3 + i * 0.45, p = sp(t, at, 0.5);
            return (
              <g key={m} opacity={p}>
                <line x1={250} y1={108 + i * 30} x2={MIN(m) - 110} y2={108 + i * 30} stroke={C.orange + "55"} strokeWidth={5} strokeLinecap="round" />
                <circle cx={MIN(m) - 110} cy={108 + i * 30} r={11 + 10 * Math.max(0, 1 - (t - at) / 0.6) * (t > at ? 1 : 0)} fill={C.orange} />
                <text x={236} y={116 + i * 30} fontSize={26} fontWeight={700} fill={C.mute} textAnchor="end" fontFamily="inherit">{i + 1}</text>
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", right: 24, top: 70, width: 140, textAlign: "center", opacity: sp(t, c1 + 0.2, 0.5) }}><Ic name="sparkles" size={64} color={C.orange} sw={1.7} /><div style={{ fontSize: 26, fontWeight: 700, color: C.mute }}>Sprachmodell</div></div>
      </Karte>
      <Karte x={1250} y={755} w={560} h={240} f={C.green} ab={c2 - 0.3} r={28}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 34, fontWeight: 800, color: C.green }}>Stichpunkte fürs Tafelbild</div>
        {notizen.map(([n, f], i) => {
          const a = c2 + 0.3 + i * 0.5, p = sp(t, a, 0.6);
          return <div key={n} style={{ position: "absolute", left: 28 + i * 6, top: 70 + i * 56, width: 480, height: 48, borderRadius: 10, background: f + "30", border: `2px solid ${f}`, boxSizing: "border-box", padding: "0 16px", display: "flex", alignItems: "center", fontSize: 28, fontWeight: 700, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * -60}px) rotate(${(i - 1) * 1.2}deg)` }}>{n}</div>;
        })}
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Das Tafelbild
const Tafelbild = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), wr = word(1, "links ist blau"), wn = word(1, "Nein"), wg = word(1, "Das Programm");
  const k = [{ icon: "image", text: "Beispiele sammeln", f: C.blue, ab: word(0, "Beispiele sammeln") }, { icon: "grid", text: "Muster nutzen", f: C.orange, ab: word(0, "Muster nutzen") }, { icon: "flag", text: "Entscheidung", f: C.green, ab: word(0, "Entscheidung") }];
  const tags = [["Punkte setzen", C.blue], ["Nachbarn stimmen ab", C.orange], ["Farbe an der Mausstelle", C.green]];
  const aktiv = k.reduce((a, q, i) => (t >= q.ab ? i : a), -1);
  const pts = [...wolke(11, 3, C.blue, 0.06, 0.46, 0.1, 0.9, wr - 1.5, 0.1), ...wolke(11, 9, C.orange, 0.54, 0.94, 0.1, 0.9, wr - 1.4, 0.1)];
  const strike = ease(t, wn, wn + 0.4);
  const tip = "links ist blau";
  return (
    <Buehne titel="Das Tafelbild" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 560, s: 1.04 }, { t: c1 - 0.2, x: 1250, y: 560, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1000, 790, C.green), R(c1, 1150, 205, 660, 790, C.blue), R(wg - 0.1, 1150, 830, 660, 165, C.green)]} dim={0.4}>
      <Tafel x={110} y={205} w={1000} h={790} ab={0.2} titel="Sicherung: Erkennen, Lernen, Entscheiden" />
      <Kreislauf cx={610} cy={540} rx={330} ry={215} mitte={"KI"} knoten={k} aktiv={aktiv} mitteAb={0.6} nw={290} nh={96} mf={C.green} />
      {tags.map(([n, f], i) => {
        const a = k[i].ab + 0.5, p = sp(t, a, 0.6);
        return <div key={n} style={{ position: "absolute", left: 150 + i * 315, top: 850, width: 295, height: 110, borderRadius: 12, background: f + "30", border: `2px solid ${f}`, boxSizing: "border-box", padding: "0 14px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 30, fontWeight: 700, lineHeight: 1.15, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 40}px) rotate(${(i - 1) * 1.6}deg)` }}>{n}</div>;
      })}
      <Karte x={1150} y={205} w={660} h={790} f={C.blue} ab={c1 - 0.6}>
        <div style={{ position: "absolute", left: 28, top: 18, fontSize: 36, fontWeight: 800, color: C.blue }}>Im Punkte-Labor</div>
      </Karte>
      <Streu x={1180} y={270} w={600} h={380} pts={pts} grenze={wg + 0.3} />
      <Blase x={1180} y={690} w={600} h={110} ab={wr - 0.7} f={C.red} size={38}>
        <span style={{ position: "relative" }}>Regel: „{tip}“<span style={{ position: "absolute", left: -6, top: "52%", width: `${strike * 104}%`, height: 6, borderRadius: 3, background: C.red }} /></span>
      </Blase>
      <Etikett x={1180} y={830} w={600} h={140} ab={wg} f={C.green} icon="check" t="Aus den Beispielen gefunden" size={40} sub="Das Labor stimmt nach den Nachbarn ab" subsize={28} />
    </Buehne>
  );
};

// ---------- 4 Reflexion
const Reflexion = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const Q = [["Wo im Alltag hat KI schon über dich entschieden?", "user", C.blue, word(0, "Wo hat KI")], ["Was passiert, wenn alle Beispiele aus einer Ecke kommen?", "scan", C.orange, word(0, "Was passiert")], ["Warum ist ein guter Prompt wichtig, obwohl das Modell klug wirkt?", "edit", C.green, word(0, "Was passiert") + 1.6]];
  const wm = word(1, "Ein Modell lernt");
  return (
    <Buehne titel="Reflexion" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 1000, y: 520, s: 1.03 }, { t: c1 - 0.1, x: 620, y: 880, s: 1.04 }, { t: c2 - 0.1, x: 1450, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(Q[0][3] - 0.2, 420, 205, 1390, 160, C.blue), R(Q[1][3] - 0.2, 420, 390, 1390, 160, C.orange), R(c1, 110, 780, 1100, 215, C.blue), R(c2, 1250, 780, 560, 215, C.green)]} dim={0.4}>
      <Ring x={130} y={215} s={260} ab={0.4} dauer={dur - 1} von={600} nach={520} f={C.blue} />
      <div style={{ position: "absolute", left: 110, top: 495, width: 300, textAlign: "center", fontSize: 32, fontWeight: 700, color: C.mute, opacity: sp(t, 0.8, 0.5) }}>drei Fragen,<br />zwei Minuten in der Gruppe, dann Plenum</div>
      {Q.map(([q, ic, f, at], i) => (
        <Blase key={i} x={450} y={205 + i * 185} w={1360} h={150} ab={at - 0.4} f={f} icon={ic} size={42}>{q}</Blase>
      ))}
      <Karte x={110} y={780} w={1100} h={215} f={C.blue} ab={c1 - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 16, fontSize: 30, fontWeight: 700, color: C.mute }}>Merksatz</div>
        <div style={{ position: "absolute", left: 36, top: 60, width: 1030, fontSize: 42, fontWeight: 800, lineHeight: 1.22 }}>
          Ein Modell lernt Muster aus Beispielen. <Marker ab={word(1, "Wer die") } bis={word(1, "Wer die") + 1.8} f={C.orange}>Wer die Beispiele auswählt, bestimmt, was es lernt.</Marker>
        </div>
      </Karte>
      <Karte x={1250} y={780} w={560} h={215} f={C.green} ab={c2 - 0.3}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 30, fontWeight: 700, color: C.mute }}>Gestufte Hilfen</div>
        {[["bulb", "Tipp 1 zuerst", C.green], ["key", "Tipp 2 bei Bedarf", C.orange], ["smile", "leichter Weg", C.blue], ["flame", "schwerer Weg", C.red]].map(([ic, n, f], i) => {
          const a = c2 + 0.2 + i * 0.35, p = sp(t, a, 0.5);
          return <div key={n} style={{ position: "absolute", left: 24 + (i % 2) * 262, top: 62 + Math.floor(i / 2) * 72, width: 252, height: 62, borderRadius: 16, background: f + "22", border: `2px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 12px", fontSize: 26, fontWeight: 700, opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * p})` }}><Ic name={ic} size={34} color={f} sw={1.8} />{n}</div>;
        })}
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  einstieg: Einstieg, "zwei-stationen": Stationen, "das-tafelbild": Tafelbild, reflexion: Reflexion,
};
