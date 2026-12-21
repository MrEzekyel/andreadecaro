/* E02 · MOFU «Stack School 01» · "Discord vs Telegram vs Five Stack" (30 s, taglio "control").
   Identità MOFU approvata: sfondo facility del sito scurito, barre gialle di avviso con "!", celle in stile bacheca,
   ✓ su riquadro giallo e ✗ rosse, etichetta gialla "STACK SCHOOL 01".
   Per ogni criterio tre "prove" affiancate, fedeli all'originale (regola del 10/12):
   - Discord mobile, tema scuro "Ash" (stessa ricostruzione di E01, avatar Clyde, gg sans → Figtree);
   - Telegram, tema notte blu (bolle #182533 / #2b5278, Roboto, avatar a gradiente con iniziali);
   - Five Stack: il markup vero del sito (classi .fs-site), bacheca, "Your request is live", filtri, pannello lobby.
   Niente tabellone fisso in alto durante le righe (richiesta dell'11/12): il tabellone con tutti i segni compare solo alla fine,
   poi il punteggio si conta (1 · 1 · 4 + growing) e chiude il logo.
   Tutti i colpi sono sui battiti di FUNNEL_MUSIC.mofu; il ✓ della riga 4 cade sul "lift" a 18.0 s. */
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile } from "remotion";
import { BrandSymbol as FsSymbol, FacilityBg, FiveStackLogo } from "../components/ui";
import { backOut, clamp01, easeIn, easeOut, hit, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";
import { BrandSymbol as SiteSymbol, LobbyCard, RankIcon, Timer, TimeBar, Spec, CodePlate, IInfo, IUser, Lobby } from "../site/Site";
import { MY_LOBBY, LOBBIES } from "../site/data";

const MUS = FUNNEL_MUSIC.mofu;
const BT = MUS.beats;
export const E02_SECONDS = MUS.dur; // 30 s

/* Roboto (font di Telegram su Android), file in public/episodes/E02 */
const fontWait = delayRender("e02-roboto");
Promise.all([400, 500, 700].map((w) =>
  new FontFace("Roboto", `url(${staticFile(`episodes/E02/roboto-latin-${w}-normal.woff2`)})`, { weight: String(w) }).load().then((f) => { document.fonts.add(f); }),
)).then(() => continueRender(fontWait)).catch(() => continueRender(fontWait));

/* ------------------------------------------------------------------ tempi (tutti su battiti) */
const ROW0 = [7, 14, 21, 28, 35]; // battito d'inizio di ogni riga (7 battiti ≈ 3.9 s)
const R = ROW0.map((i) => ({
  s: BT[i],                                  // barra gialla + pannelli
  marks: [BT[i + 3], BT[i + 4], BT[i + 5]],  // ✗ ✗ ✓ (riga 4: ✓ sul lift a 18.04)
  fly: BT[i + 6],                            // i segni volano nel tabellone
  end: BT[i + 7],
}));
const T = {
  hook: BT[0], scored: BT[2],
  heads: [BT[4], BT[5], BT[6]], // le tre "contendenti"
  dock: BT[7],                  // si stringono nell'intestazione del tabellone
  score: BT[42],                // riga del punteggio
  countDT: BT[43],
  countF: [BT[44], BT[45], BT[46], BT[47]],
  outro: BT[48], fill: BT[49], url: BT[50],
};
/* il tabellone si costruisce solo alla fine, quando escono le prove dell'ultima riga */
const TB = R[4].fly + 0.15;
const tbRow = (r: number) => TB + 0.1 + r * 0.06;

/* ------------------------------------------------------------------ contenuti */
type Kind = "ok" | "no" | "grow";
const ROWS: { label: string; short: string; marks: [Kind, Kind, Kind]; stamps: [string, string, string] }[] = [
  { label: "Your post stays visible", short: "Post stays visible", marks: ["no", "no", "ok"], stamps: ["Buried", "Buried", "Still on top"] },
  { label: "No reposting every 30 s", short: "No reposting", marks: ["no", "no", "ok"], stamps: ["Repost ×3", "Repost ×3", "Posted once"] },
  { label: "Filter by rank & language before they join", short: "Rank & language filter", marks: ["no", "no", "ok"], stamps: ["Wrong rank", "Wrong language", "Filtered first"] },
  { label: "No DMs to chase", short: "No DMs to chase", marks: ["no", "no", "ok"], stamps: ["5 DMs", "4 chats", "Joined. No DMs"] },
  { label: "Huge community", short: "Huge community", marks: ["ok", "ok", "grow"], stamps: ["", "", ""] },
];
const COLS = ["Discord", "Telegram", "Five Stack"] as const;

/* ------------------------------------------------------------------ geometria (verticale 1080x1920)
   Zone sicure: niente testo importante sopra y=220, sotto y=1500, a destra di x=940. */
const L = 60, RGT = 940;
const SB_TOP = 336, SB_HEAD = 84, ROW_H = 64, ROW_GAP = 6;
const CX = [540, 676, 812], CW = 128; // colonne del tabellone
const rowY = (r: number) => SB_TOP + SB_HEAD + 8 + r * (ROW_H + ROW_GAP);
const PX = [60, 360, 660], PW = 280; // carte delle tre contendenti (intro)
// Pannelli delle prove: Discord e Telegram affiancati sopra (larghi e bassi), Five Stack sotto a tutta larghezza, più grande.
// k = ingrandimento del contenuto (le app sono disegnate in px logici).
// Niente tabellone fisso in alto (richiesta del gruppo dell'11/12): criterio e prove sono centrati nella zona utile,
// il tabellone compare solo alla fine.
const PANEL = [
  // Altezze aumentate (richiesta del gruppo dell'11/12): si allungano verso il basso fino al limite della zona sicura (y=1500).
  { x: 60, y: 731, w: 430, h: 316, k: 1.06 }, // sotto la barra del criterio anche quando va su due righe
  { x: 510, y: 731, w: 430, h: 316, k: 1.06 },
  { x: 60, y: 1061, w: 880, h: 420, k: 0.95 },
];
const CHAT_H = PANEL[0].h / PANEL[0].k; // altezza logica delle chat
const FS_W = PANEL[2].w / PANEL[2].k, FS_H = PANEL[2].h / PANEL[2].k;
const BADGE = 104;
const LABEL_TOP = 567;

/* ------------------------------------------------------------------ palette delle app */
const DC = {
  chat: "#313338", top: "#2b2d31", input: "#383a40", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", icon: "#b5bac1", muted: "#80848e",
  blurple: "#5865f2", red: "#f23f43", green: "#23a55a", rail: "#1e1f22",
};
const AV = ["#5865f2", "#757e8a", "#3ba55c", "#faa61a", "#ed4245", "#eb459e"];
const ROLE = ["#f2f3f5", "#3498db", "#2ecc71", "#e91e63", "#f1c40f", "#f2f3f5", "#9b59b6", "#1abc9c", "#e67e22"];
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
// Telegram, dal logo ufficiale (Simple Icons, public/episodes/E02/telegram.svg): cerchio con l'aereo traforato
const TG_LOGO = "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z";
const TG = {
  bg: "#0e1621", top: "#17212b", inB: "#182533", outB: "#2b5278", text: "#f5f5f5", time: "#6d7f8f", outTime: "#7da8d3",
  accent: "#6ab2f2", unread: "#4082bc", line: "#101921", brand: "#2aabee",
};
// Colori dei nomi nei gruppi (tema scuro) e gradienti degli avatar di Telegram
const TG_NAME = ["#ff8e86", "#ffa357", "#b18fff", "#4dd6bf", "#45e8d1", "#7ad4ff", "#ff7fd5"];
const TG_AV: [string, string][] = [["#ff885e", "#ff516a"], ["#ffcd6a", "#ffa85c"], ["#82b1ff", "#665fff"], ["#a0de7e", "#54cb68"], ["#53edd6", "#28c9b7"], ["#72d5fd", "#2a9ef1"], ["#e0a2f3", "#d669ed"]];
const ROBOTO = "Roboto, 'Segoe UI', sans-serif";

/* ------------------------------------------------------------------ pezzi comuni MOFU (dall'identità approvata) */
const SchoolBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ transform: `scale(${1.03 + 0.04 * (t / E02_SECONDS)})` }}><FacilityBg /></AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10b8, #0a0c1066 45%, #0a0c10d0)" }} />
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
        <span className="fs-head" style={{ fontSize: 46, color: "var(--yellow)" }}>01</span>
      </div>
    </div>
  );
};

