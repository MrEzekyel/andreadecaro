import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, LOGO_FULL } from "../components/ui";

/* Banner della community Reddit di Five Stack: 2000×600 (10:3), testi in italiano.
   Reddit taglia i lati su telefono e copre l'angolo in basso a sinistra con l'avatar su desktop:
   tutto il contenuto sta nella fascia centrale (x 260–1740) e lontano dal bordo in basso a sinistra. */
const RANKS = ["oro", "platino", "smeraldo", "diamante"];

const Slot: React.FC<{ rank?: string; empty?: boolean }> = ({ rank, empty }) => (
  <div style={{
    width: 120, height: 150, display: "flex", alignItems: "center", justifyContent: "center",
    background: empty ? "rgba(255,68,50,0.12)" : "rgba(255,255,255,0.06)",
    border: empty ? "4px dashed var(--red-hi)" : "3px solid rgba(255,255,255,0.35)",
  }}>
    {empty ? <span className="fs-head" style={{ fontSize: 64, color: "var(--red-hi)" }}>+1</span>
      : <Img src={staticFile(`ranks/${rank}.png`)} style={{ width: 92, height: 92, objectFit: "contain" }} />}
  </div>
);

export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: "#07090c", overflow: "hidden" }}>
    <FacilityBg style={{ position: "absolute", inset: 0, opacity: 0.55 }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,9,12,0.92) 0%, rgba(7,9,12,0.55) 45%, rgba(120,16,10,0.55) 100%)" }} />
    <AbsoluteFill style={{ background: "var(--grain)", opacity: 0.4, mixBlendMode: "overlay" }} />
    {/* fascia rossa in basso, come la barra di selezione del sito */}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "var(--red-hi)" }} />

    <div style={{ position: "absolute", left: 300, top: 135, width: 700 }}>
      <FiveStackLogo width={620} s={LOGO_FULL} />
      <div className="fs-head" style={{ fontSize: 78, lineHeight: 1, marginTop: 44 }}>
        Trova il tuo <span style={{ color: "var(--red-hi)" }}>quinto</span>
      </div>
      <div style={{ fontSize: 34, marginTop: 18, opacity: 0.85, whiteSpace: "nowrap" }}>
        Guide e consigli per fare squadra su R6 Siege
      </div>
    </div>

    <div style={{ position: "absolute", right: 300, top: 165, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 26 }}>
      <div style={{ display: "flex", gap: 16 }}>
        {RANKS.map((r) => <Slot key={r} rank={r} />)}
        <Slot empty />
      </div>
      <div className="fs-head" style={{ fontSize: 46, display: "flex", gap: 22, alignItems: "center" }}>
        <span style={{ opacity: 0.8 }}>4/5 · cerco 1</span>
        <span style={{ background: "var(--red-hi)", padding: "6px 20px" }}>fivestack.eu</span>
      </div>
    </div>
  </AbsoluteFill>
);
