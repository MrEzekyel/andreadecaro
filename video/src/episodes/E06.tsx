/* E06 · BOFU «Squad Drop» · "Invite-only: you choose who joins" (20 s, taglio "Long Night").
   Risponde a E04 ("I'm in." Then silence.). Identità BOFU approvata (IdBofu, come E03): sfondo facility, gradiente rosso,
   telefono con il sito vero, tocchi visibili, verde per la conferma.
   Fedeltà al reale (regola del 10/12): il flusso "solo su invito" è ricostruito dal bundle live di fivestack.eu (19/12/2026):
   - passo "Lobby type" del modulo (Views.Wizard);
   - schermata "Your request is live" con la sezione "Join requests (n)": righe .my-row.incoming-row con ID di gioco,
     "Ubisoft ID | N seconds ago" e i pulsanti Copy ID · Tracker profile ↗ · Decline · Accept (button-small / button-small sel),
     poi "Already decided" con .status-chip accettata / rifiutata;
   - lato di chi chiede: bacheca, schede "All lobbies | My requests", riga con chip Accepted e il codice (.my-code);
   - pannello "Your lobby" con l'ID accettato e il chip Accepted.
   Il sito NON mostra grado e microfono nella richiesta: il grado si controlla dal profilo tracker, e il video fa così.
   Aggancio leggibile dal fotogramma 0 (regola del 16/12): niente dissolvenza dal nero, niente logo in apertura.
   Zone sicure di Shorts/Reels: niente testo importante sopra y=220, sotto y=1500, a destra di x=940.
   Tutti i colpi sono sui battiti di FUNNEL_MUSIC.bofu (drop a 12.0 s = Accept). Fonti in public/episodes/E06/SOURCES.md. */
import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, IntroBg } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeIn, easeOut, hit, lastOf, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";
import { BrandSymbol, CodePlate, IInfo, IUser, MainButton, RankIcon, Ranks, Spec, Timer, TimeBar, WizardBar, Rank, RANK_EN } from "../site/Site";
import { Wizard, WizardState } from "../site/Views";
import { MY_LOBBY } from "../site/data";

const MUS = FUNNEL_MUSIC.bofu;
const BT = MUS.beats;
export const E06_SECONDS = MUS.dur; // 20 s
const DROP = MUS.drop; // 12.0

/* Roboto (font di Telegram su Android) per la bolla dell'aggancio, file in public/episodes/E06 */
const fontWait = delayRender("e06-roboto");
Promise.all([400, 500].map((w) =>
  new FontFace("Roboto", `url(${staticFile(`episodes/E06/roboto-latin-${w}-normal.woff2`)})`, { weight: String(w) }).load().then((f) => { document.fonts.add(f); }),
)).then(() => continueRender(fontWait)).catch(() => continueRender(fontWait));
const ROBOTO = "Roboto, 'Segoe UI', sans-serif";

/* ------------------------------------------------------------------ tempi (tutti su battiti) */
export const T = {
  ghost: BT[1],        // 0.63 la bolla "I'm in 👍" svanisce, il fantasma sale
  choose: BT[3],       // 1.28 colpo su "You choose who joins."
  cut: BT[5],          // 1.93 entra il telefono: passo "Lobby type"
  invite: BT[8],       // 2.86 tocco su "Invite only"
  hidden: BT[10],      // 3.51 timbro "Code stays hidden."
  next: BT[13],        // 4.46 tocco su "Next" → passo 6
  post: BT[15],        // 5.11 tocco su "Post"
  live: BT[16],        // 5.43 "Your request is live"
  scroll: BT[17],      // 5.76 scorre fino a "Join requests"
  req: [BT[19], BT[21], BT[23]] as const, // 6.39 7.01 7.66 arrivano le richieste
  trk1: BT[25],        // 8.29 tocco "Tracker profile" su Kairo.R6 → Emerald ✓
  trk2: BT[28],        // 9.27 tocco "Tracker profile" su brb_5min → Copper ✗
  decline: BT[34],     // 11.17 Decline
  accept: DROP,        // 12.00 Accept (drop)
  flip: BT[38],        // 12.47 il telefono si gira: lato di chi ha chiesto
  accepted: BT[39],    // 12.77 il chip passa a Accepted e compare il codice
  stamp: BT[40],       // 13.10 timbro "Code delivered ✓"
  nodm: BT[41],        // 13.42 "No DMs."
  squad: BT[46],       // 15.00 pannello "Your lobby" 4/5
  fill: BT[50],        // 16.28 Kairo.R6 entra: 5/5
  pick: BT[51],        // 16.60 "Your pick."
  cta: BT[53],         // 17.25 chiusura
  logo5: BT[55],       // 17.88 la 5a barra si riempie
  line: BT[56],        // 18.20 "Post your squad"
  url: BT[57],         // 18.53 fivestack.eu
  fillLandscape: BT[55],
};
const CODE = MY_LOBBY.code; // K7Q2XP

