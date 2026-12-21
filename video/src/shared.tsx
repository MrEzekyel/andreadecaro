import React from "react";
import { AbsoluteFill } from "remotion";
import { FiveStackLogo, Button, IntroBg } from "./components/ui";
import { A, B, backOut, easeOut, hit, lerp, prog, siteEase } from "./lib/anim";

/* Parola/frase cinetica in Barlow Condensed */
export const Kinetic: React.FC<{
  text: React.ReactNode; size: number; t: number; at: number; red?: boolean; from?: "up" | "down" | "zoom" | "left";
  style?: React.CSSProperties; align?: "left" | "center";
}> = ({ text, size, t, at, red, from = "up", style, align = "center" }) => {
  const p = siteEase(prog(t, at, 0.22));
  if (t < at) return null;
  const tr =
    from === "zoom" ? `scale(${1.6 - 0.6 * backOut(prog(t, at, 0.24), 1.2)})`
    : from === "left" ? `translateX(${(1 - p) * -120}px)`
    : `translateY(${(1 - p) * (from === "up" ? 80 : -80)}px)`;
  return (
    <div className="fs-head" style={{ fontSize: size, color: red ? "var(--red-hi)" : "var(--fg)", opacity: Math.min(1, p * 1.6),
      transform: tr, textAlign: align, ...style }}>{text}</div>
  );
};

/* Lampo pieno schermo */
export const Flash: React.FC<{ t: number; at: number; color?: string; d?: number; max?: number }> = ({ t, at, color = "var(--red-hi)", d = 0.35, max = 0.9 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} /> : null;
};

/* Chiusura con l'animazione originale dell'intro del sito, agganciata alla musica.
   Il riempimento rosso della 5a barra cade sul colpo a 12.75 s. */
export const LogoOutro: React.FC<{ t: number; start: number; variant?: "site" | "slam" }> = ({ t, start, variant = "site" }) => {
  const stab = A.stab;
  const slam = variant === "slam";
  const bgIn = easeOut(prog(t, start, slam ? 0.12 : 0.35));
  // "site": il logo si disegna come nell'intro del sito. "slam": simbolo gigante già pieno a 4/5,
  // sul colpo la quinta barra si riempie e il simbolo si stringe nel logo.
  const frame = slam ? 1 : siteEase(prog(t, start + 0.05, 0.42));
  const barAt = [start + 0.18, start + 0.28, start + 0.38, start + 0.48];
  const bars = (slam ? [1, 1, 1, 1] : barAt.map((a) => siteEase(prog(t, a, 0.3)))) as [number, number, number, number];
  const slot5 = slam ? 1 : siteEase(prog(t, start + 0.4, 0.2));
  const fill5 = t < stab ? (slam ? 0 : Math.min(0.45, prog(t, start + 0.45, 0.6) * 0.45)) : (slam ? 0 : 0.45) + (slam ? 1 : 0.55) * backOut(prog(t, stab, 0.18), 2);
  const word = siteEase(prog(t, slam ? stab + 0.12 : stab, 0.55));
  const flash = hit(t, stab, 0.45) * 0.9;
  const settle = siteEase(prog(t, stab + 0.55, 0.5));
  const y = -150 * settle;
  const k = slam ? 1 : 1 + hit(t, stab, 0.3) * 0.04;
  // slam: zoom sul simbolo (centro del simbolo = 107px dal bordo sinistro del logo largo 900)
  const z = slam ? siteEase(prog(t, stab, 0.42)) : 1;
  const zoom = slam ? `translateX(${343 * (1 - z)}px) scale(${lerp(3.4, 1, z) * (1 + 0.04 * Math.sin((t - start) * 9.8) * (1 - z))})` : "";
  return (
    <AbsoluteFill style={{ opacity: bgIn }}>
      <IntroBg />
      <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
        <div style={{ transform: `translateY(${y}px) ${zoom} scale(${k})`, transformOrigin: slam ? "107px 50%" : "50% 50%" }}>
          <FiveStackLogo width={900} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 300, gap: 46 }}>
        <Kinetic t={t} at={B[20]} text={<>Find your <span className="fs-red">fifth.</span></>} size={110} />
        {t >= B[21] ? (
          <div style={{ transform: `scale(${2.2 * (0.85 + 0.15 * backOut(prog(t, B[21], 0.25)))})`, opacity: prog(t, B[21], 0.12) }}>
            <Button kind="main" arrow>fivestack.eu</Button>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
