// Studio-Stil (docs/videos-stil-studio.md): Zeitleiste mit sechs Teilen, Handy-Wortvorschlag, Quellenzeile, Checkliste.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, ZeichenSymbol, Marker, Zaehler, Telefon, Ton } from "../studio.jsx";
import { Etikett, Tipp, Balken, R, NEUTRAL, MONO } from "../studio-r2a.jsx";

const PURP = "#bf5af2";

// ---------- 1 Sechs Teile
const Sechs = () => {
  const { t, cue, word, end } = useCues();
  const T = [["flag", "Einstieg", C.blue, word(1, "Einstieg")], ["help", "Was ist KI?", C.orange, word(1, "Was ist KI")], ["repeat", "Wie sie lernt", C.green, word(1, "wie sie lernt")], ["phone", "Beispiele aus dem Alltag", C.red, word(1, "Beispiele")], ["alert", "Grenzen", PURP, word(1, "Grenzen")], ["check", "Fazit", C.blue, word(1, "Fazit")]];
  const fertig = T.reduce((a, x) => a + ease(t, x[3], x[3] + 0.9), 0);
  return (
    <Buehne titel="Sechs Teile" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 520, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 640, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 840, 130, C.blue), R(word(0, "sechs") - 0.1, 970, 215, 840, 130, C.orange), ...T.map((x, i) => R(x[3] - 0.1, 110 + i * 287, 380, 265, 440, x[2]))]} dim={0.3}>
      <Etikett x={110} y={215} w={840} h={130} ab={0.5} f={C.blue} icon="clock" t="Fünf bis zehn Minuten" size={46} />
      <Etikett x={970} y={215} w={840} h={130} ab={word(0, "sechs") - 0.2} f={C.orange} icon="list" t="Sechs Teile, je etwa eine Minute" size={40} />
      {T.map(([ic, n, f, at], i) => (
        <Karte key={n} x={110 + i * 287} y={380} w={265} h={440} f={f} ab={Math.min(at - 0.3, 1.2 + i * 0.1)} r={28} style={{ opacity: undefined }}>
          <div style={{ position: "absolute", left: 20, top: 20, width: 64, height: 64, borderRadius: 32, background: f, color: "#000", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <div style={{ position: "absolute", left: 0, top: 110, width: 265, display: "flex", justifyContent: "center" }}><ZeichenSymbol name={ic} size={110} color={f} sw={1.5} ab={at} /></div>
          <div style={{ position: "absolute", left: 14, top: 250, width: 237, textAlign: "center", fontSize: 38, fontWeight: 800, lineHeight: 1.12 }}>{n}</div>
          <div style={{ position: "absolute", left: 0, top: 378, width: 265, textAlign: "center", fontSize: 30, fontWeight: 600, color: C.mute }}>etwa 1 Minute</div>
        </Karte>
      ))}
      <Karte x={110} y={850} w={1700} h={145} f={C.blue} ab={1.0} r={28}>
        <div style={{ position: "absolute", left: 36, top: 20, fontSize: 32, fontWeight: 700, color: C.mute }}>Redezeit</div>
        <Balken x={36} y={66} w={1260} h={52} p={fertig / 6} f={C.blue} />
        <div style={{ position: "absolute", left: 1330, top: 12, width: 340, textAlign: "right", fontSize: 92, fontWeight: 800, color: C.blue, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(fertig)}<span style={{ fontSize: 40, color: C.mute, fontWeight: 600 }}> Min</span></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Mit einem Beispiel anfangen
const Beispiel = () => {
  const { t, cue, word, end } = useCues();
  const tS = word(0, "Wortvorschlag");
  const wahl = ease(t, tS + 0.8, tS + 1.0);
  const sug = ["gleich", "später", "morgen"];
  return (
    <Buehne titel="Mit einem Beispiel anfangen" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.4, x: 1260, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 160, 200, 430, 800, C.green), R(tS + 0.2, 193, 500, 365, 70, C.green), R(cue(1) - 0.1, 700, 215, 1110, 780, C.orange)]} dim={0.3}>
      <Telefon x={160} y={200} w={430} h={800} f={C.green} ab={0.2}>
        <div style={{ position: "absolute", left: 24, top: 90, width: 364, fontSize: 40, fontWeight: 600, lineHeight: 1.25 }}>
          <Tipp ab={0.8} text="Heute Abend komme ich" size={40} f={C.green} cps={14} />
          {wahl > 0.5 && <span style={{ color: C.green, fontWeight: 800 }}> gleich</span>}
        </div>
        <div style={{ position: "absolute", left: 20, top: 320, width: 372, height: 70, borderRadius: 18, background: "#222226", display: "flex", alignItems: "center", justifyContent: "space-around", fontSize: 32, fontWeight: 700, opacity: sp(t, tS - 0.6, 0.5) }}>
          {sug.map((s, i) => <div key={s} style={{ padding: "6px 16px", borderRadius: 12, background: i === 0 ? C.green + (wahl > 0.2 ? "ff" : "55") : "transparent", color: i === 0 && wahl > 0.2 ? "#000" : C.text }}>{s}</div>)}
        </div>
        {[10, 9, 7].map((n, r) => (
          <div key={r} style={{ position: "absolute", left: 14 + r * 14, top: 430 + r * 100, display: "flex", gap: 8 }}>
            {Array.from({ length: n }).map((_, k) => <div key={k} style={{ width: 32, height: 80, borderRadius: 8, background: "#2c2c2e" }} />)}
          </div>
        ))}
      </Telefon>
      <Karte x={700} y={215} w={1110} h={780} f={C.orange} ab={0.4}>
        <div style={{ position: "absolute", left: 40, top: 28, display: "flex", alignItems: "center", gap: 20, fontSize: 52, fontWeight: 800, color: C.orange }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: C.orange, color: "#000", fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>Einstieg
        </div>
        <div style={{ position: "absolute", left: 40, top: 150, width: 1030, height: 150, borderRadius: 26, background: C.green + "1e", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 44, fontWeight: 800, opacity: sp(t, tS - 0.3, 0.5) }}>
          <Ic name="phone" size={70} color={C.green} sw={1.6} />Etwas, das alle kennen: der Wortvorschlag auf dem Handy
        </div>
        <div style={{ position: "absolute", left: 40, top: 340, fontSize: 38, fontWeight: 800, color: C.mute, opacity: sp(t, cue(1) - 0.3, 0.5) }}>Dann in zwei Sätzen: Was ist KI?</div>
        <div style={{ position: "absolute", left: 40, top: 410, width: 1030, height: 330, borderRadius: 26, background: "#18181b", border: `3px solid ${C.orange}`, boxSizing: "border-box", padding: "28px 36px", opacity: sp(t, cue(1) - 0.3, 0.5) }}>
          <Tipp ab={cue(1)} text="Eine KI ist ein Programm, das aus vielen Beispielen Muster lernt. Damit sagt sie voraus, was als Nächstes passt, zum Beispiel das nächste Wort." size={42} f={C.orange} cps={19} weight={600} />
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Jeder Teil mit Quelle
const Quelle = () => {
  const { t, cue, word, end } = useCues();
  const T = ["Einstieg", "Was ist KI?", "Wie sie lernt", "Beispiele aus dem Alltag", "Grenzen", "Fazit"];
  const tB = word(0, "Betreiber");
  const streich = ease(t, word(1, "einzige") + 0.2, word(1, "einzige") + 0.9);
  return (
    <Buehne titel="Jeder Teil mit Quelle" f={C.orange}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 640, s: 1.03, d: 1.4 }]}
      fokus={[R(0.6, 110, 215, 1700, 588, C.orange), R(cue(1), 110, 830, 840, 165, C.blue), R(cue(2), 980, 830, 830, 165, C.green)]} dim={0.3}>
      {T.map((n, i) => {
        const y = 215 + i * 100;
        const a = tB + 0.3 + i * 0.4;
        const ok = sp(t, a, 0.5);
        return (
          <React.Fragment key={n}>
            <Karte x={110} y={y} w={760} h={88} f={C.orange} ab={0.4 + i * 0.2} r={22} ton={i === 0}>
              <div style={{ position: "absolute", left: 20, top: 12, width: 64, height: 64, borderRadius: 32, background: C.orange, color: "#000", fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
              <div style={{ position: "absolute", left: 110, top: 0, height: 88, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800 }}>{n}</div>
            </Karte>
            <svg style={{ position: "absolute", left: 872, top: y + 44, width: 56, height: 10, overflow: "visible", opacity: ok }}><line x1={0} y1={0} x2={50} y2={0} stroke={C.green} strokeWidth={6} strokeDasharray="4 8" strokeLinecap="round" /></svg>
            <div style={{ position: "absolute", left: 930, top: y, width: 880, height: 88, borderRadius: 22, border: `3px ${ok > 0.3 ? "solid" : "dashed"} ${ok > 0.3 ? C.green : C.line}`, background: ok > 0.3 ? C.green + "1e" : "transparent", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 36, fontWeight: 700, color: ok > 0.3 ? C.text : C.mute }}>
              {ok > 0.3 ? <><ZeichenSymbol name="check" size={52} color={C.green} sw={2.8} ab={a + 0.1} dauer={0.5} />Quelle mit erkennbarem Betreiber</> : "Quelle fehlt noch"}
            </div>
          </React.Fragment>
        );
      })}
      <Karte x={110} y={830} w={840} h={165} f={C.blue} ab={cue(1) - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 22, display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 800, color: C.blue }}><ZeichenSymbol name="bulb" size={56} color={C.blue} sw={1.7} ab={cue(1)} />Das Labor hilft beim Verstehen</div>
        <div style={{ position: "absolute", left: 30, top: 98, fontSize: 40, fontWeight: 700, whiteSpace: "nowrap" }}>Als <span style={{ position: "relative", display: "inline-block" }}>einzige Quelle<span style={{ position: "absolute", left: -6, top: 24, width: `${streich * 100}%`, height: 7, background: C.red, borderRadius: 4 }} /></span> <span style={{ color: C.red, opacity: streich }}>reicht nicht</span></div>
      </Karte>
      <Karte x={980} y={830} w={830} h={165} f={C.green} ab={cue(2) - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 18, fontSize: 36, fontWeight: 800, color: C.green }}>Gute deutsche Quellen</div>
        <div style={{ position: "absolute", left: 30, top: 74, display: "flex", gap: 20 }}>
          {[["klicksafe", word(2, "klicksafe")], ["Bundeszentrale für politische Bildung", word(2, "Bundeszentrale")]].map(([n, at]) => (
            <div key={n} style={{ height: 70, padding: "0 24px", borderRadius: 35, background: C.green + "30", border: `3px solid ${C.green}`, display: "flex", alignItems: "center", fontSize: n.length > 12 ? 30 : 38, fontWeight: 800, opacity: sp(t, at - 0.2, 0.5), whiteSpace: "nowrap" }}>{n}</div>
          ))}
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 So gibst du Quellen an
const Angabe = () => {
  const { t, cue, word, end } = useCues();
  const P = [["Beispiel-Institut", "Betreiber", C.blue, word(0, "Betreiber")], ["KI einfach erklärt", "Titel", C.orange, word(0, "Titel")], ["2025", "Jahr", C.green, word(0, "Jahr")], ["https://www.example.org/ki-einfach", "Adresse", C.red, word(0, "Adresse")], ["abgerufen am 03.12.2026", "Abrufdatum", PURP, word(0, "Datum")]];
  const tA = word(1, "ändert");
  const wandel = ease(t, tA, tA + 1.0);
  return (
    <Buehne titel="So gibst du Quellen an" f={C.blue}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 700, s: 1.03, d: 1.4 }]}
      fokus={[R(0.6, 110, 215, 1700, 250, C.blue), R(tA - 0.2, 110, 610, 1130, 385, C.orange), R(word(1, "Abrufdatum") - 0.2, 1290, 610, 520, 385, PURP)]} dim={0.3}>
      <Karte x={110} y={215} w={1700} h={250} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 40, top: 28, width: 1620, fontSize: 48, fontWeight: 600, lineHeight: 1.7 }}>
          {P.map(([tx, , f, at], i) => (
            <React.Fragment key={tx}>
              <Marker ab={at} bis={at + 0.8} f={f}>{tx}</Marker>{i < 4 ? (i === 3 ? " (" : ". ") : ")."}
            </React.Fragment>
          ))}
        </div>
      </Karte>
      {P.map(([, n, f, at], i) => (
        <div key={n} style={{ position: "absolute", left: 110 + i * 346, top: 490, width: 330, height: 85, borderRadius: 24, background: f + "26", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 36, fontWeight: 800, color: f, opacity: sp(t, at, 0.5), transform: `translateY(${(1 - sp(t, at, 0.5)) * 20}px)` }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: f, color: "#000", fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>{n}
        </div>
      ))}
      <Karte x={110} y={610} w={560} h={385} f={C.orange} ab={tA - 0.8}>
        <div style={{ position: "absolute", left: 28, top: 24, fontSize: 34, fontWeight: 700, color: C.mute }}>Am 03.12.2026 gelesen</div>
        <div style={{ position: "absolute", left: 28, top: 80, fontSize: 48, fontWeight: 800 }}>KI einfach erklärt</div>
        <div style={{ position: "absolute", left: 28, top: 160, fontSize: 38, fontWeight: 500, lineHeight: 1.3, width: 500 }}>Stand 2025. Drei Beispiele aus dem Alltag.</div>
      </Karte>
      <Karte x={700} y={610} w={540} h={385} f={C.red} ab={tA - 0.4}>
        <div style={{ position: "absolute", left: 28, top: 24, fontSize: 34, fontWeight: 700, color: C.mute }}>Ein Jahr später</div>
        <div style={{ position: "absolute", left: 28, top: 80, fontSize: 44, fontWeight: 800 }}>{wandel > 0.5 ? "KI einfach erklärt (neu)" : "KI einfach erklärt"}</div>
        <div style={{ position: "absolute", left: 28, top: 160, fontSize: 38, fontWeight: 500, lineHeight: 1.3, width: 480, color: wandel > 0.5 ? C.red : C.text }}>{wandel > 0.5 ? "Stand 2026. Neue Beispiele, neuer Text." : "Stand 2025. Drei Beispiele aus dem Alltag."}</div>
      </Karte>
      <Etikett x={1290} y={610} w={520} h={385} ab={word(1, "Abrufdatum") - 0.3} f={PURP} icon="calendar" t="Das Abrufdatum sagt, welche Fassung du gelesen hast" size={42} />
    </Buehne>
  );
};

