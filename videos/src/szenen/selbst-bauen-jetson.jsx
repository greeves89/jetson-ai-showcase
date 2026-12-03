// Studio-Stil (docs/videos-stil-studio.md): Jetson-Platine, sechs Stationen mit Terminal, Speicherbalken, Heimnetz-Diagramm, echte Bildschirmfotos.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Kreis } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett, Pfeil } from "../studio-r1.jsx";
import imgSeite from "../img/studio/bauen-seite.jpg";
import imgHardware from "../img/studio/bauen-hardware.jpg";

const Nein = ({ x, y, w, ab, f = C.red, rot = 0 }) => {
  const { t } = useCues();
  return <div style={{ position: "absolute", left: x, top: y, width: w * ease(t, ab, ab + 0.5), height: 9, borderRadius: 5, background: f, boxShadow: `0 0 20px ${f}`, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", pointerEvents: "none" }} />;
};

// Jetson-Platine (gezeichnet): Ventilator dreht sich, LED blinkt
const Platine = ({ x, y, w = 700, h = 400, ab = 0 }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.9);
  const rot = t * 220;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: "linear-gradient(160deg, #1f3d2a, #14281c)", border: "4px solid #30d158aa", boxShadow: "0 30px 80px #000a, 0 0 40px #30d15833" }} />
      {[[30, 30], [w - 50, 30], [30, h - 50], [w - 50, h - 50]].map(([a, b], i) => <div key={i} style={{ position: "absolute", left: a, top: b, width: 20, height: 20, borderRadius: 10, background: "#0b1a11", border: "3px solid #3a6a4a" }} />)}
      <div style={{ position: "absolute", left: w * 0.27, top: h * 0.2, width: w * 0.46, height: h * 0.56, borderRadius: 18, background: "#2a2a2e", border: "4px solid #5a5a60", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 30px #000" }}>
        <svg width={h * 0.4} height={h * 0.4} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)` }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d="M0 0 C12 -10 14 -34 0 -44 C-10 -34 -8 -10 0 0 Z" fill="#8e8e93" transform={`rotate(${i * 51.4})`} />)}
          <circle r={9} fill="#48484a" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: w * 0.27 + 14, top: h * 0.2 - 40, fontSize: 30, fontWeight: 800, color: C.green }}>NVIDIA Jetson Orin Nano</div>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 50 + i * 36, top: h - 70, width: 16, height: 16, borderRadius: 8, background: C.green, opacity: Math.sin(t * 5 + i * 2) > 0 ? 1 : 0.25, boxShadow: `0 0 12px ${C.green}` }} />)}
      <div style={{ position: "absolute", right: 36, top: h * 0.3, width: 64, height: 120, borderRadius: 10, background: "#3a3a3e", border: "3px solid #6a6a70" }} />
      <div style={{ position: "absolute", right: 36, top: h * 0.3 + 140, width: 64, height: 70, borderRadius: 10, background: "#3a3a3e", border: "3px solid #6a6a70" }} />
    </div>
  );
};

// ---------- 1 Das Ziel
const Ziel = () => {
  const { t, cue, word } = useCues();
  return (
    <Buehne titel="Das Ziel" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.7, x: 700, y: 560, s: 1.04 }, { t: 6.8, x: 800, y: 620, s: 1.04 }, NEUTRAL(11.8, 1.3)]}
      fokus={[R(0.9, 110, 225, 820, 470, C.green), R(word(1, "Nachbau") - 0.1, 530, 725, 400, 260, C.orange), R(word(1, "einzigen") - 0.1, 110, 725, 400, 260, C.green)]} dim={0.3}>
      <Karte x={110} y={225} w={820} h={470} f={C.green} ab={0.3}><div /></Karte>
      <Platine x={170} y={290} w={700} h={340} ab={0.5} />
      <Pfeil x1={945} y1={460} x2={1010} y2={460} ab={1.6} f={C.green} sw={9} dauer={0.5} />
      <Bild x={1020} y={225} w={790} h={760} src={imgSeite} ratio={0.94} fy={0.05} ab={1.4} f={C.green} tag="Live-Seite des Labors" />
      <Zeit von={0.5} bis={6.5}>
        <Etikett x={110} y={725} w={820} h={260} ab={word(0, "frei") - 0.2} f={C.green} icon="globe" t="Das Labor ist frei verfügbar" size={46} sub="Jetzt auf deinen eigenen Jetson Orin Nano" subsize={36} />
      </Zeit>
      <Zeit von={6.7}>
        <Karte x={110} y={725} w={400} h={260} f={C.green} ab={word(1, "einzigen") - 0.3}>
          <div style={{ position: "absolute", left: 30, top: 24, fontSize: 36, fontWeight: 700, color: C.mute }}>Aufgebaut auf</div>
          <div style={{ position: "absolute", left: 30, top: 70, fontSize: 130, fontWeight: 800, color: C.green, lineHeight: 1 }}><Zaehler bis={1} ab={word(1, "einzigen")} dauer={0.6} /></div>
          <div style={{ position: "absolute", left: 30, top: 200, fontSize: 38, fontWeight: 800 }}>einem Gerät</div>
        </Karte>
        <Karte x={530} y={725} w={400} h={260} f={C.orange} ab={word(1, "Nachbau") - 0.3} style={{ borderStyle: "dashed" }}>
          <div style={{ position: "absolute", left: 30, top: 24 }}><ZeichenSymbol name="hourglass" size={90} color={C.orange} sw={1.6} ab={word(1, "Nachbau")} dauer={0.9} /></div>
          <div style={{ position: "absolute", left: 30, top: 140, width: 340, fontSize: 40, fontWeight: 800, lineHeight: 1.15 }}>Nachbau durch Dritte: offen</div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

// ---------- 2 Das brauchst du
const Brauchst = () => {
  const { t, cue, word } = useCues();
  const I = [["cpu", "Jetson Orin Nano", C.green, word(0, "Jetson")], ["ssd", "SSD", C.blue, word(0, "SSD")], ["laptop", "Zweiter Rechner", C.orange, word(0, "zweiten")]];
  const k = word(1, "Kamera"), p = word(1, "Programmieren");
  return (
    <Buehne titel="Das brauchst du" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 560, s: 1.03 }, { t: 7.0, x: 960, y: 640, s: 1.04 }, NEUTRAL(13.0, 1.3)]}
      fokus={[R(k - 0.1, 110, 660, 1090, 325, C.blue), R(p - 0.1, 1240, 660, 570, 325, C.orange)]} dim={0.3}>
      {I.map(([ic, n, f, at], i) => (
        <Karte key={n} x={110 + i * 575} y={225} w={550} h={lerp(740, 400, ease(t, cue(1) - 0.3, cue(1) + 0.5))} f={f} ab={Math.min(at - 0.3, 0.5 + i * 1.2)} r={32}>
          <div style={{ position: "absolute", left: 30, top: 24 }}><ZeichenSymbol name={ic} size={150} color={f} sw={1.4} ab={at} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 30, top: 210, width: 490, fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
          <div style={{ position: "absolute", left: 30, top: 440, width: 490, fontSize: 42, fontWeight: 600, color: C.mute, lineHeight: 1.25, opacity: 1 - ease(t, cue(1) - 0.3, cue(1) + 0.1) }}>{["Der kleine Rechner mit GPU, auf dem das Labor läuft.", "Speicher für Modelle und Daten.", "Zum Bedienen und Ausprobieren im Browser."][i]}</div>
          {i === 0 && <div style={{ position: "absolute", left: 30, top: 295, fontSize: 70, fontWeight: 800, color: f }}><Zaehler bis={8} ab={at + 0.3} dauer={0.9} /> GB</div>}
          {i === 1 && <div style={{ position: "absolute", left: 30, top: 300, fontSize: 38, fontWeight: 600, color: C.mute }}>für Modelle und Daten</div>}
          {i === 2 && <div style={{ position: "absolute", left: 30, top: 300, fontSize: 38, fontWeight: 600, color: C.mute }}>mit Browser</div>}
        </Karte>
      ))}
      <Karte x={110} y={660} w={1090} h={325} f={C.blue} ab={k - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 38, fontWeight: 800, color: C.blue }}>Kamera und Mikrofon kommen aus dem Browser</div>
        <div style={{ position: "absolute", left: 40, top: 110, display: "flex", alignItems: "center", gap: 20 }}>
          <Kreis flow s={130} f={C.orange} icon="laptop" ab={k} glow={8} />
          <Kreis flow s={100} f={C.blue} icon="camera" ab={k + 0.4} glow={8} />
          <Kreis flow s={100} f={C.blue} icon="mic" ab={k + 0.7} glow={8} />
        </div>
        <Pfeil x1={470} y1={190} x2={640} y2={190} ab={k + 1.0} f={C.blue} sw={9} dauer={0.5} />
        <div style={{ position: "absolute", left: 670, top: 120, width: 400, fontSize: 40, fontWeight: 800, lineHeight: 1.15, opacity: sp(t, k + 1.4, 0.5) }}>des Rechners,<br /><span style={{ color: C.red }}>nicht des Jetson</span></div>
        <div style={{ position: "absolute", left: 40, top: 255, fontSize: 34, fontWeight: 600, color: C.mute, opacity: sp(t, k + 1.4, 0.5) }}>Der Jetson bekommt nur, was der Browser schickt.</div>
      </Karte>
      <Karte x={1240} y={660} w={570} h={325} f={C.orange} ab={p - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 30, position: "absolute" }}>
          <div style={{ position: "relative", width: 150, height: 150 }}><Ic name="edit" size={150} color={C.orange} sw={1.4} /><Nein x={-10} y={70} w={170} ab={p + 0.5} rot={-35} /></div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 200, width: 510, fontSize: 48, fontWeight: 800, lineHeight: 1.1 }}>Programmieren musst du nicht</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Sechs Schritte
const ST = [["download", "JetPack 6", "flashen", C.blue], ["gauge", "Leistung", "Modus prüfen", C.orange], ["check", "Check", "check.sh", C.green], ["bot", "Ollama", "2 Modelle", "#bf5af2"], ["notebook", "Skripte", "setup und Dienst", C.blue], ["globe", "Browser", "Port 8443", C.green]];
const Schritte = () => {
  const { t, cue, word } = useCues();
  const tt = [word(0, "JetPack"), word(0, "Leistungsmodus"), word(0, "Vorab-Check"), word(1, "Ollama"), word(1, "Skripte"), word(1, "Labor einrichten") + 1.5];
  const akt = tt.filter((x) => t >= x - 0.2).length - 1;
  const term = (children, f = C.green) => (
    <div style={{ position: "absolute", left: 110, top: 590, width: 1700, height: 395, borderRadius: 26, background: "#08080a", border: `3px solid ${f}66`, boxShadow: "0 30px 80px #000a", padding: "26px 36px", boxSizing: "border-box", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 40, lineHeight: 1.45, color: "#d1d1d6", overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>{["#ff453a", "#ff9f0a", "#30d158"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}</div>
      {children}
    </div>
  );
  return (
    <Buehne titel="Sechs Schritte" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 560, s: 1.03 }, { t: 5.0, x: 960, y: 620, s: 1.04 }, { t: 11.0, x: 960, y: 620, s: 1.04 }, NEUTRAL(16.8, 1.4)]}
      fokus={ST.map((s, i) => R(tt[i] - 0.1, 110 + i * 286, 225, 270, 330, s[3]))} dim={0.3}>
      {ST.map(([ic, n, sub, f], i) => {
        const an = i === akt;
        return (
          <Karte key={n} x={110 + i * 286} y={225} w={270} h={330} f={f} ab={0.4 + i * 0.18} r={26} glow={an ? 30 : 0} style={{ background: an ? undefined : undefined }}>
            <div style={{ position: "absolute", left: 20, top: 18, width: 52, height: 52, borderRadius: 26, background: i <= akt ? f : "#3a3a3c", color: "#000", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", left: 20, top: 90 }}><ZeichenSymbol name={ic} size={100} color={f} sw={1.6} ab={0.6 + i * 0.18} dauer={0.8} /></div>
            <div style={{ position: "absolute", left: 20, top: 215, width: 235, fontSize: 38, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
            <div style={{ position: "absolute", left: 20, top: 262, width: 235, fontSize: 28, fontWeight: 600, color: C.mute, lineHeight: 1.1 }}>{sub}</div>
          </Karte>
        );
      })}
      <Zeit von={0.3} bis={tt[2] - 0.3}>
        {term(<><div style={{ color: C.blue }}>$ JetPack 6 auf das Gerät flashen</div><div style={{ marginTop: 14, width: 1200, height: 34, borderRadius: 17, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${ease(t, 0.8, tt[1]) * 100}%`, height: "100%", background: C.blue }} /></div>{t > tt[1] && <div style={{ marginTop: 18, color: C.orange }}>Leistungsmodus: wird geprüft ...</div>}</>, C.blue)}
      </Zeit>
      <Zeit von={tt[2] - 0.3} bis={tt[3] - 0.3}>
        {term(<><Tipp x={0} y={0} w={1600} ab={tt[2]} text="$ scripts/check.sh" cps={24} size={40} f={C.green} color={C.green} weight={600} style={{ position: "relative", left: 0, top: 0 }} />
          {["[ok] JetPack 6 gefunden", "[ok] Leistungsmodus passt", "[ok] Speicher frei", "Nur gelesen, nichts geändert."].map((l, i) => <div key={l} style={{ opacity: ease(t, tt[2] + 1.2 + i * 0.55, tt[2] + 1.5 + i * 0.55), color: i === 3 ? C.text : "#d1d1d6", fontWeight: i === 3 ? 700 : 500 }}>{l}</div>)}</>)}
      </Zeit>
      <Zeit von={tt[3] - 0.3} bis={tt[4] - 0.3}>
        {term(<><Tipp x={0} y={0} w={1600} ab={tt[3]} text="$ ollama pull llama3.2:3b" cps={26} size={40} f={"#bf5af2"} color={"#bf5af2"} weight={600} style={{ position: "relative" }} />
          <Tipp x={0} y={0} w={1600} ab={tt[3] + 1.8} text="$ ollama pull nomic-embed-text" cps={26} size={40} f={"#bf5af2"} color={"#bf5af2"} weight={600} style={{ position: "relative", marginTop: 8 }} /></>, "#bf5af2")}
      </Zeit>
      <Zeit von={tt[4] - 0.3}>
        {term(<><Tipp x={0} y={0} w={1600} ab={tt[4]} text="$ scripts/setup.sh" cps={24} size={40} f={C.blue} color={C.blue} weight={600} style={{ position: "relative" }} />
          <Tipp x={0} y={0} w={1600} ab={tt[4] + 1.6} text="$ scripts/install-service.sh" cps={24} size={40} f={C.blue} color={C.blue} weight={600} style={{ position: "relative", marginTop: 8 }} />
          <div style={{ marginTop: 18, color: C.green, fontWeight: 700, opacity: ease(t, tt[4] + 3.6, tt[4] + 4.0) }}>Labor läuft: https://&lt;jetson-ip&gt;:8443</div></>, C.blue)}
      </Zeit>
    </Buehne>
  );
};

