// Studio-Stil (docs/videos-stil-studio.md): echte Bildschirmfotos aus dem KI-Labor, Zeiger, Ring, Chat, Kamera, Fokus.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, Erscheint, ZeichenSymbol, Marker, Kreis, sendeZeit, Ton } from "../studio.jsx";
import { R, NEUTRAL, Bild, Zeiger, Zeit, Tipp, Etikett, Ring, Pfeil } from "../studio-r1.jsx";
import imgStart from "../img/studio/experimente-start.jpg";
import imgKacheln from "../img/studio/experimente-kacheln.jpg";
import imgLabor from "../img/studio/ki-zwei-minuten-punkte.jpg";

// ---------- 1 Ausprobieren statt lesen
const Probieren = () => {
  const { t, word, cue } = useCues();
  return (
    <Buehne titel="Ausprobieren statt lesen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.8, x: 760, y: 560, s: 1.04 }, { t: 5.6, x: 900, y: 560, s: 1.03 }, { t: 10.0, x: 1060, y: 560, s: 1.04 }, NEUTRAL(16.5, 1.4)]}
      fokus={[R(5.9, 130, 420, 270, 270, C.blue), R(word(2, "Sprache") - 0.1, 1060, 235, 750, 340, C.blue), R(word(2, "Sehen") - 0.1, 1060, 625, 750, 340, C.orange)]} dim={0.4}>
      <Zeit von={0} bis={5.3}><Bild x={110} y={205} w={880} h={790} src={imgStart} ratio={1.31} fx={0.05} ab={0.2} /></Zeit>
      <Zeit von={5.2}><Bild x={110} y={205} w={880} h={790} src={imgKacheln} ratio={0.94} fy={0.5} ab={5.2} /></Zeit>
      <Zeiger x1={760} y1={900} x2={215} y2={650} ab={5.4} bis={6.4} klick={6.5} />
      <Zeit von={0.5} bis={5.2}>
        <Karte x={1060} y={300} w={750} h={560} f={C.blue} ab={0.6}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 680 }}>
            <Ic name="help" size={110} color={C.blue} sw={1.4} />
            <Tipp x={0} y={150} w={680} ab={0.9} text="Wie arbeitet eine KI?" size={66} cps={16} />
            <div style={{ position: "absolute", top: 360, left: 0, width: 680, fontSize: 52, fontWeight: 800, lineHeight: 1.3, opacity: sp(t, word(0, "Am besten") - 0.2, 0.5) }}>
              <Marker ab={word(0, "selbst") - 0.1} bis={word(0, "selbst") + 1.2} f={C.blue}>Selbst herausfinden.</Marker>
            </div>
          </div>
        </Karte>
      </Zeit>
      <Zeit von={5.5} bis={9.6}>
        <Etikett x={1060} y={330} w={750} h={150} ab={5.7} f={C.blue} icon="pointer" t="Experiment antippen" size={48} />
        <Etikett x={1060} y={530} w={750} h={150} ab={7.0} f={C.green} icon="zap" t="Sofort sehen, was passiert" size={48} />
      </Zeit>
      <Zeit von={10.0}>
        <Karte x={1060} y={235} w={750} h={340} f={C.blue} ab={word(2, "Sprache") - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 28, fontSize: 42, fontWeight: 800, color: C.blue }}>Sprache, Daten, Agenten</div>
          {[["message", "Chat"], ["database", "Daten"], ["bot", "Agent"]].map(([ic, n], i) => (
            <div key={n} style={{ position: "absolute", left: 40 + i * 230, top: 120, width: 200, textAlign: "center" }}>
              <Kreis flow s={150} f={C.blue} icon={ic} ab={word(2, "Sprache") + i * 0.35} glow={10} />
              <div style={{ fontSize: 36, fontWeight: 700, marginTop: 12, marginLeft: 0 }}>{n}</div>
            </div>
          ))}
        </Karte>
        <Karte x={1060} y={625} w={750} h={340} f={C.orange} ab={word(2, "Sehen") - 0.3}>
          <div style={{ position: "absolute", left: 36, top: 28, fontSize: 42, fontWeight: 800, color: C.orange }}>Sehen und Hören</div>
          {[["camera", "Kamera"], ["mic", "Mikrofon"]].map(([ic, n], i) => (
            <div key={n} style={{ position: "absolute", left: 40 + i * 230, top: 120, width: 200, textAlign: "center" }}>
              <Kreis flow s={150} f={C.orange} icon={ic} ab={word(2, "Sehen") + i * 0.4} glow={10} />
              <div style={{ fontSize: 36, fontWeight: 700, marginTop: 12 }}>{n}</div>
            </div>
          ))}
        </Karte>
      </Zeit>
    </Buehne>
  );
};

