/* E01 · TOFU «LFG Struggles #01» · "Buried in 3 seconds" (15 s, taglio "Game Over").
   Cornice: feed di telecamera dell'identità TOFU approvata (scanline, mirini, REC, bianco e azzurro).
   Dentro: l'app mobile di Discord (tema scuro "Ash"), ricostruita in HTML/CSS fedele all'originale:
   colori, avatar predefiniti con Clyde, "Today at 21:04", @here evidenziato, "Several people are typing…",
   "You're viewing older messages / Jump To Present", barra "Message #lfg-ranked".
   Tutti i colpi sono agganciati ai battiti di FUNNEL_MUSIC.tofu (drop a 10.0 s). */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { BrandSymbol, FiveStackLogo } from "../components/ui";
import { backOut, clamp01, easeIn, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";

const MUS = FUNNEL_MUSIC.tofu;
const BT = MUS.beats;
export const E01_SECONDS = MUS.dur; // 15 s

/* ------------------------------------------------------------------ tempi (tutti su battiti) */
const T = {
  hook: BT[0],      // 0.19  si scrive "You posted your LFG."
  later: BT[2],     // 1.18  "3 seconds later:"
  cut: BT[3],       // 1.70  stacco sul canale
  me: BT[4],        // 2.18  arriva il tuo messaggio
  flood: BT[6],     // 3.18  parte la valanga
  floodEnd: 7.45,
  back: BT[15],     // 7.73  il pollice risale
  found: BT[18],    // 9.33  ritrovato: "Seen by: 0"
  jumpTap: BT[19],  // 9.85  tocco su "Jump To Present"
  drop: MUS.drop,   // 10.0  ripubblichi
  posted: BT[20],   // 10.36
  buried: BT[21],   // 10.84
  repeat: BT[22],   // 11.40
  outro: BT[23],    // 11.98
  fill: BT[24],     // 12.52 la 5a barra si riempie
  line: BT[25],     // 13.00 "Your post shouldn't drown."
  url: BT[26],      // 13.51 fivestack.eu
};

/* ------------------------------------------------------------------ Discord (tema scuro "Ash", mobile) */
const DC = {
  chat: "#313338", top: "#2b2d31", input: "#383a40", divider: "#3f4147",
  text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", icon: "#b5bac1", muted: "#80848e",
  blurple: "#5865f2", mentionBg: "rgba(240,178,50,0.10)", mentionBar: "#f0b232",
  mentionPillBg: "rgba(88,101,242,0.30)", mentionPillFg: "#c9cdfb",
};
// Colori degli avatar predefiniti di Discord (Clyde bianco su cerchio)
const AV = ["#5865f2", "#757e8a", "#3ba55c", "#faa61a", "#ed4245", "#eb459e"];
// Colori preimpostati dei ruoli di Discord + molti nomi senza ruolo (bianchi)
const ROLE = ["#f2f3f5", "#3498db", "#2ecc71", "#f2f3f5", "#e91e63", "#f1c40f", "#f2f3f5", "#9b59b6", "#1abc9c", "#e67e22", "#f2f3f5"];
// Clyde, dal logo ufficiale (Simple Icons, public/episodes/E01/discord.svg)
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";

/* Orologio della scena: 21:04:00 a t=0, scorre a 18x (21:07 sul drop) */
const clock = (t: number) => {
  const s = 21 * 3600 + 4 * 60 + Math.max(0, t) * 18;
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return { hm: `${hh}:${String(mm).padStart(2, "0")}`, hms: `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` };
};

type Msg = { at: number; name: string; text: string; color: string; av: string; me?: boolean; mention?: boolean; lines: number; time: string };
const NAMES = ["nightowl", "zeroping", "kraken77", "vex", "m4rco", "deadzone", "lowkey", "byte", "Hollow", "spinx", "tilted", "Nova", "pixel", "drift",
  "ghostkey", "r3d", "Sami", "luca_ita", "jägerbomb", "AshMain", "thermite.", "frostbite", "KAPKAN", "mira_mi", "Doc", "ela.exe", "sledgy", "Wamai"];
const LINES = ["LF2 champ only", "need 1 gold eu", "cerco 1 ps5 ita", "anyone??", "+1", "dm me", "LF1 plat no mic ok", "LFG ranked NA", "who's on",
  "need diamond entry", "add me", "LF3 chill", "1 more emerald", "inv pls", "still need 1?", "LF1 crossplay", "busco 1 plata", "suche 2 gold",
  "LF1 NOW", "ranked?", "cherche 1 plat fr", "LF4 unranked", "anyone EU west?", "need a hard breach", "LF1 arcade", "lf1 emerald+ mic", "+1 here", "on in 5"];
const ME_TEXT = "1 for ranked flex fast!";
/* Aggancio (modifica del 10/12 dal gruppo): il messaggio si scrive in grande, zoomato sulla barra di Discord,
   poi la camera si allontana fino alla barra vera e lo invii. */
const HOOK = { type: 0.1, typed: 1.15, shrink: 1.45, small: 1.85, send: 2.0 };

const H_NAME = 52, H_LINE = 50, PAD_T = 22, PAD_B = 16;
const rowH = (m: Msg) => PAD_T + H_NAME + H_LINE * m.lines + PAD_B;

const MSGS: Msg[] = (() => {
  const out: Msg[] = [];
  let k = 0;
  const push = (at: number, extra: Partial<Msg> = {}) => {
    const name = NAMES[(k * 5) % NAMES.length];
    out.push({ at, name, text: LINES[(k * 7) % LINES.length], color: ROLE[(k * 3) % ROLE.length], av: AV[(k * 5 + 1) % AV.length],
      lines: 1, time: `Today at ${clock(Math.max(at, 0)).hm}`, ...extra });
    k++;
  };
  // messaggi già nel canale allo stacco
  for (let i = 0; i < 8; i++) push(-1, i === 5 ? { text: "@here LF2 champ only", mention: true } : {});
  out.push({ at: T.me, name: "You", text: ME_TEXT, color: DC.name, av: DC.blurple, me: true, lines: 1, time: "Today at 21:04" });
  // valanga 1: accelera fino a ~30 messaggi al secondo
  let a = T.flood;
  while (a < T.floodEnd) {
    push(a, k % 17 === 9 ? { text: "@here need 1 NOW", mention: true } : {});
    const x = (a - T.flood) / (T.floodEnd - T.flood);
    a += lerp(0.34, 0.032, Math.pow(x, 0.55));
  }
  // ripubblicato sul drop, poi valanga 2 ancora più fitta, poi "Repeat."
  out.push({ at: T.drop + 0.06, name: "You", text: ME_TEXT, color: DC.name, av: DC.blurple, me: true, lines: 1, time: "Today at 21:07" });
  out.push({ at: T.repeat, name: "You", text: ME_TEXT, color: DC.name, av: DC.blurple, me: true, lines: 1, time: "Today at 21:07" });
  a = T.posted + 0.25;
  while (a < T.outro) {
    if (Math.abs(a - T.repeat) > 0.015) push(a);
    a += a < T.buried ? lerp(0.12, 0.03, prog(a, T.posted, T.buried - T.posted)) : 0.03;
  }
  return out.sort((p, q) => p.at - q.at);
})();
const HS = MSGS.map(rowH);
const ME_IDX = MSGS.findIndex((m) => m.me);

/* Geometria (px, verticale 1080x1920). Zone sicure: niente testo importante sopra y=220, sotto y=1500, a destra di x=940. */
const HEADER_TOP = 330, CHAT_TOP = 460, CHAT_BOTTOM = 1316, INPUT_TOP = 1378;
const BOTTOM = CHAT_BOTTOM - 8;
const FOUND_Y = 690; // dove si ferma il tuo messaggio ritrovato

const arrive = (t: number, at: number) => (at < 0 ? 1 : siteEase(prog(t, at, 0.09)));

/* pollice che risale: 3 trascinamenti frenetici, l'ultimo frena sul messaggio */
const SB_DIST = (() => {
  let s = 0;
  for (let j = ME_IDX + 1; j < MSGS.length; j++) if (MSGS[j].at < T.back) s += HS[j];
  const yMe = BOTTOM - HS[ME_IDX] - s;
  return FOUND_Y - yMe;
})();
const FLINGS = [[T.back, BT[16], 0.42], [BT[16], BT[17], 0.36], [BT[17], T.found, 0.22]] as const;
const scrollBack = (t: number) => {
  if (t < T.back) return 0;
  let s = 0;
  for (const [a, b, w] of FLINGS) s += w * easeOut(prog(t, a, b - a));
  if (t >= T.drop) s *= 1 - easeIn(prog(t, T.drop, 0.16)); // "Jump To Present": frustata verso il basso
  return s * SB_DIST;
};

const layout = (t: number) => {
  const contrib = MSGS.map((m, i) => HS[i] * arrive(t, m.at));
  const ys = new Array<number>(MSGS.length);
  let above = 0; // somma dei messaggi arrivati dopo i
  for (let i = MSGS.length - 1; i >= 0; i--) {
    const a = arrive(t, MSGS[i].at);
    ys[i] = BOTTOM - HS[i] - above + (1 - a) * 60;
    above += contrib[i];
  }
  const sb = scrollBack(t);
  return { ys: ys.map((y) => y + sb), total: above + sb };
};

/* ------------------------------------------------------------------ pezzi Discord */
const Avatar: React.FC<{ color: string; size?: number }> = ({ color, size = 96 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={CLYDE} fill="#fff" /></svg>
  </div>
);

const MsgText: React.FC<{ m: Msg }> = ({ m }) => {
  if (m.mention && m.text.startsWith("@here")) {
    return <><span style={{ background: DC.mentionPillBg, color: DC.mentionPillFg, borderRadius: 6, padding: "0 6px", fontWeight: 600 }}>@here</span>{m.text.slice(5)}</>;
  }
  return <>{m.text.split("\n").map((l, i) => <React.Fragment key={i}>{i ? <br /> : null}{l}</React.Fragment>)}</>;
};

const DiscordMsg: React.FC<{ m: Msg; y: number; o: number; k?: number }> = ({ m, y, o, k = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: rowH(m), opacity: o,
    background: m.mention ? DC.mentionBg : undefined, borderLeft: m.mention ? `6px solid ${DC.mentionBar}` : undefined,
    transform: k !== 1 ? `scale(${k})` : undefined, transformOrigin: "120px 50%" }}>
    <div style={{ position: "absolute", left: m.mention ? 36 : 42, top: PAD_T }}><Avatar color={m.av} /></div>
    <div style={{ position: "absolute", left: m.mention ? 174 : 180, top: PAD_T - 4, right: 120 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16, height: H_NAME }}>
        <span style={{ font: "600 40px var(--ui)", color: m.color }}>{m.name}</span>
        <span style={{ font: "500 28px var(--ui)", color: DC.time }}>{m.time}</span>
      </div>
      <div style={{ font: `500 38px/${H_LINE}px var(--ui)`, color: DC.text, whiteSpace: "nowrap" }}><MsgText m={m} /></div>
    </div>
  </div>
);

const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 54, color = DC.icon, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const IC = {
  menu: "M4 6h16M4 12h16M4 18h16",
  hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17",
  chev: "M9 6l6 6-6 6",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4.2-4.2",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  plus: "M12 5v14M5 12h14",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01",
  gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7c2.5 0 5 0 5-1.2C17 3.5 13.5 4 12 7",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
};

const StatusBar: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 120, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <span style={{ font: "700 40px var(--ui)", color: DC.name }}>{clock(t).hm}</span>
    <span style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <svg width="50" height="34" viewBox="0 0 25 17">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 6.5} y={12 - i * 4} width="4.5" height={5 + i * 4} rx="1" fill={DC.name} />)}</svg>
      <svg width="76" height="36" viewBox="0 0 38 18"><rect x="1" y="1" width="31" height="16" rx="4" fill="none" stroke={DC.name} strokeOpacity=".5" strokeWidth="2" />
        <rect x="4" y="4" width="20" height="10" rx="2" fill={DC.name} /><rect x="34" y="6" width="2.5" height="6" rx="1" fill={DC.name} fillOpacity=".5" /></svg>
    </span>
  </div>
);