/* Loghi delle tre colonne */
const ColLogo: React.FC<{ c: number; size: number }> = ({ c, size }) => {
  if (c === 0) return (
    <div style={{ width: size, height: size, borderRadius: size * 0.3, background: DC.blurple, display: "grid", placeItems: "center", flexShrink: 0 }}>
      <svg viewBox="0 0 24 24" width={size * 0.64} height={size * 0.64}><path d={CLYDE} fill="#fff" /></svg>
    </div>
  );
  if (c === 1) return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" fill="#fff" />
      <defs><linearGradient id="e02tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2aabee" /><stop offset="1" stopColor="#229ed9" /></linearGradient></defs>
      <path d={TG_LOGO} fill="url(#e02tg)" />
    </svg>
  );
  return <FsSymbol size={size} fill5={1} />;
};

/* Segno: ✓ su giallo, ✗ rossa, oppure "growing" in giallo. draw 0..1 disegna il tratto. */
const MarkGlyph: React.FC<{ kind: Kind; size: number; draw: number }> = ({ kind, size, draw }) => {
  if (kind === "grow") return null;
  const ok = kind === "ok";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={ok ? "var(--notice-fg)" : "var(--red-hi)"} strokeWidth="3.4" strokeLinecap="square">
      {ok ? <path d="M4 12.5l5 5L20 6.5" strokeDasharray="30" strokeDashoffset={30 * (1 - draw)} />
        : <><path d="M6 6l12 12" strokeDasharray="18" strokeDashoffset={18 * (1 - clamp01(draw * 2))} />
            <path d="M18 6L6 18" strokeDasharray="18" strokeDashoffset={18 * (1 - clamp01(draw * 2 - 1))} /></>}
    </svg>
  );
};
const MarkBox: React.FC<{ kind: Kind; x: number; y: number; w: number; h: number; draw: number; pending?: boolean; k?: number; glyph: number; font: number; z?: number; o?: number }> = ({ kind, x, y, w, h, draw, pending, k = 1, glyph, font, z = 20, o = 1 }) => {
  const ok = kind === "ok", grow = kind === "grow";
  const bg = pending ? "var(--row)" : ok ? "var(--yellow)" : grow ? "var(--bar)" : "var(--row)";
  const line = pending ? "var(--line-2)" : ok ? "var(--yellow)" : grow ? "var(--yellow)" : "var(--line-2)";
  const foot = pending ? "var(--line)" : ok ? "var(--warn)" : grow ? "var(--warn)" : "var(--red-hi)";
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: z, display: "grid", placeItems: "center",
      background: bg, border: `2px solid ${line}`, borderBottom: `${Math.max(4, h * 0.08)}px solid ${foot}`, transform: `scale(${k})`,
      boxShadow: "0 10px 30px #0008", opacity: (pending ? 0.55 : 1) * o }}>
      {pending ? null : grow
        ? <span className="fs-head" style={{ fontSize: font, color: "var(--yellow)", opacity: draw }}>Growing</span>
        : <MarkGlyph kind={kind} size={glyph} draw={draw} />}
    </div>
  );
};

/* Timbro sul pannello */
const Stamp: React.FC<{ t: number; at: number; text: string; good: boolean }> = ({ t, at, text, good }) => {
  if (!text || t < at) return null;
  const p = backOut(prog(t, at + 0.04, 0.22), 1.3);
  const col = good ? "var(--yellow)" : "var(--red-hi)";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 84, display: "flex", justifyContent: "center", zIndex: 8, pointerEvents: "none" }}>
      <div style={{ transform: `rotate(-7deg) scale(${lerp(1.8, 1, p)})`, opacity: prog(t, at + 0.04, 0.06), border: `5px solid ${col}`, background: "#0a0c10d9",
        padding: "6px 14px", maxWidth: 250, textAlign: "center" }}>
        <span className="fs-head" style={{ fontSize: 40, lineHeight: 0.95, color: col, display: "block" }}>{text}</span>
      </div>
    </div>
  );
};

/* Mirino giallo che segue il "tuo" messaggio dentro un pannello */
const Track: React.FC<{ y: number; h: number; o: number; label?: string }> = ({ y, h, o, label }) => {
  const Lc = 18, W = 4, col = "var(--yellow)";
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: Lc, height: Lc, ...s }} />;
  return (
    <div style={{ position: "absolute", left: 4, right: 4, top: y - 2, height: h + 4, opacity: o, zIndex: 6, pointerEvents: "none" }}>
      {c({ left: 0, top: 0, borderLeft: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ right: 0, top: 0, borderRight: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ left: 0, bottom: 0, borderLeft: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      {c({ right: 0, bottom: 0, borderRight: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      {label ? <div style={{ position: "absolute", right: 0, top: -2, background: col, padding: "0 7px", height: 26, display: "flex", alignItems: "center" }}>
        <span className="fs-head" style={{ fontSize: 24, color: "var(--notice-fg)" }}>{label}</span></div> : null}
    </div>
  );
};

/* Pila di messaggi dal basso: chi arriva dopo spinge in su */
type Item = { at: number; h: number };
const stack = (items: Item[], lt: number, bottom: number) => {
  const ys: number[] = new Array(items.length);
  let above = 0;
  for (let i = items.length - 1; i >= 0; i--) {
    const a = items[i].at < 0 ? 1 : siteEase(prog(lt, items[i].at, 0.12));
    ys[i] = bottom - items[i].h - above + (1 - a) * 18;
    above += items[i].h * a;
  }
  return ys;
};

/* ================================================================== DISCORD (mobile, tema "Ash") */
const DAvatar: React.FC<{ color: string; size?: number; status?: boolean }> = ({ color, size = 34, status }) => (
  <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
    <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "grid", placeItems: "center" }}>
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={CLYDE} fill="#fff" /></svg>
    </div>
    {status ? <div style={{ position: "absolute", right: -2, bottom: -2, width: size * 0.36, height: size * 0.36, borderRadius: "50%", background: DC.green, border: `3px solid ${DC.chat}` }} /> : null}
  </div>
);
const DIcon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 22, color = DC.icon, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>
);
const DI = {
  hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17",
  menu: "M4 6h16M4 12h16M4 18h16",
  plus: "M12 5v14M5 12h14",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4.2-4.2",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  back: "M15 18l-6-6 6-6",
  at: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1",
};
const DHeader: React.FC<{ title: string; dm?: boolean; right?: React.ReactNode }> = ({ title, dm, right }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 50, background: DC.top, borderBottom: "1px solid #1f2023", display: "flex", alignItems: "center", gap: 7, padding: "0 12px", zIndex: 5 }}>
    <DIcon d={dm ? DI.back : DI.menu} size={22} />
    {dm ? <DAvatar color={AV[3]} size={24} /> : <DIcon d={DI.hash} size={20} color={DC.muted} />}
    <span style={{ font: "700 18px var(--ui)", color: DC.name, whiteSpace: "nowrap" }}>{title}</span>
    <span style={{ flex: 1 }} />
    {right ?? <DIcon d={DI.people} size={22} />}
  </div>
);
const DInput: React.FC<{ ph: string }> = ({ ph }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, background: DC.chat, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", zIndex: 5 }}>
    <div style={{ width: 34, height: 34, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><DIcon d={DI.plus} size={18} /></div>
    <div style={{ flex: 1, height: 36, borderRadius: 18, background: DC.input, display: "flex", alignItems: "center", padding: "0 14px" }}>
      <span style={{ font: "500 14px var(--ui)", color: DC.time, whiteSpace: "nowrap", overflow: "hidden" }}>{ph}</span>
    </div>
  </div>
);
type DMsg = { at: number; name: string; text: string; time: string; me?: boolean; c?: number; tag?: string; hl?: string };
const D_ROW = 58;
const DRow: React.FC<{ m: DMsg; y: number; o: number }> = ({ m, y, o }) => {
  const k = (m.c ?? 0);
  const color = m.me ? DC.name : ROLE[k % ROLE.length];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: D_ROW, opacity: o, display: "flex", gap: 10, padding: "8px 10px 0 12px" }}>
      <DAvatar color={m.me ? DC.blurple : AV[(k * 5 + 1) % AV.length]} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ font: "600 16px var(--ui)", color, whiteSpace: "nowrap" }}>{m.name}</span>
          <span style={{ font: "500 11px var(--ui)", color: DC.time, whiteSpace: "nowrap" }}>{m.time}</span>
        </div>
        <div style={{ font: "500 16px/21px var(--ui)", color: DC.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {m.hl ? <>{m.text.split(m.hl)[0]}<span style={{ background: "#f23f4333", color: "#ff8a8d", boxShadow: "0 2px 0 #f23f43" }}>{m.hl}</span>{m.text.split(m.hl)[1]}</> : m.text}
        </div>
      </div>
    </div>
  );
};

