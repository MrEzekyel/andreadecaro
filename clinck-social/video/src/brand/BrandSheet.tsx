import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/* Foglio di controllo dei loghi in public/brand (solo per guardarli, non si pubblica). */
const FILES = ["r6-rainbow6-light.svg"];
export const BrandSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#11151b", padding: 60, gap: 60, display: "flex", flexDirection: "column" }}>
    {FILES.map((f) => (
      <div key={f} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={{ color: "#8a94a3", font: "28px var(--ui)" }}>{f}</span>
        <Img src={staticFile(`brand/${f}`)} style={{ height: 180, width: "auto", alignSelf: "flex-start", outline: "1px dashed #444" }} />
      </div>
    ))}
  </AbsoluteFill>
);