const Header: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: HEADER_TOP, height: CHAT_TOP - HEADER_TOP, background: DC.top,
    borderBottom: `2px solid #1f2023`, boxShadow: "0 4px 10px #0005", display: "flex", alignItems: "center", padding: "0 44px", gap: 22, zIndex: 6 }}>
    <Icon d={IC.menu} size={58} />
    <Icon d={IC.hash} size={54} color={DC.muted} />
    <span style={{ font: "700 46px var(--ui)", color: DC.name, marginLeft: -6 }}>lfg-ranked</span>
    <Icon d={IC.chev} size={40} color={DC.muted} sw={2.6} />
    <span style={{ flex: 1 }} />
    <Icon d={IC.search} size={56} />
    <span style={{ width: 18 }} />
    <Icon d={IC.people} size={58} />
  </div>
);

const Typing: React.FC<{ t: number; label: React.ReactNode }> = ({ t, label }) => (
  <div style={{ position: "absolute", left: 44, top: CHAT_BOTTOM + 4, height: 54, display: "flex", alignItems: "center", gap: 14, zIndex: 6 }}>
    <span style={{ display: "flex", gap: 7 }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: "50%", background: DC.text,
        opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i * 0.9)) }} />)}
    </span>
    <span style={{ font: "500 30px var(--ui)", color: DC.text }}>{label}</span>
  </div>
);