/* Richieste (ID inventati) */
type Req = { id: string; at: number; rank: Rank; ok: boolean };
const REQS: Req[] = [
  { id: "Kairo.R6", at: T.req[0], rank: "smeraldo", ok: true },
  { id: "brb_5min", at: T.req[1], rank: "rame", ok: false },
  { id: "Nyx-Entry", at: T.req[2], rank: "platino", ok: true },
];

/* ------------------------------------------------------------------ telefono (come E03) */
const K = 1.56;
const VW = 540, VH = 700;
const PX = Math.round((1080 - VW * K) / 2), PY = 352;
const BZ = 14;

const PhoneSite: React.FC<{ page: "board" | "post"; scroll?: number; children: React.ReactNode; bottom?: React.ReactNode; pending?: boolean }> = ({ page, scroll = 0, children, bottom, pending }) => (
  <div className="fs-site" style={{ width: VW, height: VH, transform: `scale(${K})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
    <div className={`app-screen ${page === "post" ? "is-publish" : ""}`} style={{ height: VH, minHeight: 0, overflow: "hidden", position: "relative" }}>
      <div className="facility-bg" aria-hidden style={{ position: "absolute" }} />
      <nav className="navbar" style={{ position: "relative", zIndex: 5 }}>
        <div className="nav-inner">
          <span className="brand"><BrandSymbol /><span className="brand-name">Five Stack</span></span>
          <span className={`navlink ${page === "board" ? "active" : ""}`}>Board</span>
          <span className={`navlink ${page === "post" ? "active" : ""}`} style={{ position: "relative" }}>Post{pending ? <span className="pending-dot" /> : null}</span>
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

const Phone: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: PX - BZ, top: PY - BZ, width: VW * K + BZ * 2, height: VH * K + BZ * 2, padding: BZ, borderRadius: 64,
    background: "linear-gradient(160deg, #2a2e36, #0b0d11 40%, #15181d)", boxShadow: "0 40px 120px #000c, inset 0 0 0 2px #ffffff1a", ...style }}>
    <div style={{ position: "relative", width: VW * K, height: VH * K, borderRadius: 50, overflow: "hidden", background: "#0a0c10" }}>{children}</div>
  </div>
);

/* Tocco: anello bianco che si allarga. Dentro un elemento position:relative (coordinate del sito) o in coordinate assolute */
const Ring: React.FC<{ t: number; at: number; x?: number | string; y?: number | string; k?: number }> = ({ t, at, x = "50%", y = "50%", k = 1 }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.4) return null;
  const pre = d < 0;
  const r = (pre ? 20 : 20 + 36 * easeOut(clamp01(d / 0.4))) * k;
  const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.4);
  return (
    <span style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 40, pointerEvents: "none" }}>
      <span style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${3.2 * k}px solid #fff`, opacity: o * 0.95, boxShadow: "0 0 20px #0008" }} />
      {!pre && d < 0.14 ? <span style={{ position: "absolute", left: -17 * k, top: -17 * k, width: 34 * k, height: 34 * k, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
    </span>
  );
};

/* ------------------------------------------------------------------ cornice BOFU (come E03) */
const SeriesTag: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, height: 84, display: "flex", justifyContent: "center", zIndex: 30, opacity: o }}>
    <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", padding: "0 28px" }}>
      <span className="fs-head" style={{ fontSize: 50 }}>Squad Drop</span>
    </div>
  </div>
);

const Grain: React.FC<{ o?: number }> = ({ o = 0.3 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 46 }} />
);

