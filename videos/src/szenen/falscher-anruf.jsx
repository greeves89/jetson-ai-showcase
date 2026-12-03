// Studio-Stil (docs/videos-stil-studio.md): Telefon mit Wellen und Vibration, echte Sprechblasen, Ablauf mit Kamera.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, Erscheint, ZeichenSymbol, Marker, Zaehler, Telefon, Welle, Spur, sendeZeit, Ton } from "../studio.jsx";

const R = (t, x, y, w, h, f, extra) => ({ t, x, y, w, h, f, ...extra });
const NEUTRAL = (t, d = 1.3) => ({ t, x: 960, y: 540, s: 1, d });
const pad2 = (n) => String(n).padStart(2, "0");

const Etikett = ({ x, y, w, h = 90, ab, f = C.blue, icon, t: text, size = 40, sub }) => (
  <Karte x={x} y={y} w={w} h={h} f={f} ab={ab} r={26}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 28px" }}>
      {icon && <ZeichenSymbol name={icon} size={Math.min(72, h * 0.6)} color={f} sw={1.7} ab={ab + 0.2} />}
      <div><div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>{sub && <div style={{ fontSize: 34, color: C.mute, fontWeight: 500, marginTop: 4 }}>{sub}</div>}</div>
    </div>
  </Karte>
);
// runder Knopf auf dem Telefon
const Knopf = ({ x, y, s = 110, f, icon, druck = 0, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s / 2, background: f, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.14 * druck})`, boxShadow: `0 0 ${50 * druck + 10}px ${f}` }}>
    <div style={{ transform: `rotate(${rot}deg)` }}><Ic name={icon} size={s * 0.5} color="#000" sw={2} /></div>
  </div>
);

// ---------- 1 Das Telefon klingelt
const Klingelt = () => {
  const { t, cue, word } = useCues();
  const klingelt = t < 1.25;
  const vib = klingelt ? (Math.sin(t * 9) > -0.2 ? 1 : 0.2) : 0;
  const druck = ease(t, 1.0, 1.15) * (1 - ease(t, 1.25, 1.45));
  const ab = t >= 1.25;
  const sek = Math.max(0, Math.floor(t - 1.25));
  const bubbles = [["Ich hatte einen Unfall!", word(0, "Ich hatte")], ["Ich brauche heute noch Geld.", word(0, "ich brauche")], ["Sag keinem etwas.", word(0, "sag keinem")]];
  const msgs = bubbles.map(([text, at]) => ({ wer: "ki", text, blase: true, ab: at - 1.0, denk: 0.8, bis: at + 0.7 }));
  const wz = cue(1);
  return (
    <Buehne titel="Das Telefon klingelt" f={C.red}
      kamera={[{ t: 0, x: 420, y: 560, s: 1.14 }, { t: 0.9, x: 960, y: 530, s: 1.0, d: 1.4 }, { t: wz - 0.3, x: 1020, y: 640, s: 1.06, d: 1.3 }]}
      fokus={[R(0.2, 160, 195, 450, 820, C.blue), R(word(0, "Ich hatte") - 0.9, 700, 215, 1110, 520, C.red), R(wz, 700, 770, 1110, 225, C.orange)]} dim={0.4}>
      <Ton name="klingeln" at={0} dauer={1.25} />
      <Ton name="vibration" at={0} dauer={1.25} />
      <Ton name="klick" at={1.0} />
      {/* Wellen des Klingelns */}
      {klingelt && [0, 1, 2].map((k) => {
        const u = ((t * 0.9 + k / 3) % 1);
        return <div key={k} style={{ position: "absolute", left: 385 - (240 + u * 480), top: 600 - (240 + u * 480), width: 2 * (240 + u * 480), height: 2 * (240 + u * 480), borderRadius: "50%", border: `5px solid ${C.orange}`, opacity: (1 - u) * 0.55 * ease(t, 0, 0.3), boxSizing: "border-box" }} />;
      })}
      <Telefon x={170} y={200} w={430} h={800} f={C.orange} vib={vib}>
        <div style={{ position: "absolute", left: 0, top: 80, width: 412, textAlign: "center" }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>{ab ? "Verbunden" : "Eingehender Anruf"}</div>
          <div style={{ fontSize: 46, fontWeight: 800, marginTop: 16, color: C.orange }}>Unbekannte Nummer</div>
          {ab && <div style={{ fontSize: 40, fontWeight: 600, marginTop: 14, color: C.green, fontVariantNumeric: "tabular-nums" }}>00:{pad2(sek)}</div>}
        </div>
        <div style={{ position: "absolute", left: 106, top: 300, width: 200, height: 200, borderRadius: 100, background: "#2c2c2e", border: `4px solid ${C.orange}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 130, fontWeight: 900, color: C.orange }}>?</div>
        {ab && <Welle x={46} y={540} w={320} h={110} n={20} f={C.green} />}
        {!ab && <><Knopf x={50} y={680} f={C.red} icon="handset" rot={135} /><Knopf x={252} y={680} f={C.green} icon="handset" druck={druck} /></>}
        {ab && <Knopf x={151} y={680} f={C.red} icon="handset" rot={135} />}
      </Telefon>
      <ChatFenster x={700} y={215} w={1110} h={520} titel="Anrufer sagt" icon="handset" msgs={msgs} size={50} eingabe={false} ab={0.9} rollen={{ ki: { f: C.red, icon: "alert" } }} />
      <Karte x={700} y={770} w={1110} h={225} f={C.orange} ab={wz}>
        <div style={{ position: "absolute", left: 36, top: 36, display: "flex", alignItems: "center", gap: 28 }}>
          <Kreis flow s={150} f={C.orange} icon="user" ab={wz + 0.1} glow={24} />
          <div>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}><Marker ab={wz + 0.3} bis={wz + 1.6}>Klingt wie Ihr Enkel</Marker></div>
            <div style={{ fontSize: 38, color: C.mute, fontWeight: 500, marginTop: 10 }}>Genau darauf bauen die Täter.</div>
          </div>
        </div>
        <Welle x={800} y={60} w={270} h={110} n={16} f={C.orange} laut={ease(t, wz + 0.3, wz + 0.8)} />
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Das Muster
const Muster = () => {
  const { t, cue, word } = useCues();
  const N = [["Enkeltrick", "heart", C.blue, "Hallo Oma, ich bin's!", word(0, "Enkeltrick")], ["Schockanruf", "alert", C.orange, "Ihr Sohn hatte einen schweren Unfall.", word(0, "Schockanruf")], ["Falscher Polizist", "shield", C.red, "Hier ist die Polizei. Ihr Geld ist in Gefahr.", word(0, "falscher Polizist")]];
  const S = [["clock", "Eile", C.orange, word(1, "Eile")], ["lock", "Geheimnis", C.blue, word(1, "Geheimnis")], ["banknote", "Bargeld", C.green, word(1, "Bargeld")]];
  const tm = word(0, "das Muster");
  const tn = word(1, "Die Täter wollen");
  const wechsel = ease(t, tn, tn + 0.5);
  return (
    <Buehne titel="Das Muster" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.5, x: 960, y: 480, s: 1.08 }, { t: tm + 0.5, x: 960, y: 700, s: 1.08, d: 1.4 }, NEUTRAL(tn + 1.5, 1.4)]}
      fokus={[...N.map((n, i) => R(n[4] - 0.1, 110 + i * 580, 205, 550, 265, n[2])), ...S.map((n, i) => R(n[3] - 0.1, 110 + i * 580, 640, 550, 330, n[2]))]} dim={0.35}>
      {N.map(([n, ic, f, q, at], i) => {
        const p = lin(t, at + 0.5, at + 2.0);
        return (
          <Karte key={n} x={110 + i * 580} y={205} w={550} h={265} f={f} ab={at - 0.2}>
            <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: f }}>
              <ZeichenSymbol name={ic} size={64} color={f} sw={1.8} ab={at} />{n}
            </div>
            <div style={{ position: "absolute", left: 30, top: 120, width: 490, fontSize: 38, fontWeight: 600, lineHeight: 1.25, color: C.text }}>
              „{q.slice(0, Math.round(q.length * p))}{p >= 1 ? "“" : ""}
            </div>
          </Karte>
        );
      })}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {N.map(([, , f], i) => {
          const p = ease(t, tm + 0.1 + i * 0.12, tm + 0.8 + i * 0.12);
          const x0 = 385 + i * 580;
          return <line key={i} x1={x0} y1={472} x2={lerp(x0, 960, p)} y2={lerp(472, 520, p)} stroke={f} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12" />;
        })}
      </svg>
      <Karte x={560} y={510} w={800} h={90} f={wechsel > 0.5 ? C.red : C.orange} ab={tm} r={45}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 44, fontWeight: 800 }}>
          <div style={{ transform: `rotate(${t * 50}deg)`, opacity: 1 - wechsel }}><Ic name="repeat" size={50} color={C.orange} sw={2} /></div>
          <span style={{ opacity: 1 - wechsel, position: wechsel > 0.5 ? "absolute" : "static" }}>Immer dasselbe Muster</span>
          <span style={{ opacity: wechsel, color: C.red, position: wechsel > 0.5 ? "static" : "absolute" }}>Sie sollen nicht nachdenken</span>
        </div>
      </Karte>
      {S.map(([ic, n, f, at], i) => (
        <Karte key={n} x={110 + i * 580} y={640} w={550} h={330} f={f} ab={0.9 + i * 0.2}>
          <div style={{ position: "absolute", left: 30, top: 28 }}><ZeichenSymbol name={ic} size={120} color={f} sw={1.5} ab={at} dauer={1.1} /></div>
          <div style={{ position: "absolute", left: 180, top: 52, fontSize: 60, fontWeight: 800, color: f }}>{n}</div>
          <div style={{ position: "absolute", left: 30, top: 190, width: 490, fontSize: 44, fontWeight: 700, lineHeight: 1.2, opacity: sp(t, at, 0.5) }}>
            {i === 0 && <>Noch <Zaehler von={30} bis={10} ab={at + 0.3} dauer={2.5} /> Minuten!</>}
            {i === 1 && <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 26, border: `3px solid ${f}`, background: f + "22" }}>Sag keinem etwas!</div>}
            {i === 2 && <><Zaehler von={0} bis={8000} ab={at + 0.3} dauer={2.2} fmt={(v) => v.toLocaleString("de-DE")} /> Euro bar</>}
          </div>
        </Karte>
      ))}
    </Buehne>
  );
};

