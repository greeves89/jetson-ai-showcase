// Studio-Stil (docs/videos-stil-studio.md): Klassenzimmer mit Vierergruppen, Lernschritte, Datenschutz-Verneinungen, Wege für Fragen.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Zaehler, Ton } from "../studio.jsx";
import { Bild, Etikett, Pfeil, R, NEUTRAL } from "../studio-r1.jsx";
import { Blase, NetzBild, Streu, wolke } from "../studio-r3b.jsx";
import imgKamera from "../img/studio/schule-eltern-kamera.jpg";
import imgFragen from "../img/studio/schule-eltern-fragen.jpg";

// Durchgestrichenes Symbol
const Weg = ({ ic, n, f = C.red, ab, x, y, w = 540, h = 200, sub }) => {
  const { t } = useCues();
  const p = sp(t, ab - 0.3, 0.5), s = ease(t, ab + 0.5, ab + 1.0);
  return (
    <>
      {ab > 0.3 && <Ton name="fehler" at={ab + 0.55} gain={0.6} />}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, background: "#1c1c1f", border: `3px solid ${f}66`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", opacity: Math.min(1, p * 1.6), transform: `scale(${0.92 + 0.08 * p})` }}>
        <div style={{ position: "relative", width: 90, height: 90, flex: "none" }}>
          <Ic name={ic} size={90} color={s > 0.5 ? C.mute : C.text} sw={1.6} />
          <div style={{ position: "absolute", left: -12, top: 40, width: 116 * s, height: 10, borderRadius: 5, background: f, transform: "rotate(-38deg)", transformOrigin: "0 50%", boxShadow: `0 0 12px ${f}` }} />
        </div>
        <div><div style={{ fontSize: 42, fontWeight: 800, color: s > 0.5 ? C.mute : C.text, lineHeight: 1.1 }}>{n}</div>{sub && <div style={{ fontSize: 28, fontWeight: 600, color: C.mute }}>{sub}</div>}</div>
      </div>
    </>
  );
};

// ---------- 1 Worum es geht
const Worum = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wk = word(0, "kostenloses");
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <Buehne titel="Worum es geht" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 640, y: 540, s: 1.03 }, { t: wk - 0.3, x: 1250, y: 400, s: 1.03 }, { t: c1 - 0.1, x: 1250, y: 620, s: 1.03 }, { t: c2 - 0.1, x: 1250, y: 880, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1000, 790, C.blue), R(wk - 0.1, 1150, 205, 660, 250, C.green), R(c1, 1150, 485, 660, 250, C.orange), R(c2, 1150, 765, 660, 230, C.blue)]} dim={0.4}>
      <Karte x={110} y={205} w={1000} h={790} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.blue }}>Ihre Klasse im Unterricht</div>
        <div style={{ position: "absolute", left: 360, top: 70, width: 280, height: 56, borderRadius: 10, background: "#2a2d33", border: `3px solid ${C.mute}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, color: C.mute, opacity: sp(t, 0.5, 0.5) }}>Tafel</div>
        {Array.from({ length: 6 }).map((_, i) => {
          const gx = 50 + (i % 3) * 315, gy = 170 + Math.floor(i / 3) * 290, at = 0.6 + i * 0.35, p = sp(t, at, 0.6);
          return (
            <div key={i} style={{ position: "absolute", left: gx, top: gy, width: 290, height: 250, opacity: Math.min(1, p * 1.6), transform: `scale(${0.8 + 0.2 * p})` }}>
              <div style={{ position: "absolute", left: 55, top: 70, width: 180, height: 110, borderRadius: 16, background: "#24262b", border: `3px solid ${C.blue}88` }} />
              <div style={{ position: "absolute", left: 100, top: 90, width: 90, height: 56, borderRadius: 8, background: "#101012", border: `3px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 70, height: 6, borderRadius: 3, background: C.blue + `${i === 4 ? "ff" : "88"}` }} /></div>
              {[[10, 20], [225, 20], [10, 160], [225, 160]].map(([dx, dy], k) => <div key={k} style={{ position: "absolute", left: dx + 15, top: dy, width: 44, height: 44, borderRadius: 22, background: C.orange + "99", border: `3px solid ${C.orange}`, boxSizing: "border-box" }} />)}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, textAlign: "center", fontSize: 26, fontWeight: 700, color: C.mute }}>Gruppe {i + 1}</div>
            </div>
          );
        })}
      </Karte>
      <Karte x={1150} y={205} w={660} h={250} f={C.green} ab={0.6}>
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30, opacity: sp(t, wk - 0.5, 0.5) }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: C.green, lineHeight: 1 }}>0 €</div>
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Ein kostenloses<br /><Marker ab={wk} bis={wk + 1.0} f={C.green}>Lernangebot</Marker></div>
        </div>
      </Karte>
      <Karte x={1150} y={485} w={660} h={250} f={C.orange} ab={0.8}>
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 30, opacity: sp(t, c1 - 0.3, 0.5) }}>
          <div style={{ position: "relative", width: 130, height: 130, flex: "none" }}>
            <div style={{ position: "absolute", inset: -10 - 14 * pulse, borderRadius: "50%", border: `4px solid ${C.orange}`, opacity: 0.4 * (1 - pulse) }} />
            <Kreis flow s={130} f={C.orange} icon="cpu" ab={c1} glow={20} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Ihr Kind lernt, wie <Marker ab={word(1, "künstliche") } bis={word(1, "künstliche") + 1.6}>KI funktioniert</Marker></div>
        </div>
      </Karte>
      <Karte x={1150} y={765} w={660} h={230} f={C.blue} ab={1.0}>
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 28, opacity: sp(t, c2 - 0.3, 0.5) }}>
          <ZeichenSymbol name="house" size={110} color={C.blue} sw={1.6} ab={c2} />
          <div><div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>Für zu Hause</div><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>gibt es eine eigene Seite</div></div>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Was Ihr Kind tut
