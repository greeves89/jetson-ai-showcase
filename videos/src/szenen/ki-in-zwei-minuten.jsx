// Studio-Stil (docs/videos-stil-studio.md): Beispielfotos, Handy mit Anwendungen, Wort-für-Wort-Auswahl, echter Chat.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, Telefon, Welle, Kreis, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett } from "../studio-r1.jsx";
import fMutter from "../img/ex-mutter.jpg";
import fScheibe from "../img/ex-scheibe.jpg";
import fSchraube from "../img/ex-schraube.jpg";
import fTassen from "../img/tassen.jpg";
import imgStart from "../img/studio/ki-zwei-minuten-start.jpg";

const FOTOS = [[fMutter, "Mutter", 1.333], [fScheibe, "Scheibe", 1.333], [fSchraube, "Schraube", 1.333], [fTassen, "Tasse", 1.5]];

// ---------- 1 Was ist KI?
const WasIst = () => {
  const { t, word, cue } = useCues();
  const lern = word(1, "Beispielen");
  const reg = ["Regel 1: Rund und mit Loch? Dann Mutter.", "Regel 2: Sechs Ecken? Dann Mutter.", "Regel 3: Mit Gewinde, aber ..."];
  return (
    <Buehne titel="Was ist KI?" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.8, x: 760, y: 560, s: 1.04 }, { t: 6.8, x: 1100, y: 560, s: 1.04 }, { t: 12.4, x: 900, y: 560, s: 1.03 }, NEUTRAL(16.8, 1.4)]}
      fokus={[R(word(0, "Denken") - 0.2, 110, 590, 800, 200, C.blue), R(lern, 110, 235, 800, 340, C.orange), R(word(2, "sortiert"), 1000, 205, 810, 790, C.green)]} dim={0.35}>
      <Zeit von={0.2} bis={6.7}>
        <Karte x={110} y={235} w={800} h={700} f={C.blue} ab={0.4}>
          <div style={{ position: "absolute", left: 40, top: 36 }}><ZeichenSymbol name="cpu" size={120} color={C.blue} sw={1.4} ab={0.6} dauer={1.1} /></div>
          <Tipp x={40} y={190} w={720} ab={1.0} text="KI ist Software." size={72} cps={14} />
          <div style={{ position: "absolute", left: 40, top: 380, width: 720, fontSize: 52, fontWeight: 700, lineHeight: 1.3, opacity: sp(t, word(0, "Aufgaben") - 0.2, 0.5) }}>
            Sie löst Aufgaben, für die wir sonst <Marker ab={word(0, "Denken")} bis={word(0, "Denken") + 1.0} f={C.blue}>Denken</Marker> brauchen.
          </div>
        </Karte>
      </Zeit>
      <Zeit von={6.7} bis={12.0}>
        <Karte x={110} y={235} w={800} h={340} f={C.orange} ab={6.9}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 700, color: C.mute }}>Sie lernt aus sehr vielen</div>
          <div style={{ position: "absolute", left: 40, top: 80, fontSize: 130, fontWeight: 800, color: C.orange, letterSpacing: -3, lineHeight: 1 }}><Zaehler bis={12480} ab={7.0} dauer={3.5} fmt={(v) => v.toLocaleString("de-DE")} /></div>
          <div style={{ position: "absolute", left: 40, top: 235, fontSize: 56, fontWeight: 800 }}>Beispielen</div>
        </Karte>
        <Karte x={110} y={600} w={800} h={340} f={C.red} ab={word(1, "Niemand") - 0.2}>
          <div style={{ position: "absolute", left: 40, top: 26, fontSize: 36, fontWeight: 700, color: C.red }}>Niemand schreibt jede Regel auf</div>
          {reg.map((r, i) => (
            <div key={i} style={{ position: "absolute", left: 40, top: 100 + i * 70, fontSize: 38, fontWeight: 600, color: C.mute, whiteSpace: "nowrap", opacity: sp(t, word(1, "Niemand") + i * 0.4, 0.4) }}>
              {r}
              <div style={{ position: "absolute", left: -8, top: 22, width: 720 * ease(t, word(1, "Regel") + 0.9 + i * 0.35, word(1, "Regel") + 1.3 + i * 0.35), height: 6, borderRadius: 3, background: C.red }} />
            </div>
          ))}
        </Karte>
      </Zeit>
      <Zeit von={12.0}>
        {[["image", "Fotos sortieren", C.green], ["globe", "Sprache übersetzen", C.blue], ["message", "Fragen beantworten", C.orange]].map(([ic, n, f], i) => (
          <Etikett key={n} x={110} y={240 + i * 235} w={800} h={200} ab={word(2, ["sortiert", "übersetzt", "beantwortet"][i]) - 0.3} f={f} icon={ic} t={n} size={52} />
        ))}
      </Zeit>
      {FOTOS.map(([src, n, ratio], i) => {
        const x = 1000 + (i % 2) * 415, y = 235 + Math.floor(i / 2) * 365;
        const lab = ease(t, 8.6 + i * 0.5, 9.0 + i * 0.5);
        const ok = t > 8.6 + i * 0.5;
        return (
          <Bild key={n} x={x} y={y} w={395} h={340} src={src} ratio={ratio} ab={0.5 + i * 0.3} f={ok ? C.green : C.blue} r={22}>
            {() => <div style={{ position: "absolute", left: 0, bottom: 0, right: 0, padding: "6px 16px", background: "#000000c0", fontSize: 36, fontWeight: 800, color: C.green, opacity: lab, display: "flex", alignItems: "center", gap: 10 }}><Ic name="check" size={36} color={C.green} sw={2.6} />{n}</div>}
          </Bild>
        );
      })}
    </Buehne>
  );
};

