// Studio-Stil (docs/videos-stil-studio.md): Telefon, Streichzeilen, Stimmen-Wellen, Gesprächsverlauf, Seitenkopf aus dem Labor.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Telefon, Welle, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil } from "../studio-r1.jsx";
import { Streich, Chip } from "../studio-r2b.jsx";
import bildSeite from "../img/studio/alltag-betrug-seite.png";

const Knopf = ({ x, y, s = 110, f, icon, druck = 0, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s / 2, background: f, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.14 * druck})`, boxShadow: `0 0 ${50 * druck + 10}px ${f}` }}>
    <div style={{ transform: `rotate(${rot}deg)` }}><Ic name={icon} size={s * 0.5} color="#000" sw={2} /></div>
  </div>
);

// ---------- 1 Drei Schritte
const Schritte = () => {
  const { t, cue, word } = useCues();
  const ta = word(0, "auf") + 0.2, t1 = cue(1);
  const tk = word(1, "unter einer Nummer"), t110 = word(1, "110");
  const druck = ease(t, ta - 0.15, ta) * (1 - ease(t, ta + 0.1, ta + 0.3));
  const aufgelegt = t > ta + 0.1;
  const ziff = Math.min(3, Math.floor(lin(t, t110 - 0.2, t110 + 0.9) * 3.99));
  const num = "0123 456 78 90".slice(0, Math.round(14 * lin(t, tk + 0.8, tk + 2.4)));
  return (
    <Buehne titel="Drei Schritte" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 560, s: 1.04 }, { t: t1 - 0.3, x: 1100, y: 560, s: 1.04, d: 1.4 }, { t: t110 - 0.5, x: 1400, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(t110 + 3, 1.4)]}
      fokus={[R(0.6, 110, 205, 546, 790, C.red), R(t1, 687, 205, 546, 790, C.blue), R(t110 - 0.3, 1264, 205, 546, 790, C.orange)]} dim={0.35}>
      <Karte x={110} y={205} w={546} h={790} f={C.red} ab={0.3}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 42, fontWeight: 900, color: C.red, display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 54, height: 54, borderRadius: 27, background: C.red, color: "#000", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>Auflegen</div>
        <Telefon x={96} y={110} w={354} h={560} f={C.red} ab={0.5}>
          <div style={{ position: "absolute", left: 0, top: 70, width: 336, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 600, color: C.mute }}>{aufgelegt ? "Anruf beendet" : "Verbunden"}</div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 12, color: aufgelegt ? C.mute : C.orange }}>Unbekannte Nummer</div>
          </div>
          <div style={{ position: "absolute", left: 88, top: 200, width: 160, height: 160, borderRadius: 80, background: "#2c2c2e", border: `4px solid ${aufgelegt ? C.line : C.orange}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100, fontWeight: 900, color: aufgelegt ? C.mute : C.orange }}>?</div>
          {!aufgelegt && <Welle x={36} y={390} w={264} h={80} n={16} f={C.orange} />}
          <Knopf x={113} y={415} s={110} f={aufgelegt ? "#48484a" : C.red} icon="handset" rot={135} druck={druck} />
        </Telefon>
        <Ton name="klick" at={ta} />
        <div style={{ position: "absolute", left: 30, top: 700, width: 486, fontSize: 36, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, ta + 0.5, 0.5) }}><Marker ab={ta + 0.6} bis={ta + 1.8} f={C.red}>Sofort. Nicht unhöflich.</Marker></div>
      </Karte>
      <Karte x={687} y={205} w={546} h={790} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 42, fontWeight: 900, color: C.blue, display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 54, height: 54, borderRadius: 27, background: C.blue, color: "#000", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>Selbst anrufen</div>
        <div style={{ position: "absolute", left: 30, top: 130, width: 486, height: 220, borderRadius: 30, background: "#101012", border: `3px solid ${C.blue}`, boxSizing: "border-box", padding: "26px 30px", opacity: 0.3 + 0.7 * sp(t, tk - 0.3, 0.5) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}><ZeichenSymbol name="user" size={70} color={C.blue} sw={1.6} ab={tk} /><div><div style={{ fontSize: 40, fontWeight: 800 }}>Enkel (Kontakt)</div><div style={{ fontSize: 28, color: C.mute, fontWeight: 600 }}>schon gespeichert</div></div></div>
          <div style={{ marginTop: 22, fontSize: 52, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: C.blue, whiteSpace: "pre" }}>{num}</div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 380, width: 486, fontSize: 38, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, tk + 1.2, 0.5) }}>unter einer Nummer, die Sie <Marker ab={tk + 1.6} bis={tk + 2.8} f={C.blue}>schon hatten</Marker></div>
        <div style={{ position: "absolute", left: 183, top: 560, transform: `rotate(${Math.sin(t * 22) * 9 * ease(t, tk + 2.2, tk + 2.5)}deg)`, opacity: sp(t, tk + 2.2, 0.4) }}><Ic name="handset" size={180} color={C.blue} sw={1.4} /></div>
      </Karte>
      <Karte x={1264} y={205} w={546} h={790} f={C.orange} ab={1.5}>
        <div style={{ position: "absolute", left: 30, top: 22, fontSize: 42, fontWeight: 900, color: C.orange, display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 54, height: 54, borderRadius: 27, background: C.orange, color: "#000", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>Verdacht</div>
        <div style={{ position: "absolute", left: 30, top: 130, width: 486, textAlign: "center", fontSize: 40, fontWeight: 700, color: C.mute, opacity: 0.4 + 0.6 * sp(t, t110 - 1.2, 0.5) }}>Bei Verdacht wählen Sie</div>
        <div style={{ position: "absolute", left: 30, top: 230, width: 486, display: "flex", justifyContent: "center", gap: 18 }}>
          {["1", "1", "0"].map((d, i) => (
            <div key={i} style={{ width: 130, height: 190, borderRadius: 30, background: i < ziff ? C.orange : "#1f1f23", border: `4px solid ${C.orange}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 130, fontWeight: 900, color: i < ziff ? "#000" : C.orange + "55", boxShadow: i < ziff ? `0 0 34px ${C.orange}` : "none" }}>{d}</div>
          ))}
        </div>
        {ziff > 0 && <Ton name="tick" at={t110} gain={0} />}
        <div style={{ position: "absolute", left: 183, top: 500 }}><ZeichenSymbol name="shield" size={180} color={C.orange} sw={1.3} ab={t110 + 0.8} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 30, top: 710, width: 486, textAlign: "center", fontSize: 46, fontWeight: 800, opacity: sp(t, t110 + 1.4, 0.5) }}>Polizei</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Nummer im Display
const Display = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const tf = word(0, "gefälscht");
  const mask = ease(t, tf - 0.2, tf + 0.6);
  return (
    <Buehne titel="Nummer im Display" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 580, s: 1.04 }, { t: tf + 1, x: 1200, y: 400, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 900, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 3, 1.4)]}
      fokus={[R(0.6, 110, 205, 420, 790, C.orange), R(tf + 1.0, 570, 205, 1240, 330, C.red), R(t1, 570, 560, 600, 435, C.red), R(t2, 1200, 560, 610, 435, C.orange)]} dim={0.35}>
      <Telefon x={110} y={205} w={420} h={790} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 0, top: 80, width: 402, textAlign: "center", fontSize: 32, fontWeight: 600, color: C.mute }}>Eingehender Anruf</div>
        <div style={{ position: "absolute", left: 100, top: 160, width: 200, height: 200, borderRadius: 100, background: "#2c2c2e", border: `4px solid ${mask > 0.5 ? C.red : C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, fontWeight: 900 }}>
          {mask > 0.5 ? <Ic name="eyeOff" size={110} color={C.red} sw={1.5} /> : <Ic name="user" size={110} color={C.green} sw={1.5} />}
        </div>
        <div style={{ position: "absolute", left: 0, top: 395, width: 402, textAlign: "center", fontSize: 46, fontWeight: 800 }}>{mask > 0.5 ? "gefälscht" : "Enkel Max"}</div>
        <div style={{ position: "absolute", left: 0, top: 460, width: 402, textAlign: "center", fontSize: 38, fontWeight: 700, color: mask > 0.5 ? C.red : C.mute, fontVariantNumeric: "tabular-nums" }}>0123 456 78 90</div>
        <div style={{ position: "absolute", left: 36, top: 560, width: 330, height: 90, borderRadius: 45, background: C.red + "28", border: `3px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 28, fontWeight: 800, color: C.red, opacity: mask }}><Ic name="alert" size={36} color={C.red} sw={2} />vorgetäuscht</div>
        <Knopf x={54} y={670} f={C.red} icon="handset" rot={135} />
        <Knopf x={238} y={670} f={C.green} icon="handset" />
      </Telefon>
      <Karte x={570} y={205} w={1240} h={330} f={C.red} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 40, fontWeight: 800, color: C.red }}>Nicht verwenden</div>
        <Streich x={36} y={100} w={1168} h={92} ab={1.6} weg={word(0, "weder die Wahlwiederholung") + 0.6} icon="repeat" t="Wahlwiederholung" size={42} />
        <Streich x={36} y={212} w={1168} h={92} ab={2.0} weg={word(0, "noch die Nummer") + 0.5} icon="phone" t="die Nummer, die der Anrufer nennt" size={42} />
      </Karte>
      <Karte x={570} y={560} w={600} h={435} f={C.red} ab={1.6}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 40, fontWeight: 800, color: C.red }}>Niemals geben</div>
        <div style={{ position: "absolute", left: 40, top: 110 }}><ZeichenSymbol name="banknote" size={180} color={C.text} sw={1.3} ab={t1 + 0.3} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 300, top: 110 }}><ZeichenSymbol name="package" size={180} color={C.text} sw={1.3} ab={t1 + 0.7} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 20, top: 150, width: 560, height: 8, borderRadius: 4, background: C.red, transform: "rotate(-14deg)", transformOrigin: "left", opacity: ease(t, t1 + 1.4, t1 + 1.8) }} />
        <div style={{ position: "absolute", left: 30, top: 330, width: 540, fontSize: 38, fontWeight: 800, opacity: sp(t, t1 + 1.2, 0.5) }}>Geld und Wertsachen: an Unbekannte nie</div>
      </Karte>
      <Karte x={1200} y={560} w={610} h={435} f={C.orange} ab={2.0}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 40, fontWeight: 800, color: C.orange }}>Das Muster</div>
        <div style={{ position: "absolute", left: 30, top: 100, width: 550, display: "flex", gap: 20 }}>
          {[["clock", "Druck", C.orange], ["alert", "Angst", C.red]].map(([ic, n, f], i) => (
            <div key={n} style={{ flex: 1, height: 190, borderRadius: 28, background: f + "20", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${1 + 0.04 * Math.sin(t * 7 + i * 2) * ease(t, t2 + 0.3, t2 + 0.6)})`, opacity: sp(t, t2 + 0.3 + i * 0.4, 0.4) }}>
              <ZeichenSymbol name={ic} size={84} color={f} sw={1.7} ab={t2 + 0.4 + i * 0.4} /><div style={{ fontSize: 46, fontWeight: 900, color: f }}>{n}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 30, top: 330, width: 550, fontSize: 40, fontWeight: 800, opacity: sp(t, t2 + 1.4, 0.5) }}>Noch <Zaehler von={30} bis={5} ab={t2 + 1.4} dauer={1.8} /> Minuten!</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 KI-Stimmen
const Stimmen = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tn = word(0, "nachbauen");
  const tb = word(0, "Bundesamt");
  const clip = Math.min(1, lin(t, 1.0, 3.0));
  const kopie = ease(t, tn, tn + 2.2);
  return (
    <Buehne titel="KI-Stimmen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 480, s: 1.04 }, { t: tn, x: 1200, y: 480, s: 1.04, d: 1.4 }, { t: tb, x: 700, y: 740, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1300, y: 740, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 760, 480, C.blue), R(tn, 1050, 205, 760, 480, C.orange), R(tb, 110, 715, 880, 280, C.red), R(t1, 1020, 715, 790, 280, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={760} h={480} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 34, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="mic" size={56} color={C.blue} sw={1.8} ab={0.5} />Kurze Aufnahme</div>
        <Welle x={40} y={140} w={680} h={190} n={44} f={C.blue} teil={clip} seed={0} />
        <div style={{ position: "absolute", left: 34, top: 380, fontSize: 36, fontWeight: 700, color: C.mute }}><Zaehler von={0} bis={3} ab={1.0} dauer={2} /> Sekunden genügen</div>
      </Karte>
      <div style={{ position: "absolute", left: 880, top: 360 }}><Kreis flow s={160} f={C.orange} icon="bot" ab={1.0} glow={24} /></div>
      <Pfeil x1={800} y1={460} x2={880} y2={440} ab={tn - 0.2} f={C.orange} sw={8} dauer={0.4} />
      <Karte x={1050} y={205} w={760} h={480} f={C.orange} ab={1.0}>
        <div style={{ position: "absolute", left: 34, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="speaker" size={56} color={C.orange} sw={1.8} ab={tn + 0.2} />Nachgebaute Stimme</div>
        <Welle x={40} y={140} w={680} h={190} n={44} f={C.orange} teil={kopie} seed={0} />
        <div style={{ position: "absolute", left: 34, top: 380, fontSize: 36, fontWeight: 700, color: C.orange, opacity: sp(t, tn + 2.3, 0.5) }}>klingt wie eine bekannte Person</div>
      </Karte>
      <Karte x={110} y={715} w={880} h={280} f={C.red} ab={1.4}>
        <div style={{ position: "absolute", left: 34, top: 28 }}><ZeichenSymbol name="badge" size={120} color={C.red} sw={1.5} ab={tb} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 190, top: 34, width: 650, fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>Das Bundesamt für Sicherheit in der Informationstechnik <span style={{ color: C.red }}>warnt</span></div>
        <div style={{ position: "absolute", left: 190, top: 190, fontSize: 32, fontWeight: 600, color: C.mute }}>vor Anrufen mit nachgebauten Stimmen</div>
      </Karte>
      <Karte x={1020} y={715} w={790} h={280} f={C.green} ab={1.8}>
        <div style={{ position: "absolute", left: 34, top: 28, fontSize: 40, fontWeight: 800, opacity: 0.35 + 0.65 * sp(t, t1, 0.5) }}><Marker ab={t1 + 0.2} bis={t1 + 1.4} f={C.orange}>Eine bekannte Stimme beweist nichts.</Marker></div>
        <div style={{ position: "absolute", left: 34, top: 130, display: "flex", alignItems: "center", gap: 22, opacity: sp(t, t1 + 2.0, 0.5) }}>
          <ZeichenSymbol name="handset" size={90} color={C.green} sw={1.7} ab={t1 + 2.0} />
          <div style={{ fontSize: 42, fontWeight: 800, color: C.green }}>Der Rückruf klärt es</div>
          <ZeichenSymbol name="check" size={80} color={C.green} sw={2.8} ab={t1 + 2.9} dauer={0.5} />
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Das Codewort
const Code = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tp = word(0, "persönlich");
  const P = [[240, 300], [100, 470], [380, 470], [160, 640], [330, 640]];
  const msgs = [
    { wer: "ki", text: "Hallo Oma, ich hatte einen Unfall! Ich brauche sofort Geld.", ab: t1 - 0.6, denk: 0.4, bis: t1 + 1.2, blase: true },
    { wer: "du", text: "Wie lautet unser Codewort?", ab: t1 + 1.4, cps: 24 },
    { wer: "ki", text: "Äh ... das weiß ich gerade nicht.", ab: t1 + 2.9, denk: 0.4, bis: t1 + 3.6, blase: true },
  ];
  const wort = "Gummistiefel";
  return (
    <Buehne titel="Das Codewort" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 560, s: 1.04 }, { t: t1 - 0.8, x: 1360, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 6.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 830, 790, C.green), R(t1 - 0.6, 980, 205, 830, 790, C.red)]} dim={0.35}>
      <Karte x={110} y={205} w={830} h={790} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 26, fontSize: 42, fontWeight: 800, color: C.green }}>In der Familie</div>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 830, height: 790 }}>
          {P.map(([x, y], i) => P.slice(i + 1).map(([x2, y2], j) => <line key={i + "_" + j} x1={x + 150} y1={y - 150} x2={lerp(x + 150, x2 + 150, ease(t, 1.0 + i * 0.25, 1.8 + i * 0.25))} y2={lerp(y - 150, y2 - 150, ease(t, 1.0 + i * 0.25, 1.8 + i * 0.25))} stroke={C.green} strokeWidth={4} opacity={0.5} />))}
        </svg>
        {P.map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x + 150 - 45, top: y - 150 - 45 + 40, width: 90, height: 90, borderRadius: 45, background: "#101012", border: `4px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, 0.6 + i * 0.2, 0.4) }}><Ic name="user" size={52} color={C.green} sw={1.8} /></div>)}
        <div style={{ position: "absolute", left: 365 - 30, top: 130, opacity: sp(t, 1.4, 0.5) }}><Ic name="lock" size={70} color={C.green} sw={1.8} /></div>
        <div style={{ position: "absolute", left: 36, top: 560, width: 760, height: 150, borderRadius: 34, background: C.green + "20", border: `3px solid ${C.green}`, boxSizing: "border-box", padding: "20px 30px", opacity: sp(t, tp - 0.6, 0.5) }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: C.mute }}>Unser Codewort (nur zum Beispiel)</div>
          <div style={{ fontSize: 56, fontWeight: 900, marginTop: 6, fontFamily: "ui-monospace, Menlo, monospace" }}>{wort.slice(0, Math.round(wort.length * lin(t, tp, tp + 1.2)))}</div>
        </div>
        <div style={{ position: "absolute", left: 36, top: 725, fontSize: 32, fontWeight: 700, color: C.green, opacity: sp(t, tp + 1.4, 0.5) }}>nicht im Internet, persönlich weitergesagt</div>
      </Karte>
      <ChatFenster x={980} y={205} w={830} h={640} titel="Anruf in Not" icon="handset" msgs={msgs} size={36} eingabe={false} f={C.red} fk={C.red} ab={1.0} rollen={{ ki: { f: C.red, icon: "alert" }, du: { f: C.blue } }} />
      <Karte x={980} y={870} w={830} h={125} f={C.red} ab={t1 + 3.6} r={26}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 22 }}>
          <ZeichenSymbol name="x" size={76} color={C.red} sw={2.8} ab={t1 + 3.8} dauer={0.5} />
          <div style={{ fontSize: 46, fontWeight: 800 }}><Marker ab={t1 + 4.0} bis={t1 + 5.0} f={C.red}>Das ist nicht die Person.</Marker></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Wenn es passiert ist
const Passiert = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tp = word(0, "Polizei");
  const Z = [["clock", "Uhrzeit", "14:05 Uhr"], ["phone", "Nummer im Display", "0123 456 78 90"], ["message", "Was wurde gesagt?", "Unfall, Geld, nichts weitersagen"]];
  return (
    <Buehne titel="Wenn es passiert ist" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 560, s: 1.04 }, { t: tp, x: 600, y: 700, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1350, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3.8, 1.4)]}
      fokus={[R(0.6, 110, 205, 800, 280, C.blue), R(word(0, "Informieren") - 0.2, 110, 510, 800, 485, C.blue), R(t1, 960, 205, 850, 520, C.blue), R(t1 + 2, 960, 750, 850, 245, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={800} h={280} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="heart" size={130} color={C.blue} sw={1.5} ab={0.5} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 200, top: 40, width: 560, fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>Schämen Sie sich <Marker ab={word(0, "nicht") - 0.2} bis={word(0, "nicht") + 0.8} f={C.blue}>nicht</Marker></div>
        <div style={{ position: "absolute", left: 200, top: 190, fontSize: 34, fontWeight: 600, color: C.mute, opacity: sp(t, 1.8, 0.5) }}>Das passiert vielen.</div>
      </Karte>
      <Karte x={110} y={510} w={800} h={485} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.blue, display: "flex", alignItems: "center", gap: 14 }}><Ic name="shield" size={50} color={C.blue} sw={1.8} />Polizei: Anzeige erstatten</div>
        {Z.map(([ic, n, v], i) => {
          const at = tp - 0.5 + i * 1.0;
          const txt = v.slice(0, Math.round(v.length * lin(t, at, at + 0.8)));
          return (
            <div key={n} style={{ position: "absolute", left: 30, top: 100 + i * 112, width: 740, height: 100, borderRadius: 24, background: "#f3e6b3", color: "#1c1c1e", boxSizing: "border-box", padding: "12px 28px", opacity: sp(t, at - 0.2, 0.4), transform: `rotate(${(i - 1) * 0.8}deg)` }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#6b5d2b" }}>{n}</div>
              <div style={{ fontSize: 36, fontWeight: 800, whiteSpace: "nowrap" }}>{txt}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 36, top: 436, fontSize: 30, fontWeight: 600, color: C.mute, opacity: sp(t, tp + 2.6, 0.4) }}>Notieren Sie, was Sie wissen.</div>
      </Karte>
      <Bild x={960} y={205} w={850} h={520} src={bildSeite} ratio={1800 / 1120} ab={1.4} fx={0.0} fy={0.0} f={C.blue} tag="Das Labor: Falscher Anruf" />
      <Karte x={960} y={750} w={850} h={245} f={C.green} ab={2.0}>
        <div style={{ position: "absolute", left: 34, top: 24, fontSize: 40, fontWeight: 800, color: C.green }}>Die ganze Seite heißt „Falscher Anruf“</div>
        <Chip x={34} y={110} w={380} ab={t1 + 2.4} f={C.green} icon="check" t="Quiz" size={38} />
        <Chip x={440} y={110} w={380} ab={t1 + 2.8} f={C.blue} icon="book" t="Quellen" size={38} />
        <div style={{ position: "absolute", left: 34, top: 200, fontSize: 28, fontWeight: 600, color: C.mute }}>Dazu: die Kurzfassung „Betrug erkennen“</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "drei-schritte": Schritte, "nummer-im-display": Display, "ki-stimmen": Stimmen, "das-codewort": Code, "wenn-es-passiert-ist": Passiert,
};
