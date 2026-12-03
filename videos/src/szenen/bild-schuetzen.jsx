// Studio-Stil (docs/videos-stil-studio.md): ein KI-Bild (Higgsfield, erfundene Personen), daraus Freistellung, Maske, Mosaik.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Etikett, Bildkarte, Pfeil, R, NEUTRAL } from "../studio-r2a.jsx";
import gruppe from "../img/studio/bild-schuetzen-gruppe.jpg";
import frei from "../img/studio/bild-schuetzen-freigestellt.webp";
import maske from "../img/studio/bild-schuetzen-maske.jpg";
import mosaik2 from "../img/studio/bild-schuetzen-zwei-mosaik.jpg";
import knoepfe from "../img/studio/bild-schuetzen-knoepfe.png";
import gOrig from "../img/studio/bild-schuetzen-gesicht-original.jpg";
import gMosaik from "../img/studio/bild-schuetzen-gesicht-mosaik.jpg";
import gWeich from "../img/studio/bild-schuetzen-gesicht-weich.jpg";
import gBalken from "../img/studio/bild-schuetzen-gesicht-balken.jpg";

const W = 1600, H = 895;
const GES = [[225, 100, 250, 300], [672, 85, 240, 300], [1300, 105, 200, 250]];
// Zusatzbild in Bildkoordinaten über das Foto legen
const Lage = ({ src, a = 1, L, T, s, style }) => a <= 0.001 ? null : <img src={src} style={{ position: "absolute", left: L, top: T, width: W * s, height: H * s, maxWidth: "none", opacity: a, ...style }} />;

// ---------- 1 Zwei Aufgaben
const Zwei = () => {
  const { t, cue, word, end } = useCues();
  const a1 = ease(t, word(0, "freistellen") + 0.2, word(0, "freistellen") + 1.4);
  const a2 = ease(t, word(0, "Gesichter") + 0.2, word(0, "Gesichter") + 1.4);
  return (
    <Buehne titel="Zwei Aufgaben" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 540, s: 1.02 }, { t: cue(1) - 0.2, x: 960, y: 700, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 840, 400, C.blue), R(word(0, "freistellen") - 0.1, 110, 215, 840, 400, C.blue), R(word(0, "Gesichter") - 0.1, 970, 215, 840, 400, C.orange), R(cue(1), 110, 735, 760, 233, C.blue), R(cue(2) - 0.1, 910, 865, 900, 110, C.green)]} dim={0.35}>
      <Bildkarte src={gruppe} W={W} H={H} x={110} y={215} w={840} h={400} ab={0.2} f={C.blue} kiBild fy={0.3}>
        {({ s, L, T }) => (
          <>
            <div style={{ position: "absolute", inset: 0, background: "#2a6df4", opacity: a1 }} />
            <Lage src={frei} a={a1} L={L} T={T} s={s} />
          </>
        )}
      </Bildkarte>
      <Bildkarte src={gruppe} W={W} H={H} x={970} y={215} w={840} h={400} ab={0.5} f={C.orange} kiBild fy={0.3}>
        {({ s, L, T }) => <Lage src={mosaik2} a={a2} L={L} T={T} s={s} />}
      </Bildkarte>
      <Etikett x={110} y={635} w={840} h={85} ab={word(0, "freistellen") - 0.2} f={C.blue} icon="scissors" t="Person freistellen" size={38} />
      <Etikett x={970} y={635} w={840} h={85} ab={word(0, "Gesichter") - 0.2} f={C.orange} icon="eyeOff" t="Gesichter unkenntlich machen" size={38} />
      <Bildkarte src={knoepfe} W={1696} H={520} x={110} y={745} w={760} h={233} ab={cue(1) - 0.5} f={C.blue} r={20} />
      <Etikett x={910} y={745} w={900} h={105} ab={cue(1)} f={C.blue} icon="image" t="Beides am selben Bild" size={42} />
      <Etikett x={910} y={870} w={900} h={105} ab={cue(2)} f={C.green} icon="play" t="Beides probierst du selbst aus" size={40} />
    </Buehne>
  );
};