const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number; color?: string }> = ({ t, at, max, d = 0.25, color = "#fff" }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, zIndex: 45, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

const Line: React.FC<{ t: number; at: number; top: number; size: number; children: React.ReactNode; from?: "up" | "zoom"; color?: string }> = ({ t, at, top, size, children, from = "up", color = "var(--fg)" }) => {
  if (t < at) return null;
  const p = siteEase(prog(t, at, 0.22));
  const tr = from === "zoom" ? `scale(${1.6 - 0.6 * backOut(prog(t, at, 0.24), 1.2)})` : `translateY(${(1 - p) * 70}px)`;
  return (
    <div className="fs-head" style={{ position: "absolute", left: 90, width: 900, top, fontSize: size, lineHeight: 0.92, textAlign: "center", color,
      opacity: Math.min(1, p * 1.6), transform: tr, zIndex: 20, whiteSpace: "nowrap" }}>{children}</div>
  );
};

/* Etichetta in alto (HUD), allineata al bordo sinistro del telefono: numero/icona + parola che cambia */
const HudChip: React.FC<{ t: number; items: { at: number; tag: string; word: string }[]; until: number; from: number }> = ({ t, items, until, from }) => {
  if (t < from || t >= until) return null;
  const i = Math.max(0, lastOf(t, items.map((x) => x.at)));
  const it = items[i];
  const p = backOut(prog(t, it.at, 0.28), 1.5);
  const out = easeIn(prog(t, until - 0.2, 0.2));
  return (
    <div style={{ position: "absolute", left: PX - BZ, top: 243, height: 100, display: "flex", zIndex: 31, opacity: 1 - out }}>
      <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 24px" }}>
        <span className="fs-head" style={{ fontSize: 60, color: "var(--red-hi)" }}>{it.tag}</span>
      </div>
      <div style={{ overflow: "hidden", display: "flex" }}>
        <div key={i} style={{ background: "var(--fg)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", padding: "0 26px",
          transform: `translateY(${(1 - p) * 100}px)` }}>
          <span className="fs-head" style={{ fontSize: 60, color: "var(--plate-fg)" }}>{it.word}</span>
        </div>
      </div>
    </div>
  );
};

/* Timbro (verde = conferma, rosso = rifiuto), centrato nella colonna sicura */
const Stamp: React.FC<{ t: number; at: number; until: number; top: number; kind: "ok" | "no"; size?: number; children: React.ReactNode; rot?: number }> = ({ t, at, until, top, kind, size = 120, children, rot = -4 }) => {
  if (t < at || t >= until) return null;
  const ok = kind === "ok";
  return (
    <div style={{ position: "absolute", left: 90, width: 850, top, display: "flex", justifyContent: "center", zIndex: 33, opacity: 1 - prog(t, until - 0.18, 0.15) }}>
      <div style={{ transform: `rotate(${rot}deg) scale(${lerp(1.7, 1, backOut(prog(t, at, 0.22), 1.3))})`, opacity: prog(t, at, 0.08),
        background: ok ? "var(--green)" : "var(--grain), var(--sel-grad)", border: ok ? undefined : "2px solid var(--red-hi)",
        borderBottom: `10px solid ${ok ? "var(--accepted-fg)" : "var(--red-hi)"}`, padding: "14px 40px", boxShadow: "0 20px 60px #000a", whiteSpace: "nowrap" }}>
        <span className="fs-head" style={{ fontSize: size, color: ok ? "var(--accepted-fg)" : "var(--fg)" }}>{children}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 1 · aggancio */
const TG = { inB: "#182533", text: "#f5f5f5", time: "#6d7f8f" };
const ThumbsUp: React.FC<{ size: number }> = ({ size }) => (
  <Img src={staticFile("episodes/E06/emoji-thumbs-up-3d.png")} style={{ width: size, height: size, display: "inline-block", verticalAlign: "-0.18em" }} />
);
const Ghost: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("episodes/E06/emoji-ghost-3d.png")} style={{ width: size, height: size, display: "block", ...style }} />
);

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const g = siteEase(prog(t, T.ghost, 0.45));     // la bolla svanisce
  const strike = easeOut(prog(t, T.ghost, 0.25));
  const floatY = Math.sin(t * 5.2) * 10;
  const out = easeIn(prog(t, T.cut - 0.1, 0.25));
  const pulse = hit(t, T.choose, 0.35);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-160 * out}px)` }}>
      {/* bolla di Telegram (tema notte), come in E04: "I'm in 👍" che diventa un fantasma */}
      <div style={{ position: "absolute", left: 120, top: 420, display: "flex", alignItems: "flex-end", gap: 18 }}>
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: "linear-gradient(180deg, #ff885e, #ff516a)", display: "grid", placeItems: "center",
          font: `500 40px ${ROBOTO}`, color: "#fff", opacity: 1 - 0.6 * g, filter: `grayscale(${g})` }}>V</div>
        <div style={{ position: "relative", background: TG.inB, borderRadius: "28px 28px 28px 8px", padding: "18px 30px 16px", display: "flex", alignItems: "flex-end", gap: 22,
          opacity: 1 - 0.62 * g, filter: `blur(${g * 1.5}px)`, transform: `translateX(${g * 14}px)` }}>
          <span style={{ font: `400 52px/1.15 ${ROBOTO}`, color: TG.text, whiteSpace: "nowrap" }}>I'm in <ThumbsUp size={56} /></span>
          <span style={{ font: `400 28px ${ROBOTO}`, color: TG.time, paddingBottom: 4 }}>21:04</span>
          {/* barra rossa sul "I'm in" */}
          <div style={{ position: "absolute", left: 20, top: "50%", height: 8, width: `${strike * 88}%`, background: "var(--red-hi)", transform: "rotate(-3deg)" }} />
        </div>
      </div>
      {/* il fantasma: già in movimento dal fotogramma 0 */}
      <Ghost size={190} style={{ position: "absolute", left: 720, top: 370 - 40 * g + floatY, transform: `rotate(${Math.sin(t * 3.1) * 8}deg) scale(${0.9 + 0.15 * g})`,
        opacity: 0.85 + 0.15 * g, filter: "drop-shadow(0 16px 30px #0009)" }} />

      {/* testo dell'aggancio: pieno dal fotogramma 0 */}
      <div className="fs-head" style={{ position: "absolute", left: 90, width: 850, top: 630, fontSize: 118, lineHeight: 0.95, textAlign: "center", whiteSpace: "nowrap" }}>
        No more <span style={{ color: "var(--red-hi)" }}>'I'm in'</span>
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 90, width: 850, top: 760, fontSize: 118, lineHeight: 0.95, textAlign: "center", whiteSpace: "nowrap" }}>
        → ghost.
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 90, width: 850, top: 960, fontSize: 178, lineHeight: 0.92, textAlign: "center", whiteSpace: "nowrap",
        transform: `scale(${1 + 0.07 * pulse})` }}>
        You choose<br /><span style={{ color: "var(--green)" }}>who joins.</span>
      </div>
      {/* logo Rainbow 6, isolato su una riga sua */}
      <div style={{ position: "absolute", left: 90, width: 850, top: 1370, display: "flex", justifyContent: "center" }}>
        <R6Logo height={96} variant="rainbow6" />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3 · "Your request is live" con le richieste */
const IExt: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);
/* Intl.RelativeTimeFormat("en", { numeric: "auto" }), come Ov() nel sito */
const ago = (s: number) => (s < 1 ? "now" : s < 2 ? "1 second ago" : `${Math.floor(s)} seconds ago`);

const INVITE_LOBBY = { ...MY_LOBBY, access: "invito" as const };

const IncomingRow: React.FC<{ t: number; r: Req; trk?: number; dec?: number; acc?: number }> = ({ t, r, trk, dec, acc }) => {
  const inP = siteEase(prog(t, r.at, 0.32));
  const decidedAt = dec ?? acc;
  const gone = decidedAt !== undefined ? easeIn(prog(t, decidedAt + 0.12, 0.22)) : 0;
  const glow = acc !== undefined ? hit(t, acc, 0.5) : dec !== undefined ? hit(t, dec, 0.5) : 0;
  const outline = acc !== undefined && t >= acc ? "var(--green)" : dec !== undefined && t >= dec ? "var(--red-hi)" : trk !== undefined && t >= trk && t < trk + 1.6 ? (r.ok ? "var(--green)" : "var(--red-hi)") : "transparent";
  return (
    <div style={{ maxHeight: 200 * (1 - gone), overflow: "visible", opacity: inP * (1 - gone), transform: `translateX(${(1 - inP) * 120}px)` }}>
      <article className="my-row incoming-row" style={{ outline: `2px solid ${outline}`, boxShadow: glow ? `0 0 ${30 * glow}px ${acc !== undefined ? "#3ddc84" : "#ff4432"}` : undefined }}>
        <div className="avatar"><IUser size={23} /></div>
        <div className="row-name">{r.id}<small>Ubisoft ID | {ago((t - r.at) * 3)}</small></div>
        <div className="incoming-actions">
          <button className="button-base button-small">Copy ID</button>
          <button className="button-base button-small" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            Tracker profile <IExt size={12} />{trk !== undefined ? <Ring t={t} at={trk} /> : null}
          </button>
          <button className="button-base button-small" style={{ position: "relative" }}>Decline{dec !== undefined ? <Ring t={t} at={dec} /> : null}</button>
          <button className="button-base button-small sel" style={{ position: "relative", transform: `scale(${1 - 0.06 * (acc !== undefined ? hit(t, acc, 0.15) : 0)})` }}>
            Accept{acc !== undefined ? <Ring t={t} at={acc} /> : null}
          </button>
        </div>
      </article>
    </div>
  );
};

const DecidedRow: React.FC<{ t: number; id: string; at: number; ok: boolean }> = ({ t, id, at, ok }) => {
  if (t < at + 0.2) return null;
  const p = siteEase(prog(t, at + 0.2, 0.3));
  return (
    <div className="my-row" style={{ opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <span className="row-name">{id}</span>
      <span className={`status-chip ${ok ? "accettata" : "rifiutata"}`} style={{ transform: `scale(${1 + 0.25 * hit(t, at + 0.2, 0.3)})` }}>{ok ? "Accepted" : "Declined"}</span>
    </div>
  );
};

const PublishedInvite: React.FC<{ t: number }> = ({ t }) => {
  const secondsLeft = 600 - Math.max(0, t - T.live);
  const pending = REQS.filter((r) => t >= r.at && !(r.id === "Kairo.R6" && t >= T.accept + 0.12) && !(r.id === "brb_5min" && t >= T.decline + 0.12)).length;
  const anyDecided = t >= T.decline + 0.2;
  return (
    <main className="page-shell">
      <div className="wizard-layout">
        <div>
          <div className="over">Post</div>
          <h1>Your request is live</h1>
          <div className="online-timer-block"><Timer s={secondsLeft} big /><TimeBar s={secondsLeft} /></div>
          <Spec l={INVITE_LOBBY} />
          <div className="my-4"><Ranks ranks={INVITE_LOBBY.ranks} /></div>
          <div className="over mb-3">Invite only</div>
          <CodePlate code={CODE} />
          <div className="actions">
            <MainButton>Squad complete</MainButton>
            <button className="button-base button-secondary">Cancel request</button>
          </div>
          <div className="notice info"><IInfo size={22} /><span>The code is only visible to people you accept. Requests show up below.</span></div>
          <section className="mt-6">
            <div className="section-bar"><span>Join requests <b style={{ display: "inline-block", transform: `scale(${1 + 0.5 * Math.max(...REQS.map((r) => hit(t, r.at, 0.3)))})` }}>({pending})</b></span></div>
            {pending === 0 && t < T.req[0] ? <div className="my-row">No requests yet.</div> : null}
            <IncomingRow t={t} r={REQS[0]} trk={T.trk1} acc={T.accept} />
            <IncomingRow t={t} r={REQS[1]} trk={T.trk2} dec={T.decline} />
            <IncomingRow t={t} r={REQS[2]} />
            {anyDecided ? (
              <>
                <div className="over mt-5 mb-3">Already decided</div>
                <DecidedRow t={t} id="brb_5min" at={T.decline} ok={false} />
                <DecidedRow t={t} id="Kairo.R6" at={T.accept} ok />
              </>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
};

/* Esito del profilo tracker (grafica del video, non del sito): grado con l'icona del sito e ✓/✗ rispetto ai gradi ammessi */
const TrackerCheck: React.FC<{ t: number; at: number; until: number; r: Req }> = ({ t, at, until, r }) => {
  if (t < at + 0.12 || t >= until) return null;
  const p = backOut(prog(t, at + 0.12, 0.28), 1.6);
  const out = easeIn(prog(t, until - 0.18, 0.18));
  const col = r.ok ? "var(--green)" : "var(--red-hi)";
  return (
    <div style={{ position: "absolute", left: 90, width: 850, top: 1215, display: "flex", justifyContent: "center", zIndex: 34, opacity: (1 - out) * clamp01(p * 2) }}>
      <div style={{ display: "flex", alignItems: "stretch", transform: `scale(${0.7 + 0.3 * p}) rotate(-2deg)`, boxShadow: "0 24px 70px #000c" }}>
        <div style={{ background: "var(--bar)", borderBottom: "8px solid var(--line-2)", display: "flex", alignItems: "center", gap: 18, padding: "14px 26px" }}>
          <div className="fs-site" style={{ padding: 0, background: "none", minHeight: 0, display: "block" }}><RankIcon rank={r.rank} size={92} /></div>
          <div>
            <div className="fs-head" style={{ fontSize: 34, color: "#9aa3ad" }}>{r.id} · tracker</div>
            <div className="fs-head" style={{ fontSize: 86, lineHeight: 0.95 }}>{RANK_EN[r.rank]}</div>
          </div>
        </div>
        <div style={{ background: r.ok ? "var(--green)" : "var(--grain), var(--sel-grad)", borderBottom: `8px solid ${r.ok ? "var(--accepted-fg)" : "var(--red-hi)"}`,
          display: "grid", placeItems: "center", width: 130 }}>
          <svg width="74" height="74" viewBox="0 0 24 24" fill="none" stroke={r.ok ? "var(--accepted-fg)" : "#fff"} strokeWidth="3.2" strokeLinecap="square">
            {r.ok ? <path d="M4 12.5l5 5L20 6.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", top: 172, left: 0, right: 0, textAlign: "center" }}>
        <span className="fs-head" style={{ fontSize: 52, color: col, background: "#0a0c10d0", padding: "4px 18px" }}>{r.ok ? "In your ranks" : "Not in your ranks"}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 4 · lato di chi ha chiesto: bacheca → My requests */
const Requester: React.FC<{ t: number }> = ({ t }) => {
  const acc = t >= T.accepted;
  const codeP = siteEase(prog(t, T.accepted, 0.35));
  return (
    <main className="page-shell">
      <div className="board-live-header"><div>
        <div className="over board-over">Board</div>
        <div style={{ font: "700 17px/1 var(--cond)", textTransform: "uppercase", color: "var(--fg)", alignItems: "center", gap: 10, marginBottom: 10, display: "inline-flex" }}>
          <i style={{ background: "#ff4432", width: 4, height: 20, display: "block" }} />Rainbow Six Siege <span style={{ color: "#ff6a5c" }}>Ranked Flex</span>
        </div>
        <h1>Missing someone?</h1>
      </div></div>
      <div className="board-tabs">
        <button className="button-base button-segment">All lobbies</button>
        <button className="button-base button-segment chosen">My requests</button>
      </div>
      <article className="my-row" style={{ outline: acc ? `2px solid var(--green)` : undefined, boxShadow: acc ? `0 0 ${10 + 40 * hit(t, T.accepted, 0.6)}px #3ddc8488` : undefined }}>
        <div className="avatar"><IUser size={23} /></div>
        <div className="row-name">NightShift<small>Your ID: Kairo.R6<br />PC only | English | Competitive</small></div>
        <span className={`status-chip ${acc ? "accettata" : "in_attesa"}`} style={{ transform: `scale(${1 + 0.35 * hit(t, T.accepted, 0.3)})` }}>{acc ? "Accepted" : "Pending"}</span>
        {!acc ? <button className="button-base button-small">Withdraw request</button> : null}
        {acc ? (
          <div className="my-code" style={{ opacity: codeP, transform: `translateY(${(1 - codeP) * 16}px)` }}>
            <CodePlate code={CODE} />
            <Timer s={600 - (t - T.live)} />
          </div>
        ) : null}
      </article>
    </main>
  );
};

