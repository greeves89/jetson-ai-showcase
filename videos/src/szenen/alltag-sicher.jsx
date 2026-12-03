// Studio-Stil (docs/videos-stil-studio.md): Kurzfassung Datenschutz im Labor mit echter Seitengrafik, Eingabefeld, Dialogen und Browser.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Fenster, Streich } from "../studio-r3a.jsx";
import raster from "../img/studio/alltag-sicher-raster.png";

const Knopf = ({ x, y, w, h = 76, t: text, f = C.blue, druck = 0, size = 34, aus = false }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: aus ? "#2c2c2e" : f, color: aus ? C.text : "#000", fontSize: size, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.1 * druck})`, boxShadow: druck > 0 ? `0 0 ${40 * druck}px ${f}` : "none" }}>{text}</div>
);

// ---------- 1 Was das Labor tut
const Tut = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = [["user", "Kein Konto", word(0, "Konto")], ["image", "Keine Kamerabilder", word(0, "Kamerabilder")], ["mic", "Keine Aufnahmen", word(0, "Aufnahmen")]];
  const drain = 1 - ease(t, cue(1) + 1.2, cue(1) + 4.2);
  return (
    <Buehne titel="Was das Labor tut" f={C.blue}
      kamera={[NEUTRAL(0), { t: cue(1) - 0.2, x: 960, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.3, 110, 215, 1700, 258, C.blue), ...B.map((b, i) => R(b[2] - 0.1, 110 + i * 580, 500, 540, 260, C.red)), R(cue(1), 110, 790, 830, 205, C.orange), R(cue(2), 980, 790, 830, 205, C.green)]} dim={0.4}>
      <Bild x={110} y={215} w={1700} h={258} src={raster} ab={0.2} fit="fill" zoom={[1, 1]} />
      {B.map(([ic, n, at], i) => (
        <React.Fragment key={n}>
          <Kachel x={110 + i * 580} y={500} w={540} h={260} ab={at - 0.2} f={C.blue} icon={ic} t={n} size={44} sub="wird nicht verlangt" />
          <Streich x={110 + i * 580 + 36} y={520} w={110} h={110} ab={at + 0.5} f={C.red} sw={9} />
        </React.Fragment>
      ))}
      <Karte x={110} y={790} w={830} h={205} f={C.orange} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="clock" size={64} color={C.orange} ab={cue(1)} />Texte verfallen nach 30 Minuten Ruhe</div>
        <div style={{ position: "absolute", left: 30, top: 118, width: 770, height: 30, borderRadius: 15, background: "#2c2c2e" }}>
          <div style={{ width: 770 * drain, height: 30, borderRadius: 15, background: C.orange }} />
        </div>
        <div style={{ position: "absolute", left: 30, top: 158, fontSize: 30, color: C.mute, fontWeight: 600 }}>Arbeitsspeicher: <Zaehler von={30} bis={0} ab={cue(1) + 1.2} dauer={3} fmt={(v) => v + " Min"} /></div>
      </Karte>
      <Karte x={980} y={790} w={830} h={205} f={C.green} ab={cue(2) - 0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green }}><ZeichenSymbol name="heart" size={64} color={C.green} ab={cue(2)} />Lernangebot</div>
        <div style={{ position: "absolute", left: 30, top: 110, display: "flex", gap: 40, fontSize: 56, fontWeight: 900 }}>
          <span><Zaehler von={99} bis={0} ab={cue(2) + 0.4} dauer={1.2} fmt={(v) => v + " €"} /></span>
          <span style={{ fontSize: 34, alignSelf: "center", color: C.mute, fontWeight: 600 }}>ohne Bezahlung und ohne Werbung</span>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Was Sie nirgends eintippen
const Eintippen = () => {
  const { t, cue, word, end, dur } = useCues();
  const Z = [["Passwort: Sommer2026", "Passwörter", "lock"], ["PIN: 4711", "PINs", "key"], ["Konto: DE00 1234 5678", "Kontodaten", "card"], ["Diagnose: Diabetes", "Gesundheitsdaten", "heart"]];
  const sperr = (i) => word(0, Z[i][1].slice(0, 5)) + 0.9;
  return (
    <Buehne titel="Was Sie nirgends eintippen" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 740, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 1150, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...Z.map((z, i) => R(word(0, z[1].slice(0, 5)) - 0.1, 140, 305 + i * 160, 940, 130, C.red)), R(cue(1), 1170, 205, 640, 380, C.green), R(cue(2), 1170, 615, 640, 380, C.orange)]} dim={0.4}>
      <Fenster x={110} y={205} w={1000} h={790} titel="Chatbot-Eingabefeld" icon="message" f={C.red} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 30, fontWeight: 700, color: C.mute }}>Nachricht schreiben</div>
      </Fenster>
      {Z.map(([tx, n, ic], i) => {
        const at = word(0, n.slice(0, 5)) - 0.2;
        return (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 140, top: 305 + i * 160, width: 940, height: 130, borderRadius: 26, background: "#1f1f23", border: `3px solid ${sp(t, sperr(i), 0.3) > 0.5 ? C.red : "#3a3a3c"}`, boxSizing: "border-box", opacity: sp(t, at, 0.4) }} />
            <div style={{ position: "absolute", left: 170, top: 336 + i * 160, opacity: sp(t, at, 0.4) }}><Ic name={ic} size={64} color={C.red} sw={1.7} /></div>
            <Tipp ab={at + 0.1} cps={22} text={tx} x={265} y={338 + i * 160} w={760} size={46} mono f={C.red} ende={at + 0.1 + tx.length / 22 + 0.2} />
            <Streich x={160} y={370 + i * 160} w={890} ab={sperr(i)} f={C.red} sw={8} />
            <div style={{ position: "absolute", left: 880, top: 310 + i * 160, opacity: sp(t, sperr(i) + 0.2, 0.3) }}><ZeichenSymbol name="x" size={56} color={C.red} sw={2.8} ab={sperr(i) + 0.2} dauer={0.4} /></div>
          </React.Fragment>
        );
      })}
      <Karte x={1170} y={205} w={640} h={380} f={C.green} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 32, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800, color: C.green }}><ZeichenSymbol name="sparkles" size={64} color={C.green} ab={cue(1)} />Im Labor genügen</div>
        <div style={{ position: "absolute", left: 32, top: 120, fontSize: 46, fontWeight: 800, color: C.text }}>erfundene Beispiele</div>
        <Tipp ab={cue(1) + 0.8} cps={26} text="Familie Muster aus Musterstadt" x={32} y={220} w={580} size={36} f={C.green} lines={2} ende={cue(1) + 3} />
        <div style={{ position: "absolute", left: 32, top: 290, opacity: sp(t, cue(1) + 2.4, 0.5) }}><ZeichenSymbol name="check" size={64} color={C.green} sw={2.6} ab={cue(1) + 2.4} dauer={0.5} /></div>
      </Karte>
      <Karte x={1170} y={615} w={640} h={380} f={C.orange} ab={cue(2) - 0.2}>
        <div style={{ position: "absolute", left: 32, top: 24, fontSize: 40, fontWeight: 800, color: C.orange }}>Gilt für jeden Chatbot</div>
        {[0, 1, 2, 3].map((k) => {
          const at = cue(2) + 0.3 + k * 0.35;
          return <div key={k} style={{ position: "absolute", left: 40 + (k % 2) * 290, top: 110 + Math.floor(k / 2) * 125, width: 260, height: 100, borderRadius: 50, background: "#2c2c2e", border: `3px solid ${[C.blue, C.orange, C.green, C.red][k]}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 32, fontWeight: 700, opacity: sp(t, at, 0.4), transform: `scale(${0.8 + 0.2 * sp(t, at, 0.4)})` }}><Ic name="bot" size={46} color={[C.blue, C.orange, C.green, C.red][k]} sw={1.8} />Chatbot {k + 1}</div>;
        })}
        <div style={{ position: "absolute", left: 32, top: 335, fontSize: 30, fontWeight: 600, color: C.mute }}>nicht nur dieses Labor</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Bei anderen Diensten