// ---------- 2 Die Maske
const Maske = () => {
  const { t, cue, word, end } = useCues();
  const m = ease(t, word(0, "Maske") - 0.1, word(0, "Maske") + 1.4);
  const luppe = sp(t, word(1, "dazwischen"), 0.8);
  const F = [["eye", "Glas", word(2, "Glas")], ["user", "Haare", word(2, "Haare")], ["sliders", "Ähnliche Farben", word(2, "ähnliche")]];
  return (
    <Buehne titel="Die Maske" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1200, y: 600, s: 1.03, d: 1.4 }, { t: cue(2) - 0.2, x: 1200, y: 700, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 504, C.blue), R(word(0, "Weiß") - 0.1, 110, 750, 900, 100, C.green), R(word(1, "dazwischen") - 0.3, 1060, 215, 750, 504, C.orange), ...F.map((f, i) => R(f[2] - 0.1, 1060 + i * 255, 745, 240, 250, C.red))]} dim={0.3}>
      <Bildkarte src={gruppe} W={W} H={H} x={110} y={215} w={900} h={504} ab={0.2} f={C.blue} kiBild>
        {({ s, L, T }) => <Lage src={maske} a={m} L={L} T={T} s={s} />}
      </Bildkarte>
      <Karte x={110} y={750} w={900} h={245} f={C.blue} ab={word(0, "Maske") + 0.3}>
        <div style={{ position: "absolute", left: 36, top: 24, width: 828, height: 56, borderRadius: 14, background: "linear-gradient(90deg, #000, #fff)", border: `3px solid ${C.mute}`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 36, top: 92, fontSize: 34, fontWeight: 800, color: C.mute, opacity: sp(t, word(0, "Schwarz") - 0.1, 0.5) }}>0  Schwarz: Hintergrund</div>
        <div style={{ position: "absolute", right: 36, top: 92, fontSize: 34, fontWeight: 800, opacity: sp(t, word(0, "Weiß") - 0.1, 0.5) }}>255  Weiß: Person</div>
        <div style={{ position: "absolute", left: 36, top: 160, width: 828, fontSize: 40, fontWeight: 800, opacity: sp(t, word(1, "dazwischen") - 0.3, 0.5) }}>
          <Marker ab={word(1, "dazwischen")} bis={word(1, "dazwischen") + 1.2} f={C.orange}>Alles dazwischen ist eine Schätzung</Marker>
        </div>
      </Karte>
      <Bildkarte src={maske} W={960} H={537} x={1060} y={215} w={750} h={504} ab={word(0, "Maske") + 0.4} f={C.orange} zoom={5.4} fx={0.075} fy={0.3}>
        {() => <div style={{ position: "absolute", left: 24, top: 20, fontSize: 34, fontWeight: 800, background: "#000000cc", border: `2px solid ${C.orange}`, color: C.orange, borderRadius: 12, padding: "2px 16px", opacity: luppe }}>Rand vergrößert: franst aus</div>}
      </Bildkarte>
      {F.map(([ic, name, at], i) => (
        <Karte key={name} x={1060 + i * 255} y={745} w={240} h={250} f={C.red} ab={at - 0.3} r={26}>
          <div style={{ position: "absolute", left: 0, top: 26, width: 240, display: "flex", justifyContent: "center" }}><ZeichenSymbol name={ic} size={92} color={C.red} sw={1.6} ab={at} /></div>
          <div style={{ position: "absolute", left: 0, top: 140, width: 240, textAlign: "center", fontSize: name.length > 8 ? 36 : 46, fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
        </Karte>
      ))}
    </Buehne>
  );
};

// ---------- 3 Gesichter finden
const Finden = () => {
  const { t, cue, word, end } = useCues();
  const a2 = ease(t, word(0, "verdeckt") - 0.1, word(0, "verdeckt") + 1.0);
  const tf = word(0, "findet") + 0.2;
  const rot = sp(t, word(1, "nicht") - 0.1, 0.6);
  return (
    <Buehne titel="Gesichter finden" f={C.green}
      kamera={[{ t: 0, x: 600, y: 560, s: 1.03 }, { t: cue(1) - 0.3, x: 1300, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 1000, 560, C.green), R(tf, 1160, 215, 650, 170, C.blue), R(word(0, "verdeckt") - 0.1, 1160, 405, 650, 170, C.green), R(word(1, "nicht") - 0.1, 1160, 595, 650, 190, C.red), R(word(1, "Prüfe") - 0.1, 1160, 805, 650, 190, C.orange)]} dim={0.3}>
      <Bildkarte src={gruppe} W={W} H={H} x={110} y={215} w={1000} h={560} ab={0.2} f={C.green} kiBild>
        {({ s, m, L, T }) => (
          <>
            <Lage src={mosaik2} a={a2} L={L} T={T} s={s} />
            {GES.map(([x, y, w, h], i) => {
              const [px, py] = m(x, y);
              const gefunden = i < 2;
              const a = gefunden ? sp(t, tf + i * 0.6, 0.5) : rot;
              return (
                <div key={i} style={{ position: "absolute", left: px, top: py, width: w * s, height: h * s, border: `${gefunden ? 6 : 6}px ${gefunden ? "solid" : "dashed"} ${gefunden ? C.green : C.red}`, borderRadius: 10, boxSizing: "border-box", opacity: a, boxShadow: `0 0 20px ${gefunden ? C.green : C.red}` }}>
                  <div style={{ position: "absolute", ...(i === 2 ? { right: -4 } : { left: -4 }), top: -44, whiteSpace: "nowrap", fontSize: 28, fontWeight: 700, color: "#fff", background: gefunden ? C.green : C.red, borderRadius: 6, padding: "1px 12px" }}>{gefunden ? "Gesicht" : "nicht gefunden"}</div>
                </div>
              );
            })}
          </>
        )}
      </Bildkarte>
      <Karte x={110} y={800} w={1000} h={195} f={C.red} ab={word(1, "nicht") - 0.3}>
        <div style={{ position: "absolute", left: 40, top: 30, display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ fontSize: 110, fontWeight: 800, color: C.red, lineHeight: 1 }}><Zaehler von={0} bis={2} ab={word(1, "nicht")} dauer={0.6} /> von 3</div>
          <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.2 }}>Gesichtern<br />sind verdeckt</div>
        </div>
      </Karte>
      <Etikett x={1160} y={215} w={650} h={170} ab={tf - 0.2} f={C.blue} icon="scan" t="1  Gesichter finden" size={44} />
      <Etikett x={1160} y={405} w={650} h={170} ab={word(0, "verdeckt") - 0.2} f={C.green} icon="eyeOff" t="2  Gefundene verdecken" size={44} />
      <Etikett x={1160} y={595} w={650} h={190} ab={word(1, "nicht") - 0.2} f={C.red} icon="alert" t="Was er nicht findet, bleibt sichtbar" size={42} />
      <Etikett x={1160} y={805} w={650} h={190} ab={word(1, "Prüfe") - 0.2} f={C.orange} icon="eye" t="Prüfe das Ergebnis selbst" size={44} />
    </Buehne>
  );
};

