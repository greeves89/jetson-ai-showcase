// Studio-Stil (docs/videos-stil-studio.md): Seitenausschnitt aus dem Labor, Stundenablauf, Klassenlink, Warteschlange, Datenschutz.
import React from "react";
import { useCues, sp, ease, lin, lerp, rnd, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Telefon, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Etikett, Pfeil, Tipp } from "../studio-r1.jsx";
import { Streich, Chip } from "../studio-r2b.jsx";
import bildKarten from "../img/studio/schule-start-karten.png";

// ---------- 1 Was das Labor ist
const Labor = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1), t2 = cue(2);
  const box = (a, b) => ({ a, b });
  const hl = [[0.036, 0.31, 0.9], [0.31, 0.58, t1 - 0.2], [0.58, 0.963, t2 - 0.2]];
  return (
    <Buehne titel="Was das Labor ist" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t2 + 4, 1.4)]}
      fokus={[R(0.9, 110, 650, 546, 345, C.green), R(t1, 687, 650, 546, 345, C.blue), R(t2, 1264, 650, 546, 345, C.orange)]} dim={0.35}>
      <Bild x={110} y={205} w={1700} h={415} src={bildKarten} ratio={1800 / 440} ab={0.3} f={C.blue} tag="Das Labor: Schule, Einstieg">
        {({ px }) => hl.map(([a, b, at], i) => {
          const [x0, y0] = px(a, 0.38), [x1, y1] = px(b, 0.83);
          const col = [C.green, C.blue, C.orange][i];
          return <div key={i} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 18, boxSizing: "border-box", border: `5px solid ${col}`, boxShadow: `0 0 26px ${col}`, opacity: ease(t, at, at + 0.4) * (1 - ease(t, at + 4.2, at + 4.8) * (i < 2 ? 1 : 0)) }} />;
        })}
      </Bild>
      <Karte x={110} y={650} w={546} h={345} f={C.green} ab={0.9}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 52, fontWeight: 900, color: C.green, display: "flex", alignItems: "center", gap: 16 }}>0 € kostenlos</div>
        <Streich x={30} y={130} w={486} h={88} ab={1.6} weg={word(0, "kein Konto") + 0.2} icon="user" t="Konto" size={38} />
        <Streich x={30} y={234} w={486} h={88} ab={1.9} weg={word(0, "probiert") - 0.4} icon="mail" t="Anmeldung" size={38} />
      </Karte>
      <Karte x={687} y={650} w={546} h={345} f={C.blue} ab={1.4}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 46, fontWeight: 900, color: C.blue, display: "flex", alignItems: "center", gap: 16 }}><ZeichenSymbol name="book" size={60} color={C.blue} sw={1.8} ab={1.6} />Lernprojekt</div>
        <Chip x={30} y={130} w={486} ab={t1 + 0.8} f={C.blue} icon="eye" t="zeigt, wie KI arbeitet" size={34} />
        <Streich x={30} y={224} w={486} h={88} ab={t1 + 2.2} weg={word(1, "kein Werkzeug") + 0.1} icon="edit" t="Hausaufgaben" size={38} />
      </Karte>
      <Karte x={1264} y={650} w={546} h={345} f={C.orange} ab={1.9}>
        <div style={{ position: "absolute", left: 30, top: 24, fontSize: 46, fontWeight: 900, color: C.orange, display: "flex", alignItems: "center", gap: 16 }}><ZeichenSymbol name="cpu" size={60} color={C.orange} sw={1.8} ab={2.1} />Kleiner Rechner</div>
        <Chip x={30} y={130} w={486} ab={t2 + 0.6} f={C.orange} icon="home" t="alles läuft hier" size={34} />
        <Streich x={30} y={224} w={486} h={88} ab={t2 + 1.4} weg={word(2, "ohne externe") + 0.5} icon="cloud" t="externe KI-Dienste" size={34} />
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Drei Stunden
const Stunden = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const P = [["Einstieg", 8, C.blue], ["Erarbeitung", 20, C.orange], ["Sicherung", 10, C.green], ["Reflexion", 7, C.red]];
  return (
    <Buehne titel="Drei Stunden" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: t1 - 0.3, x: 960, y: 720, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 6, 1.4)]}
      fokus={[R(0.5, 110, 205, 1700, 330, C.blue), R(t1, 110, 570, 1700, 250, C.orange), R(t1 + 4.3, 110, 850, 1700, 145, C.green)]} dim={0.35}>
      {[1, 2, 3].map((n, i) => (
        <Karte key={n} x={110 + i * 577} y={205} w={546} h={330} f={C.blue} ab={0.3 + i * 0.3}>
          <div style={{ position: "absolute", left: 34, top: 28, fontSize: 90, fontWeight: 900, color: C.blue, letterSpacing: -2 }}>KI {n}</div>
          <div style={{ position: "absolute", left: 34, top: 140, fontSize: 52, fontWeight: 800 }}><Zaehler von={0} bis={45} ab={0.8 + i * 0.3} dauer={1.2} /> Minuten</div>
          <div style={{ position: "absolute", left: 34, top: 225, fontSize: 36, fontWeight: 600, color: C.mute }}>{["Was ist KI?", "Wie lernt ein Computer?", "Echt oder erfunden?"][i]}</div>
          <div style={{ position: "absolute", right: 30, top: 34 }}><ZeichenSymbol name="clock" size={80} color={C.blue} sw={1.6} ab={0.9 + i * 0.3} /></div>
          <div style={{ position: "absolute", left: 34, top: 285, width: 478, height: 12, borderRadius: 6, background: "#2c2c2e" }}><div style={{ width: 478 * ease(t, 1.0 + i * 0.3, 2.4 + i * 0.3), height: 12, borderRadius: 6, background: C.blue }} /></div>
        </Karte>
      ))}
      <Karte x={110} y={570} w={1700} h={250} f={C.orange} ab={1.8}>
        <div style={{ position: "absolute", left: 34, top: 20, fontSize: 38, fontWeight: 800, color: C.orange }}>Jede Stunde hat vier Phasen</div>
        <div style={{ position: "absolute", left: 34, top: 90, width: 1630, height: 120, display: "flex", gap: 6 }}>
          {P.map(([n, m, f], i) => {
            const at = word(1, n.slice(0, 5));
            const e = ease(t, at, at + 0.7);
            return (
              <div key={n} style={{ position: "relative", width: (1630 * m) / 45 - 5, height: 120, borderRadius: 20, background: f + "22", border: `3px solid ${f}55`, boxSizing: "border-box", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: 120, width: `${e * 100}%`, background: f }} />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", whiteSpace: "nowrap", color: e > 0.6 ? "#000" : C.mute }}>
                  <div style={{ fontSize: 40, fontWeight: 900 }}>{n}</div><div style={{ fontSize: 30, fontWeight: 700 }}>{m} Min</div>
                </div>
              </div>
            );
          })}
        </div>
      </Karte>
      <Karte x={110} y={850} w={1700} h={145} f={C.green} ab={2.4} r={26}>
        <div style={{ position: "absolute", left: 34, top: 20, display: "flex", alignItems: "center", gap: 20, fontSize: 36, fontWeight: 800, color: C.green }}>
          <ZeichenSymbol name="layers" size={64} color={C.green} sw={1.8} ab={2.6} />Dazu: sieben Medien-Einheiten
        </div>
        <div style={{ position: "absolute", left: 800, top: 34, display: "flex", gap: 14 }}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <div key={n} style={{ width: 76, height: 76, borderRadius: 38, background: C.green, color: "#000", fontSize: 40, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.2 + 0.8 * sp(t, t1 + 4.6 + n * 0.22, 0.3), transform: `scale(${lerp(0.8, 1, sp(t, t1 + 4.6 + n * 0.22, 0.3))})` }}>{n}</div>)}
        </div>
      </Karte>
    </Buehne>
  );
};

