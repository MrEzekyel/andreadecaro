/* Annuncio Demand Gen «R6 · Il quinto» (11 s), per la campagna "FiveStack - Natale 2026".
   Sostituisce E01 come annuncio: niente chat che scorre, solo il problema (siete in 4), il sito in azione
   (pubblichi la lobby, il quinto copia il codice ed entra) e la chiusura col logo.
   Testi in italiano; le etichette della card sono quelle del sito (web/src/lib/i18n/it.ts).
   Musica: Egzod & EMM «Game Over» (strumentale, NCS) da 74.622 s del brano, cioè partendo dal drop:
   energia piena dal primo fotogramma. Colpi di cassa misurati con librosa (banda < 150 Hz).
   Zone sicure di Shorts: testo importante tra y=220 e y=1500, niente a destra di x=940 che conti.
   Il primo fotogramma non è nero: è anche la miniatura dell'annuncio. */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { FacilityBg, FiveStackLogo, GroupIcon, IntroBg } from "../components/ui";
import { backOut, clamp01, easeIn, easeOut, hit, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { BrandSymbol, IMonitor, IUser, MainButton, Rank, RankIcon } from "../site/Site";

export const R6Q_SECONDS = 11;
const MUSIC_FROM = 74.622; // secondi del brano

/* colpi (secondi del video) */
export const R6Q = {
  hook: 0.27,  // colpo sul "Siete in 4." (già a schermo dal fotogramma 0)
  miss: 0.77,  // "Vi manca il quinto."
  post: 1.93,  // "Pubblica la lobby." la card atterra in bacheca
  show: 2.93,  // "Il quinto copia il codice." tocco su "Mostra codice"
  copy: 3.44,  // tocco su "Copia"
  join: 3.94,  // il quinto slot della card si riempie, 5/5
  full: 4.60,  // "Squadra completa."
  go: 5.60,    // "Si va in ranked."
  cta: 6.59,   // chiusura
  logo5: 7.26, // la 5a barra del logo si riempie
  line: 8.26,  // "Trova il quinto."
  url: 8.6,    // fivestack.eu
};
const T = R6Q;

/* ------------------------------------------------------------------ elementi comuni */
const Line: React.FC<{ t: number; at: number; top: number; size: number; children: React.ReactNode; from?: "up" | "zoom"; color?: string }> = ({ t, at, top, size, children, from = "up", color = "var(--fg)" }) => {
  if (t < at) return null;
  const p = siteEase(prog(t, at, 0.2));
  const tr = from === "zoom" ? `scale(${1.6 - 0.6 * backOut(prog(t, at, 0.22), 1.2)})` : `translateY(${(1 - p) * 70}px)`;
  return (
    <div className="fs-head" style={{ position: "absolute", left: 60, width: 960, top, fontSize: size, lineHeight: 0.92, textAlign: "center", color,
      opacity: Math.min(1, p * 1.6), transform: tr, zIndex: 20, whiteSpace: "nowrap" }}>{children}</div>
  );
};

const Flash: React.FC<{ t: number; at: number; max: number; d?: number; color?: string }> = ({ t, at, max, d = 0.25, color = "#fff" }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, zIndex: 45, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

/* cornice HUD tattica: angoli e linea di scansione */
const Hud: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const L = 80, W = 6, I = 48;
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  const scanY = 200 + ((t * 520) % 1400);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none", zIndex: 25 }}>
      {c({ left: I, top: 190, borderLeft: `${W}px solid #ffffff66`, borderTop: `${W}px solid #ffffff66` })}
      {c({ right: I, top: 190, borderRight: `${W}px solid #ffffff66`, borderTop: `${W}px solid #ffffff66` })}
      {c({ left: I, top: 1560, borderLeft: `${W}px solid #ffffff66`, borderBottom: `${W}px solid #ffffff66` })}
      {c({ right: I, top: 1560, borderRight: `${W}px solid #ffffff66`, borderBottom: `${W}px solid #ffffff66` })}
      <div style={{ position: "absolute", left: I, right: I, top: scanY, height: 2, background: "linear-gradient(90deg, transparent, #ff443266, transparent)" }} />
    </AbsoluteFill>
  );
};

/* etichetta in alto: "Ranked · 5 vs 5" */
const Tag: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const p = backOut(prog(t, 0, 0.25), 1.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, height: 96, display: "flex", justifyContent: "center", zIndex: 30, opacity: o,
      transform: `translateY(${(1 - p) * -40}px) scale(${1 + 0.06 * hit(t, T.hook, 0.25)})` }}>
      <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "6px solid var(--red-hi)", display: "flex", alignItems: "center", gap: 22, padding: "0 32px" }}>
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="square">
          <circle cx="12" cy="12" r="7" /><path d="M12 1v6M12 17v6M1 12h6M17 12h6" />
        </svg>
        <span className="fs-head" style={{ fontSize: 62 }}>Ranked · 5 vs 5</span>
      </div>
    </div>
  );
};

