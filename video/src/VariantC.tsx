import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { FacilityBg } from "./components/ui";
import { A, B, backOut, clamp01, easeInOut, easeOut, hit, lastOf, lerp, prog, shake, siteEase, useTime } from "./lib/anim";
import { Flash, Kinetic, LogoOutro } from "./shared";
import { BoardBar, LobbyCard, SiteScreen, SquadPanel, WizardBar } from "./site/Site";
import { Board, Published, Wizard, WizardState } from "./site/Views";
import { LOBBIES, MY_LOBBY } from "./site/data";

/* VARIANTE C — "Process"
   Il processo reale sul sito, in layout mobile: pubblichi la richiesta (6 passi),
   la bacheca scorre, scegli una lobby e al drop compare il codice squadra. */

const DROP = A.drop;
const END = B[18];

/* ---- tempi del modulo (agganciati ai battiti e ai mezzi battiti) ---- */
const H = 0.3195; // mezzo battito
const STEP_AT = [0, B[0] + H, B[1] + H, B[2] + 0.48, B[3] + 0.48, B[4] + H]; // ingresso di ogni passo
const NEXT_AT = [B[0] + H - 0.02, B[1] + H - 0.02, B[2] + 0.46, B[3] + 0.46, B[4] + H - 0.02]; // tocchi su "Next"
const RANK_AT = [B[2], B[2] + 0.16, B[2] + 0.32];
const HOW_AT = [B[3], B[3] + 0.16, B[3] + 0.32];
const CODE = "K7Q2XP";
const TYPE_AT = (i: number) => B[5] - 0.2 + i * 0.1;
const POST_AT = B[6];
const BOARD_AT = B[7];
const STOP_AT = B[9];

/* ---- bacheca: ordine delle card e lobby scelta ---- */
const TARGET = LOBBIES.find((l) => l.id === "c")!; // "Late Rotate"
const BOARD_LIST = [{ ...MY_LOBBY, secondsLeft: 598 }, LOBBIES[0], LOBBIES[1], LOBBIES[3], LOBBIES[4], LOBBIES[5], TARGET, LOBBIES[6], LOBBIES[7]];
const TI = BOARD_LIST.indexOf(TARGET);
const CARD_TOP0 = 492; // y della prima card nel viewport 540x960
const PITCH = 295; // altezza card + spazio
const TARGET_TOP = CARD_TOP0 + TI * PITCH;
const SCROLL_END = TARGET_TOP - 300;
const SHOWCODE = { x: 320, y: TARGET_TOP - SCROLL_END + 254 }; // tasto "Show code" della lobby scelta
const COPY = { x: 470, y: SHOWCODE.y };

/* tocchi (coordinate del viewport 540x960) */
const TAPS: { at: number; x: number; y: number }[] = [
  { at: B[0], x: 140, y: 280 }, ...NEXT_AT.map((at) => ({ at, x: 350, y: 921 })),
  { at: B[1], x: 140, y: 280 },
  { at: RANK_AT[0], x: 462, y: 316 }, { at: RANK_AT[1], x: 77, y: 414 }, { at: RANK_AT[2], x: 206, y: 414 },
  { at: HOW_AT[0], x: 140, y: 259 }, { at: HOW_AT[1], x: 140, y: 367 }, { at: HOW_AT[2], x: 140, y: 515 },
  { at: B[4], x: 270, y: 268 }, { at: B[5] - 0.32, x: 270, y: 272 }, { at: POST_AT, x: 350, y: 921 },
  { at: A.pickup, x: SHOWCODE.x, y: SHOWCODE.y }, { at: B[11], x: COPY.x, y: COPY.y },
];

const Tap: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAPS.map((p, i) => {
      const d = t - p.at;
      if (d < -0.12 || d > 0.45) return null;
      const pre = d < 0; // il dito arriva
      const r = pre ? 34 : 34 + 70 * easeOut(clamp01(d / 0.45));
      const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.45);
      return (
        <div key={i} style={{ position: "absolute", left: p.x * 2, top: p.y * 2, width: 0, height: 0 }}>
          <div style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: "5px solid #fff", opacity: o * 0.9, boxShadow: "0 0 30px #0008" }} />
          {!pre && d < 0.15 ? <div style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
        </div>
      );
    })}
  </>
);