// ---------- 4 Mosaik schützt weniger
const Mosaik = () => {
  const { t, cue, word, end } = useCues();
  const K = [["Original", gOrig, 0.3, C.mute], ["Mosaik", gMosaik, word(0, "Mosaik") - 0.2, C.orange], ["Weichzeichner", gWeich, word(0, "Weichzeichner") - 0.2, C.orange], ["Deckender Balken", gBalken, word(1, "Balken") - 0.4, C.green]];
  const scan = ((t - word(0, "Programm")) * 0.8) % 1;
  return (
    <Buehne titel="Mosaik schützt weniger" f={C.orange}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: word(0, "Programm") - 0.3, x: 960, y: 640, s: 1.03, d: 1.3 }]}
      fokus={[R(word(0, "Mosaik") - 0.1, 513, 215, 400, 560, C.orange), R(word(0, "Auge") - 0.1, 110, 800, 560, 195, C.green), R(word(0, "Programm") - 0.1, 700, 800, 560, 195, C.orange), R(word(1, "Balken") - 0.2, 1346, 215, 400, 560, C.green), R(cue(1), 1290, 800, 520, 195, C.green)]} dim={0.3}>
      {K.map(([name, src, at, f], i) => {
        const x = 110 + i * 433;
        const prog = i === 1 || i === 2;
        return (
          <React.Fragment key={name}>
            <Bildkarte src={src} W={600} H={706} x={x} y={215} w={400} h={470} ab={at} f={f} kiBild={i === 0}>
              {() => prog && t > word(0, "Programm") ? (
                <>
                  <div style={{ position: "absolute", left: 64, top: 36, width: 270, height: 350, borderRadius: "50%", border: `5px dashed ${C.orange}`, opacity: 0.9, boxSizing: "border-box" }} />
                  <div style={{ position: "absolute", left: 0, top: 470 * scan - 3, width: 400, height: 6, background: C.orange, boxShadow: `0 0 24px ${C.orange}` }} />
                </>
              ) : null}
            </Bildkarte>
            <Karte x={x} y={695} w={400} h={80} f={f} ab={at + 0.1} r={22}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800 }}>{name}</div>
            </Karte>
          </React.Fragment>
        );
      })}
      <Etikett x={110} y={800} w={560} h={195} ab={word(0, "Auge") - 0.3} f={C.green} icon="eye" t="Für dein Auge versteckt" size={40} />
      <Etikett x={700} y={800} w={560} h={195} ab={word(0, "Programm") - 0.3} f={C.orange} icon="scan" t="Für ein Programm bleibt oft etwas übrig" size={36} />
      <Karte x={1290} y={800} w={520} h={195} f={C.green} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 0, width: 470, height: 195, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={cue(1) + 0.2} bis={cue(1) + 2.0} f={C.green}>Sicher ist, was nicht mehr im Bild steht</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Recht am eigenen Bild
