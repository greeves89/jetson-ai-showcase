// Studio-Stil (docs/videos-stil-studio.md): erfundene Beispiele, keine echten Patienten, echte Bildschirmfotos aus dem Labor.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Kreis, ZeichenSymbol, Marker, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil, Zeit } from "../studio-r1.jsx";
import bildMit from "../img/studio/praxis-gesundheit-mit.png";
import bildSechs from "../img/studio/betrieb-entscheidung-sechs.png";

// ---------- 1 Texte ohne Patienten
const Texte = () => {
  const { t, cue, word } = useCues();
  const m1 = { wer: "du", text: "Schreibe eine Terminerinnerung. Setze Platzhalter in eckigen Klammern.", ab: 0.9, cps: 30 };
  const s1 = sendeZeit(m1);
  const antwort = "Guten Tag [Name],\nIhr Termin in unserer Praxis: [Termin].\nBitte bringen Sie Ihre Versichertenkarte mit.\nBis bald, Ihr Praxisteam";
  const msgs = [m1, { wer: "ki", text: antwort, ab: s1 + 0.1, denk: 0.6, bis: cue(1) - 0.3 }];
  const tn = cue(1);
  const map = [["[Name]", "Erika Beispiel", C.blue, tn + 0.5], ["[Termin]", "Di, 14.01., 9:30 Uhr", C.green, tn + 1.6]];
  return (
    <Buehne titel="Texte ohne Patienten" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: tn - 0.3, x: 1190, y: 560, s: 1.04, d: 1.4 }, NEUTRAL(tn + 4.2, 1.4)]}
      fokus={[R(0.9, 110, 205, 1020, 585, C.blue), R(tn, 1170, 205, 640, 585, C.green), R(tn + 2.6, 110, 810, 1700, 180, C.orange)]} dim={0.4}>
      <ChatFenster x={110} y={205} w={1020} h={585} titel="KI-Chat" msgs={msgs} size={34} f={C.blue} fk={C.blue} ab={0.2} />
      <Karte x={1170} y={205} w={640} h={585} f={C.green} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.green }}>
          <ZeichenSymbol name="database" size={64} color={C.green} sw={1.7} ab={1.4} />Praxissoftware
        </div>
        {map.map(([a, b, f, at], i) => (
          <div key={a} style={{ position: "absolute", left: 30, top: 150 + i * 190, width: 580, height: 160, borderRadius: 26, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", padding: "18px 26px", opacity: 0.3 + 0.7 * sp(t, at - 0.2, 0.5) }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: C.mute }}>{a}</div>
            <div style={{ fontSize: 46, fontWeight: 800, marginTop: 6, whiteSpace: "nowrap" }}>
              <Ic name="arrow" size={40} color={f} sw={2.2} style={{ verticalAlign: "middle", marginRight: 14 }} />
              {b.slice(0, Math.round(b.length * lin(t, at, at + 0.9)))}
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 36, top: 540, fontSize: 32, fontWeight: 600, color: C.mute }}>setzt die echten Namen ein</div>
      </Karte>
      <Etikett x={110} y={810} w={1700} h={180} ab={tn + 2.6} f={C.orange} icon="bot" t="Die KI sieht nur Platzhalter, nie einen Patienten." size={52} sub="Sie schreibt den Text. Die Praxissoftware füllt ihn." />
    </Buehne>
  );
};

// ---------- 2 Was nicht hineingehört
const Nicht = () => {
  const { t, cue, word } = useCues();
  const T = [["user", "Name", "Max Mustermann", word(0, "Name")], ["file", "Befund", "Erhöhter Blutdruck", word(0, "Befund")], ["list", "Anamnese", "Diabetes seit 2015", word(0, "Anamnese")], ["image", "Bilder", "Röntgenaufnahme Knie", word(0, "Bilder")]];
  const tc = cue(1);
  const pf = ease(t, tc - 0.2, tc + 0.9);
  return (
    <Buehne titel="Was nicht hineingehört" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 600, s: 1.04 }, { t: tc - 0.2, x: 1200, y: 600, s: 1.04, d: 1.4 }, NEUTRAL(tc + 4.5, 1.4)]}
      fokus={[...T.map((r, i) => R(r[3] - 0.1, 130, 330 + i * 160, 700, 140, C.red)), R(tc, 1030, 260, 780, 420, C.red), R(tc + 2.2, 960, 830, 850, 150, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={740} h={790} f={C.red} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 38, fontWeight: 700, color: C.mute, display: "flex", alignItems: "center", gap: 14 }}><Ic name="file" size={44} color={C.mute} sw={1.8} />Patientenakte (erfunden)</div>
        {T.map(([ic, n, ex, at], i) => {
          const sw = ease(t, at + 0.5, at + 1.1);
          return (
            <div key={n} style={{ position: "absolute", left: 20, top: 125 + i * 160, width: 700, height: 140, borderRadius: 24, background: "#101012", border: `3px solid ${C.line}`, boxSizing: "border-box", padding: "16px 26px", opacity: 0.35 + 0.65 * sp(t, at - 0.3, 0.5) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, color: C.red }}><ZeichenSymbol name={ic} size={44} color={C.red} sw={1.9} ab={at} />{n}</div>
              <div style={{ position: "relative", marginTop: 10, fontSize: 44, fontWeight: 600, whiteSpace: "nowrap" }}>
                {ex}
                <div style={{ position: "absolute", left: -6, top: 0, width: 640 * sw, height: 56, borderRadius: 8, background: "#000", border: `3px solid ${C.red}` }} />
              </div>
            </div>
          );
        })}
      </Karte>
      <Pfeil x1={870} y1={440} x2={1030} y2={440} ab={tc - 0.2} f={C.red} sw={9} />
      <div style={{ position: "absolute", left: 1070, top: 250 }}><Kreis flow s={300} f={C.mute} icon="cloud" ab={1.0} glow={10} /></div>
      <div style={{ position: "absolute", left: 1380, top: 330, opacity: sp(t, tc + 0.6, 0.4) }}><ZeichenSymbol name="ban" size={200} color={C.red} sw={2} ab={tc + 0.7} dauer={0.8} /></div>
      <Karte x={960} y={640} w={850} h={150} f={C.red} ab={1.4} r={26}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", fontSize: 38, fontWeight: 800, whiteSpace: "nowrap" }}>
          <ZeichenSymbol name="lock" size={72} color={C.red} sw={1.8} ab={tc + 1.0} />Cloud-KI und Labor: <span style={{ color: C.red }}>gesperrt</span>
        </div>
      </Karte>
      <Etikett x={960} y={830} w={850} h={150} ab={tc + 2.2} f={C.green} icon="check" t="Im Zweifel: erfundener Fall" size={46} sub="statt echtem Fall" />
    </Buehne>
  );
};