// ---------- 3 Drei Schritte
const Schritte = () => {
  const { t, cue, word } = useCues();
  const W = 1920;
  const tAuf = word(0, "Legen Sie auf");
  const t2 = cue(1), t3 = cue(2);
  const druck = ease(t, tAuf, tAuf + 0.15) * (1 - ease(t, tAuf + 0.2, tAuf + 0.4));
  const aufgelegt = t > tAuf + 0.2;
  const tk = word(1, "unter einer Nummer");
  const tw = word(1, "Nicht über die Wahl"), tn = word(1, "nicht über die Nummer");
  const t110 = word(2, "110");
  const ziffern = Math.min(3, Math.floor(lin(t, t110 - 0.2, t110 + 0.8) * 3.99));
  const aktuell = t < t2 ? 0 : t < t3 ? 1 : 2;
  const Schritt = [["handset", "Auflegen", C.green], ["notebook", "Zurückrufen", C.blue], ["shield", "110", C.orange]];
  const vorn = (
    <div style={{ position: "absolute", left: 1120, top: 56, display: "flex", gap: 14 }}>
      {Schritt.map(([ic, n, f], i) => (
        <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 22px 8px 12px", borderRadius: 999, border: `3px solid ${i === aktuell ? f : "#3a3a3c"}`, background: i === aktuell ? f + "33" : "#101012", fontSize: 34, fontWeight: 800, color: i === aktuell ? f : C.mute, boxShadow: i === aktuell ? `0 0 24px ${f}77` : "none" }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: i === aktuell ? f : "#3a3a3c", color: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>{n}
        </div>
      ))}
    </div>
  );
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  return (
    <Buehne titel="Drei Schritte" f={C.green} vorn={vorn} frei
      kamera={[{ t: 0, x: 960, y: 540, s: 1 }, { t: t2 - 0.2, x: 960 + W, y: 540, s: 1, d: 1.4 }, { t: t3 - 0.2, x: 960 + 2 * W, y: 540, s: 1, d: 1.4 }]}
      fokus={[R(0.4, 745, 210, 430, 780, C.green), R(tk - 0.2, 745 + W, 210, 430, 780, C.blue), R(tw - 0.1, 1180 + W, 330, 600, 130, C.red), R(tn - 0.1, 1180 + W, 500, 600, 130, C.red), R(t3, 745 + 2 * W, 210, 430, 780, C.orange)]} dim={0.4}>
      <Ton name="klick" at={tAuf + 0.05} />
      <Ton name="klick" at={tk + 0.6} />
      {[0, 1, 2].map((k) => <Ton key={k} name="tick" at={t110 - 0.2 + k * 0.25} />)}
      <Ton name="klick" at={t110 + 1.0} />
      {/* Schritt 1: Auflegen */}
      <Telefon x={745} y={210} w={430} h={780} f={C.green}>
        <div style={{ position: "absolute", left: 0, top: 90, width: 412, textAlign: "center", fontSize: 44, fontWeight: 800 }}>{aufgelegt ? "Anruf beendet" : "Verbunden"}</div>
        <div style={{ position: "absolute", left: 0, top: 160, width: 412, textAlign: "center", fontSize: 40, color: aufgelegt ? C.red : C.green, fontVariantNumeric: "tabular-nums" }}>00:{pad2(Math.min(14, Math.floor(t * 2)))}</div>
        {!aufgelegt && <Welle x={46} y={250} w={320} h={120} n={20} f={C.green} />}
        <Knopf x={151} y={640} f={C.red} icon="handset" rot={135} druck={druck} />
      </Telefon>
      <div style={{ position: "absolute", left: 110, top: 300, width: 600 }}>
        <div style={{ fontSize: 120, fontWeight: 900, color: C.green, letterSpacing: -3, opacity: sp(t, 0.6, 0.7) }}>1</div>
        <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05, opacity: sp(t, 0.8, 0.7) }}>Auflegen</div>
      </div>
      <Erscheint ab={word(0, "Das ist nicht")} x={110} y={620} w={600}><div style={{ fontSize: 48, fontWeight: 700, color: C.mute }}>Das ist nicht unhöflich.</div></Erscheint>
      <div style={{ position: "absolute", left: 1320, top: 380 }}>
        <div style={{ transform: `rotate(${ease(t, tAuf + 0.2, tAuf + 0.8, 0, -40)}deg)`, transformOrigin: "50% 50%" }}><Ic name="handset" size={220} color={C.green} sw={1.3} /></div>
      </div>
      {/* Schritt 2: selbst zurückrufen */}
      <Telefon x={110 + W + 635} y={210} w={430} h={780} f={C.blue} ab={t2 - 0.3}>
        <div style={{ position: "absolute", left: 0, top: 84, width: 412, textAlign: "center", fontSize: 44, fontWeight: 800 }}>Kontakte</div>
        {[["Max (Enkel)", C.blue], ["Oma Hilde", C.mute], ["Dr. Weber", C.mute], ["Lisa (Nichte)", C.mute]].map(([n, f], i) => {
          const gewaehlt = i === 0 && t > tk;
          return (
            <div key={n} style={{ position: "absolute", left: 24, top: 180 + i * 120, width: 364, height: 96, borderRadius: 24, background: gewaehlt ? C.blue + "44" : "#1c1c1e", border: `3px solid ${gewaehlt ? C.blue : "#2c2c2e"}`, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", fontSize: 36, fontWeight: 700, boxSizing: "border-box" }}>
              <Ic name="user" size={46} color={gewaehlt ? C.blue : C.mute} sw={1.8} />{n}
            </div>
          );
        })}
        <Knopf x={151} y={660} f={C.green} icon="handset" druck={ease(t, tk + 0.6, tk + 0.8) * (1 - ease(t, tk + 0.9, tk + 1.1))} />
      </Telefon>
      <div style={{ position: "absolute", left: W + 110, top: 300, width: 600 }}>
        <div style={{ fontSize: 120, fontWeight: 900, color: C.blue, letterSpacing: -3, opacity: sp(t, t2, 0.7) }}>2</div>
        <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05, opacity: sp(t, t2 + 0.1, 0.7) }}>Selbst zurückrufen</div>
        <div style={{ fontSize: 44, fontWeight: 600, color: C.mute, marginTop: 20, opacity: sp(t, tk - 0.2, 0.6) }}>unter einer Nummer, die Sie kennen</div>
      </div>
      {[["repeat", "Wahlwiederholung", tw], ["eye", "Nummer im Display", tn]].map(([ic, n, at], i) => (
        <Karte key={n} x={1180 + W} y={330 + i * 170} w={600} h={130} f={C.red} ab={at - 0.2} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 44, fontWeight: 800 }}>
            <Ic name={ic} size={64} color={C.red} sw={1.8} />{n}
          </div>
          <div style={{ position: "absolute", left: 24, top: 63, width: 552 * ease(t, at + 0.3, at + 0.9), height: 7, borderRadius: 4, background: C.red }} />
        </Karte>
      ))}
      {/* Schritt 3: 110 wählen */}
      <Telefon x={110 + 2 * W + 635} y={210} w={430} h={780} f={C.orange} ab={t3 - 0.3}>
        <div style={{ position: "absolute", left: 0, top: 84, width: 412, textAlign: "center", fontSize: 100, fontWeight: 800, letterSpacing: 6, height: 110, color: C.text }}>{"110".slice(0, ziffern)}<span style={{ opacity: Math.sin(t * 14) > 0 ? 1 : 0, color: C.orange }}>|</span></div>
        {keys.map((k, i) => {
          const on = (k === "1" && ziffern >= 1 && ziffern < 3 + 0) || (k === "0" && ziffern >= 3);
          return (
            <div key={k} style={{ position: "absolute", left: 40 + (i % 3) * 116, top: 220 + Math.floor(i / 3) * 104, width: 96, height: 96, borderRadius: 48, background: on ? C.orange : "#2c2c2e", color: on ? "#000" : C.text, fontSize: 44, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{k}</div>
          );
        })}
        <Knopf x={151} y={650} f={C.green} icon="handset" druck={ease(t, t110 + 1.0, t110 + 1.2) * (1 - ease(t, t110 + 1.3, t110 + 1.5))} />
      </Telefon>
      <div style={{ position: "absolute", left: 2 * W + 110, top: 300, width: 600 }}>
        <div style={{ fontSize: 120, fontWeight: 900, color: C.orange, letterSpacing: -3, opacity: sp(t, t3, 0.7) }}>3</div>
        <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05, opacity: sp(t, t3 + 0.1, 0.7) }}>110 wählen</div>
        <div style={{ fontSize: 44, fontWeight: 600, color: C.mute, marginTop: 20, opacity: sp(t, t3 + 0.6, 0.6) }}>bei Verdacht</div>
      </div>
      <div style={{ position: "absolute", left: 2 * W + 1230, top: 360, opacity: sp(t, t3 + 0.4, 0.7) }}>
        <ZeichenSymbol name="shield" size={280} color={C.orange} sw={1.2} ab={t3 + 0.5} dauer={1.2} />
      </div>
    </Buehne>
  );
};