// ---------- 4 Wenn etwas nicht klappt
const Speicher = () => {
  const { t, cue, word } = useCues();
  const seg = [["Modell", 3.4, C.orange, word(0, "Speicherfragen")], ["System", 1.6, C.blue, word(0, "CPU") + 0.2], ["Labor", 1.8, C.green, word(0, "GPU") + 0.2]];
  const S = [["check", "Erst den Check laufen lassen", C.green, word(1, "Check")], ["book", "Dann in die Fehlersuche schauen", C.blue, word(1, "Fehlersuche")], ["trash", "Erst Platz schaffen, dann weitersuchen", C.orange, word(1, "Erst Platz")]];
  return (
    <Buehne titel="Wenn etwas nicht klappt" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 7.4, x: 1100, y: 580, s: 1.04 }, NEUTRAL(14.0, 1.3)]}
      fokus={[R(word(0, "teilen") - 0.2, 110, 225, 1000, 470, C.red), ...S.map((s, i) => R(s[3] - 0.1, 1160, 225 + i * 265, 650, 235, s[2]))]} dim={0.3}>
      <Karte x={110} y={225} w={1000} h={470} f={C.red} ab={0.4}>
        <div style={{ position: "absolute", left: 40, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800 }}><Ic name="cpu" size={60} color={C.red} sw={1.8} />Ein gemeinsamer Speicher: 7,4 GB</div>
        <div style={{ position: "absolute", left: 40, top: 130, width: 920, height: 110, borderRadius: 24, background: "#2c2c2e", overflow: "hidden", border: "3px solid #48484a" }}>
          {(() => {
            let x = 0;
            return seg.map(([n, gb, f, at]) => {
              const w = (gb / 7.4) * 920 * ease(t, at, at + 1.0), x0 = x; x += w;
              return <div key={n} style={{ position: "absolute", left: x0, top: 0, width: w, height: "100%", background: f, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800, color: "#000", overflow: "hidden", whiteSpace: "nowrap" }}>{w > 140 ? n : ""}</div>;
            });
          })()}
        </div>
        <div style={{ position: "absolute", left: 40, top: 270, display: "flex", gap: 60 }}>
          {[["cpu", "CPU", C.blue], ["gauge", "GPU", C.orange]].map(([ic, n, f]) => <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 52, fontWeight: 800, opacity: sp(t, word(0, "CPU"), 0.5) }}><Ic name={ic} size={72} color={f} sw={1.7} />{n}</div>)}
          <div style={{ fontSize: 44, fontWeight: 700, color: C.mute, opacity: sp(t, word(0, "denselben"), 0.5), alignSelf: "center" }}>teilen sich diesen Balken</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 380, display: "flex", alignItems: "center", gap: 16, fontSize: 46, fontWeight: 800, color: C.red, opacity: ease(t, 4.8, 5.4) }}><Ic name="alert" size={64} color={C.red} sw={1.8} />Fast voll: Fehler</div>
      </Karte>
      <Zeit von={0.3} bis={7.3}>
        <Bild x={1160} y={225} w={650} h={760} src={imgHardware} ratio={0.94} fy={0.5} ab={1.0} f={C.red} tag="Live aus dem Labor" />
      </Zeit>
      <Zeit von={7.4}>
        {S.map(([ic, n, f, at], i) => <Etikett key={n} x={1160} y={225 + i * 265} w={650} h={235} ab={at - 0.3} f={f} icon={ic} t={n} size={42} />)}
      </Zeit>
      <Karte x={110} y={725} w={1000} h={260} f={C.blue} ab={1.8}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 36, fontWeight: 700, color: C.mute }}>Die meisten Fehler sind</div>
        <div style={{ position: "absolute", left: 30, top: 80, fontSize: 84, fontWeight: 800, letterSpacing: -2 }}><Marker ab={word(0, "Speicherfragen")} bis={word(0, "Speicherfragen") + 1.6} f={C.red}>Speicherfragen</Marker></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Heimnetz oder öffentlich
