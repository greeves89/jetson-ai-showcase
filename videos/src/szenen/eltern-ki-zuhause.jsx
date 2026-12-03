// Studio-Stil (docs/videos-stil-studio.md): Fragen an Eltern, echter Chat, Altersangaben, Gesprächsblasen, Bildschirmfoto der Seite.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, Kreis, sendeZeit } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett, Pfeil } from "../studio-r1.jsx";
import imgElternabend from "../img/studio/eltern-elternabend.jpg";

const Nein = ({ x, y, w, ab, f = C.red }) => {
  const { t } = useCues();
  return <div style={{ position: "absolute", left: x, top: y, width: w * ease(t, ab, ab + 0.5), height: 8, borderRadius: 4, background: f, boxShadow: `0 0 18px ${f}`, pointerEvents: "none" }} />;
};

// ---------- 1 Ist das sicher?
const Sicher = () => {
  const { t, cue, word } = useCues();
  const R3 = [["user", "Kein Konto nötig", word(1, "kein Konto") - 0.1], ["megaphone", "Keine Werbung", word(1, "keine Werbung") - 0.1], ["database", "Nicht dauerhaft gespeichert", word(1, "nicht dauerhaft") - 0.1]];
  return (
    <Buehne titel="Ist das sicher?" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.7, x: 640, y: 580, s: 1.04 }, { t: 6.3, x: 1200, y: 580, s: 1.04 }, NEUTRAL(11.5, 1.3)]}
      fokus={[R(word(0, "ja") - 0.2, 110, 600, 900, 300, C.green), ...R3.map((r, i) => R(r[2], 1060, 225 + i * 265, 750, 235, C.green))]} dim={0.3}>
      <Karte x={110} y={225} w={900} h={760} f={C.green} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 36 }}><ZeichenSymbol name="help" size={110} color={C.blue} sw={1.4} ab={0.5} dauer={1} /></div>
        <Tipp x={40} y={170} w={820} ab={0.9} text="Ist das KI-Labor sicher für Kinder?" size={62} cps={15} />
        <div style={{ position: "absolute", left: 40, top: 480 }}><ZeichenSymbol name="shield" size={150} color={C.green} sw={1.4} ab={word(0, "Zum Lernen")} dauer={1.2} /></div>
        <div style={{ position: "absolute", left: 230, top: 490, width: 620, fontSize: 52, fontWeight: 800, lineHeight: 1.2, opacity: sp(t, word(0, "Zum Lernen") - 0.2, 0.5) }}><Marker ab={word(0, "Zum Lernen")} bis={word(0, "Zum Lernen") + 1.8} f={C.green}>Zum Lernen und Ausprobieren: ja.</Marker></div>
      </Karte>
      <Zeit von={0.4} bis={6.0}>
        <Karte x={1060} y={225} w={750} h={760} f={C.blue} ab={0.8}>
          <div style={{ position: "absolute", left: 0, top: 70, width: 750, display: "flex", justifyContent: "center" }}><ZeichenSymbol name="laptop" size={240} color={C.blue} sw={1.2} ab={1.0} dauer={1.4} /></div>
          <div style={{ position: "absolute", left: 140, top: 400, display: "flex", gap: 90 }}>
            <div style={{ textAlign: "center", opacity: sp(t, 2.0, 0.6) }}><Kreis flow s={140} f={C.orange} icon="user" ab={2.0} glow={8} /><div style={{ fontSize: 36, fontWeight: 700, marginTop: 10 }}>Kind</div></div>
            <div style={{ textAlign: "center", opacity: sp(t, 2.6, 0.6) }}><Kreis flow s={140} f={C.green} icon="userCheck" ab={2.6} glow={8} /><div style={{ fontSize: 36, fontWeight: 700, marginTop: 10 }}>Erwachsene</div></div>
          </div>
          <div style={{ position: "absolute", left: 40, top: 640, width: 670, textAlign: "center", fontSize: 44, fontWeight: 800, color: C.mute, opacity: sp(t, 3.4, 0.6) }}>Lernen und Ausprobieren</div>
        </Karte>
      </Zeit>
      {R3.map(([ic, n, at], i) => (
        <Etikett key={n} x={1060} y={225 + i * 265} w={750} h={235} ab={at - 0.2} f={C.green} icon={ic} t={n} size={48} sub={i === 0 ? "keine Anmeldung" : i === 1 ? "nichts zum Anklicken" : "Eingaben bleiben nicht liegen"} subsize={34} />
      ))}
    </Buehne>
  );
};

