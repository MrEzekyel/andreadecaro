/* E05 · MOFU «Stack School 02» · "Your LFG post is why nobody joins" (30 s, taglio "control").
   Identità MOFU approvata (come E02): sfondo facility del sito scurito, barre gialle di avviso con "!", celle in stile bacheca,
   ✓ su riquadro giallo e segni rossi, etichetta gialla "STACK SCHOOL 02".
   Contenuto citato fedele all'originale (regola del 10/12):
   - Discord mobile, tema scuro "Ash" (stessa ricostruzione di E01/E02: avatar Clyde, gg sans → Figtree, #313338 ecc.),
     con le icone dei gradi del sito usate come emoji personalizzate del server;
   - il modulo vero di Five Stack (markup .fs-site di src/site/Views.tsx), passi Slots → Platform → Ranks → How you play.
   Annotazioni "a mano" in rosso con Permanent Marker (Apache 2.0, public/episodes/E05).
   Aggancio leggibile dal fotogramma 0 (regola del 16/12): niente dissolvenza dal nero.
   Tutti i colpi sono sui battiti di FUNNEL_MUSIC.mofu; la regola 04 cade sul "lift" a 18.0 s. Fonti in public/episodes/E05/SOURCES.md. */
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeIn, easeOut, hit, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";
import { BrandSymbol as SiteSymbol, IMonitor, RankIcon, Rank, WizardBar } from "../site/Site";
import { Wizard, WizardState } from "../site/Views";

const MUS = FUNNEL_MUSIC.mofu;
const BT = MUS.beats;
export const E05_SECONDS = MUS.dur; // 30 s

/* Permanent Marker per le annotazioni a mano */
const fontWait = delayRender("e05-marker");
new FontFace("Permanent Marker", `url(${staticFile("episodes/E05/permanent-marker-latin-400-normal.woff2")})`).load()
  .then((f) => { document.fonts.add(f); continueRender(fontWait); })
  .catch(() => continueRender(fontWait));
const MARKER = "'Permanent Marker', 'Segoe Print', cursive";

/* ------------------------------------------------------------------ tempi (tutti su battiti) */
const RULE0 = [11, 18, 25, 32]; // 6.20 · 10.15 · 14.10 · 18.04 (lift)
const R = RULE0.map((i) => ({
  s: BT[i],          // barra gialla
  chip: BT[i + 1],   // il chip entra
  why: BT[i + 2],    // il perché
  extra: BT[i + 3],  // dettaglio (gradi uno a uno ecc.)
  fly: BT[i + 5],    // il chip vola nell'annuncio
  land: BT[i + 5] + 0.42,
  out: BT[i + 6],    // escono barra e perché
  end: BT[i + 7],
}));
export const T = {
  r6: BT[1],            // 0.58 logo Rainbow 6
  before: BT[4],        // 2.30 "BEFORE": l'annuncio vago in grande
  circle: BT[5],        // 2.83 cerchio a mano
  ann: [BT[6], BT[7], BT[8], BT[9]], // platform? rank? language? mic?
  vague: BT[10],        // 5.64 timbro + lista da spuntare
  split: BT[39],        // 21.99 prima e dopo affiancati
  scrolled: BT[41],     // 23.10
  filled: BT[43],       // 24.22
  site: BT[45],         // 25.36 "Five Stack asks you exactly these."
  steps: [BT[45], BT[46], BT[47], BT[48]],
  outro: BT[49],        // 27.61
  fill: BT[50],         // 28.17 la 5a barra si riempie
  url: BT[51],          // 28.75
};

/* ------------------------------------------------------------------ geometria (verticale 1080x1920)
   Zone sicure: niente testo importante sopra y=220, sotto y=1500, a destra di x=940. */
const L = 60, RGT = 940, CW = RGT - L;

/* ------------------------------------------------------------------ Discord (mobile, tema "Ash") */
const DC = {
  chat: "#313338", top: "#2b2d31", input: "#383a40", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", icon: "#b5bac1", muted: "#80848e",
  blurple: "#5865f2", red: "#f23f43", green: "#23a55a",
};
const AV = ["#5865f2", "#757e8a", "#3ba55c", "#faa61a", "#ed4245", "#eb459e"];
const ROLE = ["#f2f3f5", "#3498db", "#2ecc71", "#e91e63", "#f1c40f", "#f2f3f5", "#9b59b6", "#1abc9c", "#e67e22"];
// Logo Clyde (Simple Icons, CC0; public/episodes/E05/discord.svg)
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";