const Andere = () => {
  const { t, cue, word, end, dur } = useCues();
  const L = [
    ["Wir speichern Ihre Eingaben, um den Dienst zu verbessern.", null],
    ["Eingaben können zum Training der Modelle verwendet werden.", [C.orange, word(0, "Training") - 0.2]],
    ["Die Daten werden in Rechenzentren außerhalb der EU verarbeitet.", [C.blue, word(0, "wo die Daten") - 0.1]],
    ["Sie können der Nutzung widersprechen.", null],
  ];
  const lupeY = (() => { const a = ease(t, word(0, "Training") - 0.6, word(0, "Training") + 0.3), b = ease(t, word(0, "wo die Daten") - 0.5, word(0, "wo die Daten") + 0.3); return 320 + 150 * a + 160 * b; })();
  return (
    <Buehne titel="Bei anderen Diensten" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 1200, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(word(0, "Training") - 0.2, 140, 440, 860, 150, C.orange), R(word(0, "wo die Daten") - 0.1, 140, 600, 860, 150, C.blue), R(cue(1), 1060, 560, 750, 200, C.green), R(cue(2), 1060, 790, 750, 205, C.green)]} dim={0.4}>
      <Fenster x={110} y={205} w={900} h={790} titel="Datenschutzhinweise eines Dienstes" icon="file" f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 28, fontWeight: 700, color: C.mute }}>Das Kleingedruckte</div>
      </Fenster>
      {L.map(([tx, m], i) => (
        <div key={i} style={{ position: "absolute", left: 140, top: 330 + i * 155, width: 840, fontSize: 38, fontWeight: 500, lineHeight: 1.3, opacity: sp(t, 0.6 + i * 0.25, 0.5), height: 140 }}>
          {m ? <Marker ab={m[1] + 0.2} bis={m[1] + 1.6} f={m[0]}>{tx}</Marker> : tx}
        </div>
      ))}
      <div style={{ position: "absolute", left: 800, top: lupeY, opacity: sp(t, word(0, "Training") - 0.8, 0.5) }}><Ic name="search" size={150} color={C.blue} sw={1.4} /></div>
      <Etikett x={1060} y={205} w={750} h={150} ab={word(0, "Training") - 0.2} f={C.orange} icon="help" t="Training mit meinen Eingaben?" size={42} />
      <Etikett x={1060} y={380} w={750} h={150} ab={word(0, "wo die Daten") - 0.1} f={C.blue} icon="database" t="Wo liegen die Daten?" size={42} />
      <Etikett x={1060} y={560} w={750} h={200} ab={cue(1)} f={C.green} icon="link" t="Seite: Ist das sicher" sub="Die ganze Antwort mit Einzelheiten" size={42} />
      <Etikett x={1060} y={790} w={750} h={205} ab={cue(2)} f={C.green} icon="lock" t="Seite: Datenschutz im Alltag" sub="Tipps für den Alltag" size={42} />
    </Buehne>
  );
};

