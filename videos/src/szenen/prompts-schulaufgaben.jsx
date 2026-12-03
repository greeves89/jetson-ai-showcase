// Studio-Stil (docs/videos-stil-studio.md): echte Chat-Verläufe, schlechte gegen gute Frage, Wochenplan.
import React from "react";
import { useCues, sp, ease, lin, lerp, C } from "../lib.jsx";
import { Ic } from "../bausteine-r1.jsx";
import { Buehne, ChatFenster, Karte, ZeichenSymbol, Marker, Zaehler, sendeZeit, Ton } from "../studio.jsx";
import { Etikett, Tipp, Balken, R, NEUTRAL } from "../studio-r2a.jsx";

// ---------- 1 Was ist ein Prompt?
const WAS = "Photosynthese ist ein biochemischer Prozess, bei dem Pflanzen, Algen und einige Bakterien Lichtenergie in chemische Energie umwandeln. Dabei werden Kohlenstoffdioxid und Wasser mithilfe von Chlorophyll in Glukose und Sauerstoff umgesetzt. Der Vorgang gliedert sich in die lichtabhängige Reaktion und den Calvin-Zyklus.";
const Was = () => {
  const { t, cue, word, end, dur } = useCues();
  const a = { wer: "du", text: "Erklär Photosynthese.", ab: 0.8, cps: 16 };
  const sa = sendeZeit(a);
  const b = { wer: "du", text: "Ich bin in Klasse 7. Erkläre Photosynthese in vier Sätzen mit einem Alltagsbeispiel.", ab: cue(1) - 0.2, cps: 30 };
  const sb = sendeZeit(b);
  const A = [a, { wer: "ki", text: WAS, ab: sa + 0.1, denk: 0.6, bis: cue(1) - 0.1 }];
  const B = [{ ...b, marks: [{ text: "Klasse 7", ab: sb + 0.1, f: C.green }, { text: "vier Sätzen", ab: sb + 0.5, f: C.green }, { text: "Alltagsbeispiel", ab: sb + 0.9, f: C.green }] },
    { wer: "ki", text: "Pflanzen machen aus Licht, Wasser und Luft ihre Nahrung. Das Wasser kommt aus der Wurzel, das Kohlendioxid aus der Luft. Daraus entstehen Traubenzucker und Sauerstoff. Ein Blatt ist wie eine kleine Solarfabrik.", ab: sb + 0.1, denk: 0.5, bis: dur - 1.3 }];
  return (
    <Buehne titel="Was ist ein Prompt?" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1380, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(a.ab, 110, 878, 830, 112, C.blue), R(sa + 0.2, 110, 215, 830, 650, C.red), R(b.ab, 980, 878, 830, 112, C.green), R(sb + 0.2, 980, 215, 830, 650, C.green)]} dim={0.35}>
      <ChatFenster x={110} y={215} w={830} h={780} titel="Knappe Frage" msgs={A} size={34} f={C.blue} fk={C.red} ab={0.2} rollen={{ ki: { f: C.red, icon: "bot" } }} />
      <ChatFenster x={980} y={215} w={830} h={780} titel="Mit Klasse, Länge, Ziel" msgs={B} size={36} f={C.green} fk={C.green} ab={0.6} />
    </Buehne>
  );
};

