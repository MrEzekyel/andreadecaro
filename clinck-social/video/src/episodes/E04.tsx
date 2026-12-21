/* E04 · TOFU «LFG Struggles #02» · "'I'm in.' Then silence." (15 s, taglio "Game Over").
   Cornice: feed di telecamera dell'identità TOFU approvata (scanline, mirini, REC, bianco e azzurro), come E01.
   Dentro: chat private fedeli all'originale (regola del 10/12), ricostruite in HTML/CSS:
   - Telegram Android, tema notte (bolle #182533 / #2b5278, Roboto, doppia spunta di lettura, "typing…" nella testata);
   - Discord mobile, tema scuro "Ash" (DM, avatar Clyde, gg sans → Figtree);
   - WhatsApp Android, tema scuro (bolle #1f2c34 / #005c4b, spunte blu #53bdeb).
   Emoji 👍 = Fluent Emoji 3D di Microsoft (MIT), più vicina allo stile Apple usato da Telegram.
   Tutti i colpi sono sui battiti di FUNNEL_MUSIC.tofu (drop a 10.0 s). Fonti in public/episodes/E04/SOURCES.md. */
import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile } from "remotion";
import { BrandSymbol, FiveStackLogo } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";

const MUS = FUNNEL_MUSIC.tofu;
const BT = MUS.beats;
export const E04_SECONDS = MUS.dur; // 15 s

/* Roboto (font di Telegram e WhatsApp su Android), file in public/episodes/E04 */
const fontWait = delayRender("e04-roboto");
Promise.all([400, 500, 700].map((w) =>
  new FontFace("Roboto", `url(${staticFile(`episodes/E04/roboto-latin-${w}-normal.woff2`)})`, { weight: String(w) }).load().then((f) => { document.fonts.add(f); }),
)).then(() => continueRender(fontWait)).catch(() => continueRender(fontWait));
const ROBOTO = "Roboto, 'Segoe UI', sans-serif";

/* ------------------------------------------------------------------ tempi (tutti su battiti) */
export const T = {
  hook: BT[0],     // 0.19  "I'm in 👍"
  last: BT[2],     // 1.18  "— his last words."
  r6: BT[3],       // 1.70  logo Rainbow 6
  chat: BT[4],     // 2.18  stacco sulla chat di Telegram
  ask: BT[5],      // 2.69  tu: LF1 ranked…
  yes: BT[6],      // 3.18  lui: I'm in 👍
  code: BT[7],     // 3.69  tu: il codice
  read: BT[8],     // 4.18  doppia spunta: letto
  j1: BT[10],      // 5.18  l'orario salta a 21:07
  q1: BT[11],      // 5.69  "?"
  j2: BT[12],      // 6.18  21:12
  q2: BT[13],      // 6.69  "u coming?"
  typing: BT[14],  // 7.20  "typing…"
  stop: BT[16],    // 8.27  i puntini spariscono
  gone: BT[17],    // 8.80  "last seen just now"
  silence: BT[18], // 9.33  "Then silence."
  drop: MUS.drop,  // 10.0  montaggio: altre chat
  m2: BT[20],      // 10.36
  m3: BT[21],      // 10.84
  again: BT[22],   // 11.40 "Again."
  outro: BT[23],   // 11.98
  fill: BT[24],    // 12.52 la 5a barra si riempie
  line: BT[25],    // 13.00 "Stop chasing DMs."
  url: BT[26],     // 13.51 fivestack.eu
};

/* ------------------------------------------------------------------ geometria (verticale 1080x1920)
   Zone sicure: niente testo importante sopra y=220, sotto y=1500, a destra di x=940.
   Le app sono disegnate in dp logici e ingrandite di K dentro il riquadro del "feed". */
const K = 2.8;
const PX = 70, PY = 350, PW = 870, PH = 1130;
const LW = PW / K, LH = PH / K; // ~362 x 471 dp
const SB = 24, HD = 56, IN = 52; // barra di stato, testata, barra di scrittura
const CHAT_BOTTOM = LH - IN - 8;
const CX = 500; // centro orizzontale della zona sicura (60..940)

