/* ET01 · TOFU del martedì «LFG Struggles» · "Every '5 stack' link is dead." (15 s, taglio "Game Over").
   Script T-A in social/SCRIPT-MARTEDI.md. In stile E01: problema nel primo fotogramma, tre colpi sul drop, fivestack.eu in chiusura.
   Cornice: feed di telecamera dell'identità TOFU (scanline, mirini, REC, bianco e azzurro).
   Dentro, ricostruiti in HTML/CSS:
   - pagina di ricerca mobile in tema scuro (barra arrotondata, suggerimenti, risultati con favicon, titolo azzurro), senza logo di un motore;
   - schermata reale di Discord "Invite Invalid" (tema scuro, card #313338, bottone blurple "Continue to Discord");
   - thread di Reddit in tema scuro con il banner reale "Archived post. New comments cannot be posted and votes cannot be cast.";
   - canale Discord di un server PS5 morto: "0 Online", ultimi messaggi di mesi fa.
   Nessun fade dal nero: l'hook è leggibile dal fotogramma 0. Colpi sui battiti di FUNNEL_MUSIC.tofu (drop a 10.0 s). */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { BrandSymbol, FiveStackLogo } from "../components/ui";
import { backOut, clamp01, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";

const MUS = FUNNEL_MUSIC.tofu;
const BT = MUS.beats;
export const ET01_SECONDS = MUS.dur; // 15 s

/* ------------------------------------------------------------------ tempi (sui battiti) */
export const T = {
  tapSug: BT[2],    // 1.18  tocco sul suggerimento
  results: BT[3],   // 1.70  pagina dei risultati
  tapRes: BT[6],    // 3.18  tocco sul primo risultato
  invite: BT[7],    // 3.69  Discord: Invite Invalid
  expired: BT[8],   // 4.18  timbro "Expired."
  reddit: BT[11],   // 5.69  Reddit: thread archiviato
  archived: BT[12], // 6.18  timbro "Archived."
  ps5: BT[15],      // 7.73  server PS5 morto
  dead: BT[17],     // 8.80  timbro "Dead."
  drop: MUS.drop,   // 10.0
  w1: BT[20],       // 10.36 "Expired."
  w2: BT[21],       // 10.84 "Archived."
  w3: BT[22],       // 11.40 "Dead."
  outro: BT[23],    // 11.98
  fill: BT[24],     // 12.52 la 5a barra si riempie
  line: BT[25],     // 13.00 "Find one that's live."
  url: BT[26],      // 13.51 fivestack.eu
};

/* ------------------------------------------------------------------ palette */
const SR = { bg: "#1f1f1f", pill: "#303134", text: "#e8eaed", sub: "#bdc1c6", link: "#8ab4f8", line: "#3c4043", icon: "#9aa0a6" };
const DC = { chat: "#313338", top: "#2b2d31", card: "#313338", bgDark: "#1e1f22", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", muted: "#80848e", blurple: "#5865f2", input: "#383a40" };
const RD = { bg: "#0e1113", text: "#f2f4f5", meta: "#8ba2ad", card: "#1a282d", orange: "#ff4500", line: "#24333a", banner: "#15242a" };
const ROBOTO = "Roboto, 'Segoe UI', sans-serif"; // caricato da E02 (public/episodes/E02)

/* Loghi da Simple Icons (CC0), file in public/episodes/ET01 */
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
const SNOO = "M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z";

/* Orologio della scena: 2:13:00 a t=0, scorre a 6x */
const clock = (t: number) => {
  const s = 2 * 3600 + 13 * 60 + Math.max(0, t) * 6;
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return { hm: `${hh}:${String(mm).padStart(2, "0")}`, hms: `0${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` };
};

const Q1 = "how to find a 5 stack siege";
const SUGS = [Q1, "where to get a 5 stack in siege", "how to find siege stacks on ps5"];

/* ------------------------------------------------------------------ icone */
const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 54, color = SR.icon, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const IC = {
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4.2-4.2",
  back: "M15 5l-7 7 7 7",
  arrowUL: "M17 17 7 7M7 15V7h8",
  hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17",
  menu: "M4 6h16M4 12h16M4 18h16",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  box: "M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10",
  up: "M12 4l7 9h-4v7H9v-7H5z",
  chat: "M4 5h16v11H8l-4 4z",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
};
const Logo: React.FC<{ d: string; size: number; bg: string; pad?: number }> = ({ d, size, bg, pad = 0.2 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg viewBox="0 0 24 24" width={size * (1 - pad * 2)} height={size * (1 - pad * 2)}><path d={d} fill="#fff" /></svg>
  </div>
);

const StatusBar: React.FC<{ t: number; color?: string }> = ({ t, color = "#fff" }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 120, display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 5 }}>
    <span style={{ font: "700 40px var(--ui)", color }}>{clock(t).hm}</span>
    <span style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <svg width="50" height="34" viewBox="0 0 25 17">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 6.5} y={12 - i * 4} width="4.5" height={5 + i * 4} rx="1" fill={color} />)}</svg>
      <svg width="76" height="36" viewBox="0 0 38 18"><rect x="1" y="1" width="31" height="16" rx="4" fill="none" stroke={color} strokeOpacity=".5" strokeWidth="2" />
        <rect x="4" y="4" width="8" height="10" rx="2" fill="#ff5f57" /><rect x="34" y="6" width="2.5" height="6" rx="1" fill={color} fillOpacity=".5" /></svg>
    </span>
  </div>
);