const NAMES = ["nightowl", "zeroping", "kraken77", "vex", "m4rco", "deadzone", "lowkey", "byte", "Hollow", "spinx", "tilted", "Nova", "pixel", "drift", "ghostkey", "r3d", "Sami", "luca_ita", "thermite.", "frostbite"];
const LINES = ["LF2 champ only", "need 1 gold eu", "anyone??", "+1", "dm me", "LF1 plat no mic ok", "who's on", "need diamond entry", "add me", "LF3 chill",
  "1 more emerald", "inv pls", "still need 1?", "LF1 crossplay", "LF1 NOW", "ranked?", "anyone EU west?", "LF4 unranked"];
const ME = "LF1 ranked · Plat · EU · mic";

/* flusso di messaggi con il tuo in mezzo */
const floodMsgs = (lt0: number, meAt: number, from: number, to: number, seed: number, mine: number[] = [meAt]) => {
  const out: DMsg[] = [];
  for (let i = 0; i < 4; i++) out.push({ at: -1, name: NAMES[(seed + i * 3) % NAMES.length], text: LINES[(seed + i * 5) % LINES.length], time: "21:03", c: seed + i });
  mine.forEach((a, j) => out.push({ at: a, name: "You", text: ME, time: j < 2 ? "21:04" : "21:05", me: true, tag: mine.length > 1 ? `×${j + 1}` : undefined }));
  let a = from, k = 0;
  while (a < to) {
    out.push({ at: a, name: NAMES[(seed + 7 + k * 3) % NAMES.length], text: LINES[(seed + 3 + k * 7) % LINES.length], time: "21:04", c: seed + 5 + k });
    a += lerp(0.2, 0.06, clamp01((a - from) / (to - from)));
    k++;
  }
  return out.sort((p, q) => p.at - q.at);
};
const D_FLOOD = floodMsgs(0, 0.3, 0.7, 1.62, 0);
const D_REPOST = (() => {
  const mine = [0.2, 0.78, 1.36];
  const out: DMsg[] = [];
  for (let i = 0; i < 3; i++) out.push({ at: -1, name: NAMES[(i * 4 + 2) % NAMES.length], text: LINES[(i * 3 + 4) % LINES.length], time: "21:03", c: i + 2 });
  mine.forEach((a, j) => out.push({ at: a, name: "You", text: ME, time: j < 2 ? "21:04" : "21:05", me: true, tag: `×${j + 1}` }));
  [0.45, 0.6, 1.0, 1.15, 1.55].forEach((a, k) => out.push({ at: a, name: NAMES[(k * 5 + 1) % NAMES.length], text: LINES[(k * 7 + 2) % LINES.length], time: "21:04", c: k + 7 }));
  return out.sort((p, q) => p.at - q.at);
})();
const D_DM: DMsg[] = [
  { at: -1, name: "You", text: "LF1 ranked, plat+, EU", time: "21:04", me: true },
  { at: 0.3, name: "kraken77", text: "me!! inv", time: "21:05", c: 2 },
  { at: 0.7, name: "You", text: "what rank?", time: "21:05", me: true },
  { at: 1.1, name: "kraken77", text: "copper but i'm good", time: "21:06", c: 2, hl: "copper" },
];

const DiscordChat: React.FC<{ lt: number; msgs: DMsg[]; title: string; dm?: boolean; track?: boolean }> = ({ lt, msgs, title, dm, track = true }) => {
  const items = msgs.map((m) => ({ at: m.at, h: D_ROW }));
  const ys = stack(items, lt, CHAT_H - 56);
  return (
    <AbsoluteFill style={{ background: DC.chat }}>
      {msgs.map((m, i) => (m.at < 0 || lt >= m.at) && ys[i] > -D_ROW ? <DRow key={i} m={m} y={ys[i]} o={m.at < 0 ? 1 : clamp01(prog(lt, m.at, 0.06))} /> : null)}
      {track ? msgs.map((m, i) => (m.me && (m.at < 0 || lt >= m.at) && ys[i] > 40 ? <Track key={"k" + i} y={ys[i]} h={D_ROW} o={clamp01(prog(lt, m.at + 0.05, 0.1))} label={m.tag} /> : null)) : null}
      <DHeader title={title} dm={dm} />
      <DInput ph={dm ? `Message @${title}` : `Message #${title}`} />
    </AbsoluteFill>
  );
};

/* Lista dei messaggi diretti (scheda "Messages" del mobile) */
const D_DMS = [
  { at: 0.15, name: "kraken77", text: "u still need 1?", n: 2 },
  { at: 0.4, name: "vex", text: "im in", n: 1 },
  { at: 0.65, name: "Nova", text: "code??", n: 3 },
  { at: 0.9, name: "drift", text: "hello?", n: 1 },
  { at: 1.15, name: "m4rco", text: "inv me pls", n: 2 },
];
const DiscordDMs: React.FC<{ lt: number }> = ({ lt }) => (
  <AbsoluteFill style={{ background: DC.chat }}>
    <div style={{ position: "absolute", left: 14, top: 12, font: "800 22px var(--ui)", color: DC.name }}>Messages</div>
    <div style={{ position: "absolute", left: 12, right: 12, top: 50, height: 34, borderRadius: 17, background: DC.rail, display: "flex", alignItems: "center", gap: 8, padding: "0 12px" }}>
      <DIcon d={DI.search} size={16} color={DC.muted} /><span style={{ font: "500 14px var(--ui)", color: DC.muted }}>Search</span>
    </div>
    {D_DMS.map((d, i) => {
      if (lt < d.at) return null;
      const p = siteEase(prog(lt, d.at, 0.15));
      // il nuovo DM entra in cima e spinge giù gli altri
      const newer = D_DMS.filter((e) => e.at > d.at && lt >= e.at).reduce((s, e) => s + siteEase(prog(lt, e.at, 0.15)), 0);
      return (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 96 + newer * 58, height: 58, opacity: p, transform: `translateX(${(1 - p) * 40}px)`,
          display: "flex", alignItems: "center", gap: 10, padding: "0 12px" }}>
          <div style={{ position: "relative" }}>
            <DAvatar color={AV[(i * 2 + 1) % AV.length]} size={40} />
            <div style={{ position: "absolute", right: -5, bottom: -4, minWidth: 20, height: 20, borderRadius: 10, background: DC.red, border: `3px solid ${DC.chat}`,
              display: "grid", placeItems: "center", font: "800 11px var(--ui)", color: "#fff", padding: "0 4px" }}>{d.n}</div>
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ font: "700 16px var(--ui)", color: DC.name }}>{d.name}</div>
            <div style={{ font: "600 14px var(--ui)", color: DC.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.text}</div>
          </div>
          <span style={{ font: "500 11px var(--ui)", color: DC.time }}>now</span>
        </div>
      );
    })}
  </AbsoluteFill>
);