// QR-ähnliches Muster (Darstellung, nicht lesbar)
const Qr = ({ x, y, s, ab }) => {
  const { t } = useCues();
  const n = 21, c = s / n, p = sp(t, ab, 0.7);
  const finder = (i, j) => (i < 7 && j < 7) || (i < 7 && j >= n - 7) || (i >= n - 7 && j < 7);
  const cells = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    let on;
    if (finder(i, j)) { const a = i % (n - 7), b = j % (n - 7); const ii = i < 7 ? i : i - (n - 7), jj = j < 7 ? j : j - (n - 7); on = ii === 0 || ii === 6 || jj === 0 || jj === 6 || (ii >= 2 && ii <= 4 && jj >= 2 && jj <= 4); }
    else on = rnd(i * 31 + j * 7 + 3) > 0.5;
    if (on) cells.push(<rect key={i + "_" + j} x={j * c} y={i * c} width={c + 0.5} height={c + 0.5} fill="#000" opacity={ease(t, ab + (i + j) * 0.02, ab + 0.4 + (i + j) * 0.02)} />);
  }
  return <svg style={{ position: "absolute", left: x, top: y, width: s, height: s, background: "#fff", borderRadius: 14, padding: 0, opacity: p }} viewBox={`0 0 ${s} ${s}`}>{cells}</svg>;
};