const InputBar: React.FC<{ hero?: boolean }> = ({ hero }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: INPUT_TOP, height: 122, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", zIndex: 6 }}>
    <div style={{ width: 92, height: 92, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Icon d={IC.plus} size={52} sw={2.4} /></div>
    <div style={{ width: 92, height: 92, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Icon d={IC.gift} size={46} /></div>
    <div style={{ flex: 1, height: 92, borderRadius: 46, background: DC.input, display: "flex", alignItems: "center", padding: "0 26px 0 34px", opacity: hero ? 0 : 1 }}>
      <span style={{ font: "500 36px var(--ui)", color: DC.time, flex: 1 }}>Message #lfg-ranked</span>
      <Icon d={IC.smile} size={50} />
    </div>
    <div style={{ width: 92, height: 92, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center", opacity: hero ? 0 : 1 }}><Icon d={IC.mic} size={48} /></div>
  </div>
);

const JumpBar: React.FC<{ o: number; press: number }> = ({ o, press }) => (
  <div style={{ position: "absolute", left: 24, right: 24, top: CHAT_BOTTOM - 76, height: 72, opacity: o, zIndex: 7, background: DC.blurple, borderRadius: 14,
    display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px 0 32px", boxShadow: "0 6px 18px #0007",
    transform: `translateY(${(1 - o) * 40}px) scale(${1 - 0.04 * press})` }}>
    <span style={{ font: "600 30px var(--ui)", color: "#fff" }}>You're viewing older messages</span>
    <span style={{ font: "700 30px var(--ui)", color: "#fff", display: "flex", alignItems: "center", gap: 8, marginRight: 96 }}>Jump To Present
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
    </span>
  </div>
);

/* ------------------------------------------------------------------ cornice TOFU (dall'identità approvata) */
const SeriesTag: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = backOut(prog(t, at, 0.3), 1.4);
  return (
    <div style={{ position: "absolute", left: 44, top: 230, display: "flex", alignItems: "stretch", height: 80, zIndex: 30, transform: `translateX(${(1 - p) * -700}px)` }}>
      <div style={{ background: "var(--fg)", borderBottom: "6px solid var(--info)", display: "flex", alignItems: "center", padding: "0 26px" }}>
        <span className="fs-head" style={{ fontSize: 48, color: "var(--notice-fg)" }}>LFG Struggles</span>
      </div>
      <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 22px" }}>
        <span className="fs-head" style={{ fontSize: 48, color: "var(--info)" }}>#01</span>
      </div>
    </div>
  );
};
const HudCorners: React.FC<{ inset?: number; color?: string }> = ({ inset = 40, color = "#ffffff66" }) => {
  const L = 70, W = 5;
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
      {c({ left: inset, top: inset, borderLeft: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ right: inset, top: inset, borderRight: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ left: inset, bottom: inset, borderLeft: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
      {c({ right: inset, bottom: inset, borderRight: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
    </AbsoluteFill>
  );
};
const Grain: React.FC<{ o?: number }> = ({ o = 0.5 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
);
const CamBg: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, #1a2230 0%, #0b0e14 70%, #050608 100%)" }} />
);
const Scanlines: React.FC<{ t: number; o: number }> = ({ t, o }) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35, opacity: o,
    background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", backgroundPosition: `0 ${(t * 60) % 6}px` }} />
);
const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 34, background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, #000a 100%)" }} />
);
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const CamHud: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1530, display: "flex", justifyContent: "space-between", zIndex: 30 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--red-hi)", opacity: Math.sin(t * 6) > 0 ? 1 : 0.2 }} />
      <span className="fs-head" style={{ fontSize: 44 }}>Rec · Cam 04</span>
    </span>
    <span className="fs-head" style={{ fontSize: 44, color: "var(--info)" }}>{clock(t).hms}</span>
  </div>
);

/* Mirino che insegue il tuo messaggio */
const Track: React.FC<{ y: number; h: number; t: number; at: number; label: string; strong?: number }> = ({ y, h, t, at, label, strong = 0 }) => {
  const p = siteEase(prog(t, at, 0.2));
  const pad = lerp(60, 10, p);
  const L = 46, W = 6 + 4 * strong;
  const col = "var(--info)";
  const box = { left: 22 - pad, top: y - pad + 6, width: 1080 - 44 - 120 + pad * 2, height: h - 8 + pad * 2 };
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  return (
    <div style={{ position: "absolute", ...box, opacity: p, zIndex: 12, pointerEvents: "none" }}>
      {c({ left: 0, top: 0, borderLeft: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ right: 0, top: 0, borderRight: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ left: 0, bottom: 0, borderLeft: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      {c({ right: 0, bottom: 0, borderRight: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      <div style={{ position: "absolute", right: 0, top: -58, height: 54, background: "var(--info)", padding: "0 16px", display: "flex", alignItems: "center" }}>
        <span className="fs-head" style={{ fontSize: 46, color: "var(--notice-fg)" }}>{label}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const E01: React.FC = () => {
  const t = useTime();
  const dt = 1 / 30;
  const inChat = t < T.outro;
  const heroP = siteEase(prog(t, HOOK.shrink, HOOK.small - HOOK.shrink)); // 0 = zoomato, 1 = barra vera
  const heroOn = t < T.me;
  const { ys, total } = layout(t);
  const v = Math.abs(total - layout(t - dt).total); // px per fotogramma
  const vblur = Math.min(22, Math.max(0, (v - 30) / 9));

  // messaggi tuoi visibili
  const mine = MSGS.map((m, i) => ({ m, i })).filter(({ m, i }) => m.me && t >= m.at && ys[i] > CHAT_TOP - HS[i] * 0.5 && ys[i] < CHAT_BOTTOM - 40);
  const lostPhase1 = t >= T.flood && t < T.back && mine.length === 0;

  const isFound = t >= T.found && t < T.drop;
  const meY = ys[ME_IDX];
  const zoomIn = isFound ? 1 + 0.05 * easeOut(prog(t, T.found, 0.66)) : 1;
  const words = [{ at: T.posted, w: "Posted." }, { at: T.buried, w: "Buried." }, { at: T.repeat, w: "Repeat." }];
  const dim = 1 - 0.62 * siteEase(prog(t, T.posted, 0.12));
  const shk = shake(t, 20 * hits(t, [T.found, T.drop, T.posted, T.buried, T.repeat], 0.4) + 6 * hit(t, T.me, 0.25));
  const count = t < T.flood ? 0 : Math.round(lerp(40, 1000, easeIn(prog(t, T.flood, T.floodEnd - T.flood)) ** 0.8));
  const jumpO = t >= T.back && t < T.drop + 0.12 ? Math.min(siteEase(prog(t, T.back + 0.2, 0.2)), 1 - prog(t, T.drop, 0.1)) : 0;

  // tocchi: 3 trascinamenti verso il basso (risali il canale), poi "Jump To Present"
  const drags = FLINGS.map(([a, b]) => ({ a, b }));

  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="e01-vblur" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${vblur.toFixed(2)}`} /></filter>
      </svg>

      {/* ---------------- Discord */}
      {inChat ? (
        <AbsoluteFill style={{ transform: `translate(${shk.x}px, ${shk.y}px)` }}>
          <AbsoluteFill style={{ background: DC.chat }} />
          <AbsoluteFill style={{ background: DC.top, height: HEADER_TOP }} />
          <StatusBar t={t} />
          <AbsoluteFill style={{ opacity: dim, transform: `scale(${zoomIn})`, transformOrigin: `8% ${FOUND_Y + 90}px` }}>
            {/* canale */}
            <div style={{ position: "absolute", left: 0, right: 0, top: CHAT_TOP, height: CHAT_BOTTOM - CHAT_TOP, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: -CHAT_TOP, height: 1920, filter: vblur > 0.4 ? "url(#e01-vblur)" : undefined }}>
                {MSGS.map((m, i) => (t >= m.at && ys[i] > CHAT_TOP - 260 && ys[i] < CHAT_BOTTOM + 20
                  ? <DiscordMsg key={i} m={m} y={ys[i]} o={m.at < 0 ? 1 : clamp01(prog(t, m.at, 0.06))}
                      k={m.me ? 1 + 0.035 * hit(t, m.at + 0.09, 0.3) : 1} /> : null))}
              </div>
            </div>
            {/* mirino sul tuo messaggio */}
            {mine.map(({ m, i }) => (
              <Track key={i} y={ys[i]} h={HS[i]} t={t} at={m.at + 0.12}
                label={isFound && i === ME_IDX ? "Found · 21:04" : "Your post"} strong={isFound ? 1 : 0} />
            ))}
            {/* riflettore sul ritrovato */}
            {isFound ? (
              <div style={{ position: "absolute", left: 0, right: 0, top: meY - 4, height: HS[ME_IDX] + 8, zIndex: 11,
                boxShadow: `0 0 0 3000px rgba(5,6,8,${0.62 * siteEase(prog(t, T.found, 0.15))})` }} />
            ) : null}
            <Header />
            <JumpBar o={jumpO} press={hit(t, T.jumpTap, 0.2)} />
            {(t >= T.flood && t < T.back) || (t >= T.posted && t < T.outro) ? <Typing t={t} label={<b>Several people are typing…</b>} /> : null}
            <InputBar hero={heroOn} />
            <AbsoluteFill style={{ top: INPUT_TOP + 122, background: DC.chat }} />
          </AbsoluteFill>

          {/* aggancio: velo sul canale + barra di scrittura zoomata */}
          {heroOn ? <AbsoluteFill style={{ background: "#050608", opacity: 0.78 * (1 - heroP), zIndex: 12 }} /> : null}
          {heroOn ? <HeroInput t={t} p={heroP} /> : null}
          <TapRing t={t} at={HOOK.send} x={1004} y={1439} />

          {/* "3 seconds later:" sulla partenza della valanga */}
          {t >= T.flood && t < T.flood + 0.75 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 660, display: "flex", justifyContent: "center", zIndex: 15,
              opacity: Math.min(prog(t, T.flood, 0.06), 1 - prog(t, T.flood + 0.6, 0.15)) }}>
              <div style={{ background: "#0b0e14ee", border: "4px solid var(--info)", padding: "10px 34px",
                transform: `scale(${lerp(1.3, 1, backOut(prog(t, T.flood, 0.2), 1.3))})` }}>
                <span className="fs-head" style={{ fontSize: 86, color: "var(--fg)", textShadow: rgb(3) }}>3 seconds later:</span>
              </div>
            </div>
          ) : null}

          {/* contatore */}
          {t >= T.flood ? (
            <div style={{ position: "absolute", right: 140, top: CHAT_TOP + 20, zIndex: 14, display: "flex", alignItems: "center", gap: 14,
              background: "#0b0e14e6", border: "3px solid var(--info)", padding: "8px 20px", transform: `scale(${backOut(prog(t, T.flood, 0.25), 1.6)})`, transformOrigin: "right center" }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: "var(--info)", opacity: Math.sin(t * 10) > 0 ? 1 : 0.3 }} />
              <span className="fs-head" style={{ fontSize: 54, color: "var(--fg)" }}>{count.toLocaleString("en-US")} msgs/min</span>
            </div>
          ) : null}

          {/* segnale perso */}
          {lostPhase1 && Math.sin(t * 16) > -0.3 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", zIndex: 14 }}>
              <div style={{ background: "#0b0e14ee", border: "4px solid var(--info)", padding: "10px 30px" }}>
                <span className="fs-head" style={{ fontSize: 80, color: "var(--info)", textShadow: rgb(4) }}>Your post: lost</span>
              </div>
            </div>
          ) : null}

          {/* timbro "Seen by: 0" */}
          {isFound ? (
            <div style={{ position: "absolute", left: 0, right: 140, top: FOUND_Y + 188 + 90, display: "flex", justifyContent: "center", zIndex: 15 }}>
              <div style={{ transform: `rotate(-6deg) scale(${lerp(1.8, 1, backOut(prog(t, T.found, 0.22), 1.3))})`, opacity: prog(t, T.found, 0.06),
                border: "9px solid var(--info)", padding: "12px 44px", background: "#0b0e14b3" }}>
                <span className="fs-head" style={{ fontSize: 132, color: "var(--info)", textShadow: rgb(3 + 14 * hit(t, T.found, 0.4)) }}>Seen by: 0</span>
              </div>
            </div>
          ) : null}

          {/* tocchi */}
          {drags.map(({ a, b }, i) => {
            const p = prog(t, a - 0.04, (b - a) * 0.55);
            if (t < a - 0.06 || t > a + (b - a) * 0.7) return null;
            const y = lerp(820, 1240, easeOut(p));
            const o = Math.min(prog(t, a - 0.06, 0.05), 1 - prog(t, a + (b - a) * 0.55, (b - a) * 0.15));
            return <TouchDot key={i} x={600 + i * 30} y={y} o={o} />;
          })}
          <TapRing t={t} at={T.jumpTap} x={760} y={CHAT_BOTTOM - 40} />

          {/* parole sul drop */}
          {t >= T.posted ? (
            <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", paddingBottom: 160, paddingRight: 40, zIndex: 20 }}>
              {words.map(({ at, w }, i) => (t >= at ? (
                <div key={w} className="fs-head" style={{ fontSize: 250, lineHeight: 0.95, color: i === 1 ? "var(--info)" : "var(--fg)",
                  transform: `scale(${lerp(1.7, 1, backOut(prog(t, at, 0.2), 1.2))})`, opacity: prog(t, at, 0.05),
                  textShadow: `${rgb(4 + 22 * hit(t, at, 0.4))}, 0 10px 40px #000c` }}>{w}</div>
              ) : <div key={w} className="fs-head" style={{ fontSize: 250, lineHeight: 0.95, visibility: "hidden" }}>{w}</div>))}
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* ---------------- chiusura */}
      {t >= T.outro ? <Outro t={t} /> : null}

      {/* lampi */}
      <FlashAt t={t} at={T.me} max={0.25} />
      <FlashAt t={t} at={T.drop} max={0.5} />
      <FlashAt t={t} at={T.outro} max={0.6} d={0.3} />

      {/* cornice da telecamera */}
      <SeriesTag t={t} at={0.15} />
      <HudCorners />
      <CamHud t={t} />
      <Vignette />
      <Scanlines t={t} o={t < T.outro ? 0.4 : 0.4 * (1 - prog(t, T.outro, 0.6))} />
      <Grain o={t < T.outro ? 0.5 : 0.35} />
      <AbsoluteFill style={{ background: "#050608", opacity: 1 - easeOut(prog(t, 0, 0.2)), zIndex: 50 }} />
    </AbsoluteFill>
  );
};

const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.22 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};

const TouchDot: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: "absolute", left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: "50%", zIndex: 16, opacity: o * 0.9,
    background: "radial-gradient(circle, #ffffff99 0%, #ffffff55 55%, #ffffff00 72%)", border: "5px solid #ffffffcc", boxShadow: "0 0 30px #0008" }} />
);
const TapRing: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const d = t - at;
  if (d < -0.1 || d > 0.35) return null;
  const r = d < 0 ? 34 : 34 + 60 * easeOut(clamp01(d / 0.35));
  const o = d < 0 ? 1 - Math.abs(d) / 0.1 : 1 - clamp01(d / 0.35);
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", zIndex: 16,
    border: "6px solid #fff", opacity: o * 0.95, boxShadow: "0 0 30px #0008" }} />;
};

/* Barra "Message #lfg-ranked" di Discord, prima enorme al centro (il testo si scrive veloce), poi rimpicciolita
   fino alla posizione vera; a destra il tasto invio blurple che su mobile compare quando c'è testo. */
const HeroInput: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  const n = Math.round(ME_TEXT.length * prog(t, HOOK.type, HOOK.typed - HOOK.type));
  const H = lerp(170, 92, p), D = H, gap = lerp(22, 18, p);
  const fx = lerp(50, 250, p), fw = lerp(790, 690, p);
  const cy = lerp(960, 1439, p);
  const font = lerp(70, 36, p);
  const caret = n < ME_TEXT.length || Math.floor(t * 4) % 2 === 0;
  const press = hit(t, HOOK.send, 0.2);
  const lbl = 1 - p;
  return (
    <>
      <div style={{ position: "absolute", left: fx, top: cy - H / 2 - 110, opacity: lbl, zIndex: 13, display: "flex", alignItems: "center", gap: 14 }}>
        <Icon d={IC.hash} size={58} color={DC.muted} />
        <span style={{ font: "700 56px var(--ui)", color: DC.name }}>lfg-ranked</span>
      </div>
      <div style={{ position: "absolute", left: fx, top: cy - H / 2, width: fw, height: H, borderRadius: H / 2, background: DC.input, zIndex: 13,
        display: "flex", alignItems: "center", padding: `0 ${lerp(40, 26, p)}px 0 ${lerp(54, 34, p)}px`, boxShadow: `0 0 ${60 * lbl}px #5865f255` }}>
        <span style={{ font: `500 ${font}px var(--ui)`, color: n ? DC.name : DC.time, whiteSpace: "nowrap", overflow: "hidden" }}>
          {n ? ME_TEXT.slice(0, n) : "Message #lfg-ranked"}
          <span style={{ display: "inline-block", width: Math.max(3, font * 0.06), height: font * 1.05, marginLeft: 4, background: DC.name,
            verticalAlign: "middle", opacity: caret ? 1 : 0 }} />
        </span>
      </div>
      <div style={{ position: "absolute", left: fx + fw + gap, top: cy - D / 2, width: D, height: D, borderRadius: "50%", zIndex: 13,
        background: n ? DC.blurple : DC.input, display: "grid", placeItems: "center", transform: `scale(${1 - 0.1 * press})`,
        transition: "none" }}>
        <svg width={D * 0.46} height={D * 0.46} viewBox="0 0 24 24" fill={n ? "#fff" : DC.icon}><path d="M3.4 20.4 20.85 12.9a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.39 1.17L4 11l10 1-10 1-1.99 6.23a1 1 0 0 0 1.39 1.17Z" /></svg>
      </div>
    </>
  );
};

