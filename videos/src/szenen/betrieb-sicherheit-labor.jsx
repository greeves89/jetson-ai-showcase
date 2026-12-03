// Studio-Stil (docs/videos-stil-studio.md): Betrieb und Sicherheit mit echter Port-Tabelle der Live-Seite, Terminal, Zugriffsprotokoll und Schutzstufen.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { R, NEUTRAL, MONO, Etikett, Bild, Tipp, Kachel, Stempel, Streich, Pfeil2, Lauf, Terminal, Fenster, anteil } from "../studio-r3a.jsx";
import ports from "../img/studio/betrieb-sicherheit-ports.png";

// Platine als einfache Zeichnung (Kühlkörper, Lüfter, Anschlüsse)
const Platine = ({ x, y, s = 1, ab = 0, f = C.green }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  return (
    <svg width={560 * s} height={380 * s} viewBox="0 0 560 380" style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, p * 1.5), transform: `scale(${0.9 + 0.1 * p})` }}>
      <rect x={10} y={10} width={540} height={360} rx={26} fill="#10402a" stroke={f} strokeWidth={5} />
      <rect x={70} y={50} width={300} height={220} rx={14} fill="#1a1a1c" stroke="#3a3a3c" strokeWidth={4} />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={90 + i * 31} y1={60} x2={90 + i * 31} y2={260} stroke="#3a3a3c" strokeWidth={8} />)}
      <circle cx={220} cy={160} r={78} fill="#0b0b0d" stroke="#4a4a4e" strokeWidth={4} />
      <g transform={`rotate(${t * 300} 220 160)`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M220 160 L205 92 Q220 82 235 92 Z" fill="#5a5a5e" transform={`rotate(${a} 220 160)`} />)}</g>
      <circle cx={220} cy={160} r={14} fill="#2c2c2e" />
      <rect x={400} y={60} width={120} height={70} rx={10} fill="#2a2a2e" stroke="#4a4a4e" strokeWidth={3} />
      <rect x={400} y={150} width={120} height={50} rx={10} fill="#2a2a2e" stroke="#4a4a4e" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={70 + i * 82} y={300} width={64} height={46} rx={8} fill="#2a2a2e" stroke={i === 3 ? C.blue : "#4a4a4e"} strokeWidth={3} />)}
      {[[40, 40], [520, 40], [40, 340], [520, 340]].map(([cx, cy]) => <circle key={cx + cy} cx={cx} cy={cy} r={9} fill="#c9a227" />)}
    </svg>
  );
};

