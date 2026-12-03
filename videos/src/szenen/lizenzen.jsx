// Studio-Stil (docs/videos-stil-studio.md): Lizenztabelle und Fußzeile des Labors als echte Bildschirmfotos, echte Beispielfotos mit ihren Lizenzen.
import React from "react";
import { useCues, sp, ease, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, Karte, Kreis, ZeichenSymbol, Marker, Welle, Ton } from "../studio.jsx";
import { Bild, R, NEUTRAL } from "../studio-r1.jsx";
import imgTabelle from "../img/studio/lizenzen-tabelle.jpg";
import imgLlama from "../img/studio/lizenzen-llama.jpg";
import imgFuss from "../img/studio/lizenzen-fuss.jpg";
import foto1 from "../img/uc/logistik-lieferwagen-fahrrad.jpg";
import foto2 from "../img/uc/logistik-hafenhof-container.jpg";
import foto3 from "../img/uc/handel-tassen-tisch.jpg";

// ---------- 1 Was eine Lizenz ist
const WasIst = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wl = word(0, "Eine Lizenz");
  const Q = [["Modelle", "cpu", C.blue, word(0, "Modelle")], ["Programme", "laptop", C.orange, word(0, "Programme")], ["Stimmen", "mic", C.green, word(0, "Stimmen")], ["Fotos", "image", C.red, word(0, "Fotos")]];
  const P = [["Name nennen", "user", C.blue, word(1, "den Namen")], ["Lizenztext mitgeben", "file", C.orange, word(1, "den Lizenztext")], ["Satz anzeigen", "megaphone", C.green, word(1, "einen Satz")]];
  return (
    <Buehne titel="Was eine Lizenz ist" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 480, s: 1.03 }, { t: wl - 0.3, x: 1250, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 640, 520, C.blue), R(wl - 0.1, 800, 205, 1010, 520, C.orange), R(c1, 110, 750, 1700, 140, C.green), R(c2, 110, 910, 1700, 85, C.red)]} dim={0.4}>
      <Karte x={110} y={205} w={640} h={520} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 16, fontSize: 36, fontWeight: 800, color: C.blue }}>Das Labor nutzt fremde ...</div>
        {Q.map(([n, ic, f, at], i) => {
          const p = sp(t, at - 0.1, 0.5);
          return (
            <div key={n} style={{ position: "absolute", left: 30 + (i % 2) * 295, top: 80 + Math.floor(i / 2) * 200, width: 275, height: 180, borderRadius: 26, background: f + "18", border: `3px solid ${f}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * p})` }}>
              <ZeichenSymbol name={ic} size={84} color={f} sw={1.6} ab={at} />
              <div style={{ fontSize: 40, fontWeight: 800 }}>{n}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 30, top: 470, width: 580, fontSize: 30, fontWeight: 700, color: C.mute, opacity: sp(t, wl, 0.5) }}>Eine Lizenz ist die <span style={{ color: C.text }}>Erlaubnis der Urheber</span></div>
      </Karte>
      <Bild x={800} y={205} w={1010} h={520} src={imgTabelle} ratio={1792 / 1500} ab={wl - 0.6} fx={0.5} fy={0.04} fy2={0.5} ab2={wl} bis2={c1 + 2} zoom={1.0} f={C.orange} tag="Komponenten und ihre Lizenzen (Labor)" />
      {P.map(([n, ic, f, at], i) => (
        <Karte key={n} x={110 + i * 580} y={750} w={540} h={140} f={f} ab={0.9 + i * 0.15} r={26}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", opacity: sp(t, at - 0.2, 0.5) }}>
            <ZeichenSymbol name={ic} size={72} color={f} sw={1.6} ab={at} />
            <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>{n}</div>
          </div>
        </Karte>
      ))}
      <Karte x={110} y={910} w={1700} h={85} f={C.red} ab={1.5} r={22}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", fontSize: 38, fontWeight: 800 }}>
          <Ic name="scale" size={48} color={C.red} sw={1.7} />Ein Überblick, <Marker ab={word(2, "keine Rechtsberatung")} bis={word(2, "keine Rechtsberatung") + 1.2} f={C.red}>keine Rechtsberatung</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

// ---------- 2 Built with Llama
const Llama = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wh = word(0, "Built with Llama"), wk = word(0, "eine Kopie");
  const hl = ease(t, word(1, "Fußzeile") - 0.1, word(1, "Fußzeile") + 0.8);
  return (
    <Buehne titel="Built with Llama" f={C.orange}
      kamera={[NEUTRAL(0), { t: 0.6, x: 520, y: 480, s: 1.03 }, { t: wh - 0.3, x: 1350, y: 480, s: 1.03 }, { t: c1 - 0.1, x: 960, y: 800, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(0.5, 110, 205, 800, 530, C.orange), R(wh - 0.1, 950, 205, 860, 530, C.orange), R(c1, 110, 765, 1700, 230, C.blue), R(c2, 140, 560, 740, 150, C.green)]} dim={0.4}>
      <Karte x={110} y={205} w={800} h={530} f={C.orange} ab={0.2}>
        <div style={{ position: "absolute", left: 30, top: 20, display: "flex", alignItems: "center", gap: 20 }}>
          <Kreis flow s={110} f={C.orange} icon="cpu" ab={0.4} glow={14} />
          <div><div style={{ fontSize: 50, fontWeight: 800 }}>Llama 3.2 von Meta</div><div style={{ fontSize: 30, fontWeight: 600, color: C.mute }}>das Sprachmodell des Labors</div></div>
        </div>
        <div style={{ position: "absolute", left: 30, top: 170, width: 740, height: 100, borderRadius: 22, background: C.orange + "1c", border: `3px solid ${C.orange}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 38, fontWeight: 800, opacity: sp(t, wh - 0.6, 0.5) }}><Ic name="tag" size={52} color={C.orange} sw={1.7} />Hinweis <Marker ab={wh} bis={wh + 1.4}>Built with Llama</Marker></div>
        <div style={{ position: "absolute", left: 30, top: 290, width: 740, height: 100, borderRadius: 22, background: C.blue + "1c", border: `3px solid ${C.blue}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 38, fontWeight: 800, opacity: sp(t, wk - 0.5, 0.5) }}><Ic name="file" size={52} color={C.blue} sw={1.7} />Eine Kopie der Lizenz</div>
        <div style={{ position: "absolute", left: 30, top: 410, width: 740, height: 100, borderRadius: 22, background: C.green + "1c", border: `3px solid ${C.green}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontSize: 38, fontWeight: 800, opacity: sp(t, c2 - 0.2, 0.5) }}><ZeichenSymbol name="check" size={52} color={C.green} sw={2.6} ab={c2 + 0.2} dauer={0.5} />Einsatz hier ausdrücklich erlaubt</div>
      </Karte>
      <Bild x={950} y={205} w={860} h={530} src={imgLlama} ratio={1792 / 780} ab={0.6} fx={0.05} fy={0.0} zoom={1.0} f={C.orange} tag="Abschnitt Built with Llama (Labor)" />
      <Bild x={110} y={765} w={1700} h={230} src={imgFuss} ratio={1960 / 230} ab={1.0} fx={0.0} fy={0.5} f={C.blue} tag="Fußzeile jeder Seite (Labor)">
        {({ px }) => {
          const [x0, y0] = px(0.178, 0.52), [x1, y1] = px(0.282, 0.86);
          return <div style={{ position: "absolute", left: x0 - 6, top: y0, width: (x1 - x0 + 12) * hl, height: y1 - y0, borderRadius: 10, border: `5px solid ${C.orange}`, boxShadow: `0 0 24px ${C.orange}`, boxSizing: "border-box", opacity: hl }} />;
        }}
      </Bild>
    </Buehne>
  );
};

// ---------- 3 KI-Inhalte erkennen
const Erkennen = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), wt = word(0, "ein Text"), wb = word(0, "ein Bild"), ws = word(0, "eine Stimme");
  const T = [["Text", "paper", C.blue, wt, "Antwort eines KI-Modells. Sie kann falsch sein, prüfe Wichtiges."], ["Bild", "image", C.orange, wb, "KI-Bild"], ["Stimme", "speaker", C.green, ws, "KI-erzeugte Stimme"]];
  const H = [word(1, "Antworten"), word(1, "Stimmen sind"), word(1, "Erklärvideos")];
  return (
    <Buehne titel="KI-Inhalte erkennen" f={C.green}
      kamera={[NEUTRAL(0), { t: 0.6, x: 700, y: 480, s: 1.03 }, { t: c1 - 0.2, x: 1100, y: 700, s: 1.03 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(wt - 0.2, 110, 205, 540, 440, C.blue), R(wb - 0.2, 690, 205, 540, 440, C.orange), R(ws - 0.2, 1270, 205, 540, 440, C.green), R(c1, 110, 675, 1700, 320, C.green)]} dim={0.4}>
      {T.map(([n, ic, f, at, hint], i) => {
        const ka = H[i];
        return (
          <Karte key={n} x={110 + i * 580} y={205} w={540} h={440} f={f} ab={0.3 + i * 0.1}>
            <div style={{ position: "absolute", left: 28, top: 18, display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: f }}><ZeichenSymbol name={ic} size={56} color={f} sw={1.7} ab={at} />{n}</div>
            <div style={{ position: "absolute", left: 28, top: 100, width: 484, height: 190, borderRadius: 22, background: "#101012", border: "2px solid #2c2c2e", boxSizing: "border-box", overflow: "hidden" }}>
              {i === 0 && [0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 24, top: 30 + k * 38, width: [420, 380, 430, 250][k] * ease(t, 0.6 + k * 0.2, 1.4 + k * 0.2), height: 14, borderRadius: 7, background: "#48484a" }} />)}
              {i === 1 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${C.orange}33, ${C.blue}33)`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="image" size={110} color={f} sw={1.3} /></div>}
              {i === 2 && <Welle x={30} y={45} w={424} h={100} n={26} f={f} seed={0.7} />}
            </div>
            <div style={{ position: "absolute", left: 28, top: 310, width: 484, height: 110, opacity: sp(t, at + 0.3, 0.5) }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "6px 22px", borderRadius: 999, background: f + "30", border: `3px solid ${f}`, fontSize: 36, fontWeight: 800, color: f }}>KI?</div>
              <div style={{ marginLeft: 16, display: "inline-block", fontSize: 30, fontWeight: 600, color: C.mute, verticalAlign: "middle", opacity: sp(t, at + 0.9, 0.5) }}>Menschen sollen es erkennen</div>
            </div>
          </Karte>
        );
      })}
      <Karte x={110} y={675} w={560} h={320} f={C.blue} ab={1.0}><div style={{ position: "absolute", inset: 0, opacity: sp(t, H[0] - 0.2, 0.5) }}>
        <div style={{ position: "absolute", left: 24, top: 16, fontSize: 32, fontWeight: 700, color: C.blue }}>Chat: Hinweis an jeder Antwort</div>
        <div style={{ position: "absolute", left: 24, top: 70, width: 512, borderRadius: 22, background: "#2c2c2e", padding: "14px 20px", fontSize: 30, fontWeight: 500, lineHeight: 1.3 }}>Die Hauptstadt von Frankreich ist Paris.</div>
        <div style={{ position: "absolute", left: 24, top: 190, width: 512, borderRadius: 14, background: C.blue + "22", border: `2px solid ${C.blue}`, boxSizing: "border-box", padding: "10px 16px", fontSize: 28, fontWeight: 600, lineHeight: 1.25, color: "#cfe3ff" }}><Ic name="bot" size={30} color={C.blue} sw={1.8} /> Antwort eines KI-Modells. Sie kann falsch sein, prüfe Wichtiges.</div>
      </div></Karte>
      <Karte x={700} y={675} w={500} h={320} f={C.green} ab={1.15}><div style={{ position: "absolute", inset: 0, opacity: sp(t, H[1] - 0.2, 0.5) }}>
        <div style={{ position: "absolute", left: 24, top: 16, fontSize: 32, fontWeight: 700, color: C.green }}>Stimme: markiert</div>
        <Welle x={30} y={80} w={440} h={90} n={26} f={C.green} seed={1.9} />
        <div style={{ position: "absolute", left: 30, top: 210, display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 22px", borderRadius: 14, background: "#000000cc", border: `2px solid ${C.green}`, fontSize: 32, fontWeight: 700 }}><Ic name="speaker" size={38} color={C.green} sw={1.8} />KI-erzeugte Stimme</div>
      </div></Karte>
      <Karte x={1230} y={675} w={580} h={320} f={C.orange} ab={1.3}><div style={{ position: "absolute", inset: 0, opacity: sp(t, H[2] - 0.2, 0.5) }}>
        <div style={{ position: "absolute", left: 24, top: 16, fontSize: 32, fontWeight: 700, color: C.orange }}>Erklärvideo: gekennzeichnet</div>
        <div style={{ position: "absolute", left: 24, top: 70, width: 532, height: 150, borderRadius: 18, background: "#000", border: "2px solid #2c2c2e", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic name="play" size={72} color={C.orange} sw={1.5} /></div>
        <div style={{ position: "absolute", left: 24, top: 232, width: 532, borderRadius: 12, background: C.orange + "22", border: `2px solid ${C.orange}`, boxSizing: "border-box", padding: "8px 16px", fontSize: 28, fontWeight: 600 }}>Sprecherstimme KI-erzeugt.</div>
      </div></Karte>
    </Buehne>
  );
};

// ---------- 4 Stimmen, Videos, Fotos
const Quellen = () => {
  const { t, cue, word, dur } = useCues();
  const c1 = cue(1), c2 = cue(2), wo = word(1, "Aufnahmeort");
  const A = [["Thorsten", "CC0", "mic", C.green, word(0, "Thorsten"), "Freie Aufnahmen eines Sprechers"], ["ElevenLabs", "KI-erzeugt", "sparkles", C.orange, word(0, "KI-erzeugt"), "Sprecherstimme der Erklärvideos"], ["Programmcode", "selbst gebaut", "cpu", C.blue, word(0, "Programmcode"), "Bilder und Musik"]];
  const F = [[foto1, "CC0"], [foto2, "Public Domain"], [foto3, "CC0"]];
  const pin = ease(t, wo, wo + 0.7);
  return (
    <Buehne titel="Stimmen, Videos, Fotos" f={C.blue}
      kamera={[NEUTRAL(0), { t: 0.6, x: 960, y: 420, s: 1.03 }, { t: c1 - 0.2, x: 960, y: 720, s: 1.03 }, { t: c2 - 0.1, x: 960, y: 900, s: 1.04 }, NEUTRAL(dur - 1.4, 1.2)]}
      fokus={[R(A[0][4] - 0.2, 110, 205, 540, 330, C.green), R(A[1][4] - 0.2, 690, 205, 540, 330, C.orange), R(A[2][4] - 0.2, 1270, 205, 540, 330, C.blue), R(c1, 110, 565, 1700, 310, C.red), R(c2, 110, 905, 1700, 90, C.blue)]} dim={0.4}>
      {A.map(([n, lic, ic, f, at, sub], i) => (
        <Karte key={n} x={110 + i * 580} y={205} w={540} h={330} f={f} ab={0.3 + i * 0.15}>
          <div style={{ position: "absolute", left: 28, top: 20, display: "flex", alignItems: "center", gap: 18 }}>
            <ZeichenSymbol name={ic} size={64} color={f} sw={1.7} ab={at} />
            <div style={{ fontSize: 48, fontWeight: 800 }}>{n}</div>
          </div>
          <div style={{ position: "absolute", left: 28, top: 110, width: 484, height: 90, opacity: sp(t, at, 0.5) }}>
            {i < 2 ? <Welle x={0} y={0} w={484} h={90} n={30} f={f} seed={i * 2.3} /> : (
              <div style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 26, color: C.blue, lineHeight: 1.3, whiteSpace: "pre" }}>{"<rect x=\"40\" y=\"12\" />\n<note pitch=\"60\" />".slice(0, Math.round(44 * ease(t, at, at + 1.6)))}</div>
            )}
          </div>
          <div style={{ position: "absolute", left: 28, top: 225, width: 484, opacity: sp(t, at + 0.4, 0.5) }}>
            <span style={{ display: "inline-block", padding: "6px 22px", borderRadius: 999, background: f + "30", border: `3px solid ${f}`, fontSize: 36, fontWeight: 800, color: f }}>{lic}</span>
            <div style={{ marginTop: 10, fontSize: 28, fontWeight: 600, color: C.mute }}>{sub}</div>
          </div>
        </Karte>
      ))}
      {F.map(([src, lic], i) => {
        const p = sp(t, 1.3 + i * 0.35, 0.6);
        return (
          <div key={i} style={{ position: "absolute", left: 110 + i * 580, top: 565, width: 540, height: 310, borderRadius: 26, overflow: "hidden", border: `3px solid ${C.red}77`, boxSizing: "border-box", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)`, boxShadow: "0 24px 60px rgba(0,0,0,0.55)" }}>
            <img src={src} style={{ position: "absolute", left: 0, top: 0, width: 540, height: 310, objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 14, bottom: 12, padding: "2px 16px", borderRadius: 10, background: "#000000c8", fontSize: 30, fontWeight: 800 }}>{lic}</div>
            <div style={{ position: "absolute", right: 14, bottom: 10, width: 56, height: 56, borderRadius: 28, background: "#000000c8", display: "flex", alignItems: "center", justifyContent: "center", opacity: ease(t, wo, wo + 0.5) }}>
              <Ic name="pin" size={36} color={C.red} sw={1.9} />
              <div style={{ position: "absolute", left: 6, top: 26, width: 44 * pin, height: 6, borderRadius: 3, background: C.red, transform: "rotate(-40deg)", transformOrigin: "0 50%" }} />
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 130, top: 590, display: "none" }} />
      <Karte x={110} y={905} w={1700} h={90} f={C.blue} ab={c2 - 0.3} r={22}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", fontSize: 38, fontWeight: 800 }}>
          <Ic name="link" size={48} color={C.blue} sw={1.7} />Verbindlich ist der <Marker ab={word(2, "Lizenztext")} bis={word(2, "Lizenztext") + 1.2} f={C.blue}>Lizenztext an der Quelle</Marker>
        </div>
      </Karte>
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht"],
  "was-eine-lizenz-ist": WasIst, "built-with-llama": Llama, "ki-inhalte-erkennen": Erkennen, "stimmen-videos-fotos": Quellen,
};
