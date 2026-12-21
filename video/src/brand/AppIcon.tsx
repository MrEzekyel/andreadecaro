import React from "react";
import { AbsoluteFill } from "remotion";
import { BrandSymbol, FacilityBg } from "../components/ui";

/* Icona quadrata 1024×1024 (app TikTok Developer, avatar): simbolo del sito con la quinta barra piena. */
export const AppIcon: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0D10" }}>
    <FacilityBg style={{ opacity: 0.35 }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(11,13,16,0.2) 0%, rgba(11,13,16,0.85) 75%)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <BrandSymbol size={640} fill5={1} />
    </AbsoluteFill>
  </AbsoluteFill>
);
