// Studio-Stil (docs/videos-stil-studio.md): echte Einwilligung und echte Zustimmungen aus dem Labor, Ablauf mit Kamera.
import React from "react";
import { useCues, sp, ease, lin, lerp, C, rnd } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Etikett, Fenster, Bildkarte, Tipp, Pfeil, Rund, R, NEUTRAL, MONO } from "../studio-r2a.jsx";
import { Ring } from "../bausteine-uc.jsx";
import einwilligung from "../img/studio/ist-das-sicher-einwilligung.png";
import zustimmungen from "../img/studio/ist-das-sicher-zustimmungen.png";

// ---------- 1 Die kurze Antwort
const Kurz = () => {
  const { t, cue, word, end } = useCues();
  const R3 = [["user", "Kein Konto", word(0, "Konto")], ["card", "Keine Bezahlung", word(0, "bezahlst")], ["megaphone", "Keine Werbung", word(0, "Werbung")]];
  const tA = word(1, "aufnimmst"), tT = word(1, "eintippst");
  const flug = (at) => { const p = ease(t, at, at + 1.0); return p; };
  return (
    <Buehne titel="Die kurze Antwort" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1260, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 150, C.blue), ...R3.map((r, i) => R(r[2] - 0.2, 110, 395 + i * 200, 900, 180, C.red)), R(cue(1), 1060, 215, 750, 780, C.green)]} dim={0.3}>
      <Etikett x={110} y={215} w={900} h={150} ab={0.4} f={C.blue} icon="cap" t="Das KI-Labor ist ein Lernangebot" size={42} />
      {R3.map(([ic, tx, at], i) => {
        const s = ease(t, at + 0.2, at + 0.8);
        return (
          <Karte key={tx} x={110} y={395 + i * 200} w={900} h={180} f={C.red} ab={Math.min(at - 0.3, 0.9 + i * 0.5)}>
            <div style={{ position: "absolute", left: 40, top: 36, width: 108, height: 108 }}>
              <Ic name={ic} size={108} color={C.mute} sw={1.4} />
              <svg style={{ position: "absolute", left: -10, top: -10, width: 128, height: 128, overflow: "visible" }}><line x1={6} y1={6} x2={6 + 116 * s} y2={6 + 116 * s} stroke={C.red} strokeWidth={12} strokeLinecap="round" /></svg>
            </div>
            <div style={{ position: "absolute", left: 190, top: 0, height: 180, display: "flex", alignItems: "center", fontSize: 58, fontWeight: 800 }}>{tx}</div>
          </Karte>
        );
      })}
      <Karte x={1060} y={215} w={750} h={780} f={C.green} ab={cue(1) - 0.8}>
        <div style={{ position: "absolute", left: 0, top: 30, width: 750, textAlign: "center", fontSize: 40, fontWeight: 800, color: C.green }}>Der Rechner dahinter</div>
        <div style={{ position: "absolute", left: 255, top: 110 }}><ZeichenSymbol name="server" size={240} color={C.green} sw={1.2} ab={cue(1) - 0.4} dauer={1.2} /></div>
        {[["mic", "Aufnahme", tA, 40, 440], ["edit", "Eingetippter Text", tT, 40, 540]].map(([ic, n, at, x0, y0]) => {
          const p = flug(at), x = lerp(x0, 250, p), y = lerp(y0, 230, p);
          return <div key={n} style={{ position: "absolute", left: x, top: y, height: 82, padding: "0 26px", borderRadius: 41, background: C.blue + "33", border: `3px solid ${C.blue}`, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 700, opacity: sp(t, at - 0.3, 0.4) * (1 - ease(t, at + 0.7, at + 1.1)), transform: `scale(${lerp(1, 0.4, p)})`, whiteSpace: "nowrap" }}><Ic name={ic} size={42} color={C.blue} sw={2} />{n}</div>;
        })}
        <div style={{ position: "absolute", left: 40, top: 620, width: 670, height: 130, borderRadius: 26, background: C.green + "22", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 24, opacity: sp(t, tT + 1.0, 0.6) }}>
          <div style={{ fontSize: 100, fontWeight: 800, color: C.green, lineHeight: 1 }}>0</div>
          <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.15 }}>Dateien dauerhaft<br />abgelegt</div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Kamera und Mikrofon
