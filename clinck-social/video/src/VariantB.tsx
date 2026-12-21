import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { FacilityBg, IntroBg, LobbyPanel, Notice } from "./components/ui";
import { A, B, backOut, clamp01, easeInOut, easeOut, hit, hits, lastOf, lerp, prog, shake, siteEase, useTime } from "./lib/anim";
import { Flash, Kinetic, LogoOutro } from "./shared";

/* VARIANTE B — "Kinetic"
   Il simbolo del logo diventa gigante: 4 barre = 4 giocatori, la quinta è vuota.
   Tagli secchi a ogni battito, caos della chat di gruppo nel build, al drop la quinta barra si riempie. */

const DROP = A.drop;
const END = B[18];

/* Simbolo del logo in grande (stessa geometria del simbolo del sito, viewBox 100x100) */
const BigSymbol: React.FC<{ size: number; frame: number; bars: number[]; slot5: number; fill5: number; pulse?: number; flash?: number[] }> = ({ size, frame, bars, slot5, fill5, pulse = 0, flash = [0, 0, 0, 0] }) => {
  const xs = [11, 27.5, 44, 60.5];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ overflow: "visible" }}>
      <rect x="2.5" y="2.5" width="95" height="95" fill="none" stroke="#fff" strokeWidth="3.2" strokeDasharray="380" strokeDashoffset={380 * (1 - frame)} />
      {xs.map((x, i) => (
        <g key={x}>
          <rect x={x} y="11" width="12" height="78" fill="#fff" style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${bars[i]})` }} />
          {flash[i] > 0 ? <rect x={x} y="11" width="12" height="78" fill="var(--red-hi)" opacity={flash[i]} style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${bars[i]})` }} /> : null}
        </g>
      ))}
      <rect x="79" y="13" width="8" height="74" fill="var(--red-hi)" style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${fill5})` }} />
      <rect x="79" y="13" width="8" height="74" fill={`rgba(255,68,50,${0.25 * pulse})`} stroke="var(--red-hi)" strokeWidth="2.4"
        strokeDasharray={fill5 > 0 ? undefined : "4 3"} opacity={slot5} />
    </svg>
  );
};

/* Bolle di una chat di gruppo generica (nessun marchio) */
const CHAT = [
  ["lf 1 for flex", "#7aa2ff"], ["anyone??", "#f6c453"], ["pc eu", "#5fd4a0"], ["+1", "#ff8a65"], ["still need?", "#c792ea"],
  ["plat+ only", "#7aa2ff"], ["dm me", "#f6c453"], ["ps5 here", "#5fd4a0"], ["ranked?", "#ff8a65"], ["who's on", "#c792ea"],
  ["need 1!!", "#7aa2ff"], ["mic pls", "#f6c453"], ["full?", "#5fd4a0"], ["xbox?", "#ff8a65"], ["lfg", "#c792ea"], ["??", "#7aa2ff"],
  ["anyone eu", "#5fd4a0"], ["1 spot", "#f6c453"], ["gone?", "#ff8a65"], ["join?", "#c792ea"],
] as const;
const ChatChaos: React.FC<{ t: number; start: number; end: number }> = ({ t, start, end }) => {
  const dur = end - start;
  return (
    <AbsoluteFill>
      {CHAT.map(([msg, col], i) => {
        // comparsa sempre più fitta (accelera)
        const at = start + dur * Math.pow(i / CHAT.length, 1.6) * 0.92;
        if (t < at) return null;
        const p = backOut(prog(t, at, 0.18), 1.6);
        const x = 60 + ((i * 397) % 700);
        const y = 260 + ((i * 613) % 1350);
        const rot = ((i * 37) % 13) - 6;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${p}) rotate(${rot}deg)`, transformOrigin: "left bottom",
            display: "flex", alignItems: "flex-end", gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: col, display: "grid", placeItems: "center", font: "800 30px var(--ui)", color: "#111" }}>
              {String.fromCharCode(65 + ((i * 7) % 26))}
            </div>
            <div style={{ background: "#e9ecf2", color: "#1b2029", font: "700 40px var(--ui)", padding: "16px 26px", borderRadius: "26px 26px 26px 6px", boxShadow: "0 8px 30px #0006" }}>{msg}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const VariantB: React.FC = () => {
  const t = useTime();
  const beatKick = hits(t, B, 0.18);
  const dropKick = hit(t, DROP, 0.55);
  const sh = shake(t, 22 * dropKick + (t >= B[4] && t < DROP ? 8 * hits(t, B.slice(4, 10), 0.2) : 0));

  // simbolo: start (0..B4) e drop (DROP..B12)
  const showSymbol = t < B[4] || (t >= DROP && t < B[12]);
  const frame = siteEase(prog(t, 0.1, 0.5));
  const barsAt = [B[0], B[1], B[2], B[3]];
  const bars = t >= DROP ? [1, 1, 1, 1] : barsAt.map((a) => siteEase(prog(t, a, 0.24)));
  const flash = barsAt.map((a) => hit(t, a, 0.45) * 0.9);
  const slot5 = prog(t, 0.35, 0.25);
  const fill5 = t >= DROP ? backOut(prog(t, DROP, 0.22), 2.2) : 0;
  const pulse = t >= B[3] && t < DROP ? 0.5 + 0.5 * Math.sin((t - B[3]) * Math.PI * 2 / 0.639) : 0;
  const nCount = t >= DROP ? 5 : lastOf(t, barsAt) + 1;
  // al battito 11 il simbolo sale e lascia spazio al pannello
  const up = siteEase(prog(t, B[11], 0.35));
  const symSize = lerp(820, 380, up);
  const symY = lerp(980, 430, up);

  // build: indice della scena
  const scenes = [B[4], B[5], B[6], B[7]];
  const si = lastOf(t, scenes);

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music-cut.wav")} />

      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* ---------- START + DROP: simbolo gigante ---------- */}
        {showSymbol ? (
          <AbsoluteFill>
            {t < DROP ? <IntroBg /> : <AbsoluteFill style={{ transform: `scale(${1.15 - 0.1 * siteEase(prog(t, DROP, 1.2))})` }}><FacilityBg /></AbsoluteFill>}
            <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 55%, #eb3b2d33, transparent 70%)", opacity: t >= DROP ? 1 : pulse * 0.6 }} />
            {/* contatore */}
            <div className="fs-head" style={{ position: "absolute", top: lerp(150, 90, up), left: 0, right: 0, textAlign: "center",
              fontSize: lerp(300, 170, up), transform: `scale(${1 + 0.12 * hits(t, [...barsAt, DROP], 0.25)})` }}>
              {t >= B[0] ? <>{nCount}<span style={{ color: nCount === 5 ? "var(--red-hi)" : "var(--muted)" }}>/5</span></> : null}
            </div>
            <div style={{ position: "absolute", left: 540, top: symY, transform: `translate(-50%, -50%) scale(${1 + 0.06 * dropKick})` }}>
              <BigSymbol size={symSize} frame={frame} bars={bars} slot5={slot5} fill5={fill5} pulse={pulse} flash={t >= DROP ? [dropKick, dropKick, dropKick, dropKick].map((v) => v * 0.6) : flash} />
            </div>
            {t < DROP ? (
              <div style={{ position: "absolute", top: 1480, left: 0, right: 0 }}>
                <Kinetic t={t} at={B[3]} from="zoom" text={<>One <span className="fs-red">missing.</span></>} size={170} />
              </div>
            ) : null}
            {/* pannello 5/5 che entra in prospettiva */}
            {t >= B[11] ? (
              <div style={{ position: "absolute", top: 760, left: 540, perspective: 1400 }}>
                <div style={{ transform: `translateX(-50%) translateY(${(1 - up) * 500}px) rotateX(${(1 - up) * 35}deg) scale(2)`, transformOrigin: "top center", opacity: up }}>
                  <LobbyPanel rows={["you", "mate", "mate", "mate", "joined"]} count="5/5">
                    <Notice kind="info">Squad complete. Ranked Flex unlocked.</Notice>
                  </LobbyPanel>
                </div>
              </div>
            ) : null}
          </AbsoluteFill>
        ) : null}

        {/* ---------- BUILD: tagli secchi ---------- */}
        {t >= B[4] && t < A.pickup ? (
          <AbsoluteFill>
            {si === 0 ? (
              <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
                <AbsoluteFill style={{ transform: "scale(1.2)" }}><FacilityBg /></AbsoluteFill>
                <div style={{ transform: `rotate(-4deg) scale(${2.3 * (0.8 + 0.2 * backOut(prog(t, B[4], 0.2)))})`, width: 440 }}>
                  <Notice kind="error">Ranked Flex needs 5 players.</Notice>
                </div>
              </AbsoluteFill>
            ) : null}
            {si === 1 ? (
              <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                <IntroBg />
                <Kinetic t={t} at={B[5]} text="Ranked Flex" size={120} style={{ color: "var(--muted)" }} />
                <Kinetic t={t} at={B[5] + 0.08} from="zoom" text="with 4?" size={360} />
              </AbsoluteFill>
            ) : null}
            {si === 2 ? (
              <AbsoluteFill style={{ display: "grid", placeItems: "center", background: "var(--grain), var(--sel-grad)" }}>
                <Kinetic t={t} at={B[6]} from="zoom" text="Nope." size={420} />
              </AbsoluteFill>
            ) : null}
            {si === 3 ? (
              <AbsoluteFill>
                <IntroBg />
                <AbsoluteFill style={{ filter: `blur(${10 * easeInOut(prog(t, B[8], B[9] - B[8] + 0.25))}px)` }}>
                  <ChatChaos t={t} start={B[7]} end={B[9]} />
                </AbsoluteFill>
                <div style={{ position: "absolute", top: 760, left: 0, right: 0, textShadow: "0 6px 40px #000" }}>
                  <Kinetic t={t} at={B[7]} text="So you beg" size={170} />
                  <Kinetic t={t} at={B[7] + 0.32} text="in group chats..." size={170} />
                  <Kinetic t={t} at={B[8]} from="zoom" text="and get lost." size={190} red style={{ marginTop: 30 }} />
                </div>
                {/* glitch e nero prima del pickup */}
                <AbsoluteFill style={{ background: "#0a0c10", opacity: prog(t, B[9] + 0.05, 0.08) }} />
                {t > B[9] ? (
                  <div style={{ position: "absolute", left: 0, right: 0, height: 6, background: "var(--red-hi)", boxShadow: "0 0 40px 8px #ff443288",
                    top: lerp(-20, 1940, easeInOut(prog(t, B[9] + 0.05, 0.27))) }} />
                ) : null}
              </AbsoluteFill>
            ) : null}
          </AbsoluteFill>
        ) : null}

        {/* ---------- PICKUP ---------- */}
        {t >= A.pickup && t < DROP ? (
          <AbsoluteFill style={{ background: "#0a0c10", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
            {["4 is", "not", "enough."].map((w, i) => {
              const p = easeOut(prog(t, A.pickup + i * 0.045, 0.1));
              return (
                <div key={w} className="fs-head" style={{ fontSize: 300, lineHeight: 0.88, color: i === 2 ? "var(--red-hi)" : "var(--fg)",
                  transform: `translateX(${(1 - p) * (i % 2 ? 900 : -900)}px)` }}>{w}</div>
              );
            })}
          </AbsoluteFill>
        ) : null}

        {/* ---------- DROP 2: parole a battito ---------- */}
        {t >= B[12] && t < END + 0.3 ? <WordHits t={t} /> : null}
      </AbsoluteFill>

      {/* fade dal nero */}
      <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.4)) }} />
      <Flash t={t} at={DROP} d={0.45} max={1} />
      <Flash t={t} at={B[11]} d={0.2} max={0.25} color="#fff" />
      {/* leggera vignettatura a battito */}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${200 + 120 * beatKick}px #000a`, pointerEvents: "none" }} />

      {t >= END ? <LogoOutro t={t} start={END} variant="slam" /> : null}
    </AbsoluteFill>
  );
};