// ---------- 3 Der Klassenlink
const Link = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tt = word(0, "Tafel"), tl = word(0, "Lernplattform"), tq = word(0, "QR");
  const url = "ki-labor.daniel-alisch.site";
  return (
    <Buehne titel="Der Klassenlink" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.04 }, { t: tt - 0.3, x: 960, y: 640, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 960, y: 800, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 3.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 1700, 150, C.blue), R(tt - 0.1, 110, 390, 550, 330, C.green), R(tl - 0.1, 690, 390, 550, 330, C.blue), R(tq - 0.1, 1270, 390, 540, 330, C.orange), R(t1, 110, 750, 1700, 245, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={1700} h={150} f={C.blue} ab={0.3} r={30}>
        <div style={{ position: "absolute", left: 34, top: 28, display: "flex", alignItems: "center", gap: 20, fontSize: 56, fontWeight: 800 }}>
          <ZeichenSymbol name="link" size={80} color={C.blue} sw={1.8} ab={0.5} />
          <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontWeight: 700, color: C.text }}>{url.slice(0, Math.round(url.length * lin(t, 0.8, 2.6)))}</span>
        </div>
        <div style={{ position: "absolute", right: 34, top: 40, padding: "10px 26px", borderRadius: 40, background: C.green + "26", border: `3px solid ${C.green}`, fontSize: 36, fontWeight: 800, color: C.green, display: "flex", alignItems: "center", gap: 12, opacity: sp(t, word(0, "speichert"), 0.5) }}><Ic name="lock" size={40} color={C.green} sw={2} />speichert nichts</div>
      </Karte>
      <Karte x={110} y={390} w={550} h={330} f={C.green} ab={1.2}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 470, height: 170, borderRadius: 16, background: "#1f3a2e", border: "8px solid #7a6a4f", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700, color: "#f5f5f7", fontFamily: "ui-monospace, Menlo, monospace" }}>{url.slice(0, Math.round(url.length * lin(t, tt, tt + 1.2)))}</div>
        <div style={{ position: "absolute", left: 40, top: 235, fontSize: 46, fontWeight: 800 }}>An der Tafel</div>
      </Karte>
      <Karte x={690} y={390} w={550} h={330} f={C.blue} ab={1.6}>
        <div style={{ position: "absolute", left: 40, top: 30 }}><ZeichenSymbol name="laptop" size={180} color={C.blue} sw={1.3} ab={tl} dauer={1.0} /></div>
        <div style={{ position: "absolute", left: 40, top: 235, fontSize: 46, fontWeight: 800 }}>Lernplattform</div>
      </Karte>
      <Karte x={1270} y={390} w={540} h={330} f={C.orange} ab={2.0}>
        <Qr x={40} y={30} s={190} ab={tq} />
        <div style={{ position: "absolute", left: 40, top: 235, fontSize: 46, fontWeight: 800 }}>QR-Code</div>
        <div style={{ position: "absolute", left: 270, top: 90, width: 240, fontSize: 32, fontWeight: 600, color: C.mute, lineHeight: 1.25 }}>Handykamera genügt</div>
      </Karte>
      <Karte x={110} y={750} w={1700} h={245} f={C.green} ab={1.5}>
        <div style={{ position: "absolute", left: 34, top: 20, fontSize: 38, fontWeight: 800, color: C.green }}>Klassenzimmer</div>
        {[0, 1, 2, 3, 4, 5].map((g) => (
          <div key={g} style={{ position: "absolute", left: 40 + g * 270, top: 85, width: 240, height: 140 }}>
            <div style={{ position: "absolute", left: 20, top: 30, width: 200, height: 90, borderRadius: 16, background: "#2c2c2e", border: `3px solid ${C.line}`, boxSizing: "border-box" }} />
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], k) => <div key={k} style={{ position: "absolute", left: 22 + a * 150, top: b === 0 ? 2 : 112, width: 44, height: 44, borderRadius: 22, background: C.green, opacity: sp(t, t1 + 0.4 + g * 0.35 + k * 0.08, 0.3) }} />)}
            <div style={{ position: "absolute", left: 90, top: 48, opacity: sp(t, t1 + 0.4 + g * 0.35, 0.3) }}><Ic name="laptop" size={60} color={C.blue} sw={1.8} /></div>
          </div>
        ))}
        <div style={{ position: "absolute", right: 34, top: 20, fontSize: 36, fontWeight: 800, color: C.mute, opacity: sp(t, t1 + 0.2, 0.4) }}>Vierergruppen, ein Gerät je Gruppe</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Wie viele Geräte gehen
