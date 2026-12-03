// Studio-Stil (docs/videos-stil-studio.md): Aufbau des Labors mit der echten Diagrammgrafik der Live-Seite, wandernden Datenpaketen und Fokus.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, Etikett, Bild, Tipp, Kachel, Stempel, Streich, Pfeil2, Lauf, Ring, anteil, Kennzeichen } from "../studio-r3a.jsx";
import ablauf from "../img/studio/labor-architektur-ablauf.png";
import bausteine from "../img/studio/labor-architektur-bausteine.png";
import ports from "../img/studio/betrieb-sicherheit-ports.png";
import anzeigen from "../img/studio/jetson-hardware-anzeigen.png";
import bauen from "../img/studio/bauen-seite.jpg";

const Station = ({ x, y, icon, label, f = C.blue, ab = 0, dim = 0, s = 130 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.6);
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, textAlign: "center", opacity: Math.min(1, p * 1.6) * (1 - 0.65 * dim), transform: `scale(${(0.7 + 0.3 * p) * (1 - 0.25 * dim)})` }}>
      <div style={{ width: s, height: s, borderRadius: s / 2, background: "#101012", border: `4px ${dim > 0.5 ? "dashed" : "solid"} ${dim > 0.5 ? C.mute : f}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: dim > 0.5 ? "none" : `0 0 24px ${f}66` }}><Ic name={icon} size={s * 0.5} color={dim > 0.5 ? C.mute : f} sw={1.7} /></div>
      <div style={{ marginTop: 12, fontSize: 36, fontWeight: 800, width: 260, marginLeft: (s - 260) / 2 }}>{label}</div>
    </div>
  );
};

// ---------- 1 Der Weg einer Anfrage
const Weg = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: 355 };
  const sx = [0.157, 0.39, 0.623, 0.857].map((a) => B.x + B.w * a), sy = B.y + B.h * 0.31;
  const st = (i) => ({ x: sx[i] - 150, y: B.y + 20, w: 300, h: 300 });
  const nx = word(0, "Proxy-Server"), cf = word(0, "Tunneldienst"), jt = cue(1), rt = word(1, "keinen Port"), og = word(1, "ausgehend"), zw = cue(2);
  return (
    <Buehne titel="Der Weg einer Anfrage" f={C.blue}
      kamera={[NEUTRAL(0), { t: nx, x: 960, y: 560, s: 1.04, d: 1.3 }, { t: jt, x: 960, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[R(0.5, B.x, B.y, B.w, B.h, C.blue), R(nx - 0.1, st(1).x, st(1).y, st(1).w, st(1).h, C.blue), R(cf - 0.1, st(2).x, st(2).y, st(2).w, st(2).h, C.orange), R(jt, st(3).x, st(3).y, st(3).w, st(3).h, C.green), R(rt - 0.1, 980, 600, 830, 395, C.red), R(zw, 110, 600, 830, 395, C.blue)]} dim={0.4}>
      <Bild {...B} src={ablauf} ab={0.2} f={C.blue} fit="fill" zoom={[1, 1]} />
      <Lauf pts={sx.map((x) => [x, sy])} ab={1.2} bis={rt - 0.3} dauer={3.0} f={C.orange} r={15} />
      <Karte x={110} y={600} w={830} h={395} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.blue }}>Zwei Vermittler im öffentlichen Betrieb</div>
        {[["server", "Proxy-Server", "nginx", C.blue, nx], ["cloud", "Tunneldienst", "Cloudflare", C.orange, cf]].map(([ic, a, b, f, at], i) => (
          <div key={a} style={{ position: "absolute", left: 36, top: 110 + i * 130, width: 760, height: 110, borderRadius: 26, background: f + "22", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 22, padding: "0 28px", opacity: sp(t, at, 0.5), transform: `translateX(${(1 - sp(t, at, 0.5)) * -40}px)` }}>
            <Ic name={ic} size={64} color={f} sw={1.7} />
            <div><div style={{ fontSize: 42, fontWeight: 800 }}>{a}</div><div style={{ fontSize: 32, color: C.mute, fontWeight: 600 }}>{b}</div></div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 36, top: 365, width: 760, fontSize: 1, opacity: 0 }} />
      </Karte>
      <Karte x={980} y={600} w={830} h={395} f={C.red} ab={jt - 0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.red }}>Kein Port im Router</div>
        <div style={{ position: "absolute", left: 50, top: 150, opacity: sp(t, jt + 0.2, 0.5) }}><Ic name="cpu" size={130} color={C.green} sw={1.4} /></div>
        <div style={{ position: "absolute", left: 40, top: 290, width: 170, textAlign: "center", fontSize: 34, fontWeight: 700 }}>Jetson</div>
        <div style={{ position: "absolute", left: 600, top: 150, opacity: sp(t, og - 0.4, 0.5) }}><Ic name="cloud" size={130} color={C.orange} sw={1.4} /></div>
        <div style={{ position: "absolute", left: 560, top: 290, width: 210, textAlign: "center", fontSize: 34, fontWeight: 700 }}>Cloudflare</div>
        <div style={{ position: "absolute", left: 330, top: 66, width: 96, height: 96, borderRadius: 14, border: `4px solid ${C.red}`, background: C.red + "22", display: "flex", alignItems: "center", justifyContent: "center", opacity: sp(t, rt, 0.5) }}><Ic name="door" size={62} color={C.red} sw={1.8} /></div>
        <Streich x={316} y={64} w={124} h={104} ab={rt + 0.6} f={C.red} sw={8} />
        <div style={{ position: "absolute", left: 440, top: 96, fontSize: 32, fontWeight: 800, color: C.red, opacity: sp(t, rt, 0.5) }}>Port zu</div>
      </Karte>
      <Pfeil2 x1={1230} y1={830} x2={1560} y2={830} ab={og} dauer={0.9} f={C.orange} sw={8} dash="14 12" />
      <div style={{ position: "absolute", left: 1250, top: 850, width: 300, textAlign: "center", fontSize: 32, fontWeight: 800, color: C.orange, opacity: ease(t, og + 0.3, og + 0.8) }}>nur ausgehend</div>
      <Stempel x={1380} y={225 + 330} t="2 VERMITTLER" f={C.blue} ab={zw + 0.8} rot={-4} size={40} />
    </Buehne>
  );
};

// ---------- 2 Im Heimnetz
const Heimnetz = () => {
  const { t, cue, word, end, dur } = useCues();
  const e = word(0, "entfallen");
  const koll = ease(t, e, e + 1.0);
  const y = 560;
  const X = [300, 760, 1160, 1620];
  const dir = ease(t, e + 0.9, e + 1.8);
  return (
    <Buehne titel="Im Heimnetz" f={C.green}
      kamera={[NEUTRAL(0), { t: e, x: 960, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.3, 110, 330, 1700, 480, C.green), R(e + 1.0, 200, 430, 1520, 260, C.green)]} dim={0.35}>
      <div style={{ position: "absolute", left: 110, top: 330, width: 1700, height: 480, borderRadius: 40, border: `4px dashed ${C.green}88`, background: C.green + "0d", boxSizing: "border-box", opacity: sp(t, 0.2, 0.8) }} />
      <div style={{ position: "absolute", left: 150, top: 346, display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 800, color: C.green, opacity: sp(t, 0.5, 0.6) }}><Ic name="house" size={52} color={C.green} sw={1.8} />Heimnetz</div>
      <Station x={X[0]} y={y} icon="laptop" label="Browser" f={C.blue} ab={0.4} />
      <Station x={X[1]} y={y} icon="server" label="nginx" f={C.blue} ab={0.7} dim={koll} />
      <Station x={X[2]} y={y} icon="cloud" label="Cloudflare" f={C.orange} ab={1.0} dim={koll} />
      <Station x={X[3]} y={y} icon="cpu" label="Jetson" f={C.green} ab={1.3} />
      <Pfeil2 x1={X[0] + 90} y1={y} x2={X[3] - 90} y2={y} ab={e + 0.9} dauer={0.9} f={C.green} sw={9} />
      {[0, 1, 2].map((i) => <Pfeil2 key={i} x1={X[i] + 90} y1={y} x2={X[i + 1] - 90} y2={y} ab={1.6 + i * 0.2} dauer={0.5} f={C.mute} sw={5} />)}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: "transparent", opacity: 1 - dir }} />
      <Lauf pts={[[X[0] + 90, y], [X[1] - 90, y], [X[2] - 90, y], [X[3] - 90, y]]} ab={2.0} bis={e + 0.8} dauer={2.2} f={C.orange} />
      <Lauf pts={[[X[0] + 90, y], [X[3] - 90, y]]} ab={e + 1.9} dauer={0.9} f={C.green} r={18} n={2} />
      <div style={{ position: "absolute", left: 300, top: 720, width: 1320, textAlign: "center", fontSize: 52, fontWeight: 800, opacity: ease(t, e + 1.6, e + 2.2) }}>
        Browser und Jetson <span style={{ color: C.green }}>direkt</span>
      </div>
    </Buehne>
  );
};

// ---------- 3 Die Bausteine
const Bausteine = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: 398 };
  const cell = [anteil(B, 0.02, 0.05, 0.48, 0.45), anteil(B, 0.51, 0.05, 0.47, 0.45), anteil(B, 0.02, 0.5, 0.48, 0.45), anteil(B, 0.51, 0.5, 0.47, 0.45)];
  const T = [word(0, "App"), word(0, "Ollama"), word(1, "Whisper"), word(1, "Piper")];
  const ka = word(2, "Kamera"), ws = word(2, "WebSocket");
  const svc = [["Ollama", "sparkles", C.blue, T[1]], ["Whisper", "mic", C.orange, T[2]], ["Piper", "speaker", C.green, T[3]]];
  const P = (ab) => sp(t, ab, 0.6);
  return (
    <Buehne titel="Die Bausteine" f={C.orange}
      kamera={[NEUTRAL(0), { t: T[0], x: 960, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...cell.map((c, i) => R(T[i] - 0.1, c.x, c.y, c.w, c.h, [C.blue, C.blue, C.orange, C.green][i])), R(ka - 0.1, 110, 650, 420, 345, C.blue), R(ws, 560, 760, 150, 120, C.blue)]} dim={0.4}>
      <Bild {...B} src={bausteine} ab={0.2} f={C.orange} fit="fill" zoom={[1, 1]} />
      <Kachel x={110} y={650} w={420} h={345} ab={1.0} f={C.mute} icon="camera" t="Kamera" sub="im Browser" size={44} />
      <div style={{ position: "absolute", left: 110, top: 650, width: 420, height: 345, borderRadius: 28, background: "#000", opacity: 0.55 * (1 - ease(t, ka - 0.2, ka + 0.3)) }} />
      <Kachel x={700} y={650} w={420} h={345} ab={T[0]} f={C.blue} icon="grid" t="App" sub="nimmt alles entgegen" size={46} glow={20} />
      <Pfeil2 x1={540} y1={820} x2={690} y2={820} ab={ws - 0.2} dauer={0.6} f={C.blue} sw={8} dash="12 10" />
      <div style={{ position: "absolute", left: 520, top: 760, width: 190, textAlign: "center", fontSize: 28, fontWeight: 800, color: C.blue, opacity: ease(t, ws + 0.3, ws + 0.7) }}>WebSocket</div>
      {svc.map(([n, ic, f, at], i) => (
        <React.Fragment key={n}>
          <Pfeil2 x1={1130} y1={820} x2={1240} y2={700 + i * 125} ab={at - 0.2} dauer={0.5} f={f} sw={6} />
          <Etikett x={1250} y={650 + i * 125} w={560} h={105} ab={at} f={f} icon={ic} t={n} sub={["Sprachmodell, Einbettung", "Sprache zu Text", "Text zu Sprache"][i]} size={40} />
        </React.Fragment>
      ))}
      <Lauf pts={[[540, 820], [690, 820]]} ab={ws + 0.5} dauer={0.9} f={C.blue} />
      <Lauf pts={[[1130, 820], [1240, 700]]} ab={T[1] + 0.6} dauer={1.2} f={C.blue} />
    </Buehne>
  );
};

// ---------- 4 Wohin die Daten gehen
const Daten = () => {
  const { t, cue, word, end, dur } = useCues();
  const L = [["message", "Chat und Dokumentenfragen", C.blue, "sparkles", "Ollama", word(0, "Chat")], ["mic", "Aufnahmen", C.orange, "mic", "Whisper", word(0, "Aufnahmen")], ["file", "Texte", C.green, "speaker", "Piper", word(0, "Texte")]];
  const ram = word(1, "Sitzungen"), db = word(1, "keine Datenbank"), ssd = cue(2), nein = word(2, "nicht gespeichert");
  return (
    <Buehne titel="Wohin die Daten gehen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04, d: 1.3 }, { t: ram - 0.3, x: 1150, y: 560, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={[...L.map((l, i) => R(l[5] - 0.2, 110, 205 + i * 165, 1010, 145, l[2])), R(ram - 0.1, 1150, 205, 660, 400, C.orange), R(db - 0.1, 110, 705, 530, 290, C.red), R(ssd, 670, 705, 450, 290, C.blue), R(nein - 0.1, 1150, 630, 660, 365, C.red)]} dim={0.4}>
      {L.map(([ic, a, f, ic2, b, at], i) => (
        <React.Fragment key={a}>
          <Etikett x={110} y={205 + i * 165} w={440} h={145} ab={at - 0.2} f={f} icon={ic} t={a} size={34} />
          <Pfeil2 x1={570} y1={277 + i * 165} x2={690} y2={277 + i * 165} ab={at + 0.3} dauer={0.5} f={f} sw={7} />
          <Etikett x={710} y={205 + i * 165} w={410} h={145} ab={at + 0.3} f={f} icon={ic2} t={b} size={44} />
          <Lauf pts={[[570, 277 + i * 165], [690, 277 + i * 165]]} ab={at + 0.9} bis={ram} dauer={0.9} f={f} r={13} />
        </React.Fragment>
      ))}
      <Karte x={1150} y={205} w={660} h={400} f={C.orange} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="layers" size={60} color={C.orange} ab={ram} />Arbeitsspeicher</div>
        <div style={{ position: "absolute", left: 36, top: 110, width: 580, fontSize: 36, fontWeight: 600, lineHeight: 1.25 }}>Sitzungen verfallen nach 30 Minuten</div>
        <div style={{ position: "absolute", left: 36, top: 230, fontSize: 96, fontWeight: 900, fontVariantNumeric: "tabular-nums", color: C.orange }}>
          <Zaehler von={30} bis={0} ab={word(1, "30 Minuten")} dauer={3.5} fmt={(v) => String(v).padStart(2, "0") + ":00"} />
        </div>
      </Karte>
      <Karte x={110} y={705} w={530} h={290} f={C.red} ab={1.6}>
        <div style={{ position: "absolute", left: 36, top: 36 }}><ZeichenSymbol name="database" size={110} color={C.red} sw={1.5} ab={db} /></div>
        <Streich x={20} y={20} w={150} h={150} ab={db + 0.8} f={C.red} sw={9} />
        <div style={{ position: "absolute", left: 36, top: 180, fontSize: 44, fontWeight: 800 }}>{t > db ? "Keine Datenbank" : "Datenbank?"}</div>
      </Karte>
      <Karte x={670} y={705} w={450} h={290} f={C.blue} ab={2.2}>
        <div style={{ position: "absolute", left: 36, top: 36 }}><ZeichenSymbol name="ssd" size={110} color={C.blue} sw={1.5} ab={ssd} /></div>
        <div style={{ position: "absolute", left: 36, top: 180, fontSize: 44, fontWeight: 800 }}>{t > ssd ? "Modelle auf der SSD" : "Modelle?"}</div>
      </Karte>
      <Karte x={1150} y={630} w={660} h={365} f={C.red} ab={2.8}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.red }}>{t > nein ? "Wird nicht gespeichert" : "Wird gespeichert?"}</div>
        {[["mic", "Aufnahmen"], ["camera", "Kamerabilder"]].map(([ic, n], i) => (
          <div key={n} style={{ position: "absolute", left: 36, top: 110 + i * 125, width: 590, height: 100, borderRadius: 24, background: "#1f1f23", border: "3px solid #3a3a3c", display: "flex", alignItems: "center", gap: 18, padding: "0 26px", boxSizing: "border-box", fontSize: 42, fontWeight: 700, opacity: sp(t, 3.2 + i * 0.4, 0.4) }}>
            <Ic name={ic} size={56} color={C.red} sw={1.7} />{n}
            <Streich x={16} y={50} w={560} ab={nein + 0.7 + i * 0.5} f={C.red} />
          </div>
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Wo du weiterliest
const Weiter = () => {
  const { t, cue, word, end, dur } = useCues();
  const K = [["Betrieb und Sicherheit", "Ports, Protokolle, Schutz", ports, "0% 30%", C.red, word(0, "Betrieb und Sicherheit")], ["Selbst aufbauen", "Die Schritte zum Nachbau", bauen, "50% 0%", C.orange, word(1, "Selbst aufbauen")], ["Hardware", "Die Messwerte live", anzeigen, "0% 0%", C.green, word(1, "Hardware-Seite")]];
  return (
    <Buehne titel="Wo du weiterliest" f={C.green}
      kamera={[NEUTRAL(0), { t: K[1][5], x: 960, y: 580, s: 1.04, d: 1.3 }, NEUTRAL(dur - 1.0, 1.4)]}
      fokus={K.map((k, i) => R(k[5] - 0.2, 110 + i * 590, 205, 530, 790, k[4]))} dim={0.45}>
      {K.map(([n, sub, img, pos, f, at], i) => {
        const x = 110 + i * 590;
        return (
          <React.Fragment key={n}>
            <Karte x={x} y={205} w={530} h={790} f={f} ab={0.4 + i * 0.35} />
            <Bild x={x + 20} y={225} w={490} h={470} src={img} ab={0.6 + i * 0.35} f={f} fit="cover" pos={pos} zoom={[1, 1.08]} r={20} />
            <div style={{ position: "absolute", left: x + 30, top: 722, width: 470, fontSize: 42, fontWeight: 800, color: f, lineHeight: 1.1, opacity: sp(t, 0.9 + i * 0.35, 0.5) }}>{n}</div>
            <div style={{ position: "absolute", left: x + 30, top: 830, width: 470, fontSize: 34, fontWeight: 500, color: C.mute, lineHeight: 1.2, opacity: sp(t, 1.0 + i * 0.35, 0.5) }}>{sub}</div>
            <div style={{ position: "absolute", left: x + 30, top: 915, display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 800, color: f, opacity: ease(t, at, at + 0.4) }}><Ic name="link" size={44} color={f} sw={2} />Zur Seite</div>
          </React.Fragment>
        );
      })}
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "match", "licht", "durchflug"],
  "der-weg-einer-anfrage": Weg, "im-heimnetz": Heimnetz, "die-bausteine": Bausteine, "wohin-die-daten-gehen": Daten, "wo-du-weiterliest": Weiter,
};