/* ------------------------------------------------------------------ scena 1: ricerca */
const SearchPill: React.FC<{ y: number; h: number; text: string; caret: boolean; font: number; back?: boolean }> = ({ y, h, text, caret, font, back }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, height: h, borderRadius: h / 2, background: SR.pill, display: "flex", alignItems: "center",
    gap: 24, padding: `0 ${h * 0.35}px`, boxShadow: "0 2px 12px #0006" }}>
    <Icon d={back ? IC.back : IC.search} size={font * 1.1} color={SR.icon} sw={2.4} />
    <span style={{ font: `400 ${font}px ${ROBOTO}`, color: SR.text, whiteSpace: "nowrap", overflow: "hidden", flex: 1 }}>
      {text}
      <span style={{ display: "inline-block", width: Math.max(3, font * 0.06), height: font * 1.1, marginLeft: 3, background: SR.link, verticalAlign: "middle", opacity: caret ? 1 : 0 }} />
    </span>
  </div>
);

type Res = { site: string; url: string; logo: React.ReactNode; title: string; snippet: string };
const RESULTS: Res[] = [
  { site: "Discord", url: "https://discord.gg › invite", logo: <Logo d={CLYDE} size={56} bg={DC.blurple} />,
    title: "R6 LFG | 5 Stack Finder – Join the Discord Server!", snippet: "Find a 5 stack for Rainbow Six Siege ranked. Join the server and post in #lfg…" },
  { site: "Reddit", url: "https://www.reddit.com › comments", logo: <Logo d={SNOO} size={56} bg={RD.orange} pad={0.14} />,
    title: "Where to get a 5 stack in Siege? : r/…", snippet: "4 years ago — Me and my friends need a 5th for ranked every night. Where do you guys find…" },
  { site: "Discord", url: "https://discord.gg › invite", logo: <Logo d={CLYDE} size={56} bg={DC.blurple} />,
    title: "PS5 Siege Stacks – Discord", snippet: "how to find siege stacks on ps5? Join PS5 Siege Stacks and find players for ranked…" },
];