const Recht = () => {
  const { t, cue, word, end } = useCues();
  const tE = word(0, "eingewilligt");
  const gate = ease(t, tE, tE + 0.8);
  return (
    <Buehne titel="Recht am eigenen Bild" f={C.green}
      kamera={[{ t: 0, x: 560, y: 560, s: 1.03 }, { t: word(0, "Minderjährigen") - 0.3, x: 1260, y: 560, s: 1.03, d: 1.4 }, { t: cue(1) - 0.2, x: 960, y: 660, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 504, C.green), R(word(0, "nur") - 0.1, 1060, 215, 750, 300, C.blue), R(word(0, "Minderjährigen") - 0.2, 1060, 545, 750, 175, C.orange), R(word(1, "Verpixeln") - 0.1, 110, 750, 900, 245, C.red), R(word(1, "Frag erst") - 0.2, 1060, 750, 750, 245, C.green)]} dim={0.3}>
      <Bildkarte src={gruppe} W={W} H={H} x={110} y={215} w={900} h={504} ab={0.2} f={C.green} kiBild>
        {({ s, m }) => GES.map(([x, y, w], i) => {
          const [px, py] = m(x + w - 20, y - 10);
          const at = tE + i * 0.45;
          return <div key={i} style={{ position: "absolute", left: px - 36, top: py - 36, opacity: sp(t, at, 0.4) }}><ZeichenSymbol name="check" size={72} color={C.green} sw={3} ab={at} dauer={0.5} style={{ background: "#000000bb", borderRadius: 36, padding: 10, boxSizing: "content-box" }} /></div>;
        })}
      </Bildkarte>
      <Karte x={1060} y={215} w={750} h={300} f={C.blue} ab={0.7}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 38, fontWeight: 800, color: C.blue }}>Ins Netz stellen</div>
        <div style={{ position: "absolute", left: 30, top: 110, display: "flex", alignItems: "center", gap: 20 }}>
          <Kreis flow s={130} f={C.blue} icon="camera" ab={1.0} glow={0} />
          <svg width={80} height={30}><path d="M 4 15 H 68 M 52 4 L 72 15 L 52 26" stroke={C.mute} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ width: 150, height: 150, borderRadius: 26, border: `5px solid ${gate > 0.5 ? C.green : C.red}`, background: (gate > 0.5 ? C.green : C.red) + "26", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Ic name={gate > 0.5 ? "check" : "lock"} size={64} color={gate > 0.5 ? C.green : C.red} sw={2.4} />
            <div style={{ fontSize: 24, fontWeight: 800, color: gate > 0.5 ? C.green : C.red }}>Einwilligung</div>
          </div>
          <svg width={80} height={30}><path d="M 4 15 H 68 M 52 4 L 72 15 L 52 26" stroke={gate > 0.5 ? C.mute : "#48484a"} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Kreis flow s={130} f={gate > 0.5 ? C.green : C.mute} icon="globe" ab={1.5} glow={0} />
        </div>
      </Karte>
      <Etikett x={1060} y={545} w={750} h={175} ab={word(0, "Minderjährigen") - 0.3} f={C.orange} icon="users" t="Bei Minderjährigen: die Sorgeberechtigten" size={38} />
      <Karte x={110} y={750} w={900} h={245} f={C.red} ab={word(1, "Verpixeln") - 0.3}>
        <div style={{ position: "absolute", left: 36, top: 36, width: 150, height: 176, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.orange}` }}><img src={gMosaik} style={{ width: 150, height: 176 }} /></div>
        <div style={{ position: "absolute", left: 215, top: 60, fontSize: 130, fontWeight: 800, color: C.red, lineHeight: 1 }}>≠</div>
        <div style={{ position: "absolute", left: 340, top: 50, display: "flex", alignItems: "center", gap: 18 }}>
          <ZeichenSymbol name="check" size={92} color={C.green} sw={2.4} ab={word(1, "Verpixeln") + 0.6} />
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.1 }}>Einwilligung</div>
        </div>
        <div style={{ position: "absolute", left: 340, top: 160, width: 530, fontSize: 36, fontWeight: 600, color: C.mute }}>Verpixeln ersetzt sie nicht.</div>
      </Karte>
      <Karte x={1060} y={750} w={750} h={245} f={C.green} ab={word(1, "Frag erst") - 0.5}>
        <div style={{ position: "absolute", left: 36, top: 34, fontSize: 96, fontWeight: 800, color: C.green, letterSpacing: -2 }}>
          <Marker ab={word(1, "Frag erst")} bis={word(1, "Frag erst") + 1.0} f={C.green}>Frag erst.</Marker>
        </div>
        <div style={{ position: "absolute", left: 36, top: 170, fontSize: 32, fontWeight: 600, color: C.mute, opacity: sp(t, word(1, "Rechtsberatung") - 0.3, 0.5) }}>Das ist keine Rechtsberatung.</div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "zwei-aufgaben": Zwei, "die-maske": Maske, "gesichter-finden": Finden, "mosaik-schuetzt-weniger": Mosaik, "recht-am-eigenen-bild": Recht,
};
