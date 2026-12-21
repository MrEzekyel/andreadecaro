/* E03 · BOFU «Squad Drop» · "Post your squad in 30 seconds" (20 s, taglio "Long Night").
   Identità BOFU approvata (IdBofu): sfondo facility, gradiente rosso, tocchi visibili, cronometro rosso
   che diventa verde alla pubblicazione, timbro verde. Dentro un telefono: il sito vero (markup e CSS di src/site).
   Zone sicure di Shorts/Reels: niente testo importante sopra y=220, sotto y=1500, a destra di x=940.
   Tutti i colpi sono agganciati ai battiti di FUNNEL_MUSIC.bofu (drop a 12.0 s). */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { FacilityBg, FiveStackLogo, IntroBg } from "../components/ui";
import { backOut, clamp01, easeIn, easeOut, hit, lastOf, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";
import { BrandSymbol, LobbyCard, MainButton, WizardBar } from "../site/Site";
import { Board, Wizard, WizardState } from "../site/Views";
import { LOBBIES, MY_LOBBY } from "../site/data";

const MUS = FUNNEL_MUSIC.bofu;
const BT = MUS.beats;
export const E03_SECONDS = MUS.dur; // 20 s
const DROP = MUS.drop; // 12.0

/* ------------------------------------------------------------------ tempi (battiti) */
const STEP_AT = [BT[6], BT[11], BT[16], BT[21], BT[26], BT[31]]; // 2.23 3.83 5.43 7.01 8.62 10.22
const NEXT_AT = STEP_AT.slice(1).map((a) => a - 0.04);
const T = {
  need: BT[0],        // 0.33 "Need a 5th?"
  once: BT[2],        // 0.95 "Post once."
  secs: BT[4],        // 1.60 "30 seconds."
  cut: STEP_AT[0],    // 2.23 il telefono entra, parte il modulo
  slot: BT[8],        // 2.86 tocco "1 player"
  pc: BT[13],         // 4.46 tocco "PC only"
  ranks: [BT[17], BT[18], BT[19]],  // oro, platino, smeraldo
  how: [BT[22], BT[23], BT[24]],    // English, Required, Competitive
  open: BT[28],       // 9.27 "Open"
  field: BT[32],      // 10.54 tocco sul campo del codice
  type: [BT[33], BT[33] + 0.16, BT[34], BT[34] + 0.16, BT[35], BT[35] + 0.16],
  post: BT[36],       // 11.82 tocco su "Post"
  drop: DROP,         // 12.00 la lobby atterra in cima alla bacheca
  land: BT[38],       // 12.47 atterraggio (rallentato)
  stamp: BT[39],      // 12.77 timbro "Posted once."
  stays: BT[46],      // 15.00 "No reposting."
  stays2: BT[47],     // 15.33 "It stays on the board."
  fill: BT[50],       // 16.28 4/5 → 5/5
  cta: BT[53],        // 17.25 chiusura
  logo5: BT[55],      // 17.88 la 5a barra si riempie
  line: BT[56],       // 18.20 "Post your squad"
  url: BT[57],        // 18.53 fivestack.eu
};
const CODE = "K7Q2XP";

/* ------------------------------------------------------------------ telefono */
const K = 1.56;            // scala del viewport del sito
const VW = 540, VH = 700;  // viewport del sito in px CSS
const PX = Math.round((1080 - VW * K) / 2), PY = 352;   // angolo in alto a sinistra dello schermo nel video (telefono centrato)
const BZ = 14;             // cornice

const STEP_NAME = ["How many", "Platform", "Ranks", "Mic & style", "Lobby type", "Squad code"];

/* Copia di SiteScreen con altezza del viewport libera (la barra in basso del sito è position:fixed) */
const PhoneSite: React.FC<{ page: "board" | "post"; scroll?: number; children: React.ReactNode; bottom?: React.ReactNode }> = ({ page, scroll = 0, children, bottom }) => (
  <div className="fs-site" style={{ width: VW, height: VH, transform: `scale(${K})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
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

const Phone: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: PX - BZ, top: PY - BZ, width: VW * K + BZ * 2, height: VH * K + BZ * 2, padding: BZ, borderRadius: 64,
    background: "linear-gradient(160deg, #2a2e36, #0b0d11 40%, #15181d)", boxShadow: "0 40px 120px #000c, inset 0 0 0 2px #ffffff1a", ...style }}>
    <div style={{ position: "relative", width: VW * K, height: VH * K, borderRadius: 50, overflow: "hidden", background: "#0a0c10" }}>{children}</div>
  </div>
);

/* tocchi, in coordinate del viewport del sito */
const BAR_Y = VH - 39;
const TAPS: { at: number; x: number; y: number }[] = [
  { at: T.slot, x: 140, y: 280 }, { at: T.pc, x: 140, y: 280 },
  { at: T.ranks[0], x: 462, y: 316 }, { at: T.ranks[1], x: 77, y: 414 }, { at: T.ranks[2], x: 206, y: 414 },
  { at: T.how[0], x: 140, y: 259 }, { at: T.how[1], x: 140, y: 367 }, { at: T.how[2], x: 140, y: 515 },
  { at: T.open, x: 270, y: 268 }, { at: T.field, x: 270, y: 272 },
  ...NEXT_AT.map((at) => ({ at, x: 350, y: BAR_Y })), { at: T.post, x: 350, y: BAR_Y },
];
const Taps: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAPS.map((p, i) => {
      const d = t - p.at;
      if (d < -0.12 || d > 0.4) return null;
      const pre = d < 0;
      const r = pre ? 30 : 30 + 56 * easeOut(clamp01(d / 0.4));
      const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.4);
      return (
        <div key={i} style={{ position: "absolute", left: p.x * K, top: p.y * K, width: 0, height: 0, zIndex: 40 }}>
          <div style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: "5px solid #fff", opacity: o * 0.9, boxShadow: "0 0 30px #0008" }} />
          {!pre && d < 0.14 ? <div style={{ position: "absolute", left: -26, top: -26, width: 52, height: 52, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
        </div>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ cornice BOFU */
const SeriesTag: React.FC<{ t: number; at: number; o?: number }> = ({ t, at, o = 1 }) => {
  const p = backOut(prog(t, at, 0.3), 1.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, height: 84, display: "flex", justifyContent: "center", zIndex: 30, opacity: o, transform: `translateX(${(1 - p) * -700}px)` }}>
      <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", padding: "0 28px" }}>
        <span className="fs-head" style={{ fontSize: 50 }}>Squad Drop</span>
      </div>
    </div>
  );
};

const Grain: React.FC<{ o?: number }> = ({ o = 0.3 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 46 }} />
);

const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number; color?: string }> = ({ t, at, max, d = 0.25, color = "#fff" }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, zIndex: 45, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

/* Testo cinetico in una colonna centrata nel frame (x 90..990) */
const Line: React.FC<{ t: number; at: number; top: number; size: number; children: React.ReactNode; from?: "up" | "zoom"; color?: string }> = ({ t, at, top, size, children, from = "up", color = "var(--fg)" }) => {
  if (t < at) return null;
  const p = siteEase(prog(t, at, 0.22));
  const tr = from === "zoom" ? `scale(${1.6 - 0.6 * backOut(prog(t, at, 0.24), 1.2)})` : `translateY(${(1 - p) * 70}px)`;
  return (
    <div className="fs-head" style={{ position: "absolute", left: 90, width: 900, top, fontSize: size, lineHeight: 0.92, textAlign: "center", color,
      opacity: Math.min(1, p * 1.6), transform: tr, zIndex: 20, whiteSpace: "nowrap" }}>{children}</div>
  );
};

/* Cronometro: grande al centro nell'aggancio, poi vola nell'HUD in alto a destra; verde alla pubblicazione */
const Stopwatch: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.need) return null;
  const secs = Math.min(27, Math.floor(27 * prog(t, T.need, DROP - T.need)));
  const posted = t >= DROP;
  const inP = backOut(prog(t, T.need, 0.3), 1.5);
  const fly = siteEase(prog(t, T.cut - 0.05, 0.4));
  // posizione del bordo destro / centro verticale
  const big = { x: 540, y: 1330, k: 1.9 };
  const hud = { x: PX + VW * K + BZ, y: 293, k: 1 };
  const x = lerp(big.x, hud.x, fly), y = lerp(big.y, hud.y, fly), k = lerp(big.k, hud.k, fly);
  const ax = lerp(50, 100, fly); // ancoraggio: centro nell'aggancio, bordo destro (allineato al telefono) nell'HUD
  const out = prog(t, T.stays - 0.35, 0.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 32, opacity: (t < T.cut ? Math.min(1, inP) : 1) * (1 - out),
      transform: `translate(-${ax}%, -50%) scale(${k * (0.6 + 0.4 * inP) * (1 + 0.12 * hit(t, DROP, 0.35))})`, transformOrigin: `${ax}% 50%` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 100, padding: "0 30px",
        background: posted ? "var(--green)" : "var(--grain), var(--sel-grad)", borderBottom: `6px solid ${posted ? "var(--accepted-fg)" : "var(--red-hi)"}` }}>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={posted ? "var(--accepted-fg)" : "#fff"} strokeWidth="2.4" strokeLinecap="square">
          <circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2" /><path d="M9 2h6" />
        </svg>
        <span className="fs-head" style={{ fontSize: 76, color: posted ? "var(--accepted-fg)" : "var(--fg)", fontVariantNumeric: "tabular-nums" }}>00:{String(secs).padStart(2, "0")}</span>
      </div>
    </div>
  );
};

/* Etichetta del passo, in alto a sinistra nell'HUD */
const StepChip: React.FC<{ t: number; step: number }> = ({ t, step }) => {
  if (t < T.cut || t >= DROP) return null;
  const p = backOut(prog(t, STEP_AT[step], 0.28), 1.5);
  return (
    <div style={{ position: "absolute", left: PX - BZ, top: 243, height: 100, display: "flex", zIndex: 31 }}>
      <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 24px" }}>
        <span className="fs-head" style={{ fontSize: 60, color: "var(--red-hi)" }}>{step + 1}/6</span>
      </div>
      <div style={{ overflow: "hidden", display: "flex" }}>
        <div key={step} style={{ background: "var(--fg)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", padding: "0 26px",
          transform: `translateY(${(1 - p) * 100}px)` }}>
          <span className="fs-head" style={{ fontSize: 60, color: "var(--plate-fg)" }}>{STEP_NAME[step]}</span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ bacheca */
const BOARD = [{ ...MY_LOBBY, secondsLeft: 600 }, LOBBIES[0], LOBBIES[2], LOBBIES[1], LOBBIES[3], LOBBIES[4], LOBBIES[5], LOBBIES[6], LOBBIES[7]];
const PITCH = 295;
const BOARD_SCROLL = 352;

/* ------------------------------------------------------------------ composizione verticale */
export const E03: React.FC = () => {
  const t = useTime();

  /* modulo */
  const step = Math.max(0, lastOf(t, STEP_AT));
  const since = t - STEP_AT[step];
  const wiz: WizardState = {
    step,
    slots: t >= T.slot ? 1 : 0,
    platform: t >= T.pc ? "pc" : undefined,
    ranks: (["oro", "platino", "smeraldo"] as const).filter((_, i) => t >= T.ranks[i]),
    how: T.how.filter((a) => t >= a).length,
    access: t >= T.open ? "aperta" : undefined,
    code: CODE.slice(0, T.type.filter((a) => t >= a).length),
    contentX: step > 0 ? 24 * (1 - siteEase(clamp01(since / 0.3))) : 0,
    contentOpacity: step > 0 ? clamp01(since / 0.2) : 1,
  };
  const barPress = Math.max(...NEXT_AT.map((a) => hit(t, a, 0.14)), hit(t, T.post, 0.14));

  /* telefono: entra dal basso al taglio, spinta sui cambi di passo, esce prima di "No reposting" */
  const phoneIn = siteEase(prog(t, T.cut - 0.12, 0.42));
  const pulse = Math.max(...STEP_AT.slice(1).map((a) => hit(t, a, 0.2)));
  const landSlow = t >= DROP ? siteEase(prog(t, DROP, 0.9)) : 0;
  const phoneOut = easeIn(prog(t, T.stays - 0.18, 0.3));
  const sh = shake(t, 16 * hit(t, T.land, 0.35) + 5 * hit(t, T.post, 0.2));
  const phoneY = (1 - phoneIn) * 1500 + phoneOut * 1500 + sh.y;
  const phoneK = (1 + 0.012 * pulse) * (1 + 0.035 * (landSlow - hit(t, T.land, 0.5) * 0.5));
  const phoneRot = (1 - phoneIn) * 8;

  /* atterraggio della lobby: cade dall'alto al rallentatore, le altre scivolano giù */
  const land = t < DROP ? 0 : easeOut(prog(t, DROP + 0.05, T.land - DROP - 0.05));

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />

      {/* sfondo facility con gradiente rosso */}
      <AbsoluteFill style={{ transform: `scale(${1.14 - 0.06 * prog(t, 0, E03_SECONDS)})` }}><FacilityBg /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 100%, #ff443233, transparent 70%), linear-gradient(180deg, #0a0c10cc, #0a0c1055 40%, #0a0c10cc)" }} />

      {/* ---------- 1 · aggancio ---------- */}
      {t < T.cut + 0.3 ? (
        <AbsoluteFill style={{ opacity: 1 - prog(t, T.cut - 0.05, 0.2), transform: `translateY(${-160 * easeIn(prog(t, T.cut - 0.1, 0.3))}px)` }}>
          <Line t={t} at={T.need} top={520} size={170}>Need a 5th?</Line>
          <Line t={t} at={T.once} top={715} size={190} from="zoom" color="var(--red-hi)">Post once.</Line>
          <Line t={t} at={T.secs} top={950} size={150}>30 seconds.</Line>
        </AbsoluteFill>
      ) : null}

      {/* ---------- 2 · il modulo nel telefono, 3 · la bacheca ---------- */}
      {t >= T.cut - 0.12 && t < T.stays + 0.2 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${phoneY}px) rotate(${phoneRot}deg) scale(${phoneK})`, transformOrigin: "540px 900px" }}>
          <Phone>
            {t < DROP ? (
              <PhoneSite page="post" bottom={<WizardBar slots={1} last={step === 5} press={barPress} />}>
                <Wizard s={wiz} />
              </PhoneSite>
            ) : (
              <PhoneSite page="board" scroll={BOARD_SCROLL}>
                <Board lobbies={BOARD} renderCard={(l, i) => (
                  <LobbyCard key={l.id} l={l} isNew={i === 0} secondsLeft={l.secondsLeft - Math.max(0, t - DROP)}
                    style={i === 0
                      ? { transform: `translateY(${-(1 - land) * 420}px) scale(${lerp(1.12, 1, land)})`, opacity: clamp01(land * 2.5), zIndex: 3, position: "relative",
                          outline: `3px solid var(--red-hi)`, boxShadow: `0 0 ${30 + 40 * hit(t, T.land, 0.6)}px #ff443288` }
                      : { transform: `translateY(${-(1 - land) * PITCH}px)` }} />
                )} />
              </PhoneSite>
            )}
            {t < DROP ? <Taps t={t} /> : null}
          </Phone>
        </AbsoluteFill>
      ) : null}

      <StepChip t={t} step={step} />

      {/* timbro "Posted once." */}
      {t >= T.stamp && t < T.stays ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1170, display: "flex", justifyContent: "center", zIndex: 33,
          opacity: 1 - prog(t, T.stays - 0.2, 0.15) }}>
          <div style={{ transform: `rotate(-4deg) scale(${lerp(1.7, 1, backOut(prog(t, T.stamp, 0.22), 1.3))})`, opacity: prog(t, T.stamp, 0.08),
            background: "var(--green)", borderBottom: "10px solid var(--accepted-fg)", padding: "16px 46px", boxShadow: "0 20px 60px #000a" }}>
            <span className="fs-head" style={{ fontSize: 130, color: "var(--accepted-fg)" }}>Posted once.</span>
          </div>
        </div>
      ) : null}

      {/* ---------- 4 · "No reposting. It stays on the board." ---------- */}
      {t >= T.stays - 0.05 && t < T.cta + 0.3 ? <Stays t={t} /> : null}

      {/* ---------- 5 · CTA ---------- */}
      {t >= T.cta ? <Cta t={t} /> : null}

      <Stopwatch t={t} />
      {t < T.cut ? <SeriesTag t={t} at={0.12} o={1 - prog(t, T.cut - 0.2, 0.15)} /> : null}

      <FlashAt t={t} at={T.once} max={0.25} color="var(--red-hi)" />
      <FlashAt t={t} at={DROP} max={0.6} d={0.3} />
      <FlashAt t={t} at={T.fill} max={0.3} color="var(--green)" />
      <FlashAt t={t} at={T.logo5} max={0.45} color="var(--red-hi)" />
      <Grain />
      <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.25)), zIndex: 50, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4 · resta in bacheca */