/* Una parola per battito, sfondo che si alterna */
const WordHits: React.FC<{ t: number }> = ({ t }) => {
  const words: { w: string; red?: boolean; sub?: string }[] = [
    { w: "Full", sub: "No more solo queue" }, { w: "squad.", red: true, sub: "No more solo queue" },
    { w: "More", sub: "A real five-stack wins more" }, { w: "wins.", red: true, sub: "A real five-stack wins more" },
    { w: "Zero", sub: "One request, not 100 messages" }, { w: "chaos.", red: true, sub: "One request, not 100 messages" },
  ];
  const at = B.slice(12, 18);
  const i = lastOf(t, at);
  if (i < 0) return null;
  const pair = Math.floor(i / 2);
  const redBg = pair === 1;
  const k = 1 + 0.08 * hit(t, at[i], 0.25);
  const out = clamp01(prog(t, END - 0.08, 0.2));
  return (
    <AbsoluteFill style={{ background: redBg ? "var(--grain), var(--sel-grad)" : "#0a0c10", opacity: 1 - out }}>
      {!redBg ? <AbsoluteFill style={{ opacity: 0.35 }}><FacilityBg /></AbsoluteFill> : null}
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `scale(${k})` }}>
        <div className="fs-head" style={{ fontSize: 330, lineHeight: 0.88, textAlign: "center" }}>
          <div style={{ opacity: i % 2 === 0 ? 1 : 0.35 }}>{words[pair * 2].w}</div>
          {i % 2 === 1 ? <div style={{ color: redBg ? "var(--fg)" : "var(--red-hi)", transform: `translateY(${(1 - easeOut(prog(t, at[i], 0.15))) * 60}px)` }}>{words[pair * 2 + 1].w}</div> : <div style={{ opacity: 0 }}>.</div>}
        </div>
        <div style={{ font: "700 52px var(--ui)", color: "var(--text-soft)", marginTop: 50, opacity: prog(t, at[pair * 2] + 0.1, 0.2) }}>{words[pair * 2].sub}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
