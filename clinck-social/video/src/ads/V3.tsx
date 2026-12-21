/* V3 · Ads TikTok · "2 hours looking for a 5th" (15 s). Script in social/SCRIPT-ADS.md.
   Regola dei primi 2 secondi (Andrea, 20/12): nel fotogramma 0 ci sono già il problema (in alto: la voce di Discord con
   4 persone, il quinto posto vuoto e l'orologio che corre) e il prodotto (in basso: la bacheca vera di Five Stack, con
   l'etichetta "Meanwhile"). A 1,53 s la bacheca prende tutto lo schermo. Poi i vantaggi (non la procedura): filtro per
   grado, lobby aperta senza account, codice copiabile, 5/5. Drop con tre parole, chiusura su fivestack.eu.
   Dolore nuovo: la serata persa ad aspettare il quinto (non ripete V2 "Struggling to find your stack", né E04 il ghost).
   Musica: BombinSound «Dubstep» (Pixabay Content License, uso commerciale e pubblicitario consentito, pagina senza
   «Content ID Registered» il 20/12/2026), taglio 60.40–75.40 s del brano, drop a 9.95 s del video.
   Battiti: ~142.5 BPM (0.4212 s), griglia stimata con librosa e agganciata al colpo del drop.
   Zone sicure: testo importante tra y=220 e y=1500, niente che conti a destra di x=940. */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, IntroBg } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { ILockOpen, Lobby, LobbyCard, MainButton, RankIcon, SiteScreen } from "../site/Site";
import { Board } from "../site/Views";
import { LOBBIES } from "../site/data";

export const V3_SECONDS = 15;
const BEAT = 0.4212;
const BT = Array.from({ length: 36 }, (_, k) => +(9.95 + (k - 23) * BEAT).toFixed(3)); // BT[23] = 9.95 (drop)

export const T = {
  logo: BT[0],      // 0.26 colpo sul logo R6
  tick: BT[1],      // 0.68
  meanwhile: BT[2], // 1.11 colpo su "Meanwhile"
  full: BT[3],      // 1.53 la bacheca prende tutto lo schermo
  rank: BT[7],      // 3.21 filtro per grado
  tapRank: BT[8],   // 3.63
  open: BT[11],     // 4.90 lobby aperta, niente account
  code: BT[15],     // 6.58 codice
  copy: BT[16],     // 7.00
  join: BT[19],     // 8.27 5/5
  drop: BT[23],     // 9.95
  w: [BT[23], BT[24], BT[25]],
  outro: BT[28],    // 12.06
  fill: BT[29],     // 12.48
  line: BT[30],     // 12.90
  url: BT[31],      // 13.32
};

/* ------------------------------------------------------------------ comuni */
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number; color?: string }> = ({ t, at, max, d = 0.22, color = "#fff" }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, zIndex: 45, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};
const Grain: React.FC<{ o?: number }> = ({ o = 0.3 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 46 }} />
);
const Tap: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.4) return null;
  const pre = d < 0;
  const r = pre ? 32 : 32 + 56 * easeOut(clamp01(d / 0.4));
  const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.4);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 40 }}>
      <div style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: "6px solid #fff", opacity: o * 0.95, boxShadow: "0 0 30px #000a" }} />
      {!pre && d < 0.14 ? <div style={{ position: "absolute", left: -28, top: -28, width: 56, height: 56, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
    </div>
  );
};
const Glitch: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.16) return null;
  const amp = 1 - Math.abs(d) / 0.14;
  const slices = Array.from({ length: 9 }, (_, i) => {
    const y = ((i * 211 + Math.floor(t * 30) * 97) % 1800);
    const h = 30 + ((i * 53) % 120);
    const x = Math.sin(i * 12.9 + t * 80) * 140 * amp;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 1080, height: h, background: i % 3 === 0 ? "#ff443255" : i % 3 === 1 ? "#5ad1ff44" : "#ffffff22" }} />;
  });
  return <AbsoluteFill style={{ zIndex: 44, pointerEvents: "none", mixBlendMode: "screen" }}>{slices}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ 1 · hook: la voce di Discord che aspetta */
/* Pannello dei canali vocali di Discord (tema scuro): intestazione "VOICE CHANNELS", canale con limite 4|5,
   utenti collegati con l'anello verde di chi parla. Colori del client Discord 2024-2026. */