const KindTut = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wg = word(2, "Vierergruppen"), wh = word(2, "Unter 16"), wl = word(2, "Lehrkraft");
  const S = [["Punkte setzen", C.blue, word(0, "setzt Punkte")], ["Netz trainieren", C.orange, word(0, "kleines Netz")], ["Frage stellen", C.green, word(0, "stellt Fragen")], ["Antwort prüfen", C.red, c1 + 1.0]];
  const pts = [...wolke(7, 2, C.blue, 0.06, 0.46, 0.15, 0.85, S[0][2], 0.15), ...wolke(7, 8, C.orange, 0.54, 0.94, 0.15, 0.85, S[0][2] + 0.1, 0.15)];
  return (
    <Buehne titel="Was Ihr Kind tut" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 640, y: 780, s: 1.03 }, { t: wg - 0.2, x: 1400, y: 780, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(S[0][2] - 0.2, 110, 205, 400, 360, C.blue), R(S[1][2] - 0.2, 543, 205, 400, 360, C.orange), R(S[2][2] - 0.2, 976, 205, 400, 360, C.green), R(c1 + 0.9, 1409, 205, 400, 360, C.red), R(c1, 110, 595, 1000, 400, C.orange), R(wg - 0.1, 1150, 595, 660, 400, C.blue)]} dim={0.4}>
      {S.map(([n, f, at], i) => (
        <Karte key={n} x={110 + i * 433} y={205} w={400} h={360} f={f} ab={0.4 + i * 0.15}>
          <div style={{ position: "absolute", left: 24, top: 16, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: f }}><div style={{ width: 46, height: 46, borderRadius: 23, background: f, color: "#000", fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>{n}</div>
        </Karte>
      ))}
      <Streu x={130} y={290} w={360} h={250} pts={pts} grenze={S[0][2] + 2.4} />
      <NetzBild x={560} y={290} w={360} h={250} f={C.orange} ab={S[1][2] - 0.2} />
      <div style={{ position: "absolute", left: 1000, top: 290, width: 360, height: 250, opacity: sp(t, S[2][2], 0.6) }}>
        <div style={{ position: "absolute", right: 0, top: 10, padding: "10px 20px", borderRadius: 24, background: C.green + "38", border: `3px solid ${C.green}`, fontSize: 30, fontWeight: 700 }}>Wer erfand das Rad?</div>
        <div style={{ position: "absolute", left: 0, top: 110, width: 330, padding: "10px 20px", borderRadius: 24, background: "#2c2c2e", fontSize: 28, fontWeight: 500, lineHeight: 1.25, opacity: ease(t, S[2][2] + 1.0, S[2][2] + 1.5) }}>Das Rad wurde im Jahr 1203 von Anna Berger erfunden.</div>
      </div>
      <div style={{ position: "absolute", left: 1445, top: 300, width: 330, opacity: sp(t, S[3][2], 0.6) }}>
        {[["Quelle?", C.blue], ["Zweite Quelle?", C.orange], ["Datum?", C.green]].map(([n, f], i) => (
          <div key={n} style={{ marginBottom: 14, padding: "8px 18px", borderRadius: 16, background: f + "22", border: `3px solid ${f}`, fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", gap: 12, opacity: sp(t, S[3][2] + 0.3 + i * 0.4, 0.5) }}><ZeichenSymbol name="check" size={40} color={f} sw={2.8} ab={S[3][2] + 0.5 + i * 0.4} dauer={0.4} />{n}</div>
        ))}
      </div>
      <Karte x={110} y={595} w={1000} h={400} f={C.orange} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 38, fontWeight: 800, color: C.orange }}>Vor allem lernt es:</div>
        {[["KI macht Fehler", "alert", C.red, word(1, "Fehler")], ["KI erfindet", "sparkles", C.orange, word(1, "erfindet")], ["Antworten prüfen statt blind glauben", "search", C.green, word(1, "prüft")]].map(([n, ic, f, at], i) => (
          <div key={n} style={{ position: "absolute", left: 30, top: 90 + i * 100, width: 940, height: 84, borderRadius: 22, background: f + "20", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", fontSize: 40, fontWeight: 800, opacity: sp(t, at - 0.3, 0.5), transform: `translateX(${(1 - sp(t, at - 0.3, 0.5)) * -40}px)` }}><ZeichenSymbol name={ic} size={52} color={f} sw={1.7} ab={at} />{n}</div>
        ))}
      </Karte>
      <Karte x={1150} y={595} w={660} h={400} f={C.blue} ab={1.2}>
        <div style={{ position: "absolute", left: 28, top: 16, fontSize: 36, fontWeight: 800, color: C.blue }}>Vierergruppe, ein Gerät</div>
        <div style={{ position: "absolute", left: 250, top: 120, width: 160, height: 100, borderRadius: 14, opacity: sp(t, wg - 0.3, 0.5), background: "#101012", border: `4px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="laptop" size={70} color={C.blue} sw={1.5} /></div>
        {[[60, 90], [440, 90], [60, 190], [440, 190]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, opacity: sp(t, wg - 0.3 + i * 0.2, 0.5) }}><Ic name="user" size={90} color={C.orange} sw={1.6} /></div>)}
        <div style={{ position: "absolute", left: 24, top: 290, width: 612, borderRadius: 18, background: C.green + "22", border: `3px solid ${C.green}`, boxSizing: "border-box", padding: "10px 18px", fontSize: 30, fontWeight: 700, lineHeight: 1.25, opacity: sp(t, wh - 0.2, 0.5) }}>Chat-Hinweis: <Marker ab={wh} bis={wh + 1.0} f={C.green}>Unter 16 gemeinsam mit einer erwachsenen Person.</Marker> Im Unterricht: die <span style={{ color: C.green }}>Lehrkraft</span>.</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 3 Daten, Kamera, Mikrofon
const DKM = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2);
  const A = [["Kein Konto", "user", word(0, "kein Konto")], ["Keine Namensabfrage", "edit", word(0, "keine Namensabfrage")], ["Keine dauerhafte Speicherung", "database", word(0, "keine dauerhafte")]];
  const B = [["Keine Kamera", "camera", word(1, "Kamera")], ["Kein Mikrofon", "mic", word(1, "Mikrofon")], ["Keine Gesichtserkennung", "scan", word(1, "Gesichtserkennung")]];
  return (
    <Buehne titel="Daten, Kamera, Mikrofon" f={C.red}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 380, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 640, s: 1.03 }, { t: c2 - 0.1, x: 960, y: 860, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(A[0][2] - 0.2, 110, 205, 540, 200, C.red), R(A[1][2] - 0.2, 690, 205, 540, 200, C.red), R(A[2][2] - 0.2, 1270, 205, 540, 200, C.red), R(c1, 110, 435, 1700, 220, C.red), R(c2, 110, 685, 1700, 310, C.green)]} dim={0.4}>
      {A.map(([n, ic, at], i) => <Weg key={n} ic={ic} n={n} ab={at} x={110 + i * 580} y={205} w={540} h={200} />)}
      {B.map(([n, ic, at], i) => <Weg key={n} ic={ic} n={n} ab={at} x={110 + i * 580} y={435} w={540} h={200} />)}
      <Bild x={110} y={665} w={830} h={330} src={imgKamera} ratio={1792 / 740} ab={0.8} fx={0.05} fy={0.62} zoom={1.7} f={C.mute} tag="Abschnitt Kamera und Mikrofon (Labor)" />
      <Karte x={980} y={665} w={830} h={330} f={C.green} ab={1.0}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.green }}>Technisch nötig sind nur:</div>
        <div style={{ position: "absolute", left: 30, top: 80, width: 770, height: 100, borderRadius: 22, background: C.green + "20", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", fontSize: 38, fontWeight: 800, opacity: sp(t, word(2, "Sitzungs-Cookie") - 0.3, 0.5) }}>
          <svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="none" stroke={C.green} strokeWidth="4" /><path d="M42 6 A8 8 0 0 0 54 18" fill="none" stroke={C.green} strokeWidth="4" />{[[20, 22], [36, 34], [24, 40], [34, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill={C.green} />)}</svg>
          ein kleines <Marker ab={word(2, "Sitzungs-Cookie")} bis={word(2, "Sitzungs-Cookie") + 1.0} f={C.green}>Sitzungs-Cookie</Marker>
        </div>
        <div style={{ position: "absolute", left: 30, top: 200, width: 770, height: 100, borderRadius: 22, background: C.green + "20", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", fontSize: 38, fontWeight: 800, opacity: sp(t, word(2, "übliche") - 0.3, 0.5) }}><Ic name="server" size={56} color={C.green} sw={1.6} />die üblichen Verbindungsdaten</div>
      </Karte>
    </Buehne>
  );
};

// ---------- 4 Fragen
const Fragen = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), wl = word(0, "Lehrkraft"), wb = word(1, "Betreiber"), wi = word(1, "Impressum");
  return (
    <Buehne titel="Fragen" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 560, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 560, y: 760, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 1000, 400, C.blue), R(wl - 0.2, 110, 205, 1000, 190, C.green), R(c1, 110, 635, 1000, 360, C.orange)]} dim={0.4}>
      <Karte x={110} y={205} w={1000} h={190} f={C.green} ab={0.4} r={28}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
          <Kreis flow s={120} f={C.green} icon="school" ab={0.6} glow={16} />
          <div><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>Einsatz im Unterricht? Fragen dazu?</div><div style={{ fontSize: 48, fontWeight: 800 }}>Die Schule entscheidet, die <Marker ab={wl} bis={wl + 1.0} f={C.green}>Lehrkraft</Marker> hilft</div></div>
        </div>
      </Karte>
      <Pfeil x1={610} y1={398} x2={610} y2={445} ab={0.9} f={C.mute} sw={8} dauer={0.4} />
      <Karte x={110} y={445} w={1000} h={190} f={C.blue} ab={wl - 0.3} r={28}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
          <div style={{ width: 110, height: 110, borderRadius: 55, background: C.blue + "26", border: `4px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Ic name="mail" size={60} color={C.blue} sw={1.7} /></div>
          <div><div style={{ fontSize: 34, fontWeight: 600, color: C.mute }}>Fragen zum Labor selbst</div><div style={{ fontSize: 48, fontWeight: 800 }}>beantwortet der <Marker ab={wb} bis={wb + 1.0}>Betreiber</Marker></div></div>
        </div>
      </Karte>
      <Karte x={110} y={665} w={1000} h={330} f={C.orange} ab={wi - 0.6}>
        <div style={{ position: "absolute", left: 30, top: 20, fontSize: 34, fontWeight: 700, color: C.mute }}>Kontaktdaten stehen im</div>
        <div style={{ position: "absolute", left: 30, top: 80, width: 940, height: 220, borderRadius: 20, background: "#050507", border: "2px solid #2c2c2e", boxSizing: "border-box", padding: "22px 28px" }}>
          {[560, 700, 420].map((w, i) => <div key={i} style={{ width: w * ease(t, wi - 0.4 + i * 0.2, wi + 0.5 + i * 0.2), height: 14, borderRadius: 7, background: "#3a3a3c", marginBottom: 16 }} />)}
          <div style={{ display: "inline-block", marginTop: 8, padding: "6px 24px", borderRadius: 12, border: `3px solid ${C.orange}`, background: C.orange + "26", fontSize: 38, fontWeight: 800, boxShadow: `0 0 ${18 * sp(t, wi, 0.5)}px ${C.orange}`, opacity: sp(t, wi - 0.1, 0.5) }}>Impressum</div>
        </div>
      </Karte>
      <Bild x={1150} y={205} w={660} h={790} src={imgFragen} ratio={1792 / 1000} ab={1.0} fx={0.5} fy={0.1} fy2={0.8} ab2={c1} bis2={c1 + 6} zoom={1.0} f={C.blue} tag="Abschnitt Fragen und Kontakt (Labor)" />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  "worum-es-geht": Worum, "was-ihr-kind-tut": KindTut, "daten-kamera-mikrofon": DKM, fragen: Fragen,
};
