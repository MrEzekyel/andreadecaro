/* EV01 · extra solo TikTok (organico) · "4 on PS5. Need a 5th?" (15 s, taglio TOFU "Game Over").
   Script in social/SCRIPT-MARTEDI.md (sezione EV01). Prova del virale nella forma del promo C-Process (VariantC.tsx):
   «prodotto in uso», il sito vero dal fotogramma 0, nessuna chat finta, nessun feed di telecamera.
   Elemento cambiato rispetto al C-Process: la piattaforma, PS5 invece di PC (e gradi più alti: Platinum, Emerald, Diamond).
   Impaginazione: una riga di testo in alto (il problema, poi la didascalia della scena), sotto il sito in layout mobile
   (viewport 540 px scalato 2x), che si compila: 1 player → PS5 → gradi → stile → Open → codice → Post;
   la richiesta finisce in bacheca (filtro PS5) e sul drop la lobby passa da 4/5 a 5/5, in verde.
   Chiusa: "FIND YOUR FIFTH.", logo dell'intro del sito, fivestack.eu.
   Nessun fade dal nero: hook leggibile dal fotogramma 0. Colpi sui battiti di FUNNEL_MUSIC.tofu (drop a 10.0 s). */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { BrandSymbol as SmallSymbol, FacilityBg, FiveStackLogo } from "../components/ui";