// ---------- 1 Nur ein Gerät getestet
const Eins = () => {
  const { t, cue, word, end, dur } = useCues();
  const prueft = cue(1);
  const lines = [
    { at: prueft + 0.4, text: "bash scripts/check.sh", prompt: true },
    { at: prueft + 2.2, text: "[OK]       Architektur aarch64", f: C.green },
    { at: prueft + 2.8, text: "[OK]       Gerät: Jetson Orin Nano", f: C.green },
    { at: prueft + 3.4, text: "[WARNUNG]  Bei anderen Geräten: nicht getestet", f: C.orange },
  ];
  return (
    <Buehne titel="Nur ein Gerät getestet" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04, d: 1.3 }, { t: prueft - 0.2, x: 1200, y: 600, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, 110, 205, 820, 790, C.green), R(word(0, "ein einziges") - 0.1, 960, 205, 850, 360, C.mute), R(prueft, 960, 600, 850, 395, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={820} h={790} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 38, fontWeight: 800, color: C.green }}>Das Referenzgerät</div>
        <div style={{ position: "absolute", left: 36, top: 80, fontSize: 32, fontWeight: 500, color: C.mute }}>Jetson Orin Nano, 8 GB</div>
      </Karte>
      <Platine x={240} y={330} s={0.9} ab={0.5} />
      <Stempel x={230} y={760} t="REFERENZGERÄT" f={C.green} ab={word(0, "ein einziges") + 0.2} rot={-5} size={52} />
      <Karte x={960} y={205} w={850} h={360} f={C.mute} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 34, fontWeight: 800, color: C.mute }}>Andere Geräte: nicht getestet</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 40 + i * 270, top: 110, width: 240, height: 200, borderRadius: 24, border: `4px dashed ${C.mute}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, fontWeight: 900, color: C.mute, opacity: sp(t, word(0, "ein einziges") + i * 0.3, 0.5) }}>?</div>
        ))}
      </Karte>
      <Terminal x={960} y={600} w={850} h={395} ab={prueft - 0.3} titel="Auf deinem Gerät prüfen" lines={lines} size={30} />
    </Buehne>
  );
};

// ---------- 2 Ports
const Ports = () => {
  const { t, cue, word, end, dur } = useCues();
  const B = { x: 110, y: 215, w: 1700, h: Math.round((1700 * 528) / 1792) };
  const r1 = anteil(B, 0.0, 0.31, 1, 0.19), r2 = anteil(B, 0.0, 0.5, 1, 0.26), r3 = anteil(B, 0.0, 0.76, 1, 0.24);
  const a = word(0, "einen Port"), b = word(1, "Ollama");
  const lines = [
    { at: 1.4, text: "# Welche Ports hören auf diesem Gerät?", f: C.mute, cps: 40 },
    { at: word(1, "ss -tlnp") - 0.2, text: "ss -tlnp", prompt: true },
    { at: word(1, "ss -tlnp") + 1.5, text: "LISTEN  0.0.0.0:8443    uvicorn", f: C.green },
    { at: word(1, "ss -tlnp") + 2.2, text: "LISTEN  0.0.0.0:11434   ollama", f: C.orange },
  ];
  return (
    <Buehne titel="Ports" f={C.red}
      kamera={[NEUTRAL(0), { t: a, x: 960, y: 520, s: 1.04, d: 1.3 }, { t: b - 0.4, x: 960, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.4, B.x, B.y, B.w, B.h, C.red), R(a - 0.2, r1.x, r1.y, r1.w, r1.h, C.green), R(word(0, "nicht im Router") - 0.3, r1.x, r1.y, r1.w, r1.h, C.red), R(b - 0.2, r2.x, r2.y, r2.w, r2.h, C.orange), R(word(1, "ss -tlnp") - 0.3, 110, 745, 1700, 250, C.green), R(word(1, "noch nicht") - 0.2, r2.x, r2.y, r2.w, r2.h, C.orange)]} dim={0.4}>
      <Bild {...B} src={ports} ab={0.2} f={C.red} fit="fill" zoom={[1, 1]} />
      <Terminal x={110} y={745} w={1700} h={250} ab={1.0} titel="Am Referenzgerät" lines={lines} size={32} />
      <Stempel x={1380} y={790} t="OFFENER PUNKT" f={C.orange} ab={word(1, "noch nicht")} rot={-4} size={40} />
    </Buehne>
  );
};

// ---------- 3 Datenort und Logs
const Logs = () => {
  const { t, cue, word, end, dur } = useCues();
  const rows = [
    ["203.0.113.7", "GET", "/", "200"],
    ["203.0.113.9", "POST", "/api/chat", "200"],
    ["203.0.113.7", "GET", "/static/app.js", "200"],
    ["203.0.113.12", "POST", "/api/transcribe", "200"],
    ["203.0.113.9", "GET", "/hardware", "200"],
  ];
  const lg = cue(1);
  const col = [[C.blue, "Adresse", word(1, "Adresse"), 20], [C.orange, "Methode", word(1, "Methode"), 270], [C.green, "Pfad", word(1, "Pfad"), 470], [C.red, "Status", word(1, "Status"), 790]];
  const ssd = word(0, "SSD"), ram = word(0, "Arbeitsspeicher"), db = word(0, "keine Datenbank");
  const fr = cue(2);
  return (
    <Buehne titel="Datenort und Logs" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 1150, y: 560, s: 1.04, d: 1.3 }, { t: lg - 0.2, x: 700, y: 600, s: 1.04, d: 1.3 }, { t: fr - 0.2, x: 1200, y: 640, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(ssd - 0.3, 1150, 205, 660, 330, C.blue), R(lg, 110, 205, 1000, 790, C.blue), R(word(1, "Eingabetexte") - 0.1, 140, 730, 940, 120, C.red), R(fr - 0.1, 1150, 560, 660, 200, C.orange), R(word(2, "Journal") - 0.1, 1150, 785, 660, 210, C.blue)]} dim={0.4}>
      <Fenster x={110} y={205} w={1000} h={790} titel="Zugriffsprotokoll" icon="list" f={C.blue} ab={0.2} bg="#0d0f12" />
      {col.map(([f, n, at, x]) => <div key={n} style={{ position: "absolute", left: 140 + x, top: 300, padding: "4px 16px", borderRadius: 999, background: f + "30", border: `3px solid ${f}`, fontSize: 28, fontWeight: 800, color: f, opacity: sp(t, at - 0.2, 0.4) }}>{n}</div>)}
      {rows.map((r, i) => {
        const at = 1.0 + i * 0.8;
        return (
          <div key={i} style={{ position: "absolute", left: 140, top: 375 + i * 62, width: 940, fontFamily: MONO, fontSize: 28, lineHeight: "50px", opacity: sp(t, at, 0.3), whiteSpace: "pre" }}>
            <span style={{ position: "absolute", left: 30, color: C.blue }}>{r[0]}</span>
            <span style={{ position: "absolute", left: 300, color: C.orange }}>{r[1]}</span>
            <span style={{ position: "absolute", left: 480, color: C.green }}>{r[2]}</span>
            <span style={{ position: "absolute", left: 810, color: C.red }}>{r[3]}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 140, top: 740, width: 940, height: 100, borderRadius: 22, border: `3px dashed ${C.red}`, display: "flex", alignItems: "center", gap: 18, padding: "0 28px", boxSizing: "border-box", fontSize: 38, fontWeight: 700, color: C.red, opacity: sp(t, word(1, "Eingabetexte"), 0.5) }}>
        <Ic name="edit" size={50} color={C.red} sw={1.8} />Eingabetext: steht nicht im Protokoll
        <Streich x={20} y={50} w={880} ab={word(1, "Eingabetexte") + 0.6} f={C.red} />
      </div>
      <Karte x={1150} y={205} w={660} h={330} f={C.blue} ab={0.6}>
        <div style={{ position: "absolute", left: 32, top: 18, fontSize: 36, fontWeight: 800, color: C.blue }}>Alles auf dem Jetson</div>
        {[["ssd", "Modelle auf der SSD", C.blue, ssd], ["layers", "Sitzungen im Arbeitsspeicher", C.orange, ram], ["database", "Keine Datenbank", C.red, db]].map(([ic, n, f, at], i) => (
          <div key={n} style={{ position: "absolute", left: 32, top: 90 + i * 78, width: 596, height: 66, borderRadius: 18, background: "#1f1f23", border: `3px solid ${t > at ? f : "#3a3a3c"}`, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", boxSizing: "border-box", fontSize: 32, fontWeight: 700, opacity: sp(t, 1.0 + i * 0.3, 0.4) }}>
            <Ic name={ic} size={42} color={f} sw={1.7} />{n}
            {i === 2 && <Streich x={14} y={33} w={560} ab={db + 0.4} f={C.red} sw={7} />}
          </div>
        ))}
      </Karte>
      <Karte x={1150} y={560} w={660} h={200} f={C.orange} ab={1.6}>
        <div style={{ position: "absolute", left: 30, top: 36 }}><ZeichenSymbol name="hourglass" size={100} color={C.orange} sw={1.6} ab={fr} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 160, top: 34, width: 480, fontSize: 38, fontWeight: 800, lineHeight: 1.15 }}>{t > fr ? "Keine feste Aufbewahrungsfrist" : "Aufbewahrung?"}</div>
        <div style={{ position: "absolute", left: 160, top: 140, fontSize: 30, color: C.mute, fontWeight: 600, opacity: sp(t, fr + 0.4, 0.4) }}>nicht eingestellt</div>
      </Karte>
      <Karte x={1150} y={785} w={660} h={210} f={C.blue} ab={2.2}>
        <div style={{ position: "absolute", left: 30, top: 36 }}><ZeichenSymbol name="layers" size={100} color={C.blue} sw={1.6} ab={word(2, "Journal")} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 160, top: 34, width: 480, fontSize: 38, fontWeight: 800, lineHeight: 1.15 }}>{t > word(2, "Journal") ? "Journal im Arbeitsspeicher" : "Journal?"}</div>
        <div style={{ position: "absolute", left: 160, top: 140, fontSize: 30, color: C.mute, fontWeight: 600, opacity: sp(t, word(2, "Journal") + 0.4, 0.4) }}>am Referenzgerät</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Schutz der App
const Schutz = () => {
  const { t, cue, word, end, dur } = useCues();
  const G = [["shield", "Herkunftsprüfung", C.blue, word(0, "Herkunftsprüfung")], ["list", "Hostliste", C.green, word(0, "Erlaubnisliste")], ["gauge", "Ratenbegrenzung", C.orange, word(0, "mehreren Stellen") + 0.4], ["ruler", "Eingabegrenzen", C.red, word(0, "mehreren Stellen") + 0.9]];
  const gx = (i) => 520 + i * 270;
  const fb = cue(1), nu = cue(2);
  const lane = (u) => [[170, 440], [gx(0) - 60, 440], [gx(1) - 60, 440], [gx(2) - 60, 440], [gx(3) - 60, 440], [1590, 440]];
  const bounce = ease(t, 2.2, 2.9) * (1 - ease(t, 2.9, 3.6));
  return (
    <Buehne titel="Schutz der App" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04, d: 1.3 }, { t: fb - 0.2, x: 960, y: 700, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[...G.map((g, i) => R(g[3] - 0.2, gx(i) - 100, 320, 200, 260, g[2])), R(fb, 110, 670, 830, 325, C.orange), R(nu, 980, 670, 830, 325, C.red)]} dim={0.4}>
      <Karte x={110} y={205} w={1700} h={440} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 36, fontWeight: 800, color: C.mute }}>Eine Anfrage auf dem Weg zur App</div>
      </Karte>
      <div style={{ position: "absolute", left: 150, top: 380, width: 100, textAlign: "center", opacity: sp(t, 0.5, 0.5) }}><Ic name="laptop" size={90} color={C.text} sw={1.6} /><div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>Anfrage</div></div>
      <div style={{ position: "absolute", left: 1550, top: 380, width: 140, textAlign: "center", opacity: sp(t, 0.7, 0.5) }}><Ic name="cpu" size={90} color={C.green} sw={1.6} /><div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>App</div></div>
      <Pfeil2 x1={270} y1={440} x2={1540} y2={440} ab={0.7} dauer={1.2} f={C.mute} sw={5} />
      {G.map(([ic, n, f, at], i) => {
        const p = sp(t, at - 0.3, 0.6);
        return (
          <div key={n} style={{ position: "absolute", left: gx(i) - 90, top: 330, width: 180, opacity: Math.min(1, p * 1.5), transform: `scale(${0.8 + 0.2 * p})` }}>
            <div style={{ width: 180, height: 200, borderRadius: 36, background: f + "22", border: `5px solid ${f}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${24 * p}px ${f}66` }}><Ic name={ic} size={96} color={f} sw={1.6} /></div>
            <div style={{ marginTop: 14, width: 260, marginLeft: -40, textAlign: "center", fontSize: 28, fontWeight: 800 }}>{n}</div>
          </div>
        );
      })}
      <Lauf pts={[[290, 440], [1520, 440]]} ab={1.6} bis={fb + 1} dauer={2.6} f={C.green} r={16} />
      {bounce > 0 && <div style={{ position: "absolute", left: 290 + (gx(0) - 100 - 290) * Math.min(1, bounce * 1.3) - 16 - 90 * Math.max(0, bounce - 0.7), top: 424, width: 32, height: 32, borderRadius: 16, background: C.red, boxShadow: `0 0 26px ${C.red}` }} />}
      {t > 2.5 && <div style={{ position: "absolute", left: gx(0) - 220, top: 540, opacity: sp(t, 2.5, 0.3) }}><ZeichenSymbol name="x" size={70} color={C.red} sw={3} ab={2.5} dauer={0.4} /></div>}
      <Karte x={110} y={670} w={830} h={325} f={C.orange} ab={1.4}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", gap: 16, alignItems: "center", fontSize: 38, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="lock" size={64} color={C.orange} ab={1.6} />Für den Firmenbetrieb</div>
        {["Zugriff im Netz beschränken", "oder Proxy mit Anmeldung"].map((tx, i) => <div key={tx} style={{ position: "absolute", left: 36, top: 130 + i * 90, width: 760, height: 76, borderRadius: 22, background: "#1f1f23", border: `3px solid ${C.orange}`, boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center", fontSize: 36, fontWeight: 700, opacity: sp(t, fb + 0.6 + i * 0.7, 0.4) }}>{tx}</div>)}
      </Karte>
      <Karte x={980} y={670} w={830} h={325} f={C.red} ab={2.0}>
        <div style={{ position: "absolute", left: 40, top: 40 }}><ZeichenSymbol name="users" size={150} color={C.red} sw={1.4} ab={2.2} dauer={1.1} /></div>
        <Streich x={30} y={30} w={170} h={170} ab={nu + 1.0} f={C.red} sw={10} />
        <div style={{ position: "absolute", left: 260, top: 80, width: 520, fontSize: 56, fontWeight: 800, lineHeight: 1.15 }}>{t > nu ? "Keine Nutzerverwaltung" : "Nutzerverwaltung?"}</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Updates
const Updates = () => {
  const { t, cue, word, end, dur } = useCues();
  const nz = word(0, "Neustart") + 0.7;
  const druck = ease(t, nz - 0.15, nz) * (1 - ease(t, nz, nz + 0.2));
  const tot = ease(t, nz + 0.6, nz + 1.0);
  const rot = ease(t, nz + 0.1, nz + 1.4) * 360;
  const ck = cue(1);
  const chats = [["Chat 1", "Erklär mir, wie ein Neuron rechnet.", "Ein Neuron multipliziert die Eingaben mit Gewichten und"], ["Chat 2", "Fasse den Text in drei Sätzen zusammen.", "Der Text beschreibt, wie das Labor aufgebaut"], ["Chat 3", "Was heißt Quantisierung?", "Quantisierung speichert jede Zahl mit weniger"]];
  const lines = [
    { at: ck + 0.3, text: "bash scripts/check.sh", prompt: true },
    { at: ck + 1.8, text: "[OK]       Architektur aarch64", f: C.green },
    { at: ck + 2.3, text: "[OK]       Gerät: Jetson Orin Nano", f: C.green },
    { at: ck + 2.8, text: "[OK]       Ollama antwortet", f: C.green },
    { at: ck + 3.3, text: "[OK]       Port 8443 belegt vom Dienst jetson-showcase", f: C.green },
    { at: ck + 3.9, text: "Ergebnis: 4 OK, 0 Warnung(en), 0 Fehler", f: "#fff" },
    { at: ck + 4.4, text: "Alles bereit.", f: C.green },
  ];
  return (
    <Buehne titel="Updates" f={C.orange}
      kamera={[NEUTRAL(0), { t: nz - 0.5, x: 960, y: 560, s: 1.04, d: 1.3 }, { t: ck - 0.2, x: 1200, y: 620, s: 1.04, d: 1.3 }, NEUTRAL(dur - 0.8, 1.2)]}
      fokus={[R(0.3, 110, 205, 650, 790, C.blue), R(nz - 0.3, 800, 205, 1010, 200, C.orange), R(nz + 0.6, 110, 205, 650, 790, C.red), R(ck, 800, 430, 1010, 565, C.green)]} dim={0.4}>
      {chats.map(([n, q, a], i) => {
        const at = 0.3 + i * 0.3;
        const f = tot > 0.5 ? C.red : C.blue;
        return (
          <Karte key={n} x={110} y={205 + i * 270} w={650} h={250} f={f} ab={at}>
            <div style={{ position: "absolute", left: 28, top: 16, fontSize: 30, fontWeight: 800, color: f, display: "flex", alignItems: "center", gap: 10 }}><Ic name="message" size={36} color={f} sw={1.8} />{n}</div>
            <div style={{ position: "absolute", left: 28, top: 70, width: 590, fontSize: 28, fontWeight: 600, color: C.mute }}>{q}</div>
            <Tipp ab={at + 0.6} cps={14} text={a} x={28} y={120} w={590} size={30} lines={2} f={f} ende={nz + 0.6} />
            <div style={{ position: "absolute", left: 0, top: 0, width: 650, height: 250, borderRadius: 28, background: "rgba(40,0,0,0.78)", opacity: tot, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 40, fontWeight: 800, color: C.red }}><Ic name="wifiOff" size={64} color={C.red} sw={1.8} />Verbindung getrennt</div>
          </Karte>
        );
      })}
      <Karte x={800} y={205} w={1010} h={200} f={C.orange} ab={0.5}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 420, height: 120, borderRadius: 60, background: C.orange, color: "#000", fontSize: 50, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${1 - 0.1 * druck})`, boxShadow: `0 0 ${50 * druck}px ${C.orange}` }}><div style={{ transform: `rotate(${rot}deg)`, display: "flex" }}><Ic name="refresh" size={64} color="#000" sw={2.4} /></div>Neustart</div>
        <div style={{ position: "absolute", left: 520, top: 60, width: 460, fontSize: 40, fontWeight: 800, lineHeight: 1.2, color: tot > 0.5 ? C.red : C.mute }}>{tot > 0.5 ? "Chats und Verbindungen beendet" : "Dienst wird neu gestartet"}</div>
      </Karte>
      <Terminal x={800} y={430} w={1010} h={565} ab={ck - 0.4} titel="Nach dem Neustart prüfen" lines={lines} size={31} />
      <Ton name="klick" at={nz} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "nur-ein-geraet-getestet": Eins, ports: Ports, "datenort-und-logs": Logs, "schutz-der-app": Schutz, updates: Updates,
};