/* Chiusa pulita: logo dell'intro del sito, la 5a barra si riempie sul battito */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const s = T.outro;
  const frame = siteEase(prog(t, s + 0.02, 0.36));
  const bars = [0.1, 0.18, 0.26, 0.34].map((d) => siteEase(prog(t, s + d, 0.26))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.3, 0.2));
  const fill5 = t < T.fill ? 0 : backOut(prog(t, T.fill, 0.2), 2);
  const word = siteEase(prog(t, T.fill, 0.45));
  const flash = hit(t, T.fill, 0.4) * 0.85;
  const k = 1 + 0.05 * hit(t, T.fill, 0.3);
  const lineP = siteEase(prog(t, T.line, 0.25));
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill>
      <CamBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${k})` }}>
          <FiveStackLogo width={820} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontSize: 128, lineHeight: 0.98,
        opacity: lineP, transform: `translateY(${(1 - lineP) * 50}px)`, textShadow: rgb(2 + 10 * hit(t, T.line, 0.35)) }}>
        Your post<br />shouldn't <span style={{ color: "var(--info)" }}>drown.</span>
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", opacity: prog(t, T.url, 0.08) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, border: "3px solid #ffffff55", padding: "14px 30px", transform: `scale(${0.85 + 0.15 * urlP})` }}>
            <BrandSymbol size={44} fill5={1} />
            <span style={{ font: "700 54px var(--ui)", color: "var(--fg)" }}>fivestack.eu</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