// ---------- 2 Eine Sache gut
const Eine = () => {
  const { t, word, cue } = useCues();
  const fl = ease(t, 1.3, 2.3);
  return (
    <Buehne titel="Eine Sache gut" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 900, y: 560, s: 1.04 }, { t: 4.0, x: 1000, y: 580, s: 1.04 }, NEUTRAL(7.0, 1.2)]}
      fokus={[R(0.9, 110, 215, 830, 540, C.green), R(word(0, "schreibt keine") - 0.2, 980, 215, 830, 540, C.red)]} dim={0.4}>
      <Karte x={110} y={215} w={830} h={540} f={C.green} ab={0.4}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.green }}><Ic name="image" size={60} color={C.green} sw={1.8} />Foto-Sortierer</div>
        <div style={{ position: "absolute", left: 40 + fl * 280, top: 140 + Math.sin(fl * Math.PI) * -30, width: 260, height: 190, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.green}`, opacity: 1 - ease(t, 2.1, 2.5) * 0.0 }}><img src={fSchraube} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
        {[["Schrauben", 40], ["Muttern", 440]].map(([n, x], i) => (
          <div key={n} style={{ position: "absolute", left: x + 300 * 0, top: 400, width: 350, height: 100, borderRadius: 18, background: C.green + "22", border: `3px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 38, fontWeight: 700, boxSizing: "border-box", opacity: sp(t, 0.8 + i * 0.2, 0.5) }}><Ic name="folder" size={50} color={C.green} sw={1.8} />{n}</div>
        ))}
      </Karte>
      <Karte x={980} y={215} w={830} h={540} f={C.red} ab={0.7}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.red }}><Ic name="mail" size={60} color={C.red} sw={1.8} />Briefe schreiben</div>
        <div style={{ position: "absolute", left: 60, top: 130, width: 700, height: 340, borderRadius: 18, background: "#f4efe3", padding: "26px 34px", boxSizing: "border-box", fontSize: 38, fontWeight: 600, color: "#2a2a2a", lineHeight: 1.4, opacity: sp(t, 1.2, 0.5) }}>
          Sehr geehrte Damen und Herren,<br />ich schreibe Ihnen, weil ...
          <div style={{ position: "absolute", left: 20, bottom: 40, width: 650 * ease(t, word(0, "schreibt keine"), word(0, "schreibt keine") + 0.6), height: 8, borderRadius: 4, background: C.red }} />
        </div>
        <div style={{ position: "absolute", right: 40, bottom: 20 }}><ZeichenSymbol name="x" size={120} color={C.red} sw={2.6} ab={word(0, "schreibt keine") + 0.4} dauer={0.6} /></div>
      </Karte>
      <Etikett x={110} y={800} w={1700} h={170} ab={word(0, "genau") - 0.3} f={C.green} icon="target" t="Meist kann eine KI genau eine Sache gut" size={52} />
    </Buehne>
  );
};