const Heimnetz = () => {
  const { t, cue, word } = useCues();
  const p = word(1, "Port");
  const L = [[610, 450, 330, 770], [610, 450, 890, 770]];
  const pk = (a, b, s) => { const e = ((t * 0.7 + s) % 1); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; };
  return (
    <Buehne titel="Heimnetz oder öffentlich" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 6.4, x: 1100, y: 580, s: 1.04 }, NEUTRAL(12.5, 1.3)]}
      fokus={[R(word(0, "Heimnetz") - 0.2, 110, 225, 1000, 760, C.green), R(p - 0.1, 1250, 225, 560, 360, C.red), R(word(1, "Öffentlich") - 0.1, 1250, 640, 560, 345, C.orange)]} dim={0.3}>
      <Karte x={110} y={225} w={1000} h={760} f={C.green} ab={0.4} style={{ borderStyle: "dashed" }}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: C.green }}><Ic name="house" size={64} color={C.green} sw={1.8} />Dein Heimnetz</div>
      </Karte>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }}>
        {L.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={C.green} strokeWidth={6} strokeLinecap="round" opacity={ease(t, 1.2 + i * 0.3, 1.8 + i * 0.3) * 0.8} />)}
        {t > 2.0 && L.map((l, i) => { const q = pk([l[0], l[1]], [l[2], l[3]], i * 0.5); return <circle key={"p" + i} cx={q[0]} cy={q[1]} r={12} fill="#fff" style={{ filter: `drop-shadow(0 0 10px ${C.green})` }} />; })}
        <line x1={760} y1={450} x2={lerp(760, 1240, ease(t, p, p + 0.8))} y2={450} stroke={C.red} strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" />
      </svg>
      {[[610, 450, "wifi", "Router", C.blue, 0.8], [330, 770, "cpu", "Jetson", C.green, 1.0], [890, 770, "laptop", "Laptop", C.orange, 1.2]].map(([x, y, ic, n, f, at]) => (
        <div key={n} style={{ position: "absolute", left: x - 90, top: y - 90, width: 180, textAlign: "center" }}>
          <Kreis flow s={160} f={f} icon={ic} ab={at} glow={10} />
          <div style={{ fontSize: 38, fontWeight: 800, marginTop: 8, opacity: sp(t, at, 0.5) }}>{n}</div>
        </div>
      ))}
      <Zeit von={0.4} bis={p - 0.7}>
        <Karte x={1250} y={225} w={560} h={760} f={C.green} ab={0.7}>
          <div style={{ position: "absolute", left: 36, top: 30, fontSize: 38, fontWeight: 700, color: C.mute }}>Standard</div>
          <div style={{ position: "absolute", left: 36, top: 90, display: "flex", alignItems: "center", gap: 18, fontSize: 60, fontWeight: 800 }}><ZeichenSymbol name="house" size={100} color={C.green} sw={1.5} ab={0.9} dauer={1.0} />Nur im Heimnetz</div>
          <div style={{ position: "absolute", left: 36, top: 260, width: 490, fontSize: 40, fontWeight: 600, color: C.mute, lineHeight: 1.25 }}>Das ist der einfache Weg.</div>
          <div style={{ position: "absolute", left: 36, top: 400, width: 490, borderRadius: 18, background: "#08080a", border: `3px solid ${C.green}66`, padding: "20px 24px", boxSizing: "border-box", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 30, color: C.green, opacity: sp(t, 2.4, 0.5) }}>https://&lt;jetson-ip&gt;:8443</div>
        </Karte>
      </Zeit>
      <Karte x={1250} y={225} w={560} h={360} f={C.red} ab={p - 0.8}>
        <div style={{ position: "absolute", left: 30, top: 24 }}><ZeichenSymbol name="globe" size={110} color={C.red} sw={1.5} ab={p - 0.6} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 170, top: 36, fontSize: 48, fontWeight: 800 }}>Internet</div>
        <div style={{ position: "absolute", left: 30, top: 170, width: 500, fontSize: 40, fontWeight: 700, lineHeight: 1.2, opacity: sp(t, p + 0.6, 0.5) }}>Port nicht im Router weiterleiten</div>
        <div style={{ position: "absolute", right: 24, bottom: 20 }}><ZeichenSymbol name="x" size={90} color={C.red} sw={2.8} ab={p + 1.0} dauer={0.5} /></div>
      </Karte>
      <Etikett x={1250} y={640} w={560} h={345} ab={word(1, "Öffentlich") - 0.2} f={C.orange} icon="rocket" t="Öffentlich betreiben" size={46} sub="ein eigenes Projekt" subsize={40} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "das-ziel": Ziel, "das-brauchst-du": Brauchst, "sechs-schritte": Schritte, "wenn-etwas-nicht-klappt": Speicher, "heimnetz-oder-oeffentlich": Heimnetz,
};
