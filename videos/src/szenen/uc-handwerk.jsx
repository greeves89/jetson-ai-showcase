// Studio-Stil (docs/videos-stil-studio.md): echtes Baustellenfoto mit echten Erkennungsrahmen, Zettel, Beleg, Chat-Fehler.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, Telefon, Kreis, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Zeit, Tipp, Etikett, Pfeil } from "../studio-r1.jsx";
import { Foto, anzahl } from "../bausteine-uc.jsx";

const METRO = "baustelle-metro-pause.jpg";

// Papierbeleg (Rechnung) mit echten Zeilen
const Beleg = ({ x, y, w = 480, h = 600, rot = 0, ab = 0, scan = 0, titel = "Rechnung Nr. 2041", z = 1, children }) => {
  const { t } = useCues();
  const p = sp(t, ab, 0.8);
  const Z = [["Fliesen 30 x 60", "14 m²", "868,00"], ["Fliesenkleber", "6 Sack", "96,00"], ["Silikon, Fugenmasse", "1 Set", "42,50"], ["Lieferung", "pauschal", "35,00"]];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) rotate(${rot}deg)`, borderRadius: 10, background: scan ? "#d9d6cc" : "#f4f1e8", boxShadow: "0 24px 60px rgba(0,0,0,0.6)", color: "#222", overflow: "hidden", zIndex: z, filter: scan ? "contrast(1.05) grayscale(0.4)" : "none" }}>
      <div style={{ padding: "30px 34px" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#666" }}>Fliesenhandel Beispiel GmbH</div>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 10 }}>{titel}</div>
        <div style={{ marginTop: 24, borderTop: "2px solid #999" }}>
          {Z.map(([a, b, c], i) => (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 28, fontWeight: 600, padding: "11px 0", borderBottom: "1px solid #bbb" }}><div style={{ flex: 1 }}>{a}</div><div style={{ width: 110 }}>{b}</div><div style={{ width: 90, textAlign: "right" }}>{c}</div></div>
          ))}
        </div>
        <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 800 }}><span>Summe brutto</span><span>1.284,50 €</span></div>
      </div>
      {children}
    </div>
  );
};

// ---------- 1 Drei Aufgaben
const Drei = () => {
  const { t, cue, word } = useCues();
  const zeilen = ["Bad 2,40 x 1,80 m", "Fliesen Wand 14 m²", "Dusche 90 x 90", "Abfluss Mitte", "Fenster klein"];
  const a1 = word(0, "Zettel"), a2 = word(0, "Handy"), a3 = word(0, "Rechnungen");
  return (
    <Buehne titel="Drei Aufgaben" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.8, x: 560, y: 560, s: 1.04 }, { t: a2, x: 960, y: 560, s: 1.03 }, { t: a3, x: 1300, y: 560, s: 1.04 }, { t: 8.4, x: 960, y: 580, s: 1.03 }, NEUTRAL(12.0, 1.3)]}
      fokus={[R(a1 - 0.1, 110, 225, 520, 620, C.orange), R(a2 - 0.1, 740, 215, 430, 640, C.blue), R(a3 - 0.1, 1290, 230, 520, 620, C.green), R(cue(1), 110, 880, 830, 115, C.blue), R(word(1, "Und was") - 0.1, 980, 880, 830, 115, C.orange)]} dim={0.4}>
      <Karte x={110} y={225} w={520} h={620} f={C.orange} ab={0.3} style={{ background: "linear-gradient(160deg, #ffe58a, #f1c84b)", border: "3px solid #c99a1c", transform: "rotate(-2deg)" }} ton={false}>
        <div style={{ position: "absolute", left: 34, top: 26, fontSize: 30, fontWeight: 800, color: "#7a5a00" }}>Aufmaß</div>
      </Karte>
      {zeilen.map((z, i) => <Tipp key={z} x={150} y={300 + i * 100} w={440} ab={a1 + i * 0.7} text={z} cps={16} size={42} f="#7a5a00" color="#2b2100" weight={700} style={{ transform: "rotate(-2deg)", transformOrigin: "0 0" }} />)}
      <Telefon x={740} y={215} w={430} h={640} f={C.blue} ab={Math.min(a2 - 0.6, 1.6)}>
        <Foto name={METRO} x={0} y={50} w={412} h={560} n={0} r={0} rand="transparent" />
        <div style={{ position: "absolute", left: 0, top: 560, width: 412, height: 60, background: "#000000c0", fontSize: 30, fontWeight: 700, display: "flex", alignItems: "center", paddingLeft: 24 }}>Baustellenfoto</div>
      </Telefon>
      <Beleg x={1330} y={260} w={440} h={560} rot={5} ab={Math.min(a3 - 0.6, 2.8)} z={1} titel="Rechnung 2040" />
      <Beleg x={1290} y={230} w={440} h={560} rot={-3} ab={Math.min(a3 - 0.4, 3.0)} z={2} />
      <Etikett x={110} y={880} w={830} h={115} ab={cue(1)} f={C.blue} icon="bot" t="Was kann die KI abnehmen?" size={46} />
      <Etikett x={980} y={880} w={830} h={115} ab={word(1, "Und was")} f={C.orange} icon="user" t="Was bleibt bei Ihnen?" size={46} />
    </Buehne>
  );
};

// ---------- 2 Das Angebot
const Angebot = () => {
  const { t, cue, word } = useCues();
  const TEXT = "# Angebot Badsanierung\nSehr geehrte Frau Beispiel, vielen Dank für Ihre Anfrage. Wir sanieren Ihr Bad wie besprochen:\n- Fliesen an Wand und Boden verlegen\n- Dusche einbauen\n- Anschlüsse setzen\nMengen und Preise ergänzen wir nach dem Aufmaß.";
  const c1 = word(1, "Rechnen");
  return (
    <Buehne titel="Das Angebot" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.5, x: 700, y: 580, s: 1.04 }, { t: 1.4, x: 1100, y: 560, s: 1.04 }, { t: 5.8, x: 700, y: 640, s: 1.04 }, NEUTRAL(11.0, 1.3)]}
      fokus={[R(0.6, 110, 225, 520, 380, C.orange), R(1.4, 760, 205, 1050, 790, C.blue), R(5.8, 110, 640, 520, 350, C.green)]} dim={0.35}>
      <Karte x={110} y={225} w={520} h={380} f={C.orange} ab={0.3} style={{ background: "linear-gradient(160deg, #ffe58a, #f1c84b)", border: "3px solid #c99a1c", transform: "rotate(-2deg)" }} ton={false}>
        <div style={{ position: "absolute", left: 34, top: 24, fontSize: 30, fontWeight: 800, color: "#7a5a00" }}>Stichworte</div>
      </Karte>
      {["Bad neu", "Fliesen", "Dusche"].map((z, i) => <Tipp key={z} x={150} y={300 + i * 90} w={440} ab={0.6 + i * 0.5} text={z} cps={14} size={48} f="#7a5a00" color="#2b2100" weight={700} style={{ transform: "rotate(-2deg)", transformOrigin: "0 0" }} />)}
      <Pfeil x1={640} y1={415} x2={745} y2={415} ab={1.0} f={C.blue} sw={9} />
      <ChatFenster x={760} y={205} w={1050} h={790} titel="Angebotsentwurf" msgs={[{ wer: "ki", text: TEXT, ab: 1.3, denk: 0.5, bis: 5.2 }]} size={36} eingabe={false} ab={0.9} f={C.blue} fk={C.blue} />
      <Karte x={110} y={640} w={520} h={350} f={C.green} ab={5.7}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 800, color: C.green }}><Ic name="calc" size={52} color={C.green} sw={1.8} />Sie rechnen nach</div>
        <Tipp x={30} y={120} w={470} ab={c1 - 0.2} text="14 m² x 62 € = 868 €" cps={14} size={44} f={C.green} />
        <div style={{ position: "absolute", left: 30, top: 200, fontSize: 38, fontWeight: 600, color: C.mute }}>Menge: von Ihnen<br />Preis: von Ihnen</div>
        <div style={{ position: "absolute", right: 24, bottom: 20 }}><ZeichenSymbol name="check" size={80} color={C.green} sw={2.8} ab={c1 + 1.8} dauer={0.5} /></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Das Foto
const Foto3 = () => {
  const { t, cue, word } = useCues();
  const N = anzahl(METRO, "0.5");
  const n = ease(t, 1.0, 4.8) * N;
  return (
    <Buehne titel="Das Foto" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.5, x: 700, y: 580, s: 1.04 }, { t: 7.2, x: 1200, y: 580, s: 1.04 }, NEUTRAL(12.2, 1.3)]}
      fokus={[R(7.6, 1160, 560, 650, 420, C.orange)]} dim={0.4}>
      <Foto name={METRO} x={110} y={205} w={1000} h={790} th="0.5" n={n} zoom={2.2} fx={0.23} fy={0.5} ls={30} bw={6} labels />
      <Karte x={1160} y={205} w={650} h={330} f={C.green} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 26, fontSize: 36, fontWeight: 700, color: C.mute }}>Das Modell markiert</div>
        <div style={{ position: "absolute", left: 36, top: 80, fontSize: 140, fontWeight: 800, color: C.green, letterSpacing: -3, lineHeight: 1 }}>{Math.floor(n + 0.001)}</div>
        <div style={{ position: "absolute", left: 200, top: 112, fontSize: 56, fontWeight: 800 }}>Personen</div>
        <div style={{ position: "absolute", left: 36, top: 250, fontSize: 34, fontWeight: 600, color: C.mute }}>auch Fahrzeuge und Alltagsgegenstände</div>
      </Karte>
      <Karte x={1160} y={560} w={650} h={420} f={C.orange} ab={7.5}>
        <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="hardhat" size={130} color={C.orange} sw={1.5} ab={7.8} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 200, top: 40, width: 420, fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Fachgerecht?</div>
        <div style={{ position: "absolute", left: 200, top: 100, width: 420, fontSize: 38, fontWeight: 600, color: C.mute }}>beurteilt das Modell nicht</div>
        <div style={{ position: "absolute", left: 36, top: 230, width: 580, fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={word(1, "Fachkraft") - 0.1} bis={word(1, "Fachkraft") + 1.2} f={C.orange}>Das bleibt bei der Fachkraft.</Marker></div>
        <div style={{ position: "absolute", right: 30, bottom: 24 }}><ZeichenSymbol name="check" size={80} color={C.green} sw={2.8} ab={word(1, "Fachkraft") + 1.0} dauer={0.5} /></div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Die Rechnungen
const Rechn = () => {
  const { t, cue, word } = useCues();
  const scan = ease(t, 0.9, 2.6);
  const OCR = "Rechnung Nr. 2041\nFliesenhandel Beispiel GmbH\nFliesen 30 x 60, 14 m²\nSumme brutto 1.284,50 €";
  const F = [["file", "Rechnungen", C.blue], ["paper", "Angebote", C.orange], ["package", "Lieferscheine", C.green]];
  const fl = ease(t, word(0, "sortiert"), word(0, "sortiert") + 1.2);
  return (
    <Buehne titel="Die Rechnungen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: 3.0, x: 960, y: 560, s: 1.03 }, { t: 6.6, x: 1300, y: 600, s: 1.04 }, NEUTRAL(13.0, 1.3)]}
      fokus={[R(0.9, 110, 225, 470, 600, C.blue), R(3.0, 640, 225, 560, 600, C.orange), R(word(0, "sortiert") - 0.1, 1260, 225, 550, 600, C.green), R(cue(1) + 3.0, 110, 860, 1700, 120, C.red)]} dim={0.35}>
      <Beleg x={110} y={225} w={470} h={600} ab={0.3} scan={1} titel="Rechnung 2041" rot={0}>
        <div style={{ position: "absolute", left: 0, top: 600 * scan - 8, width: "100%", height: 14, background: C.blue, boxShadow: `0 0 30px ${C.blue}`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
      </Beleg>
      <Pfeil x1={590} y1={525} x2={635} y2={525} ab={2.0} f={C.blue} sw={8} dauer={0.4} />
      <Karte x={640} y={225} w={560} h={600} f={C.orange} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 22, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: C.orange }}><Ic name="scan" size={50} color={C.orange} sw={1.8} />Text aus dem Scan</div>
        <Tipp x={30} y={110} w={500} ab={2.4} text={OCR} cps={26} size={38} f={C.orange} weight={600} style={{ whiteSpace: "pre-line", lineHeight: 1.5 }} />
        <div style={{ position: "absolute", left: 30, top: 420, display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 800, color: C.green, opacity: ease(t, 5.0, 5.4) }}><Ic name="tag" size={52} color={C.green} sw={1.8} />Art: Rechnung</div>
      </Karte>
      {F.map(([ic, n, f], i) => (
        <Karte key={n} x={1260} y={225 + i * 205} w={550} h={185} f={f} ab={0.9 + i * 0.25} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", fontSize: 46, fontWeight: 800 }}><Ic name="folder" size={80} color={f} sw={1.6} />{n}</div>
        </Karte>
      ))}
      <div style={{ position: "absolute", left: lerp(1010, 1290, fl), top: lerp(430, 245, fl), width: 140, height: 100, borderRadius: 10, background: "#f4f1e8", transform: `rotate(${lerp(-8, 0, fl)}deg) scale(${lerp(1, 0.6, fl)})`, opacity: fl > 0 && fl < 1 ? 1 : 0, boxShadow: "0 10px 30px #000a" }} />
      <Etikett x={110} y={860} w={1700} h={120} ab={cue(1) + 2.6} f={C.red} icon="hand" t="Beträge und Steuerliches prüfen Sie selbst" size={46} />
    </Buehne>
  );
};

// ---------- 5 Die KI irrt
const Irrt = () => {
  const { t, cue, word } = useCues();
  const m1 = { wer: "du", text: "Was macht ein FI-Schalter?", ab: 0.8, cps: 24 };
  const s1 = sendeZeit(m1);
  const msgs = [m1, { wer: "ki", text: "Ein FI-Schalter ist ein Fusionsschalter. Er verbindet zwei Heizelemente und regelt ihre Wärmeleistung.", ab: s1 + 0.1, denk: 0.4, bis: 7.2 }];
  const f1 = word(0, "Fusionsschalter"), f2 = word(0, "Heizelemente");
  return (
    <Buehne titel="Die KI irrt" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 580, s: 1.04 }, { t: 5.0, x: 1100, y: 560, s: 1.04 }, { t: 9.0, x: 1100, y: 580, s: 1.04 }, { t: 16.8, x: 960, y: 600, s: 1.03 }, NEUTRAL(20.5, 1.4)]}
      fokus={[R(f1 - 0.2, 1160, 395, 650, 180, C.red), R(f2 - 0.2, 1160, 600, 650, 180, C.red), R(9.0, 1160, 205, 650, 380, C.green), R(cue(2) - 0.1, 110, 470, 830, 420, C.blue), R(cue(2) + 1.4, 980, 470, 830, 420, C.orange)]} dim={0.3}>
      <Zeit von={0} bis={16.4}>
        <ChatFenster x={110} y={205} w={1000} h={790} titel="Chat im Labor" msgs={msgs} size={38} f={C.blue} fk={C.red} ab={0.3} />
      </Zeit>
      <Zeit von={0.3} bis={8.6}>
        <Etikett x={1160} y={205} w={650} h={165} ab={0.6} f={C.blue} icon="bot" t="Prüfung im Labor" size={40} sub="das kleine Modell antwortet" subsize={30} />
        <Etikett x={1160} y={395} w={650} h={180} ab={f1 - 0.3} f={C.red} icon="x" t="Falsch: Fusionsschalter" size={40} sub="gemeint ist der Fehlerstrom-Schutzschalter" subsize={30} />
        <Etikett x={1160} y={600} w={650} h={180} ab={f2 - 0.3} f={C.red} icon="x" t="Erfunden: Heizelemente" size={40} sub="gibt es im FI-Schalter nicht" subsize={30} />
        <Etikett x={1160} y={805} w={650} h={180} ab={f2 + 1.0} f={C.green} icon="check" t="Richtig" size={40} sub="schaltet bei Fehlerstrom ab und schützt Menschen" subsize={30} />
      </Zeit>
      <Zeit von={8.8} bis={16.4}>
        <Karte x={1160} y={205} w={650} h={380} f={C.green} ab={9.0}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="hardhat" size={120} color={C.green} sw={1.5} ab={9.2} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 190, top: 40, fontSize: 44, fontWeight: 800 }}>Fachkraft</div>
          <div style={{ position: "absolute", left: 190, top: 100, fontSize: 38, fontWeight: 600, color: C.green }}>sieht es sofort</div>
          <div style={{ position: "absolute", left: 36, top: 230 }}><Ic name="eye" size={90} color={C.green} sw={1.7} /></div>
          <div style={{ position: "absolute", right: 36, top: 240 }}><ZeichenSymbol name="check" size={100} color={C.green} sw={2.8} ab={9.8} dauer={0.5} /></div>
        </Karte>
        <Karte x={1160} y={610} w={650} h={380} f={C.red} ab={word(1, "Ein Kunde") - 0.2}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="user" size={120} color={C.red} sw={1.5} ab={word(1, "Ein Kunde")} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 190, top: 40, fontSize: 44, fontWeight: 800 }}>Kunde</div>
          <div style={{ position: "absolute", left: 190, top: 100, fontSize: 38, fontWeight: 600, color: C.red }}>sieht es nicht</div>
          <div style={{ position: "absolute", left: 36, top: 230 }}><Ic name="eyeOff" size={90} color={C.red} sw={1.7} /></div>
        </Karte>
      </Zeit>
      <Zeit von={16.6}>
        <Etikett x={110} y={250} w={1700} h={150} ab={word(1, "Darum") - 0.0 + 0.0} f={C.orange} icon="school" t="Erst Fachwissen, dann der Kunde" size={60} />
        <Karte x={110} y={470} w={830} h={420} f={C.blue} ab={cue(2)}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="bot" size={150} color={C.blue} sw={1.4} ab={cue(2) + 0.2} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 36, top: 230, fontSize: 60, fontWeight: 800 }}>KI: vorsortieren</div>
        </Karte>
        <Karte x={980} y={470} w={830} h={420} f={C.orange} ab={cue(2) + 1.3}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="user" size={150} color={C.orange} sw={1.4} ab={cue(2) + 1.5} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 36, top: 230, fontSize: 60, fontWeight: 800 }}><Marker ab={cue(2) + 1.8} bis={cue(2) + 3.0} f={C.orange}>Sie: entscheiden</Marker></div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "drei-aufgaben": Drei, "das-angebot": Angebot, "das-foto": Foto3, "die-rechnungen": Rechn, "die-ki-irrt": Irrt,
};