const Stays: React.FC<{ t: number }> = ({ t }) => {
  const s = T.stays;
  const out = easeIn(prog(t, T.cta - 0.05, 0.3));
  const cardIn = siteEase(prog(t, s + 0.1, 0.4));
  const filled = t >= T.fill;
  const fillK = backOut(prog(t, T.fill, 0.3), 2);
  const sh = shake(t, 10 * hit(t, T.fill, 0.3));
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <AbsoluteFill style={{ background: "#0a0c10b0", opacity: prog(t, s - 0.05, 0.2) }} />
      <Line t={t} at={s} top={262} size={120} from="zoom" color="var(--red-hi)">No reposting.</Line>
      <Line t={t} at={T.stays2} top={430} size={112}>It stays on<br />the board.</Line>

      {/* la card vera della bacheca, col suo timer che scorre */}
      <div className="fs-site" style={{ position: "absolute", left: 540, top: 740, width: 440, padding: 0, background: "none", display: "block", minHeight: 0,
        transform: `translateX(-50%) scale(${1.9}) translateY(${(1 - cardIn) * 120}px)`, transformOrigin: "top center", opacity: cardIn }}>
        <LobbyCard l={MY_LOBBY} isNew secondsLeft={600 - Math.max(0, t - DROP)}
          style={{ outline: `2px solid ${filled ? "var(--green)" : "var(--red-hi)"}`, boxShadow: `0 0 ${20 + 50 * hit(t, T.fill, 0.6)}px ${filled ? "#3ddc8488" : "#ff443266"}` }} />
      </div>

      {/* 4/5 → 5/5: la squadra si completa (grafica, stile delle celle slot del sito) */}
      {t >= T.stays2 ? <SquadMeter t={t} filled={filled} fillK={fillK} /> : null}
    </AbsoluteFill>
  );
};