/* fila dei 5 ruoli: 4 pieni, il quinto (Flex) tratteggiato finché non entra */
const ROLES = ["Entry", "Support", "Hard breach", "Anchor", "Flex"];
const RoleRow: React.FC<{ t: number; popAt: number; filled: boolean; fillAt: number }> = ({ t, popAt, filled, fillAt }) => {
  const C = 164, G = 14;
  const fillK = backOut(prog(t, fillAt, 0.3), 2);
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t * 7));
  return (
    <div style={{ display: "flex", gap: G, justifyContent: "center" }}>
      {ROLES.map((r, i) => {
        const last = i === 4;
        const on = !last || filled;
        const pop = backOut(prog(t, popAt + i * 0.05, 0.22), 1.8);
        const k = last && filled ? 0.7 + 0.3 * fillK : 1;
        return (
          <div key={r} style={{ width: C, display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
            transform: `scale(${pop})`, opacity: clamp01(pop * 2) }}>
            <div style={{ width: C, height: C, display: "grid", placeItems: "center", position: "relative",
              background: on ? (last ? "var(--green)" : "var(--fg)") : "#ff44321a",
              border: on ? "none" : "5px dashed var(--red-hi)", borderBottom: on ? `9px solid ${last ? "var(--accepted-fg)" : "#9aa3ad"}` : undefined,
              transform: `scale(${k})`, boxShadow: last && filled ? `0 0 ${70 * hit(t, fillAt, 0.7) + 14}px #3ddc84aa` : undefined }}>
              {on ? (
                <svg width="92" height="92" viewBox="0 0 24 24" fill="none" stroke={last ? "var(--accepted-fg)" : "#1a1d22"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
              ) : <span className="fs-head" style={{ fontSize: 120, color: "var(--red-hi)", opacity: blink }}>?</span>}
            </div>
            <span className="fs-head" style={{ fontSize: 31, whiteSpace: "nowrap", color: last ? (filled ? "var(--green)" : "var(--red-hi)") : "var(--text-soft)" }}>{r}</span>
          </div>
        );
      })}
    </div>
  );
};

/* tocco con anello che si allarga, centrato nel genitore (coordinate della card, scala 2) */
const Ripple: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.42) return null;
  const pre = d < 0;
  const r = pre ? 17 : 17 + 30 * easeOut(clamp01(d / 0.42));
  const o = pre ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.42);
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, zIndex: 40, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: "3px solid #fff", opacity: o * 0.95, boxShadow: "0 0 16px #000a" }} />
      {!pre && d < 0.14 ? <div style={{ position: "absolute", left: -15, top: -15, width: 30, height: 30, borderRadius: "50%", background: "#ffffffaa" }} /> : null}
    </div>
  );
};

/* ------------------------------------------------------------------ card della bacheca, in italiano */
const RANK_IT: Record<Rank, string> = { rame: "Rame", bronzo: "Bronzo", argento: "Argento", oro: "Oro", platino: "Platino", smeraldo: "Smeraldo", diamante: "Diamante", campione: "Campione" };
const CODE = "K7Q2XP";

