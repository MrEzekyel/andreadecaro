/* Versione 16:9 per l'In-stream di YouTube: il video verticale al centro,
   sfondo foto sfocata, logo completo (simbolo + FIVE STACK) in alto a sinistra.
   Il quinto segmento del logo si riempie sul drop. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FiveStackLogo } from "./components/ui";
import { A, backOut, prog, useTime } from "./lib/anim";

const H = 1080;
const K = H / 1920; // scala del verticale
const W = 1080 * K; // ~607px

/* opts.fillAt: istante in cui si riempie la 5a barra (default: drop del taglio originale).
   opts.dur: durata del video, per il lento zoom dello sfondo (default 15 s). */
export const makeLandscape = (Inner: React.FC, opts: { fillAt?: number; dur?: number } = {}) => {
  const fillAt = opts.fillAt ?? A.drop;
  const dur = opts.dur ?? 15;
  const C: React.FC = () => {
    const t = useTime();
    const fill5 = t < fillAt ? 0 : backOut(prog(t, fillAt, 0.25), 2);
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        {/* foto Pexels 23384426 (licenza Pexels): sfocata, lento zoom, scurita */}
        <Img src={staticFile("pexels-23384426.jpg")} style={{ position: "absolute", inset: -60, width: "calc(100% + 120px)", height: "calc(100% + 120px)", objectFit: "cover",
          transform: `scale(${1.04 + 0.04 * (t / dur)})`, filter: "blur(18px) brightness(.62) saturate(.8)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,10,14,.45), rgba(8,10,14,.1) 30%, rgba(8,10,14,.1) 70%, rgba(8,10,14,.45))" }} />
        <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
          <div style={{ position: "relative", width: W, height: H, overflow: "hidden", boxShadow: "0 0 80px rgba(0,0,0,.7)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: "0 0" }}>
              <Inner />
            </div>
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 56, top: 50 }}>
          <FiveStackLogo width={480} s={{ frame: 1, bars: [1, 1, 1, 1], slot5: 1, fill5, word: 1 }} />
        </div>
      </AbsoluteFill>
    );
  };
  return C;
};