/* ------------------------------------------------------------------ 5 · pannello "Your lobby" (iL() in shared-*.js) */
const IGroup = () => (
  <svg viewBox="0 0 30 20" fill="currentColor" aria-hidden><circle cx="15" cy="5" r="4" /><path d="M8 19c0-4 3-7 7-7s7 3 7 7z" /><circle cx="6" cy="7" r="3" /><path d="M0 19c0-3 2-5 5-5 1.2 0 2.3.3 3 1-1.2 1.2-2 2.6-2 4z" /><circle cx="24" cy="7" r="3" /><path d="M30 19c0-3-2-5-5-5-1.2 0-2.3.3-3 1 1.2 1.2 2 2.6 2 4z" /></svg>
);
const SquadScene: React.FC<{ t: number }> = ({ t }) => {
  const s = T.squad;
  const inP = siteEase(prog(t, s + 0.05, 0.4));
  const out = easeIn(prog(t, T.cta - 0.05, 0.3));
  const filled = t >= T.fill;
  const fk = backOut(prog(t, T.fill, 0.3), 2);
  const sh = shake(t, 10 * hit(t, T.fill, 0.3));
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <AbsoluteFill style={{ background: "#0a0c10b8", opacity: prog(t, s - 0.05, 0.2) }} />
      <Line t={t} at={s} top={262} size={124} from="zoom">Squad <span style={{ color: filled ? "var(--green)" : "var(--fg)" }}>{filled ? "full." : "4/5."}</span></Line>
      <div className="fs-site" style={{ position: "absolute", left: 540, top: 450, width: 440, padding: 0, background: "none", display: "block", minHeight: 0,
        transform: `translateX(-50%) scale(1.8) translateY(${(1 - inP) * 80}px)`, transformOrigin: "top center", opacity: inP }}>
        <aside className="squad-panel" style={{ width: "100%", boxSizing: "border-box", margin: 0, outline: `2px solid ${filled ? "var(--green)" : "var(--line-2)"}`, boxShadow: filled ? `0 0 ${20 + 50 * hit(t, T.fill, 0.6)}px #3ddc8488` : undefined }}>
          <div className="squad-title"><h2>Your lobby</h2><span className="group-count" style={{ display: "inline-flex", transform: `scale(${filled ? 0.8 + 0.2 * fk : 1})`, color: filled ? "var(--green)" : undefined }}><IGroup />{filled ? 5 : 4}/5</span></div>
          {[0, 1, 2, 3, 4].map((i) => {
            const kairo = i === 4 && filled;
            const empty = i === 4 && !filled;
            return (
              <div key={i} className={`squad-row ${i === 0 ? "sel" : ""} ${empty ? "empty" : ""}`}
                style={kairo ? { transform: `translateX(${(1 - fk) * 60}px)`, outline: "2px solid var(--green)" } : undefined}>
                <div className={`avatar ${i === 0 ? "question" : ""}`}>{i === 0 ? "?" : empty ? null : <IUser size={23} />}</div>
                <span className="row-name">{i === 0 ? "You" : kairo ? "Kairo.R6" : empty ? "Empty slot" : "Teammate"}</span>
                {kairo ? <span className="status-chip accettata">Accepted</span> : null}
              </div>
            );
          })}
        </aside>
      </div>
      <Line t={t} at={T.pick} top={1235} size={112}>Your pick.<br /><span style={{ color: "var(--red-hi)" }}>Not a gamble.</span></Line>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 6 · CTA fissa del BOFU (come E03) */
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const s = T.cta;
  const bg = easeOut(prog(t, s, 0.3));
  const frame = siteEase(prog(t, s + 0.05, 0.36));
  const bars = [0.1, 0.18, 0.26, 0.34].map((d) => siteEase(prog(t, s + d, 0.26))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.3, 0.2));
  const fill5 = t < T.logo5 ? 0 : backOut(prog(t, T.logo5, 0.2), 2);
  const word = siteEase(prog(t, T.logo5, 0.45));
  const flash = hit(t, T.logo5, 0.4) * 0.85;
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill style={{ opacity: bg, zIndex: 34 }}>
      <IntroBg />
      <div style={{ position: "absolute", left: 90, width: 900, top: 560, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.05 * hit(t, T.logo5, 0.3)})` }}>
        <FiveStackLogo width={800} s={{ frame, bars, slot5, fill5, word, flash }} />
      </div>
      <Line t={t} at={T.line} top={860} size={118}>Post your <span className="fs-red">squad</span></Line>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1060, display: "flex", justifyContent: "center", zIndex: 21 }}>
          <div className="fs-site" style={{ padding: 0, background: "none", display: "block", minHeight: 0, opacity: prog(t, T.url, 0.08),
            transform: `scale(${3 * (0.85 + 0.15 * urlP) * (1 + 0.04 * hit(t, BT[59], 0.3))})`, transformOrigin: "center top" }}>
            <MainButton>fivestack.eu</MainButton>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scorrimento della pagina "live" */
const SCROLL_REQ = 420;   // "Join requests" in cima al telefono
const SCROLL_DEC = 420;   // un po' più giù quando compare "Already decided"

/* ------------------------------------------------------------------ tocchi nel modulo (coordinate del viewport del sito) */
const BAR_Y = VH - 39;
const WIZ_TAPS = [
  { at: T.invite, x: 270, y: 372 },
  { at: T.next, x: 350, y: BAR_Y },
  { at: T.post, x: 350, y: BAR_Y },
];

/* ------------------------------------------------------------------ composizione verticale */
export const E06: React.FC = () => {
  const t = useTime();

  /* modulo: passo 5 (Lobby type), poi 6 (Squad code, già compilato) */
  const step = t < T.next ? 4 : 5;
  const since = t - (step === 4 ? T.cut : T.next);
  const wiz: WizardState = {
    step, slots: 1, platform: "pc", ranks: ["oro", "platino", "smeraldo"], how: 3,
    access: t >= T.invite ? "invito" : undefined, code: CODE,
    contentX: step === 5 ? 24 * (1 - siteEase(clamp01(since / 0.3))) : 0,
    contentOpacity: step === 5 ? clamp01(since / 0.2) : 1,
  };
  const barPress = Math.max(hit(t, T.next, 0.14), hit(t, T.post, 0.14));

  /* telefono */
  const phoneIn = siteEase(prog(t, T.cut - 0.12, 0.42));
  const phoneOut = easeIn(prog(t, T.squad - 0.18, 0.3));
  const sh = shake(t, 14 * hit(t, T.accept, 0.35) + 8 * hit(t, T.decline, 0.25) + 5 * hit(t, T.live, 0.2));
  const phoneY = (1 - phoneIn) * 1500 + phoneOut * 1500 + sh.y;
  const phoneRot = (1 - phoneIn) * 8;
  const pulse = Math.max(hit(t, T.next, 0.2), hit(t, T.live, 0.25), ...REQS.map((r) => hit(t, r.at, 0.2)));
  const phoneK = (1 + 0.012 * pulse) * (1 + 0.03 * hit(t, T.accept, 0.5));
  /* giro del telefono: 0→90° prima di flip, -90°→0 dopo */
  const flipA = t < T.flip ? 90 * easeIn(prog(t, T.flip - 0.16, 0.16)) : -90 * (1 - siteEase(prog(t, T.flip, 0.26)));

  const scroll = t < T.live ? 0 : lerp(0, SCROLL_REQ, siteEase(prog(t, T.scroll, 0.45))) + (SCROLL_DEC - SCROLL_REQ) * siteEase(prog(t, T.decline + 0.2, 0.4));

  const screen = t < T.live ? "wizard" : t < T.flip ? "live" : "requester";

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />

      <AbsoluteFill style={{ transform: `scale(${1.14 - 0.06 * prog(t, 0, E06_SECONDS)})` }}><FacilityBg /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 100%, #ff443233, transparent 70%), linear-gradient(180deg, #0a0c10cc, #0a0c1055 40%, #0a0c10cc)" }} />

      {/* ---------- 1 · aggancio (pieno dal fotogramma 0) ---------- */}
      {t < T.cut + 0.2 ? <Hook t={t} /> : null}
      {t < T.cut ? <SeriesTag o={1 - prog(t, T.cut - 0.2, 0.15)} /> : null}

      {/* ---------- 2-4 · telefono ---------- */}
      {t >= T.cut - 0.12 && t < T.squad + 0.2 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${phoneY}px) rotate(${phoneRot}deg) scale(${phoneK})`, transformOrigin: "540px 900px", perspective: 2400 }}>
          <div style={{ position: "absolute", inset: 0, transform: `rotateY(${flipA}deg)`, transformOrigin: "540px 900px" }}>
            <Phone>
              {screen === "wizard" ? (
                <>
                  <PhoneSite page="post" bottom={<WizardBar slots={1} last={step === 5} press={barPress} />}>
                    <Wizard s={wiz} />
                  </PhoneSite>
                  {WIZ_TAPS.map((p, i) => <Ring key={i} t={t} at={p.at} x={p.x * K} y={p.y * K} k={K} />)}
                </>
              ) : screen === "live" ? (
                <PhoneSite page="post" scroll={scroll} pending={t >= T.req[0] && t < T.accept}>
                  <PublishedInvite t={t} />
                </PhoneSite>
              ) : (
                <PhoneSite page="board">
                  <Requester t={t} />
                </PhoneSite>
              )}
            </Phone>
          </div>
        </AbsoluteFill>
      ) : null}

      <HudChip t={t} from={T.cut} until={T.squad} items={[
        { at: T.cut, tag: "5/6", word: "Lobby type" },
        { at: T.next, tag: "6/6", word: "Post" },
        { at: T.req[0], tag: "Live", word: "Join requests" },
        { at: T.trk1, tag: "Live", word: "Check them" },
        { at: T.decline, tag: "Live", word: "You decide" },
        { at: T.flip, tag: "Kairo's", word: "Phone" },
      ]} />

      {/* timbri e verifiche */}
      <Stamp t={t} at={T.hidden} until={T.next} top={1190} kind="ok" size={104}>Code stays hidden.</Stamp>
      <TrackerCheck t={t} at={T.trk1} until={T.trk2} r={REQS[0]} />
      <TrackerCheck t={t} at={T.trk2} until={T.decline} r={REQS[1]} />
      <Stamp t={t} at={T.decline} until={T.accept} top={1215} kind="no" size={120}>Declined. ✕</Stamp>
      <Stamp t={t} at={T.accept + 0.02} until={T.flip} top={1215} kind="ok" size={112}>Accepted. ✓</Stamp>
      <Stamp t={t} at={T.stamp} until={T.squad} top={1150} kind="ok" size={112}>Code delivered ✓</Stamp>
      {t < T.squad ? <Line t={t} at={T.nodm} top={1318} size={110} color="var(--fg)">No DMs.</Line> : null}

      {/* ---------- 5 · squadra completa ---------- */}
      {t >= T.squad - 0.05 && t < T.cta + 0.3 ? <SquadScene t={t} /> : null}

      {/* ---------- 6 · CTA ---------- */}
      {t >= T.cta ? <Cta t={t} /> : null}

      <FlashAt t={t} at={T.cut} max={0.3} />
      <FlashAt t={t} at={T.decline} max={0.35} color="var(--red-hi)" />
      <FlashAt t={t} at={DROP} max={0.6} d={0.3} color="var(--green)" />
      <FlashAt t={t} at={T.flip} max={0.3} />
      <FlashAt t={t} at={T.fill} max={0.3} color="var(--green)" />
      <FlashAt t={t} at={T.logo5} max={0.45} color="var(--red-hi)" />
      <Grain />
    </AbsoluteFill>
  );
};