const DC = { side: "#2b2d31", hover: "#35373c", text: "#949ba4", name: "#dbdee1", green: "#23a55a", badgeL: "#1e1f22", badgeR: "#4e5058" };
const USERS = [
  { n: "kraken77", c: "#5865f2" },
  { n: "vex", c: "#ed4245" },
  { n: "luca_ita", c: "#3ba55c" },
  { n: "AshMain", c: "#faa61a" },
];
const DiscordAvatar: React.FC<{ c: string; size: number; ring: number }> = ({ c, size, ring }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: c, display: "grid", placeItems: "center", flexShrink: 0,
    boxShadow: ring > 0 ? `0 0 0 ${4}px ${DC.side}, 0 0 0 ${8}px rgba(35,165,90,${ring})` : "none" }}>
    {/* sagoma del "Clyde" di default, semplificata */}
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="#fff"><path d="M19.6 5.6A16.6 16.6 0 0 0 15.5 4.3l-.5 1a15.4 15.4 0 0 0-6 0l-.5-1a16.6 16.6 0 0 0-4.1 1.3C1.8 9.5 1.1 13.3 1.4 17a16.7 16.7 0 0 0 5.1 2.6l1.1-1.8a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a16.6 16.6 0 0 0 5.1-2.6c.4-4.3-.7-8.1-3-11.4ZM8.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" /></svg>
  </div>
);
const VoicePanel: React.FC<{ t: number }> = ({ t }) => {
  const blink = 0.35 + 0.65 * Math.abs(Math.sin(t * 7));
  return (
    <div style={{ width: 560, background: DC.side, padding: "18px 14px 20px", boxShadow: "0 24px 70px #000c", borderLeft: "6px solid #5865f2" }}>
      <div style={{ font: "700 22px var(--ui)", color: DC.text, letterSpacing: 0.6, padding: "0 8px 10px" }}>⌄ VOICE CHANNELS</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: DC.hover, borderRadius: 8, padding: "10px 12px" }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill={DC.name}><path d="M12 3a1 1 0 0 0-1.7-.7L6.6 6H4a2 2 0 0 0-2 2v8c0 1.1.9 2 2 2h2.6l3.7 3.7A1 1 0 0 0 12 21V3Zm3.1 5.3a1 1 0 0 1 1.4 0 5 5 0 0 1 0 7.4 1 1 0 1 1-1.4-1.4 3 3 0 0 0 0-4.6 1 1 0 0 1 0-1.4Zm2.8-2.8a1 1 0 0 1 1.4 0 9 9 0 0 1 0 13 1 1 0 0 1-1.4-1.4 7 7 0 0 0 0-10.2 1 1 0 0 1 0-1.4Z" /></svg>
        <span style={{ font: "600 32px var(--ui)", color: "#f2f3f5", flex: 1 }}>ranked-stack</span>
        <span style={{ display: "flex", font: "700 22px var(--ui)", borderRadius: 6, overflow: "hidden" }}>
          <span style={{ background: DC.badgeL, color: "#fff", padding: "3px 8px" }}>04</span>
          <span style={{ background: DC.badgeR, color: "#fff", padding: "3px 8px" }}>05</span>
        </span>
      </div>
      {USERS.map((u, i) => {
        const ring = Math.max(0, Math.sin(t * 5 + i * 1.7)) > 0.75 ? 1 : 0;
        return (
          <div key={u.n} style={{ display: "flex", alignItems: "center", gap: 16, padding: "5px 12px 5px 52px" }}>
            <DiscordAvatar c={u.c} size={42} ring={ring} />
            <span style={{ font: "500 30px var(--ui)", color: DC.name }}>{u.n}</span>
          </div>
        );
      })}
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "5px 12px 0 52px" }}>
        <div style={{ width: 46, height: 46, borderRadius: "50%", border: "4px dashed var(--red-hi)", display: "grid", placeItems: "center", opacity: blink }}>
          <span style={{ font: "800 26px var(--ui)", color: "var(--red-hi)" }}>?</span>
        </div>
        <span style={{ font: "italic 500 30px var(--ui)", color: "var(--red-hi)", opacity: blink }}>waiting for a 5th…</span>
      </div>
    </div>
  );
};
/* Orologio: dalle 22:51 alle 23:04 in 1,4 s (un minuto ogni ~0,1 s) */
const Clock: React.FC<{ t: number }> = ({ t }) => {
  const min = Math.min(13, Math.floor(t / 0.105));
  const m = 51 + min;
  const hh = m >= 60 ? 23 : 22, mm = m % 60;
  const k = 1 + 0.08 * hit(t, T.tick, 0.3);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", transform: `scale(${k})`, transformOrigin: "left center" }}>
      <span style={{ font: "700 26px var(--ui)", color: "#9aa3ad", letterSpacing: 1 }}>IN VOICE SINCE 21:00</span>
      <span className="fs-head" style={{ fontSize: 150, lineHeight: 0.9, color: "var(--red-hi)", textShadow: `${rgb(2 + 6 * hit(t, T.tick, 0.3))}` }}>
        {hh}:{String(mm).padStart(2, "0")}
      </span>
      <span style={{ font: "700 34px var(--ui)", color: "#fff" }}>0 games played</span>
    </div>
  );
};

