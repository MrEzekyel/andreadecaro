import React from "react";
import { AbsoluteFill } from "remotion";
import { BrandSymbol, FacilityBg, IntroBg } from "../components/ui";
import { backOut, clamp01, easeOut, hit, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { Flash, Kinetic } from "../shared";
import { SiteScreen, WizardBar } from "../site/Site";
import { Published, Wizard, WizardState } from "../site/Views";
import { MY_LOBBY } from "../site/data";

/* Prove di identità visiva (5 s ciascuna) per i tre funnel.
   Base comune: token di fivestack.eu (stile R6: angoli vivi, Barlow Condensed maiuscolo, grana, bordo inferiore pieno).
   TOFU = allarme rosso su nero, MOFU = lavagna blu con accento giallo, BOFU = interfaccia vera del sito. */

/* ------------------------------------------------------------------ pezzi comuni */
type Accent = "red" | "yellow" | "white";

const SeriesTag: React.FC<{ t: number; at: number; label: string; num?: string; accent: Accent }> = ({ t, at, label, num, accent }) => {
  const p = backOut(prog(t, at, 0.3), 1.4);
  const red = accent === "red";
  const bg = red ? "var(--grain), var(--sel-grad)" : accent === "yellow" ? "var(--yellow)" : "var(--fg)";
  const line = red ? "var(--red-hi)" : accent === "yellow" ? "var(--warn)" : "var(--info)";
  const ink = red ? "var(--fg)" : "var(--notice-fg)";
  const numInk = red ? "var(--red-hi)" : accent === "yellow" ? "var(--yellow)" : "var(--info)";
  return (
    <div style={{ position: "absolute", left: 60, top: 90, display: "flex", alignItems: "stretch", height: 84, zIndex: 30,
      transform: `translateX(${(1 - p) * -700}px)` }}>
      <div style={{ background: bg, borderBottom: `6px solid ${line}`,
        display: "flex", alignItems: "center", padding: "0 28px" }}>
        <span className="fs-head" style={{ fontSize: 50, color: ink }}>{label}</span>
      </div>
      {num ? (
        <div style={{ background: "var(--bar)", borderBottom: "6px solid var(--line-2)", display: "flex", alignItems: "center", padding: "0 24px" }}>
          <span className="fs-head" style={{ fontSize: 50, color: numInk }}>{num}</span>
        </div>
      ) : null}
    </div>
  );
};

/* Angolari da mirino ai quattro angoli (HUD) */
const HudCorners: React.FC<{ inset?: number; color?: string; o?: number }> = ({ inset = 40, color = "#ffffff55", o = 1 }) => {
  const L = 70, W = 5;
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, opacity: o, ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
      {c({ left: inset, top: inset, borderLeft: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ right: inset, top: inset, borderRight: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ left: inset, bottom: inset, borderLeft: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
      {c({ right: inset, bottom: inset, borderRight: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ o?: number }> = ({ o = 0.55 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
);

const BrandFoot: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: o, zIndex: 30 }}>
    <BrandSymbol size={46} fill5={0.45} />
    <span className="fs-head" style={{ fontSize: 44 }}>Five Stack</span>
  </div>
);

const FadeIn: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.25)), pointerEvents: "none", zIndex: 50 }} />
);

/* ================================================================== TOFU */
const NAMES = ["nightowl", "zeroping", "kraken77", "vex", "m4rco", "deadzone", "lowkey", "byte", "hollow", "spinx", "tilted", "nova", "pixel", "drift", "ghostkey", "r3d"];
const LINES = ["LF2 champ only", "need 1 gold eu", "cerco 1 ps5 ita", "anyone??", "+1", "dm me", "LF1 plat no mic ok", "LFG ranked NA", "who's on",
  "need diamond entry", "add me", "LF3 chill", "1 more emerald", "inv pls", "still need 1?", "LF1 crossplay", "busco 1 plata", "suche 2 gold", "LF1 NOW", "ranked?"];

