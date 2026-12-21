/* V2 · Ads TikTok · "Struggling to find your stack?" (15 s). Script in social/SCRIPT-ADS.md.
   Forma «ADV rapida e potente» di ET01: problema leggibile nel fotogramma 0, un colpo per battito, tre parole sul drop,
   fivestack.eu solo alla fine. Non mostra la procedura (quella è E03): mostra la bacheca e i vantaggi.
   Due mondi: l'hook è il caos dei canali LFG (Discord, cornice da telecamera TOFU), poi uno stacco glitch porta nel sito vero
   (look BOFU: facility, rosso del sito, verde per le conferme).
   Musica (scelta da Andrea il 18/12): prettyjohn1 «Dubstep - Dubstep Music» (Pixabay Content License, uso commerciale e
   pubblicitario consentito, non registrata in Content ID), taglio 18.30–33.30 s del brano, drop a 10.0 s del video.
   Battiti: 155 BPM (0.387 s), griglia stimata con librosa sull'onset strength e agganciata al battito del drop.
   Zone sicure: testo importante tra y=220 e y=1500, niente che conti a destra di x=940. */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, GroupIcon, IntroBg } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { IGamepad, IUser, Lobby, LobbyCard, MainButton, PLAT_EN, Platform, RANK_EN, Rank, RankIcon, SiteScreen } from "../site/Site";
import { Board } from "../site/Views";
import { LOBBIES } from "../site/data";

export const V2_SECONDS = 15;
const BEAT = 0.387;
const BT = Array.from({ length: 39 }, (_, k) => +(10 + (k - 26) * BEAT).toFixed(3)); // BT[26] = 10.0 (drop)