/* ------------------------------------------------------------------ 2 · la bacheca */
const FOCUS: Lobby = { id: "m1", name: "Midnight Breach", access: "aperta", platform: "pc", needed: 1, style: "Competitive", lang: "English", mic: true, ranks: ["oro", "platino", "smeraldo"], secondsLeft: 548, code: "M1DN8T" };
const ALL: Lobby[] = [LOBBIES[0], LOBBIES[2], FOCUS, LOBBIES[3], LOBBIES[1], LOBBIES[6], LOBBIES[4], LOBBIES[7]];
const PLAT: Lobby[] = [FOCUS, LOBBIES[1], LOBBIES[4], LOBBIES[7], LOBBIES[3]]; // tutte ammettono Platinum

const SPLIT_TOP = 1040, WIN_TOP = 470, SK = 2;
const BoardWin: React.FC<{ t: number }> = ({ t }) => {
  const filtered = t >= T.tapRank + 0.06;
  const list = filtered ? PLAT : ALL;
  const full = siteEase(prog(t, T.full, 0.32));
  const top = lerp(SPLIT_TOP, WIN_TOP, full);
  const since = filtered ? t - (T.tapRank + 0.06) : t;
  // nello split si vedono già le card; poi la bacheca torna su ai filtri per il filtro del grado
  const scroll = t < T.full ? lerp(450, 466, prog(t, 0, T.full)) : t < T.rank ? lerp(466, 560, easeOut(prog(t, T.full, T.rank - T.full))) : lerp(560, 172, siteEase(prog(t, T.rank, 0.3)));
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: 1920 - top, overflow: "hidden", borderTop: full < 1 ? "6px solid var(--red-hi)" : "none" }}>
      <SiteScreen page="board" k={SK} scroll={scroll} style={{ height: (1920 - top) / SK }}>
        <Board lobbies={list} myRank={filtered ? "Platinum" : "All"} renderCard={(l, i) => {
          const a = 0.07 * i;
          const p = filtered ? siteEase(clamp01((since - a) / 0.3)) : 1;
          return <LobbyCard key={l.id + (filtered ? "f" : "")} l={l} secondsLeft={l.secondsLeft - t}
            style={{ transform: `translateY(${(1 - p) * 90}px) scale(${lerp(0.94, 1, p)})`, opacity: p }} />;
        }} />
      </SiteScreen>
    </div>
  );
};

