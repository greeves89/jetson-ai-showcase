// Studio-Stil (docs/videos-stil-studio.md): Seitenkopf aus dem Labor, Punkte-Labor, Token, Fächerkarten, Arbeitsblätter.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil } from "../studio-r1.jsx";
import bildKopf from "../img/studio/schule-faecher-kopf.png";
import bildBlaetter from "../img/studio/schule-faecher-blaetter.jpg";

// ---------- 1 Ein Vorschlag, kein Lehrplan
const Vorschlag = () => {
  const { t, cue, word } = useCues();
  const tv = word(0, "Vorschlag, kein");
  const tb = word(0, "für kein Bundesland");
  const tc = cue(1);
  return (
    <Buehne titel="Ein Vorschlag, kein Lehrplan" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 620, y: 560, s: 1.04 }, { t: tv, x: 1300, y: 520, s: 1.04, d: 1.4 }, { t: tc - 0.3, x: 1100, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(tc + 3, 1.4)]}
      fokus={[R(0.8, 110, 205, 1000, 667, C.blue), R(tv, 1150, 205, 660, 320, C.blue), R(word(0, "kein Lehrplan") + 0.3, 1150, 550, 660, 250, C.red), R(tc, 1150, 830, 660, 165, C.green)]} dim={0.4}>
      <Bild x={110} y={205} w={1000} h={667} src={bildKopf} ratio={1.5} ab={0.3} fx={0.0} fy={0.0} f={C.blue} tag="Das Labor: Welche Fächer passen?">
        {({ px }) => {
          const [x0, y0] = px(0.0, 0.575), [x1, y1] = px(0.92, 0.675);
          const p = ease(t, tv - 0.2, tv + 1.4);
          return <div style={{ position: "absolute", left: x0 - 10, top: y0, width: (x1 - x0 + 20) * p, height: y1 - y0, background: C.orange + "44", boxShadow: `inset 0 -5px 0 ${C.orange}`, borderRadius: 8 }} />;
        }}
      </Bild>
      {["Mathe", "Informatik", "Biologie", "Deutsch", "Ethik", "Geschichte"].map((n, i) => (
        <Karte key={n} x={110 + i * 170} y={895} w={160} h={100} f={C.blue} ab={1.2 + i * 0.25} r={22} ton={i === 0}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800 }}>{n}</div>
        </Karte>
      ))}
      <Karte x={1150} y={205} w={660} h={320} f={C.blue} ab={0.8}>
        <div style={{ position: "absolute", left: 40, top: 36 }}><ZeichenSymbol name="bulb" size={170} color={C.blue} sw={1.4} ab={tv} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 250, top: 70, fontSize: 64, fontWeight: 900, color: C.blue }}>Vorschlag</div>
        <div style={{ position: "absolute", left: 250, top: 160, width: 380, fontSize: 36, fontWeight: 600, color: C.mute, lineHeight: 1.2 }}>Ideen, wo KI vorkommen kann</div>
      </Karte>
      <Karte x={1150} y={550} w={660} h={250} f={C.red} ab={word(0, "kein Lehrplan")}>
        <div style={{ position: "absolute", left: 40, top: 50, fontSize: 64, fontWeight: 900, color: C.mute, letterSpacing: 2 }}>Lehrplan</div>
        <div style={{ position: "absolute", left: 30, top: 105, width: 600 * ease(t, word(0, "kein Lehrplan") + 0.5, word(0, "kein Lehrplan") + 1.1), height: 8, borderRadius: 4, background: C.red, boxShadow: `0 0 16px ${C.red}` }} />
        <div style={{ position: "absolute", left: 40, top: 150, width: 580, fontSize: 36, fontWeight: 700, color: C.red, opacity: sp(t, tb, 0.5) }}>für kein Bundesland geprüft</div>
        <div style={{ position: "absolute", right: 30, top: 30, opacity: sp(t, tb, 0.4) }}><ZeichenSymbol name="x" size={70} color={C.red} sw={2.8} ab={tb + 0.1} dauer={0.5} /></div>
      </Karte>
      <Etikett x={1150} y={830} w={660} h={165} ab={tc} f={C.green} icon="userCheck" t="Sie entscheiden" sub="was in Ihr Fach passt" size={46} />
    </Buehne>
  );
};