// ---------- 2 Sicher heißt nicht fehlerfrei
const Fehlerfrei = () => {
  const { t, cue, word } = useCues();
  const m = { wer: "du", text: "Wie hoch ist der Mount Everest?", ab: 1.0, cps: 24 };
  const sm = sendeZeit(m);
  const msgs = [m, { wer: "ki", text: "Der Mount Everest ist 4.820 Meter hoch.", ab: sm + 0.1, denk: 0.4, bis: sm + 2.3 }];
  const e = word(1, "erfindet"), fl = word(1, "Jugendschutzfilter");
  return (
    <Buehne titel="Sicher heißt nicht fehlerfrei" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 580, s: 1.04 }, { t: 7.0, x: 1000, y: 580, s: 1.04 }, NEUTRAL(13.5, 1.3)]}
      fokus={[R(0.6, 110, 225, 830, 350, C.green), R(word(0, "nicht, dass") - 0.2, 110, 605, 830, 380, C.orange), R(e + 0.8, 980, 880, 830, 110, C.red), R(fl, 110, 605, 830, 380, C.red)]} dim={0.3}>
      <Zeit von={0.2} bis={6.9}>
        <Karte x={110} y={225} w={830} h={350} f={C.green} ab={0.4}>
          <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.green }}><Ic name="shield" size={64} color={C.green} sw={1.8} />Sicher heißt hier</div>
          {[["Wenig Daten", 1.4], ["Keine Werbung", 2.4]].map(([n, at], i) => (
            <div key={n} style={{ position: "absolute", left: 36, top: 130 + i * 100, display: "flex", alignItems: "center", gap: 22, fontSize: 50, fontWeight: 700 }}><ZeichenSymbol name="check" size={70} color={C.green} sw={2.8} ab={at} dauer={0.5} />{n}</div>
          ))}
        </Karte>
        <Karte x={110} y={605} w={830} h={380} f={C.orange} ab={1.0}>
          <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800, color: C.orange }}><Ic name="alert" size={64} color={C.orange} sw={1.8} />Es heißt nicht</div>
          <div style={{ position: "absolute", left: 36, top: 150, width: 760, fontSize: 56, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={word(0, "jede Antwort")} bis={word(0, "jede Antwort") + 1.4} f={C.orange}>Jede Antwort passt.</Marker></div>
        </Karte>
      </Zeit>
      <Zeit von={7.0}>
        <Karte x={110} y={225} w={830} h={350} f={C.red} ab={e - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="bot" size={130} color={C.red} sw={1.5} ab={e} dauer={1.0} /></div>
          <div style={{ position: "absolute", left: 200, top: 50, width: 590, fontSize: 52, fontWeight: 800, lineHeight: 1.15 }}>Erfindet manchmal Antworten</div>
          <div style={{ position: "absolute", left: 36, top: 240, width: 760, fontSize: 36, fontWeight: 500, color: C.mute }}>klingt trotzdem sicher</div>
        </Karte>
        <Karte x={110} y={605} w={830} h={380} f={C.red} ab={fl - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 30, width: 150, height: 150 }}>
            <ZeichenSymbol name="shield" size={150} color={C.red} sw={1.4} ab={fl} dauer={1.0} />
            <div style={{ position: "absolute", left: -10, top: 70, width: 170 * ease(t, fl + 1.3, fl + 1.8), height: 9, borderRadius: 5, background: C.red, transform: "rotate(-40deg)" }} />
          </div>
          <div style={{ position: "absolute", left: 220, top: 50, width: 570, fontSize: 50, fontWeight: 800, lineHeight: 1.15 }}>Jugendschutzfilter</div>
          <div style={{ position: "absolute", left: 220, top: 170, width: 570, fontSize: 40, fontWeight: 700, color: C.red }}>Gibt es nicht, auf den Sie sich verlassen können.</div>
        </Karte>
      </Zeit>
      <ChatFenster x={980} y={225} w={830} h={640} titel="Chat" msgs={msgs} size={38} f={C.blue} fk={C.red} ab={0.5} />
      <Etikett x={980} y={880} w={830} h={110} ab={e + 0.8} f={C.red} icon="x" t="Falsch: 8.849 Meter" size={44} />
    </Buehne>
  );
};