// ---------- 2 Aufgabe 1: Referat
const REF = "# Referat: Vulkane\nEinleitung: Vulkane sind Öffnungen in der Erdkruste, aus denen Magma, Asche und Gase austreten. In diesem Referat werden Entstehung, Arten und Gefahren behandelt.\nHauptteil: Man unterscheidet Schildvulkane, Schichtvulkane und Calderen. Der Ausbruch des Vesuv im Jahr 79 zerstörte Pompeji.";
const Referat = () => {
  const { t, cue, word, end, dur } = useCues();
  const a = { wer: "du", text: "Schreib mein Referat über Vulkane.", ab: 0.7, cps: 24 };
  const sa = sendeZeit(a);
  const b = { wer: "du", text: "Gib mir Ideen für eine Gliederung zu Vulkanen. Schreiben will ich selbst.", ab: cue(1) - 0.2, cps: 32 };
  const sb = sendeZeit(b);
  return (
    <Buehne titel="Aufgabe 1: Referat" f={C.red}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1380, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(sa + 0.2, 110, 215, 830, 600, C.red), R(word(0, "nichts gelernt") - 0.2, 110, 840, 830, 155, C.red), R(sb + 0.2, 980, 215, 830, 600, C.green), R(word(1, "schreibst selbst") - 0.2, 980, 840, 830, 155, C.green)]} dim={0.35}>
      <ChatFenster x={110} y={215} w={830} h={600} titel="Schlecht" msgs={[a, { wer: "ki", text: REF, ab: sa + 0.1, denk: 0.6, bis: cue(1) + 1.0 }]} size={32} f={C.red} fk={C.red} ab={0.2} rollen={{ ki: { f: C.red, icon: "bot" } }} />
      <Etikett x={110} y={840} w={830} h={155} ab={word(0, "nichts gelernt") - 0.2} f={C.red} icon="x" t="Nichts gelernt, nicht von dir" size={42} sub="Das Referat gehört dir, nicht der KI" />
      <ChatFenster x={980} y={215} w={830} h={600} titel="Besser" msgs={[{ ...b, marks: [{ text: "Gliederung", ab: sb + 0.2, f: C.green }, { text: "Schreiben will ich selbst", ab: sb + 0.8, f: C.green }] }, { wer: "ki", text: "# Ideen\n- Wie ein Vulkan entsteht\n- Bekannte Vulkane der Welt\n- Gefahren und Vorhersage\n- Was Vulkane Nützliches bringen", ab: sb + 0.1, denk: 0.5, bis: dur - 1.5 }]} size={34} f={C.green} fk={C.green} ab={0.6} />
      <Etikett x={980} y={840} w={830} h={155} ab={cue(1) + 0.4} f={C.green} icon="edit" t="Du schreibst selbst" size={44} sub="Die KI liefert nur Ideen" />
    </Buehne>
  );
};

// ---------- 3 Aufgabe 2: Vokabeln
const LISTE = "- la casa: das Haus\n- el perro: der Hund\n- el libro: das Buch\n- la mesa: der Tisch\n- el gato: die Katze\n- la ventana: das Fenster\n- el coche: das Auto\n- la escuela: die Schule\n- el amigo: der Freund\n- la ciudad: die Stadt";
const Vokabeln = () => {
  const { t, cue, word, end, dur } = useCues();
  const a = { wer: "du", text: "Gib mir 30 Vokabeln Spanisch.", ab: 0.7, cps: 24 };
  const sa = sendeZeit(a);
  const b = { wer: "du", text: "Frag mich Spanisch-Vokabeln ab, eine nach der anderen. Warte auf meine Antwort.", ab: cue(1) - 0.2, cps: 34 };
  const sb = sendeZeit(b);
  const m2 = { wer: "du", text: "la casa", ab: sb + 2.0, cps: 8 };
  const s2 = sendeZeit(m2);
  const msgs = [b, { wer: "ki", text: "Wie heißt „das Haus“ auf Spanisch?", ab: sb + 0.1, denk: 0.4, bis: sb + 1.5 }, m2, { wer: "ki", text: "Richtig! Nächste Vokabel: „der Hund“.", ab: s2 + 0.1, denk: 0.4, bis: s2 + 1.4 }];
  const aktiv = ease(t, s2 + 0.3, s2 + 0.8);
  return (
    <Buehne titel="Aufgabe 2: Vokabeln" f={C.orange}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1380, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(sa + 0.2, 110, 215, 830, 780, C.red), R(sb + 0.2, 980, 215, 830, 600, C.green), R(s2 + 0.2, 980, 840, 830, 155, C.green)]} dim={0.35}>
      <ChatFenster x={110} y={215} w={830} h={780} titel="Schlecht" msgs={[a, { wer: "ki", text: LISTE, ab: sa + 0.1, denk: 0.6, bis: cue(1) - 0.3 }]} size={34} f={C.red} fk={C.red} ab={0.2} rollen={{ ki: { f: C.red, icon: "bot" } }} />
      <ChatFenster x={980} y={215} w={830} h={600} titel="Besser" msgs={msgs} size={34} f={C.green} fk={C.green} ab={0.6} />
      <Etikett x={980} y={840} w={830} h={155} ab={s2 + 0.2} f={C.green} icon="check" t="Aktiv üben, ein Wort nach dem anderen" size={38} sub="Du antwortest, die KI wartet" />
      <Ton name="erfolg" at={s2 + 0.3} gain={0.7} />
    </Buehne>
  );
};