const SquadMeter: React.FC<{ t: number; filled: boolean; fillK: number }> = ({ t, filled, fillK }) => {
  const inP = siteEase(prog(t, T.stays2 + 0.1, 0.3));
  const C = 100, G = 14;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 1300, display: "flex", justifyContent: "center", alignItems: "center", gap: 40,
      opacity: inP, transform: `translateY(${(1 - inP) * 50}px)` }}>
      <div style={{ display: "flex", gap: G }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const last = i === 4;
          const on = !last || filled;
          const k = last && filled ? fillK : 1;
          return (
            <div key={i} style={{ width: C, height: C, display: "grid", placeItems: "center", position: "relative",
              background: on ? (last ? "var(--green)" : "var(--fg)") : "transparent",
              border: on ? "none" : "5px dashed var(--red-hi)", borderBottom: on ? `8px solid ${last ? "var(--accepted-fg)" : "#9aa3ad"}` : undefined,
              transform: `scale(${last && filled ? 0.7 + 0.3 * k : 1})`, boxShadow: last && filled ? `0 0 ${60 * hit(t, T.fill, 0.7) + 10}px #3ddc84aa` : undefined }}>
              {on ? (
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={last ? "var(--accepted-fg)" : "#1a1d22"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
      <span className="fs-head" style={{ fontSize: 100, color: filled ? "var(--green)" : "var(--fg)", display: "inline-block", width: 160,
        transform: `scale(${filled ? 0.8 + 0.2 * fillK : 1})` }}>{filled ? "5/5" : "4/5"}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ 5 · CTA fissa del BOFU */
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