const KamMik = () => {
  const { t, cue, word, end } = useCues();
  const tB = word(0, "Browser");
  const druck = ease(t, tB + 1.4, tB + 1.55) * (1 - ease(t, tB + 1.7, tB + 1.9));
  return (
    <Buehne titel="Kamera und Mikrofon" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: tB - 0.6, x: 960, y: 560, s: 1.02, d: 1.4 }, { t: cue(1) - 0.2, x: 1300, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.6, 110, 215, 420, 780, C.blue), R(word(0, "ausdrücklich") - 0.2, 267, 776, 241, 40, C.green), R(tB - 0.3, 590, 215, 700, 420, C.orange), R(cue(1), 1330, 215, 480, 380, C.red), R(word(1, "Beides") - 0.1, 1330, 620, 480, 375, C.blue)]} dim={0.35}>
      <Bildkarte src={einwilligung} W={1040} H={1930} x={110} y={215} w={420} h={780} ab={0.2} f={C.blue} r={26} cover={false} />
      <Rund x={470} y={200} s={80} f={C.blue} t="1" ab={0.6} />
      <Etikett x={590} y={670} w={700} h={140} ab={0.6} f={C.green} icon="shield" t="Nie von allein" size={46} sub="Kamera und Mikrofon bleiben aus" />
      <Etikett x={590} y={830} w={700} h={165} ab={word(0, "ausdrücklich") - 0.3} f={C.blue} icon="check" t="Erst du, dann dein Browser" size={42} sub="Zwei Zustimmungen nacheinander" />
      <Pfeil x1={535} y1={420} x2={585} y2={420} ab={tB - 0.9} f={C.mute} w={7} />
      <Karte x={590} y={215} w={700} h={420} f={C.orange} ab={tB - 0.5}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 600, color: C.mute }}><Ic name="lock" size={36} color={C.mute} sw={1.8} />Dein Browser fragt</div>
        <div style={{ position: "absolute", left: 30, top: 90, width: 640, fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Diese Seite möchte Kamera und Mikrofon verwenden</div>
        <div style={{ position: "absolute", left: 30, top: 250, display: "flex", gap: 24 }}>
          <Ic name="camera" size={64} color={C.orange} sw={1.6} /><Ic name="mic" size={64} color={C.orange} sw={1.6} />
        </div>
        <div style={{ position: "absolute", left: 30, top: 330, width: 290, height: 70, borderRadius: 35, background: "#3a3a3c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>Nicht zulassen</div>
        <div style={{ position: "absolute", left: 350, top: 330, width: 320, height: 70, borderRadius: 35, background: druck > 0.5 ? C.green : C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#000", transform: `scale(${1 - 0.1 * druck})` }}>Zulassen</div>
      </Karte>
      <Rund x={1250} y={200} s={80} f={C.orange} t="2" ab={tB - 0.2} />
      <Etikett x={1330} y={215} w={480} h={380} ab={cue(1)} f={C.red} icon="trash" t="Nichts wird gespeichert" size={46} sub="Weder Bild noch Aufnahme" />
      <Karte x={1330} y={620} w={480} h={375} f={C.blue} ab={word(1, "Beides") - 0.3}>
        <div style={{ position: "absolute", left: 0, top: 36, width: 480, textAlign: "center", fontSize: 150, fontWeight: 800, color: C.blue, lineHeight: 1 }}>16+</div>
        <div style={{ position: "absolute", left: 0, top: 215, width: 480, textAlign: "center", fontSize: 42, fontWeight: 800 }}>Ab 16 Jahren gedacht</div>
        <div style={{ position: "absolute", left: 0, top: 285, width: 480, textAlign: "center", fontSize: 30, fontWeight: 600, color: C.mute }}>Jüngere mit Einverständnis der Eltern</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Was du eintippst
const Tippst = () => {
  const { t, cue, word, end } = useCues();
  const TXT = "Mein Lernplan für die Mathearbeit am Dienstag";
  const tV = word(1, "verfallen");
  const rest = 1 - ease(t, tV + 0.2, tV + 3.2);
  const aufl = tV + 2.8;
  return (
    <Buehne titel="Was du eintippst" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 450, s: 1.02 }, { t: cue(1) - 0.2, x: 960, y: 650, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 720, 330, C.blue), R(word(0, "kleinen") - 0.3, 900, 215, 440, 330, C.green), R(tV - 0.2, 110, 580, 1700, 415, C.orange), R(word(1, "Cloud") - 0.1, 1400, 215, 410, 330, C.red)]} dim={0.3}>
      <Fenster x={110} y={215} w={720} h={330} titel="Chat" icon="message" f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 28, top: 30, width: 664 }}>
          <Tipp ab={0.8} text={TXT} size={44} f={C.blue} cps={24} />
        </div>
      </Fenster>
      <Pfeil x1={840} y1={380} x2={895} y2={380} ab={2.8} f={C.mute} w={8} />
      <Karte x={900} y={215} w={440} h={330} f={C.green} ab={word(0, "kleinen") - 0.8}>
        <div style={{ position: "absolute", left: 120, top: 30 }}><ZeichenSymbol name="cpu" size={200} color={C.green} sw={1.3} ab={word(0, "kleinen") - 0.5} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 0, top: 250, width: 440, textAlign: "center", fontSize: 31, fontWeight: 800 }}>Kleiner Rechner dahinter</div>
      </Karte>
      <Karte x={1400} y={215} w={410} h={330} f={C.red} ab={word(1, "Cloud") - 0.6}>
        <div style={{ position: "absolute", left: 105, top: 30 }}><ZeichenSymbol name="cloud" size={200} color={C.mute} sw={1.3} ab={word(1, "Cloud") - 0.4} /></div>
        <svg style={{ position: "absolute", left: 105, top: 30, width: 200, height: 200, overflow: "visible" }}><line x1={20} y1={20} x2={20 + 160 * ease(t, word(1, "nicht beteiligt") - 0.1, word(1, "nicht beteiligt") + 0.6)} y2={20 + 160 * ease(t, word(1, "nicht beteiligt") - 0.1, word(1, "nicht beteiligt") + 0.6)} stroke={C.red} strokeWidth={14} strokeLinecap="round" /></svg>
        <div style={{ position: "absolute", left: 0, top: 255, width: 410, textAlign: "center", fontSize: 36, fontWeight: 800, color: C.red }}>Keine Cloud</div>
      </Karte>
      <Karte x={110} y={580} w={1700} h={415} f={C.orange} ab={tV - 0.6}>
        <div style={{ position: "absolute", left: 40, top: 30, fontSize: 38, fontWeight: 800, color: C.orange }}>Sitzung verfällt nach 30 Minuten Ruhe</div>
        <div style={{ position: "absolute", left: 40, top: 110, width: 600, textAlign: "center", fontSize: 150, fontWeight: 800, color: C.orange, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          <Zaehler von={30} bis={0} ab={tV + 0.2} dauer={3.0} fmt={(v) => String(v).padStart(2, "0") + ":00"} />
        </div>
        <div style={{ position: "absolute", left: 40, top: 280, width: 600, textAlign: "center", fontSize: 36, fontWeight: 600, color: C.mute }}>Minuten Ruhe</div>
        <div style={{ position: "absolute", left: 700, top: 110, width: 940, height: 250, borderRadius: 26, background: "#18181b", border: `3px solid ${C.line}`, boxSizing: "border-box", padding: "34px 40px", fontSize: 56, fontWeight: 700, lineHeight: 1.3 }}>
          {TXT.split("").map((ch, i) => <span key={i} style={{ opacity: 1 - ease(t, aufl - 0.4 + rnd(i * 3.1) * 1.4, aufl + 0.2 + rnd(i * 3.1) * 1.4) }}>{ch}</span>)}
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Kein Echtdaten-Labor
const Echt = () => {
  const { t, cue, word, end } = useCues();
  const Z = [["Name: Erika Musterfrau", word(0, "Kundendaten")], ["Konto: DE00 1234 5678 90", word(0, "Personaldaten")], ["Befund: Diagnose und Medikation", word(0, "Gesundheitsdaten")]];
  const ok = word(1, "erfundene");
  const G = [["Kundendaten", word(0, "Kundendaten")], ["Personaldaten", word(0, "Personaldaten")], ["Gesundheitsdaten", word(0, "Gesundheitsdaten")]];
  return (
    <Buehne titel="Kein Echtdaten-Labor" f={C.red}
      kamera={[{ t: 0, x: 560, y: 560, s: 1.03 }, { t: ok - 0.5, x: 1200, y: 560, s: 1.03, d: 1.4 }, { t: cue(1) + 1.5, x: 960, y: 700, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 800, 420, C.red), R(ok - 0.2, 970, 215, 840, 420, C.green), R(word(0, "Vertrag") - 0.2, 110, 810, 840, 185, C.orange), R(word(1, "Schweigepflicht") - 0.2, 980, 810, 830, 185, C.red)]} dim={0.3}>
      <Karte x={110} y={215} w={800} h={420} f={C.red} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 36, fontWeight: 800, color: C.red }}>Echte Daten</div>
        {Z.map(([tx, at], i) => (
          <div key={tx} style={{ position: "absolute", left: 36, top: 100 + i * 100, fontSize: 38, fontWeight: 600, fontFamily: MONO, whiteSpace: "nowrap" }}>
            {tx}
            <div style={{ position: "absolute", left: -8, top: 22, width: 700 * ease(t, at + 0.3, at + 0.9), height: 8, background: C.red, borderRadius: 4 }} />
          </div>
        ))}
        <div style={{ position: "absolute", right: 30, top: 24, opacity: sp(t, word(0, "gehören") - 0.2, 0.5) }}><ZeichenSymbol name="x" size={70} color={C.red} sw={2.6} ab={word(0, "gehören")} dauer={0.5} /></div>
      </Karte>
      <Karte x={970} y={215} w={840} h={420} f={C.green} ab={ok - 0.8}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 36, fontWeight: 800, color: C.green }}>Erfundenes Beispiel</div>
        {["Name: Beispiel Frau A", "Bestellung: 3 Hefte, 1 Lineal", "Konto: nicht echt, nur Muster"].map((tx, i) => (
          <div key={tx} style={{ position: "absolute", left: 36, top: 100 + i * 100, fontSize: 38, fontWeight: 600, fontFamily: MONO, whiteSpace: "nowrap", opacity: sp(t, ok + i * 0.3, 0.5) }}>{tx}</div>
        ))}
        <div style={{ position: "absolute", right: 30, top: 24 }}><ZeichenSymbol name="check" size={70} color={C.green} sw={2.8} ab={ok + 1.0} dauer={0.6} /></div>
      </Karte>
      {G.map(([n, at], i) => (
        <Karte key={n} x={110 + i * 580} y={665} w={540} h={120} f={C.red} ab={at - 0.3} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", fontSize: 40, fontWeight: 800 }}>
            <Ic name="ban" size={56} color={C.red} sw={1.8} />{n}
          </div>
        </Karte>
      ))}
      <Etikett x={110} y={810} w={840} h={185} ab={word(0, "Vertrag") - 0.3} f={C.orange} icon="file" t="Lernangebot ohne Vertrag zur Auftragsverarbeitung" size={36} />
      <Etikett x={980} y={810} w={830} h={185} ab={word(1, "Schweigepflicht") - 0.3} f={C.red} icon="lock" t="Mit Schweigepflicht: keine Mandantendaten" size={38} />
    </Buehne>
  );
};