// ---------- 2 Zwei Minuten reichen
const Zwei = () => {
  const { t, word, cue } = useCues();
  const NOTIZ = "Ich habe Punkte gesetzt. Die Grenze zwischen Blau und Orange wandert mit.";
  return (
    <Buehne titel="Zwei Minuten reichen" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.5, x: 760, y: 580, s: 1.04 }, { t: 5.0, x: 1100, y: 560, s: 1.04 }, { t: 11.3, x: 960, y: 560, s: 1.03 }, NEUTRAL(16.5, 1.4)]}
      fokus={[R(0.9, 120, 250, 420, 420, C.orange), R(5.2, 1300, 250, 510, 640, C.orange), R(word(1, "merkst") - 0.1, 1300, 760, 510, 130, C.green), R(11.6, 590, 205, 650, 790, C.blue)]} dim={0.35}>
      <Ring x={120} y={250} s={420} ab={0.9} dauer={3.6} f={C.orange} />
      <Etikett x={110} y={720} w={440} h={110} ab={1.2} f={C.orange} icon="timer" t="Zwei Minuten" size={44} />
      <Bild x={590} y={205} w={650} h={790} src={imgLabor} ratio={0.94} fy={0.78} ab={0.5} f={C.blue} />
      <Zeit von={0.3} bis={4.7}>
        <Etikett x={1300} y={300} w={510} h={170} ab={0.6} f={C.orange} icon="grid" t="Experiment aussuchen" size={42} />
        <Etikett x={1300} y={520} w={510} h={170} ab={2.0} f={C.orange} icon="play" t="Zwei Minuten ausprobieren" size={42} />
      </Zeit>
      <Zeit von={4.9} bis={11.0}>
        <Karte x={1300} y={250} w={510} h={640} f={C.orange} ab={5.0} style={{ background: "linear-gradient(160deg, #ffe58a, #f1c84b)", border: "3px solid #c99a1c", transform: "rotate(-2deg)" }} ton={false}>
          <div style={{ position: "absolute", left: 34, top: 28, fontSize: 30, fontWeight: 800, color: "#7a5a00" }}>Mein Satz</div>
        </Karte>
        <Tipp x={1340} y={330} w={440} ab={5.5} text={NOTIZ} cps={15} size={42} f="#7a5a00" color="#2b2100" weight={700} style={{ transform: "rotate(-2deg)", transformOrigin: "0 0" }} />
        <div style={{ position: "absolute", left: 1330, top: 790, width: 460, fontSize: 38, fontWeight: 800, color: "#2b2100", opacity: sp(t, word(1, "merkst") - 0.2, 0.5) }}>
          <Marker ab={word(1, "merkst")} bis={word(1, "merkst") + 1.4} f={C.green}>Merkst du dir besser</Marker>
        </div>
      </Zeit>
      <Zeit von={11.2}>
        <Etikett x={1300} y={300} w={510} h={190} ab={11.4} f={C.blue} icon="zap" t="Oben: das Labor" sub="zum Ausprobieren" size={44} />
        <Etikett x={1300} y={560} w={510} h={190} ab={13.4} f={C.green} icon="book" t="Darunter: die Erklärung" sub="kurz und verständlich" size={42} />
        <Pfeil x1={1290} y1={395} x2={1245} y2={470} ab={11.7} f={C.blue} />
        <Pfeil x1={1290} y1={655} x2={1245} y2={800} ab={13.7} f={C.green} />
      </Zeit>
    </Buehne>
  );
};