const DAvatar: React.FC<{ color: string; size?: number }> = ({ color, size = 34 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={CLYDE} fill="#fff" /></svg>
  </div>
);
const DIcon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 22, color = DC.icon, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>
);
const DI = {
  hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17",
  menu: "M4 6h16M4 12h16M4 18h16",
  plus: "M12 5v14M5 12h14",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  send: "M4 12 20 4l-4 16-4-6-8-2Z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01",
};
const DHeader: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 50, background: DC.top, borderBottom: "1px solid #1f2023", display: "flex", alignItems: "center", gap: 7, padding: "0 12px", zIndex: 5 }}>
    <DIcon d={DI.menu} size={22} />
    <DIcon d={DI.hash} size={20} color={DC.muted} />
    <span style={{ font: "700 18px var(--ui)", color: DC.name, whiteSpace: "nowrap" }}>{title}</span>
    <span style={{ flex: 1 }} />
    {right ?? <DIcon d={DI.people} size={22} />}
  </div>
);
const DInputBar: React.FC<{ ph: string }> = ({ ph }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, background: DC.chat, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", zIndex: 5 }}>
    <div style={{ width: 34, height: 34, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><DIcon d={DI.plus} size={18} /></div>
    <div style={{ flex: 1, height: 36, borderRadius: 18, background: DC.input, display: "flex", alignItems: "center", padding: "0 14px" }}>
      <span style={{ font: "500 14px var(--ui)", color: DC.time, whiteSpace: "nowrap", overflow: "hidden" }}>{ph}</span>
    </div>
  </div>
);

/* Emoji personalizzata del server: le icone dei gradi del sito */
const Emo: React.FC<{ r: Rank; size?: number }> = ({ r, size = 20 }) => (
  <span style={{ display: "inline-block", width: size, height: size, verticalAlign: "-4px", margin: "0 2px" }}><RankIcon rank={r} size={size} /></span>
);

/* Messaggio "completo" che si compone regola dopo regola */
const AFTER_SEG: React.ReactNode[] = [
  <>LF1 · PC</>,
  <> · <Emo r="oro" />Gold–<Emo r="smeraldo" />Emerald</>,
  <> · EN</>,
  <> · Mic · Competitive</>,
];
const AfterText: React.FC<{ upto: number; hl?: number; hlA?: number }> = ({ upto, hl = -1, hlA = 0 }) => (
  <>
    {AFTER_SEG.slice(0, upto).map((s, i) => (
      <span key={i} style={i === hl && hlA > 0 ? { background: `rgba(250, 204, 21, ${0.45 * hlA})`, boxShadow: `0 3px 0 rgba(250, 204, 21, ${hlA})` } : undefined}>{s}</span>
    ))}
  </>
);
const VAGUE = "LF1 ranked dm";

type DMsg = { at: number; name: string; text: React.ReactNode; time: string; me?: boolean; c?: number; lines?: number };
const ROW_H = (m: DMsg) => 36 + 21 * (m.lines ?? 1) + 2;
const DRow: React.FC<{ m: DMsg; y: number; o: number }> = ({ m, y, o }) => {
  const k = m.c ?? 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: ROW_H(m), opacity: o, display: "flex", gap: 10, padding: "8px 10px 0 12px" }}>
      <DAvatar color={m.me ? DC.blurple : AV[(k * 5 + 1) % AV.length]} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ font: "600 16px var(--ui)", color: m.me ? DC.name : ROLE[k % ROLE.length], whiteSpace: "nowrap" }}>{m.name}</span>
          <span style={{ font: "500 11px var(--ui)", color: DC.time, whiteSpace: "nowrap" }}>{m.time}</span>
        </div>
        <div style={{ font: "500 16px/21px var(--ui)", color: DC.text, ...(m.lines && m.lines > 1 ? {} : { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }) }}>{m.text}</div>
      </div>
    </div>
  );
};
/* Pila di messaggi dal basso: chi arriva dopo spinge in su */
const stack = (items: DMsg[], lt: number, bottom: number) => {
  const ys: number[] = new Array(items.length);
  let above = 0;
  for (let i = items.length - 1; i >= 0; i--) {
    const a = items[i].at < 0 ? 1 : siteEase(prog(lt, items[i].at, 0.12));
    ys[i] = bottom - ROW_H(items[i]) - above + (1 - a) * 18;
    above += ROW_H(items[i]) * a;
  }
  return ys;
};
/* Mirino giallo sul "tuo" messaggio */
const Track: React.FC<{ y: number; h: number; o: number; label?: string; color?: string; fg?: string }> = ({ y, h, o, label, color = "var(--yellow)", fg = "var(--notice-fg)" }) => {
  const Lc = 18, W = 4;
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: Lc, height: Lc, ...s }} />;
  return (
    <div style={{ position: "absolute", left: 4, right: 4, top: y - 2, height: h + 4, opacity: o, zIndex: 6, pointerEvents: "none" }}>
      {c({ left: 0, top: 0, borderLeft: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ right: 0, top: 0, borderRight: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ left: 0, bottom: 0, borderLeft: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
      {c({ right: 0, bottom: 0, borderRight: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
      {label ? <div style={{ position: "absolute", right: 0, top: -2, background: color, padding: "0 7px", height: 26, display: "flex", alignItems: "center" }}>
        <span className="fs-head" style={{ fontSize: 24, color: fg }}>{label}</span></div> : null}
    </div>
  );
};
const Channel: React.FC<{ lt: number; msgs: DMsg[]; h: number; label?: (lt: number) => string; trackColor?: string; trackFg?: string }> = ({ lt, msgs, h, label, trackColor, trackFg }) => {
  const ys = stack(msgs, lt, h - 56);
  return (
    <AbsoluteFill style={{ background: DC.chat }}>
      {msgs.map((m, i) => (m.at < 0 || lt >= m.at) && ys[i] > -90 ? <DRow key={i} m={m} y={ys[i]} o={m.at < 0 ? 1 : clamp01(prog(lt, m.at, 0.06))} /> : null)}
      {msgs.map((m, i) => (m.me && (m.at < 0 || lt >= m.at) && ys[i] > 30 ? <Track key={"k" + i} y={ys[i]} h={ROW_H(m)} o={1} label={label?.(lt)} color={trackColor} fg={trackFg} /> : null))}
      <DHeader title="lfg-ranked" />
      <DInputBar ph="Message #lfg-ranked" />
    </AbsoluteFill>
  );
};

const NAMES = ["nightowl", "zeroping", "kraken77", "vex", "m4rco", "deadzone", "lowkey", "byte", "Hollow", "spinx", "tilted", "Nova", "pixel", "drift", "ghostkey", "r3d", "Sami", "luca_ita", "thermite.", "frostbite"];
const LINES = ["LF2 champ only", "need 1 gold eu", "anyone??", "+1", "LF1 plat no mic ok", "who's on", "need diamond entry", "LF3 chill",
  "1 more emerald", "inv pls", "LF1 crossplay", "LF1 NOW", "ranked?", "anyone EU west?", "LF4 unranked", "cerco 1 ps5 ita"];

/* Aggancio: il tuo annuncio vago sale e nessuno risponde */
const HOOK_MSGS: DMsg[] = [
  { at: -1, name: "Hollow", text: "anyone eu?", time: "21:01", c: 8 },
  { at: -1, name: "You", text: VAGUE, time: "21:02", me: true },
  { at: 0.12, name: "zeroping", text: "LF2 champ only", time: "21:03", c: 1 },
  { at: 0.75, name: "luca_ita", text: "cerco 1 ps5 ita", time: "21:03", c: 17 },
  { at: 1.4, name: "kraken77", text: "need 1 gold eu", time: "21:04", c: 2 },
  { at: 2.05, name: "Nova", text: "anyone??", time: "21:04", c: 11 },
];
/* Prima e dopo affiancati */
const SPLIT_BEFORE: DMsg[] = (() => {
  const out: DMsg[] = [
    { at: -1, name: "vex", text: "LF3 chill", time: "21:02", c: 3 },
    { at: -1, name: "You", text: VAGUE, time: "21:04", me: true },
  ];
  let a = 0.3, k = 0;
  while (a < 1.3) {
    out.push({ at: a, name: NAMES[(k * 3 + 5) % NAMES.length], text: LINES[(k * 5 + 2) % LINES.length], time: "21:05", c: k + 4 });
    a += lerp(0.17, 0.07, clamp01((a - 0.3) / 1));
    k++;
  }
  return out;
})();
/* il "dopo" è l'annuncio vero del bot (LobbyShot, più sotto) */

/* ------------------------------------------------------------------ pezzi comuni MOFU */
const SchoolBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ transform: `scale(${1.03 + 0.04 * (t / E05_SECONDS)})` }}><FacilityBg /></AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10c4, #0a0c1070 45%, #0a0c10d8)" }} />
  </AbsoluteFill>
);
const Grain: React.FC<{ o?: number }> = ({ o = 0.4 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
);
const AlertGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
  </svg>
);
const SeriesTag: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = backOut(prog(t, at, 0.3), 1.4);
  return (
    <div style={{ position: "absolute", left: L, top: 232, display: "flex", alignItems: "stretch", height: 74, zIndex: 30, transform: `translateX(${(1 - p) * -700}px)` }}>
      <div style={{ background: "var(--yellow)", borderBottom: "6px solid var(--warn)", display: "flex", alignItems: "center", padding: "0 24px" }}>
        <span className="fs-head" style={{ fontSize: 46, color: "var(--notice-fg)" }}>Stack School</span>
      </div>
      <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 20px" }}>
        <span className="fs-head" style={{ fontSize: 46, color: "var(--yellow)" }}>02</span>
      </div>
    </div>
  );
};
const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.25 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};
/* Etichetta "BEFORE" / "AFTER" */
const Tag: React.FC<{ kind: "before" | "after"; size?: number; style?: React.CSSProperties }> = ({ kind, size = 52, style }) => {
  const b = kind === "before";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "6px 20px", background: b ? "var(--row)" : "var(--yellow)",
      border: `2px solid ${b ? "var(--red-hi)" : "var(--yellow)"}`, borderBottom: `${Math.round(size / 8)}px solid ${b ? "var(--red-hi)" : "var(--warn)"}`, ...style }}>
      <span className="fs-head" style={{ fontSize: size, color: b ? "var(--red-hi)" : "var(--notice-fg)" }}>{b ? "Before" : "After"}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ annotazioni a mano */