// ---------- 4 KI-Stimmen
const Stimmen = () => {
  const { t, cue, word } = useCues();
  const tw = word(0, "Laut dem");
  const rec = lin(t, 0.9, 3.9);
  const nach = lin(t, 4.4, 7.4);
  return (
    <Buehne titel="KI-Stimmen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.4, x: 700, y: 460, s: 1.08 }, { t: 4.2, x: 960, y: 470, s: 1.0, d: 1.4 }, { t: tw, x: 960, y: 620, s: 1.05, d: 1.4 }, NEUTRAL(14.6, 1.4)]}
      fokus={[R(0.8, 110, 215, 640, 400, C.blue), R(4.2, 1100, 215, 710, 400, C.orange), R(tw, 110, 655, 900, 330, C.red), R(cue(1), 1050, 655, 760, 330, C.green)]} dim={0.35}>
      <Karte x={110} y={215} w={640} h={400} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.blue }}>
          <ZeichenSymbol name="mic" size={56} color={C.blue} sw={1.8} ab={0.5} />Echte Stimme
        </div>
        <Welle x={40} y={130} w={560} h={190} n={44} f={C.blue} teil={rec} />
        <div style={{ position: "absolute", left: 30, top: 335, fontSize: 34, fontWeight: 700, color: C.mute, fontVariantNumeric: "tabular-nums" }}>Aufnahme: <Zaehler von={0} bis={30} ab={0.9} dauer={3.0} fmt={(v) => (v / 10).toFixed(1).replace(".", ",") + " s"} /></div>
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        <line x1={760} y1={415} x2={lerp(760, 790, ease(t, 3.8, 4.3))} y2={415} stroke={C.orange} strokeWidth={8} strokeLinecap="round" />
        <line x1={1020} y1={415} x2={lerp(1020, 1090, ease(t, 4.3, 4.9))} y2={415} stroke={C.orange} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Kreis x={795} y={305} s={220} f={C.orange} icon="bot" ab={1.2} glow={34} />
      <Karte x={1100} y={215} w={710} h={400} f={C.orange} ab={1.4}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.orange }}>
          <ZeichenSymbol name="bot" size={56} color={C.orange} sw={1.8} ab={4.4} />Nachgebaut mit KI
        </div>
        <Welle x={40} y={130} w={620} h={190} n={44} f={C.blue} teil={Math.min(1, nach)} laut={0.35} />
        <Spur x={40} y={130} w={620} h={190} n={44} p={nach} f={C.orange} />
        <div style={{ position: "absolute", left: 30, top: 335, fontSize: 34, fontWeight: 700, color: C.mute }}>Die KI zeichnet die Stimme nach</div>
      </Karte>
      <Karte x={110} y={655} w={900} h={330} f={C.red} ab={tw - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 40 }}><ZeichenSymbol name="clock" size={150} color={C.red} sw={1.4} ab={tw} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 230, top: 36, fontSize: 40, fontWeight: 700 }}>Mitunter reichen</div>
        <div style={{ position: "absolute", left: 230, top: 90, fontSize: 70, fontWeight: 900, color: C.red, whiteSpace: "nowrap" }}>wenige Sekunden</div>
        <div style={{ position: "absolute", left: 230, top: 190, fontSize: 40, fontWeight: 700 }}>Aufnahme: <Zaehler von={0} bis={3} ab={tw + 0.3} dauer={1.5} /> s</div>
        <div style={{ position: "absolute", left: 36, top: 272, width: 840, fontSize: 30, fontWeight: 500, color: C.mute, opacity: sp(t, tw + 0.8, 0.6) }}>Quelle: Bundesamt für Sicherheit in der Informationstechnik</div>
      </Karte>
      <Karte x={1050} y={655} w={760} h={330} f={C.green} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 36, top: 28, width: 690, fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={cue(1) + 0.2} bis={cue(1) + 1.6} f={C.orange}>Eine vertraute Stimme beweist nichts.</Marker>
        </div>
        <div style={{ position: "absolute", left: 36, top: 180, width: 690, display: "flex", alignItems: "center", gap: 24, opacity: sp(t, word(1, "Der Rückruf"), 0.6) }}>
          <ZeichenSymbol name="handset" size={96} color={C.green} sw={1.6} ab={word(1, "Der Rückruf")} />
          <div style={{ fontSize: 44, fontWeight: 800, color: C.green, lineHeight: 1.15 }}>Der Rückruf klärt es, nicht der Klang.</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Das Codewort