/* Badge del passo (copre i tasti EN/Account del sito) */
const StepBadge: React.FC<{ t: number }> = ({ t }) => {
  const steps = [{ at: 0.15, n: "01", w: "Post" }, { at: BOARD_AT, n: "02", w: "Find" }, { at: DROP, n: "03", w: "Join" }];
  const i = lastOf(t, steps.map((s) => s.at));
  if (i < 0 || t > B[12]) return null;
  const s = steps[i];
  const p = backOut(prog(t, s.at, 0.25), 1.6);
  return (
    <div style={{ position: "absolute", right: 0, top: 0, height: 112, display: "flex", alignItems: "stretch", zIndex: 20,
      transform: `translateY(${(1 - p) * -112}px)` }}>
      <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", gap: 18, padding: "0 34px" }}>
        <span className="fs-head" style={{ fontSize: 46, color: "#ffffffaa" }}>{s.n}</span>
        <span className="fs-head" style={{ fontSize: 64 }}>{s.w}</span>
      </div>
    </div>
  );
};

export const VariantC: React.FC = () => {
  const t = useTime();

  /* ---------- scena 1: modulo ---------- */
  const step = Math.max(0, lastOf(t, STEP_AT));
  const sinceStep = t - STEP_AT[step];
  const wiz: WizardState = {
    step,
    slots: t >= B[0] ? 1 : 0,
    platform: t >= B[1] ? "pc" : undefined,
    ranks: (["oro", "platino", "smeraldo"] as const).filter((_, i) => t >= RANK_AT[i]),
    how: HOW_AT.filter((a) => t >= a).length,
    access: t >= B[4] ? "aperta" : undefined,
    code: CODE.slice(0, Array.from({ length: 6 }, (_, i) => TYPE_AT(i)).filter((a) => t >= a).length),
    contentX: step > 0 ? 24 * (1 - siteEase(clamp01(sinceStep / 0.3))) : 0,
    contentOpacity: step > 0 ? clamp01(sinceStep / 0.2) : 1,
  };
  const barPress = Math.max(...NEXT_AT.map((a) => hit(t, a, 0.14)), hit(t, POST_AT, 0.14));

  /* ---------- scena 3: bacheca ---------- */
  const sp = prog(t, BOARD_AT + 0.1, STOP_AT - BOARD_AT - 0.1);
  const scrollE = sp < 1 ? easeInOut(sp) : 1;
  const settle = t > STOP_AT ? Math.sin((t - STOP_AT) * 22) * 10 * Math.max(0, 1 - (t - STOP_AT) / 0.25) : 0;
  const scroll = SCROLL_END * scrollE + settle;
  const vel = sp > 0 && sp < 1 ? Math.abs(easeInOut(Math.min(1, sp + 0.02)) - easeInOut(sp)) * SCROLL_END / 0.02 / 1200 : 0;
  const focus = clamp01(prog(t, STOP_AT, 0.15));
  const revealed = t >= DROP;
  const copied = t >= B[11];

  /* ---------- camera ---------- */
  // zoom sul codice al drop: punto di fuoco = targa del codice
  const plate = { x: 310 * 2, y: SHOWCODE.y * 2 };
  const zIn = siteEase(prog(t, DROP, 0.35));
  const zOut = siteEase(prog(t, B[12] - 0.25, 0.25));
  const zoom = t < DROP ? 1 + 0.08 * focus + 0.04 * hit(t, A.pickup, 0.3) : lerp(1, 1.22, zIn) * (1 + 0.05 * hit(t, B[11], 0.25)) - 0.22 * zOut;
  const fx = t < DROP ? 540 : lerp(540, 645, zIn) - 105 * zOut, fy = t < DROP ? lerp(960, plate.y, focus) : plate.y;
  const sh = shake(t, 22 * hit(t, DROP, 0.5) + 8 * hit(t, POST_AT, 0.25));
  const cam = `translate(${540 - fx * zoom + sh.x}px, ${960 - fy * zoom + sh.y}px) scale(${zoom})`;

  const inSite = t < B[12];
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music-cut.wav")} />

      {inSite ? (
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
          {t < POST_AT + 0.06 ? (
            <SiteScreen page="post" bottom={<WizardBar slots={1} last={step === 5} press={barPress} />}>
              <Wizard s={wiz} />
            </SiteScreen>
          ) : t < BOARD_AT ? (
            <SiteScreen page="post"><Published l={MY_LOBBY} secondsLeft={600 - Math.max(0, t - POST_AT - 0.4)} /></SiteScreen>
          ) : (
            <SiteScreen page="board" scroll={scroll} bottom={<BoardBar free={14} />}
              style={{ filter: vel > 0.3 ? `blur(${Math.min(6, vel * 2)}px)` : undefined }}>
              <Board lobbies={BOARD_LIST} renderCard={(l, i) => (
                <LobbyCard key={l.id} l={l} isNew={l.id === "me"}
                  secondsLeft={l.secondsLeft - Math.max(0, t - BOARD_AT)}
                  reveal={l.id === TARGET.id && revealed ? "code" : "button"} copied={l.id === TARGET.id && copied}
                  pressed={l.id === TARGET.id ? hit(t, A.pickup, 0.3) : 0}
                  codeStyle={l.id === TARGET.id ? { transform: `scale(${1 + 0.25 * hit(t, DROP, 0.35) + 0.1 * hit(t, B[11], 0.25)})`, transformOrigin: "center" } : undefined}
                  style={i === TI ? { outline: `${3 * focus}px solid var(--red-hi)`, boxShadow: `0 0 ${50 * focus}px #ff443266` } : { opacity: 1 - 0.6 * focus }} />
              )} />
            </SiteScreen>
          )}
          <Tap t={t} />
        </AbsoluteFill>
      ) : null}

      {/* pubblicazione: lampo */}
      <Flash t={t} at={POST_AT + 0.04} d={0.25} max={0.5} color="#fff" />
      {/* silenzio prima del drop: vignetta */}
      {t > STOP_AT && t < DROP ? <AbsoluteFill style={{ boxShadow: `inset 0 0 ${400 * focus}px #000c`, pointerEvents: "none" }} /> : null}
      <Flash t={t} at={DROP} d={0.4} max={0.9} />

      {inSite ? <StepBadge t={t} /> : null}

      {/* ---------- dopo il codice: la lobby si completa ---------- */}
      {t >= B[12] && t < B[14] ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ transform: "scale(1.1)" }}><FacilityBg /></AbsoluteFill>
          <div style={{ position: "absolute", top: 230, left: 0, right: 0 }}>
            {t < B[13]
              ? <Kinetic t={t} at={B[12]} text={<>Code <span className="fs-red">copied.</span></>} size={150} />
              : <Kinetic t={t} at={B[13]} from="zoom" text={<>Squad <span className="fs-red">complete.</span></>} size={150} />}
          </div>
          <div className="fs-site" style={{ position: "absolute", left: 540, top: 560, width: 420, padding: 0, background: "none", display: "block",
            transform: `translateX(-50%) scale(${2.1 * (1 + 0.05 * hit(t, B[13], 0.35))}) translateY(${(1 - siteEase(prog(t, B[12], 0.3))) * 60}px)`, transformOrigin: "top center" }}>
            <SquadPanel needed={1} joined={t >= B[13] ? 1 : 0} />
          </div>
          <Flash t={t} at={B[13]} d={0.3} max={0.5} />
        </AbsoluteFill>
      ) : null}

      {/* ---------- riepilogo a parole ---------- */}
      {t >= B[14] && t < END + 0.3 ? <Recap t={t} /> : null}

      <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.35)), pointerEvents: "none" }} />
      {t >= END ? <LogoOutro t={t} start={END} /> : null}
    </AbsoluteFill>
  );
};

const Recap: React.FC<{ t: number }> = ({ t }) => {
  const items = [
    { at: B[14], w: "Post.", s: "A 10-minute request" },
    { at: B[15], w: "Find.", s: "Filter by platform, rank, language" },
    { at: B[16], w: "Copy.", s: "One squad code" },
    { at: B[17], w: "Play.", s: "As a full five-stack", red: true },
  ];
  const i = lastOf(t, items.map((x) => x.at));
  const it = items[i];
  const out = clamp01(prog(t, END - 0.08, 0.2));
  return (
    <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: 0.4 }}><FacilityBg /></AbsoluteFill>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", gap: 22 }}>
          {items.map((x, k) => (
            <div key={k} style={{ width: 150, height: 14, background: k <= i ? "var(--red-hi)" : "#ffffff22" }} />
          ))}
        </div>
        <div key={i} style={{ transform: `scale(${1 + 0.08 * hit(t, it.at, 0.25)})` }}>
          <Kinetic t={t} at={it.at} from="zoom" text={it.w} size={330} red={it.red} />
        </div>
        <div style={{ font: "700 54px var(--ui)", color: "var(--text-soft)", opacity: prog(t, it.at + 0.08, 0.15), textAlign: "center" }}>{it.s}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