const SearchScene: React.FC<{ t: number }> = ({ t }) => {
  // hook: il testo è già a metà nel fotogramma 0 e si completa entro 0.9 s
  const n = Math.round(lerp(13, Q1.length, easeOut(prog(t, 0, 0.85))));
  const caret = n < Q1.length || Math.floor(t * 4) % 2 === 0;
  const r = siteEase(prog(t, T.results, 0.3)); // 0 = hook, 1 = risultati
  const pillY = lerp(700, 330, r), pillH = lerp(150, 110, r), font = lerp(56, 42, r);
  const sugO = 1 - prog(t, T.results - 0.05, 0.12);
  const press = hit(t, T.tapSug, 0.25);
  return (
    <AbsoluteFill style={{ background: SR.bg }}>
      <StatusBar t={t} />
      <SearchPill y={pillY} h={pillH} text={t < T.results ? Q1.slice(0, n) : Q1} caret={t < T.results && caret} font={font} back={r > 0.5} />
      {/* suggerimenti (le ricerche vere che hanno portato a E01) */}
      {sugO > 0 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: pillY + pillH + 16, background: SR.pill, borderRadius: 30, padding: "14px 0", opacity: sugO }}>
          {SUGS.map((s, i) => {
            const typed = Q1.slice(0, n);
            const common = s.startsWith(typed) ? typed.length : 0;
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 40px",
                background: i === 0 && press > 0 ? `rgba(255,255,255,${0.12 * press + 0.04})` : undefined }}>
                <Icon d={IC.search} size={44} sw={2.4} />
                <span style={{ font: `400 42px ${ROBOTO}`, color: SR.text, flex: 1, whiteSpace: "nowrap", overflow: "hidden" }}>
                  {s.slice(0, common)}<b style={{ fontWeight: 700 }}>{s.slice(common)}</b>
                </span>
                <Icon d={IC.arrowUL} size={40} sw={2.2} />
              </div>
            );
          })}
        </div>
      ) : null}
      {/* risultati */}
      {t >= T.results - 0.02 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 480 }}>
          <div style={{ display: "flex", gap: 46, padding: "0 60px 18px", borderBottom: `2px solid ${SR.line}`, opacity: r }}>
            {["All", "Videos", "Images", "Forums", "News"].map((x, i) => (
              <span key={x} style={{ font: `500 36px ${ROBOTO}`, color: i === 0 ? SR.text : SR.icon, paddingBottom: 14, borderBottom: i === 0 ? `5px solid ${SR.text}` : undefined }}>{x}</span>
            ))}
          </div>
          {RESULTS.map((x, i) => {
            const p = siteEase(prog(t, T.results + 0.08 + i * 0.16, 0.3));
            const tap = i === 0 ? hit(t, T.tapRes, 0.3) : 0;
            return (
              <div key={i} style={{ padding: "34px 60px 30px", borderBottom: `2px solid ${SR.line}`, opacity: p, transform: `translateY(${(1 - p) * 60}px)`,
                background: tap > 0 ? `rgba(138,180,248,${0.16 * tap})` : undefined }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  {x.logo}
                  <div>
                    <div style={{ font: `400 34px ${ROBOTO}`, color: SR.text }}>{x.site}</div>
                    <div style={{ font: `400 28px ${ROBOTO}`, color: SR.sub }}>{x.url}</div>
                  </div>
                </div>
                <div style={{ font: `400 46px/1.25 ${ROBOTO}`, color: SR.link, marginTop: 16 }}>{x.title}</div>
                <div style={{ font: `400 33px/1.4 ${ROBOTO}`, color: SR.sub, marginTop: 10 }}>{x.snippet}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 2: Discord "Invite Invalid" */
const InviteScene: React.FC<{ t: number }> = ({ t }) => {
  const p = backOut(prog(t, T.invite + 0.05, 0.3), 1.2);
  return (
    <AbsoluteFill style={{ background: DC.bgDark }}>
      {/* sfondo con i Clyde sbiaditi, come la pagina degli inviti */}
      <AbsoluteFill style={{ opacity: 0.07 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <svg key={i} viewBox="0 0 24 24" width={150} height={150} style={{ position: "absolute", left: (i % 4) * 290 - 40 + ((Math.floor(i / 4) % 2) * 140), top: Math.floor(i / 4) * 300 + 60, transform: `rotate(${(i * 37) % 40 - 20}deg)` }}>
            <path d={CLYDE} fill="#fff" />
          </svg>
        ))}
      </AbsoluteFill>
      <StatusBar t={t} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 560, background: DC.card, borderRadius: 16, padding: "70px 60px 60px", textAlign: "center",
        boxShadow: "0 12px 50px #000a", transform: `scale(${0.92 + 0.08 * p})`, opacity: clamp01(p * 1.4) }}>
        {/* illustrazione: Clyde dentro un cerchio con la X */}
        <div style={{ position: "relative", width: 190, height: 190, margin: "0 auto 40px" }}>
          <Logo d={CLYDE} size={190} bg="#4e5058" pad={0.22} />
          <div style={{ position: "absolute", right: -6, bottom: -6, width: 74, height: 74, borderRadius: "50%", background: "#f23f43", border: `8px solid ${DC.card}`, display: "grid", placeItems: "center" }}>
            <Icon d="M7 7l10 10M17 7 7 17" size={40} color="#fff" sw={3.4} />
          </div>
        </div>
        <div style={{ font: "800 62px var(--ui)", color: DC.name }}>Invite Invalid</div>
        <div style={{ font: "500 38px/1.4 var(--ui)", color: "#b5bac1", marginTop: 22 }}>This invite may be expired, or you might not have permission to join.</div>
        <div style={{ marginTop: 50, height: 100, borderRadius: 10, background: DC.blurple, display: "grid", placeItems: "center", font: "600 38px var(--ui)", color: "#fff" }}>Continue to Discord</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 3: Reddit, thread archiviato */
const RedditScene: React.FC<{ t: number }> = ({ t }) => {
  const p = siteEase(prog(t, T.reddit, 0.3));
  const ban = backOut(prog(t, T.archived - 0.12, 0.3), 1.3);
  return (
    <AbsoluteFill style={{ background: RD.bg }}>
      <StatusBar t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 120, display: "flex", alignItems: "center", gap: 28, padding: "0 44px", borderBottom: `2px solid ${RD.line}` }}>
        <Icon d={IC.back} size={56} color={RD.text} sw={2.6} />
        <Logo d={SNOO} size={70} bg={RD.orange} pad={0.12} />
        <span style={{ flex: 1 }} />
        <Icon d={IC.search} size={54} color={RD.text} />
        <Icon d={IC.dots} size={56} color={RD.text} sw={4} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 490, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#46d160", display: "grid", placeItems: "center" }}>
            <svg viewBox="0 0 24 24" width={40} height={40}><path d={SNOO} fill="#fff" /></svg>
          </div>
          <div>
            <div style={{ font: `700 32px ${ROBOTO}`, color: RD.text }}>r/… · <span style={{ fontWeight: 400, color: RD.meta }}>4y ago</span></div>
            <div style={{ font: `400 30px ${ROBOTO}`, color: RD.meta }}>u/throwaway_r6</div>
          </div>
        </div>
        <div style={{ font: `700 58px/1.2 ${ROBOTO}`, color: RD.text, marginTop: 30 }}>Where to get a 5 stack in Siege?</div>
        <div style={{ font: `400 38px/1.45 ${ROBOTO}`, color: "#c8d1d5", marginTop: 20 }}>Me and my friends need a 5th for ranked every night. Where do you guys find people? Discord links welcome</div>
        <div style={{ display: "flex", gap: 22, marginTop: 34 }}>
          {[[IC.up, "12"], [IC.chat, "3"]].map(([d, n], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: RD.card, borderRadius: 40, padding: "14px 26px" }}>
              <Icon d={d} size={38} color={RD.meta} /><span style={{ font: `700 32px ${ROBOTO}`, color: RD.meta }}>{n}</span>
            </div>
          ))}
        </div>
        {/* banner reale degli archiviati */}
        <div style={{ marginTop: 44, background: RD.banner, border: `2px solid ${RD.line}`, borderRadius: 18, padding: "28px 30px", display: "flex", gap: 24, alignItems: "flex-start",
          transform: `scale(${0.9 + 0.1 * ban})`, opacity: clamp01(ban * 1.5), transformOrigin: "50% 0" }}>
          <Icon d={IC.box} size={56} color={RD.text} />
          <div style={{ font: `400 36px/1.4 ${ROBOTO}`, color: RD.text }}><b>Archived post.</b> New comments cannot be posted and votes cannot be cast.</div>
        </div>
        <div style={{ marginTop: 40, font: `400 34px/1.4 ${ROBOTO}`, color: RD.meta }}>
          <b style={{ color: RD.text }}>u/old_breacher</b> · 4y<br />discord.gg/<span style={{ textDecoration: "line-through" }}>••••••</span> dm me
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 4: server PS5 morto */
const DEAD_MSGS = [
  { name: "ghost_r6", color: "#3498db", av: "#757e8a", time: "03/14/2026 9:12 PM", text: "anyone on ps5 tonight?" },
  { name: "kraken77", color: "#f2f3f5", av: "#3ba55c", time: "05/02/2026 10:40 PM", text: "hello???" },
  { name: "m4rco", color: "#2ecc71", av: "#faa61a", time: "08/21/2026 11:03 PM", text: "anyone?" },
];
const Ps5Scene: React.FC<{ t: number }> = ({ t }) => {
  const p = siteEase(prog(t, T.ps5, 0.3));
  return (
    <AbsoluteFill style={{ background: DC.chat }}>
      <AbsoluteFill style={{ background: DC.top, height: 560 }} />
      <StatusBar t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 230, background: DC.top, borderBottom: "2px solid #1f2023", padding: "0 44px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, height: 110 }}>
          <Icon d={IC.menu} size={58} color="#b5bac1" />
          <span style={{ font: "800 44px var(--ui)", color: DC.name }}>PS5 Siege Stacks</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, height: 120 }}>
          <Icon d={IC.hash} size={54} color={DC.muted} />
          <span style={{ font: "700 46px var(--ui)", color: DC.name }}>lfg-ps5</span>
          <span style={{ flex: 1 }} />
          <Icon d={IC.people} size={58} color="#b5bac1" />
        </div>
      </div>
      {/* "0 Online" come nella lista membri */}
      <div style={{ position: "absolute", left: 44, top: 600, display: "flex", alignItems: "center", gap: 16, opacity: p,
        transform: `scale(${1 + 0.12 * hit(t, T.ps5 + 0.4, 0.4)})`, transformOrigin: "0 50%" }}>
        <span style={{ width: 26, height: 26, borderRadius: "50%", background: "#80848e" }} />
        <span style={{ font: "800 40px var(--ui)", color: "#b5bac1", letterSpacing: 1 }}>ONLINE — 0</span>
      </div>
      {DEAD_MSGS.map((m, i) => {
        const q = siteEase(prog(t, T.ps5 + 0.1 + i * 0.14, 0.25));
        return (
          <div key={i} style={{ position: "absolute", left: 42, right: 120, top: 700 + i * 180, display: "flex", gap: 32, opacity: q, transform: `translateY(${(1 - q) * 40}px)` }}>
            <Logo d={CLYDE} size={96} bg={m.av} />
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                <span style={{ font: "600 40px var(--ui)", color: m.color }}>{m.name}</span>
                <span style={{ font: "500 28px var(--ui)", color: DC.time }}>{m.time}</span>
              </div>
              <div style={{ font: "500 40px/1.3 var(--ui)", color: DC.text }}>{m.text}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 30, right: 30, top: 1378, height: 92, borderRadius: 46, background: DC.input, display: "flex", alignItems: "center", padding: "0 34px" }}>
        <span style={{ font: "500 36px var(--ui)", color: DC.time }}>Message #lfg-ps5</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ cornice TOFU */
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const SeriesTag: React.FC = () => (
  <div style={{ position: "absolute", left: 44, top: 230, display: "flex", alignItems: "stretch", height: 72, zIndex: 30 }}>
    <div style={{ background: "var(--fg)", borderBottom: "6px solid var(--info)", display: "flex", alignItems: "center", padding: "0 24px" }}>
      <span className="fs-head" style={{ fontSize: 44, color: "var(--notice-fg)" }}>LFG Struggles</span>
    </div>
  </div>
);
const HudCorners: React.FC = () => {
  const L = 70, W = 5, color = "#ffffff66", inset = 40;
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
const CamHud: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1530, display: "flex", justifyContent: "space-between", zIndex: 30 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--red-hi)", opacity: Math.sin(t * 6) > 0 ? 1 : 0.2 }} />
      <span className="fs-head" style={{ fontSize: 44 }}>Rec · Cam 04</span>
    </span>
    <span className="fs-head" style={{ fontSize: 44, color: "var(--info)" }}>{clock(t).hms}</span>
  </div>
);
const CamBg: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, #1a2230 0%, #0b0e14 70%, #050608 100%)" }} />;

/* Timbro azzurro, come "Seen by: 0" di E01 */
const Stamp: React.FC<{ t: number; at: number; until: number; text: string; y: number }> = ({ t, at, until, text, y }) => (
  t < at || t >= until ? null : (
    <div style={{ position: "absolute", left: 0, right: 140, top: y, display: "flex", justifyContent: "center", zIndex: 15, paddingLeft: 140 }}>
      <div style={{ transform: `rotate(-7deg) scale(${lerp(1.9, 1, backOut(prog(t, at, 0.22), 1.3))})`, opacity: prog(t, at, 0.06),
        border: "10px solid var(--info)", padding: "10px 46px", background: "#0b0e14c8" }}>
        <span className="fs-head" style={{ fontSize: 160, color: "var(--info)", textShadow: rgb(3 + 14 * hit(t, at, 0.4)) }}>{text}</span>
      </div>
    </div>
  )
);

const TapRing: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.35) return null;
  const r = d < 0 ? 34 : 34 + 60 * easeOut(clamp01(d / 0.35));
  const o = d < 0 ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.35);
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", zIndex: 16,
    border: "6px solid #fff", background: "#ffffff33", opacity: o * 0.95, boxShadow: "0 0 30px #0008" }} />;
};
const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.22 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};