import { backOut, clamp01, easeInOut, easeOut, hit, hits, lastOf, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";
import { BoardBar, BrandSymbol, Lobby, LobbyCard, WizardBar } from "../site/Site";
import { Board, Published, Wizard, WizardState } from "../site/Views";
import { LOBBIES } from "../site/data";

const MUS = FUNNEL_MUSIC.tofu;
const BT = MUS.beats;
export const EV01_SECONDS = MUS.dur; // 15 s

/* ------------------------------------------------------------------ tempi (sui battiti) */
const CODE = "P5SQD4";
export const T = {
  slots: BT[0],               // 0.19 tocco su "1 player"
  next: [BT[1], BT[3], BT[5], BT[7], BT[9]] as const, // tocchi su "Next"
  ps5: BT[2],                 // 1.18 tocco su "PS5 only"
  ranks: [BT[4], BT[4] + 0.16, BT[4] + 0.32] as const, // 2.18 Platinum, Emerald, Diamond
  how: [BT[6], BT[6] + 0.16, BT[6] + 0.32] as const,   // 3.18 English, mic, competitive
  open: BT[8],                // 4.18 lobby aperta
  type0: BT[9] + 0.14,        // 4.83 inizio digitazione del codice
  post: BT[11],               // 5.69 Post
  board: BT[14],              // 7.20 bacheca filtrata PS5
  stop: BT[16],               // 8.27 la propria card al centro
  tense: BT[18],              // 9.33 vignetta, attesa del quinto
  drop: MUS.drop,             // 10.0 4/5 → 5/5
  p1: BT[20], p2: BT[21], p3: BT[22], // colpi dopo il drop
  outro: BT[23],              // 11.98 "FIND YOUR FIFTH."
  fill: BT[24],               // 12.52 la 5a barra del logo si riempie
  url: BT[26],                // 13.51 fivestack.eu
};
const STEP_AT = [0, ...T.next.map((a) => a + 0.04)];

/* ------------------------------------------------------------------ dati della scena (nomi inventati) */
const ME: Lobby = { id: "me", name: "Couch Breach", access: "aperta", platform: "ps5", needed: 1, style: "Competitive", lang: "English", mic: true,
  ranks: ["platino", "smeraldo", "diamante"], secondsLeft: 600, code: CODE };
const PS5_LIST: Lobby[] = [
  ME,
  LOBBIES[1], // SoftWall, PS5, invite only
  { id: "p1", name: "Thermite Thursday", access: "aperta", platform: "ps5", needed: 2, style: "Relaxed", lang: "English", mic: false, ranks: ["argento", "oro"], secondsLeft: 402, code: "TH3RM1" },
  { id: "p2", name: "Pad Gang", access: "aperta", platform: "ps5", needed: 1, style: "Competitive", lang: "German", mic: true, ranks: ["oro", "platino"], secondsLeft: 233, code: "PADG4N" },
];

/* ------------------------------------------------------------------ impaginazione */
const Y0 = 420;            // dove inizia il sito nel video (alzato con il titolo, per dare più spazio al sito)
const K = 2;               // scala del viewport
const VH = (1920 - Y0) / K; // altezza del viewport simulato (700)
const vx = (x: number) => x * K;
const vy = (y: number) => Y0 + y * K;

/* Il sito in layout mobile, come SiteScreen di site/Site.tsx ma con altezza libera */
const PhoneSite: React.FC<{ page: "board" | "post"; scroll?: number; children: React.ReactNode; bottom?: React.ReactNode; style?: React.CSSProperties }> = ({ page, scroll = 0, children, bottom, style }) => (
  <div className="fs-site" style={{ width: 540, height: VH, transform: `scale(${K})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0, ...style }}>
    <div className={`app-screen ${page === "post" ? "is-publish" : ""}`} style={{ height: VH, minHeight: 0, overflow: "hidden", position: "relative" }}>
      <div className="facility-bg" aria-hidden style={{ position: "absolute" }} />
      <nav className="navbar" style={{ position: "relative", zIndex: 5 }}>
        <div className="nav-inner">
          <span className="brand"><BrandSymbol /><span className="brand-name">Five Stack</span></span>
          <span className={`navlink ${page === "board" ? "active" : ""}`}>Board</span>
          <span className={`navlink ${page === "post" ? "active" : ""}`}>Post</span>
          <div className="nav-right">
            <span className="nav-separator" />
            <button className="button-base button-nav">EN</button>
            <button className="button-base button-nav">Account</button>
          </div>
        </div>
      </nav>
      <div style={{ transform: `translateY(${-scroll}px)` }}>{children}</div>
      {bottom}
    </div>
  </div>
);

/* ------------------------------------------------------------------ tocchi (coordinate del viewport 540×VH) */
const BAR_Y = VH - 39; // tasto Next/Post della barra in basso
const BOARD_SCROLL = 404; // scorrimento finale della bacheca: la propria card sotto la navbar
const TAPS: { at: number; x: number; y: number }[] = [
  { at: T.slots, x: 140, y: 290 },
  ...T.next.map((at) => ({ at, x: 400, y: BAR_Y })),
  { at: T.ps5, x: 400, y: 290 },
  { at: T.ranks[0], x: 77, y: 416 }, { at: T.ranks[1], x: 206, y: 416 }, { at: T.ranks[2], x: 335, y: 416 },
  { at: T.how[0], x: 140, y: 259 }, { at: T.how[1], x: 140, y: 367 }, { at: T.how[2], x: 140, y: 515 },
  { at: T.open, x: 270, y: 268 }, { at: T.type0 - 0.25, x: 270, y: 272 }, { at: T.post, x: 400, y: BAR_Y },
];
const Taps: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAPS.map((p, i) => {
      const d = t - p.at;
      if (d < -0.12 || d > 0.4) return null;
      const pre = d < 0;
      const r = pre ? 34 : 34 + 66 * easeOut(clamp01(d / 0.4));
      const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.4);
      return (
        <div key={i} style={{ position: "absolute", left: vx(p.x), top: vy(p.y), width: 0, height: 0, zIndex: 16 }}>
          <div style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: "5px solid #fff", opacity: o * 0.9, boxShadow: "0 0 30px #0008" }} />
          {!pre && d < 0.15 ? <div style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
        </div>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ riga sopra l'interfaccia */
type Cap = { at: number; l1: React.ReactNode; l2: React.ReactNode };
const CAPS: Cap[] = [
  { at: 0, l1: <>4 on <span className="fs-red">PS5.</span></>, l2: <>Need a 5th?</> },
  { at: T.next[1], l1: <>Post who</>, l2: <>you <span className="fs-red">need.</span></> },
  { at: T.post, l1: <>Live on</>, l2: <>the <span className="fs-red">board.</span></> },
  { at: T.drop, l1: <>Squad</>, l2: <span style={{ color: "var(--green)" }}>complete.</span> },
];
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = Math.max(0, lastOf(t, CAPS.map((c) => c.at)));
  const c = CAPS[i];
  const p = i === 0 ? 1 : siteEase(prog(t, c.at, 0.22)); // l'hook è già pieno nel fotogramma 0
  const k = i === 3 ? 1 + 0.12 * hits(t, [T.drop, T.p1, T.p2, T.p3], 0.3) : 1 + 0.06 * hit(t, c.at, 0.25);
  return (
    <div key={i} style={{ position: "absolute", left: 60, right: 140, top: 140, zIndex: 20, transform: `translateX(${(1 - p) * -90}px) scale(${k})`, transformOrigin: "0 50%", opacity: Math.min(1, p * 1.6) }}>
      <div className="fs-head" style={{ fontSize: 132, lineHeight: 0.93, whiteSpace: "nowrap", color: "var(--fg)",
        textShadow: `${rgb(i === 0 ? 2 + 3 * Math.abs(Math.sin(t * 7)) : 2 + 12 * hit(t, c.at, 0.35))}, 0 8px 30px #000` }}>
        {c.l1}<br />{c.l2}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
export const EV01: React.FC = () => {
  const t = useTime();

  /* modulo */
  const step = Math.max(0, lastOf(t, STEP_AT));
  const since = t - STEP_AT[step];
  const wiz: WizardState = {
    step,
    slots: t >= T.slots ? 1 : 0,
    platform: t >= T.ps5 ? "ps5" : undefined,
    ranks: (["platino", "smeraldo", "diamante"] as const).filter((_, i) => t >= T.ranks[i]),
    how: T.how.filter((a) => t >= a).length,
    access: t >= T.open ? "aperta" : undefined,
    code: CODE.slice(0, Array.from({ length: 6 }, (_, i) => T.type0 + i * 0.1).filter((a) => t >= a).length),
    contentX: step > 0 ? 24 * (1 - siteEase(clamp01(since / 0.3))) : 0,
    contentOpacity: step > 0 ? clamp01(since / 0.2) : 1,
  };
  const barPress = Math.max(...T.next.map((a) => hit(t, a, 0.14)), hit(t, T.post, 0.14));

  /* bacheca */
  const sp = prog(t, T.board + 0.15, T.stop - T.board - 0.15);
  const settle = t > T.stop ? Math.sin((t - T.stop) * 22) * 8 * Math.max(0, 1 - (t - T.stop) / 0.25) : 0;
  const scroll = BOARD_SCROLL * easeInOut(sp) + settle;
  const focus = siteEase(prog(t, T.stop, 0.3));
  const full = t >= T.drop;
  const tense = clamp01(prog(t, T.tense, 0.5)) * (full ? 1 - prog(t, T.drop, 0.2) : 1);
  const pulse5 = !full && t >= T.board ? 0.5 + 0.5 * Math.sin((t - T.board) * 12.6) : 0;

  /* camera: lieve avvicinamento alla card nell'attesa, colpi sul drop */
  const cardCy = vy(125); // centro della card dopo lo scorrimento
  const zoom = t < T.stop ? 1 : 1 + 0.025 * focus + 0.02 * tense + 0.03 * hits(t, [T.drop, T.p1, T.p2, T.p3], 0.3);
  const sh = shake(t, 20 * hit(t, T.drop, 0.45) + 8 * hits(t, [T.post, T.p1, T.p2, T.p3], 0.25) + 5 * hit(t, T.ps5, 0.2));
  const cam = `translate(${540 - 540 * zoom + sh.x}px, ${cardCy - cardCy * zoom + sh.y}px) scale(${zoom})`;

  const inSite = t < T.outro;
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      <style>{`.fs-site .ev01-full .lobby-card.is-new{border-color:var(--green) !important} .ev01-full .group-count{color:var(--green)} .ev01-full .slot-cell{border-color:var(--green)} .ev01-full .slot-cell.full .slot-avatar{background:var(--green);color:#0a0c10}
        .ev01-wait .slot-cell:not(.full){border-color:rgba(255,68,50,var(--ev01-a));background:rgba(255,68,50,calc(var(--ev01-a) * .25))}`}</style>

      {inSite ? (
        <>
          {/* sfondo del sito anche dietro la riga di testo */}
          <AbsoluteFill style={{ opacity: 0.5 }}><FacilityBg /></AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10ee 0%, #0a0c10bb 17%, transparent 25%)" }} />

          {/* il sito */}
          <div style={{ position: "absolute", left: 0, top: Y0, width: 1080, height: 1920 - Y0, overflow: "hidden", transform: cam, transformOrigin: "0 0" }}>
            {t < T.post + 0.06 ? (
              <PhoneSite page="post" bottom={<WizardBar slots={1} last={step === 5} press={barPress} />}>
                <Wizard s={wiz} />
              </PhoneSite>
            ) : t < T.board ? (
              <PhoneSite page="post"><Published l={ME} secondsLeft={600 - Math.max(0, t - T.post - 0.3)} /></PhoneSite>
            ) : (
              <PhoneSite page="board" scroll={scroll} bottom={<BoardBar free={full ? 3 : 4} />}>
                <Board platform="ps5" lobbies={PS5_LIST} renderCard={(l, i) => {
                  const me = l.id === "me";
                  return (
                    <div key={l.id} className={me ? (full ? "ev01-full" : "ev01-wait") : undefined}
                      style={{ ["--ev01-a" as string]: String(pulse5), opacity: me ? 1 : 1 - 0.55 * focus } as React.CSSProperties}>
                      <LobbyCard l={me && full ? { ...l, needed: 0 } : l} isNew={me} secondsLeft={l.secondsLeft - Math.max(0, t - (me ? T.post : T.board))}
                        style={me ? {
                          outline: `${Math.max(2 * focus, full ? 3 : 0)}px solid ${full ? "var(--green)" : "var(--red-hi)"}`,
                          boxShadow: `0 0 ${full ? 40 + 60 * hit(t, T.drop, 0.6) : 40 * focus}px ${full ? "#3ddc8488" : "#ff443266"}`,
                        } : undefined} />
                    </div>
                  );
                }} />
              </PhoneSite>
            )}
            {/* tocchi, nel sistema del sito */}
            <div style={{ position: "absolute", left: 0, top: -Y0 }}><Taps t={t} /></div>
          </div>

          {/* attesa del quinto: vignetta */}
          {tense > 0 ? <AbsoluteFill style={{ boxShadow: `inset 0 0 ${380 * tense}px #000d`, pointerEvents: "none", zIndex: 18 }} /> : null}

          <Caption t={t} />
        </>
      ) : null}

      {/* lampi */}
      <Flash t={t} at={T.post + 0.04} max={0.45} />
      <Flash t={t} at={T.drop} max={0.55} color="var(--green)" d={0.35} />
      <Flash t={t} at={T.outro} max={0.6} d={0.3} />

      {t >= T.outro ? <Outro t={t} /> : null}

      <AbsoluteFill style={{ background: "var(--grain)", opacity: 0.35, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ t: number; at: number; max: number; d?: number; color?: string }> = ({ t, at, max, d = 0.22, color = "#fff" }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};

/* ------------------------------------------------------------------ chiusa: FIND YOUR FIFTH, logo, fivestack.eu */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const s = T.outro;
  const lineP = backOut(prog(t, s, 0.24), 1.2);
  const frame = siteEase(prog(t, s + 0.12, 0.36));
  const bars = [0.18, 0.24, 0.3, 0.36].map((d) => siteEase(prog(t, s + d, 0.24))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.34, 0.2));
  const fill5 = t < T.fill ? 0 : backOut(prog(t, T.fill, 0.2), 2);
  const word = siteEase(prog(t, T.fill, 0.45));
  const flash = hit(t, T.fill, 0.4) * 0.85;
  const k = 1 + 0.05 * hit(t, T.fill, 0.3);
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0c10" }} />
      <AbsoluteFill style={{ opacity: 0.45, transform: `scale(${1.08 - 0.04 * prog(t, s, 3)})` }}><FacilityBg /></AbsoluteFill>
      <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontSize: 170, lineHeight: 0.92,
        opacity: clamp01(prog(t, s, 0.08)), transform: `scale(${lerp(1.5, 1, lineP)})`, textShadow: rgb(2 + 14 * hit(t, s, 0.4)) }}>
        Find your<br /><span className="fs-red">fifth.</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${k})` }}>
          <FiveStackLogo width={760} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1200, display: "flex", justifyContent: "center", opacity: prog(t, T.url, 0.08) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, border: "3px solid #ffffff55", padding: "14px 30px", transform: `scale(${0.85 + 0.15 * urlP})` }}>
            <SmallSymbol size={44} fill5={1} />
            <span style={{ font: "700 54px var(--ui)", color: "var(--fg)" }}>fivestack.eu</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