/* Lista membri che scorre veloce (riga "Huge community") */
const MEMBER_NAMES = [...NAMES, "AshMain", "KAPKAN", "mira_mi", "Doc", "ela.exe", "sledgy", "Wamai", "jägerbomb", "Valk", "Pulse", "Echo", "Fuze", "Bandit", "Thatcher"];
const DiscordMembers: React.FC<{ lt: number }> = ({ lt }) => {
  const off = 600 * easeIn(clamp01(lt / 2.2)) + 120 * lt;
  return (
    <AbsoluteFill style={{ background: DC.chat, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50 - (off % 48) - 48, bottom: 0 }}>
        {Array.from({ length: 12 }, (_, j) => {
          const i = j + Math.floor(off / 48);
          return (
            <div key={j} style={{ height: 48, display: "flex", alignItems: "center", gap: 10, padding: "0 14px" }}>
              <DAvatar color={AV[(i * 7) % AV.length]} size={32} status />
              <span style={{ font: "600 16px var(--ui)", color: ROLE[(i * 4) % ROLE.length] }}>{MEMBER_NAMES[(i * 7) % MEMBER_NAMES.length]}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 50, background: DC.top, display: "flex", alignItems: "center", padding: "0 14px", gap: 8, zIndex: 5 }}>
        <DIcon d={DI.people} size={22} /><span style={{ font: "700 18px var(--ui)", color: DC.name }}>Members</span>
      </div>
      <div style={{ position: "absolute", left: 14, top: 58, font: "700 12px var(--ui)", color: DC.time, letterSpacing: ".04em", zIndex: 4, background: DC.chat, padding: "2px 0" }}>ONLINE</div>
    </AbsoluteFill>
  );
};

/* ================================================================== TELEGRAM (tema notte) */
const TAvatar: React.FC<{ i: number; size: number; label: string }> = ({ i, size, label }) => {
  const [a, b] = TG_AV[i % TG_AV.length];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(180deg, ${a}, ${b})`, display: "grid", placeItems: "center", flexShrink: 0 }}>
      <span style={{ font: `500 ${size * 0.4}px ${ROBOTO}`, color: "#fff" }}>{label}</span>
    </div>
  );
};
const TIcon: React.FC<{ d: string; size?: number; color?: string }> = ({ d, size = 22, color = "#aab4bf" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>
);
const TI = {
  back: "M19 12H5M11 18l-6-6 6-6",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  menu: "M4 6h16M4 12h16M4 18h16",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4.2-4.2",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01",
  clip: "M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
};
const THeader: React.FC<{ title: string; sub: string; subAccent?: boolean; av: number; avLabel: string }> = ({ title, sub, subAccent, av, avLabel }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 52, background: TG.top, display: "flex", alignItems: "center", gap: 9, padding: "0 10px", zIndex: 5, boxShadow: "0 1px 3px #0006" }}>
    <TIcon d={TI.back} size={21} />
    <TAvatar i={av} size={32} label={avLabel} />
    <div style={{ minWidth: 0, flex: 1 }}>
      <div style={{ font: `500 16px/1.15 ${ROBOTO}`, color: TG.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
      <div style={{ font: `400 12.5px/1.2 ${ROBOTO}`, color: subAccent ? TG.accent : TG.time, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
    </div>
    <TIcon d={TI.dots} size={22} />
  </div>
);
const TInput: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 48, background: TG.top, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", zIndex: 5 }}>
    <TIcon d={TI.smile} size={22} />
    <span style={{ font: `400 15px ${ROBOTO}`, color: TG.time, flex: 1 }}>Message</span>
    <TIcon d={TI.clip} size={20} />
    <TIcon d={TI.mic} size={21} />
  </div>
);
const Checks: React.FC = () => (
  <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke={TG.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 5.5l3 3 6-7.5M7 8.5l1 0 6-7.5" /></svg>
);
type TMsg = { at: number; name: string; text: string; time: string; me?: boolean; c?: number; tag?: string; hl?: string };
const tH = (m: TMsg) => (m.me ? 40 : 58) + 6;
const TBubble: React.FC<{ m: TMsg; y: number; o: number }> = ({ m, y, o }) => {
  const c = m.c ?? 0;
  return (
    <div style={{ position: "absolute", left: m.me ? undefined : 8, right: m.me ? 8 : undefined, top: y, opacity: o, maxWidth: 236, display: "flex", gap: 6, alignItems: "flex-end" }}>
      {!m.me ? <TAvatar i={c} size={26} label={m.name[0].toUpperCase()} /> : null}
      <div style={{ background: m.me ? TG.outB : TG.inB, borderRadius: m.me ? "13px 13px 4px 13px" : "13px 13px 13px 4px", padding: "5px 9px 5px 10px", minWidth: 0 }}>
        {!m.me ? <div style={{ font: `500 13px/1.25 ${ROBOTO}`, color: TG_NAME[c % TG_NAME.length], whiteSpace: "nowrap" }}>{m.name}</div> : null}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 7 }}>
          <span style={{ font: `400 15px/1.35 ${ROBOTO}`, color: TG.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {m.hl ? <>{m.text.split(m.hl)[0]}<span style={{ background: "#f23f4333", color: "#ff9a96", boxShadow: "0 2px 0 #ff4432" }}>{m.hl}</span>{m.text.split(m.hl)[1]}</> : m.text}
          </span>
          <span style={{ font: `400 11px ${ROBOTO}`, color: m.me ? TG.outTime : TG.time, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 3, marginBottom: 1 }}>{m.time}{m.me ? <Checks /> : null}</span>
        </div>
      </div>
    </div>
  );
};
const ME_T = "LF1 ranked plat EU mic";
const T_FLOOD: TMsg[] = (() => {
  const out: TMsg[] = [
    { at: -1, name: "Hollow", text: "anyone eu?", time: "21:03", c: 1 },
    { at: -1, name: "luca_ita", text: "cerco 1 ps5", time: "21:03", c: 3 },
    { at: 0.38, name: "You", text: ME_T, time: "21:04", me: true },
  ];
  let a = 0.75, k = 0;
  while (a < 1.62) {
    out.push({ at: a, name: NAMES[(k * 3 + 4) % NAMES.length], text: LINES[(k * 5 + 1) % LINES.length], time: "21:04", c: k + 2 });
    a += lerp(0.2, 0.07, clamp01((a - 0.75) / 0.87));
    k++;
  }
  return out;
})();
const T_REPOST: TMsg[] = (() => {
  const out: TMsg[] = [{ at: -1, name: "spinx", text: "LF2 gold", time: "21:03", c: 4 }];
  [0.25, 0.83, 1.41].forEach((a, j) => out.push({ at: a, name: "You", text: ME_T, time: j < 2 ? "21:04" : "21:05", me: true, tag: `×${j + 1}` }));
  [0.5, 0.66, 1.06, 1.22].forEach((a, k) => out.push({ at: a, name: NAMES[(k * 5 + 3) % NAMES.length], text: LINES[(k * 3 + 6) % LINES.length], time: "21:04", c: k + 1 }));
  return out.sort((p, q) => p.at - q.at);
})();
const T_LANG: TMsg[] = [
  { at: -1, name: "You", text: ME_T, time: "21:04", me: true },
  { at: 0.3, name: "luca_ita", text: "ci sono! 🙋", time: "21:05", c: 3 },
  { at: 0.7, name: "You", text: "you speak english?", time: "21:05", me: true },
  { at: 1.1, name: "luca_ita", text: "no sorry, solo ita", time: "21:06", c: 3, hl: "solo ita" },
];
const TelegramChat: React.FC<{ lt: number; msgs: TMsg[]; title: string; sub: string; subAccent?: boolean; av: number; avLabel: string; track?: boolean }> = ({ lt, msgs, title, sub, subAccent, av, avLabel, track = true }) => {
  const ys = stack(msgs.map((m) => ({ at: m.at, h: tH(m) })), lt, CHAT_H - 54);
  return (
    <AbsoluteFill style={{ background: TG.bg }}>
      {msgs.map((m, i) => (m.at < 0 || lt >= m.at) && ys[i] > -70 ? <TBubble key={i} m={m} y={ys[i]} o={m.at < 0 ? 1 : clamp01(prog(lt, m.at, 0.06))} /> : null)}
      {track ? msgs.map((m, i) => (m.me && (m.at < 0 || lt >= m.at) && ys[i] > 46 ? <Track key={"k" + i} y={ys[i] - 2} h={tH(m) - 2} o={clamp01(prog(lt, m.at + 0.05, 0.1))} label={m.tag} /> : null)) : null}
      <THeader title={title} sub={sub} subAccent={subAccent} av={av} avLabel={avLabel} />
      <TInput />
    </AbsoluteFill>
  );
};
const T_CHATS = [
  { at: 0.15, name: "Nova", text: "still need 1?", n: 2, time: "21:05" },
  { at: 0.42, name: "kraken77", text: "send code", n: 1, time: "21:05" },
  { at: 0.69, name: "pixel", text: "hello??", n: 3, time: "21:06" },
  { at: 0.96, name: "ghostkey", text: "im plat 2 can i join", n: 1, time: "21:06" },
];
const TelegramList: React.FC<{ lt: number }> = ({ lt }) => (
  <AbsoluteFill style={{ background: TG.top }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 52, display: "flex", alignItems: "center", gap: 14, padding: "0 12px", boxShadow: "0 1px 3px #0006", zIndex: 5, background: TG.top }}>
      <TIcon d={TI.menu} size={22} /><span style={{ font: `500 18px ${ROBOTO}`, color: TG.text, flex: 1 }}>Telegram</span><TIcon d={TI.search} size={21} />
    </div>
    {T_CHATS.map((d, i) => {
      if (lt < d.at) return null;
      const p = siteEase(prog(lt, d.at, 0.15));
      const newer = T_CHATS.filter((e) => e.at > d.at && lt >= e.at).reduce((s, e) => s + siteEase(prog(lt, e.at, 0.15)), 0);
      return (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 54 + newer * 64, height: 64, opacity: p, transform: `translateX(${(1 - p) * 40}px)`,
          display: "flex", alignItems: "center", gap: 10, padding: "0 10px", borderBottom: `1px solid ${TG.line}` }}>
          <TAvatar i={i + 2} size={44} label={d.name[0].toUpperCase()} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ font: `500 15px ${ROBOTO}`, color: TG.text }}>{d.name}</span>
              <span style={{ font: `400 11px ${ROBOTO}`, color: TG.time }}>{d.time}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <span style={{ font: `400 14px ${ROBOTO}`, color: "#8d9ba8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.text}</span>
              <span style={{ minWidth: 20, height: 20, borderRadius: 10, background: TG.unread, color: "#fff", font: `500 12px ${ROBOTO}`, display: "grid", placeItems: "center", padding: "0 6px" }}>{d.n}</span>
            </div>
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);
const TelegramMembers: React.FC<{ lt: number }> = ({ lt }) => {
  const off = 620 * easeIn(clamp01(lt / 2.2)) + 120 * lt;
  return (
    <AbsoluteFill style={{ background: TG.top, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 52 - (off % 52) - 52, bottom: 0 }}>
        {Array.from({ length: 11 }, (_, j) => {
          const i = j + Math.floor(off / 52);
          const on = i % 3 === 0;
          const nm = MEMBER_NAMES[(i * 5 + 3) % MEMBER_NAMES.length];
          return (
            <div key={j} style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 12px" }}>
              <TAvatar i={i} size={36} label={nm[0].toUpperCase()} />
              <div>
                <div style={{ font: `500 15px ${ROBOTO}`, color: TG.text }}>{nm}</div>
                <div style={{ font: `400 12.5px ${ROBOTO}`, color: on ? TG.accent : TG.time }}>{on ? "online" : "last seen recently"}</div>
              </div>
            </div>
          );
        })}
      </div>
      <THeader title="R6 Siege LFG" sub="Members" av={5} avLabel="R6" />
    </AbsoluteFill>
  );
};

/* ================================================================== FIVE STACK (markup del sito) */
const FS_K = 1; // il sito a 280px logici, scala 1
const MiniSite: React.FC<{ page: "board" | "post"; children: React.ReactNode }> = ({ page, children }) => (
  <div className="fs-site" style={{ position: "absolute", left: 0, top: 0, width: FS_W / FS_K, height: FS_H / FS_K, transform: `scale(${FS_K})`, transformOrigin: "0 0" }}>
    <div className="app-screen" style={{ height: FS_H / FS_K, minHeight: 0, overflow: "hidden", position: "relative" }}>
      <div className="facility-bg" aria-hidden style={{ position: "absolute" }} />
      <nav className="navbar" style={{ position: "relative", zIndex: 5, height: 50 }}>
        <div className="nav-inner" style={{ padding: "0 10px" }}>
          <span className="brand"><SiteSymbol /><span className="brand-name" style={{ fontSize: 19 }}>Five Stack</span></span>
          <span className={`navlink ${page === "board" ? "active" : ""}`} style={{ fontSize: 18, padding: "0 8px 11px" }}>Board</span>
          <span className={`navlink ${page === "post" ? "active" : ""}`} style={{ fontSize: 18, padding: "0 8px 11px" }}>Post</span>
        </div>
      </nav>
      {children}
    </div>
  </div>
);
const NEW_LOBBY: Lobby = { ...MY_LOBBY };
const FsBoardTop: React.FC<{ lt: number }> = ({ lt }) => (
  <MiniSite page="board">
    <main className="page-shell" style={{ padding: "10px 10px 0", display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, alignItems: "start" }}>
      <div className="section-bar" style={{ gridColumn: "1 / -1", margin: "0 0 8px", padding: "7px 12px", fontSize: 15 }}><span>Active lobbies <b>(4)</b></span></div>
      <div style={{ position: "relative" }}>
        <LobbyCard l={NEW_LOBBY} isNew secondsLeft={598 - lt} />
        <Track y={0} h={232} o={clamp01(prog(lt, 0.3, 0.15))} label={lt >= 1.5 ? "Still here" : "Your post"} />
      </div>
      <LobbyCard l={LOBBIES[2]} secondsLeft={377 - lt} />
    </main>
  </MiniSite>
);
const FsPublished: React.FC<{ lt: number }> = ({ lt }) => {
  const s = 600 - Math.max(0, lt - 0.2);
  return (
    <MiniSite page="post">
      <main className="page-shell" style={{ padding: "14px 14px 0", display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, alignItems: "start", columnGap: 22 }}>
        <div>
          <div className="over">Post</div>
          <h1 style={{ fontSize: 44 }}>Your request is live</h1>
          <div className="online-timer-block" style={{ margin: "4px 0 10px" }}><Timer s={s} big /><TimeBar s={s} /></div>
        </div>
        <div>
          <Spec l={MY_LOBBY} />
          <div style={{ margin: "10px 0" }}><CodePlate code={MY_LOBBY.code} /></div>
          <div className="notice info" style={{ fontSize: 14, padding: "8px 12px" }}><IInfo size={20} /><span>The post stays up until you close it or it expires.</span></div>
        </div>
      </main>
    </MiniSite>
  );
};
const FsFilters: React.FC<{ lt: number }> = ({ lt }) => {
  const rankOn = lt >= 0.45, langOn = lt >= 0.85;
  const press = (a: number) => 1 - 0.05 * hit(lt, a, 0.2);
  const cardP = siteEase(prog(lt, 1.15, 0.25));
  return (
    <MiniSite page="board">
      <main className="page-shell" style={{ padding: "12px 12px 0", display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, alignItems: "start" }}>
        <div className="filters" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
          <label className="filter-drop" style={{ fontSize: 13, minHeight: 44, transform: `scale(${press(0.45)})`, borderColor: rankOn ? "var(--yellow)" : undefined }}>
            <span>My rank</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--fg)", fontSize: 14 }}>{rankOn ? <><RankIcon rank="platino" size={22} />Platinum</> : "All"}</span>
          </label>
          <label className="filter-drop" style={{ fontSize: 13, minHeight: 44, transform: `scale(${press(0.85)})`, borderColor: langOn ? "var(--yellow)" : undefined }}>
            <span>Lobby language</span><span style={{ color: "var(--fg)", fontSize: 14 }}>{langOn ? "English" : "All"}</span>
          </label>
        </div>
        <div>
          <div className="section-bar" style={{ margin: "0 0 8px", padding: "7px 12px", fontSize: 15 }}><span>Active lobbies <b>({lt >= 1.15 ? 1 : 8})</b></span></div>
          <div style={{ opacity: lt >= 1.15 ? cardP : 0.35, transform: `translateY(${(1 - cardP) * 16}px)` }}>
            <LobbyCard l={lt >= 1.15 ? MY_LOBBY : LOBBIES[4]} secondsLeft={lt >= 1.15 ? 540 : 244} />
          </div>
        </div>
      </main>
    </MiniSite>
  );
};
const FsSquad: React.FC<{ lt: number }> = ({ lt }) => {
  const joined = lt >= 1.2 ? 1 : 0;
  const jp = siteEase(prog(lt, 1.2, 0.25));
  const rows = ["You", "Teammate", "Teammate", "Teammate", joined ? "Player found" : "Empty slot"];
  return (
    <MiniSite page="post">
      <main className="page-shell" style={{ padding: "12px 12px 0" }}>
        <aside className="squad-panel" style={{ padding: "12px 12px", width: "100%", minWidth: 0, boxSizing: "border-box" }}>
          <div className="squad-title"><h2>Your lobby</h2><span className="group-count">{4 + joined}/5</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 10 }}>
          {rows.map((r, i) => {
            const isNew = i === 4 && joined;
            return (
              <div key={i} className={`squad-row ${i === 0 || isNew ? "sel" : ""} ${i === 4 && !joined ? "empty" : ""}`}
                style={{ height: 44, marginBottom: 5, transform: isNew ? `scale(${1 + 0.06 * hit(lt, 1.2, 0.35)})` : undefined, opacity: isNew ? 0.4 + 0.6 * jp : 1 }}>
                <div className={`avatar ${i === 0 ? "question" : ""}`} style={{ width: 32, height: 32 }}>{i === 0 ? "?" : i === 4 && !joined ? null : <IUser size={18} />}</div>
                <span className="row-name" style={{ fontSize: 15 }}>{r}</span>
              </div>
            );
          })}
          </div>
          <div className="notice info" style={{ fontSize: 14, padding: "8px 12px" }}><IInfo size={20} /><span>{joined ? "Squad complete." : "Looking for 1 player."}</span></div>
        </aside>
      </main>
    </MiniSite>
  );
};
const FsGrowing: React.FC<{ lt: number }> = ({ lt }) => (
  <MiniSite page="board">
    <main className="page-shell" style={{ padding: "10px 10px 0", display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, alignItems: "start", transform: `translateY(${-20 * easeOut(clamp01(lt / 2.5))}px)` }}>
      <div className="section-bar" style={{ gridColumn: "1 / -1", margin: "0 0 8px", padding: "7px 12px", fontSize: 15 }}><span>Active lobbies <b>({LOBBIES.length})</b></span></div>
      <LobbyCard l={LOBBIES[0]} secondsLeft={512 - lt} />
      <LobbyCard l={LOBBIES[2]} secondsLeft={377 - lt} />
    </main>
  </MiniSite>
);

/* ------------------------------------------------------------------ pannello di una prova */
const Panel: React.FC<{ r: number; c: number; t: number }> = ({ r, c, t }) => {
  const row = R[r];
  const lt = t - row.s;
  const inP = siteEase(prog(t, row.s + 0.1 + c * 0.07, 0.3));
  const out = siteEase(prog(t, row.fly + 0.05, 0.3));
  if (inP <= 0 || out >= 1) return null;
  const markAt = row.marks[c];
  const kind = ROWS[r].marks[c];
  const bad = kind === "no";
  const dim = bad ? 1 - 0.35 * prog(t, markAt, 0.2) : 1;
  const pop = hit(t, markAt, 0.3);
  let body: React.ReactNode = null;
  if (c === 0) body = r === 0 ? <DiscordChat lt={lt} msgs={D_FLOOD} title="lfg-ranked" />
    : r === 1 ? <DiscordChat lt={lt} msgs={D_REPOST} title="lfg-ranked" />
    : r === 2 ? <DiscordChat lt={lt} msgs={D_DM} title="kraken77" dm track={false} />
    : r === 3 ? <DiscordDMs lt={lt} /> : <DiscordMembers lt={lt} />;
  if (c === 1) body = r === 0 ? <TelegramChat lt={lt} msgs={T_FLOOD} title="R6 Siege LFG" sub="Nova is typing…" subAccent av={5} avLabel="R6" />
    : r === 1 ? <TelegramChat lt={lt} msgs={T_REPOST} title="R6 Siege LFG" sub="pixel is typing…" subAccent av={5} avLabel="R6" />
    : r === 2 ? <TelegramChat lt={lt} msgs={T_LANG} title="luca_ita" sub="online" subAccent av={3} avLabel="L" track={false} />
    : r === 3 ? <TelegramList lt={lt} /> : <TelegramMembers lt={lt} />;
  if (c === 2) body = r === 0 ? <FsBoardTop lt={lt} /> : r === 1 ? <FsPublished lt={lt} /> : r === 2 ? <FsFilters lt={lt} /> : r === 3 ? <FsSquad lt={lt} /> : <FsGrowing lt={lt} />;
  const good = kind !== "no";
  const P = PANEL[c];
  return (
    <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, zIndex: 10,
      opacity: inP * (1 - out), transform: `translateY(${(1 - inP) * 70 + out * 30}px) scale(${(1 - 0.08 * out) * (1 + 0.035 * pop)})` }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: `2px solid ${t >= markAt ? (good ? "var(--yellow)" : "var(--red-hi)") : "var(--line-2)"}`,
        boxShadow: "0 18px 50px #000b" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: P.w / P.k, height: P.h / P.k, transform: `scale(${P.k})`, transformOrigin: "0 0",
          filter: dim < 1 ? `brightness(${dim}) saturate(${0.5 + dim * 0.5})` : undefined }}>{body}</div>
      </div>
      {/* fermo sul "tuo" messaggio sparito: indicatore in alto */}
      {r === 0 && c < 2 && lt > 1.25 && t < markAt ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 56, display: "flex", justifyContent: "center", zIndex: 7, opacity: Math.sin(t * 18) > -0.2 ? 1 : 0.3 }}>
          <div style={{ background: "var(--yellow)", padding: "0 10px", height: 30, display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--notice-fg)" strokeWidth="3"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            <span className="fs-head" style={{ fontSize: 24, color: "var(--notice-fg)" }}>Your post</span>
          </div>
        </div>
      ) : null}
      <Stamp t={t} at={markAt} text={ROWS[r].stamps[c]} good={good} />
    </div>
  );
};

/* ------------------------------------------------------------------ barra gialla del criterio */
const LabelBar: React.FC<{ r: number; t: number }> = ({ r, t }) => {
  const row = R[r];
  if (t < row.s) return null;
  const out = siteEase(prog(t, row.fly, 0.35));
  if (out >= 1) return null;
  const label = ROWS[r].label;
  const chars = Math.round(label.length * prog(t, row.s + 0.06, 0.32));
  // all'uscita sale un poco e sparisce insieme alle prove (il tabellone arriva solo alla fine)
  const dy = -40 * out;
  return (
    <div style={{ position: "absolute", left: L, width: RGT - L, top: LABEL_TOP, display: "flex", alignItems: "stretch", zIndex: 12,
      transform: `translateY(${dy}px) scale(${lerp(1, 0.94, out)})`, transformOrigin: "left top", opacity: 1 - out }}>
      <div style={{ background: "var(--bar)", borderBottom: "8px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 18px",
        transform: `scaleY(${siteEase(prog(t, row.s, 0.16))})` }}>
        <span className="fs-head" style={{ fontSize: 58, color: "var(--yellow)" }}>0{r + 1}</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18, background: "var(--yellow)", color: "var(--notice-fg)", padding: "14px 22px",
        borderBottom: "8px solid var(--warn)", minHeight: 96, transform: `scaleX(${siteEase(prog(t, row.s, 0.2))})`, transformOrigin: "left center" }}>
        <AlertGlyph size={50} />
        <span className="fs-head" style={{ fontSize: 58, lineHeight: 1.0, color: "var(--notice-fg)" }}>
          {label.slice(0, chars)}<span style={{ visibility: "hidden" }}>{label.slice(chars)}</span>
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ tabellone */
const sbShift = (_t: number) => 250; // il tabellone sta solo al centro, alla fine

/* Intestazioni: prima tre carte grandi (le contendenti) che escono quando parte la riga 1;
   alla fine ricompaiono piccole come colonne del tabellone */
const Heads: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.heads[0]) return null;
  const ex = siteEase(prog(t, T.dock - 0.12, 0.3)); // uscita delle carte grandi
  const table = t >= TB;
  if (!table && ex >= 1) return null;
  const m = table ? 1 : 0;
  const dy = sbShift(t);
  return (
    <>
      {COLS.map((name, c) => {
        const at = table ? TB + c * 0.05 : T.heads[c];
        if (t < at) return null;
        const p = backOut(prog(t, at, 0.3), 1.5);
        const fs = c === 2;
        const big = { x: PX[c], y: 760, w: PW, h: 340 };
        const small = { x: CX[c], y: SB_TOP + dy, w: CW, h: SB_HEAD };
        const x = lerp(big.x, small.x, m), y = lerp(big.y, small.y, m), w = lerp(big.w, small.w, m), h = lerp(big.h, small.h, m);
        const winner = fs ? hit(t, T.countF[3], 0.5) : 0;
        const o = Math.min(1, prog(t, at, 0.12)) * (table ? 1 : 1 - ex);
        const lift = table ? (1 - p) * 40 : (1 - p) * 60 - ex * 80;
        return (
          <div key={c} style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: lerp(26, 4, m), background: "var(--head)", border: `2px solid ${fs && t >= T.countF[3] ? "var(--yellow)" : "var(--line-2)"}`,
            borderBottom: `${lerp(10, 6, m)}px solid ${fs ? "var(--yellow)" : "var(--line)"}`, boxShadow: "0 14px 40px #000a",
            opacity: o, transform: `translateY(${lift}px) scale(${(table ? 0.9 + 0.1 * p : (0.92 + 0.08 * p) * (1 - 0.15 * ex)) * (1 + 0.1 * winner)})` }}>
            <ColLogo c={c} size={lerp(150, 34, m)} />
            <span className="fs-head" style={{ fontSize: lerp(58, 25, m), lineHeight: 1, color: fs ? "var(--yellow)" : "var(--fg)", whiteSpace: "nowrap" }}>{name}</span>
          </div>
        );
      })}
      {/* "VS" fra le carte, prima dell'aggancio al tabellone */}
      {[0, 1].map((i) => (t >= T.heads[i + 1] && m < 1 ? (
        <div key={i} style={{ position: "absolute", left: PX[i] + PW + 10 - 38, width: 76, height: 76, top: 892, zIndex: 15, display: "grid", placeItems: "center",
          background: "var(--yellow)", borderBottom: "5px solid var(--warn)", transform: `rotate(-8deg) scale(${1 + 0.3 * hit(t, T.heads[i + 1], 0.25)})`,
          opacity: (1 - m) * (1 - ex) * prog(t, T.heads[i + 1], 0.15), boxShadow: "0 8px 24px #000c" }}>
          <span className="fs-head" style={{ fontSize: 46, color: "var(--notice-fg)" }}>vs</span></div>
      ) : null))}
    </>
  );
};

const Board: React.FC<{ t: number }> = ({ t }) => {
  if (t < TB) return null;
  const dy = sbShift(t);
  const p = siteEase(prog(t, TB, 0.3));
  return (
    <>
      {/* intestazione a sinistra */}
      <div style={{ position: "absolute", left: L, top: SB_TOP + dy, width: CX[0] - L - 12, height: SB_HEAD, zIndex: 13, background: "var(--head)",
        border: "2px solid var(--line-2)", borderBottom: "6px solid var(--yellow)", display: "flex", alignItems: "center", padding: "0 22px", gap: 14,
        opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
        <span className="fs-head" style={{ fontSize: 44, color: "var(--fg)" }}>Scorecard</span>
      </div>
      {/* righe */}
      {ROWS.map((row, r) => {
        const at = tbRow(r);
        if (t < at) return null;
        const q = siteEase(prog(t, at, 0.25));
        return (
          <div key={r} style={{ position: "absolute", left: L, top: rowY(r) + dy, width: CX[0] - L - 12, height: ROW_H, zIndex: 13, background: "var(--row)",
            border: "2px solid var(--line-2)", borderLeft: "8px solid var(--yellow)", display: "flex", alignItems: "center", gap: 12, padding: "0 16px",
            opacity: q, transform: `translateX(${(1 - q) * 30}px)` }}>
            <span className="fs-head" style={{ fontSize: 30, color: "var(--yellow)" }}>0{r + 1}</span>
            <span className="fs-head" style={{ fontSize: 36, color: "var(--fg)", whiteSpace: "nowrap" }}>{row.short}</span>
          </div>
        );
      })}
    </>
  );
};

/* Segni: compaiono sul pannello al verdetto ed escono con lui; alla fine riappaiono nelle celle del tabellone */
const Marks: React.FC<{ t: number }> = ({ t }) => {
  const dy = sbShift(t);
  const out: React.ReactNode[] = [];
  ROWS.forEach((row, r) => {
    const rr = R[r];
    row.marks.forEach((kind, c) => {
      const grow = kind === "grow";
      const at = rr.marks[c];
      if (t < at) return; // il segno compare solo al verdetto: da vuoto copriva i messaggi
      if (t < TB) {
        // sul pannello della prova
        const ex = siteEase(prog(t, rr.fly + 0.05, 0.3));
        if (ex >= 1) return;
        const bw = grow ? 200 : BADGE, bh = grow ? 84 : BADGE;
        const P = PANEL[c];
        out.push(
          <MarkBox key={`p${r}-${c}`} kind={kind} x={P.x + P.w - bw / 2 - 10} y={P.y + bh / 2 + 10 + ex * 30} w={bw} h={bh} glyph={72} font={52}
            draw={siteEase(prog(t, at, 0.22))} k={(1 + 0.25 * hit(t, at, 0.28)) * (1 - 0.08 * ex)} z={16} o={1 - ex} />,
        );
        return;
      }
      // nel tabellone finale
      const ca = tbRow(r) + 0.08 + c * 0.04;
      if (t < ca) return;
      const q = backOut(prog(t, ca, 0.25), 1.6);
      const pulse = (c === 2 && r < 4 ? hit(t, T.countF[r], 0.35) : 0) + (c < 2 && r === 4 ? hit(t, T.countDT, 0.35) : 0) + (c === 2 && r === 4 ? hit(t, T.countF[3] + 0.25, 0.35) : 0);
      out.push(
        <MarkBox key={`b${r}-${c}`} kind={kind} x={CX[c] + CW / 2} y={rowY(r) + ROW_H / 2 + dy} w={CW} h={ROW_H} glyph={44} font={30}
          draw={1} k={lerp(0.6, 1, q) * (1 + 0.18 * pulse)} z={13} o={Math.min(1, prog(t, ca, 0.1))} />,
      );
    });
  });
  return <>{out}</>;
};

/* Punteggio finale: 1 · 1 · 4 + growing */
const Score: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.score + 0.2) return null;
  const dy = sbShift(t);
  const y = rowY(5) + dy + 10;
  const p = siteEase(prog(t, T.score + 0.2, 0.35));
  const dt = t >= T.countDT ? 1 : 0;
  const f = T.countF.filter((a) => t >= a).length;
  const growP = siteEase(prog(t, T.countF[3] + 0.25, 0.3));
  return (
    <>
      <div style={{ position: "absolute", left: L, top: y, width: CX[0] - L - 12, height: 132, zIndex: 13, background: "var(--yellow)", borderBottom: "8px solid var(--warn)",
        display: "flex", alignItems: "center", padding: "0 24px", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <span className="fs-head" style={{ fontSize: 76, color: "var(--notice-fg)" }}>Score</span>
      </div>
      {[dt, dt, f].map((n, c) => {
        const fs = c === 2;
        const bump = fs ? Math.max(...T.countF.map((a) => hit(t, a, 0.3))) : hit(t, T.countDT, 0.3);
        return (
          <div key={c} style={{ position: "absolute", left: CX[c], top: y, width: CW, height: 132, zIndex: 13, display: "grid", placeItems: "center",
            background: fs && f > 0 ? "var(--yellow)" : "var(--head)", border: `2px solid ${fs ? "var(--yellow)" : "var(--line-2)"}`,
            borderBottom: `8px solid ${fs ? "var(--warn)" : "var(--line)"}`, opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${1 + 0.2 * bump})` }}>
            <span className="fs-head" style={{ fontSize: 110, lineHeight: 1, color: fs && f > 0 ? "var(--notice-fg)" : "var(--fg)" }}>{n}</span>
          </div>
        );
      })}
      {t >= T.countF[3] + 0.25 ? (
        <div style={{ position: "absolute", left: CX[2] - 60, width: CW + 60, top: y + 150, zIndex: 13, textAlign: "right", opacity: growP, transform: `translateY(${(1 - growP) * 20}px)` }}>
          <span className="fs-head" style={{ fontSize: 46, color: "var(--yellow)" }}>+ growing</span>
        </div>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ aggancio */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const outP = siteEase(prog(t, T.heads[0] - 0.05, 0.4));
  if (outP >= 1) return null;
  const p1 = siteEase(prog(t, T.hook, 0.3));
  const p2 = siteEase(prog(t, T.scored, 0.25));
  return (
    <div style={{ position: "absolute", left: L, right: 1080 - RGT, top: 560, zIndex: 15, opacity: 1 - outP, transform: `translateY(${-outP * 160}px)` }}>
      <div className="fs-head" style={{ fontSize: 176, lineHeight: 0.92, color: "var(--fg)", opacity: p1, transform: `translateY(${(1 - p1) * 70}px)` }}>
        3 places<br />to find<br />a <span style={{ color: "var(--yellow)" }}>5th.</span>
      </div>
      <div style={{ position: "absolute", right: 0, top: 0, display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
        {[0, 1, 2].map((c) => {
          const at = [BT[1], BT[2], BT[3]][c];
          const q = backOut(prog(t, at, 0.28), 1.8);
          return <div key={c} style={{ opacity: Math.min(1, prog(t, at, 0.1)), transform: `scale(${t < at ? 0 : q}) rotate(${(1 - q) * -20}deg)`,
            padding: 12, background: "var(--head)", border: `2px solid ${c === 2 ? "var(--yellow)" : "var(--line-2)"}`, borderBottom: `6px solid ${c === 2 ? "var(--yellow)" : "var(--line)"}`,
            boxShadow: "0 12px 30px #000b" }}><ColLogo c={c} size={118} /></div>;
        })}
      </div>
      {t >= T.scored ? (
        <div style={{ marginTop: 40, display: "inline-flex", alignItems: "center", gap: 18, background: "var(--yellow)", color: "var(--notice-fg)", padding: "14px 26px",
          borderBottom: "8px solid var(--warn)", transform: `scaleX(${p2})`, transformOrigin: "left center" }}>
          <AlertGlyph size={56} />
          <span className="fs-head" style={{ fontSize: 76, color: "var(--notice-fg)" }}>Scored honestly.</span>
        </div>
      ) : null}
    </div>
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
  const line = siteEase(prog(t, s + 0.12, 0.3));
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill style={{ zIndex: 24, opacity: bg }}>
      <AbsoluteFill style={{ background: "#0a0c10cc" }} />
      <div className="fs-head" style={{ position: "absolute", left: L, right: 1080 - RGT, top: 520, fontSize: 150, lineHeight: 0.92, color: "var(--fg)",
        opacity: line, transform: `translateY(${(1 - line) * 60}px)` }}>
        Try the one<br />that <span style={{ color: "var(--yellow)" }}>scores.</span>
      </div>
      <div style={{ position: "absolute", left: L, top: 900, transform: `scale(${1 + 0.05 * hit(t, T.fill, 0.3)})`, transformOrigin: "left center" }}>
        <FiveStackLogo width={760} s={{ frame, bars, slot5, fill5, word, flash }} />
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: L, top: 1120, opacity: prog(t, T.url, 0.08), transform: `scale(${0.85 + 0.15 * urlP})`, transformOrigin: "left center",
          display: "flex", alignItems: "center", gap: 18, background: "var(--yellow)", borderBottom: "8px solid var(--warn)", padding: "16px 30px" }}>
          <span className="fs-head" style={{ fontSize: 60, color: "var(--notice-fg)" }}>→ fivestack.eu</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const E02: React.FC = () => {
  const t = useTime();
  const beatsHit = [T.dock, ...R.map((r) => r.s), T.score, T.outro];
  const sh = shake(t, 6 * Math.max(...beatsHit.map((a) => hit(t, a, 0.22))) + 5 * Math.max(...R.flatMap((r) => r.marks).map((a) => hit(t, a, 0.18))));
  const mainOut = 1 - easeIn(prog(t, T.outro, 0.3));
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      <SchoolBg t={t} />
      {t < T.outro + 0.35 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)`, opacity: mainOut }}>
          <Hook t={t} />
          <Board t={t} />
          {ROWS.map((_, r) => <LabelBar key={r} r={r} t={t} />)}
          {ROWS.map((_, r) => [0, 1, 2].map((c) => <Panel key={`${r}-${c}`} r={r} c={c} t={t} />))}
          <Heads t={t} />
          <Marks t={t} />
          <Score t={t} />
        </AbsoluteFill>
      ) : null}
      {t >= T.outro ? <Outro t={t} /> : null}
      <FlashAt t={t} at={T.dock} max={0.18} />
      <FlashAt t={t} at={BT[32]} max={0.22} />
      <FlashAt t={t} at={T.countF[3]} max={0.25} />
      <FlashAt t={t} at={T.fill} max={0.4} />
      <SeriesTag t={t} at={0.15} />
      <Grain o={0.4} />
      <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.2)), zIndex: 50 }} />
    </AbsoluteFill>
  );
};

const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.25 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};