type Msg = { at: number; name: string; text: string; me?: boolean; time: string };
const ME_AT = 1.5;
const FLOOD_START = 2.05, FLOOD_END = 3.9;
const MSGS: Msg[] = (() => {
  const out: Msg[] = [
    { at: 1.3, name: "kraken77", text: "LF1 gold eu", time: "21:03" },
    { at: 1.3, name: "nova", text: "anyone on?", time: "21:03" },
    { at: 1.3, name: "byte", text: "LF2 ranked", time: "21:04" },
    { at: ME_AT, name: "YOU", text: "LF1 ranked · Plat · EU · mic · code in DM", me: true, time: "21:04" },
  ];
  let a = FLOOD_START, k = 0;
  while (a < FLOOD_END) {
    out.push({ at: a, name: NAMES[k % NAMES.length], text: LINES[(k * 7) % LINES.length], time: "21:04" });
    const x = (a - FLOOD_START) / (FLOOD_END - FLOOD_START);
    a += lerp(0.22, 0.035, Math.pow(x, 0.7));
    k++;
  }
  return out;
})();
const ROW_H = 168;
const LIST_BOTTOM = 1640;

const ChatRow: React.FC<{ m: Msg; y: number; o: number }> = ({ m, y, o }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, height: ROW_H - 14, opacity: o, display: "flex", gap: 24, alignItems: "center",
    padding: "0 28px", background: m.me ? "var(--fg)" : "#ffffff08",
    border: `2px solid ${m.me ? "var(--fg)" : "#ffffff2e"}`, borderLeft: m.me ? "12px solid var(--info)" : "2px solid #ffffff2e" }}>
    <div style={{ width: 92, height: 92, flexShrink: 0, border: `3px solid ${m.me ? "var(--plate-fg)" : "#ffffff55"}`, display: "grid", placeItems: "center" }}>
      <span className="fs-head" style={{ fontSize: 52, color: m.me ? "var(--plate-fg)" : "var(--fg)" }}>{m.name[0]}</span>
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
        <span className="fs-head" style={{ fontSize: 42, color: m.me ? "var(--plate-fg)" : "var(--muted)" }}>{m.name}</span>
        <span style={{ font: "600 26px var(--ui)", color: m.me ? "var(--status)" : "var(--muted)" }}>{m.time}</span>
      </div>
      <div style={{ font: `700 ${m.me ? 36 : 40}px/1.2 var(--ui)`, color: m.me ? "var(--plate-fg)" : "var(--fg)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.text}</div>
    </div>
  </div>
);

const CamBg: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, #1a2230 0%, #0b0e14 70%, #050608 100%)" }} />
);
const Scanlines: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35, opacity: 0.55,
    background: `repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)`, backgroundPosition: `0 ${(t * 60) % 6}px` }} />
);
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const CamHud: React.FC<{ t: number }> = ({ t }) => {
  const sec = 7 + Math.floor(t);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 160, display: "flex", justifyContent: "space-between", zIndex: 30 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--red-hi)", opacity: Math.sin(t * 6) > 0 ? 1 : 0.2 }} />
        <span className="fs-head" style={{ fontSize: 44 }}>Rec · Cam 04</span>
      </span>
      <span className="fs-head" style={{ fontSize: 44, color: "var(--info)" }}>21:04:{String(sec).padStart(2, "0")}</span>
    </div>
  );
};

