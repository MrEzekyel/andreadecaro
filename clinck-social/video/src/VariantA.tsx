import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import {
  FacilityBg, NavBar, LobbyPanel, Notice, Button, Cursor, SearchSlots, RowKind, CellState,
} from "./components/ui";
import { A, B, backOut, clamp01, easeInOut, easeOut, hit, hits, lastOf, lerp, prog, shake, siteEase, useTime, win } from "./lib/anim";
import { Flash, Kinetic, LogoOutro } from "./shared";

/* VARIANTE A — "Interface"
   Tutto succede dentro la UI del sito: la lobby si riempie fino a 4/5, il tentativo di avviare
   la Ranked Flex fallisce a ogni battito, al drop entra il quinto e la lobby diventa 5/5. */

const CLICKS = [B[4], B[5], B[6], B[7], B[8], B[9]]; // build: un clic per battito
const DROP = A.drop;
const END = B[18];

export const VariantA: React.FC = () => {
  const t = useTime();

  /* ---- camera ---- */
  const buildPush = easeInOut(prog(t, B[4], DROP - B[4]));
  const clickKick = hits(t, CLICKS, 0.22);
  const dropKick = hit(t, DROP, 0.5);
  const camScale = t < DROP ? 1 + 0.12 * buildPush + 0.025 * clickKick : 1.04 - 0.04 * siteEase(prog(t, DROP, 0.6)) + 0.05 * dropKick;
  const sh = shake(t, 10 * clickKick * (0.4 + buildPush) + 26 * dropKick);
  const rot = t < DROP ? Math.sin(t * 3) * 0.6 * buildPush : 0;

  /* silenzio prima del drop: tutto si spegne */
  const hush = clamp01(prog(t, 6.42, 0.12)) * (t < A.pickup ? 1 : 0);

  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Audio src={staticFile("music-cut.wav")} />

      {t < END + 0.4 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${camScale}) rotate(${rot}deg)`, filter: `brightness(${1 - 0.65 * hush})` }}>
          <AbsoluteFill style={{ transform: `scale(${1.08 + t * 0.006})` }}><FacilityBg /></AbsoluteFill>
          {t < DROP ? <BuildScene t={t} /> : <DropScene t={t} />}
        </AbsoluteFill>
      ) : null}

      {/* fade dal nero */}
      <AbsoluteFill style={{ background: "#0a0c10", opacity: 1 - easeOut(prog(t, 0, 0.55)), pointerEvents: "none" }} />

      {/* linea rossa di scansione nel silenzio */}
      {t > 6.4 && t < A.pickup ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 6, background: "var(--red-hi)", boxShadow: "0 0 40px 8px #ff443288",
            left: lerp(-20, 1100, easeInOut(prog(t, 6.4, 0.29))) }} />
        </AbsoluteFill>
      ) : null}

      {/* pickup: "4 IS NOT ENOUGH." */}
      {t >= A.pickup && t < DROP ? (
        <AbsoluteFill style={{ background: "#0a0c10", display: "grid", placeItems: "center" }}>
          <div style={{ transform: `scale(${1.25 - 0.25 * easeOut(prog(t, A.pickup, 0.3))})` }}>
            <div className="fs-head" style={{ fontSize: 250, lineHeight: 0.86, textAlign: "center" }}>4 IS NOT<br /><span className="fs-red">ENOUGH.</span></div>
          </div>
        </AbsoluteFill>
      ) : null}

      <Flash t={t} at={DROP} d={0.4} max={0.95} />
      <Flash t={t} at={A.stab} d={0.3} max={0.35} />

      {t >= END ? <LogoOutro t={t} start={END} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* START + BUILD: lobby che si riempie, poi clic che falliscono         */
const BuildScene: React.FC<{ t: number }> = ({ t }) => {
  const navIn = siteEase(prog(t, 0.15, 0.45));
  const panelIn = siteEase(prog(t, 0.25, 0.5));

  // righe: You + 3 compagni che entrano sui battiti 0..2, quinto slot vuoto
  const joins = [B[0], B[1], B[2]];
  const nJoined = lastOf(t, joins) + 1;
  const rows: RowKind[] = ["you", ...[0, 1, 2].map((i) => (i < nJoined ? "mate" : "empty") as RowKind), "empty"];
  const rowStyles = rows.map((_, i) => {
    if (i >= 1 && i <= 3 && t >= joins[i - 1]) {
      const p = siteEase(prog(t, joins[i - 1], 0.22));
      return { transform: `translateX(${(1 - p) * 60}px)`, opacity: 0.3 + 0.7 * p };
    }
    if (i === 4) {
      // quinto slot: pulsa rosso, sempre di più nel build
      const pulse = t >= B[3] ? 0.5 + 0.5 * Math.sin((t - B[3]) * Math.PI * 2 / 0.639) : 0;
      const err = hits(t, [B[4], B[5], B[6], B[7], B[8], B[9]], 0.35);
      const glow = Math.max(pulse * 0.6, err);
      return { borderColor: `color-mix(in oklch, var(--red-hi) ${glow * 100}%, var(--line-2))`, boxShadow: `0 0 ${24 * glow}px ${glow * 4}px #ff443266`,
        borderStyle: "dashed" as const };
    }
    return undefined;
  });
  const count = `${1 + nJoined}/5`;
  const countKick = hits(t, joins, 0.25);

  // titolo
  const strike = siteEase(prog(t, B[3], 0.18));
  const inBuild = t >= B[4];

  // tasto e cursore
  const btnIn = siteEase(prog(t, 2.85, 0.3));
  const clickI = lastOf(t, CLICKS);
  const press = hits(t, CLICKS, 0.12);
  const btnShake = shake(t, 12 * hits(t, CLICKS, 0.25));
  const curIn = easeOut(prog(t, 2.9, 0.3));
  const curX = lerp(1150, 690, curIn) + Math.sin(t * 7) * 6;
  const curY = lerp(1950, 1590, curIn) + Math.cos(t * 5) * 5;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, transform: `translateY(${(navIn - 1) * 130}px) scale(2)`, transformOrigin: "top left" }}>
        <NavBar active="post" width={540} />
      </div>

      {/* titolo */}
      <div style={{ position: "absolute", top: 190, left: 70, right: 70 }}>
        {!inBuild ? (
          <>
            <Kinetic t={t} at={B[0] - 0.1} text="RANKED FLEX · TONIGHT" size={44} align="left" style={{ color: "var(--muted)" }} />
            <Kinetic t={t} at={B[0]} text="Your squad" size={140} align="left" />
            <div style={{ position: "relative", display: "flex", gap: 30, alignItems: "baseline", whiteSpace: "nowrap" }}>
              <div style={{ position: "relative" }}>
                <Kinetic t={t} at={B[1]} text="is ready" size={140} align="left" style={{ opacity: 1 - 0.55 * strike }} />
                {t >= B[3] ? <div style={{ position: "absolute", left: -6, top: "50%", height: 14, background: "var(--red-hi)", width: `${strike * 104}%` }} /> : null}
              </div>
              <Kinetic t={t} at={B[3]} from="zoom" text="almost." size={140} red align="left" />
            </div>
          </>
        ) : (
          <>
            <Kinetic t={t} at={B[4]} text="Ranked Flex" size={150} align="left" />
            <Kinetic t={t} at={B[5]} from="zoom" text={<>needs <span className="fs-red">5 players.</span></>} size={150} align="left"
              style={{ transform: `scale(${1 + 0.06 * hits(t, [B[6], B[7], B[8], B[9]], 0.25)})`, transformOrigin: "left center" }} />
          </>
        )}
      </div>

      {/* pannello lobby */}
      <div style={{ position: "absolute", top: 640, left: 540, transform: `translateX(-50%) translateY(${(1 - panelIn) * 120}px) scale(${2 * (1 + 0.025 * countKick)})`, transformOrigin: "top center", opacity: panelIn }}>
        <LobbyPanel rows={rows} count={count} rowStyles={rowStyles}>
          {t >= B[3] ? <Notice kind="info" style={{ opacity: prog(t, B[3], 0.15) }}>Looking for 1 player.</Notice> : null}
        </LobbyPanel>
      </div>

      {/* tasto START RANKED FLEX */}
      {t >= 2.85 ? (
        <div style={{ position: "absolute", top: 1580, left: 540, opacity: btnIn,
          transform: `translate(-50%, ${(1 - btnIn) * 60}px) translate(${btnShake.x}px, 0) scale(${2.1 * (1 - 0.05 * press)})` }}>
          <Button kind="secondary" off={false} style={{ opacity: 0.75 }}>Start Ranked Flex</Button>
        </div>
      ) : null}

      {/* avvisi di errore impilati */}
      {CLICKS.map((c, i) => {
        if (t < c || i < clickI - 1) return null;
        const age = clickI - i; // 0 = ultimo
        const p = backOut(prog(t, c, 0.2), 1.4);
        return (
          <div key={i} style={{ position: "absolute", left: 540, top: 1745 - age * 30, opacity: age === 0 ? 1 : 0.45,
            transform: `translateX(-50%) translateY(${(1 - p) * 80}px) scale(${1.9 - age * 0.12})`, width: 470, zIndex: 10 - age }}>
            <Notice kind="error" style={{ marginTop: 0 }}>Ranked Flex needs 5 players.</Notice>
          </div>
        );
      })}

      {t >= 2.9 ? (
        <div style={{ position: "absolute", left: curX, top: curY }}><Cursor size={84} pressed={press > 0.3} /></div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* DROP: arriva il quinto, 5/5, poi messaggi a tempo                   */
const DropScene: React.FC<{ t: number }> = ({ t }) => {
  const joinP = backOut(prog(t, DROP, 0.25), 2);
  const rows: RowKind[] = ["you", "mate", "mate", "mate", "joined"];
  const panelOut = siteEase(prog(t, B[12] - 0.05, 0.3));
  const go = t >= B[11];
  const goPress = hit(t, B[11], 0.15);

  // sezione messaggi (dal battito 12)
  const msgs: { at: number; big: string; small: string; red?: boolean }[] = [
    { at: B[12], big: "Full squad.", small: "No more solo queue." },
    { at: B[14], big: "More wins.", small: "Play as a real five-stack.", red: true },
    { at: B[16], big: "Zero chat chaos.", small: "One clear request. Not 100 messages." },
  ];
  const mi = lastOf(t, msgs.map((m) => m.at));
  const cells: CellState[] = ["on", "on", "on", "on", "red"];

  return (
    <AbsoluteFill>
      {/* lobby 5/5 */}
      {panelOut < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - panelOut, transform: `translateY(${-panelOut * 300}px)` }}>
          <div style={{ position: "absolute", top: 170, left: 70, right: 70 }}>
            <Kinetic t={t} at={DROP} from="zoom" text={<>Five <span className="fs-red">stack.</span></>} size={210} align="left" />
          </div>
          <div style={{ position: "absolute", top: 520, left: 540, transform: `translateX(-50%) scale(${2.05 * (1 + 0.06 * hit(t, DROP, 0.4))})`, transformOrigin: "top center" }}>
            <LobbyPanel rows={rows} count="5/5"
              rowStyles={[undefined, undefined, undefined, undefined, { transform: `scaleX(${0.6 + 0.4 * joinP})`, transformOrigin: "left", boxShadow: `0 0 ${40 * hit(t, DROP, 0.6)}px 10px #ff443299` }]}>
              <Notice kind="info">Squad complete.</Notice>
            </LobbyPanel>
          </div>
          <div style={{ position: "absolute", top: 1560, left: 540, transform: `translateX(-50%) scale(${2.3 * (1 - 0.05 * goPress) + 0.15 * hit(t, B[11], 0.3)})` }}>
            <Button kind={go ? "main" : "secondary"} arrow={go}>Start Ranked Flex</Button>
          </div>
          {t < B[11] + 0.35 ? (
            <div style={{ position: "absolute", left: lerp(700, 640, easeOut(prog(t, DROP, 0.6))), top: 1600 }}><Cursor size={84} pressed={goPress > 0.3} /></div>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* messaggi a tempo */}
      {mi >= 0 ? (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 70,
          opacity: 1 - prog(t, END - 0.05, 0.25) }}>
          {(() => {
            const m = msgs[mi];
            return (
              <div key={mi} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
                <Kinetic t={t} at={m.at} from="zoom" text={m.big} size={190} red={m.red} />
                <Kinetic t={t} at={m.at + 0.639} text={m.small} size={56} style={{ fontFamily: "var(--ui)", textTransform: "none", fontWeight: 700, color: "var(--text-soft)" }} />
              </div>
            );
          })()}
          <div style={{ transform: `scale(${3 + 0.15 * hits(t, B.slice(12, 18), 0.2)})`, marginTop: 120 }}>
            <SearchSlots cells={cells} scan={((t - B[12]) / 0.639) % 1} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