export const T = {
  hook: BT[1],      // 0.33 colpo sul logo R6 (già a schermo dal fotogramma 0)
  hook2: BT[3],     // 1.10
  stop: BT[5],      // 1.87 "Stop scrolling LFG." + fila dei 5
  glitch: BT[8],    // 3.03 stacco nel sito
  board: BT[8],
  rank: BT[12],     // 4.58 card: gradi
  ranks: [BT[13], BT[14], BT[15]],
  spec: BT[16],     // 6.13 card: mic, lingua, piattaforma
  specs: [BT[16] + 0.12, BT[17], BT[18]],
  filter: BT[20],   // 7.68 filtri
  tapPs5: BT[21],   // 8.07
  code: BT[23],     // 8.84 codice
  copy: BT[24],     // 9.23
  join: BT[25],     // 9.61 5/5
  drop: BT[26],     // 10.0
  w: [BT[26], BT[27], BT[28]],
  outro: BT[31],    // 11.94
  fill: BT[32],     // 12.32 5a barra del logo
  line: BT[33],     // 12.71 "Find your stack."
  url: BT[34],      // 13.10 fivestack.eu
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

/* ------------------------------------------------------------------ 1 · hook: il caos dei canali LFG */
const DC = { chat: "#313338", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4" };
const AV = ["#5865f2", "#757e8a", "#3ba55c", "#faa61a", "#ed4245", "#eb459e"];
const NAMES = ["nightowl", "zeroping", "kraken77", "vex", "m4rco", "deadzone", "lowkey", "byte", "Hollow", "spinx", "tilted", "Nova", "drift", "r3d", "luca_ita", "AshMain"];
const LINES = ["LF1 plat eu", "need 1", "anyone??", "LF2 ranked", "+1", "dm me", "cerco 1 ps5", "suche 2 gold", "LF1 NOW", "still need 1?", "need 1 emerald", "inv pls", "LF3 chill", "1 more?", "lf1 mic", "anyone EU?"];
const ROW = 118;

const ChatFlood: React.FC<{ t: number; freeze: number }> = ({ t, freeze }) => {
  const tt = Math.min(t, freeze);
  const off = tt * 1250 + 60 * tt * tt; // px scorsi, accelera
  const first = Math.floor(off / ROW);
  const rows = [];
  for (let i = first; i < first + 20; i++) {
    const y = 1920 - (i * ROW - off) - ROW * 2;
    rows.push(
      <div key={i} style={{ position: "absolute", left: 40, right: 40, top: 1920 - y, height: ROW, display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: AV[(i * 5) % AV.length], flexShrink: 0 }} />
        <div>
          <div style={{ font: "600 36px var(--ui)", color: DC.name }}>{NAMES[(i * 7) % NAMES.length]} <span style={{ font: "500 26px var(--ui)", color: DC.time }}>Today at 21:{String(4 + (i % 50)).padStart(2, "0")}</span></div>
          <div style={{ font: "500 36px var(--ui)", color: DC.text }}>{LINES[(i * 3) % LINES.length]}</div>
        </div>
      </div>,
    );
  }
  return <AbsoluteFill style={{ background: DC.chat, overflow: "hidden" }}>{rows}</AbsoluteFill>;
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const k = 1 + 0.06 * hits(t, [T.hook, T.hook2], 0.3);
  const stop = t >= T.stop;
  const up = siteEase(prog(t, T.stop, 0.25));
  const sh = shake(t, 14 * hits(t, [T.hook, T.stop], 0.3));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(2.5px)", transform: `scale(${1.08 + 0.04 * prog(t, 0, 3)})` }}><ChatFlood t={t} freeze={T.stop} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #0b0e1488 0%, #050608cc 85%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 45% at 50% 100%, #ff443255, transparent 70%), radial-gradient(ellipse 70% 30% at 50% 0%, #ff443222, transparent 70%)" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", backgroundPosition: `0 ${(t * 60) % 6}px`, opacity: 0.5 }} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y - 170 * up}px)` }}>
        <div className="fs-head" style={{ position: "absolute", left: 50, width: 980, top: 400, textAlign: "center", fontSize: 128, lineHeight: 0.95,
          textShadow: `${rgb(3 + 10 * hit(t, T.hook, 0.35))}, 0 10px 40px #000c` }}>
          Struggling to find<br />your <span style={{ color: "var(--red-hi)" }}>stack</span> on
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", transform: `scale(${k})` }}>
          <R6Logo height={150} variant="rainbow6" />
        </div>
      </AbsoluteFill>
      {stop ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", zIndex: 5 }}>
            <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "8px solid var(--red-hi)", padding: "8px 40px",
              transform: `rotate(-3deg) scale(${lerp(1.8, 1, backOut(prog(t, T.stop, 0.22), 1.3))})`, opacity: prog(t, T.stop, 0.06), boxShadow: "0 20px 60px #000c" }}>
              <span className="fs-head" style={{ fontSize: 112 }}>Stop scrolling LFG.</span>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}><FiveSlots t={t} at={T.stop + 0.1} /></div>
        </>
      ) : null}
      <HudCorners />
    </AbsoluteFill>
  );
};