const ItCard: React.FC<{ t: number; style?: React.CSSProperties }> = ({ t, style }) => {
  const joined = t >= T.join;
  const revealed = t >= T.show + 0.12;
  const copied = t >= T.copy + 0.08;
  const fillK = backOut(prog(t, T.join, 0.3), 2);
  const ranks: Rank[] = ["oro", "platino", "smeraldo"];
  return (
    <article className="lobby-card is-new" style={style}>
      <div className="card-top">
        <div>
          <h3 className="card-name">NightShift</h3>
          <div className="card-sub">
            <i className="open-dot" /><span>Aperta</span><span aria-hidden>|</span>
            <IMonitor size={14} /><span>Solo PC</span>
          </div>
        </div>
        <div className="card-top-right">
          <span className="new-label">Nuova</span>
          <span className="group-count" style={{ color: joined ? "var(--green)" : undefined, transform: `scale(${joined ? 0.8 + 0.2 * fillK : 1})` }}><GroupIcon />{joined ? 5 : 4}/5</span>
        </div>
      </div>
      <div className="card-body">
        <div className="slots">
          {[0, 1, 2, 3, 4].map((n) => {
            const last = n === 4;
            const full = !last || joined;
            return (
              <div key={n} className={`slot-cell ${full ? "full" : ""}`}
                style={last && joined ? { background: "var(--green)", transform: `scale(${0.7 + 0.3 * fillK})`, boxShadow: `0 0 ${24 * hit(t, T.join, 0.6) + 4}px #3ddc84` } : undefined}>
                <span className="slot-avatar" style={last && joined ? { color: "var(--accepted-fg)" } : undefined}>{full && <IUser sw={2.5} />}</span>
              </div>
            );
          })}
        </div>
        <div className="spec"><span>Competitivo</span><span>Italiano</span><span>Mic richiesto</span></div>
        <div className="ranks">{ranks.map((r) => <span key={r} className="rank-label"><RankIcon rank={r} size={26} />{RANK_IT[r]}</span>)}</div>
      </div>
      <div className="card-foot" style={{ justifyContent: "flex-end" }}>
        {!revealed ? (
          <div style={{ position: "relative" }}>
            <MainButton style={{ transform: `scale(${1 - 0.06 * hit(t, T.show, 0.3)})` }}>Mostra codice</MainButton>
            <Ripple t={t} at={T.show} />
          </div>
        ) : (
          <div className="code-reveal">
            <div className="code-plate" style={{ transform: `scale(${1 + 0.18 * hit(t, T.show + 0.12, 0.3)})`, transformOrigin: "right center" }}>
              <b>{CODE}</b>
              <span style={{ position: "relative", display: "inline-flex" }}>
                <button className={`button-base button-copy ${copied ? "copied" : ""}`}><span className="fade-swap">{copied ? "Copiato" : "Copia"}</span></button>
                <Ripple t={t} at={T.copy} />
              </span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

/* intestazione sopra la card: simbolo del sito + "Five Stack · Bacheca" */
const BoardHead: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
    <div style={{ width: 56, height: 56 }}><BrandSymbol /></div>
    <span className="fs-head" style={{ fontSize: 50 }}>Five Stack</span>
    <span className="fs-head" style={{ fontSize: 50, color: "var(--text-soft)" }}>· Bacheca</span>
  </div>
);

/* ------------------------------------------------------------------ composizione verticale */
export const R6Quinto: React.FC = () => {
  const t = useTime();
  const { fps } = useVideoConfig();

  const sh = shake(t, 18 * hit(t, T.hook, 0.3) + 22 * hit(t, T.full, 0.4) + 8 * hit(t, T.post + 0.3, 0.25) + 6 * hit(t, T.join, 0.25));
  const hookOut = prog(t, T.post - 0.08, 0.16);
  const actOut = prog(t, T.full - 0.06, 0.12);
  const fullOut = easeIn(prog(t, T.cta - 0.05, 0.25));

  /* card: cade in bacheca, si avvicina sul codice, spinta quando entra il quinto */
  const land = siteEase(prog(t, T.post, 0.32));
  const cardK = 2.2 * lerp(1.15, 1, land) * (1 + 0.04 * hit(t, T.join, 0.35)) * (1 + 0.03 * prog(t, T.show, 1));

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music/Egzod-EMM-GameOver-instrumental.mp3")} trimBefore={Math.round(MUSIC_FROM * fps)}
        volume={(f) => 1 - clamp01((f / fps - (R6Q_SECONDS - 0.6)) / 0.6)} />

      {/* sfondo facility con gradiente rosso (verde quando la squadra è completa) */}
      <AbsoluteFill style={{ transform: `scale(${1.14 - 0.06 * prog(t, 0, R6Q_SECONDS)})` }}><FacilityBg /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 100%, #ff443240, transparent 70%), linear-gradient(180deg, #0a0c10cc, #0a0c1066 40%, #0a0c10dd)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 60%, #3ddc8430, transparent 70%)", opacity: t >= T.full ? 1 - fullOut : 0 }} />

      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* ---------- 1 · aggancio: siete in 4, manca il quinto ---------- */}
        {t < T.post + 0.1 ? (
          <AbsoluteFill style={{ opacity: 1 - hookOut, transform: `translateY(${-120 * easeIn(hookOut)}px)` }}>
            <div style={{ transform: `scale(${1 + 0.07 * hit(t, T.hook, 0.3)})`, transformOrigin: "540px 500px", position: "absolute", inset: 0 }}>
              <Line t={t} at={-0.18} top={400} size={210} from="zoom">Siete in 4.</Line>
            </div>
            <Line t={t} at={T.miss} top={640} size={150} color="var(--red-hi)">Vi manca<br />il quinto.</Line>
            <div style={{ position: "absolute", left: 0, right: 0, top: 1030 }}>
              <RoleRow t={t} popAt={-0.5} filled={false} fillAt={99} />
            </div>
          </AbsoluteFill>
        ) : null}

        {/* ---------- 2 · Five Stack in azione ---------- */}
        {t >= T.post - 0.05 && t < T.full + 0.1 ? (
          <AbsoluteFill style={{ opacity: Math.min(prog(t, T.post - 0.05, 0.1), 1 - actOut) }}>
            {t < T.show ? (
              <>
                <Line t={t} at={T.post} top={330} size={160} from="zoom">Pubblica</Line>
                <Line t={t} at={T.post + 0.12} top={480} size={160} color="var(--red-hi)">la lobby.</Line>
              </>
            ) : (
              <>
                <Line t={t} at={T.show} top={330} size={150}>Il quinto</Line>
                <Line t={t} at={T.show + 0.1} top={470} size={150} color="var(--red-hi)">copia il codice.</Line>
              </>
            )}
            <div style={{ position: "absolute", left: 540, top: 660, width: 440, transform: `translateX(-50%) translateY(${(1 - land) * -260}px) scale(${cardK})`, transformOrigin: "top center", opacity: clamp01(land * 2.5) }}>
              <div style={{ transform: `scale(${1 / 2})`, transformOrigin: "top left", width: 880 }}><BoardHead /></div>
              <div className="fs-site" style={{ padding: 0, background: "none", display: "block", minHeight: 0, width: 440 }}>
                <ItCard t={t} style={{ outline: `2px solid ${t >= T.join ? "var(--green)" : "var(--red-hi)"}`,
                  boxShadow: `0 0 ${24 + 40 * hit(t, T.post + 0.3, 0.6) + 40 * hit(t, T.join, 0.6)}px ${t >= T.join ? "#3ddc8488" : "#ff443266"}` }} />
              </div>
            </div>
          </AbsoluteFill>
        ) : null}

        {/* ---------- 3 · squadra completa ---------- */}
        {t >= T.full && t < T.cta + 0.3 ? (
          <AbsoluteFill style={{ opacity: 1 - fullOut }}>
            <Line t={t} at={T.full} top={360} size={190} from="zoom">Squadra</Line>
            <Line t={t} at={T.full + 0.1} top={540} size={190} color="var(--green)">completa.</Line>
            <div style={{ position: "absolute", left: 0, right: 0, top: 830 }}>
              <RoleRow t={t} popAt={T.full - 0.05} filled fillAt={T.full + 0.2} />
            </div>
            <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 1100, textAlign: "center", fontSize: 150, color: "var(--green)",
              transform: `scale(${lerp(1.6, 1, backOut(prog(t, T.full + 0.2, 0.25), 1.4))})`, opacity: prog(t, T.full + 0.2, 0.08) }}>5/5</div>
            <Line t={t} at={T.go} top={1290} size={92}>Si va in ranked.</Line>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>

      {/* cornice tattica e etichetta, fino alla chiusura */}
      {t < T.cta + 0.3 ? <Hud t={t} o={1 - fullOut} /> : null}
      {t < T.cta + 0.3 ? <Tag t={t} o={1 - fullOut} /> : null}

      {/* ---------- 4 · chiusura ---------- */}
      {t >= T.cta ? <Cta t={t} /> : null}

      <Flash t={t} at={T.hook} max={0.35} color="var(--red-hi)" />
      <Flash t={t} at={T.post} max={0.3} />
      <Flash t={t} at={T.join} max={0.3} color="var(--green)" />
      <Flash t={t} at={T.full} max={0.6} d={0.3} />
      <Flash t={t} at={T.logo5} max={0.45} color="var(--red-hi)" />
      <AbsoluteFill style={{ background: "var(--grain)", opacity: 0.3, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 46 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ chiusura: logo + fivestack.eu (come la CTA di E03) */
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const s = T.cta;
  const bg = easeOut(prog(t, s, 0.25));
  const frame = siteEase(prog(t, s + 0.05, 0.3));
  const bars = [0.08, 0.15, 0.22, 0.29].map((d) => siteEase(prog(t, s + d, 0.24))) as [number, number, number, number];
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
      <Line t={t} at={T.line} top={860} size={130}>Trova il <span className="fs-red">quinto.</span></Line>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1080, display: "flex", justifyContent: "center", zIndex: 21 }}>
          <div className="fs-site" style={{ padding: 0, background: "none", display: "block", minHeight: 0, opacity: prog(t, T.url, 0.08),
            transform: `scale(${3 * (0.85 + 0.15 * urlP) * (1 + 0.04 * hit(t, 9.26, 0.3) + 0.04 * hit(t, 9.93, 0.3))})`, transformOrigin: "center top" }}>
            <MainButton>fivestack.eu</MainButton>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