const Code = () => {
  const { t, cue, word } = useCues();
  const P = [[550, 330, C.blue], [270, 570, C.orange], [830, 570, C.green]];
  const tc = word(0, "Eines");
  const tn = word(0, "nicht im Internet");
  const wort = "Blauer Pinguin";
  const m1 = { wer: "ki", text: "Oma, ich hatte einen Unfall! Ich brauche Geld!", blase: true, ab: 2.2, denk: 0.8, bis: 4.6 };
  const m2 = { wer: "du", text: "Wie lautet unser Codewort?", ab: 5.4, cps: 30 };
  const s2 = sendeZeit(m2);
  const m3 = { wer: "ki", text: "Äh ... welches Codewort? Das weiß ich nicht.", blase: true, ab: s2 + 0.1, denk: 0.8, bis: s2 + 2.6 };
  const tp = word(1, "nicht die Person"), tl = word(1, "Dann legen");
  return (
    <Buehne titel="Das Codewort" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.4, x: 760, y: 540, s: 1.05 }, { t: m1.ab - 0.4, x: 1060, y: 540, s: 1, d: 1.4 }, NEUTRAL(13.4, 1.4)]}
      fokus={[R(0.6, 110, 205, 880, 400, C.blue), R(tc - 0.1, 140, 650, 820, 110, C.green), R(tn - 0.1, 140, 790, 820, 110, C.red), R(m1.ab, 1040, 215, 770, 560, C.red), R(tp - 0.1, 1040, 805, 770, 85, C.red), R(tl - 0.1, 1040, 905, 770, 85, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={880} h={785} f={C.blue} ab={0.2} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <line key={i} x1={P[a][0]} y1={P[a][1]} x2={lerp(P[a][0], P[b][0], ease(t, 0.9 + i * 0.3, 1.5 + i * 0.3))} y2={lerp(P[a][1], P[b][1], ease(t, 0.9 + i * 0.3, 1.5 + i * 0.3))} stroke={C.blue} strokeWidth={6} strokeLinecap="round" />)}
      </svg>
      {P.map(([x, y, f], i) => <Kreis key={i} x={x - 75} y={y - 75} s={150} f={f} icon="user" ab={0.5 + i * 0.2} />)}
      <Kreis x={485} y={415} s={130} f={C.green} icon="lock" ab={0.4} glow={24} />
      <Karte x={140} y={650} w={820} h={110} f={C.green} ab={Math.min(tc, 1.8)} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 54, fontWeight: 800 }}>
          <ZeichenSymbol name="lock" size={64} color={C.green} sw={1.8} ab={tc + 0.1} />
          <span style={{ color: C.green }}>{wort.slice(0, Math.round(wort.length * lin(t, tc + 0.5, tc + 1.6)))}</span>
        </div>
      </Karte>
      <Karte x={140} y={790} w={820} h={110} f={C.red} ab={Math.min(tn - 0.3, 2.2)} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 46, fontWeight: 700, color: C.mute }}>
          <Ic name="globe" size={56} color={C.red} sw={1.8} />Name des Hundes
        </div>
        <div style={{ position: "absolute", left: 24, top: 52, width: 770 * ease(t, tn + 0.3, tn + 0.9), height: 7, borderRadius: 4, background: C.red }} />
      </Karte>
      <ChatFenster x={1040} y={215} w={770} h={560} titel="Anruf" icon="handset" msgs={[m1, m2, m3]} size={40} eingabe={false} ab={1.9} f={C.blue} rollen={{ ki: { f: C.red, icon: "alert" } }} />
      <Etikett x={1040} y={805} w={770} h={85} ab={tp} f={C.red} icon="alert" t="Das ist nicht die Person" size={38} />
      <Etikett x={1040} y={905} w={770} h={85} ab={tl} f={C.green} icon="handset" t="Auflegen und zurückrufen" size={38} />
    </Buehne>
  );
};