export const IdTofu: React.FC = () => {
  const t = useTime();
  const BURY = 3.95;
  const chatOn = t >= 1.25;
  const frozen = Math.min(t, BURY);
  // ogni messaggio arrivato dopo spinge in su quelli prima
  const arrived = (j: number) => siteEase(prog(frozen, MSGS[j].at, 0.09));
  const ys = MSGS.map((_, i) => {
    let up = 0;
    for (let j = i + 1; j < MSGS.length; j++) up += arrived(j);
    return LIST_BOTTOM - ROW_H - up * ROW_H + (1 - arrived(i)) * 60;
  });
  const rate = MSGS.filter((m) => m.at <= frozen && m.at > frozen - 0.25).length; // messaggi negli ultimi 0.25 s
  const blur = t < BURY ? Math.min(7, Math.max(0, rate - 2) * 1.1) : 0;
  const count = Math.round(1000 * easeOut(prog(t, FLOOD_START, FLOOD_END - FLOOD_START)));
  const dim = 1 - 0.82 * siteEase(prog(t, BURY, 0.2));
  const sh = shake(t, 26 * hit(t, BURY, 0.45));

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <CamBg />
      {/* aggancio */}
      {t < 1.3 ? (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 36, opacity: 1 - prog(t, 1.15, 0.15) }}>
          <Kinetic t={t} at={0.12} text={<>You posted<br />your <span style={{ color: "var(--info)" }}>LFG.</span></>} size={190} style={{ textShadow: rgb(3 + 10 * hit(t, 0.12, 0.3)) }} />
          <div style={{ font: "700 58px var(--ui)", color: "var(--muted)", opacity: prog(t, 0.6, 0.15) }}>3 seconds later:</div>
        </AbsoluteFill>
      ) : null}

      {chatOn ? (
        <AbsoluteFill style={{ opacity: dim, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
          {/* canale */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, clipPath: "inset(350px 0 0 0)", filter: blur ? `blur(${blur}px)` : undefined }}>
            {MSGS.map((m, i) => (t >= m.at && ys[i] > 120 ? <ChatRow key={i} m={m} y={ys[i]} o={clamp01(prog(frozen, m.at, 0.06))} /> : null))}
          </div>
          {/* barra del canale */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 230, height: 120, background: "#0b0e14e6", borderBottom: "3px solid #ffffff40",
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 60px", zIndex: 10 }}>
            <span className="fs-head" style={{ fontSize: 56 }}><span style={{ color: "var(--muted)" }}># </span>lfg-ranked</span>
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="fs-head" style={{ fontSize: 52, color: "var(--info)" }}>{count.toLocaleString("en-US")} msgs/min</span>
            </span>
          </div>
          {/* sfumatura in basso */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 280, background: "linear-gradient(0deg, #0a0c10, transparent)", zIndex: 5 }} />
        </AbsoluteFill>
      ) : null}

      {/* sepolto */}
      {t >= BURY ? (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 50 }}>
          <div style={{ transform: `translate(${sh.x * 0.6}px, ${sh.y * 0.6}px)` }}>
            <Kinetic t={t} at={BURY} from="zoom" text="Buried." size={300} style={{ textShadow: rgb(6 + 26 * hit(t, BURY, 0.5)) }} />
          </div>
          <div style={{ transform: `rotate(-6deg) scale(${lerp(1.6, 1, backOut(prog(t, BURY + 0.25, 0.22), 1.3))})`, opacity: prog(t, BURY + 0.25, 0.08),
            border: "8px solid var(--info)", padding: "14px 40px" }}>
            <span className="fs-head" style={{ fontSize: 96, color: "var(--info)" }}>Seen by: 0</span>
          </div>
        </AbsoluteFill>
      ) : null}
      <Flash t={t} at={BURY} d={0.25} max={0.45} color="#fff" />

      <SeriesTag t={t} at={1.3} label="LFG Struggles" num="#01" accent="white" />
      <HudCorners color="#ffffff66" />
      <CamHud t={t} />
      <Scanlines t={t} />
      <BrandFoot o={prog(t, BURY + 0.4, 0.2)} />
      <Grain />
      <FadeIn t={t} />
    </AbsoluteFill>
  );
};

/* ================================================================== MOFU */
const SchoolBg: React.FC = () => (
  <AbsoluteFill>
    <FacilityBg />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c1099, #0a0c1033 45%, #0a0c10b3)" }} />
  </AbsoluteFill>
);
const AlertGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
  </svg>
);

const Mark: React.FC<{ t: number; at: number; ok: boolean }> = ({ t, at, ok }) => {
  const p = prog(t, at, 0.22);
  const k = backOut(prog(t, at, 0.25), 2);
  return (
    <div style={{ width: 270, height: 170, display: "grid", placeItems: "center", background: ok ? "var(--yellow)" : "var(--row)",
      border: `2px solid ${ok ? "var(--yellow)" : "var(--line-2)"}`, borderBottom: `8px solid ${ok ? "var(--warn)" : "var(--line)"}`,
      opacity: t < at ? 0.25 : 1, transform: `scale(${t < at ? 1 : 0.9 + 0.1 * k})` }}>
      {t >= at ? (
        <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke={ok ? "var(--notice-fg)" : "var(--red-hi)"} strokeWidth="3.2" strokeLinecap="square">
          {ok ? <path d="M4 12.5l5 5L20 6.5" strokeDasharray="30" strokeDashoffset={30 * (1 - siteEase(p))} />
            : <><path d="M6 6l12 12" strokeDasharray="18" strokeDashoffset={18 * (1 - siteEase(clamp01(p * 2)))} />
                <path d="M18 6L6 18" strokeDasharray="18" strokeDashoffset={18 * (1 - siteEase(clamp01(p * 2 - 1)))} /></>}
        </svg>
      ) : null}
    </div>
  );
};