const FiveSlots: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const C = 150, G = 16;
  const blink = 0.5 + 0.5 * Math.abs(Math.sin(t * 8));
  return (
    <div style={{ display: "flex", gap: G, justifyContent: "center" }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const pop = backOut(prog(t, at + i * 0.05, 0.22), 1.8);
        const last = i === 4;
        return (
          <div key={i} style={{ width: C, height: C, display: "grid", placeItems: "center", transform: `scale(${pop})`, opacity: clamp01(pop * 2),
            background: last ? "#ff44321a" : "var(--fg)", border: last ? "5px dashed var(--red-hi)" : "none", borderBottom: last ? undefined : "9px solid #9aa3ad" }}>
            {last ? <span className="fs-head" style={{ fontSize: 110, color: "var(--red-hi)", opacity: blink }}>?</span> : (
              <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="#1a1d22" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const HudCorners: React.FC = () => {
  const L = 70, W = 6, I = 44, col = "#ff4432cc";
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
      {c({ left: I, top: 200, borderLeft: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ right: I, top: 200, borderRight: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ left: I, top: 1560, borderLeft: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      {c({ right: I, top: 1560, borderRight: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
    </AbsoluteFill>
  );
};

/* Stacco glitch: fette orizzontali spostate, sdoppiamento RGB, lampo */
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

/* ------------------------------------------------------------------ 2 · il sito: didascalia dei vantaggi */
type Cap = { at: number; until: number; a: string; b?: string; green?: boolean };
const CAPS: Cap[] = [
  { at: T.board, until: T.rank, a: "Every squad.", b: "One board." },
  { at: T.rank, until: T.spec, a: "See their", b: "rank first." },
  { at: T.spec, until: T.filter, a: "Mic. Language.", b: "Platform. Upfront." },
  { at: T.filter, until: T.code, a: "Only squads", b: "that fit you." },
  { at: T.code, until: T.drop, a: "Copy. Join.", b: "Play.", green: true },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.at && t < x.until);
  if (!c) return null;
  const p = backOut(prog(t, c.at, 0.24), 1.4);
  const k = 1 + 0.05 * hit(t, c.at, 0.3);
  return (
    <div key={c.at} style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, zIndex: 30,
      transform: `scale(${k})` }}>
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

/* Bacheca vera in una finestra (x 0..1080, y WIN_TOP..WIN_BOT), sito scalato 2x */
const WIN_TOP = 470, WIN_BOT = 1920, SK = 2;
const PS5_LOBBIES: Lobby[] = [
  { id: "p1", name: "Night Owls", access: "aperta", platform: "ps5", needed: 1, style: "Competitive", lang: "English", mic: true, ranks: ["oro", "platino", "smeraldo"], secondsLeft: 540, code: "K7M2XP" },
  LOBBIES[1],
  { id: "p3", name: "Thatcher Fans", access: "aperta", platform: "ps5", needed: 2, style: "Relaxed", lang: "German", mic: false, ranks: ["argento", "oro"], secondsLeft: 402, code: "TH4TCH" },
  { id: "p4", name: "Kapkan Club", access: "aperta", platform: "ps5", needed: 1, style: "Competitive", lang: "Italian", mic: true, ranks: ["platino", "smeraldo", "diamante"], secondsLeft: 318, code: "KPK4N1" },
];
const ALL = [LOBBIES[2], LOBBIES[0], PS5_LOBBIES[0], LOBBIES[3], LOBBIES[4], LOBBIES[6], LOBBIES[5], LOBBIES[7]];

const BoardWin: React.FC<{ t: number; mode: "all" | "filter" }> = ({ t, mode }) => {
  const filtered = mode === "filter" && t >= T.tapPs5 + 0.06;
  const list = filtered ? PS5_LOBBIES : ALL;
  const since = filtered ? t - (T.tapPs5 + 0.06) : t - T.board;
  // "all": la bacheca scorre verso le lobby; "filter": parte dai filtri
  const scroll = mode === "all" ? lerp(230, 560, easeOut(prog(t, T.board, T.rank - T.board))) : 172;
  return (
    <div style={{ position: "absolute", left: 0, top: WIN_TOP, width: 1080, height: WIN_BOT - WIN_TOP, overflow: "hidden" }}>
      <SiteScreen page="board" k={SK} scroll={scroll} style={{ height: (WIN_BOT - WIN_TOP) / SK }}>
        <Board lobbies={list} platform={filtered ? "ps5" : ""} renderCard={(l, i) => {
          const a = mode === "all" ? 0.09 * i : 0.06 * i;
          const p = siteEase(clamp01((since - a) / 0.3));
          return <LobbyCard key={l.id + (filtered ? "f" : "")} l={l} secondsLeft={l.secondsLeft - Math.max(0, t - T.board)}
            style={{ transform: `translateY(${(1 - p) * 90}px) scale(${lerp(0.94, 1, p)})`, opacity: p }} />;
        }} />
      </SiteScreen>
    </div>
  );
};

/* Card in primo piano, con lo stesso markup di LobbyCard e i punti da accendere */
const FOCUS: Lobby = PS5_LOBBIES[0];
const FocusCard: React.FC<{ t: number; rankOn: number[]; specOn: number[]; reveal: boolean; copied: boolean; joined: number }> = ({ t, rankOn, specOn, reveal, copied, joined }) => {
  const l = FOCUS;
  const hl = (on: number): React.CSSProperties => ({ outline: on > 0 ? `2px solid var(--red-hi)` : "none", outlineOffset: 2, background: on > 0 ? "#ff443233" : undefined,
    transform: `scale(${1 + 0.18 * on})`, display: "inline-flex", transition: "none" });
  const dimR = (i: number) => (rankOn.some((x) => x > 0) ? (rankOn[i] > 0 ? 1 : 0.35) : 1);
  const ranks: Rank[] = l.ranks;
  const isJoined = joined > 0;
  return (
    <article className="lobby-card is-new" style={{ outline: `2px solid ${isJoined ? "var(--green)" : "var(--red-hi)"}`, boxShadow: `0 0 ${24 + 40 * hit(t, T.join, 0.6)}px ${isJoined ? "#3ddc8488" : "#ff443266"}` }}>
      <div className="card-top">
        <div>
          <h3 className="card-name">{l.name}</h3>
          <div className="card-sub">
            <i className="open-dot" /><span>Open</span><span aria-hidden>|</span>
            <span style={{ ...hl(specOn[2] ?? 0), alignItems: "center", gap: 4, transformOrigin: "left center" }}><IGamepad size={14} /><span>{PLAT_EN[l.platform as Platform]}</span></span>
          </div>
        </div>
        <div className="card-top-right">
          <span className="new-label">New</span>
          <span className="group-count" style={{ color: isJoined ? "var(--green)" : undefined, transform: `scale(${isJoined ? 0.8 + 0.2 * backOut(prog(t, T.join, 0.3), 2) : 1})` }}><GroupIcon />{isJoined ? 5 : 4}/5</span>
        </div>
      </div>
      <div className="card-body">
        <div className="slots">
          {[0, 1, 2, 3, 4].map((n) => {
            const last = n === 4, full = !last || isJoined;
            return (
              <div key={n} className={`slot-cell ${full ? "full" : ""}`}
                style={last && isJoined ? { background: "var(--green)", transform: `scale(${0.7 + 0.3 * backOut(prog(t, T.join, 0.3), 2)})`, boxShadow: `0 0 ${24 * hit(t, T.join, 0.6) + 4}px #3ddc84` } : undefined}>
                <span className="slot-avatar" style={last && isJoined ? { color: "var(--accepted-fg)" } : undefined}>{full && <IUser sw={2.5} />}</span>
              </div>
            );
          })}
        </div>
        <div className="spec">
          <span>{l.style}</span>
          <span style={{ ...hl(specOn[1] ?? 0), transformOrigin: "center" }}>{l.lang}</span>
          <span style={{ ...hl(specOn[0] ?? 0), transformOrigin: "center" }}>{l.mic ? "Mic required" : "Mic optional"}</span>
        </div>
        <div className="ranks">
          {ranks.map((r, i) => (
            <span key={r} className="rank-label" style={{ opacity: dimR(i), transform: `scale(${1 + 0.2 * (rankOn[i] ?? 0)})`, transformOrigin: "left center" }}>
              <RankIcon rank={r} size={26} />{RANK_EN[r]}
            </span>
          ))}
        </div>
      </div>
      <div className="card-foot" style={{ justifyContent: "flex-end" }}>
        {!reveal ? <MainButton>Show code</MainButton> : (
          <div className="code-reveal">
            <div className="code-plate" style={{ transform: `scale(${1 + 0.06 * hit(t, T.code + 0.14, 0.3)})`, transformOrigin: "left center" }}>
              <b>{l.code}</b>
              <button className={`button-base button-copy ${copied ? "copied" : ""}`}><span className="fade-swap">{copied ? "Copied" : "Copy"}</span></button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

/* Richiami grandi sotto la card: le icone dei gradi, poi le tre voci */
const RankCallout: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", gap: 56 }}>
    {FOCUS.ranks.map((r, i) => {
      const at = T.ranks[i];
      const on = t >= at;
      const p = backOut(prog(t, at, 0.26), 1.8);
      return (
        <div key={r} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: on ? 1 : 0.18, transform: `scale(${on ? lerp(0.5, 1, p) : 0.8})` }}>
          <div className="fs-site" style={{ background: "none", padding: 0, minHeight: 0, display: "block", filter: on ? `drop-shadow(0 0 ${30 * hit(t, at, 0.5) + 8}px #ffffff66)` : "grayscale(1)" }}>
            <RankIcon rank={r} size={170} />
          </div>
          <span className="fs-head" style={{ fontSize: 60 }}>{RANK_EN[r]}</span>
        </div>
      );
    })}
  </div>
);
const SPEC_BIG = [
  { label: "Mic required", icon: <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg> },
  { label: "English", icon: <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3" /></svg> },
  { label: "PS5 only", icon: <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" x2="10" y1="11" y2="11" /><line x1="8" x2="8" y1="9" y2="13" /><line x1="15" x2="15.01" y1="12" y2="12" /><line x1="18" x2="18.01" y1="10" y2="10" /><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z" /></svg> },
];
const SpecCallout: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    {SPEC_BIG.map((s, i) => {
      const at = T.specs[i];
      const on = t >= at;
      const p = backOut(prog(t, at, 0.24), 1.6);
      return (
        <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 22, height: 104, padding: "0 34px", minWidth: 600, justifyContent: "center",
          background: on ? "var(--fg)" : "#ffffff14", color: on ? "var(--plate-fg)" : "#ffffff55", borderBottom: `7px solid ${on ? "var(--red-hi)" : "transparent"}`,
          transform: `translateX(${on ? (1 - p) * (i % 2 ? 160 : -160) : 0}px) scale(${on ? 1 + 0.06 * hit(t, at, 0.3) : 0.94})` }}>
          {s.icon}<span className="fs-head" style={{ fontSize: 76 }}>{s.label}</span>
        </div>
      );
    })}
  </div>
);

const Focus: React.FC<{ t: number }> = ({ t }) => {
  const scene = t < T.spec ? "rank" : t < T.filter ? "spec" : "code";
  const enter = scene === "code" ? siteEase(prog(t, T.code - 0.04, 0.3)) : siteEase(prog(t, T.rank - 0.04, 0.3));
  const rankOn = T.ranks.map((a) => (scene === "rank" && t >= a ? 0.4 + 0.6 * hit(t, a, 0.35) : 0));
  const specOn = T.specs.map((a) => (scene === "spec" && t >= a ? 0.4 + 0.6 * hit(t, a, 0.35) : 0));
  const kk = 2.15 * lerp(1.06, 1, enter) * (1 + 0.025 * hits(t, [...T.ranks, ...T.specs, T.copy, T.join], 0.25));
  const sh = shake(t, 10 * hit(t, T.join, 0.3));
  return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <div className="fs-site" style={{ position: "absolute", left: 540, top: 500, width: 440, padding: 0, background: "none", display: "block", minHeight: 0,
        transform: `translateX(-50%) scale(${kk})`, transformOrigin: "top center", opacity: clamp01(enter * 2) }}>
        <FocusCard t={t} rankOn={rankOn} specOn={specOn} reveal={scene === "code" && t >= T.code + 0.14} copied={t >= T.copy + 0.08} joined={t >= T.join ? 1 : 0} />
      </div>
      {scene === "rank" ? <RankCallout t={t} /> : null}
      {scene === "spec" ? <SpecCallout t={t} /> : null}
      {scene === "code" ? <><Tap t={t} at={T.code + 0.04} x={210} y={996} /><Tap t={t} at={T.copy} x={380} y={985} /></> : null}
      {scene === "code" && t >= T.join && t < T.drop ? (
        <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", fontSize: 220, color: "var(--green)",
          transform: `scale(${lerp(1.7, 1, backOut(prog(t, T.join, 0.25), 1.4))})`, opacity: prog(t, T.join, 0.06), textShadow: "0 0 60px #3ddc8466" }}>5/5</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3 · drop */
const DropWords: React.FC<{ t: number }> = ({ t }) => {
  const words = ["No spam.", "No DMs.", "Free."];
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", paddingBottom: 120, zIndex: 20 }}>
      {words.map((w, i) => {
        const at = T.w[i];
        const s: React.CSSProperties = { fontSize: 240, lineHeight: 0.96, color: i === 2 ? "var(--green)" : "var(--fg)" };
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
          opacity: Math.min(1, lineP * 1.6), transform: `translateY(${(1 - lineP) * 60}px)` }}>Find your <span className="fs-red">stack.</span></div>
      ) : null}
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1080, display: "flex", justifyContent: "center", zIndex: 21 }}>
          <div className="fs-site" style={{ padding: 0, background: "none", display: "block", minHeight: 0, opacity: prog(t, T.url, 0.08),
            transform: `scale(${3 * (0.85 + 0.15 * urlP) * (1 + 0.04 * hits(t, [BT[35], BT[36], BT[37]], 0.3))})`, transformOrigin: "center top" }}>
            <MainButton>fivestack.eu</MainButton>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const V2: React.FC = () => {
  const t = useTime();
  const inSite = t >= T.glitch - 0.02;
  const boardMode: "all" | "filter" | null = t < T.rank ? "all" : t >= T.filter && t < T.code ? "filter" : null;
  const dropDim = siteEase(prog(t, T.drop - 0.02, 0.12));
  const sh = shake(t, 22 * hits(t, T.w, 0.35));
  const siteK = 1 + 0.02 * hits(t, [T.board, T.rank, T.spec, T.filter, T.code], 0.3);
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music/ads-v2-cut.wav")} />

      {!inSite ? <Hook t={t} /> : null}

      {inSite && t < T.outro + 0.3 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${1.14 - 0.06 * prog(t, T.glitch, 8)})` }}><FacilityBg /></AbsoluteFill>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 100%, #ff443240, transparent 70%), linear-gradient(180deg, #0a0c10cc, #0a0c1066 40%, #0a0c10dd)" }} />
          <AbsoluteFill style={{ transform: `scale(${siteK})`, opacity: 1 - 0.7 * dropDim }}>
            {boardMode ? <BoardWin t={t} mode={boardMode} /> : null}
            {boardMode === "filter" ? <Tap t={t} at={T.tapPs5} x={TAP_PS5.x} y={TAP_PS5.y} /> : null}
            {!boardMode || t >= T.drop ? <Focus t={t} /> : null}
          </AbsoluteFill>
          {t < T.drop ? <Caption t={t} /> : null}
          {t >= T.drop ? <DropWords t={t} /> : null}
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, #00000033 0 2px, transparent 2px 6px)", opacity: 0.35, pointerEvents: "none" }} />
        </AbsoluteFill>
      ) : null}

      {t >= T.outro ? <Outro t={t} /> : null}

      <Glitch t={t} at={T.glitch} />
      <FlashAt t={t} at={T.glitch} max={0.55} d={0.2} />
      <FlashAt t={t} at={T.stop} max={0.3} color="var(--red-hi)" />
      <FlashAt t={t} at={T.join} max={0.3} color="var(--green)" />
      <FlashAt t={t} at={T.drop} max={0.6} d={0.3} />
      <FlashAt t={t} at={T.fill} max={0.45} color="var(--red-hi)" />
      <Grain />
    </AbsoluteFill>
  );
};

/* Posizione del segmento "PS5" nella striscia dei filtri (px del video), misurata sul fotogramma */
const TAP_PS5 = { x: 880, y: 682 };