// ---------- 6 Wenn es passiert ist
const Passiert = () => {
  const { t, cue, word } = useCues();
  const zeilen = [["Uhrzeit", "14:32"], ["Anrufer", "Enkel (?)"], ["Betrag", "2.000 Euro"]];
  const tn = cue(1) - 0.6, tp = word(1, "Gehen Sie zur Polizei"), tb = word(1, "Haben Sie Geld");
  return (
    <Buehne titel="Wenn es passiert ist" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 545, s: 1.03, d: 2 }]}
      fokus={[R(0.4, 110, 205, 1700, 150, C.green), R(tn, 110, 395, 520, 595, C.blue), R(tp - 0.1, 670, 395, 560, 595, C.blue), R(tb - 0.1, 1270, 395, 540, 595, C.orange)]} dim={0.35}>
      <Karte x={110} y={205} w={1700} h={150} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="heart" size={90} color={C.green} sw={1.6} ab={0.5} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 160, top: 36, fontSize: 52, fontWeight: 800 }}>Schämen Sie sich <Marker ab={1.4} bis={2.2} f={C.green}>nicht</Marker>.</div>
        <div style={{ position: "absolute", left: 160, top: 100, fontSize: 38, fontWeight: 500, color: C.mute, opacity: sp(t, 2.4, 0.6) }}>Die Täter sind geübt.</div>
      </Karte>
      <Karte x={110} y={395} w={520} h={595} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 26, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: C.blue }}>
          <ZeichenSymbol name="edit" size={56} color={C.blue} sw={1.8} ab={tn + 0.2} />Notieren
        </div>
        {zeilen.map(([a, b], i) => {
          const at = tn + 0.6 + i * 0.9;
          const txt = `${a}: ${b}`;
          return (
            <div key={a} style={{ position: "absolute", left: 30, top: 130 + i * 130, width: 460, height: 100, borderRadius: 20, background: "#f3e6b3", color: "#1c1c1e", fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", padding: "0 24px", boxSizing: "border-box", opacity: sp(t, at, 0.4), whiteSpace: "nowrap" }}>
              {txt.slice(0, Math.round(txt.length * lin(t, at, at + 0.8)))}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 30, top: 540, fontSize: 34, fontWeight: 600, color: C.mute }}>für die Polizei</div>
      </Karte>
      <Ton name="klingeln" at={tb + 0.6} dauer={1.0} gain={0.8} />
      <Karte x={670} y={395} w={560} h={595} f={C.blue} ab={1.3}>
        <div style={{ position: "absolute", left: 160, top: 40 }}><ZeichenSymbol name="shield" size={240} color={C.blue} sw={1.2} ab={tp} dauer={1.3} /></div>
        <div style={{ position: "absolute", left: 30, top: 310, width: 500, textAlign: "center", fontSize: 54, fontWeight: 800 }}>Polizei</div>
        <div style={{ position: "absolute", left: 30, top: 385, width: 500, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.mute }}>Anzeige erstatten</div>
        <div style={{ position: "absolute", left: 235, top: 460 }}><ZeichenSymbol name="check" size={90} color={C.green} sw={2.8} ab={tp + 1.6} dauer={0.6} /></div>
      </Karte>
      <Karte x={1270} y={395} w={540} h={595} f={C.orange} ab={1.6}>
        <div style={{ position: "absolute", left: 150, top: 40 }}><ZeichenSymbol name="bank" size={240} color={C.orange} sw={1.2} ab={tb} dauer={1.3} /></div>
        <div style={{ position: "absolute", left: 30, top: 310, width: 480, textAlign: "center", fontSize: 54, fontWeight: 800 }}>Bank</div>
        <div style={{ position: "absolute", left: 30, top: 385, width: 480, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.mute }}>sofort anrufen</div>
        <div style={{ position: "absolute", left: 225, top: 460, transform: `rotate(${Math.sin(t * 22) * 9 * ease(t, tb + 0.6, tb + 0.8)}deg)`, opacity: sp(t, tb + 0.6, 0.4) }}><Ic name="handset" size={90} color={C.orange} sw={1.8} /></div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "match", "durchflug"],
  MATCH: { 4: { icon: "bot", icon2: "lock", von: [905, 415, 220, C.orange], nach: [550, 480, 130, C.green] } },
  "das-telefon-klingelt": Klingelt, "das-muster": Muster, "drei-schritte": Schritte, "ki-stimmen": Stimmen, "das-codewort": Code, "wenn-es-passiert-ist": Passiert,
};
