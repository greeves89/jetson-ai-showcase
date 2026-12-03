// Studio-Stil (docs/videos-stil-studio.md): Daten, Training, Fehler. Echte Bildschirmfotos (Netz-Spielplatz, Arbeitsblatt) plus Animation.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Bild, Etikett, Pfeil, R, NEUTRAL } from "../studio-r1.jsx";
import { Tafel, Kreide, Blase, Kreislauf, Streu, wolke, NetzBild } from "../studio-r3b.jsx";
import imgNetz from "../img/studio/schule-stunde-2-netz-spielplatz.jpg";
import imgBlatt from "../img/studio/schule-stunde-2-arbeitsblatt.jpg";

// kleines Tiergesicht (Hund mit Hängeohren, Katze mit Spitzohren)
const Tier = ({ art, s = 110, f }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {art === "Hund" ? (
      <>
        <ellipse cx="20" cy="46" rx="12" ry="24" fill={f} opacity="0.7" transform="rotate(12 20 46)" />
        <ellipse cx="80" cy="46" rx="12" ry="24" fill={f} opacity="0.7" transform="rotate(-12 80 46)" />
      </>
    ) : (
      <>
        <polygon points="22,40 26,8 46,28" fill={f} opacity="0.7" />
        <polygon points="78,40 74,8 54,28" fill={f} opacity="0.7" />
      </>
    )}
    <circle cx="50" cy="56" r="32" fill="#2a2d33" stroke={f} strokeWidth="5" />
    <circle cx="38" cy="50" r="4.5" fill="#fff" /><circle cx="62" cy="50" r="4.5" fill="#fff" />
    <ellipse cx="50" cy="64" rx="6" ry="4.5" fill={f} />
    <path d={art === "Hund" ? "M42 74 Q50 82 58 74" : "M42 72 Q46 78 50 72 Q54 78 58 72"} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// ---------- 1 Einstieg
const Einstieg = () => {
  const { t, cue, word, dur } = useCues();
  const w1 = word(0, "Das ist ein Hund"), w2 = word(0, "viele Beispiele"), w3 = word(0, "stellt sich"), c1 = cue(1), c2 = cue(2);
  const TIERE = ["Hund", "Katze", "Hund", "Katze", "Katze", "Hund", "Hund", "Katze"];
  const aufg = ease(t, w3 + 0.2, w3 + 1.6);
  const reg = (i) => 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
  const fertig = t > w3 + 2.2;
  return (
    <Buehne titel="Einstieg" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 480, s: 1.03 }, { t: w3 - 0.2, x: 1000, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 760, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 640, 400, C.blue), R(w3 - 0.1, 800, 205, 260, 400, C.orange), R(w3 + 2.0, 1110, 205, 700, 400, C.green), R(c1, 110, 730, 1700, 265, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={640} h={400} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.blue }}>Beispiele mit Etikett</div>
        {TIERE.map((a, i) => {
          const at = i === 0 ? w1 + 0.3 : w2 + (i - 1) * 0.3, p = sp(t, at, 0.5);
          const f = a === "Hund" ? C.orange : C.blue;
          return (
            <div key={i} style={{ position: "absolute", left: 28 + (i % 4) * 150, top: 76 + Math.floor(i / 4) * 150, width: 130, opacity: Math.min(1, p * 1.6), transform: `scale(${0.7 + 0.3 * p})` }}>
              {at > 0.3 && <Ton name="pop" at={at} gain={0.5} />}
              <div style={{ width: 130, height: 110, borderRadius: 20, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}><Tier art={a} s={90} f={f} /></div>
              <div style={{ marginTop: 6, textAlign: "center", fontSize: 28, fontWeight: 800, color: f }}>{a}</div>
            </div>
          );
        })}
      </Karte>
      <Blase x={130} y={640} w={470} h={86} ab={w1 - 0.5} f={C.blue} size={36} icon="user" links>Das ist ein Hund.</Blase>
      <Pfeil x1={752} y1={405} x2={798} y2={405} ab={w3 - 0.5} f={C.mute} sw={8} dauer={0.4} />
      <Karte x={800} y={205} w={260} h={400} f={C.orange} ab={0.5}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontSize: 36, fontWeight: 800, color: C.orange }}>Modell</div>
        <div style={{ position: "absolute", left: 80, top: 62 }}><ZeichenSymbol name="cpu" size={100} color={C.orange} sw={1.5} ab={w3} /></div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 28, top: 205 + i * 52, width: 204, height: 12, borderRadius: 6, background: "#3a3a3c" }}>
            <div style={{ position: "absolute", left: `${(fertig ? [0.72, 0.35, 0.58][i] : reg(i) * aufg + (1 - aufg) * 0.5) * 100 - 6}%`, top: -10, width: 32, height: 32, borderRadius: 16, background: C.orange, boxShadow: `0 0 14px ${C.orange}` }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontSize: 28, fontWeight: 700, color: C.mute, opacity: sp(t, w3 + 0.3, 0.5) }}>stellt sich selbst ein</div>
      </Karte>
      <Pfeil x1={1062} y1={405} x2={1108} y2={405} ab={w3 + 1.9} f={C.mute} sw={8} dauer={0.4} />
      <Karte x={1110} y={205} w={700} h={400} f={C.green} ab={0.7}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.green }}>Neues Bild: Vorhersage</div>
        <div style={{ position: "absolute", left: 70, top: 90, width: 250, height: 250, borderRadius: 28, background: C.blue + "18", border: `4px dashed ${fertig ? C.blue : C.mute}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, w3 + 1.8, 0.5) }}><Tier art="Katze" s={190} f={C.blue} /></div>
        <div style={{ position: "absolute", left: 360, top: 130, opacity: sp(t, w3 + 2.4, 0.5) }}><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>Das Modell sagt</div><div style={{ fontSize: 80, fontWeight: 900, color: C.blue }}>Katze</div></div>
        <div style={{ position: "absolute", right: 36, top: 270, opacity: sp(t, w3 + 2.8, 0.5) }}><ZeichenSymbol name="check" size={90} color={C.green} sw={2.6} ab={w3 + 2.8} dauer={0.6} /></div>
      </Karte>
      <Tafel x={110} y={730} w={1700} h={265} ab={0.9}>
        {[["Daten", C.blue], ["Training", C.orange], ["Fehler", C.red]].map(([n, f], i) => {
          const at = word(1, n) - 0.1;
          return (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: 70 + i * 520, top: 150, width: 400, height: 6, borderRadius: 3, background: "#ffffff22", backgroundImage: "repeating-linear-gradient(90deg, #ffffff44 0 24px, transparent 24px 40px)" }} />
              <Kreide x={70 + i * 520} y={40} w={480} ab={at} text={n} size={100} f={f} dauer={0.8} />
              <div style={{ position: "absolute", left: 70 + i * 520, top: 150, width: 400 * ease(t, at + 0.7, at + 1.2), height: 6, borderRadius: 3, background: f + "aa" }} />
              {i < 2 && <div style={{ position: "absolute", left: 440 + i * 520, top: 50, fontSize: 80, color: "#dfe8e3", opacity: ease(t, at + 0.8, at + 1.3) }}>›</div>}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", right: 30, top: 20, display: "flex", alignItems: "center", gap: 14, opacity: sp(t, c2, 0.6) }}>
          <div style={{ padding: "4px 20px", borderRadius: 999, border: "3px solid #dfe8e3aa", fontSize: 32, fontWeight: 700, color: "#dfe8e3" }}>KI 1</div><div style={{ fontSize: 40, color: "#dfe8e3" }}>›</div>
          <div style={{ padding: "4px 20px", borderRadius: 999, background: C.green, fontSize: 32, fontWeight: 800, color: "#000" }}>KI 2</div>
        </div>
      </Tafel>
    </Buehne>
  );
};

// ---------- 2 Zwei Stationen
const Stationen = () => {
  const { t, cue, word, dur } = useCues();
  const wl = word(0, "Punkte-Labor"), wn = word(0, "Netz-Spielplatz"), wb = word(0, "Beide Labore");
  const c1 = cue(1), wf = word(1, "Falsche"), wk = word(1, "kleinem k"), wz = word(1, "Zwischenschichten"), wu = word(1, "Und schwierige");
  const blau = wolke(14, 5, C.blue, 0.05, 0.47, 0.1, 0.9, wl, 0.1), oran = wolke(14, 11, C.orange, 0.53, 0.95, 0.1, 0.9, wl + 0.05, 0.1);
  const insel = [[0.22, 0.45, C.orange, wf], [0.28, 0.55, C.orange, wf + 0.15], [0.18, 0.58, C.orange, wf + 0.3]];
  const pts = [...blau, ...oran, ...insel];
  const kk = ease(t, wu - 0.6, wu), blob = sp(t, wk, 0.8) * (1 - kk);
  const k = t < wu - 0.6 ? 1 : Math.round(lerp(1, 9, kk));
  const SX = 110, SY = 205, SW = 830, SH = 520;
  return (
    <Buehne titel="Zwei Stationen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 480, s: 1.03 }, { t: wn - 0.3, x: 1300, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 640, y: 700, s: 1.04 }, { t: wz - 0.4, x: 1300, y: 700, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(wl - 0.2, SX, SY, SW, SH, C.blue), R(wn - 0.2, 980, 205, 830, 520, C.orange), R(wf - 0.1, SX, 755, SW, 240, C.red), R(wz - 0.1, 980, 755, 830, 240, C.green)]} dim={0.4}>
      <Karte x={SX} y={SY} w={SW} h={SH} f={C.blue} ab={wl - 0.5}>
        <div style={{ position: "absolute", left: 28, top: 14, fontSize: 36, fontWeight: 800, color: C.blue }}>Punkte-Labor</div>
        <div style={{ position: "absolute", right: 28, top: 16, display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 600, color: C.mute }}><Ic name="globe" size={36} color={C.mute} sw={1.6} />rechnet im Browser</div>
      </Karte>
      <Streu x={SX + 28} y={SY + 70} w={SW - 56} h={SH - 100} pts={pts} grenze={wl + 2.4} falsch={[28, 29, 30]} falschAb={wf + 0.6} />
      {blob > 0.01 && <div style={{ position: "absolute", left: SX + 28 + (SW - 56) * 0.26 - 130 * blob, top: SY + 70 + (SH - 100) * 0.5 - 100 * blob, width: 260 * blob, height: 200 * blob, borderRadius: "50%", background: C.orange + "55", border: `4px solid ${C.orange}`, boxSizing: "border-box", pointerEvents: "none" }} />}
      <Bild x={980} y={205} w={830} h={520} src={imgNetz} ratio={1792 / 1040} ab={wn - 0.6} fx={0.5} fy={0.1} fy2={0.8} ab2={wn + 0.4} bis2={wn + 6} f={C.orange} tag="Netz-Spielplatz (Labor)" />
      <div style={{ position: "absolute", left: 1260, top: 222, display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 700, color: "#fff", background: "#000000b8", borderRadius: 10, padding: "2px 14px", opacity: sp(t, wb, 0.5) }}><Ic name="globe" size={30} color="#fff" sw={1.7} />rechnet im Browser</div>
      <Karte x={SX} y={755} w={SW} h={240} f={C.red} ab={wf - 0.5} r={28}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 40, fontWeight: 800 }}><Marker ab={wf + 0.1} bis={wf + 1.2} f={C.red}>Falsche Beispiele schaden</Marker></div>
        <div style={{ position: "absolute", left: 30, top: 86, display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700 }}>
          <span style={{ color: C.mute }}>k =</span>
          <div style={{ position: "relative", width: 420, height: 12, borderRadius: 6, background: "#3a3a3c" }}><div style={{ position: "absolute", left: `${((k - 1) / 14) * 100}%`, top: -14, width: 40, height: 40, borderRadius: 20, background: C.blue, boxShadow: `0 0 14px ${C.blue}`, transform: "translateX(-10px)" }} /></div>
          <span style={{ fontVariantNumeric: "tabular-nums", color: C.blue, fontWeight: 900, fontSize: 56 }}>{k}</span>
        </div>
        <div style={{ position: "absolute", left: 30, top: 168, fontSize: 30, fontWeight: 600, color: C.mute, width: 780 }}>{k <= 3 ? "Kleines k: ein falscher Punkt färbt seine Umgebung" : "Großes k: die Mehrheit überstimmt ihn"}</div>
      </Karte>
      <Karte x={980} y={755} w={830} h={240} f={C.green} ab={wz - 0.5} r={28}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 40, fontWeight: 800, color: C.green }}>Schwierige Muster</div>
        <div style={{ position: "absolute", left: 30, top: 80, fontSize: 36, fontWeight: 700 }}>brauchen <Marker ab={wz} bis={wz + 1.0} f={C.green}>Zwischenschichten</Marker></div>
        <NetzBild x={480} y={775} w={310} h={200} f={C.green} ab={wz - 0.2} />
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Das Tafelbild
const Tafelbild = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wv = word(0, "Verlust"), wg = word(0, "Gewichte");
  const k = [{ icon: "target", text: "Vorhersagen", f: C.blue, ab: word(0, "vorhersagen") - 0.2 }, { icon: "ruler", text: "Fehler messen", f: C.red, ab: word(0, "Fehler messen") }, { icon: "sliders", text: "Nachjustieren", f: C.orange, ab: word(0, "Nachjustieren") }, { icon: "repeat", text: "Wiederholen", f: C.green, ab: word(0, "wiederholen") }];
  const aktiv = k.reduce((a, q, i) => (t >= q.ab ? i : a), -1);
  const wd = word(1, "Die Beispiele sind die Daten");
  const A = [["Daten", C.blue], ["Netz", C.orange], ["Lernrate", C.green]];
  return (
    <Buehne titel="Das Tafelbild" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 560, s: 1.04 }, { t: c2 - 0.2, x: 1300, y: 600, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1000, 790, C.green), R(wd - 0.1, 140, 830, 940, 140, C.blue), R(c2, 1150, 205, 660, 790, C.green)]} dim={0.4}>
      <Tafel x={110} y={205} w={1000} h={790} ab={0.2} titel="Training ist ein Kreislauf" />
      <Kreislauf cx={610} cy={500} rx={330} ry={200} mitte={"Training"} knoten={k} aktiv={aktiv} mitteAb={0.6} nw={290} nh={90} mf={C.green} />
      <div style={{ position: "absolute", left: 140, top: 760, width: 940, fontSize: 32, fontWeight: 700, color: "#dfe8e3", opacity: sp(t, wv - 0.2, 0.5) }}>Fehler messen heißt im Netz-Spielplatz <span style={{ color: C.red }}>Verlust</span></div>
      <div style={{ position: "absolute", left: 140, top: 804, width: 940, fontSize: 32, fontWeight: 700, color: "#dfe8e3", opacity: sp(t, wg - 0.2, 0.5) }}>Nachjustieren ändert die <span style={{ color: C.orange }}>Gewichte</span> der Verbindungen</div>
      <Karte x={140} y={860} w={940} h={110} f={C.blue} ab={wd - 0.4} r={24}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", fontSize: 36, fontWeight: 800 }}>
          <div style={{ padding: "2px 18px", borderRadius: 999, border: `3px solid ${C.mute}`, fontSize: 28, fontWeight: 700, color: C.mute }}>KI 1</div>
          Die Beispiele sind die <Marker ab={wd + 0.5} bis={wd + 1.4} f={C.blue}>Daten</Marker>
        </div>
      </Karte>
      <Bild x={1150} y={205} w={660} h={560} src={imgBlatt} ratio={0.707} ab={0.8} fx={0.5} fy={0.05} fy2={0.55} ab2={c2 - 1} bis2={c2 + 5} f={C.green} tag="Arbeitsblatt KI 2" />
      {A.map(([n, f], i) => {
        const a = word(2, n) - 0.1;
        return (
          <Karte key={n} x={1150} y={795 + i * 68} w={660} h={60} f={f} ab={a - 0.2} r={18}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", fontSize: 32, fontWeight: 800 }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: f, color: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>Aufgabe {i + 1}: {n}
            </div>
          </Karte>
        );
      })}
    </Buehne>
  );
};

// ---------- 4 Reflexion
const Reflexion = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), w1 = word(0, "Woran"), w2 = word(0, "Ein Netz"), wg = word(0, "Gesundheit"), wv = word(0, "Videos");
  const g = ease(t, w2 + 0.2, w2 + 2.0);
  const nF = Math.round(5 * ease(t, w2 + 1.2, w2 + 2.4));
  const FEHLER = [7, 23, 41, 66, 88];
  const stuf = [["user", "Daten auswählen", C.blue], ["laptop", "Modell einsetzen", C.orange], ["thumb", "Entscheidung nutzen", C.green]];
  const wm = word(1, "Das Modell") ;
  return (
    <Buehne titel="Reflexion" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 500, s: 1.03 }, { t: w2 - 0.2, x: 1000, y: 540, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(w1 - 0.3, 110, 205, 850, 190, C.blue), R(w2 - 0.2, 110, 425, 850, 300, C.orange), R(w2 + 0.5, 1010, 205, 800, 520, C.orange), R(c1, 110, 760, 1700, 235, C.green)]} dim={0.4}>
      <Blase x={110} y={205} w={850} h={190} ab={w1 - 0.5} f={C.blue} icon="search" size={40}>Woran merkst du, dass Trainingsdaten schief sind?</Blase>
      <Blase x={110} y={425} w={850} h={300} ab={w2 - 0.5} f={C.orange} icon="heart" size={40}>
        Ein Netz stimmt zu <b>95 Prozent</b>. Reicht dir das bei deiner <Marker ab={wg} bis={wg + 0.8}>Gesundheit</Marker>? Und bei der Auswahl eines <Marker ab={wv} bis={wv + 0.8} f={C.blue}>Videos</Marker>?
      </Blase>
      <Karte x={1010} y={205} w={800} h={520} f={C.orange} ab={w2 - 0.5}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 34, fontWeight: 700, color: C.mute }}>100 Entscheidungen</div>
        {Array.from({ length: 100 }).map((_, i) => {
          const bad = FEHLER.includes(i), on = sp(t, w2 + 0.1 + i * 0.012, 0.3);
          const rot = bad && nF > FEHLER.indexOf(i);
          return <div key={i} style={{ position: "absolute", left: 36 + (i % 10) * 42, top: 70 + Math.floor(i / 10) * 42, width: 32, height: 32, borderRadius: 16, background: rot ? C.red : C.green, opacity: on * (rot ? 1 : 0.9), transform: `scale(${rot ? 1.15 : 1})`, boxShadow: rot ? `0 0 14px ${C.red}` : "none" }} />;
        })}
        <div style={{ position: "absolute", left: 480, top: 70, fontSize: 150, fontWeight: 900, color: C.green, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}><Zaehler bis={95} ab={w2 + 0.2} dauer={1.6} /><span style={{ fontSize: 70 }}> %</span></div>
        <div style={{ position: "absolute", left: 480, top: 230, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: C.red, opacity: sp(t, w2 + 1.8, 0.5) }}><div style={{ width: 28, height: 28, borderRadius: 14, background: C.red }} />5 Fehler</div>
        <div style={{ position: "absolute", left: 480, top: 300, width: 290, borderRadius: 20, background: C.red + "22", border: `3px solid ${C.red}`, boxSizing: "border-box", padding: "10px 16px", fontSize: 28, fontWeight: 700, lineHeight: 1.2, opacity: sp(t, wg, 0.5) }}><Ic name="heart" size={34} color={C.red} sw={1.8} /> Gesundheit: schwere Folgen</div>
        <div style={{ position: "absolute", left: 480, top: 410, width: 290, borderRadius: 20, background: C.blue + "22", border: `3px solid ${C.blue}`, boxSizing: "border-box", padding: "10px 16px", fontSize: 28, fontWeight: 700, lineHeight: 1.2, opacity: sp(t, wv, 0.5) }}><Ic name="play" size={34} color={C.blue} sw={1.8} /> Video: kaum Folgen</div>
      </Karte>
      <Karte x={110} y={760} w={1700} h={235} f={C.green} ab={c1 - 0.4}>
        <div style={{ position: "absolute", left: 36, top: 14, fontSize: 32, fontWeight: 700, color: C.mute }}>Wer ist verantwortlich, wenn ein Modell wegen schiefer Beispiele falsch entscheidet?</div>
        {stuf.map(([ic, n, f], i) => {
          const a = word(1, "Wer ist") + 1.2 + i * 0.7, p = sp(t, a, 0.6);
          return (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: 36 + i * 470, top: 80, width: 400, height: 130, borderRadius: 24, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 22px", fontSize: 36, fontWeight: 800, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 30}px)` }}><Ic name={ic} size={64} color={f} sw={1.7} />{n}</div>
              {i < 2 && <div style={{ position: "absolute", left: 442 + i * 470, top: 118, fontSize: 56, color: C.mute, opacity: p }}>›</div>}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 1450, top: 80, width: 220, height: 130, borderRadius: 24, border: `3px dashed ${C.mute}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 30, fontWeight: 700, color: C.mute, lineHeight: 1.2, opacity: sp(t, wm, 0.5) }}>Das Modell<br />rechnet nur</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  einstieg: Einstieg, "zwei-stationen": Stationen, "das-tafelbild": Tafelbild, reflexion: Reflexion,
};