// ---------- 3 Wo Sie ihr begegnen
const SCHRITTE = [
  { text: "Der Himmel ist", cand: [["blau", 62], ["klar", 21], ["grau", 9], ["rot", 3]], pick: 0, ab: 8.0 },
  { text: "Der Himmel ist blau", cand: [["und", 48], ["heute", 26], ["am", 14], [".", 8]], pick: 0, ab: 11.2 },
];
const Begegnen = () => {
  const { t, word, cue } = useCues();
  const tA = [word(0, "Übersetzer"), word(0, "Sprachassistent"), word(0, "Chatbots")];
  const ap = [["globe", "Übersetzer", C.blue], ["mic", "Sprachassistent", C.orange], ["message", "Chat", C.green]];
  const akt = t < tA[1] - 0.1 ? 0 : t < tA[2] - 0.1 ? 1 : 2;
  return (
    <Buehne titel="Wo Sie ihr begegnen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 7.2, x: 1000, y: 560, s: 1.04 }, { t: 15.3, x: 1000, y: 580, s: 1.03 }, NEUTRAL(19.0, 1.3)]}
      fokus={[R(tA[0] - 0.2, 150, 330, 450, 130, C.blue), R(tA[1] - 0.2, 150, 480, 450, 130, C.orange), R(tA[2] - 0.2, 150, 630, 450, 130, C.green), R(8.0, 700, 205, 1110, 790, C.orange, { aus: true })]} dim={0.3}>
      <Telefon x={130} y={205} w={490} h={790} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 0, top: 70, width: 490, textAlign: "center", fontSize: 34, fontWeight: 700, color: C.mute }}>Mein Handy</div>
        {ap.map(([ic, n, f], i) => {
          const an = akt === i && t > tA[i] - 0.2;
          return (
            <div key={n} style={{ position: "absolute", left: 20, top: 120 + i * 150, width: 430, height: 130, borderRadius: 30, background: an ? f + "44" : "#1c1c1f", border: `3px solid ${an ? f : "#3a3a3c"}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", fontSize: 38, fontWeight: 800, boxShadow: an ? `0 0 34px ${f}88` : "none", opacity: sp(t, 0.6 + i * 0.2, 0.5) }}>
              <Ic name={ic} size={62} color={f} sw={1.8} />{n}
            </div>
          );
        })}
      </Telefon>
      <Zeit von={0.3} bis={tA[0] - 0.4}>
        <Karte x={700} y={235} w={1110} h={700} f={C.orange} ab={0.5}>
          <div style={{ position: "absolute", left: 50, top: 50 }}><ZeichenSymbol name="sparkles" size={150} color={C.orange} sw={1.4} ab={0.7} dauer={1.2} /></div>
          <div style={{ position: "absolute", left: 50, top: 260, width: 1000, fontSize: 84, fontWeight: 800, lineHeight: 1.15, letterSpacing: -1.5, opacity: sp(t, word(0, "öfter") - 0.3, 0.5) }}><Marker ab={word(0, "öfter")} bis={word(0, "öfter") + 1.3} f={C.orange}>Öfter, als Sie denken.</Marker></div>
          <div style={{ position: "absolute", left: 50, top: 540, width: 1000, fontSize: 44, fontWeight: 500, color: C.mute, lineHeight: 1.3, opacity: sp(t, 1.8, 0.5) }}>Auf dem Handy, im Alltag, oft ohne dass man es merkt.</div>
        </Karte>
      </Zeit>
      <Zeit von={tA[0] - 0.3} bis={tA[1] - 0.3}>
        <Karte x={700} y={235} w={1110} h={700} f={C.blue} ab={tA[0] - 0.2}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 700, color: C.blue }}>Übersetzer</div>
          <Tipp x={40} y={120} w={1000} ab={tA[0]} text="Guten Morgen, wie geht es dir?" cps={18} size={58} f={C.blue} />
          <div style={{ position: "absolute", left: 40, top: 330, opacity: sp(t, tA[0] + 2.0, 0.5) }}><Ic name="down" size={70} color={C.blue} sw={1.8} /></div>
          <Tipp x={40} y={430} w={1000} ab={tA[0] + 2.3} text="Good morning, how are you?" cps={20} size={58} f={C.green} color={C.green} />
        </Karte>
      </Zeit>
      <Zeit von={tA[1] - 0.3} bis={tA[2] - 0.3}>
        <Karte x={700} y={235} w={1110} h={700} f={C.orange} ab={tA[1] - 0.2}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 700, color: C.orange }}>Sprachassistent</div>
          <Welle x={40} y={110} w={1030} h={220} n={46} f={C.orange} teil={ease(t, tA[1], tA[1] + 2.2)} seed={2} />
          <Tipp x={40} y={400} w={1030} ab={tA[1] + 0.8} text={"„Stell einen Wecker auf sieben Uhr.“"} cps={20} size={52} f={C.orange} />
          <div style={{ position: "absolute", left: 40, top: 560, display: "flex", alignItems: "center", gap: 20, fontSize: 52, fontWeight: 800, color: C.green, opacity: ease(t, tA[1] + 3.0, tA[1] + 3.4) }}><Ic name="clock" size={72} color={C.green} sw={1.8} />Wecker: 7:00 Uhr</div>
        </Karte>
      </Zeit>
      <Zeit von={tA[2] - 0.3} bis={7.7}>
        <ChatFenster x={700} y={235} w={1110} h={700} titel="Chatbot" msgs={[{ wer: "du", text: "Schreib mir drei Ideen für ein Geburtstagsgeschenk.", ab: tA[2], cps: 30 }, { wer: "ki", text: "Ein gemeinsamer Ausflug, ein Buch zu seinem Hobby oder ein selbst gekochtes Menü.", ab: tA[2] + 2.6, denk: 0.5, bis: 7.5 }]} size={38} f={C.green} fk={C.orange} ab={tA[2] - 0.2} />
      </Zeit>
      <Zeit von={7.7} bis={14.6}>
        <Karte x={700} y={235} w={1110} h={700} f={C.orange} ab={7.9}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 36, fontWeight: 700, color: C.mute }}>Der Chatbot wählt das nächste Wort</div>
          {SCHRITTE.map((s, k) => {
            const sicht = t >= s.ab - 0.3 && (k === 1 || t < 11.0 || true);
            const aus = k === 0 ? 1 - ease(t, 11.0, 11.4) : 1;
            if (t < s.ab - 0.3 || aus <= 0) return null;
            const pick = ease(t, s.ab + 2.0, s.ab + 2.4);
            return (
              <div key={k} style={{ position: "absolute", inset: 0, opacity: aus * ease(t, s.ab - 0.3, s.ab + 0.1) }}>
                <div style={{ position: "absolute", left: 40, top: 110, fontSize: 60, fontWeight: 800, whiteSpace: "nowrap" }}>{s.text}<span style={{ color: C.green, opacity: pick }}> {s.cand[s.pick][0]}</span></div>
                {s.cand.map(([w, p], i) => {
                  const g = ease(t, s.ab + 0.3 + i * 0.15, s.ab + 1.4);
                  const gew = i === s.pick && t > s.ab + 1.9;
                  return (
                    <div key={w} style={{ position: "absolute", left: 40, top: 260 + i * 105, width: 1030, height: 82 }}>
                      <div style={{ position: "absolute", left: 0, top: 0, width: 190, fontSize: 46, fontWeight: 800, lineHeight: "82px", color: gew ? C.green : C.text }}>{w}</div>
                      <div style={{ position: "absolute", left: 200, top: 10, width: 720 * (p / 100) * (100 / 62) * 0.86 * g, height: 62, borderRadius: 14, background: gew ? C.green : "#48484a", boxShadow: gew ? `0 0 26px ${C.green}` : "none" }} />
                      <div style={{ position: "absolute", left: 200 + 720 * (p / 100) * (100 / 62) * 0.86 * g + 18, top: 0, fontSize: 40, fontWeight: 700, lineHeight: "82px", color: C.mute, opacity: g }}>{p} %</div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </Karte>
      </Zeit>
      <Zeit von={14.6}>
        <Bild x={700} y={205} w={1110} h={790} src={imgStart} ratio={1.31} ab={14.8} f={C.orange} />
        <Zeiger x1={1300} y1={920} x2={880} y2={812} ab={16.0} bis={17.0} klick={17.1} />
      </Zeit>
    </Buehne>
  );
};

// ---------- 4 Wo sie danebenliegt
const Daneben = () => {
  const { t, word, cue } = useCues();
  const m = { wer: "du", text: "Wer schrieb das Buch Sonnenstaub?", ab: 1.2, cps: 26 };
  const sm = sendeZeit(m);
  const msgs = [{ wer: "ki", text: "Hallo! Was möchtest du wissen?", ab: 0.2, denk: 0.3, bis: 1.0 }, m, { wer: "ki", text: "Sonnenstaub schrieb Helga Brandt im Jahr 1987. Quelle: Literaturlexikon, Seite 214.", ab: sm + 0.1, denk: 0.4, bis: 6.0 }];
  const F = [["Zahl", "1987", word(0, "Zahlen")], ["Name", "Helga Brandt", word(0, "Namen")], ["Quelle", "Seite 214", word(0, "Quellen")]];
  return (
    <Buehne titel="Wo sie danebenliegt" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 680, y: 580, s: 1.04 }, { t: 3.5, x: 1100, y: 560, s: 1.04 }, { t: 7.6, x: 1100, y: 600, s: 1.04 }, NEUTRAL(11.0, 1.2)]}
      fokus={[...F.map((f, i) => R(f[2] - 0.1, 1260, 205 + i * 150, 550, 130, C.red)), R(7.9, 1260, 695, 550, 300, C.orange)]} dim={0.35}>
      <ChatFenster x={110} y={205} w={1100} h={790} titel="Chat" msgs={msgs} size={40} f={C.blue} fk={C.red} ab={0.3} />
      {F.map(([k, v, at], i) => (
        <Karte key={k} x={1260} y={205 + i * 150} w={550} h={130} f={C.red} ab={at - 0.3} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px" }}>
            <div style={{ flex: 1, fontSize: 34, fontWeight: 600, color: C.mute, lineHeight: 1.1 }}>{k}<div style={{ fontSize: 44, fontWeight: 800, color: C.text, position: "relative", display: "inline-block", marginLeft: 16 }}>{v}<div style={{ position: "absolute", left: -6, top: 24, width: (v.length * 26) * ease(t, at + 0.2, at + 0.7), height: 6, borderRadius: 3, background: C.red }} /></div></div>
            <ZeichenSymbol name="x" size={70} color={C.red} sw={2.8} ab={at + 0.5} dauer={0.5} />
          </div>
        </Karte>
      ))}
      <Karte x={1260} y={695} w={550} h={300} f={C.orange} ab={7.7}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 36, fontWeight: 800, color: C.orange }}>Immer derselbe ruhige Ton</div>
        <Welle x={30} y={100} w={490} h={70} n={26} f={C.green} laut={0.35} seed={1} />
        <Welle x={30} y={190} w={490} h={70} n={26} f={C.red} laut={0.35} seed={1} />
        <div style={{ position: "absolute", right: 30, top: 105, fontSize: 28, fontWeight: 700, color: C.green }} />
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Der Merksatz
const Merksatz = () => {
  const { t, word, cue } = useCues();
  const T = [word(2, "KI löst"), word(2, "Ein Chatbot"), word(2, "Wichtiges")];
  return (
    <Buehne titel="Der Merksatz" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 520, s: 1.04 }, { t: 3.4, x: 960, y: 600, s: 1.04 }, { t: 6.6, x: 960, y: 560, s: 1.03 }, NEUTRAL(16.5, 1.4)]}
      fokus={[R(word(0, "heißt") - 0.2, 1250, 240, 560, 380, C.green), R(cue(1), 110, 690, 1700, 270, C.orange), R(6.4, 0, 0, 0, 0, C.orange, { aus: true })]} dim={0.35}>
      <Zeit von={0} bis={6.4}>
        <Etikett x={110} y={240} w={560} h={380} ab={0.5} f={C.red} icon="megaphone" t="Klingt sicher" size={64} />
        <div style={{ position: "absolute", left: 700, top: 240, width: 520, height: 380, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 200, fontWeight: 900, color: C.red, opacity: sp(t, 1.0, 0.6), transform: `scale(${0.6 + 0.4 * sp(t, 1.0, 0.6)})`, textShadow: `0 0 40px ${C.red}` }}>≠</div>
        <Etikett x={1250} y={240} w={560} h={380} ab={1.5} f={C.green} icon="check" t="stimmt" size={72} />
        <Etikett x={110} y={690} w={1700} h={270} ab={cue(1) - 0.2} f={C.orange} icon="search" t="Folgen? Dann nachprüfen." size={64} sub="Quelle suchen, zweite Meinung holen" subsize={40} />
      </Zeit>
      <Zeit von={6.4}>
        <Etikett x={110} y={240} w={1700} h={150} ab={6.6} f={C.green} icon="list" t="Drei Sätze zum Mitnehmen" size={60} />
        {[["bulb", "KI löst Aufgaben, für die sonst Denken nötig ist.", C.blue], ["message", "Ein Chatbot wählt Wort für Wort.", C.orange], ["search", "Wichtiges prüfen Sie nach.", C.green]].map(([ic, tx, f], i) => (
          <Karte key={tx} x={110 + i * 580} y={430} w={550} h={560} f={f} ab={T[i] - 0.3}>
            <div style={{ position: "absolute", left: 36, top: 36, width: 70, height: 70, borderRadius: 35, background: f, color: "#000", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", left: 36, top: 130 }}><ZeichenSymbol name={ic} size={130} color={f} sw={1.4} ab={T[i] + 0.1} dauer={1} /></div>
            <div style={{ position: "absolute", left: 36, top: 290, width: 480, fontSize: 46, fontWeight: 800, lineHeight: 1.22 }}><Marker ab={T[i] + 0.3} bis={T[i] + 1.5} f={f}>{tx}</Marker></div>
          </Karte>
        ))}
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "was-ist-ki": WasIst, "eine-sache-gut": Eine, "wo-sie-ihr-begegnen": Begegnen, "wo-sie-danebenliegt": Daneben, "der-merksatz": Merksatz,
};