/* ------------------------------------------------------------------ palette delle app */
const TG = {
  bg: "#0e1621", top: "#17212b", status: "#121a22", inB: "#182533", outB: "#2b5278", text: "#f5f5f5", time: "#6d7f8f", outTime: "#7da8d3",
  accent: "#6ab2f2", icon: "#aab4bf", pill: "#1e2c3a",
};
const TG_AV: [string, string][] = [["#ff885e", "#ff516a"], ["#82b1ff", "#665fff"], ["#a0de7e", "#54cb68"], ["#72d5fd", "#2a9ef1"], ["#e0a2f3", "#d669ed"]];
const DC = { chat: "#313338", top: "#2b2d31", status: "#232428", input: "#383a40", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", icon: "#b5bac1", muted: "#80848e", blurple: "#5865f2" };
const WA = {
  bg: "#0b141a", top: "#1f2c34", status: "#1a252c", inB: "#1f2c34", outB: "#005c4b", text: "#e9edef", time: "#8696a0", outTime: "#ffffff99",
  tick: "#53bdeb", icon: "#aebac1", pill: "#182229", green: "#00a884", avatar: "#6a7175",
};
// Loghi ufficiali (Simple Icons, CC0; file in public/episodes/E04)
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
const TG_LOGO = "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z";
const WA_LOGO = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

/* Orologio della storia: 21:04 all'inizio, poi i salti 21:05 → 21:07 → 21:12 */
const storyMin = (t: number) => (t < T.code ? 4 : t < T.j1 ? 5 : t < T.j2 ? 7 : 12);
const hm = (t: number) => `21:${String(storyMin(t)).padStart(2, "0")}`;
const hms = (t: number) => `${hm(t)}:${String(Math.floor(12 + t * 3.7) % 60).padStart(2, "0")}`;

/* ------------------------------------------------------------------ pezzi comuni */
const Emoji: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("episodes/E04/emoji-thumbs-up-3d.png")} style={{ width: size, height: size, display: "inline-block", verticalAlign: "-0.18em", ...style }} />
);
/* Testo con 👍 al posto dell'emoji e il codice in monospazio */
const Rich: React.FC<{ text: string; em: number }> = ({ text, em }) => (
  <>{text.split(/(👍|K7Q2XP)/).map((p, i) => p === "👍" ? <Emoji key={i} size={em} />
    : p === "K7Q2XP" ? <span key={i} style={{ fontFamily: "'Roboto Mono', Consolas, monospace", fontWeight: 500 }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}</>
);
const Ico: React.FC<{ d: string; size?: number; color?: string; sw?: number; fill?: boolean }> = ({ d, size = 22, color = TG.icon, sw = 2, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? color : "none"} stroke={fill ? "none" : color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>
);
const IC = {
  back: "M19 12H5M11 18l-6-6 6-6",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  video: "M3 7h12v10H3zM15 10.5l6-3.5v10l-6-3.5",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01",
  clip: "M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
  plus: "M12 5v14M5 12h14",
  cam: "M4 8h3l2-2.5h6L17 8h3v11H4zM12 11a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
  chev: "M9 6l6 6-6 6",
};

/* Barra di stato Android dentro il feed: l'orario salta con la storia */
const StatusBar: React.FC<{ t: number; bg: string; fg: string }> = ({ t, bg, fg }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SB, background: bg, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", zIndex: 6 }}>
    <span style={{ font: `500 13px ${ROBOTO}`, color: fg }}>{hm(t)}</span>
    <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <svg width="14" height="11" viewBox="0 0 25 17">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 6.5} y={12 - i * 4} width="4.5" height={5 + i * 4} rx="1" fill={fg} />)}</svg>
      <svg width="20" height="10" viewBox="0 0 38 18"><rect x="1" y="1" width="31" height="16" rx="4" fill="none" stroke={fg} strokeOpacity=".5" strokeWidth="2" /><rect x="4" y="4" width="17" height="10" rx="2" fill={fg} /></svg>
    </span>
  </div>
);

/* Code delle bolle a lato (stile Telegram/WhatsApp) */
const Tail: React.FC<{ me: boolean; color: string }> = ({ me, color }) => (
  <svg width="9" height="14" viewBox="0 0 9 14" style={{ position: "absolute", bottom: 0, [me ? "right" : "left"]: -7, transform: me ? undefined : "scaleX(-1)" }}>
    <path d="M0 0v14h9C5 13 1 9 0 0Z" fill={color} />
  </svg>
);

/* Spunte: una (inviato) o due (letto) */
const Ticks: React.FC<{ read: boolean; color: string; w?: number }> = ({ read, color, w = 16 }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 16 10.5" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {read ? <path d="M1 5.5l3 3 6-7.5M7 8.5l1 0 6-7.5" /> : <path d="M3 5.5l3 3 6-7.5" />}
  </svg>
);

type Bub = { at: number; me?: boolean; text: string; time: string; readAt?: number };
const BUB_H = 34, BUB_GAP = 5, PILL_H = 30;

/* Posizioni dal basso: ogni bolla arrivata spinge su le precedenti (in dp) */
const stackY = (msgs: Bub[], t: number) => {
  const ys: number[] = new Array(msgs.length);
  let above = 0;
  for (let i = msgs.length - 1; i >= 0; i--) {
    const a = msgs[i].at < 0 ? 1 : siteEase(prog(t, msgs[i].at, 0.12));
    ys[i] = CHAT_BOTTOM - BUB_H - above + (1 - a) * 14;
    above += (BUB_H + BUB_GAP) * a;
  }
  return { ys, top: CHAT_BOTTOM - above };
};