type Cap = { at: number; until: number; a: string; b?: string; green?: boolean };
const CAPS: Cap[] = [
  { at: T.full, until: T.rank, a: "Squads missing 1.", b: "Right now." },
  { at: T.rank, until: T.open, a: "Filter by", b: "your rank." },
  { at: T.open, until: T.code, a: "Open lobby?", b: "No account needed." },
  { at: T.code, until: T.join, a: "Grab the code.", b: "Jump in." },
  { at: T.join, until: T.drop, a: "Squad full.", b: "Game on.", green: true },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.at && t < x.until);
  if (!c) return null;
  const p = backOut(prog(t, c.at, 0.24), 1.4);
  const k = 1 + 0.05 * hit(t, c.at, 0.3);
  return (
    <div key={c.at} style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, zIndex: 30, transform: `scale(${k})` }}>
      <div style={{ overflow: "hidden" }}>
        <div style={{ background: "var(--fg)", borderBottom: "7px solid var(--red-hi)", padding: "2px 30px", transform: `translateY(${(1 - p) * 120}%)` }}>
          <span className="fs-head" style={{ fontSize: 92, color: "var(--plate-fg)" }}>{c.a}</span>
        </div>
      </div>
      {c.b ? (
        <div style={{ overflow: "hidden" }}>
          <div style={{ background: c.green ? "var(--green)" : "var(--grain), var(--sel-grad)", borderBottom: `7px solid ${c.green ? "var(--accepted-fg)" : "var(--red-hi)"}`,
            padding: "2px 30px", transform: `translateY(${(1 - backOut(prog(t, c.at + 0.08, 0.24), 1.4)) * 120}%)` }}>
            <span className="fs-head" style={{ fontSize: 92, color: c.green ? "var(--accepted-fg)" : "var(--fg)" }}>{c.b}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* Richiamo del filtro: icona Platinum grande con l'etichetta, sotto la bacheca filtrata */
const RankCallout: React.FC<{ t: number }> = ({ t }) => {
  const at = T.tapRank + 0.06;
  if (t < at) return null;
  const p = backOut(prog(t, at, 0.26), 1.6);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", zIndex: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, background: "var(--fg)", borderBottom: "8px solid var(--red-hi)", padding: "14px 40px 14px 26px",
        transform: `scale(${lerp(0.6, 1, p)})`, opacity: clamp01(p * 2), boxShadow: "0 30px 80px #000d" }}>
        <div className="fs-site" style={{ background: "none", padding: 0, minHeight: 0, display: "block", filter: `drop-shadow(0 0 ${24 * hit(t, at, 0.5) + 4}px #5ad1ff88)` }}>
          <RankIcon rank="platino" size={150} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ font: "700 30px var(--ui)", color: "#5b6470", letterSpacing: 1 }}>MY RANK</span>
          <span className="fs-head" style={{ fontSize: 110, lineHeight: 0.9, color: "var(--plate-fg)" }}>Platinum</span>
        </div>
      </div>
    </div>
  );
};