// ---------- 3 Schweigepflicht
const Schweige = () => {
  const { t, cue, word } = useCues();
  const tc = cue(1);
  return (
    <Buehne titel="Schweigepflicht" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.5, x: 620, y: 520, s: 1.04 }, { t: tc - 0.3, x: 1300, y: 520, s: 1.04, d: 1.4 }, { t: tc + 3.2, x: 960, y: 640, s: 1.03, d: 1.4 }, NEUTRAL(tc + 5.5, 1.4)]}
      fokus={[R(0.5, 110, 205, 830, 560, C.red), R(tc, 980, 205, 830, 560, C.blue), R(tc + 3.0, 110, 800, 1700, 195, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={830} h={560} f={C.red} ab={0.3} glow={20}>
        <div style={{ position: "absolute", left: 0, top: 36, width: 830, textAlign: "center", fontSize: 190, fontWeight: 900, color: C.red, lineHeight: 1, letterSpacing: -4, transform: `scale(${lerp(0.7, 1, sp(t, 0.5, 0.9))})` }}>§ 203</div>
        <div style={{ position: "absolute", left: 0, top: 250, width: 830, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.mute }}>Strafgesetzbuch</div>
        <div style={{ position: "absolute", left: 50, top: 330, width: 730, fontSize: 44, fontWeight: 800, lineHeight: 1.25, textAlign: "center" }}>
          Ein anvertrautes <Marker ab={word(0, "unbefugt")} bis={word(0, "unbefugt") + 1.0} f={C.red}>Geheimnis unbefugt offenbaren</Marker>
        </div>
        <div style={{ position: "absolute", left: 50, top: 460, width: 730, textAlign: "center", fontSize: 38, fontWeight: 700, color: C.red, opacity: sp(t, word(0, "bestraft"), 0.5) }}>kann bestraft werden</div>
      </Karte>
      <Karte x={980} y={205} w={830} h={560} f={C.blue} ab={tc - 0.3}>
        <div style={{ position: "absolute", left: 40, top: 30, display: "flex", alignItems: "center", gap: 20, fontSize: 56, fontWeight: 900, color: C.blue }}>
          <ZeichenSymbol name="shield" size={80} color={C.blue} sw={1.7} ab={tc} />DSGVO
        </div>
        <div style={{ position: "absolute", left: 40, top: 150, width: 750, fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={word(1, "Gesundheitsdaten")} bis={word(1, "Gesundheitsdaten") + 1.2} f={C.blue}>Gesundheitsdaten</Marker> sind besonders geschützt.
        </div>
        {["Befunde", "Diagnosen", "Medikamente", "Bilder"].map((n, i) => (
          <div key={n} style={{ position: "absolute", left: 40 + (i % 2) * 370, top: 330 + Math.floor(i / 2) * 100, width: 340, height: 80, borderRadius: 40, background: C.blue + "22", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 36, fontWeight: 700, opacity: sp(t, tc + 0.6 + i * 0.3, 0.5) }}>
            <Ic name="lock" size={36} color={C.blue} sw={2} />{n}
          </div>
        ))}
      </Karte>
      <Bild x={110} y={800} w={1700} h={195} src={bildMit} ratio={3.214} ab={1.6} fy={0.05} fy2={0.8} ab2={tc + 3.2} bis2={tc + 6} f={C.blue} tag="Aus dem Labor" />
    </Buehne>
  );
};

// ---------- 4 Verträge
const Vertraege = () => {
  const { t, cue, word } = useCues();
  const tc = cue(1);
  const stempel = word(0, "Vertrag");
  const L = ["Vertrag zur Auftragsverarbeitung", "Verarbeitung nur auf Weisung der Praxis", "Löschung nach Vertragsende", "Pflicht zur Verschwiegenheit"];
  const F = ["Welche Daten, wie viele Personen?", "Welche Risiken entstehen?", "Welche Schutzmaßnahmen helfen?"];
  return (
    <Buehne titel="Verträge" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.5, x: 1000, y: 460, s: 1.04 }, { t: tc - 0.4, x: 900, y: 700, s: 1.04, d: 1.4 }, NEUTRAL(tc + 4.5, 1.4)]}
      fokus={[R(0.6, 110, 215, 420, 330, C.blue), R(word(0, "Dienstleister") - 0.1, 640, 215, 420, 330, C.mute), R(stempel, 1170, 215, 640, 330, C.green), R(tc, 110, 600, 1100, 395, C.orange), R(tc + 1.8, 1260, 600, 550, 395, C.orange)]} dim={0.35}>
      <Karte x={110} y={215} w={420} h={330} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 130, top: 40 }}><ZeichenSymbol name="heart" size={160} color={C.blue} sw={1.4} ab={0.5} /></div>
        <div style={{ position: "absolute", left: 0, top: 230, width: 420, textAlign: "center", fontSize: 56, fontWeight: 800 }}>Praxis</div>
      </Karte>
      <Pfeil x1={545} y1={380} x2={625} y2={380} ab={0.9} f={C.mute} sw={8} />
      <Karte x={640} y={215} w={420} h={330} f={C.mute} ab={0.7}>
        <div style={{ position: "absolute", left: 130, top: 40 }}><ZeichenSymbol name="cloud" size={160} color={C.mute} sw={1.4} ab={0.9} /></div>
        <div style={{ position: "absolute", left: 0, top: 230, width: 420, textAlign: "center", fontSize: 42, fontWeight: 800 }}>Dienstleister</div>
      </Karte>
      <Pfeil x1={1075} y1={380} x2={1155} y2={380} ab={stempel - 0.4} f={C.green} sw={8} />
      <Karte x={1170} y={215} w={640} h={330} f={C.green} ab={stempel - 0.4}>
        {L.map((l, i) => (
          <div key={l} style={{ position: "absolute", left: 34, top: 22 + i * 52, width: 590, fontSize: i === 0 ? 33 : 29, fontWeight: i === 0 ? 800 : 600, color: i === 0 ? C.text : C.mute, whiteSpace: "nowrap", opacity: sp(t, stempel + i * 0.25, 0.4) }}>{l.slice(0, Math.round(l.length * lin(t, stempel + i * 0.25, stempel + i * 0.25 + 0.7)))}</div>
        ))}
        <div style={{ position: "absolute", right: 24, bottom: 18, transform: `rotate(-10deg) scale(${lerp(1.5, 1, sp(t, stempel + 1.3, 0.35))})`, opacity: sp(t, stempel + 1.3, 0.3), padding: "6px 24px", border: `5px solid ${C.green}`, borderRadius: 14, color: C.green, fontSize: 40, fontWeight: 900 }}>
          <Ton name="klick" at={stempel + 1.35} />AV-Vertrag
        </div>
      </Karte>
      <Karte x={110} y={600} w={1100} h={395} f={C.orange} ab={1.6}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 800, color: C.orange }}>
          <ZeichenSymbol name="list" size={64} color={C.orange} sw={1.8} ab={1.8} />Datenschutz-Folgenabschätzung
        </div>
        <div style={{ position: "absolute", left: 36, top: 112, fontSize: 34, fontWeight: 600, color: C.mute }}>bei umfangreicher Verarbeitung zusätzlich</div>
        {F.map((l, i) => (
          <div key={l} style={{ position: "absolute", left: 36, top: 170 + i * 72, width: 1030, height: 60, display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700, opacity: sp(t, tc + 0.8 + i * 0.5, 0.4) }}>
            <ZeichenSymbol name="check" size={48} color={C.orange} sw={2.6} ab={tc + 1.0 + i * 0.5} dauer={0.5} />{l}
          </div>
        ))}
      </Karte>
      <Karte x={1260} y={600} w={550} h={395} f={C.orange} ab={2.0}>
        <div style={{ position: "absolute", left: 175, top: 36 }}><ZeichenSymbol name="bank" size={200} color={C.orange} sw={1.3} ab={tc + 1.6} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 0, top: 260, width: 550, textAlign: "center", fontSize: 46, fontWeight: 800 }}>Aufsichtsbehörde</div>
        <div style={{ position: "absolute", left: 0, top: 322, width: 550, textAlign: "center", fontSize: 34, fontWeight: 500, color: C.mute }}>prüft, wenn nötig</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Der nächste Schritt