/* Anello a mano libera intorno al testo (un giro e un po', leggermente storto) */
const loopPath = (cx: number, cy: number, rx: number, ry: number) => {
  const pts: string[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const a = lerp(-Math.PI * 1.08, Math.PI * 1.02, i / n);
    const w = 1 + 0.05 * Math.sin(i * 0.9) + 0.06 * (i / n);
    const x = cx + Math.cos(a) * rx * w;
    const y = cy + Math.sin(a) * ry * w - 6 * (i / n);
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};
type Ann = { label: string; lx: number; ly: number; path: string; head: string; anchor: "start" | "end" };
const Annotation: React.FC<{ t: number; at: number; a: Ann }> = ({ t, at, a }) => {
  if (t < at) return null;
  const pl = siteEase(prog(t, at, 0.28));
  const ph = siteEase(prog(t, at + 0.24, 0.1));
  const pt = backOut(prog(t, at + 0.05, 0.25), 1.6);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, zIndex: 18, overflow: "visible", filter: "drop-shadow(0 3px 6px #000a)" }}>
        <path d={a.path} pathLength={1} fill="none" stroke="var(--red-hi)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - pl} />
        <path d={a.head} pathLength={1} fill="none" stroke="var(--red-hi)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - ph} />
      </svg>
      <div style={{ position: "absolute", left: a.anchor === "start" ? a.lx : undefined, right: a.anchor === "end" ? 1080 - a.lx : undefined, top: a.ly, zIndex: 19,
        font: `400 84px/1 ${MARKER}`, color: "var(--red-hi)", whiteSpace: "nowrap", transform: `rotate(${a.anchor === "start" ? -5 : 4}deg) scale(${pt})`,
        transformOrigin: a.anchor === "start" ? "left center" : "right center", textShadow: "0 4px 14px #000c" }}>{a.label}</div>
    </>
  );
};