// ---------- 3 Keine Anmeldung
const Keine = () => {
  const { t, word, cue } = useCues();
  const strich = (ab) => ease(t, ab, ab + 0.5);
  const a1 = word(0, "installieren") + 0.6, a2 = word(0, "anmelden") + 0.5;
  return (
    <Buehne titel="Keine Anmeldung" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.5, x: 900, y: 540, s: 1.03 }, { t: 4.0, x: 960, y: 580, s: 1.03 }, NEUTRAL(6.2, 1.2)]}
      fokus={[R(a1 - 0.3, 110, 215, 830, 480, C.red), R(a2 - 0.3, 980, 215, 830, 480, C.red), R(cue(1), 110, 700, 1700, 290, C.green)]} dim={0.4}>
      <Karte x={110} y={215} w={830} h={440} f={C.red} ab={0.4}>
        <div style={{ position: "absolute", left: 40, top: 36, display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 800 }}><Ic name="download" size={72} color={C.red} sw={1.8} />Installieren</div>
        <div style={{ position: "absolute", left: 40, top: 190, width: 750, height: 44, borderRadius: 22, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${ease(t, 0.8, 3.0) * 100}%`, height: "100%", background: C.mute }} /></div>
        <div style={{ position: "absolute", left: 40, top: 270, fontSize: 38, color: C.mute, fontWeight: 600 }}>labor-setup.exe  ·  184 MB</div>
        <div style={{ position: "absolute", left: 20, top: 205, width: 790 * strich(a1), height: 10, borderRadius: 5, background: C.red, boxShadow: `0 0 20px ${C.red}` }} />
        <div style={{ position: "absolute", right: 36, top: 310 }}><ZeichenSymbol name="x" size={100} color={C.red} sw={2.6} ab={a1 + 0.2} dauer={0.6} /></div>
      </Karte>
      <Karte x={980} y={215} w={830} h={440} f={C.red} ab={0.7}>
        <div style={{ position: "absolute", left: 40, top: 36, display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 800 }}><Ic name="user" size={72} color={C.red} sw={1.8} />Anmelden</div>
        {[["E-Mail", "nico@beispiel.de"], ["Passwort", "••••••••••"]].map(([l, v], i) => (
          <div key={l} style={{ position: "absolute", left: 40, top: 150 + i * 120, width: 750, height: 92, borderRadius: 20, border: "3px solid #3a3a3c", background: "#1f1f23", boxSizing: "border-box", padding: "10px 24px", fontSize: 36, fontWeight: 600 }}>
            <div style={{ fontSize: 26, color: C.mute }}>{l}</div>{v}
          </div>
        ))}
        <div style={{ position: "absolute", left: 20, top: 250, width: 790 * strich(a2), height: 10, borderRadius: 5, background: C.red, boxShadow: `0 0 20px ${C.red}`, transform: "rotate(-4deg)" }} />
        <div style={{ position: "absolute", right: 36, top: 330 }}><ZeichenSymbol name="x" size={100} color={C.red} sw={2.6} ab={a2 + 0.2} dauer={0.6} /></div>
      </Karte>
      <Karte x={110} y={700} w={1700} h={290} f={C.green} ab={cue(1) - 0.2}>
        <div style={{ position: "absolute", left: 40, top: 150, display: "flex", alignItems: "center", gap: 24, fontSize: 56, fontWeight: 800, color: C.green, opacity: ease(t, cue(1) + 0.9, cue(1) + 1.4) }}><Ic name="play" size={80} color={C.green} sw={1.8} />Seite öffnen und loslegen</div>
        <div style={{ position: "absolute", left: 36, top: 36, width: 1630, height: 100, borderRadius: 64, background: "#1f1f23", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 36px" }}>
          <Ic name="globe" size={64} color={C.green} sw={1.8} />
          <Tipp x={110} y={20} w={1200} ab={cue(1) + 0.1} text="ki-labor.daniel-alisch.site" cps={20} size={52} f={C.green} />
          
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Der Chat braucht Geduld
const Geduld = () => {
  const { t, word, cue } = useCues();
  const m1 = { wer: "du", text: "Was ist ein Sprachmodell?", ab: 1.4, cps: 24 };
  const s1 = sendeZeit(m1);
  const msgs = [{ wer: "ki", text: "Hallo! Frag mich etwas.", ab: 0.4, denk: 0.4, bis: 1.3 }, m1, { wer: "ki", text: "Ein Sprachmodell wählt Wort für Wort, was wahrscheinlich als Nächstes kommt.", ab: s1 + 0.1, denk: 3.6, bis: 9.8 }];
  const warte = t > s1 + 0.1 && t < s1 + 3.7;
  return (
    <Buehne titel="Der Chat braucht Geduld" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 560, s: 1.04 }, { t: 5.0, x: 1100, y: 560, s: 1.04 }, NEUTRAL(9.0, 1.2)]}
      fokus={[R(1.4, 110, 878, 1000, 112, C.blue), R(cue(0) + 0.3, 1170, 205, 640, 380, C.orange), R(cue(1) + 0.1, 1170, 620, 640, 375, C.green)]} dim={0.35}>
      <ChatFenster x={110} y={205} w={1000} h={785} titel="Chat" msgs={msgs} size={38} f={C.blue} fk={C.orange} ab={0.3} />
      <Karte x={1170} y={205} w={640} h={380} f={C.orange} ab={cue(0) + 0.1} glow={warte ? 30 + Math.sin(t * 6) * 12 : 0}>
        <div style={{ position: "absolute", left: 36, top: 30 }}><ZeichenSymbol name="cpu" size={150} color={C.orange} sw={1.4} ab={cue(0) + 0.3} dauer={1.1} /></div>
        <div style={{ position: "absolute", left: 230, top: 36, width: 380, fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>Ein kleiner Rechner</div>
        <div style={{ position: "absolute", left: 230, top: 150, width: 380, fontSize: 36, fontWeight: 500, color: C.mute, lineHeight: 1.2 }}>{warte ? "denkt nach ..." : "bereit"}</div>
        <div style={{ position: "absolute", left: 36, top: 270, width: 568, height: 22, borderRadius: 11, background: "#2c2c2e", overflow: "hidden" }}><div style={{ width: `${warte ? 40 + Math.abs(Math.sin(t * 3)) * 55 : 12}%`, height: "100%", background: C.orange }} /></div>
      </Karte>
      <Karte x={1170} y={620} w={640} h={375} f={C.green} ab={cue(1) - 0.1}>
        <div style={{ position: "absolute", left: 36, top: 26, fontSize: 38, fontWeight: 700, color: C.mute }}>Viel los: Warteschlange</div>
        {[0, 1, 2, 3].map((i) => {
          const vor = ease(t, cue(1) + 1.0 + i * 1.0, cue(1) + 1.6 + i * 1.0);
          return (
            <div key={i} style={{ position: "absolute", left: 40 + i * 120 - vor * 120 * Math.min(i, 1) * 0, top: 120, opacity: 1 - (i === 0 ? vor : 0), transform: `translateX(${i === 0 ? vor * 90 : 0}px)` }}>
              <Ic name="user" size={92} color={i === 0 ? C.green : C.mute} sw={1.7} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 470, top: 110, transform: `rotate(${Math.floor(t / 1.5) * 180 * 1 + ease(t % 1.5, 1.2, 1.5) * 180}deg)` }}><Ic name="hourglass" size={110} color={C.orange} sw={1.6} /></div>
        <div style={{ position: "absolute", left: 36, top: 260, width: 570, fontSize: 42, fontWeight: 800, lineHeight: 1.2 }}>
          <Marker ab={word(1, "kurz")} bis={word(1, "kurz") + 0.8} f={C.green}>Kurz warten</Marker> oder gleich noch einmal.
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 5 Erfundene Beispiele
const Erfunden = () => {
  const { t, word, cue } = useCues();
  const rot = ease(t, word(0, "Passwörter"), word(0, "Passwörter") + 0.7);
  const m = { wer: "du", text: "Wie heißt die Hauptstadt von Australien?", ab: 7.8, cps: 34 };
  const W = word(1, "Eine KI kann");
  const sm = sendeZeit(m);
  const msgs = [m, { wer: "ki", text: "Die Hauptstadt von Australien ist Sydney.", ab: sm + 0.1, denk: 0.4, bis: sm + 1.8 }];
  const T1 = word(2, "Eine KI lernt"), T2 = word(2, "Ausprobieren");
  return (
    <Buehne titel="Erfundene Beispiele" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 560, s: 1.04 }, { t: 7.4, x: 640, y: 560, s: 1.04 }, { t: 11.6, x: 960, y: 560, s: 1.03 }, NEUTRAL(19.5, 1.4)]}
      fokus={[R(1.0, 110, 235, 1000, 250, C.red), R(word(0, "Zum Üben") - 0.1, 110, 535, 1000, 250, C.green), R(W - 0.1, 1170, 235, 640, 470, C.red), R(11.4, 0, 0, 0, 0, C.red, { aus: true }), R(T1 - 0.1, 110, 250, 830, 640, C.blue), R(T2 - 0.1, 980, 250, 830, 640, C.green)]} dim={0.35}>
      <Zeit von={0.3} bis={7.3}>
        <Karte x={110} y={235} w={1000} h={250} f={C.red} ab={0.5}>
          <div style={{ position: "absolute", left: 36, top: 22, fontSize: 34, fontWeight: 700, color: C.red }}>Echte Daten</div>
          <Tipp x={36} y={80} w={930} ab={1.0} text="Max Muster, Musterstraße 1, Passwort: hunter2" cps={24} size={46} f={C.red} />
          <div style={{ position: "absolute", left: 30, top: 108, width: 940 * rot, height: 10, borderRadius: 5, background: C.red, boxShadow: `0 0 18px ${C.red}` }} />
          <div style={{ position: "absolute", right: 36, top: 150 }}><ZeichenSymbol name="x" size={80} color={C.red} sw={2.8} ab={word(0, "Passwörter") + 0.4} dauer={0.5} /></div>
        </Karte>
        <Karte x={110} y={535} w={1000} h={250} f={C.green} ab={word(0, "Zum Üben") - 0.2}>
          <div style={{ position: "absolute", left: 36, top: 22, fontSize: 34, fontWeight: 700, color: C.green }}>Erfundenes Beispiel</div>
          <Tipp x={36} y={80} w={930} ab={word(0, "Zum Üben") + 0.1} text="Erika Beispiel, Beispielweg 7" cps={22} size={46} f={C.green} />
          <div style={{ position: "absolute", right: 36, top: 150 }}><ZeichenSymbol name="check" size={80} color={C.green} sw={2.8} ab={word(0, "Zum Üben") + 1.6} dauer={0.5} /></div>
        </Karte>
        <Etikett x={110} y={830} w={1000} h={130} ab={word(0, "Zum Üben") + 1.0} f={C.green} icon="shield" t="Zum Üben reicht Ausgedachtes" size={44} />
      </Zeit>
      <Zeit von={7.5} bis={11.3}>
        <ChatFenster x={110} y={205} w={1000} h={500} titel="Chat" msgs={msgs} size={38} f={C.blue} fk={C.orange} ab={7.6} />
        <Karte x={1170} y={235} w={640} h={470} f={C.red} ab={W - 0.2}>
          <div style={{ position: "absolute", left: 36, top: 36 }}><ZeichenSymbol name="alert" size={130} color={C.red} sw={1.6} ab={W + 0.1} dauer={0.9} /></div>
          <div style={{ position: "absolute", left: 36, top: 200, width: 570, fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={W + 0.3} bis={W + 1.4} f={C.red}>Eine KI kann sich irren.</Marker></div>
          <div style={{ position: "absolute", left: 36, top: 340, width: 570, fontSize: 36, color: C.mute, fontWeight: 500, lineHeight: 1.2 }}>Hier ist die Hauptstadt Canberra.</div>
        </Karte>
        <Etikett x={110} y={750} w={1700} h={130} ab={7.9} f={C.orange} icon="search" t="Prüfe Antworten nach" size={46} />
      </Zeit>
      <Zeit von={11.6}>
        <Karte x={110} y={250} w={830} h={640} f={C.blue} ab={11.75}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 70, height: 70, borderRadius: 35, background: C.blue, color: "#000", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
          <div style={{ position: "absolute", left: 40, top: 150 }}><ZeichenSymbol name="image" size={140} color={C.blue} sw={1.4} ab={T1 + 0.2} dauer={1} /></div>
          <div style={{ position: "absolute", left: 40, top: 330, width: 750, fontSize: 56, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={T1 + 0.3} bis={T1 + 1.8} f={C.blue}>Lernt aus Beispielen</Marker>, nicht aus Regeln.</div>
        </Karte>
        <Karte x={980} y={250} w={830} h={640} f={C.green} ab={Math.max(T2 - 0.2, 12.1)}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 70, height: 70, borderRadius: 35, background: C.green, color: "#000", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
          <div style={{ position: "absolute", left: 40, top: 150 }}><ZeichenSymbol name="pointer" size={140} color={C.green} sw={1.4} ab={T2 + 0.2} dauer={1} /></div>
          <div style={{ position: "absolute", left: 40, top: 330, width: 750, fontSize: 56, fontWeight: 800, lineHeight: 1.2 }}><Marker ab={T2 + 0.3} bis={T2 + 1.8} f={C.green}>Ausprobieren</Marker> hilft mehr als Lesen.</div>
        </Karte>
      </Zeit>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "ausprobieren-statt-lesen": Probieren, "zwei-minuten-reichen": Zwei, "keine-anmeldung": Keine, "der-chat-braucht-geduld": Geduld, "erfundene-beispiele": Erfunden,
};