const Geraete = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  const tw = word(0, "Weitere");
  const nr = Math.max(1, 5 - Math.floor(lin(t, tw + 1.5, tw + 5) * 3.99));
  const stag = ["Gruppe 1", "Gruppe 2", "Gruppe 3", "Gruppe 4"];
  return (
    <Buehne titel="Wie viele Geräte gehen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 560, s: 1.04 }, { t: tw, x: 1100, y: 440, s: 1.04, d: 1.4 }, { t: t1 - 0.3, x: 1300, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 4.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 900, 790, C.orange), R(tw + 1.4, 1060, 205, 750, 330, C.blue), R(t1, 1060, 560, 750, 435, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={900} h={790} f={C.orange} ab={0.3}>
        <div style={{ position: "absolute", left: 40, top: 26, display: "flex", alignItems: "center", gap: 20, fontSize: 46, fontWeight: 800, color: C.orange }}><ZeichenSymbol name="cpu" size={70} color={C.orange} sw={1.6} ab={0.5} />Der kleine Rechner</div>
        {[0, 1].map((k) => (
          <div key={k} style={{ position: "absolute", left: 40 + k * 420, top: 130, width: 400, height: 230, borderRadius: 26, background: "#101012", border: `4px solid ${C.green}`, boxSizing: "border-box", padding: "20px 24px", opacity: sp(t, 0.8 + k * 0.3, 0.5), boxShadow: `0 0 ${20 + 10 * Math.sin(t * 4 + k)}px ${C.green}55` }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.green }}>Platz {k + 1}: aktiv</div>
            {[0, 1, 2].map((r) => <div key={r} style={{ marginTop: 18, height: 22, borderRadius: 11, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${((t * (45 + 12 * k + 9 * r) + r * 30) % 100)}%`, height: 22, background: C.green, borderRadius: 11 }} /></div>)}
          </div>
        ))}
        <div style={{ position: "absolute", left: 40, top: 395, fontSize: 38, fontWeight: 800, color: C.mute, opacity: sp(t, 1.4, 0.5) }}>Warteschlange</div>
        <div style={{ position: "absolute", left: 40, top: 460, width: 820, height: 150, display: "flex", gap: 22 }}>
          {[1, 2, 3, 4, 5].map((n, i) => {
            const an = n >= nr || n > 5 - Math.floor(lin(t, tw + 1.5, tw + 5) * 3.99);
            const weg = i < 5 - nr;
            return <div key={n} style={{ width: 142, height: 150, borderRadius: 24, background: "#1c1c1e", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: sp(t, tw - 0.2 + i * 0.3, 0.4) * (weg ? 0.25 : 1), transform: `translateX(${weg ? -60 : 0}px)` }}>
              <Ic name="phone" size={56} color={C.orange} sw={1.8} /><div style={{ fontSize: 40, fontWeight: 900, color: C.orange }}>{n}</div>
            </div>;
          })}
        </div>
        <div style={{ position: "absolute", left: 40, top: 650, width: 820, fontSize: 36, fontWeight: 600, color: C.mute, lineHeight: 1.3, opacity: sp(t, tw + 0.5, 0.5) }}>Weitere Anfragen warten, bis ein Platz frei wird.</div>
      </Karte>
      <Karte x={1060} y={205} w={750} h={330} f={C.blue} ab={1.2}>
        <div style={{ position: "absolute", left: 36, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 700, color: C.mute }}><Ic name="phone" size={46} color={C.mute} sw={1.8} />Hinweis auf dem Gerät</div>
        <div style={{ position: "absolute", left: 36, top: 100, width: 678, height: 190, borderRadius: 26, background: C.blue + "22", border: `3px solid ${C.blue}`, boxSizing: "border-box", padding: "22px 30px" }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>Gleich geht es los</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: C.blue, marginTop: 8, opacity: 0.25 + 0.75 * sp(t, tw + 1.2, 0.5) }}>Du bist Nr. {nr}</div>
        </div>
      </Karte>
      <Karte x={1060} y={560} w={750} h={435} f={C.green} ab={1.6}>
        <div style={{ position: "absolute", left: 36, top: 24, fontSize: 44, fontWeight: 800, color: C.green, opacity: 0.3 + 0.7 * sp(t, t1, 0.5) }}>Höchstens 7 Geräte</div>
        <div style={{ position: "absolute", left: 36, top: 100, display: "flex", gap: 14 }}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <div key={n} style={{ width: 82, height: 82, borderRadius: 41, background: C.green, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.15 + 0.85 * sp(t, t1 + 0.2 + n * 0.18, 0.3), transform: `scale(${lerp(0.85, 1, sp(t, t1 + 0.2 + n * 0.18, 0.3))})` }}><Ic name="phone" size={46} color="#000" sw={2} /></div>)}
        </div>
        <div style={{ position: "absolute", left: 36, top: 210, fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, t1 + 2.0, 0.4) }}>Gruppen versetzt starten</div>
        {stag.map((g, i) => (
          <div key={g} style={{ position: "absolute", left: 36 + i * 90, top: 262 + i * 40, width: 400, height: 30, borderRadius: 15, background: [C.blue, C.orange, C.green, C.red][i], opacity: sp(t, t1 + 2.4 + i * 0.5, 0.4), transformOrigin: "left", transform: `scaleX(${ease(t, t1 + 2.4 + i * 0.5, t1 + 3.2 + i * 0.5)})` }} />
        ))}
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Daten und Kamera
const Daten = () => {
  const { t, cue, word } = useCues();
  const t1 = cue(1);
  return (
    <Buehne titel="Daten und Kamera" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 600, y: 560, s: 1.04 }, { t: t1 - 0.3, x: 1300, y: 560, s: 1.04, d: 1.4 }, { t: t1 + 3.4, x: 960, y: 760, s: 1.04, d: 1.4 }, NEUTRAL(t1 + 5.5, 1.4)]}
      fokus={[R(0.6, 110, 205, 830, 600, C.red), R(t1, 980, 205, 830, 600, C.red), R(t1 + 3.4, 110, 830, 1700, 165, C.green)]} dim={0.35}>
      <Karte x={110} y={205} w={830} h={600} f={C.red} ab={0.3}>
        <div style={{ position: "absolute", left: 36, top: 26, fontSize: 44, fontWeight: 800 }}>Daten der Klasse</div>
        <Streich x={36} y={120} w={758} ab={0.9} weg={word(0, "kein Konto") + 0.3} icon="user" t="Konto" />
        <Streich x={36} y={246} w={758} ab={1.2} weg={word(0, "Namensabfrage") + 0.2} icon="edit" t="Namensabfrage" />
        <Streich x={36} y={372} w={758} ab={1.5} weg={word(0, "dauerhafte") + 0.4} icon="database" t="dauerhaft speichern" />
        <div style={{ position: "absolute", left: 36, top: 500, fontSize: 36, fontWeight: 600, color: C.mute, opacity: sp(t, word(0, "dauerhafte") + 1.2, 0.5) }}>Eingaben bleiben nicht liegen.</div>
      </Karte>
      <Karte x={980} y={205} w={830} h={600} f={C.red} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 26, fontSize: 44, fontWeight: 800 }}>Bleibt im Unterricht aus</div>
        <Streich x={36} y={120} w={758} ab={1.6} weg={word(1, "Kamera") + 0.6} icon="camera" t="Kamera" />
        <Streich x={36} y={246} w={758} ab={1.9} weg={word(1, "Mikrofon") + 0.4} icon="mic" t="Mikrofon" />
        <Streich x={36} y={372} w={758} ab={2.2} weg={word(1, "Gesichtserkennung") + 0.3} icon="scan" t="Gesichtserkennung" />
      </Karte>
      <Karte x={110} y={830} w={1700} h={165} f={C.green} ab={t1 + 3.4} r={30}>
        <div style={{ position: "absolute", left: 40, top: 30, display: "flex", alignItems: "center", gap: 26 }}>
          <ZeichenSymbol name="check" size={100} color={C.green} sw={2.6} ab={t1 + 3.6} dauer={0.7} />
          <div style={{ fontSize: 56, fontWeight: 800 }}><Marker ab={t1 + 4.0} bis={t1 + 5.4} f={C.green}>Die Aufgaben brauchen sie nicht.</Marker></div>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "was-das-labor-ist": Labor, "drei-stunden": Stunden, "der-klassenlink": Link, "wie-viele-geraete-gehen": Geraete, "daten-und-kamera": Daten,
};