/* Card in primo piano */
const Focus: React.FC<{ t: number }> = ({ t }) => {
  const enter = siteEase(prog(t, T.open - 0.04, 0.3));
  const reveal = t >= T.code + 0.14;
  const joined = t >= T.join;
  const kk = 2.15 * lerp(1.06, 1, enter) * (1 + 0.025 * hits(t, [T.open, T.code, T.copy, T.join], 0.25));
  const sh = shake(t, 10 * hit(t, T.join, 0.3));
  const l: Lobby = joined ? { ...FOCUS, needed: 0 } : FOCUS;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      {joined ? <style>{`.v3-joined .slot-cell:last-child{background:var(--green)!important;box-shadow:0 0 ${4 + 24 * hit(t, T.join, 0.6)}px #3ddc84}.v3-joined .slot-cell:last-child .slot-avatar{color:var(--accepted-fg)!important}.v3-joined .group-count{color:var(--green)}`}</style> : null}
      <div className={`fs-site ${joined ? "v3-joined" : ""}`} style={{ position: "absolute", left: 540, top: 500, width: 440, padding: 0, background: "none", display: "block", minHeight: 0,
        transform: `translateX(-50%) scale(${kk})`, transformOrigin: "top center", opacity: clamp01(enter * 2) }}>
        <LobbyCard l={l} isNew secondsLeft={FOCUS.secondsLeft - t} reveal={reveal ? "code" : "button"} copied={t >= T.copy + 0.08} pressed={hit(t, T.code + 0.04, 0.2)}
          style={{ outline: `2px solid ${joined ? "var(--green)" : "var(--red-hi)"}`, boxShadow: `0 0 ${24 + 40 * hit(t, T.join, 0.6)}px ${joined ? "#3ddc8488" : "#ff443266"}` }} />
      </div>
      {t < T.code ? <OpenCallout t={t} /> : null}
      {t >= T.code && t < T.join ? <><Tap t={t} at={T.code + 0.04} x={TAP_CODE.x} y={TAP_CODE.y} /><Tap t={t} at={T.copy} x={TAP_COPY.x} y={TAP_COPY.y} /></> : null}
      {t >= T.code && t < T.join && t >= T.copy + 0.08 ? (
        <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 1230, textAlign: "center", fontSize: 170, letterSpacing: 6,
          transform: `scale(${lerp(1.4, 1, backOut(prog(t, T.copy + 0.08, 0.22), 1.4))})`, textShadow: "0 10px 40px #000c" }}>{FOCUS.code}</div>
      ) : null}
      {joined && t < T.drop ? (
        <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", fontSize: 240, color: "var(--green)",
          transform: `scale(${lerp(1.7, 1, backOut(prog(t, T.join, 0.25), 1.4))})`, opacity: prog(t, T.join, 0.06), textShadow: "0 0 60px #3ddc8466" }}>5/5</div>
      ) : null}
    </AbsoluteFill>
  );
};
const OpenCallout: React.FC<{ t: number }> = ({ t }) => {
  const rows = [
    { at: T.open + 0.1, icon: <ILockOpen size={66} sw={2.4} />, label: "Open lobby", green: true },
    { at: BT[13], icon: <span className="fs-head" style={{ fontSize: 70, lineHeight: 1 }}>✕</span>, label: "No sign-up" },
    { at: BT[14], icon: <span className="fs-head" style={{ fontSize: 70, lineHeight: 1 }}>✕</span>, label: "No DMs" },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      {rows.map((r, i) => {
        const on = t >= r.at;
        const p = backOut(prog(t, r.at, 0.24), 1.6);
        return (
          <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 22, height: 104, padding: "0 34px", minWidth: 600, justifyContent: "center",
            background: on ? (r.green ? "var(--green)" : "var(--fg)") : "#ffffff14", color: on ? (r.green ? "var(--accepted-fg)" : "var(--plate-fg)") : "#ffffff55",
            borderBottom: `7px solid ${on ? (r.green ? "var(--accepted-fg)" : "var(--red-hi)") : "transparent"}`,
            transform: `translateX(${on ? (1 - p) * (i % 2 ? 160 : -160) : 0}px) scale(${on ? 1 + 0.06 * hit(t, r.at, 0.3) : 0.94})` }}>
            {r.icon}<span className="fs-head" style={{ fontSize: 76 }}>{r.label}</span>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ hook completo */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const out = siteEase(prog(t, T.full, 0.32));
  const k = 1 + 0.07 * hit(t, T.logo, 0.35);
  const sh = shake(t, 12 * hits(t, [T.logo, T.meanwhile], 0.3));
  const mw = 1; // già presente al fotogramma 0
  return (
    <AbsoluteFill style={{ transform: `translateY(${-1100 * out}px)`, opacity: 1 - out * 0.6 }}>
      <AbsoluteFill style={{ height: SPLIT_TOP + 20, background: "radial-gradient(ellipse 90% 60% at 50% 30%, #1a1d2a 0%, #07080c 90%)" }} />
      <AbsoluteFill style={{ height: SPLIT_TOP, background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", backgroundPosition: `0 ${(t * 60) % 6}px`, opacity: 0.5 }} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <div className="fs-head" style={{ position: "absolute", left: 40, width: 1000, top: 226, textAlign: "center", fontSize: 122, lineHeight: 0.93,
          textShadow: `${rgb(3 + 10 * hit(t, T.logo, 0.35))}, 0 10px 40px #000c` }}>
          <span style={{ color: "var(--red-hi)" }}>2 hours</span> looking<br />for a 5th on
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 468, display: "flex", justifyContent: "center", transform: `scale(${k})` }}>
          <R6Logo height={112} variant="rainbow6" />
        </div>
        <div style={{ position: "absolute", left: 50, top: 604 }}><VoicePanel t={t} /></div>
        <div style={{ position: "absolute", left: 640, top: 650 }}><Clock t={t} /></div>
      </AbsoluteFill>
      {/* etichetta sulla cucitura fra i due mondi */}
      <div style={{ position: "absolute", left: 0, right: 0, top: SPLIT_TOP - 44, display: "flex", justifyContent: "center", zIndex: 6 }}>
        <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "7px solid var(--red-hi)", padding: "4px 34px", transform: `rotate(-2deg) scale(${mw * (1 + 0.1 * hit(t, T.meanwhile, 0.3))})`, boxShadow: "0 18px 50px #000c" }}>
          <span className="fs-head" style={{ fontSize: 76 }}>Meanwhile, on the board ↓</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3 · drop */
const DropWords: React.FC<{ t: number }> = ({ t }) => {
  const words = ["Less waiting.", "More games.", "Free."];
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", paddingBottom: 120, zIndex: 20 }}>
      {words.map((w, i) => {
        const at = T.w[i];
        const s: React.CSSProperties = { fontSize: 158, lineHeight: 1, color: i === 2 ? "var(--green)" : "var(--fg)" };
        return t >= at ? (
          <div key={w} className="fs-head" style={{ ...s, transform: `scale(${lerp(1.7, 1, backOut(prog(t, at, 0.2), 1.2))})`, opacity: prog(t, at, 0.05),
            textShadow: `${rgb(3 + 18 * hit(t, at, 0.4))}, 0 10px 40px #000c` }}>{w}</div>
        ) : <div key={w} className="fs-head" style={{ ...s, visibility: "hidden" }}>{w}</div>;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4 · chiusura */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const s = T.outro;
  const bg = easeOut(prog(t, s, 0.25));
  const frame = siteEase(prog(t, s + 0.05, 0.3));
  const bars = [0.08, 0.15, 0.22, 0.29].map((d) => siteEase(prog(t, s + d, 0.24))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.3, 0.2));
  const fill5 = t < T.fill ? 0 : backOut(prog(t, T.fill, 0.2), 2);
  const word = siteEase(prog(t, T.fill, 0.45));
  const flash = hit(t, T.fill, 0.4) * 0.85;
  const lineP = siteEase(prog(t, T.line, 0.22));
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill style={{ opacity: bg, zIndex: 34 }}>
      <IntroBg />
      <div style={{ position: "absolute", left: 90, width: 900, top: 540, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.05 * hit(t, T.fill, 0.3)})` }}>
        <FiveStackLogo width={800} s={{ frame, bars, slot5, fill5, word, flash }} />
      </div>
      {t >= T.line ? (
        <div className="fs-head" style={{ position: "absolute", left: 60, width: 960, top: 850, textAlign: "center", fontSize: 140, lineHeight: 0.95,
          opacity: Math.min(1, lineP * 1.6), transform: `translateY(${(1 - lineP) * 60}px)` }}>Play <span className="fs-red">tonight.</span></div>
      ) : null}
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1080, display: "flex", justifyContent: "center", zIndex: 21 }}>
          <div className="fs-site" style={{ padding: 0, background: "none", display: "block", minHeight: 0, opacity: prog(t, T.url, 0.08),
            transform: `scale(${3 * (0.85 + 0.15 * urlP) * (1 + 0.04 * hits(t, [BT[32], BT[33], BT[34]], 0.3))})`, transformOrigin: "center top" }}>
            <MainButton>fivestack.eu</MainButton>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const V3: React.FC = () => {
  const t = useTime();
  const boardOn = t < T.open;
  const dropDim = siteEase(prog(t, T.drop - 0.02, 0.12));
  const sh = shake(t, 22 * hits(t, T.w, 0.35));
  const siteK = 1 + 0.02 * hits(t, [T.full, T.rank, T.open, T.code], 0.3);
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music/ads-v3-cut.wav")} />

      {t < T.outro + 0.3 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${1.14 - 0.06 * prog(t, 0, 10)})` }}><FacilityBg /></AbsoluteFill>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 100%, #ff443240, transparent 70%), linear-gradient(180deg, #0a0c10cc, #0a0c1066 40%, #0a0c10dd)" }} />
          <AbsoluteFill style={{ transform: `scale(${siteK})`, opacity: 1 - 0.7 * dropDim }}>
            {boardOn ? <BoardWin t={t} /> : null}
            {boardOn && t >= T.rank ? <><Tap t={t} at={T.tapRank} x={TAP_RANK.x} y={TAP_RANK.y} /><RankCallout t={t} /></> : null}
            {!boardOn ? <Focus t={t} /> : null}
          </AbsoluteFill>
          {t >= T.full && t < T.drop ? <Caption t={t} /> : null}
          {t >= T.drop ? <DropWords t={t} /> : null}
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, #00000033 0 2px, transparent 2px 6px)", opacity: 0.35, pointerEvents: "none" }} />
        </AbsoluteFill>
      ) : null}

      {t < T.full + 0.34 ? <Hook t={t} /> : null}
      {t >= T.outro ? <Outro t={t} /> : null}

      <Glitch t={t} at={T.full} />
      <FlashAt t={t} at={T.full} max={0.5} d={0.2} />
      <FlashAt t={t} at={T.tapRank + 0.06} max={0.25} color="#5ad1ff" />
      <FlashAt t={t} at={T.join} max={0.3} color="var(--green)" />
      <FlashAt t={t} at={T.drop} max={0.6} d={0.3} />
      <FlashAt t={t} at={T.fill} max={0.45} color="var(--red-hi)" />
      <Grain />
    </AbsoluteFill>
  );
};

/* Posizioni dei tocchi (px del video), misurate sui fotogrammi */
const TAP_RANK = { x: 290, y: 854 };
const TAP_CODE = { x: 640, y: 1050 };
const TAP_COPY = { x: 910, y: 1050 };