const Row: React.FC<{ t: number; at: number; label: string; marks: [boolean, boolean, boolean]; top: number }> = ({ t, at, label, marks, top }) => {
  if (t < at) return null;
  const chars = Math.round(label.length * prog(t, at, 0.3));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18, background: "var(--yellow)", color: "var(--notice-fg)", padding: "18px 26px",
        transform: `scaleX(${siteEase(prog(t, at, 0.18))})`, transformOrigin: "left center" }}>
        <AlertGlyph size={54} />
        <span className="fs-head" style={{ fontSize: 60, color: "var(--notice-fg)" }}>{label.slice(0, chars)}&nbsp;</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {marks.map((ok, i) => <Mark key={i} t={t} at={at + 0.45 + i * 0.3} ok={ok} />)}
      </div>
    </div>
  );
};

export const IdMofu: React.FC = () => {
  const t = useTime();
  const up = siteEase(prog(t, 1.15, 0.35));
  const push = 1 + 0.03 * prog(t, 1.2, 3.8);
  const cols = ["Discord", "Telegram", "Five Stack"];
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <SchoolBg />
        {/* titolo: centrato, poi sale */}
        <div style={{ position: "absolute", left: 0, right: 0, top: lerp(700, 250, up), transform: `scale(${lerp(1, 0.62, up)})`, transformOrigin: "top center" }}>
          <Kinetic t={t} at={0.12} text={<>3 places to<br />find a <span style={{ color: "var(--yellow)" }}>5th.</span></>} size={170} />
          <div style={{ textAlign: "center", marginTop: 30, font: "700 60px var(--ui)", color: "var(--text-soft)", opacity: prog(t, 0.6, 0.15) }}>Scored honestly.</div>
        </div>
        {/* intestazione delle colonne */}
        {t >= 1.3 ? (
          <div style={{ position: "absolute", left: 90, right: 90, top: 640, display: "flex", justifyContent: "space-between" }}>
            {cols.map((c, i) => {
              const p = siteEase(prog(t, 1.3 + i * 0.1, 0.3));
              const fs = i === 2;
              return (
                <div key={c} style={{ width: 270, height: 100, display: "grid", placeItems: "center", background: "var(--head)", border: "1px solid var(--line-2)",
                  borderBottom: `6px solid ${fs ? "var(--yellow)" : "var(--line)"}`, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
                  <span className="fs-head" style={{ fontSize: 50, color: fs ? "var(--yellow)" : "var(--fg)" }}>{c}</span>
                </div>
              );
            })}
          </div>
        ) : null}
        <Row t={t} at={1.75} top={800} label="Your post stays visible" marks={[false, false, true]} />
        <Row t={t} at={3.15} top={1160} label="No reposting every 30 s" marks={[false, false, true]} />
      </AbsoluteFill>
      <SeriesTag t={t} at={1.2} label="Stack School" num="01" accent="yellow" />
      <BrandFoot o={0.85 * prog(t, 1.3, 0.3)} />
      <Grain o={0.4} />
      <FadeIn t={t} />
    </AbsoluteFill>
  );
};

/* ================================================================== BOFU */
const S_AT = [1.2, 1.62, 2.02, 2.46, 2.9, 3.3]; // ingresso di ogni passo
const POST_AT = 3.78;
const TAPS: { at: number; x: number; y: number }[] = [
  { at: 1.36, x: 140, y: 280 }, { at: 1.78, x: 140, y: 280 },
  { at: 2.12, x: 462, y: 316 }, { at: 2.2, x: 77, y: 414 }, { at: 2.28, x: 206, y: 414 },
  { at: 2.56, x: 140, y: 259 }, { at: 2.64, x: 140, y: 367 }, { at: 2.72, x: 140, y: 515 },
  { at: 3.02, x: 270, y: 268 }, { at: 3.36, x: 270, y: 272 },
  ...S_AT.slice(1).map((a) => ({ at: a - 0.06, x: 350, y: 921 })), { at: POST_AT, x: 350, y: 921 },
];

const Taps: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAPS.map((p, i) => {
      const d = t - p.at;
      if (d < -0.1 || d > 0.35) return null;
      const r = d < 0 ? 30 : 30 + 60 * easeOut(clamp01(d / 0.35));
      const o = d < 0 ? 1 - Math.abs(d) / 0.1 : 1 - clamp01(d / 0.35);
      return <div key={i} style={{ position: "absolute", left: p.x * 2 - r, top: p.y * 2 - r, width: r * 2, height: r * 2, borderRadius: "50%",
        border: "5px solid #fff", opacity: o * 0.9, boxShadow: "0 0 30px #0008" }} />;
    })}
  </>
);