// ---------- 4 Kamera und Mikrofon
const Kamera = () => {
  const { t, cue, word, end, dur } = useCues();
  const k1 = word(0, "Erst fragt") + 0.8, k2 = word(0, "dann Ihr") + 1.4, stop = cue(1) + 0.9;
  const an = ease(t, k2 + 0.3, k2 + 0.8) * (1 - ease(t, stop + 0.1, stop + 0.4));
  const druck = (a) => ease(t, a - 0.12, a) * (1 - ease(t, a, a + 0.15));
  const dialog = sp(t, word(0, "Erst fragt") - 0.5, 0.6);
  const popup = sp(t, word(0, "dann Ihr") - 0.1, 0.6);
  return (
    <Buehne titel="Kamera und Mikrofon" f={C.blue}
      kamera={[NEUTRAL(0), { t: k1, x: 760, y: 560, s: 1.04, d: 1.3 }, { t: k2 - 1.0, x: 1160, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.4, 970, 560, 840, 435, C.green), R(word(0, "Erst fragt") - 0.1, 110, 205, 820, 790, C.blue), R(word(0, "dann Ihr") - 0.1, 970, 205, 840, 330, C.orange), R(stop - 0.6, 970, 560, 840, 435, C.red)]} dim={0.4}>
      <Ton name="klick" at={k1} /><Ton name="klick" at={k2} /><Ton name="klick" at={stop} />
      <Fenster x={110} y={205} w={820} h={790} titel="Labor-Seite" icon="camera" f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 60, width: 740, opacity: dialog, transform: `translateY(${(1 - dialog) * 30}px)` }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>Kamera einschalten?</div>
          <div style={{ fontSize: 34, color: C.mute, marginTop: 14, lineHeight: 1.3 }}>Das Bild wird nur im Browser gezeigt und nicht gespeichert.</div>
        </div>
        <Knopf x={40} y={330} w={340} t="Zustimmen" f={C.blue} druck={druck(k1)} size={36} />
        <Knopf x={410} y={330} w={340} t="Nein, danke" aus size={36} />
        <div style={{ position: "absolute", left: 40, top: 470, width: 740, fontSize: 36, fontWeight: 700, color: C.green, display: "flex", alignItems: "center", gap: 14, opacity: ease(t, k1 + 0.2, k1 + 0.6) }}><Ic name="check" size={48} color={C.green} sw={2.4} />Erst fragt die Seite</div>
        <div style={{ position: "absolute", left: 40, top: 560, width: 740, fontSize: 36, fontWeight: 700, color: C.orange, display: "flex", alignItems: "center", gap: 14, opacity: ease(t, k2 + 0.2, k2 + 0.6) }}><Ic name="shield" size={48} color={C.orange} sw={1.8} />Dann fragt Ihr Browser</div>
      </Fenster>
      <div style={{ position: "absolute", left: 970, top: 205, width: 840, height: 330, borderRadius: 28, background: "#2b2b2f", border: "3px solid #5a5a5e", boxSizing: "border-box", padding: "30px 36px", opacity: popup, transform: `translateY(${(1 - popup) * 40}px)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 800 }}><Ic name="shield" size={48} color={C.orange} sw={1.8} />Browser</div>
        <div style={{ fontSize: 38, fontWeight: 600, marginTop: 20, lineHeight: 1.25 }}>Diese Seite möchte Ihre Kamera verwenden</div>
        <Knopf x={36} y={206} w={370} h={72} t="Zulassen" f={C.green} druck={druck(k2)} size={34} />
        <Knopf x={430} y={206} w={370} h={72} t="Blockieren" aus size={34} />
      </div>
      <div style={{ position: "absolute", left: 970, top: 560, width: 840, height: 435, borderRadius: 28, overflow: "hidden", background: "#0c0c0e", border: `3px solid ${an > 0.5 ? C.green : "#3a3a3c"}`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 0, opacity: an, background: `radial-gradient(circle at ${40 + 20 * Math.sin(t * 1.3)}% ${50 + 12 * Math.cos(t * 1.1)}%, #3a5a7a, #14202c 70%)` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 44, fontWeight: 800, color: an > 0.5 ? "#ffffffcc" : C.mute }}>
          {an > 0.5 ? "Kamerabild (live)" : t > stop ? "Kamera gestoppt" : "Kamera aus"}
        </div>
        <div style={{ position: "absolute", left: 28, top: 24, display: "flex", alignItems: "center", gap: 12, fontSize: 32, fontWeight: 800, color: an > 0.5 ? C.green : C.mute }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: an > 0.5 ? C.green : "#48484a", boxShadow: an > 0.5 ? `0 0 ${14 + 8 * Math.sin(t * 6)}px ${C.green}` : "none" }} />{an > 0.5 ? "Läuft" : "Schaltet sich nie von allein ein"}
        </div>
        <Knopf x={290} y={310} w={260} h={80} t="Stopp" f={C.red} druck={druck(stop)} size={38} />
      </div>
    </Buehne>
  );
};

// ---------- 5 Was auf dem Gerät bleibt
const Geraet = () => {
  const { t, cue, word, end, dur } = useCues();
  const N = [["Sprache: Deutsch", "Sprache"], ["Darstellung: dunkel", "Hell"], ["Schrift: groß", "Schriftgröße"]];
  const ab = word(0, "Cookie"), nz = word(0, "Merkzettel");
  const del = ease(t, word(1, "Sie können") + 1.4, word(1, "Sie können") + 2.2);
  const druck = ease(t, word(1, "Sie können") + 1.2, word(1, "Sie können") + 1.4) * (1 - ease(t, word(1, "Sie können") + 1.4, word(1, "Sie können") + 1.6));
  return (
    <Buehne titel="Was auf dem Gerät bleibt" f={C.green}
      kamera={[NEUTRAL(0), { t: ab, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: cue(1) - 0.2, x: 1200, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(ab - 0.1, 140, 380, 280, 330, C.orange), R(nz - 0.1, 450, 370, 620, 470, C.blue), R(cue(1), 1150, 205, 660, 330, C.green), R(word(1, "Sie können") + 0.6, 1150, 560, 660, 435, C.red)]} dim={0.4}>
      <Fenster x={110} y={205} w={980} h={790} titel="labor.example" icon="globe" f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 28, fontWeight: 700, color: C.mute }}>Auf Ihrem Gerät</div>
      </Fenster>
      <div style={{ position: "absolute", left: 160, top: 400, width: 230, height: 230, borderRadius: 115, background: "#c68642", boxShadow: "inset -16px -16px 0 #00000033", opacity: sp(t, ab, 0.6) * (1 - del), transform: `scale(${0.6 + 0.4 * sp(t, ab, 0.6)}) translateY(${del * 160}px)` }}>
        {[[70, 55], [150, 90], [90, 150], [160, 160], [55, 110]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 26, height: 26, borderRadius: 13, background: "#4a2c0f" }} />)}
      </div>
      <div style={{ position: "absolute", left: 160, top: 670, width: 230, textAlign: "center", fontSize: 34, fontWeight: 800, opacity: sp(t, ab + 0.3, 0.5) * (1 - del) }}>Cookie</div>
      {N.map(([n], i) => (
        <div key={n} style={{ position: "absolute", left: 460, top: 380 + i * 150, width: 590, height: 120, borderRadius: 14, background: "#f3e6b3", color: "#1c1c1e", fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", padding: "0 30px", boxSizing: "border-box", opacity: sp(t, nz + i * 0.7, 0.5) * (1 - del), transform: `rotate(${(i - 1) * 2}deg) translateY(${del * 140}px)`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>{n}</div>
      ))}
      <div style={{ position: "absolute", left: 130, top: 480, width: 940, textAlign: "center", fontSize: 54, fontWeight: 800, color: C.green, opacity: ease(t, word(1, "Sie können") + 2.0, word(1, "Sie können") + 2.6) }}>Nichts mehr gespeichert</div>
      <Karte x={1150} y={205} w={660} h={330} f={C.green} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 32, top: 40 }}><ZeichenSymbol name="eyeOff" size={130} color={C.green} sw={1.5} ab={cue(1)} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 200, top: 50, width: 430, fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Keine Werbung, keine Verfolgung</div>
      </Karte>
      <Karte x={1150} y={560} w={660} h={435} f={C.red} ab={word(1, "Sie können") - 0.2}>
        <div style={{ position: "absolute", left: 32, top: 24, fontSize: 38, fontWeight: 800, color: C.red }}>Alles löschbar</div>
        <div style={{ position: "absolute", left: 32, top: 100, width: 600, fontSize: 34, fontWeight: 500, color: C.mute }}>in den Browser-Einstellungen</div>
        <div style={{ position: "absolute", left: 32, top: 190, width: 596, height: 90, borderRadius: 24, background: "#1f1f23", border: "3px solid #3a3a3c", boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 24px", fontSize: 34, fontWeight: 600 }}>Websitedaten verwalten</div>
        <div style={{ position: "absolute", left: 32, top: 310, width: 330, height: 84, borderRadius: 42, background: C.red, color: "#000", fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${1 - 0.1 * druck})`, boxShadow: `0 0 ${40 * druck}px ${C.red}` }}><Ic name="trash" size={44} color="#000" sw={2} />Löschen</div>
        {del > 0.5 && <div style={{ position: "absolute", left: 400, top: 320, fontSize: 36, fontWeight: 800, color: C.green, display: "flex", alignItems: "center", gap: 10 }}><Ic name="check" size={44} color={C.green} sw={2.6} />Gelöscht</div>}
      </Karte>
      <Ton name="klick" at={word(1, "Sie können") + 1.4} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "was-das-labor-tut": Tut, "was-sie-nirgends-eintippen": Eintippen, "bei-anderen-diensten": Andere, "kamera-und-mikrofon": Kamera, "was-auf-dem-geraet-bleibt": Geraet,
};