/* ------------------------------------------------------------------ aggancio (0 → 2.3 s) */
const HOOK_PANEL = { x: L, y: 900, w: CW, h: 580, k: 1.6 };
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const out = siteEase(prog(t, T.before - 0.05, 0.35));
  if (out >= 1) return null;
  const push = 1 + 0.012 * t; // il titolo è già lì al fotogramma 0 e si muove appena
  const r6p = backOut(prog(t, T.r6, 0.3), 1.6);
  const P = HOOK_PANEL;
  const lt = t;
  return (
    <>
      <div className="fs-head" style={{ position: "absolute", left: L, width: CW, top: 345, fontSize: 142, lineHeight: 0.92, color: "var(--fg)", zIndex: 15,
        transform: `translateY(${-out * 160}px) scale(${push})`, transformOrigin: "left top", opacity: 1 - out, textShadow: "0 8px 30px #000c" }}>
        Your LFG post<br />is why <span style={{ color: "var(--yellow)" }}>nobody</span><br /><span style={{ color: "var(--yellow)" }}>joins.</span>
      </div>
      {t >= T.r6 ? (
        <div style={{ position: "absolute", left: L, top: 770, zIndex: 15, opacity: Math.min(1, prog(t, T.r6, 0.1)) * (1 - out),
          transform: `translateY(${-out * 160}px) scale(${0.8 + 0.2 * r6p})`, transformOrigin: "left center" }}>
          <R6Logo height={88} variant="rainbow6" />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, zIndex: 12, overflow: "hidden", border: "2px solid var(--line-2)", boxShadow: "0 18px 50px #000b",
        opacity: 1 - out, transform: `translateY(${out * 80}px) scale(${1 - 0.06 * out})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: P.w / P.k, height: P.h / P.k, transform: `scale(${P.k})`, transformOrigin: "0 0" }}>
          <Channel lt={lt} msgs={HOOK_MSGS} h={P.h / P.k} label={(x) => (x < 0.9 ? "Your post" : "0 replies")} />
        </div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ BEFORE (2.3 → 6.2 s): l'annuncio vago in grande */
const BIG = { x: L, y: 600, w: CW, k: 2.93 }; // finestra Discord ingrandita (300 dp di larghezza)
const BIG_H = 118; // dp
// coordinate a schermo del testo "LF1 ranked dm" (verificate sui fotogrammi)
const TX0 = BIG.x + 62 * BIG.k, TY = BIG.y + 95 * BIG.k;
const ANN: Ann[] = [
  { label: "platform?", lx: 70, ly: 455, anchor: "start", path: "M210 560 C 215 660, 240 790, 262 848", head: "M236 826 L262 852 L276 818" },
  { label: "rank?", lx: 930, ly: 455, anchor: "end", path: "M800 560 C 720 660, 520 780, 420 846", head: "M452 844 L418 850 L428 818" },
  { label: "language?", lx: 70, ly: 1010, anchor: "start", path: "M240 1000 C 250 970, 300 940, 330 915", head: "M300 912 L332 912 L326 944" },
  { label: "mic?", lx: 930, ly: 1010, anchor: "end", path: "M760 1000 C 720 970, 640 935, 560 915", head: "M590 902 L556 914 L582 940" },
];
const Before: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.before - 0.05) return null;
  const ex = siteEase(prog(t, R[0].s - 0.1, 0.35));
  if (ex >= 1) return null;
  const p = backOut(prog(t, T.before, 0.35), 1.3);
  const tagP = siteEase(prog(t, T.before + 0.08, 0.25));
  const circle = siteEase(prog(t, T.circle, 0.4));
  const vague = backOut(prog(t, T.vague, 0.22), 1.3);
  const shakeK = hit(t, T.vague, 0.3);
  const msg: DMsg = { at: -1, name: "You", text: VAGUE, time: "Today at 21:04", me: true };
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, transform: `translateY(${-ex * 60}px)` }}>
      <div style={{ position: "absolute", left: L, top: 345, zIndex: 14, opacity: tagP, transform: `translateX(${(1 - tagP) * -80}px)` }}><Tag kind="before" size={64} /></div>
      <div style={{ position: "absolute", left: BIG.x, top: BIG.y, width: BIG.w, height: BIG_H * BIG.k, zIndex: 12, overflow: "hidden", border: "2px solid var(--line-2)",
        boxShadow: "0 24px 70px #000c", opacity: Math.min(1, prog(t, T.before, 0.12)), transform: `scale(${lerp(0.55, 1, p)}) translateX(${shake(t, 8 * shakeK).x}px)`, transformOrigin: "center 70%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: BIG.w / BIG.k, height: BIG_H, transform: `scale(${BIG.k})`, transformOrigin: "0 0", background: DC.chat }}>
          <DHeader title="lfg-ranked" />
          <DRow m={msg} y={56} o={1} />
        </div>
      </div>
      {/* cerchio a mano intorno all'annuncio */}
      {t >= T.circle ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, zIndex: 17, overflow: "visible", filter: "drop-shadow(0 3px 6px #000a)" }}>
          <path d={loopPath(TX0 + 160, TY, 225, 66)} pathLength={1} fill="none" stroke="var(--red-hi)" strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - circle} />
        </svg>
      ) : null}
      {ANN.map((a, i) => <Annotation key={i} t={t} at={T.ann[i]} a={a} />)}
      {/* timbro */}
      {t >= T.vague ? (
        <div style={{ position: "absolute", left: 0, right: 1080 - RGT + L, top: 1150, display: "flex", justifyContent: "center", zIndex: 20, marginLeft: L }}>
          <div style={{ transform: `rotate(-6deg) scale(${lerp(1.9, 1, vague)})`, opacity: prog(t, T.vague, 0.06), border: "8px solid var(--red-hi)", background: "#0a0c10e0", padding: "4px 34px" }}>
            <span className="fs-head" style={{ fontSize: 120, color: "var(--red-hi)" }}>0 replies</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ lista da spuntare (5.6 → 22 s) */
const KEYS = ["Platform", "Rank", "Language", "Mic"];
const CHECK_Y = 1352, CHECK_H = 104, CHECK_GAP = 14;
const Checklist: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.vague) return null;
  const ex = siteEase(prog(t, T.split - 0.15, 0.3));
  if (ex >= 1) return null;
  const w = (CW - CHECK_GAP * 3) / 4;
  return (
    <>
      {KEYS.map((k, i) => {
        const at = T.vague + 0.08 + i * 0.07;
        if (t < at) return null;
        const q = backOut(prog(t, at, 0.25), 1.6);
        const done = t >= R[i].land;
        const pop = hit(t, R[i].land, 0.35);
        const x = L + i * (w + CHECK_GAP);
        return (
          <div key={k} style={{ position: "absolute", left: x, top: CHECK_Y, width: w, height: CHECK_H, zIndex: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            background: done ? "var(--yellow)" : "var(--row)", border: `2px solid ${done ? "var(--yellow)" : "var(--red-hi)"}`, borderBottom: `8px solid ${done ? "var(--warn)" : "var(--red-hi)"}`,
            boxShadow: "0 10px 30px #0009", opacity: Math.min(1, prog(t, at, 0.1)) * (1 - ex), transform: `translateY(${(1 - q) * 40 + ex * 30}px) scale(${1 + 0.16 * pop})` }}>
            {done ? (
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--notice-fg)" strokeWidth="3.6" strokeLinecap="square">
                <path d="M4 12.5l5 5L20 6.5" strokeDasharray="30" strokeDashoffset={30 * (1 - siteEase(prog(t, R[i].land, 0.2)))} />
              </svg>
            ) : <span style={{ font: `400 44px/1 ${MARKER}`, color: "var(--red-hi)" }}>?</span>}
            <span className="fs-head" style={{ fontSize: 42, color: done ? "var(--notice-fg)" : "var(--fg)" }}>{k}</span>
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ AFTER che si compone (6.2 → 22 s) */
const COMPOSE = { x: L, y: 345, w: CW, k: 2.0 };
const composeLines = (n: number) => (n <= 1 ? 1 : n <= 3 ? 2 : 2);
const Composer: React.FC<{ t: number }> = ({ t }) => {
  if (t < R[0].s) return null;
  const ex = siteEase(prog(t, T.split - 0.1, 0.3));
  if (ex >= 1) return null;
  const inP = siteEase(prog(t, R[0].s, 0.35));
  const upto = R.filter((r) => t >= r.land).length;
  const hlI = upto - 1;
  const hlA = hlI >= 0 ? 1 - prog(t, R[hlI].land + 0.25, 0.6) : 0;
  const lines = composeLines(upto);
  const pillH = 16 + 22 * lines;
  const H = 50 + 12 + pillH + 12;
  const caret = Math.floor(t * 2.2) % 2 === 0;
  const pulse = upto > 0 ? hit(t, R[hlI].land, 0.3) : 0;
  return (
    <div style={{ position: "absolute", left: COMPOSE.x, top: COMPOSE.y, width: COMPOSE.w, height: H * COMPOSE.k, zIndex: 13, opacity: inP * (1 - ex),
      transform: `translateY(${(1 - inP) * -50}px) scale(${1 + 0.02 * pulse})`, transformOrigin: "center top", border: "2px solid var(--yellow)", boxShadow: "0 18px 50px #000b" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: COMPOSE.w / COMPOSE.k, height: H, transform: `scale(${COMPOSE.k})`, transformOrigin: "0 0", background: DC.chat, overflow: "hidden" }}>
        <DHeader title="lfg-ranked" right={<span />} />
        <div style={{ position: "absolute", left: 10, right: 10, top: 62, display: "flex", alignItems: "flex-start", gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center", flexShrink: 0, marginTop: (pillH - 34) / 2 }}><DIcon d={DI.plus} size={18} /></div>
          <div style={{ flex: 1, minHeight: pillH, borderRadius: 18, background: DC.input, padding: "8px 14px", boxSizing: "border-box", font: "500 16px/22px var(--ui)", color: DC.text }}>
            {upto === 0 ? <span style={{ color: DC.time }}>Message #lfg-ranked</span> : <AfterText upto={upto} hl={hlI} hlA={hlA} />}
            {upto > 0 && caret ? <span style={{ display: "inline-block", width: 2, height: 18, background: DC.text, verticalAlign: "-3px", marginLeft: 1 }} /> : null}
          </div>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: upto > 0 ? DC.blurple : DC.input, display: "grid", placeItems: "center", flexShrink: 0, marginTop: (pillH - 34) / 2 }}>
            <DIcon d={DI.send} size={17} color="#fff" />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: -2, top: -2, zIndex: 2 }}><Tag kind="after" size={44} /></div>
    </div>
  );
};

/* ------------------------------------------------------------------ regole */
const RULES = [
  { label: "How many + platform", why: "Who you need, and where." },
  { label: "Rank range", why: "The right ranks know it's for them." },
  { label: "Language", why: "Callouts everyone understands." },
  { label: "Mic & style", why: "Same vibe before anyone joins." },
];
const LABEL_TOP = 660;
const CHIP = { y: 830, h: 330 }; // riquadro del chip
const LabelBar: React.FC<{ r: number; t: number }> = ({ r, t }) => {
  const row = R[r];
  if (t < row.s) return null;
  const out = siteEase(prog(t, row.out, 0.3));
  if (out >= 1) return null;
  const label = RULES[r].label;
  const chars = Math.round(label.length * prog(t, row.s + 0.06, 0.3));
  return (
    <div style={{ position: "absolute", left: L, width: CW, top: LABEL_TOP, display: "flex", alignItems: "stretch", zIndex: 14,
      transform: `translateY(${-30 * out}px)`, opacity: 1 - out }}>
      <div style={{ background: "var(--bar)", borderBottom: "8px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 18px", transform: `scaleY(${siteEase(prog(t, row.s, 0.16))})` }}>
        <span className="fs-head" style={{ fontSize: 62, color: "var(--yellow)" }}>0{r + 1}</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18, background: "var(--yellow)", color: "var(--notice-fg)", padding: "14px 22px",
        borderBottom: "8px solid var(--warn)", minHeight: 100, transform: `scaleX(${siteEase(prog(t, row.s, 0.2))})`, transformOrigin: "left center" }}>
        <AlertGlyph size={52} />
        <span className="fs-head" style={{ fontSize: 64, lineHeight: 1.0, color: "var(--notice-fg)" }}>
          {label.slice(0, chars)}<span style={{ visibility: "hidden" }}>{label.slice(chars)}</span>
        </span>
      </div>
    </div>
  );
};
const MicIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
  </svg>
);
const CrossIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><line x1="22" x2="18" y1="12" y2="12" /><line x1="6" x2="2" y1="12" y2="12" /><line x1="12" x2="12" y1="6" y2="2" /><line x1="12" x2="12" y1="22" y2="18" />
  </svg>
);
const MiniSlots: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ display: "flex", gap: size * 0.1 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ width: size * 0.34, height: size, background: i < 4 ? "var(--slot)" : "transparent", border: i < 4 ? "none" : "4px solid var(--red-hi)", boxSizing: "border-box" }} />
    ))}
  </div>
);
const ChipBody: React.FC<{ r: number; t: number }> = ({ r, t }) => {
  const row = R[r];
  const pop = (a: number) => (t < a ? 0 : backOut(prog(t, a, 0.25), 1.8));
  const big = { fontSize: 136, lineHeight: 0.9, color: "var(--fg)" } as const;
  if (r === 0) return (
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ transform: `scale(${pop(row.chip)})` }}><MiniSlots size={100} /></div>
      <span className="fs-head" style={big}>LF1</span>
      <span className="fs-head" style={{ ...big, color: "var(--yellow)" }}>·</span>
      <div style={{ color: "var(--fg)", transform: `scale(${pop(row.extra)})` }}><IMonitor size={104} /></div>
      <span className="fs-head" style={{ ...big, opacity: Math.min(1, prog(t, row.extra, 0.1)) }}>PC</span>
    </div>
  );
  if (r === 1) {
    const rs: Rank[] = ["oro", "platino", "smeraldo"];
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", gap: 40 }}>
          {rs.map((k, i) => {
            const at = [row.chip, row.why - 0.25, row.extra - 0.3][i];
            return <div key={k} style={{ transform: `scale(${pop(at)})`, opacity: Math.min(1, prog(t, at, 0.08)) }}><RankIcon rank={k} size={130} /></div>;
          })}
        </div>
        <span className="fs-head" style={{ fontSize: 120, lineHeight: 0.9, color: "var(--fg)" }}>Gold – Emerald</span>
      </div>
    );
  }
  if (r === 2) return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <span className="fs-head" style={{ fontSize: 260, lineHeight: 0.85, color: "var(--fg)" }}>EN</span>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, opacity: Math.min(1, prog(t, row.extra, 0.12)), transform: `translateX(${(1 - siteEase(prog(t, row.extra, 0.25))) * 40}px)` }}>
        <span style={{ font: "800 54px var(--ui)", color: "var(--yellow)" }}>English</span>
        <span style={{ font: "600 40px var(--ui)", color: "var(--text-soft)" }}>or ITA, DE, FR…</span>
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, color: "var(--fg)", transform: `scale(${pop(row.chip)})`, transformOrigin: "left center" }}>
        <MicIcon size={120} /><span className="fs-head" style={{ fontSize: 140, lineHeight: 0.9 }}>Mic</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 28, color: "var(--yellow)", opacity: Math.min(1, prog(t, row.extra, 0.1)), transform: `scale(${pop(row.extra)})`, transformOrigin: "left center" }}>
        <CrossIcon size={110} /><span className="fs-head" style={{ fontSize: 130, lineHeight: 0.9, color: "var(--fg)" }}>Competitive</span>
      </div>
    </div>
  );
};
const Chip: React.FC<{ r: number; t: number }> = ({ r, t }) => {
  const row = R[r];
  if (t < row.chip || t >= row.land) return null;
  const inP = backOut(prog(t, row.chip, 0.3), 1.3);
  const fl = easeIn(prog(t, row.fly, 0.42)); // vola nell'annuncio in alto
  const cx = 500, cy = CHIP.y + CHIP.h / 2;
  const tx = lerp(cx, 520, fl), ty = lerp(cy, COMPOSE.y + 140, fl);
  const k = lerp(1, 0.18, fl) * lerp(0.7, 1, inP);
  return (
    <div style={{ position: "absolute", left: tx - CW / 2, top: ty - CHIP.h / 2, width: CW, height: CHIP.h, zIndex: 15, display: "grid", placeItems: "center",
      background: "var(--head)", border: "2px solid var(--line-2)", borderBottom: "10px solid var(--yellow)", boxShadow: "0 20px 60px #000c",
      opacity: Math.min(1, prog(t, row.chip, 0.1)) * (1 - prog(t, row.land - 0.08, 0.08)), transform: `scale(${k}) rotate(${-3 * fl}deg)` }}>
      <ChipBody r={r} t={t} />
    </div>
  );
};
const Why: React.FC<{ r: number; t: number }> = ({ r, t }) => {
  const row = R[r];
  if (t < row.why) return null;
  const out = siteEase(prog(t, row.out, 0.3));
  if (out >= 1) return null;
  const p = siteEase(prog(t, row.why, 0.3));
  return (
    <div style={{ position: "absolute", left: L, width: CW, top: CHIP.y + CHIP.h + 34, textAlign: "center", zIndex: 14, font: "700 50px/1.15 var(--ui)", color: "var(--text-soft)",
      opacity: p * (1 - out), transform: `translateY(${(1 - p) * 24}px)`, textShadow: "0 4px 18px #000c" }}>{RULES[r].why}</div>
  );
};

/* ------------------------------------------------------------------ l'annuncio vero di FiveStackLobbyBot (foto caricata dal gruppo, photo_78.png 974x1135)
   Si compone a fasce, una per impostazione scelta sul sito; senza fasce si vede intero. */
const LOBBY = { src: "episodes/E05/photo_78.png", w: 974, h: 1135 };
type Band = { y0: number; y1: number; p: number; hl?: number };
const LobbyShot: React.FC<{ w: number; bands?: Band[] }> = ({ w, bands }) => {
  const h = (w * LOBBY.h) / LOBBY.w, k = w / LOBBY.w;
  const img = (st: React.CSSProperties = {}) => <img src={staticFile(LOBBY.src)} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, display: "block", ...st }} />;
  return (
    <div style={{ position: "relative", width: w, height: h, background: "#1b1624" }}>
      {!bands ? img() : (
        <>
          {img({ opacity: 0.14, filter: "grayscale(1) blur(3px)" })}
          {bands.map((b, i) => b.p <= 0 ? null : (
            <React.Fragment key={i}>
              {img({ clipPath: `inset(${(b.y0 / LOBBY.h) * 100}% 0 ${(1 - b.y1 / LOBBY.h) * 100}% 0)`, opacity: Math.min(1, b.p * 1.6), transform: `translateX(${(1 - b.p) * 46}px)` })}
              {b.hl ? <div style={{ position: "absolute", left: 2, right: 2, top: b.y0 * k, height: (b.y1 - b.y0) * k, border: "4px solid var(--yellow)", opacity: b.hl, boxShadow: "0 0 24px rgba(250,204,21,.5)" }} /> : null}
            </React.Fragment>
          ))}
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ prima e dopo affiancati (22 → 25.4 s) */
const SP = [{ x: L, y: 720, w: 430, h: 502, k: 1.22 }, { x: 510, y: 720, w: 430, h: 502, k: 1.22 }];
const Split: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.split) return null;
  const ex = siteEase(prog(t, T.site - 0.1, 0.3));
  if (ex >= 1) return null;
  const lt = t - T.split;
  const l1 = siteEase(prog(t, T.scrolled, 0.25)), l2 = siteEase(prog(t, T.filled, 0.25));
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, transform: `translateY(${-ex * 50}px)` }}>
      <div className="fs-head" style={{ position: "absolute", left: L, width: CW, top: 360, fontSize: 80, lineHeight: 1.0, zIndex: 14, whiteSpace: "nowrap" }}>
        <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 40}px)`, color: "var(--fg)" }}>Clear posts get <span style={{ color: "var(--yellow)" }}>filled.</span></div>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 40}px)`, color: "var(--fg)" }}>Vague ones get <span style={{ color: "var(--red-hi)" }}>scrolled.</span></div>
      </div>
      {SP.map((P, c) => {
        const inP = siteEase(prog(t, T.split + c * 0.08, 0.35));
        const markAt = c === 0 ? T.scrolled : T.filled;
        const good = c === 1;
        const stampP = backOut(prog(t, markAt + 0.04, 0.22), 1.3);
        return (
          <div key={c} style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, zIndex: 12, opacity: inP, transform: `translateY(${(1 - inP) * 70}px) scale(${1 + 0.03 * hit(t, markAt, 0.3)})` }}>
            <div style={{ position: "absolute", left: 0, top: -78, zIndex: 3 }}><Tag kind={good ? "after" : "before"} size={46} /></div>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: `2px solid ${t >= markAt ? (good ? "var(--yellow)" : "var(--red-hi)") : "var(--line-2)"}`, boxShadow: "0 18px 50px #000b" }}>
              {good ? <LobbyShot w={P.w} /> : (
                <div style={{ position: "absolute", left: 0, top: 0, width: P.w / P.k, height: P.h / P.k, transform: `scale(${P.k})`, transformOrigin: "0 0",
                  filter: t >= markAt ? `brightness(${1 - 0.35 * prog(t, markAt, 0.2)}) saturate(.6)` : undefined }}>
                  <Channel lt={lt} msgs={SPLIT_BEFORE} h={P.h / P.k} label={() => "Your post"} />
                </div>
              )}
            </div>
            {t >= markAt ? (
              <div style={{ position: "absolute", left: 0, right: 0, top: good ? 318 : 62, display: "flex", justifyContent: "center", zIndex: 8 }}>
                <div style={{ transform: `rotate(-7deg) scale(${lerp(1.8, 1, stampP)})`, opacity: prog(t, markAt + 0.04, 0.06), border: `7px solid ${good ? "var(--yellow)" : "var(--red-hi)"}`,
                  background: "#0a0c10e0", padding: "4px 22px" }}>
                  <span className="fs-head" style={{ fontSize: 76, color: good ? "var(--yellow)" : "var(--red-hi)" }}>{good ? "Filled" : "Scrolled"}</span>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ il modulo vero di Five Stack (25.4 → 27.6 s) */
/* a sinistra il modulo (telefono), a destra l'annuncio del bot che si compone con le scelte */
const SK = 1.1, SVW = 400, SVH = 600;
const SX = L, SY = 610;
const LB = { x: SX + SVW * SK + 20, w: RGT - (SX + SVW * SK + 20) };
const PhoneSite: React.FC<{ children: React.ReactNode; bottom?: React.ReactNode }> = ({ children, bottom }) => (
  <div className="fs-site" style={{ width: SVW, height: SVH, transform: `scale(${SK})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
    <div className="app-screen is-publish" style={{ height: SVH, minHeight: 0, overflow: "hidden", position: "relative" }}>
      <div className="facility-bg" aria-hidden style={{ position: "absolute" }} />
      <nav className="navbar" style={{ position: "relative", zIndex: 5 }}>
        <div className="nav-inner">
          <span className="brand"><SiteSymbol /><span className="brand-name">Five Stack</span></span>
          <span className="navlink">Board</span>
          <span className="navlink active">Post</span>
        </div>
      </nav>
      {children}
      {bottom}
    </div>
  </div>
);
const STEP_RULE = ["01", "01", "02", "03 + 04"];
const SiteSteps: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.site) return null;
  const ex = easeIn(prog(t, T.outro, 0.3));
  const inP = siteEase(prog(t, T.site, 0.35));
  const step = Math.max(0, T.steps.filter((a) => t >= a).length - 1);
  const lp = siteEase(prog(t, T.site + 0.05, 0.3));
  // le stesse scelte dell'annuncio vero: 1 giocatore, console, Smeraldo, mic facoltativo, competitivo
  const wiz: WizardState = { step, slots: 1, platform: step >= 1 ? "console" : undefined, ranks: step >= 2 ? ["smeraldo"] : [], how: step >= 3 ? 3 : 0, mic: "optional", code: "" };
  const bump = hit(t, T.steps[step], 0.3);
  // fasce dell'annuncio (px della foto) e passo del modulo che le fa comparire
  const BANDS: [number, number, number][] = [
    [0, 136, T.steps[0] + 0.1],      // bot + "Cercano 1 giocatore"
    [255, 340, T.steps[0] + 0.18],   // 4/5 in squadra
    [136, 255, T.steps[1] + 0.1],    // Solo console
    [340, 405, T.steps[2] + 0.1],    // Smeraldo
    [405, 540, T.steps[3] + 0.1],    // mic facoltativo + competitivo
    [540, 1135, T.steps[3] + 0.32],  // lobby aperta, scadenza, copertina, bottone
  ];
  const bands: Band[] = BANDS.map(([y0, y1, at]) => ({ y0, y1, p: t < at ? 0 : siteEase(prog(t, at, 0.22)), hl: y1 - y0 < 300 ? hit(t, at + 0.1, 0.4) : 0 }));
  const lbIn = siteEase(prog(t, T.site + 0.1, 0.35));
  const arrowP = hit(t, T.steps[step] + 0.05, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - ex }}>
      <div className="fs-head" style={{ position: "absolute", left: L, width: CW, top: 345, fontSize: 112, lineHeight: 0.94, zIndex: 14, color: "var(--fg)",
        opacity: lp, transform: `translateY(${(1 - lp) * 40}px)` }}>
        Five Stack asks<br />you <span style={{ color: "var(--yellow)" }}>exactly these.</span>
      </div>
      <div style={{ position: "absolute", left: SX, top: SY, width: SVW * SK, height: SVH * SK, zIndex: 12, overflow: "hidden", border: "2px solid var(--line-2)", boxShadow: "0 24px 70px #000c",
        opacity: inP, transform: `translateY(${(1 - inP) * 80}px)` }}>
        <PhoneSite bottom={<WizardBar slots={1} press={hit(t, T.steps[Math.min(3, step + 1)] - 0.05, 0.2)} />}><Wizard s={wiz} /></PhoneSite>
      </div>
      {/* l'annuncio che si costruisce dalle scelte */}
      <div style={{ position: "absolute", left: LB.x, top: SY + 60, width: LB.w, zIndex: 12, overflow: "hidden", border: "2px solid var(--yellow)", boxShadow: "0 24px 70px #000c",
        opacity: lbIn, transform: `translateX(${(1 - lbIn) * 90}px)` }}>
        <LobbyShot w={LB.w - 4} bands={bands} />
      </div>
      <div style={{ position: "absolute", left: LB.x - 34, top: SY + 280, zIndex: 17, width: 52, height: 52, display: "grid", placeItems: "center", background: "var(--yellow)",
        borderBottom: "6px solid var(--warn)", boxShadow: "0 8px 24px #000a", opacity: lbIn, transform: `translateX(${8 * arrowP}px) scale(${1 + 0.2 * arrowP})` }}>
        <span className="fs-head" style={{ fontSize: 46, color: "var(--notice-fg)", lineHeight: 1 }}>→</span>
      </div>
      {/* a quale regola risponde il passo */}
      <div style={{ position: "absolute", left: SX + SVW * SK - 10, top: SY - 40, zIndex: 16, transform: `translateX(-100%) scale(${(1 + 0.25 * bump) * inP})`, transformOrigin: "right center",
        background: "var(--yellow)", borderBottom: "8px solid var(--warn)", padding: "6px 20px", boxShadow: "0 10px 30px #000a" }}>
        <span className="fs-head" style={{ fontSize: 56, color: "var(--notice-fg)" }}>{STEP_RULE[step]}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ chiusura */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const s = T.outro;
  const bg = easeOut(prog(t, s, 0.3));
  const frame = siteEase(prog(t, s + 0.05, 0.36));
  const bars = [0.12, 0.2, 0.28, 0.36].map((d) => siteEase(prog(t, s + d, 0.26))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.32, 0.2));
  const fill5 = t < T.fill ? 0 : backOut(prog(t, T.fill, 0.2), 2);
  const word = siteEase(prog(t, T.fill, 0.45));
  const flash = hit(t, T.fill, 0.4) * 0.85;
  const line = siteEase(prog(t, s + 0.1, 0.3));
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill style={{ zIndex: 24, opacity: bg }}>
      <AbsoluteFill style={{ background: "#0a0c10cc" }} />
      <div className="fs-head" style={{ position: "absolute", left: L, width: CW, top: 470, fontSize: 150, lineHeight: 0.92, color: "var(--fg)",
        opacity: line, transform: `translateY(${(1 - line) * 60}px)` }}>
        Post it clear.<br /><span style={{ color: "var(--yellow)" }}>Get it filled.</span>
      </div>
      <div style={{ position: "absolute", left: L, top: 860, transform: `scale(${1 + 0.05 * hit(t, T.fill, 0.3)})`, transformOrigin: "left center" }}>
        <FiveStackLogo width={760} s={{ frame, bars, slot5, fill5, word, flash }} />
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: L, top: 1090, opacity: prog(t, T.url, 0.08), transform: `scale(${0.85 + 0.15 * urlP})`, transformOrigin: "left center",
          display: "flex", alignItems: "center", gap: 18, background: "var(--yellow)", borderBottom: "8px solid var(--warn)", padding: "16px 30px" }}>
          <span className="fs-head" style={{ fontSize: 60, color: "var(--notice-fg)" }}>Try it on fivestack.eu</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const E05: React.FC = () => {
  const t = useTime();
  const beatsHit = [T.before, ...R.map((r) => r.s), T.split, T.site];
  const sh = shake(t, 6 * Math.max(...beatsHit.map((a) => hit(t, a, 0.22))) + 5 * Math.max(...R.map((r) => hit(t, r.land, 0.18))) + 4 * Math.max(...T.ann.map((a) => hit(t, a, 0.15))));
  const mainOut = 1 - easeIn(prog(t, T.outro, 0.3));
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      <SchoolBg t={t} />
      {t < T.outro + 0.35 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)`, opacity: mainOut }}>
          <Hook t={t} />
          <Before t={t} />
          <Composer t={t} />
          {R.map((_, r) => <LabelBar key={r} r={r} t={t} />)}
          {R.map((_, r) => <Why key={"w" + r} r={r} t={t} />)}
          {R.map((_, r) => <Chip key={"c" + r} r={r} t={t} />)}
          <Checklist t={t} />
          <Split t={t} />
          <SiteSteps t={t} />
        </AbsoluteFill>
      ) : null}
      {t >= T.outro ? <Outro t={t} /> : null}
      <FlashAt t={t} at={T.before} max={0.2} />
      {R.map((r, i) => <FlashAt key={i} t={t} at={r.s} max={i === 3 ? 0.3 : 0.14} />)}
      <FlashAt t={t} at={T.split} max={0.2} />
      <FlashAt t={t} at={T.site} max={0.18} />
      <FlashAt t={t} at={T.fill} max={0.4} />
      <SeriesTag t={t} at={0.15} />
      <Grain o={0.4} />
    </AbsoluteFill>
  );
};