// ---------- 3 Kamera und Alter
const Alter = () => {
  const { t, cue, word } = useCues();
  const a = word(0, "ab 16");
  const b = word(1, "Sie sind"), c = word(1, "Kinder unter");
  return (
    <Buehne titel="Kamera und Alter" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 6.4, x: 1100, y: 580, s: 1.04 }, NEUTRAL(14.0, 1.3)]}
      fokus={[R(a, 110, 225, 830, 760, C.blue), R(word(0, "prüft") - 0.2, 980, 225, 830, 760, C.red), R(b - 0.1, 110, 225, 830, 760, C.green), R(c - 0.1, 980, 225, 830, 760, C.orange)]} dim={0.3}>
      <Zeit von={0.2} bis={6.4}>
        <Karte x={110} y={225} w={830} h={760} f={C.blue} ab={0.4}>
          <div style={{ position: "absolute", left: 40, top: 40, display: "flex", gap: 40 }}>
            {[["camera", "Kamera"], ["mic", "Mikrofon"], ["scan", "Gesicht"]].map(([ic, n], i) => (
              <div key={n} style={{ textAlign: "center", width: 220, opacity: sp(t, 0.6 + i * 0.5, 0.6) }}><Kreis flow s={170} f={C.blue} icon={ic} ab={0.6 + i * 0.5} glow={10} /><div style={{ fontSize: 38, fontWeight: 700, marginTop: 12 }}>{n}</div></div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 40, top: 360, fontSize: 40, fontWeight: 700, color: C.mute }}>gedacht ab</div>
          <div style={{ position: "absolute", left: 40, top: 410, fontSize: 280, fontWeight: 800, color: C.blue, letterSpacing: -8, lineHeight: 1 }}><Zaehler bis={16} ab={a - 0.3} dauer={1.2} /> <span style={{ fontSize: 80, letterSpacing: 0 }}>Jahren</span></div>
        </Karte>
        <Karte x={980} y={225} w={830} h={760} f={C.red} ab={1.0}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 40, fontWeight: 800, color: C.red }}>Alterscheck der Seite</div>
          <div style={{ position: "absolute", left: 40, top: 130, width: 750, height: 100, borderRadius: 22, border: "3px solid #3a3a3c", background: "#1f1f23", boxSizing: "border-box", padding: "0 28px", display: "flex", alignItems: "center", fontSize: 40, color: C.mute, fontWeight: 600 }}>Geburtsjahr eingeben ...</div>
          <Nein x={30} y={180} w={780} ab={word(0, "prüft") + 0.2} />
          <div style={{ position: "absolute", left: 40, top: 300 }}><ZeichenSymbol name="x" size={200} color={C.red} sw={2.4} ab={word(0, "prüft") + 0.5} dauer={0.8} /></div>
          <div style={{ position: "absolute", left: 270, top: 330, width: 520, fontSize: 56, fontWeight: 800, lineHeight: 1.15 }}>Die Seite prüft das Alter nicht.</div>
        </Karte>
      </Zeit>
      <Zeit von={6.6}>
        <Karte x={110} y={225} w={830} h={760} f={C.green} ab={cue(1) + 0.2}>
          <div style={{ position: "absolute", left: 40, top: 40 }}><ZeichenSymbol name="userCheck" size={260} color={C.green} sw={1.3} ab={b} dauer={1.3} /></div>
          <div style={{ position: "absolute", left: 40, top: 360, fontSize: 44, fontWeight: 600, color: C.mute }}>Kein Alterscheck heißt:</div>
          <div style={{ position: "absolute", left: 40, top: 430, width: 760, fontSize: 78, fontWeight: 800, lineHeight: 1.1 }}><Marker ab={b + 0.5} bis={b + 1.8} f={C.green}>Sie sind der Alterscheck.</Marker></div>
        </Karte>
        <Karte x={980} y={225} w={830} h={760} f={C.orange} ab={cue(1) + 1.0}>
          <div style={{ position: "absolute", left: 40, top: 30, fontSize: 40, fontWeight: 800, color: C.orange }}>Unter 16</div>
          <div style={{ position: "absolute", left: 60, top: 150, textAlign: "center", opacity: sp(t, c, 0.6) }}><Kreis flow s={170} f={C.orange} icon="user" ab={c} glow={8} /><div style={{ fontSize: 36, fontWeight: 700, marginTop: 10 }}>Kind</div></div>
          <div style={{ position: "absolute", left: 300, top: 190, opacity: sp(t, c + 0.6, 0.6) }}><Ic name="message" size={110} color={C.orange} sw={1.5} /></div>
          <div style={{ position: "absolute", left: 500, top: 150, textAlign: "center", opacity: sp(t, c + 0.9, 0.6) }}><Kreis flow s={230} f={C.green} icon="userCheck" ab={c + 0.9} glow={8} /><div style={{ fontSize: 36, fontWeight: 700, marginTop: 10 }}>Erwachsene</div></div>
          <div style={{ position: "absolute", left: 40, top: 520, width: 750, fontSize: 52, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={c + 1.4} bis={c + 2.6} f={C.orange}>Chat nur gemeinsam</Marker></div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

// ---------- 4 Drei Gespräche
const Gespraeche = () => {
  const { t, cue, word } = useCues();
  const B = [["Echt oder KI?", "image", C.blue, word(0, "Echt oder")], ["Woher weißt du das?", "search", C.orange, word(0, "Woher")], ["Wie machen wir es bei den Hausaufgaben?", "book", C.green, word(0, "Wie machen")]];
  return (
    <Buehne titel="Drei Gespräche" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 560, s: 1.03 }, { t: 3.6, x: 960, y: 620, s: 1.04 }, { t: 10.0, x: 960, y: 640, s: 1.04 }, NEUTRAL(13.0, 1.3)]}
      fokus={[R(B[0][3] - 0.2, 110, 560, 550, 300, C.blue), R(B[1][3] - 0.2, 685, 560, 550, 300, C.orange), R(B[2][3] - 0.2, 1260, 560, 550, 300, C.green)]} dim={0.3}>
      <Karte x={110} y={225} w={830} h={300} f={C.green} ab={0.5}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 800, color: C.green }}><Ic name="message" size={64} color={C.green} sw={1.8} />Mit Fragen anfangen</div>
        <Tipp x={36} y={130} w={760} ab={1.0} text="Was denkst du dazu?" cps={16} size={56} f={C.green} />
      </Karte>
      <Karte x={980} y={225} w={830} h={300} f={C.red} ab={1.5}>
        <div style={{ position: "absolute", left: 36, top: 26, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 800, color: C.red }}><Ic name="ban" size={64} color={C.red} sw={1.8} />Nicht mit Verboten</div>
        <Tipp x={36} y={130} w={760} ab={2.0} text="Das lässt du bleiben!" cps={16} size={56} f={C.red} color={C.mute} />
        <Nein x={30} y={170} w={600} ab={word(0, "nicht mit") + 0.4} />
      </Karte>
      {B.map(([tx, ic, f, at], i) => (
        <Karte key={tx} x={110 + i * 575} y={560} w={550} h={300} f={f} ab={at - 0.3} r={34}>
          <div style={{ position: "absolute", left: 30, top: 18 }}><ZeichenSymbol name={ic} size={70} color={f} sw={1.6} ab={at} dauer={0.9} /></div>
          <div style={{ position: "absolute", left: 30, top: 100, width: 490, fontSize: i === 2 ? 44 : 52, fontWeight: 800, lineHeight: 1.2 }}>{tx}</div>
        </Karte>
      ))}
      <Etikett x={110} y={885} w={1700} h={100} ab={cue(1)} f={C.orange} icon="message" t="Gespräche wirken besser als verordnete Regeln" size={46} />
    </Buehne>
  );
};

