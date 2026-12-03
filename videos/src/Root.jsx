import React from "react";
import { Composition, Sequence } from "remotion";
import { FPS, SceneProvider, C, FONT, useCues, lin } from "./lib.jsx";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { VIDEOS } from "./registry.js";
import { MatchSymbol } from "./studio.jsx";


function Fortschritt({ plan }) {
  const f = useCurrentFrame();
  const t = f / FPS;
  const B = 1680, X = 120, Y = 1030;
  return (
    <div style={{ position: "absolute", left: X, top: Y, width: B, height: 6 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.10)", borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: B * Math.min(1, t / plan.gesamt), background: C.blue, borderRadius: 3 }} />
      {plan.szenen.map((s, i) => (
        <div key={s.id} style={{ position: "absolute", left: (s.start / plan.gesamt) * B - 2, top: -4, width: 4, height: 14, borderRadius: 2, background: t >= s.start ? C.blue : "#48484a", display: i === 0 ? "none" : "block" }} />
      ))}
    </div>
  );
}

// Übergänge im Studio-Stil: Szenen überlappen um UEBERLAPP Sekunden (je halb vor und nach der Szenengrenze).
// Die Szenen-Datei schaltet das über ihren Standard-Export ein: STIL: "studio", UEBERGAENGE: [..], MATCH: {..}
// Alte Videos ohne STIL laufen unverändert (harte Schnitte, eigene Ein- und Ausblendung in Szene).
export const UEBERLAPP = 0.5;

function Film({ plan, szenen }) {
  const studio = szenen.STIL === "studio";
  const VOR = studio ? UEBERLAPP / 2 : 0;
  const n = plan.szenen.length;
  const art = (i) => (szenen.UEBERGAENGE && szenen.UEBERGAENGE[i]) || "licht";
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: FONT }}>
      {plan.szenen.map((s, i) => {
        const Comp = szenen[s.id];
        const vor = i > 0 ? VOR : 0, nach = i < n - 1 ? VOR : 0;
        return (
          <Sequence key={s.id} from={Math.round((s.start - vor) * FPS)} durationInFrames={Math.round((s.dauer + vor + nach) * FPS)} premountFor={FPS}>
            <SceneProvider value={{ saetze: s.saetze, dur: s.dauer, label: plan.titel, kapitel: s.kapitel, start: s.start, vor, nach, rein: i > 0 ? art(i) : null, raus: i < n - 1 ? art(i + 1) : null }}>
              <Comp />
            </SceneProvider>
          </Sequence>
        );
      })}
      {studio && szenen.MATCH && plan.szenen.map((s, i) => (szenen.MATCH[i] && i > 0 ? (
        <Sequence key={"m" + s.id} from={Math.round((s.start - VOR - 0.3) * FPS)} durationInFrames={Math.round((UEBERLAPP + 0.9) * FPS)}>
          <MatchSymbol cfg={szenen.MATCH[i]} />
        </Sequence>
      ) : null))}
      <Fortschritt plan={plan} />
    </AbsoluteFill>
  );
}

export const Root = () => (
  <>
    {VIDEOS.map(([plan, szenen]) => (
      <Composition key={plan.id} id={plan.id} component={() => <Film plan={plan} szenen={szenen} />}
        durationInFrames={Math.ceil(plan.gesamt * FPS)} fps={FPS} width={1920} height={1080} />
    ))}
  </>
);