export const IdBofu: React.FC = () => {
  const t = useTime();
  const step = Math.max(0, S_AT.filter((a) => t >= a).length - 1);
  const since = t - S_AT[step];
  const wiz: WizardState = {
    step,
    slots: t >= 1.36 ? 1 : 0,
    platform: t >= 1.78 ? "pc" : undefined,
    ranks: (["oro", "platino", "smeraldo"] as const).filter((_, i) => t >= 2.12 + i * 0.08),
    how: [2.56, 2.64, 2.72].filter((a) => t >= a).length,
    access: t >= 3.02 ? "aperta" : undefined,
    code: "K7Q2XP".slice(0, [3.4, 3.44, 3.48, 3.52, 3.56, 3.6].filter((a) => t >= a).length),
    contentX: step > 0 ? 24 * (1 - siteEase(clamp01(since / 0.25))) : 0,
    contentOpacity: step > 0 ? clamp01(since / 0.15) : 1,
  };
  const press = Math.max(...TAPS.filter((p) => p.y === 921).map((p) => hit(t, p.at, 0.14)));
  const posted = t >= POST_AT + 0.05;
  const secs = Math.round(27 * prog(t, 1.2, POST_AT - 1.2));
  const zoom = 1;
  const sh = shake(t, 14 * hit(t, POST_AT, 0.3));

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      {t < 1.25 ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ transform: `scale(${1.15 - 0.05 * prog(t, 0, 1.25)})` }}><FacilityBg /></AbsoluteFill>
          <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 20, opacity: 1 - prog(t, 1.1, 0.15) }}>
            <Kinetic t={t} at={0.12} text="Need a 5th?" size={200} />
            <Kinetic t={t} at={0.55} from="zoom" red text="Post once." size={230} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${zoom})` }}>
          {!posted ? (
            <SiteScreen page="post" bottom={<WizardBar slots={1} last={step === 5} press={press} />}><Wizard s={wiz} /></SiteScreen>
          ) : (
            <SiteScreen page="post"><Published l={MY_LOBBY} secondsLeft={600 - Math.max(0, t - POST_AT - 0.3)} /></SiteScreen>
          )}
          <Taps t={t} />
        </AbsoluteFill>
      )}
      <Flash t={t} at={POST_AT + 0.05} d={0.25} max={0.55} color="#fff" />

      {/* cronometro */}
      {t >= 1.2 ? (
        <div style={{ position: "absolute", right: 0, top: 0, height: 112, display: "flex", alignItems: "stretch", zIndex: 30,
          transform: `translateY(${(1 - backOut(prog(t, 1.2, 0.25), 1.5)) * -112}px)` }}>
          <div style={{ background: posted ? "var(--green)" : "var(--grain), var(--sel-grad)", borderBottom: `6px solid ${posted ? "var(--accepted-fg)" : "var(--red-hi)"}`,
            display: "flex", alignItems: "center", padding: "0 34px", transform: `scale(${1 + 0.1 * hit(t, POST_AT + 0.05, 0.3)})` }}>
            <span className="fs-head" style={{ fontSize: 72, color: posted ? "var(--accepted-fg)" : "var(--fg)" }}>00:{String(secs).padStart(2, "0")}</span>
          </div>
        </div>
      ) : null}

      {/* timbro finale */}
      {posted ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center", zIndex: 30 }}>
          <div style={{ transform: `rotate(-4deg) scale(${lerp(1.7, 1, backOut(prog(t, POST_AT + 0.25, 0.22), 1.3))})`, opacity: prog(t, POST_AT + 0.25, 0.08),
            background: "var(--green)", borderBottom: "10px solid var(--accepted-fg)", padding: "16px 46px", boxShadow: "0 20px 60px #000a" }}>
            <span className="fs-head" style={{ fontSize: 120, color: "var(--accepted-fg)" }}>Posted once.</span>
          </div>
        </div>
      ) : null}

      {t < 1.25 ? <SeriesTag t={t} at={0.2} label="Squad Drop" accent="red" /> : null}
      <Grain o={0.3} />
      <FadeIn t={t} />
    </AbsoluteFill>
  );
};