// ---------- 5 Checkliste
const Checkliste = () => {
  const { t, cue, word, end } = useCues();
  const tJa = word(1, "Wenn ja");
  const I = [
    ["Jeder Teil hat eine Quelle", word(0, "belegt") + 0.4, null],
    ["Zahlen und Namen in einer zweiten Quelle geprüft", null, tJa + 0.2],
    ["Jeder Satz mit eigenen Worten erklärbar", null, tJa + 0.7],
    ["Einstieg mit einem bekannten Beispiel", 1.6, null],
    ["Quellen vollständig angegeben", 2.4, null],
    ["Vortrag geübt, fünf bis zehn Minuten", 3.2, null],
  ];
  const lupeAb = [word(0, "zweiten") - 0.2, word(1, "Satz") - 0.2];
  const alle = ease(t, tJa + 1.4, tJa + 2.0);
  return (
    <Buehne titel="Checkliste" f={C.green}
      kamera={[{ t: 0, x: 960, y: 480, s: 1.02 }, { t: cue(1) - 0.3, x: 960, y: 620, s: 1.03, d: 1.4 }]}
      fokus={[R(I[0][1] - 0.2, 110, 215, 830, 190, C.green), R(lupeAb[0], 980, 215, 830, 190, C.orange), R(lupeAb[1], 110, 429, 830, 190, C.orange), R(tJa + 1.2, 110, 860, 1700, 135, C.green)]} dim={0.3}>
      {I.map(([tx, ab, nach], i) => {
        const x = 110 + (i % 2) * 870, y = 215 + Math.floor(i / 2) * 214;
        const lupe = ab === null;
        const f = lupe ? (t >= nach ? C.green : C.orange) : C.green;
        const zeigeCheck = lupe ? t >= nach : t >= ab;
        const k = lupe ? i - 1 : 0;
        return (
          <Karte key={tx} x={x} y={y} w={830} h={190} f={f} ab={0.3 + i * 0.15} r={28}>
            <div style={{ position: "absolute", left: 30, top: 45, width: 100, height: 100, borderRadius: 26, border: `4px solid ${f}`, boxSizing: "border-box", background: f + "1e", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {zeigeCheck ? <ZeichenSymbol name="check" size={72} color={C.green} sw={3} ab={lupe ? nach : ab} dauer={0.5} /> : lupe ? <Ic name="search" size={64} color={C.orange} sw={2} style={{ opacity: sp(t, lupeAb[k], 0.5) }} /> : null}
            </div>
            <div style={{ position: "absolute", left: 160, top: 0, width: 640, height: 190, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>{tx}</div>
          </Karte>
        );
      })}
      <Karte x={110} y={860} w={1700} h={135} f={C.green} ab={tJa + 1.2} r={28}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, fontSize: 56, fontWeight: 800 }}>
          <ZeichenSymbol name="check" size={80} color={C.green} sw={3} ab={tJa + 1.4} dauer={0.6} />
          <Marker ab={tJa + 1.6} bis={tJa + 2.6} f={C.green}>Alles abgehakt: Du bist bereit</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "sechs-teile": Sechs, "mit-einem-beispiel-anfangen": Beispiel, "jeder-teil-mit-quelle": Quelle, "so-gibst-du-quellen-an": Angabe, "checkliste": Checkliste,
};