// ---------- 5 Was bleibt im Browser
const Browser = () => {
  const { t, cue, word, end } = useCues();
  const tL = word(1, "löschen") - 0.4;
  const ROW = [["circle", "Cookie kl_s", "hält deine Sitzung zusammen", word(0, "Cookie")], ["sliders", "Einstellungen", "Ansicht, Rolle, Lesemodus", word(0, "Merkzettel")], ["star", "Merkzettel Lernfortschritt", "nur wenn du ihn einschaltest", word(0, "Merkzettel") + 1.2], ["lock", "Gemerkte Zustimmungen", "Kamera, Mikrofon, Gesichter", word(0, "Einstellungen")]];
  const weg = (i) => ease(t, tL + 0.3 + i * 0.5, tL + 0.9 + i * 0.5);
  const n = ROW.reduce((a, _, i) => a + (1 - weg(i)), 0);
  return (
    <Buehne titel="Was bleibt im Browser" f={C.orange}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1250, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 900, 780, C.orange), R(word(1, "jederzeit") - 0.1, 1060, 215, 750, 274, C.green), R(cue(1) + 1.5, 1060, 860, 750, 135, C.blue)]} dim={0.3}>
      <Fenster x={110} y={215} w={900} h={780} titel="Browser: Websitedaten" icon="globe" f={C.orange} ab={0.2}>
        {ROW.map(([ic, a, b, at], i) => {
          const o = Math.min(1, sp(t, Math.min(at, 0.9 + i * 0.4) - 0.2, 0.5) * 1.5) * (1 - weg(i));
          return (
            <div key={a} style={{ position: "absolute", left: 30, top: 24 + i * 112, width: 840, height: 100, borderRadius: 22, background: "#232327", border: `3px solid ${weg(i) > 0 ? C.red : C.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 22, padding: "0 24px", opacity: o, transform: `translateX(${weg(i) * 120}px)` }}>
              {ic === "circle" ? <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={C.orange} strokeWidth={1.8} strokeLinecap="round"><path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5z" /><path d="M9 10h.01M13 15h.01M8 15h.01M16 13h.01" /></svg> : <Ic name={ic} size={56} color={C.orange} sw={1.8} />}
              <div><div style={{ fontSize: 38, fontWeight: 800 }}>{a}</div><div style={{ fontSize: 28, fontWeight: 500, color: C.mute }}>{b}</div></div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 30, top: 495, width: 840, height: 90, borderRadius: 22, background: C.red + "22", border: `3px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontSize: 42, fontWeight: 800, opacity: sp(t, tL, 0.5), color: C.red }}>
          <Ic name="trash" size={56} color={C.red} sw={1.8} />Alles löschen
        </div>
        <div style={{ position: "absolute", left: 30, top: 610, width: 840, textAlign: "center", fontSize: 38, fontWeight: 700, color: C.mute }}>Gespeichert: <span style={{ color: n > 0.5 ? C.orange : C.green, fontWeight: 800, fontSize: 52 }}>{Math.round(n)}</span></div>
      </Fenster>
      <Bildkarte src={zustimmungen} W={1792} H={656} x={1060} y={215} w={750} h={274} ab={word(1, "jederzeit") - 0.8} f={C.green} r={20}>
        {({ s, m }) => [146, 256, 366].map((y0, i) => { const [bx, by] = m(1490, y0); return <div key={i} style={{ position: "absolute", left: bx - 6, top: by - 6, width: 220 * s + 12, height: 88 * s + 12, borderRadius: 26 * s + 8, border: `4px solid ${C.green}`, boxShadow: `0 0 20px ${C.green}`, opacity: sp(t, word(1, "jederzeit") + 0.4 + i * 0.4, 0.4) }} />; })}
      </Bildkarte>
      <Etikett x={1060} y={520} w={750} h={150} ab={word(0, "Cookie") - 0.2} f={C.orange} icon="info" t="Nur deine Einstellungen" size={42} sub="Keine Inhalte, keine Aufnahmen" />
      <Etikett x={1060} y={690} w={750} h={150} ab={word(1, "löschen") - 0.4} f={C.red} icon="trash" t="Löschen kannst nur du" size={42} sub="Browser-Einstellungen, Websitedaten" />
      <Etikett x={1060} y={860} w={750} h={135} ab={word(1, "jederzeit")} f={C.green} icon="undo" t="Zustimmungen: ein Klick widerrufen" size={36} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "die-kurze-antwort": Kurz, "kamera-und-mikrofon": KamMik, "was-du-eintippst": Tippst, "kein-echtdaten-labor": Echt, "was-bleibt-im-browser": Browser,
};