/* ================================================================== TELEGRAM (Android, tema notte) */
const TAvatar: React.FC<{ i: number; size: number; label: string }> = ({ i, size, label }) => {
  const [a, b] = TG_AV[i % TG_AV.length];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(180deg, ${a}, ${b})`, display: "grid", placeItems: "center", flexShrink: 0 }}>
      <span style={{ font: `500 ${size * 0.42}px ${ROBOTO}`, color: "#fff" }}>{label}</span>
    </div>
  );
};
const TypingDots: React.FC<{ t: number; color: string }> = ({ t, color }) => (
  <span style={{ display: "inline-flex", gap: 2, marginLeft: 3, verticalAlign: "middle" }}>
    {[0, 1, 2].map((i) => <span key={i} style={{ width: 3.5, height: 3.5, borderRadius: "50%", background: color, opacity: 0.3 + 0.7 * Math.max(0, Math.sin(t * 10 - i * 0.9)) }} />)}
  </span>
);
const TBubble: React.FC<{ m: Bub; y: number; o: number; t: number; k?: number }> = ({ m, y, o, t, k = 1 }) => {
  const me = !!m.me;
  const read = m.readAt !== undefined && t >= m.readAt;
  return (
    <div style={{ position: "absolute", top: y, [me ? "right" : "left"]: 12, opacity: o, transform: k !== 1 ? `scale(${k})` : undefined,
      transformOrigin: me ? "right bottom" : "left bottom" }}>
      <div style={{ position: "relative", height: BUB_H, background: me ? TG.outB : TG.inB, borderRadius: me ? "14px 14px 0 14px" : "14px 14px 14px 0",
        display: "flex", alignItems: "flex-end", gap: 8, padding: "0 9px 6px 11px", boxShadow: "0 1px 1px #0003" }}>
        <span style={{ font: `400 16px/22px ${ROBOTO}`, color: TG.text, whiteSpace: "nowrap", alignSelf: "center", paddingTop: 2 }}><Rich text={m.text} em={19} /></span>
        <span style={{ font: `400 11.5px ${ROBOTO}`, color: me ? TG.outTime : TG.time, display: "flex", alignItems: "center", gap: 3, marginBottom: -1 }}>
          {m.time}{me ? <Ticks read={read} color={TG.accent} /> : null}
        </span>
        <Tail me={me} color={me ? TG.outB : TG.inB} />
      </div>
    </div>
  );
};
const TelegramChat: React.FC<{ t: number; msgs: Bub[]; name: string; av: number; sub: React.ReactNode; subAccent?: boolean; pop?: number }> = ({ t, msgs, name, av, sub, subAccent, pop = -1 }) => {
  const { ys, top } = stackY(msgs, t);
  return (
    <AbsoluteFill style={{ background: TG.bg }}>
      {/* motivo leggero dello sfondo della chat */}
      <AbsoluteFill style={{ opacity: 0.05, background: "radial-gradient(circle at 20% 30%, #6ab2f2 0 1px, transparent 2px) 0 0/34px 34px, radial-gradient(circle at 70% 80%, #6ab2f2 0 1px, transparent 2px) 0 0/46px 46px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: top - PILL_H - 4, display: "flex", justifyContent: "center" }}>
        <span style={{ background: TG.pill, color: "#fff", font: `500 13px ${ROBOTO}`, padding: "4px 10px", borderRadius: 12 }}>Today</span>
      </div>
      {msgs.map((m, i) => (m.at < 0 || t >= m.at ? <TBubble key={i} m={m} y={ys[i]} t={t} o={m.at < 0 ? 1 : clamp01(prog(t, m.at, 0.07))}
        k={i === pop ? 1 + 0.08 * hit(t, m.at + 0.1, 0.35) : 1} /> : null))}
      <StatusBar t={t} bg={TG.status} fg="#fff" />
      <div style={{ position: "absolute", left: 0, right: 0, top: SB, height: HD, background: TG.top, display: "flex", alignItems: "center", gap: 12, padding: "0 12px", zIndex: 5, boxShadow: "0 1px 3px #0006" }}>
        <Ico d={IC.back} size={23} />
        <TAvatar i={av} size={40} label={name[0].toUpperCase()} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ font: `500 17.5px/1.2 ${ROBOTO}`, color: TG.text }}>{name}</div>
          <div style={{ font: `400 14px/1.25 ${ROBOTO}`, color: subAccent ? TG.accent : TG.time, whiteSpace: "nowrap" }}>{sub}</div>
        </div>
        <Ico d={IC.phone} size={21} />
        <span style={{ width: 6 }} />
        <Ico d={IC.dots} size={22} sw={2.6} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: IN, background: TG.top, display: "flex", alignItems: "center", gap: 14, padding: "0 14px", zIndex: 5 }}>
        <Ico d={IC.smile} size={24} />
        <span style={{ font: `400 16.5px ${ROBOTO}`, color: TG.time, flex: 1 }}>Message</span>
        <Ico d={IC.clip} size={22} />
        <Ico d={IC.mic} size={23} />
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== DISCORD (DM mobile, "Ash") */
const DAvatar: React.FC<{ color: string; size: number; dot?: string }> = ({ color, size, dot }) => (
  <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
    <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "grid", placeItems: "center" }}>
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={CLYDE} fill="#fff" /></svg>
    </div>
    {dot ? <div style={{ position: "absolute", right: -2, bottom: -2, width: size * 0.36, height: size * 0.36, borderRadius: "50%", background: DC.top, display: "grid", placeItems: "center" }}>
      <div style={{ width: size * 0.22, height: size * 0.22, borderRadius: "50%", border: `${size * 0.06}px solid ${dot}`, boxSizing: "border-box" }} />
    </div> : null}
  </div>
);
type DMsg = { at: number; me?: boolean; text: string; head?: string };
const DiscordDM: React.FC<{ t: number; name: string; av: string; msgs: DMsg[] }> = ({ t, name, av, msgs }) => {
  // gruppi di Discord: avatar + nome + orario sulla prima riga del gruppo, righe successive senza testata
  const rows = msgs.map((m) => ({ m, h: m.head ? 50 : 24 }));
  let y = CHAT_BOTTOM - 4;
  const ys = new Array(rows.length);
  for (let i = rows.length - 1; i >= 0; i--) { y -= rows[i].h; ys[i] = y; y -= rows[i].m.head ? 14 : 2; }
  return (
    <AbsoluteFill style={{ background: DC.chat }}>
      {rows.map(({ m }, i) => {
        if (t < m.at) return null;
        const o = clamp01(prog(t, m.at, 0.06));
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ys[i] + (1 - o) * 8, opacity: o }}>
            {m.head ? <div style={{ position: "absolute", left: 14, top: 2 }}><DAvatar color={m.me ? DC.blurple : av} size={40} /></div> : null}
            <div style={{ marginLeft: 66 }}>
              {m.head ? <div style={{ display: "flex", alignItems: "baseline", gap: 7, height: 24 }}>
                <span style={{ font: "600 16.5px var(--ui)", color: DC.name }}>{m.me ? "You" : name}</span>
                <span style={{ font: "500 12px var(--ui)", color: DC.time }}>{m.head}</span>
              </div> : null}
              <div style={{ font: "500 16px/24px var(--ui)", color: DC.text, whiteSpace: "nowrap" }}><Rich text={m.text} em={19} /></div>
            </div>
          </div>
        );
      })}
      <StatusBar t={t} bg={DC.status} fg={DC.name} />
      <div style={{ position: "absolute", left: 0, right: 0, top: SB, height: HD, background: DC.top, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", zIndex: 5, borderBottom: "1px solid #1f2023" }}>
        <Ico d={IC.back} size={23} color={DC.icon} />
        <DAvatar color={av} size={30} dot={DC.muted} />
        <span style={{ font: "700 17px var(--ui)", color: DC.name }}>{name}</span>
        <Ico d={IC.chev} size={15} color={DC.muted} sw={2.6} />
        <span style={{ flex: 1 }} />
        <Ico d={IC.phone} size={21} color={DC.icon} />
        <span style={{ width: 8 }} />
        <Ico d={IC.video} size={22} color={DC.icon} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: IN, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", zIndex: 5, background: DC.chat }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Ico d={IC.plus} size={21} color={DC.icon} sw={2.4} /></div>
        <div style={{ flex: 1, height: 38, borderRadius: 19, background: DC.input, display: "flex", alignItems: "center", padding: "0 12px 0 14px" }}>
          <span style={{ font: "500 15px var(--ui)", color: DC.time, flex: 1 }}>Message @{name}</span>
          <Ico d={IC.smile} size={21} color={DC.icon} />
        </div>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Ico d={IC.mic} size={20} color={DC.icon} /></div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== WHATSAPP (Android, tema scuro) */
const WBubble: React.FC<{ m: Bub; y: number; o: number; t: number }> = ({ m, y, o, t }) => {
  const me = !!m.me;
  const read = m.readAt !== undefined && t >= m.readAt;
  return (
    <div style={{ position: "absolute", top: y, [me ? "right" : "left"]: 14, opacity: o }}>
      <div style={{ position: "relative", height: BUB_H, background: me ? WA.outB : WA.inB, borderRadius: me ? "8px 0 8px 8px" : "0 8px 8px 8px",
        display: "flex", alignItems: "flex-end", gap: 8, padding: "0 7px 5px 9px" }}>
        <span style={{ font: `400 16px/22px ${ROBOTO}`, color: WA.text, whiteSpace: "nowrap", alignSelf: "center", paddingTop: 2 }}><Rich text={m.text} em={19} /></span>
        <span style={{ font: `400 11px ${ROBOTO}`, color: me ? WA.outTime : WA.time, display: "flex", alignItems: "center", gap: 3 }}>
          {m.time}{me ? <Ticks read color={read ? WA.tick : WA.outTime} /> : null}
        </span>
        {/* coda in alto, come su WhatsApp */}
        <svg width="8" height="12" viewBox="0 0 8 12" style={{ position: "absolute", top: 0, [me ? "right" : "left"]: -7, transform: me ? undefined : "scaleX(-1)" }}>
          <path d="M0 0h8L0 11Z" fill={me ? WA.outB : WA.inB} />
        </svg>
      </div>
    </div>
  );
};
const WhatsAppChat: React.FC<{ t: number; msgs: Bub[]; name: string; sub: string }> = ({ t, msgs, name, sub }) => {
  const { ys, top } = stackY(msgs, t);
  return (
    <AbsoluteFill style={{ background: WA.bg }}>
      <AbsoluteFill style={{ opacity: 0.06, background: "radial-gradient(circle at 30% 40%, #fff 0 1px, transparent 2px) 0 0/28px 28px, radial-gradient(circle at 75% 70%, #fff 0 1.2px, transparent 2px) 0 0/40px 40px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: top - PILL_H - 4, display: "flex", justifyContent: "center" }}>
        <span style={{ background: WA.pill, color: WA.time, font: `500 12.5px ${ROBOTO}`, padding: "5px 11px", borderRadius: 8 }}>Today</span>
      </div>
      {msgs.map((m, i) => (m.at < 0 || t >= m.at ? <WBubble key={i} m={m} y={ys[i]} t={t} o={m.at < 0 ? 1 : clamp01(prog(t, m.at, 0.07))} /> : null))}
      <StatusBar t={t} bg={WA.status} fg={WA.text} />
      <div style={{ position: "absolute", left: 0, right: 0, top: SB, height: HD, background: WA.top, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", zIndex: 5 }}>
        <Ico d={IC.back} size={23} color={WA.icon} />
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: WA.avatar, display: "grid", placeItems: "center", overflow: "hidden" }}>
          <svg width="38" height="38" viewBox="0 0 38 38"><circle cx="19" cy="15" r="7" fill="#cfd4d6" /><path d="M5 36c1-8 7-12 14-12s13 4 14 12z" fill="#cfd4d6" /></svg>
        </div>
        <div style={{ minWidth: 0, flex: 1, marginLeft: 4 }}>
          <div style={{ font: `500 17px/1.2 ${ROBOTO}`, color: WA.text }}>{name}</div>
          <div style={{ font: `400 13px/1.25 ${ROBOTO}`, color: WA.time, whiteSpace: "nowrap" }}>{sub}</div>
        </div>
        <Ico d={IC.video} size={22} color={WA.icon} />
        <span style={{ width: 10 }} />
        <Ico d={IC.phone} size={20} color={WA.icon} />
        <span style={{ width: 6 }} />
        <Ico d={IC.dots} size={22} color={WA.icon} sw={2.6} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: IN, display: "flex", alignItems: "center", gap: 6, padding: "0 6px", zIndex: 5 }}>
        <div style={{ flex: 1, height: 42, borderRadius: 21, background: WA.top, display: "flex", alignItems: "center", gap: 10, padding: "0 12px" }}>
          <Ico d={IC.smile} size={22} color={WA.icon} />
          <span style={{ font: `400 16px ${ROBOTO}`, color: WA.time, flex: 1 }}>Message</span>
          <Ico d={IC.clip} size={20} color={WA.icon} />
          <Ico d={IC.cam} size={21} color={WA.icon} />
        </div>
        <div style={{ width: 44, height: 44, borderRadius: "50%", background: WA.green, display: "grid", placeItems: "center" }}><Ico d={IC.mic} size={21} color="#0b141a" /></div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ contenuti */
const MAIN: Bub[] = [
  { at: T.ask, me: true, text: "LF1 ranked, plat, EU, mic?", time: "21:04", readAt: T.ask + 0.3 },
  { at: T.yes, text: "I'm in 👍", time: "21:04" },
  { at: T.code, me: true, text: "code: K7Q2XP", time: "21:05", readAt: T.read },
  { at: T.q1, me: true, text: "?", time: "21:07", readAt: T.q1 + 0.25 },
  { at: T.q2, me: true, text: "u coming?", time: "21:12", readAt: T.q2 + 0.25 },
];
const mainY = (t: number, i: number) => stackY(MAIN, t).ys[i];

/* Montaggio: tre chat, stesso copione */
const MONTAGE = [
  { at: T.drop, app: "discord" as const },
  { at: T.m2, app: "whatsapp" as const },
  { at: T.m3, app: "telegram" as const },
];
const montageBody = (t: number, c: number, app: "discord" | "whatsapp" | "telegram") => {
  const a = (d: number) => c + d; // le ultime due bolle entrano subito dopo il taglio
  if (app === "discord") return <DiscordDM t={t} name="zeroping" av="#3ba55c" msgs={[
    { at: -1, text: "I'm in 👍", head: "Today at 21:04" },
    { at: -1, me: true, text: "code K7Q2XP", head: "Today at 21:05" },
    { at: a(0.06), me: true, text: "?" },
    { at: a(0.14), me: true, text: "bro??" },
  ]} />;
  if (app === "whatsapp") return <WhatsAppChat t={t} name="Luca R6" sub="last seen today at 21:05" msgs={[
    { at: -1, text: "I'm in 👍", time: "21:04" },
    { at: -1, me: true, text: "code K7Q2XP", time: "21:05", readAt: -1 },
    { at: a(0.06), me: true, text: "?", time: "21:09", readAt: -1 },
    { at: a(0.14), me: true, text: "hello??", time: "21:15", readAt: -1 },
  ]} />;
  return <TelegramChat t={t} name="Nova" av={4} sub="last seen recently" msgs={[
    { at: -1, text: "I'm in 👍", time: "21:04" },
    { at: -1, me: true, text: "code: K7Q2XP", time: "21:05", readAt: -1 },
    { at: a(0.06), me: true, text: "??", time: "21:10", readAt: -1 },
    { at: a(0.14), me: true, text: "ok nvm", time: "21:16", readAt: -1 },
  ]} />;
};
const APP_CHIP = {
  telegram: { label: "Telegram", d: TG_LOGO, color: "#2aabee" },
  discord: { label: "Discord", d: CLYDE, color: "#5865f2" },
  whatsapp: { label: "WhatsApp", d: WA_LOGO, color: "#25d366" },
};

/* ------------------------------------------------------------------ cornice TOFU (dall'identità approvata, come E01) */
const SeriesTag: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = backOut(prog(t, at, 0.3), 1.4);
  return (
    <div style={{ position: "absolute", left: 44, top: 232, display: "flex", alignItems: "stretch", height: 80, zIndex: 30, transform: `translateX(${(1 - p) * -700}px)` }}>
      <div style={{ background: "var(--fg)", borderBottom: "6px solid var(--info)", display: "flex", alignItems: "center", padding: "0 26px" }}>
        <span className="fs-head" style={{ fontSize: 48, color: "var(--notice-fg)" }}>LFG Struggles</span>
      </div>
      <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 22px" }}>
        <span className="fs-head" style={{ fontSize: 48, color: "var(--info)" }}>#02</span>
      </div>
    </div>
  );
};
const AppChip: React.FC<{ app: keyof typeof APP_CHIP; k: number }> = ({ app, k }) => {
  const c = APP_CHIP[app];
  return (
    <div style={{ position: "absolute", right: 140, top: 240, height: 66, display: "flex", alignItems: "center", gap: 14, zIndex: 30, padding: "0 20px",
      background: "#0b0e14e6", border: "3px solid #ffffff40", transform: `scale(${k})`, transformOrigin: "right center" }}>
      <svg viewBox="0 0 24 24" width={38} height={38}><path d={c.d} fill={c.color} /></svg>
      <span className="fs-head" style={{ fontSize: 44, color: "var(--fg)" }}>{c.label}</span>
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
const CamHud: React.FC<{ t: number; frozen: boolean }> = ({ t, frozen }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1530, display: "flex", justifyContent: "space-between", zIndex: 30 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--red-hi)", opacity: frozen || Math.sin(t * 6) > 0 ? 1 : 0.2 }} />
      <span className="fs-head" style={{ fontSize: 44 }}>Rec · Cam 04</span>
    </span>
    <span className="fs-head" style={{ fontSize: 44, color: "var(--info)" }}>{hms(t)}</span>
  </div>
);
const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.22 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};

/* Mirino (in px del video) con etichetta */
const Track: React.FC<{ x: number; y: number; w: number; h: number; t: number; at: number; until: number; label: string; right?: boolean; below?: boolean }> = ({ x, y, w, h, t, at, until, label, right, below }) => {
  if (t < at || t > until) return null;
  const p = siteEase(prog(t, at, 0.2));
  const o = Math.min(p, 1 - prog(t, until - 0.08, 0.08));
  const pad = lerp(50, 12, p);
  const L = 40, W = 7;
  const col = "var(--info)";
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  return (
    <div style={{ position: "absolute", left: x - pad, top: y - pad, width: w + pad * 2, height: h + pad * 2, opacity: o, zIndex: 14, pointerEvents: "none" }}>
      {c({ left: 0, top: 0, borderLeft: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ right: 0, top: 0, borderRight: `${W}px solid ${col}`, borderTop: `${W}px solid ${col}` })}
      {c({ left: 0, bottom: 0, borderLeft: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      {c({ right: 0, bottom: 0, borderRight: `${W}px solid ${col}`, borderBottom: `${W}px solid ${col}` })}
      <div style={{ position: "absolute", [right ? "right" : "left"]: 0, top: below ? "calc(100% + 6px)" : -66, height: 60, background: "var(--info)", padding: "0 18px", display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
        <span className="fs-head" style={{ fontSize: 50, color: "var(--notice-fg)" }}>{label}</span>
      </div>
    </div>
  );
};

/* Larghezza indicativa delle bolle principali (dp), per i mirini */
const MAIN_W = [262, 118, 178, 62, 128];

/* ------------------------------------------------------------------ composizione verticale */
export const E04: React.FC = () => {
  const t = useTime();
  const inHook = t < T.chat;
  const inMain = t >= T.chat && t < T.drop;
  const inMontage = t >= T.drop && t < T.outro;
  const shk = shake(t, 18 * hits(t, [T.yes, T.read, T.j1, T.j2, T.drop, T.m2, T.m3, T.again], 0.35) + 8 * hit(t, T.chat, 0.25));

  // zoom della "telecamera" sulla testata quando compare "typing…"
  const zIn = siteEase(prog(t, T.typing, 0.35));
  const zOut = siteEase(prog(t, T.silence, 0.4));
  const zoom = 1; // niente zoom: riflettore sulla testata
  const spot = inMain ? 0.55 * zIn * (1 - zOut) : 0;
  const ZO = { x: PX + 70 * K, y: PY + (SB + 38) * K }; // stato sotto il nome

  // stato nella testata di Telegram
  const typing = t >= T.typing && t < T.stop;
  const sub: React.ReactNode = typing ? <>typing<TypingDots t={t} color={TG.accent} /></> : t >= T.gone ? "last seen just now" : "online";
  const subAccent = t < T.gone;
  const silentDim = 1 - 0.6 * siteEase(prog(t, T.silence, 0.25));

  const mi = MONTAGE.reduce((k, m, i) => (t >= m.at ? i : k), 0);
  const stamps = MONTAGE.map((m) => m.at);
  const againP = prog(t, T.again, 0.25);

  // mirini sulle bolle principali (px)
  const bubBox = (i: number) => {
    const w = MAIN_W[i] * K, h = BUB_H * K, y = PY + mainY(t, i) * K;
    const x = MAIN[i].me ? PX + PW - 12 * K - w : PX + 12 * K;
    return { x, y, w, h };
  };

  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      <CamBg />

      {/* ---------------- aggancio */}
      {inHook ? (
        <AbsoluteFill style={{ transform: `translate(${shk.x}px, ${shk.y}px)` }}>
          <div style={{ position: "absolute", left: 60, right: 140, top: 560, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div className="fs-head" style={{ fontSize: 230, lineHeight: 1, whiteSpace: "nowrap", opacity: prog(t, T.hook, 0.06),
              transform: `scale(${lerp(1.5, 1, backOut(prog(t, T.hook, 0.24), 1.2))})`, textShadow: rgb(3 + 16 * hit(t, T.hook, 0.4)) }}>
              “I'm in <Emoji size={190} style={{ verticalAlign: "-0.12em" }} />”
            </div>
            <div className="fs-head" style={{ fontSize: 120, marginTop: 26, color: "var(--info)", opacity: prog(t, T.last, 0.08), whiteSpace: "nowrap",
              transform: `translateY(${(1 - siteEase(prog(t, T.last, 0.22))) * 40}px)`, textShadow: rgb(2 + 10 * hit(t, T.last, 0.35)) }}>
              — his last words.
            </div>
            <div style={{ marginTop: 110, opacity: prog(t, T.r6, 0.1), transform: `scale(${lerp(1.25, 1, siteEase(prog(t, T.r6, 0.3)))})` }}>
              <R6Logo height={120} variant="rainbow6" />
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ---------------- chat di Telegram + montaggio */}
      {inMain || inMontage ? (
        <AbsoluteFill style={{ transform: `translate(${shk.x}px, ${shk.y}px)` }}>
          <div style={{ position: "absolute", left: PX - 3, top: PY - 3, width: PW + 6, height: PH + 6, border: "3px solid #ffffff40", zIndex: 1,
            opacity: inMain ? siteEase(prog(t, T.chat, 0.2)) : 1 }} />
          <AbsoluteFill style={{ clipPath: `inset(${PY}px ${1080 - PX - PW}px ${1920 - PY - PH}px ${PX}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${ZO.x}px ${ZO.y}px` }}>
            <div style={{ position: "absolute", left: PX - 3, top: PY - 3, width: PW + 6, height: PH + 6,
              opacity: inMain ? siteEase(prog(t, T.chat, 0.2)) : 1, transform: inMain ? `scale(${lerp(1.08, 1, siteEase(prog(t, T.chat, 0.25)))})` : undefined }}>
              <div style={{ position: "absolute", left: 3, top: 3, width: LW, height: LH, transform: `scale(${K})`, transformOrigin: "0 0", overflow: "hidden",
                opacity: inMain ? silentDim : 1 - 0.75 * siteEase(againP), filter: inMontage && t >= T.again ? "grayscale(0.6)" : undefined }}>
                {inMain ? <TelegramChat t={t} msgs={MAIN} name="vex" av={1} sub={sub} subAccent={subAccent} pop={1} />
                  : montageBody(t, MONTAGE[mi].at, MONTAGE[mi].app)}
              </div>
            </div>

            {/* mirini */}
            {inMain ? <>
              {(() => { const b = bubBox(1); return <Track {...b} t={t} at={T.yes + 0.1} until={T.read - 0.02} label="His last words" below />; })()}
              {(() => { const b = bubBox(2); return <Track {...b} t={t} at={T.read} until={T.j1 - 0.02} label="Read · 21:05" right />; })()}
              <div style={{ position: "absolute", left: PX, top: PY + (SB + HD) * K, width: PW, height: PH - (SB + HD) * K, background: "#050608", opacity: spot, zIndex: 13 }} />
              <Track x={PX + 96 * K} y={PY + (SB + 31) * K} w={106 * K} h={19 * K} t={t} at={T.typing + 0.15} until={T.drop} below
                label={t < T.stop ? "Typing…" : t < T.gone ? "Stopped." : "Gone."} />
            </> : null}
          </AbsoluteFill>
          </AbsoluteFill>

          {/* salti dell'orario */}
          {[{ at: T.j1, time: "21:07", plus: "+2 min" }, { at: T.j2, time: "21:12", plus: "+7 min" }].map(({ at, time, plus }) => (
            t >= at && t < at + 0.5 ? (
              <div key={time} style={{ position: "absolute", left: 60, right: 140, top: 600, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 15,
                opacity: Math.min(prog(t, at, 0.04), 1 - prog(t, at + 0.4, 0.1)) }}>
                <div style={{ background: "var(--info)", padding: "4px 18px" }}><span className="fs-head" style={{ fontSize: 50, color: "var(--notice-fg)" }}>{plus}</span></div>
                <div className="fs-head" style={{ fontSize: 210, lineHeight: 1, marginTop: 6, textShadow: `${rgb(4 + 18 * hit(t, at, 0.3))}, 0 10px 40px #000c`,
                  transform: `scale(${lerp(1.4, 1, backOut(prog(t, at, 0.2), 1.3))})` }}>{time}</div>
              </div>
            ) : null
          ))}

          {/* "Then silence." */}
          {inMain && t >= T.silence ? (
            <div style={{ position: "absolute", left: 60, right: 140, top: 720, textAlign: "center", zIndex: 16 }}>
              <div className="fs-head" style={{ fontSize: 150, opacity: prog(t, T.silence, 0.08), transform: `translateY(${(1 - siteEase(prog(t, T.silence, 0.25))) * 40}px)`,
                textShadow: "0 10px 40px #000e" }}>Then</div>
              <div className="fs-head" style={{ fontSize: 250, color: "var(--info)", opacity: prog(t, T.silence + 0.12, 0.08), letterSpacing: "0.02em",
                textShadow: `${rgb(2)}, 0 10px 40px #000e` }}>silence.</div>
            </div>
          ) : null}

          {/* "Ghosted." che si accumula, poi "Again." */}
          {inMontage ? (
            <>
              {stamps.map((at, i) => {
                if (t < at) return null;
                const rot = [-6, 4, -3][i];
                const settle = siteEase(againP);
                const y = lerp([520, 760, 1000][i], [470, 640, 810][i], settle);
                return (
                  <div key={i} style={{ position: "absolute", left: 60, right: 140, top: y, display: "flex", justifyContent: "center", zIndex: 16 }}>
                    <div style={{ transform: `rotate(${rot * (1 - settle)}deg) scale(${lerp(1.8, 1, backOut(prog(t, at, 0.2), 1.3)) * lerp(1, 0.82, settle)})`,
                      opacity: prog(t, at, 0.05), border: "9px solid var(--info)", padding: "4px 40px", background: "#0b0e14cc" }}>
                      <span className="fs-head" style={{ fontSize: 150, color: "var(--info)", textShadow: rgb(3 + 14 * hit(t, at, 0.4)) }}>Ghosted.</span>
                    </div>
                  </div>
                );
              })}
              {t >= T.again ? (
                <div className="fs-head" style={{ position: "absolute", left: 60, right: 140, top: 990, textAlign: "center", fontSize: 280, zIndex: 17,
                  opacity: prog(t, T.again, 0.05), transform: `scale(${lerp(1.7, 1, backOut(prog(t, T.again, 0.22), 1.2))})`,
                  textShadow: `${rgb(4 + 24 * hit(t, T.again, 0.4))}, 0 10px 40px #000c` }}>Again.</div>
              ) : null}
            </>
          ) : null}

          {/* quale app */}
          {inMain ? <AppChip app="telegram" k={backOut(prog(t, T.chat + 0.1, 0.25), 1.5)} />
            : inMontage && t < T.again ? <AppChip app={MONTAGE[mi].app} k={1 + 0.12 * hit(t, MONTAGE[mi].at, 0.25)} /> : null}
        </AbsoluteFill>
      ) : null}

      {/* ---------------- chiusura */}
      {t >= T.outro ? <Outro t={t} /> : null}

      {/* lampi */}
      <FlashAt t={t} at={T.chat} max={0.3} />
      <FlashAt t={t} at={T.yes} max={0.18} />
      <FlashAt t={t} at={T.drop} max={0.55} />
      <FlashAt t={t} at={T.m2} max={0.3} />
      <FlashAt t={t} at={T.m3} max={0.3} />
      <FlashAt t={t} at={T.outro} max={0.6} d={0.3} />

      {/* cornice da telecamera */}
      <SeriesTag t={t} at={0.15} />
      <HudCorners />
      <CamHud t={t} frozen={t >= T.stop && t < T.drop} />
      <Vignette />
      <Scanlines t={t >= T.stop && t < T.drop ? T.stop : t} o={t < T.outro ? 0.4 : 0.4 * (1 - prog(t, T.outro, 0.6))} />
      <Grain o={t < T.outro ? 0.5 : 0.35} />
      <AbsoluteFill style={{ background: "#050608", opacity: 1 - easeOut(prog(t, 0, 0.2)), zIndex: 50 }} />
    </AbsoluteFill>
  );
};

/* Chiusa: logo dell'intro del sito, la 5a barra si riempie sul battito */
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
      <div style={{ position: "absolute", left: 60, right: 140, top: 560, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${k})` }}>
          <FiveStackLogo width={780} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 60, right: 140, top: 860, textAlign: "center", fontSize: 150, lineHeight: 0.98,
        opacity: lineP, transform: `translateY(${(1 - lineP) * 50}px)`, textShadow: rgb(2 + 10 * hit(t, T.line, 0.35)) }}>
        Stop chasing<br /><span style={{ color: "var(--info)", textTransform: "none" }}>DMs.</span>
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 60, right: 140, top: 1220, display: "flex", justifyContent: "center", opacity: prog(t, T.url, 0.08) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, border: "3px solid #ffffff55", padding: "14px 30px", transform: `scale(${0.85 + 0.15 * urlP})` }}>
            <BrandSymbol size={48} fill5={1} />
            <span style={{ font: "700 58px var(--ui)", color: "var(--fg)" }}>fivestack.eu</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