// ---------- 5 Ohne Kamera anfangen
const Anfang = () => {
  const { t, cue, word } = useCues();
  const q1 = word(1, "Setzen"), q2 = word(1, "erfundene"), q3 = word(1, "Wenn dir");
  const ZITAT = "Wenn dir etwas komisch vorkommt, sag es mir. Du bekommst keinen Ärger.";
  return (
    <Buehne titel="Ohne Kamera anfangen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 580, s: 1.04 }, { t: 6.2, x: 1150, y: 580, s: 1.04 }, NEUTRAL(16.0, 1.4)]}
      fokus={[R(q1 - 0.1, 1060, 225, 750, 150, C.green), R(q2 - 0.1, 1060, 395, 750, 150, C.blue), R(q3 - 0.1, 1060, 565, 750, 420, C.orange)]} dim={0.3}>
      <Bild x={110} y={225} w={850} h={560} src={imgElternabend} ratio={0.94} fy={0.1} ab={0.4} f={C.green} />
      {[["laptop", "1 Gerät", C.blue, 1.0], ["users", "2 Personen", C.green, 2.2], ["camera", "ohne Kamera", C.red, 3.4]].map(([ic, n, f, at], i) => (
        <Karte key={n} x={110 + i * 290} y={815} w={270} h={170} f={f} ab={at} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 34, fontWeight: 800 }}>
            <div style={{ position: "relative", width: 64, height: 64 }}><Ic name={ic} size={64} color={f} sw={1.7} />{i === 2 && <Nein x={-6} y={30} w={76} ab={word(0, "ohne") + 0.3} />}</div>{n}
          </div>
        </Karte>
      ))}
      <Zeit von={0.3} bis={5.9}>
        <Karte x={1060} y={225} w={750} h={760} f={C.green} ab={0.8}>
          <div style={{ position: "absolute", left: 40, top: 40, fontSize: 40, fontWeight: 700, color: C.mute }}>Der einfachste sichere Anfang</div>
          <div style={{ position: "absolute", left: 40, top: 140, width: 670, fontSize: 84, fontWeight: 800, lineHeight: 1.1, letterSpacing: -2 }}><Marker ab={1.6} bis={3.2} f={C.green}>Ein Gerät.</Marker><br /><Marker ab={2.8} bis={4.2} f={C.green}>Zwei Personen.</Marker></div>
        </Karte>
      </Zeit>
      <Zeit von={6.0}>
        <Etikett x={1060} y={225} w={750} h={150} ab={6.7} f={C.green} icon="users" t="Setzen Sie sich dazu" size={46} />
        <Etikett x={1060} y={395} w={750} h={150} ab={7.0} f={C.blue} icon="edit" t="Nur erfundene Beispiele" size={46} />
        <Karte x={1060} y={565} w={750} h={420} f={C.orange} ab={7.3}>
          <div style={{ position: "absolute", left: 30, top: 22 }}><ZeichenSymbol name="message" size={80} color={C.orange} sw={1.6} ab={q3} dauer={0.9} /></div>
          <Tipp x={30} y={125} w={690} ab={q3 + 0.2} text={ZITAT} cps={20} size={46} f={C.orange} />
        </Karte>
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ist-das-sicher": Sicher, "sicher-heisst-nicht-fehlerfrei": Fehlerfrei, "kamera-und-alter": Alter, "drei-gespraeche": Gespraeche, "ohne-kamera-anfangen": Anfang,
};