// ---------- 4 Aufgabe 3: Lernplan
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const GUT = { 0: ["Vokabeln", 45, C.blue], 2: ["Mathe", 30, C.orange], 5: ["Referat", 60, C.green] };
const Lernplan = () => {
  const { t, cue, word, end, dur } = useCues();
  const tB = word(1, "Besser");
  const wechsel = ease(t, tB, tB + 1.0);
  const m = { wer: "du", text: "Montag 45 Minuten, Mittwoch 30, Samstag 60. Brüche kann ich schon.", ab: cue(1) + 0.5, cps: 30 };
  const sm = sendeZeit(m);
  const msgs = [{ ...m, marks: [{ text: "Montag 45 Minuten", ab: sm + 0.1, f: C.green }, { text: "Brüche kann ich schon", ab: sm + 0.6, f: C.green }] }, { wer: "ki", text: "# Dein Plan\n- Mo: 45 Minuten Vokabeln\n- Mi: 30 Minuten Mathe, ohne Brüche\n- Sa: 60 Minuten Referat", ab: sm + 0.1, denk: 0.5, bis: dur - 1.2 }];
  return (
    <Buehne titel="Aufgabe 3: Lernplan" f={C.green}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: cue(1) - 0.3, x: 1300, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[R(0.5, 110, 215, 940, 780, C.red), R(tB, 110, 215, 940, 780, C.green), R(sm + 0.2, 1090, 215, 720, 780, C.green)]} dim={0.3}>
      <Karte x={110} y={215} w={940} h={780} f={wechsel > 0.5 ? C.green : C.red} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 18, fontSize: 36, fontWeight: 800, color: wechsel > 0.5 ? C.green : C.red }}>{wechsel > 0.5 ? "Passt zu deiner Woche" : "Dein Plan: überfüllt"}</div>
        {TAGE.map((tag, i) => {
          const y = 80 + i * 98;
          const gut = GUT[i];
          return (
            <div key={tag}>
              <div style={{ position: "absolute", left: 36, top: y, width: 190, height: 84, display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700, color: C.mute, opacity: sp(t, 0.5 + i * 0.1, 0.5) }}>{tag}</div>
              <div style={{ position: "absolute", left: 230, top: y, width: 680, height: 84, borderRadius: 18, background: "#222226", border: `3px solid ${C.line}`, boxSizing: "border-box", overflow: "hidden", opacity: sp(t, 0.5 + i * 0.1, 0.5) }}>
                {/* schlechter Plan: drei dicke Blöcke je Tag */}
                {[["Mathe 2 h", C.orange], ["Vokabeln 2 h", C.blue], ["Referat 2 h", C.red]].map(([n, f], k) => (
                  <div key={n} style={{ position: "absolute", left: 6 + k * 224, top: 6, width: 214 * (1 - wechsel), height: 72, borderRadius: 12, background: f + "55", border: `3px solid ${f}`, boxSizing: "border-box", opacity: 1 - wechsel, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden" }}>{n}</div>
                ))}
                {gut && <div style={{ position: "absolute", left: 6, top: 6, width: (gut[1] / 60) * 560 * wechsel, height: 72, borderRadius: 12, background: gut[2] + "55", border: `3px solid ${gut[2]}`, boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: 18, fontSize: 32, fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", opacity: wechsel }}>{gut[0]}, {gut[1]} Min</div>}
                {!gut && <div style={{ position: "absolute", left: 20, top: 0, height: 84, display: "flex", alignItems: "center", fontSize: 30, fontWeight: 600, color: C.mute, opacity: wechsel }}>frei</div>}
              </div>
            </div>
          );
        })}
      </Karte>
      <Karte x={1090} y={215} w={720} h={780} f={C.red} ab={0.5} style={{ opacity: 1 - ease(t, cue(1) - 0.4, cue(1) + 0.2) }}>
        <div style={{ position: "absolute", left: 0, top: 150, width: 720, textAlign: "center", fontSize: 200, fontWeight: 800, color: C.red, lineHeight: 1 }}><Zaehler von={0} bis={42} ab={0.8} dauer={2.2} /></div>
        <div style={{ position: "absolute", left: 0, top: 380, width: 720, textAlign: "center", fontSize: 54, fontWeight: 800 }}>Stunden pro Woche</div>
        <div style={{ position: "absolute", left: 40, top: 480, width: 640, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.mute }}>Auch Dienstag, Freitag und Sonntag. Das schaffst du nicht.</div>
      </Karte>
      <ChatFenster x={1090} y={215} w={720} h={780} titel="Lernplan" msgs={msgs} size={34} f={C.green} fk={C.green} ab={cue(1) - 0.3} />
    </Buehne>
  );
};

// ---------- 5 Prüfen, dann nutzen
const Pruefen = () => {
  const { t, cue, word, end, dur } = useCues();
  const Z = [["list", "Aufgabe", "Erkläre Brüche kürzen", word(0, "Aufgabe"), C.blue], ["cap", "Niveau", "Ich bin in Klasse 7", word(0, "Niveau"), C.green], ["clock", "Zeit", "in fünf Minuten", word(0, "Zeit"), C.orange], ["paper", "Format", "als Liste mit Beispiel", word(0, "Format"), C.red]];
  const q = { wer: "du", text: "Hauptstadt von Australien?", ab: word(0, "Probiere") - 0.4, cps: 20 };
  const sq = sendeZeit(q);
  const tP = word(1, "prüfe");
  return (
    <Buehne titel="Prüfen, dann nutzen" f={C.blue}
      kamera={[{ t: 0, x: 560, y: 600, s: 1.03 }, { t: word(0, "Probiere") - 0.4, x: 1300, y: 600, s: 1.03, d: 1.4 }]}
      fokus={[...Z.map((z, i) => R(z[3] - 0.1, 140, 290 + i * 170, 840, 155, z[4])), R(sq + 0.1, 1060, 215, 750, 400, C.orange), R(tP, 1060, 640, 750, 160, C.green), R(word(1, "Schule") - 0.2, 1060, 830, 750, 165, C.blue)]} dim={0.3}>
      <Karte x={110} y={215} w={900} h={780} f={C.blue} ab={0.2}>
        <div style={{ position: "absolute", left: 36, top: 22, fontSize: 40, fontWeight: 800, color: C.blue }}>Ein guter Prompt nennt</div>
      </Karte>
      {Z.map(([ic, n, tx, at, f], i) => (
        <div key={n} style={{ position: "absolute", left: 140, top: 290 + i * 170, width: 840, height: 155, borderRadius: 24, background: f + "1c", border: `3px solid ${f}`, boxSizing: "border-box", opacity: sp(t, Math.min(at, 0.9 + i * 0.5) - 0.2, 0.5) }}>
          <div style={{ position: "absolute", left: 24, top: 18, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 800, color: f }}><Ic name={ic} size={42} color={f} sw={1.8} />{n}</div>
          <div style={{ position: "absolute", left: 24, top: 78 }}><Tipp ab={at} text={tx} size={44} f={f} cps={22} nowrap /></div>
        </div>
      ))}
      <ChatFenster x={1060} y={215} w={750} h={400} titel="KI-Chat" msgs={[q, { wer: "ki", text: "Die Hauptstadt von Australien ist Sydney.", ab: sq + 0.1, denk: 0.5, bis: sq + 1.8 }]} size={36} eingabe={false} f={C.orange} fk={C.orange} ab={0.6} />
      <Karte x={1060} y={640} w={750} h={160} f={C.green} ab={tP - 0.3}>
        <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 800, color: C.green }}><ZeichenSymbol name="search" size={52} color={C.green} sw={1.8} ab={tP} />Prüfen</div>
        <div style={{ position: "absolute", left: 30, top: 90, fontSize: 44, fontWeight: 700, whiteSpace: "nowrap" }}>
          <span style={{ color: C.red, textDecoration: "line-through" }}>Sydney</span> <span style={{ color: C.green, opacity: sp(t, tP + 1.2, 0.5) }}>Canberra</span>
        </div>
      </Karte>
      <Etikett x={1060} y={830} w={750} h={165} ab={word(1, "Schule") - 0.3} f={C.blue} icon="school" t="Die Lehrkraft entscheidet" size={42} sub="Ob du die KI für Hausaufgaben nutzt" />
    </Buehne>
  );
};

export default {
  STIL: "studio",
  UEBERGAENGE: [null, "licht", "durchflug", "licht", "durchflug"],
  "was-ist-ein-prompt": Was, "aufgabe-1-referat": Referat, "aufgabe-2-vokabeln": Vokabeln, "aufgabe-3-lernplan": Lernplan, "pruefen-dann-nutzen": Pruefen,
};