/* Transizione a scorrimento orizzontale (come il "vai avanti" del telefono) */
const slide = (t: number, at: number) => (1 - siteEase(prog(t, at, 0.22))) * 1080;

/* ------------------------------------------------------------------ composizione verticale */
export const ET01: React.FC = () => {
  const t = useTime();
  const inApps = t < T.outro;
  const dim = 1 - 0.65 * siteEase(prog(t, T.drop, 0.12));
  const shk = shake(t, 22 * hits(t, [T.expired, T.archived, T.dead, T.w1, T.w2, T.w3], 0.4) + 6 * hit(t, T.results, 0.25));
  const words = [{ at: T.w1, w: "Expired." }, { at: T.w2, w: "Archived." }, { at: T.w3, w: "Dead." }];
  const hookO = 1 - prog(t, T.results - 0.1, 0.15);
  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      {inApps ? (
        <AbsoluteFill style={{ transform: `translate(${shk.x}px, ${shk.y}px)` }}>
          <AbsoluteFill style={{ opacity: dim }}>
            {t < T.invite + 0.25 ? <SearchScene t={t} /> : null}
            {t >= T.invite && t < T.reddit + 0.25 ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.invite)}px)` }}><InviteScene t={t} /></AbsoluteFill> : null}
            {t >= T.reddit && t < T.ps5 + 0.25 ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.reddit)}px)` }}><RedditScene t={t} /></AbsoluteFill> : null}
            {t >= T.ps5 ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.ps5)}px)` }}><Ps5Scene t={t} /></AbsoluteFill> : null}
          </AbsoluteFill>

          {/* hook: frase grande già piena nel fotogramma 0 */}
          {hookO > 0 ? (
            <div style={{ position: "absolute", left: 60, right: 140, top: 340, zIndex: 20, opacity: hookO }}>
              <div className="fs-head" style={{ fontSize: 116, lineHeight: 0.95, whiteSpace: "nowrap", color: "var(--fg)", textShadow: `${rgb(3 + 6 * Math.abs(Math.sin(t * 7)))}, 0 8px 30px #000` }}>
                Searching for<br />a 5 stack <span style={{ color: "var(--info)" }}>at 2 AM:</span>
              </div>
            </div>
          ) : null}

          <TapRing t={t} at={T.tapSug} x={520} y={952} />
          <TapRing t={t} at={T.tapRes} x={560} y={760} />

          <Stamp t={t} at={T.expired} until={T.reddit} text="Expired." y={1170} />
          <Stamp t={t} at={T.archived} until={T.ps5} text="Archived." y={1190} />
          <Stamp t={t} at={T.dead} until={T.drop} text="Dead." y={1180} />

          {/* parole sul drop */}
          {t >= T.w1 ? (
            <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", paddingBottom: 160, paddingRight: 40, zIndex: 20 }}>
              {words.map(({ at, w }, i) => (
                <div key={w} className="fs-head" style={{ fontSize: 220, lineHeight: 0.98, color: i === 1 ? "var(--info)" : "var(--fg)", visibility: t >= at ? "visible" : "hidden",
                  transform: `scale(${lerp(1.7, 1, backOut(prog(t, at, 0.2), 1.2))})`, opacity: prog(t, at, 0.05),
                  textShadow: `${rgb(4 + 22 * hit(t, at, 0.4))}, 0 10px 40px #000c` }}>{w}</div>
              ))}
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {t >= T.outro ? <Outro t={t} /> : null}

      <FlashAt t={t} at={T.invite} max={0.3} />
      <FlashAt t={t} at={T.drop} max={0.5} />
      <FlashAt t={t} at={T.outro} max={0.6} d={0.3} />

      <SeriesTag />
      <HudCorners />
      <CamHud t={t} />
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 34, background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, #000a 100%)" }} />
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35, opacity: t < T.outro ? 0.4 : 0.4 * (1 - prog(t, T.outro, 0.6)),
        background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", backgroundPosition: `0 ${(t * 60) % 6}px` }} />
      <AbsoluteFill style={{ background: "var(--grain)", opacity: t < T.outro ? 0.5 : 0.35, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${k})` }}>
          <FiveStackLogo width={820} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontSize: 128, lineHeight: 0.98,
        opacity: lineP, transform: `translateY(${(1 - lineP) * 50}px)`, textShadow: rgb(2 + 10 * hit(t, T.line, 0.35)) }}>
        Find one<br />that's <span style={{ color: "var(--info)" }}>live.</span>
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