// ---------- 2 Mathe und Informatik
const Mathe = () => {
  const { t, cue, word } = useCues();
  const tm = word(0, "messen"), ta = word(0, "zählen"), tf = word(0, "Fehlerrechnung");
  const ti = cue(1), tt = word(1, "Token");
  const blau = [[180, 200], [240, 300], [300, 220], [220, 380], [330, 330]];
  const orange = [[560, 300], [640, 250], [700, 380], [600, 430], [690, 310]];
  const nach = [[330, 330], [300, 220], [560, 300]];
  const neu = [430, 300];
  const pn = ease(t, tm, tm + 1.2);
  const tok = [["Das", C.blue], [" Wet", C.green], ["ter", C.orange], [" ist", C.blue], [" heu", C.green], ["te", C.orange], [" schön", C.blue]];
  const proz = Math.round(lerp(0, 99, ease(t, tf, tf + 1.6)));
  return (
    <Buehne titel="Mathe und Informatik" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 540, s: 1.04 }, { t: tf - 0.3, x: 640, y: 700, s: 1.04, d: 1.4 }, { t: ti - 0.3, x: 1300, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(ti + 8, 1.4)]}
      fokus={[R(0.6, 110, 205, 880, 790, C.blue), R(tm, 130, 280, 840, 430, C.blue), R(tf - 0.1, 130, 730, 840, 240, C.red), R(ti, 1030, 205, 780, 790, C.green), R(tt - 0.2, 1050, 690, 740, 240, C.orange)]} dim={0.35}>
      <Karte x={110} y={205} w={880} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 40, fontWeight: 800, color: C.blue, display: "flex", alignItems: "center", gap: 16 }}><Ic name="ruler" size={46} color={C.blue} sw={1.8} />Mathe: Punkte-Labor</div>
        <svg style={{ position: "absolute", left: 20, top: 80, width: 840, height: 480, overflow: "visible" }}>
          <line x1={40} y1={440} x2={820} y2={440} stroke={C.line} strokeWidth={4} /><line x1={40} y1={20} x2={40} y2={440} stroke={C.line} strokeWidth={4} />
          {blau.map(([x, y], i) => <circle key={"b" + i} cx={x} cy={y + 20} r={20} fill={C.blue} opacity={sp(t, 0.6 + i * 0.1, 0.4)} />)}
          {orange.map(([x, y], i) => <circle key={"o" + i} cx={x} cy={y + 20} r={20} fill={C.orange} opacity={sp(t, 0.9 + i * 0.1, 0.4)} />)}
          {nach.map(([x, y], i) => <line key={i} x1={neu[0]} y1={neu[1] + 20} x2={lerp(neu[0], x, pn)} y2={lerp(neu[1] + 20, y + 20, pn)} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" opacity={0.9} />)}
          <circle cx={neu[0]} cy={neu[1] + 20} r={24} fill="#fff" opacity={sp(t, tm - 0.4, 0.4)} style={{ filter: "drop-shadow(0 0 12px #fff)" }} />
          <text x={neu[0] + 34} y={neu[1] - 14} fontSize={32} fontWeight={800} fill="#fff" opacity={sp(t, tm - 0.2, 0.4)}>?</text>
        </svg>
        <div style={{ position: "absolute", left: 30, top: 570, display: "flex", gap: 22, alignItems: "center", opacity: sp(t, ta - 0.2, 0.5) }}>
          <div style={{ fontSize: 38, fontWeight: 800 }}>Mehrheit:</div>
          {[C.blue, C.blue, C.orange].map((c, i) => <div key={i} style={{ width: 44, height: 44, borderRadius: 22, background: c, opacity: sp(t, ta + i * 0.3, 0.3) }} />)}
          <div style={{ fontSize: 38, fontWeight: 800, color: C.blue, opacity: sp(t, ta + 1.1, 0.4) }}>2 von 3 blau</div>
        </div>
        <div style={{ position: "absolute", left: 20, top: 655, width: 840, height: 120, borderRadius: 24, background: C.red + "18", border: `3px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 28px", opacity: sp(t, tf - 0.3, 0.5) }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: C.red, fontVariantNumeric: "tabular-nums", minWidth: 230, whiteSpace: "nowrap" }}>{proz} %</div>
          <div style={{ fontSize: 33, fontWeight: 700, lineHeight: 1.2 }}>richtig, aber der einzige defekte Teil von 100 wird nie gefunden</div>
        </div>
      </Karte>
      <Karte x={1030} y={205} w={780} h={790} f={C.green} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 40, fontWeight: 800, color: C.green, display: "flex", alignItems: "center", gap: 16 }}><Ic name="cpu" size={46} color={C.green} sw={1.8} />Informatik</div>
        {[["database", "Daten", C.blue], ["repeat", "Training", C.orange], ["check", "Test", C.green]].map(([ic, n, f], i) => (
          <div key={n} style={{ position: "absolute", left: 30, top: 100 + i * 118, width: 720, height: 100, borderRadius: 50, background: f + "20", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", fontSize: 44, fontWeight: 800, opacity: 0.3 + 0.7 * sp(t, ti + 0.4 + i * 0.6, 0.4) }}>
            <ZeichenSymbol name={ic} size={56} color={f} sw={1.9} ab={ti + 0.6 + i * 0.6} />{n}
          </div>
        ))}
        <div style={{ position: "absolute", left: 30, top: 480, fontSize: 36, fontWeight: 700, color: C.mute, opacity: 0.3 + 0.7 * sp(t, tt - 0.3, 0.4) }}>Ein Sprachmodell zerlegt Text in Token</div>
        <div style={{ position: "absolute", left: 30, top: 540, width: 720, display: "flex", flexWrap: "wrap", gap: 12 }}>
          {tok.map(([w, c], i) => (
            <div key={i} style={{ padding: "10px 20px", borderRadius: 16, background: c + "30", border: `3px solid ${c}`, fontSize: 36, fontWeight: 800, whiteSpace: "pre", opacity: 0.22 + 0.78 * sp(t, tt + 0.1 + i * 0.28, 0.3), transform: `translateY(${(1 - sp(t, tt + 0.1 + i * 0.28, 0.3)) * 18}px)` }}>
              {w.trim()}<span style={{ fontSize: 24, color: c, marginLeft: 8, fontWeight: 700 }}>{1000 + i * 137}</span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 30, top: 740, width: 720, fontSize: 32, fontWeight: 600, color: C.mute, opacity: sp(t, tt + 2.4, 0.5) }}>Jedes Stück bekommt eine Zahl. Damit rechnet das Modell.</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Biologie
const Bio = () => {
  const { t, cue, word } = useCues();
  const tc = cue(1);
  const N = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 1]];
  const E = []; for (const a of [0, 1, 2]) for (const b of [3, 4, 5]) E.push([a, b]); for (const a of [3, 4, 5]) E.push([a, 6]);
  const pos = (i) => [1170 + [0, 1, 2][N[i][0]] * 190, 340 + (N[i][0] === 2 ? 1.0 : N[i][1] * 1.0) * 120 + (N[i][0] === 2 ? 0 : 0)];
  const tg = word(0, "vergleichen");
  const gl = (i) => 0.5 + 0.5 * Math.sin(t * 5 - N[i][0] * 1.6 - i * 0.2);
  return (
    <Buehne titel="Biologie" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: tg, x: 1250, y: 560, s: 1.04, d: 1.4 }, { t: tc - 0.3, x: 960, y: 680, s: 1.04, d: 1.4 }, NEUTRAL(tc + 3.2, 1.4)]}
      fokus={[R(0.6, 110, 205, 640, 560, C.green), R(tg, 1030, 205, 780, 560, C.blue), R(tc, 110, 800, 1700, 195, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={640} h={560} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 190, top: 24 }}><ZeichenSymbol name="eye" size={260} color={C.green} sw={1.2} ab={0.5} dauer={1.5} /></div>
        <div style={{ position: "absolute", left: 0, top: 320, width: 640, textAlign: "center", fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Mustererkennung<br />beim Sehen</div>
        <div style={{ position: "absolute", left: 0, top: 465, width: 640, textAlign: "center", fontSize: 34, fontWeight: 500, color: C.mute, opacity: sp(t, 1.5, 0.5) }}>Auge und Gehirn erkennen Formen</div>
      </Karte>
      <div style={{ position: "absolute", left: 770, top: 390, width: 240, textAlign: "center", fontSize: 140, fontWeight: 900, color: C.orange, opacity: sp(t, tg - 0.3, 0.5), transform: `scale(${lerp(0.6, 1, sp(t, tg - 0.3, 0.5))})` }}>=?</div>
      <Karte x={1030} y={205} w={780} h={560} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 40, fontWeight: 800, color: C.blue }}>Ein Netz aus Knoten</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 780, height: 560 }}>
          <svg style={{ position: "absolute", left: -1030, top: -205, width: 1920, height: 1080, overflow: "visible" }}>
            {E.map(([a, b], i) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); const p = ease(t, tg + 0.1 + i * 0.05, tg + 0.8 + i * 0.05); return <line key={i} x1={x1} y1={y1 + 60} x2={lerp(x1, x2, p)} y2={lerp(y1 + 60, y2 + 60, p)} stroke={C.blue} strokeWidth={3} opacity={0.5} />; })}
            {N.map((n, i) => { const [x, y] = pos(i); return <circle key={i} cx={x} cy={y + 60} r={30} fill="#101012" stroke={C.blue} strokeWidth={5} opacity={sp(t, 1.4 + i * 0.12, 0.4)} style={{ filter: `drop-shadow(0 0 ${10 * gl(i)}px ${C.blue})` }} />; })}
          </svg>
        </div>
        <div style={{ position: "absolute", left: 30, top: 480, fontSize: 36, fontWeight: 600, color: C.mute }}>rechnet mit Zahlen</div>
      </Karte>
      <Karte x={110} y={800} w={1700} h={195} f={C.orange} ab={2.0}>
        <div style={{ position: "absolute", left: 40, top: 28, display: "flex", alignItems: "center", gap: 26 }}>
          <ZeichenSymbol name="alert" size={96} color={C.orange} sw={1.7} ab={2.2} />
          <div>
            <div style={{ fontSize: 52, fontWeight: 800 }}><Marker ab={tc + 0.6} bis={tc + 2.0} f={C.orange}>Mit der Klasse benennen, wo der Vergleich endet</Marker></div>
            <div style={{ fontSize: 36, fontWeight: 500, color: C.mute, marginTop: 10, opacity: sp(t, tc + 2.2, 0.5) }}>Ein Netz sieht nicht. Es rechnet.</div>
          </div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Deutsch, Ethik, Geschichte
const Drei = () => {
  const { t, cue, word } = useCues();
  const td = 0.8, te = word(0, "In Ethik"), tg = cue(1);
  const fy = tg + 0.6;
  const zit = "„KI kann Texte schreiben, aber nur der Mensch haftet für das, was er abgibt.“";
  return (
    <Buehne titel="Deutsch, Ethik, Geschichte" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: te, x: 960, y: 580, s: 1.04, d: 1.4 }, { t: tg, x: 1330, y: 580, s: 1.04, d: 1.4 }, NEUTRAL(tg + 6.5, 1.4)]}
      fokus={[R(td, 110, 205, 550, 790, C.blue), R(te, 685, 205, 550, 790, C.orange), R(tg, 1260, 205, 550, 790, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={550} h={790} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 52, fontWeight: 900, color: C.blue }}>Deutsch</div>
        <div style={{ position: "absolute", left: 30, top: 105, width: 490, fontSize: 34, fontWeight: 500, lineHeight: 1.3, color: "#e5e5ea" }}>
          <Marker ab={td + 0.5} bis={td + 1.6} f={C.blue}>Textqualität</Marker> prüfen:
          <div style={{ marginTop: 18, padding: "18px 22px", borderRadius: 20, background: "#101012", border: `3px solid ${C.line}`, fontSize: 34, lineHeight: 1.3, opacity: sp(t, td + 1.0, 0.5) }}>
            {zit.slice(0, Math.round(zit.length * lin(t, td + 2.2, te - 0.6)))}
          </div>
          <div style={{ marginTop: 14, fontSize: 32, fontWeight: 700, color: C.blue, opacity: sp(t, td + 4.0, 0.5) }}>Zitieren üben: Quelle angeben</div>
        </div>
        <div style={{ position: "absolute", left: 175, top: 590 }}><ZeichenSymbol name="search" size={200} color={C.blue} sw={1.3} ab={td + 3.0} dauer={1.0} /></div>
      </Karte>
      <Karte x={685} y={205} w={550} h={790} f={C.orange} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 52, fontWeight: 900, color: C.orange }}>Ethik</div>
        <div style={{ position: "absolute", left: 30, top: 105, width: 490, fontSize: 34, fontWeight: 500, color: "#e5e5ea", lineHeight: 1.3 }}>Verzerrung: Wer fehlt in den Daten?</div>
        <div style={{ position: "absolute", left: 60, top: 190, transform: `rotate(${Math.sin(t * 1.8) * 5}deg)`, transformOrigin: "215px 215px" }}><Ic name="scale" size={430} color={C.orange} sw={1} /></div>
        <div style={{ position: "absolute", left: 30, top: 640, width: 490, padding: "18px 24px", borderRadius: 22, background: C.red + "20", border: `3px solid ${C.red}`, boxSizing: "border-box", fontSize: 36, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, te + 1.5, 0.5) }}>Dilemma: Deepfake als Scherz oder Schaden?</div>
      </Karte>
      <Karte x={1260} y={205} w={550} h={790} f={C.green} ab={1.4}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 52, fontWeight: 900, color: C.green }}>Geschichte</div>
        <div style={{ position: "absolute", left: 40, top: 110, width: 470, height: 320, borderRadius: 18, background: "#e8dcc0", border: "4px solid #b8a67a", boxSizing: "border-box", padding: "22px 26px", color: "#3a2f1c", fontSize: 32, fontWeight: 600, lineHeight: 1.35, fontFamily: "Georgia, serif" }}>
          Wir, die Bürger der Stadt, ordnen an ...
          <div style={{ position: "absolute", right: 24, bottom: 18, width: 100, height: 100, borderRadius: 50, background: "#9b2c2c", border: "5px solid #7a1f1f", display: "flex", alignItems: "center", justifyContent: "center", color: "#e8dcc0", fontSize: 34, fontWeight: 800, transform: `scale(${lerp(1.6, 1, sp(t, tg + 0.5, 0.35))})`, opacity: sp(t, tg + 0.5, 0.3) }}>S</div>
        </div>
        {["Wer hat es veröffentlicht?", "Wann?", "Mit welchem Interesse?"].map((q, i) => (
          <div key={q} style={{ position: "absolute", left: 40, top: 470 + i * 100, width: 470, height: 80, borderRadius: 40, background: C.green + "22", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 14, padding: "0 24px", fontSize: 34, fontWeight: 700, opacity: sp(t, fy + i * 1.1, 0.4) }}>
            <Ic name="help" size={40} color={C.green} sw={2} />{q}
          </div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Die zehn Einheiten
const Zehn = () => {
  const { t, cue, word } = useCues();
  const tc = cue(1);
  const N = ["KI 1: Was ist KI?", "KI 2: Wie lernt ein Computer?", "KI 3: Echt oder erfunden?", "Medien 1: Echt oder KI?", "Medien 2: Quellen prüfen", "Medien 3: Fake News", "Medien 4: Hausaufgaben", "Medien 5: Datenschutz", "Medien 6: Gute Fragen", "Medien 7: KI im Alltag"];
  return (
    <Buehne titel="Die zehn Einheiten" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 580, s: 1.04 }, { t: tc - 0.3, x: 1300, y: 580, s: 1.04, d: 1.4 }, NEUTRAL(tc + 3.6, 1.4)]}
      fokus={[R(0.6, 110, 205, 1000, 790, C.blue), R(tc, 1160, 205, 650, 600, C.blue), R(word(1, "probieren"), 110, 205, 1000, 790, C.orange)]} dim={0.3}>
      {N.map((n, i) => {
        const c = i % 2, r = Math.floor(i / 2);
        const at = 0.5 + i * 0.5;
        return (
          <Karte key={n} x={110 + c * 510} y={205 + r * 158} w={490} h={140} f={C.blue} ab={at} r={26} ton={i % 3 === 0}>
            <div style={{ position: "absolute", left: 22, top: 30, width: 80, height: 80, borderRadius: 40, background: C.blue, color: "#000", fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", left: 122, top: 14, width: 350, fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            <div style={{ position: "absolute", left: 122, top: 98, display: "flex", gap: 14, opacity: sp(t, tc + 0.3 + i * 0.12, 0.4) }}>
              <Ic name="file" size={32} color={C.blue} sw={2} /><Ic name="check" size={32} color={C.green} sw={2.4} /><Ic name="clock" size={32} color={C.orange} sw={2} />
            </div>
          </Karte>
        );
      })}
      <Bild x={1160} y={205} w={650} h={600} src={bildBlaetter} ratio={0.94} ab={tc - 0.3} fx={0.5} fy={0.0} fy2={0.05} f={C.blue} tag="Das Labor: Arbeits- und Lösungsblätter" />
      <Karte x={1160} y={830} w={650} h={165} f={C.orange} ab={tc + 1.4} r={26}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 36, fontWeight: 800, color: C.orange }}>Plan je Einheit</div>
        <div style={{ position: "absolute", left: 30, top: 70, width: 590, height: 36, borderRadius: 18, background: "#2c2c2e" }}><div style={{ width: 590 * 0.5 * ease(t, tc + 1.8, tc + 2.6), height: 36, borderRadius: 18, background: C.blue, color: "#000", fontSize: 26, fontWeight: 800, paddingLeft: 16, lineHeight: "36px", whiteSpace: "nowrap", overflow: "hidden" }}>Einzelstunde</div></div>
        <div style={{ position: "absolute", left: 30, top: 116, width: 590, height: 36, borderRadius: 18, background: "#2c2c2e" }}><div style={{ width: 590 * ease(t, tc + 2.2, tc + 3.2), height: 36, borderRadius: 18, background: C.green, color: "#000", fontSize: 26, fontWeight: 800, paddingLeft: 16, lineHeight: "36px", whiteSpace: "nowrap", overflow: "hidden" }}>Doppelstunde</div></div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ein-vorschlag-kein-lehrplan": Vorschlag, "mathe-und-informatik": Mathe, "biologie": Bio, "deutsch-ethik-geschichte": Drei, "die-zehn-einheiten": Zehn,
};