const Schritt = () => {
  const { t, cue, word } = useCues();
  const tc = cue(1);
  const f3 = word(1, "Frage drei");
  const q = [[0.0, 0.10], [0.10, 0.20], [0.21, 0.30], [0.31, 0.49], [0.49, 0.59], [0.59, 0.70], [0.70, 0.80]];
  return (
    <Buehne titel="Der nächste Schritt" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.5, x: 1400, y: 520, s: 1.04 }, { t: tc - 0.3, x: 620, y: 600, s: 1.04, d: 1.4 }, NEUTRAL(tc + 5, 1.4)]}
      fokus={[R(0.6, 1150, 205, 660, 330, C.blue), R(tc, 110, 205, 1000, 790, C.blue), R(f3 - 0.1, 1150, 600, 660, 180, C.orange)]} dim={0.4}>
      <Karte x={1150} y={205} w={660} h={330} f={C.blue} ab={0.3}>
        <div style={{ position: "absolute", left: 34, top: 28, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.blue }}>
          <ZeichenSymbol name="users" size={64} color={C.blue} sw={1.8} ab={0.5} />Vorher klären
        </div>
        {[["Datenschutzbeauftragte", 1.0], ["Kammer", 1.9]].map(([n, at]) => (
          <div key={n} style={{ position: "absolute", left: 34, top: n === "Kammer" ? 210 : 130, width: 590, height: 70, borderRadius: 35, background: C.blue + "24", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 28px", fontSize: 38, fontWeight: 700, opacity: sp(t, at, 0.4) }}>{n}</div>
        ))}
      </Karte>
      <Bild x={110} y={205} w={1000} h={790} src={bildSechs} ratio={1800 / 1420} ab={1.2} fx={0.5} fy={0.0} tag="Das Labor: Deine Entscheidung" f={C.blue}>
        {({ px, iw, ih }) => (
          <>
            {q.slice(1).map(([a, b], i) => {
              const hot = i === 2;
              const act = hot ? f3 : tc + 0.3 + i * 0.35;
              const [x0, y0] = px(0.02, a), [x1, y1] = px(0.98, b);
              return <div key={i} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 14, boxSizing: "border-box", border: `5px solid ${hot ? C.orange : C.blue + "00"}`, background: hot ? C.orange + "22" : "transparent", opacity: hot ? ease(t, act, act + 0.4) : 0, boxShadow: hot ? `0 0 28px ${C.orange}` : "none" }} />;
            })}
          </>
        )}
      </Bild>
      <Etikett x={1150} y={600} w={660} h={180} ab={f3 - 0.2} f={C.orange} icon="database" t="Frage 3" sub="Daten und Rechtsgrundlage" size={54} subsize={38} glow={30} />
      <Etikett x={1150} y={830} w={660} h={165} ab={tc + 0.6} f={C.mute} icon="info" t="Kein Rechtsrat" sub="Eine Hilfe zum Abhaken" size={46} />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "texte-ohne-patienten": Texte, "was-nicht-hineingehoert": Nicht, "schweigepflicht": Schweige, "vertraege": Vertraege, "der-naechste-schritt": Schritt,
};
