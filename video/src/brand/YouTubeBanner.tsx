import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, LOGO_FULL } from "../components/ui";

/* Banner del canale YouTube: 2560×1440. Zone di YouTube (centrate):
   - TV: tutta l'immagine (2560×1440) → solo sfondo;
   - Desktop: fascia 2560×423 al centro, ma su molti schermi i lati sono tagliati fino a 2048 px (x 256–2304):
     gli elementi laterali stanno fra 256 e 507 (sinistra) e fra 2053 e 2304 (destra);
   - Tutti i dispositivi (telefono): 1546×423 al centro → logo, frase e sito. Qui sta tutto l'essenziale. */
export type YTBannerProps = { lang: "it" | "en" };

const TXT = {
  it: { head: ["Trova il tuo ", "quinto"], sub: "Ogni settimana nuovi video su squadre, LFG e ranked", left: ["Basta spam", "nei canali", "LFG"], need: "4/5 · cerco 1" },
  en: { head: ["Find your ", "5th"], sub: "New Shorts every week on squads, LFG and ranked", left: ["No more", "LFG spam"], need: "4/5 · need 1" },
};
const RANKS = ["oro", "platino", "smeraldo", "diamante"];
const CY = 720; // centro verticale

const Slot: React.FC<{ rank?: string }> = ({ rank }) => (
  <div style={{
    width: 66, height: 82, display: "flex", alignItems: "center", justifyContent: "center",
    background: rank ? "rgba(255,255,255,0.06)" : "rgba(255,68,50,0.14)",
    border: rank ? "3px solid rgba(255,255,255,0.35)" : "4px dashed var(--red-hi)",
  }}>
    {rank ? <Img src={staticFile(`ranks/${rank}.png`)} style={{ width: 50, height: 50, objectFit: "contain" }} />
      : <span className="fs-head" style={{ fontSize: 36, color: "var(--red-hi)" }}>+1</span>}
  </div>
);

export const YouTubeBanner: React.FC<YTBannerProps> = ({ lang }) => {
  const t = TXT[lang];
  return (
    <AbsoluteFill style={{ background: "#07090c", overflow: "hidden" }}>
      <FacilityBg style={{ position: "absolute", inset: 0, opacity: 0.6 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 50%, rgba(7,9,12,0.35), rgba(7,9,12,0.9))" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,9,12,0.6), rgba(0,0,0,0) 40%, rgba(120,16,10,0.5))" }} />
      <AbsoluteFill style={{ background: "var(--grain)", opacity: 0.4, mixBlendMode: "overlay" }} />
      {/* linee rosse sopra e sotto la fascia desktop */}
      <div style={{ position: "absolute", left: 0, right: 0, top: CY - 212, height: 4, background: "var(--red-hi)", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CY + 208, height: 4, background: "var(--red-hi)", opacity: 0.8 }} />

      {/* fascia per tutti i dispositivi: 1546×423 → x 507–2053 */}
      <div style={{ position: "absolute", left: 507, width: 1546, top: CY - 180, height: 360,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <FiveStackLogo width={560} s={LOGO_FULL} />
        <div className="fs-head" style={{ fontSize: 96, lineHeight: 1, marginTop: 34, display: "flex", alignItems: "center", gap: 28 }}>
          <span>{t.head[0]}<span style={{ color: "var(--red-hi)" }}>{t.head[1]}</span></span>
          <span style={{ fontSize: 50, background: "var(--red-hi)", padding: "8px 22px" }}>fivestack.eu</span>
        </div>
        <div style={{ fontSize: 34, marginTop: 22, opacity: 0.85, whiteSpace: "nowrap" }}>{t.sub}</div>
      </div>

      {/* solo desktop: lati della fascia */}
      <div style={{ position: "absolute", left: 270, top: CY - 70, width: 230 }}>
        {t.left.map((l, i) => (
          <div key={l} className="fs-head" style={{ fontSize: 40, lineHeight: 1.1, color: i ? "var(--red-hi)" : "var(--fg)" }}>{l}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 2068, width: 226, top: CY - 110, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", gap: 8 }}>{RANKS.slice(0, 3).map((r) => <Slot key={r} rank={r} />)}</div>
        <div style={{ display: "flex", gap: 8 }}><Slot rank={RANKS[3]} /><Slot /></div>
        <span className="fs-head" style={{ fontSize: 32, opacity: 0.85, marginTop: 4 }}>{t.need}</span>
      </div>
    </AbsoluteFill>
  );
};
