import React from "react";
import { WORDMARK_PATH } from "../logoPath";

/* Icone originali del sito (lucide + icona gruppo) */
export const UserIcon: React.FC = () => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
  </svg>
);
export const InfoIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
);
export const AlertIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
  </svg>
);
export const GroupIcon: React.FC = () => (
  <svg viewBox="0 0 30 20" fill="currentColor">
    <circle cx="15" cy="5" r="4" /><path d="M8 19c0-4 3-7 7-7s7 3 7 7z" />
    <circle cx="6" cy="7" r="3" /><path d="M0 19c0-3 2-5 5-5 1.2 0 2.3.3 3 1-1.2 1.2-2 2.6-2 4z" />
    <circle cx="24" cy="7" r="3" /><path d="M30 19c0-3-2-5-5-5-1.2 0-2.3.3-3 1 1.2 1.2 2 2.6 2 4z" />
  </svg>
);

/* Scala un componente disegnato a misura di sito */
export const Scaled: React.FC<{ k: number; origin?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ k, origin = "center", style, children }) => (
  <div style={{ transform: `scale(${k})`, transformOrigin: origin, ...style }}>{children}</div>
);

export const FacilityBg: React.FC<{ style?: React.CSSProperties }> = ({ style }) => <div className="fs-bg" style={style} />;
export const IntroBg: React.FC<{ style?: React.CSSProperties }> = ({ style }) => <div className="fs-intro-bg" style={style} />;

/* Simbolo piccolo del logo (header del sito): 4 barre + quinta barra rossa vuota.
   fill5 0..1 riempie la quinta barra (uso libero nel video). */
export const BrandSymbol: React.FC<{ size?: number; fill5?: number }> = ({ size = 32, fill5 = 0 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size}>
    <rect x="2.5" y="2.5" width="95" height="95" fill="none" stroke="#FFFFFF" strokeWidth="5" />
    <g fill="#FFFFFF">
      <rect x="11" y="11" width="12" height="78" /><rect x="27.5" y="11" width="12" height="78" />
      <rect x="44" y="11" width="12" height="78" /><rect x="60.5" y="11" width="12" height="78" />
    </g>
    <rect x="79" y={13 + 74 * (1 - fill5)} width="8" height={74 * fill5} fill="#FF4432" />
    <rect x="79" y="13" width="8" height="74" fill="none" stroke="#FF4432" strokeWidth="4" />
  </svg>
);

/* Logo completo dell'intro del sito (viewBox 0 0 419.3 100), pilotato a frame.
   Ogni parametro va da 0 a 1. */
export type LogoState = {
  frame: number;   // disegno del riquadro
  bars: [number, number, number, number]; // crescita delle 4 barre
  slot5: number;   // disegno del contorno rosso della 5a barra
  fill5: number;   // riempimento rosso della 5a barra
  word: number;    // rivelazione della scritta FIVE STACK
  flash?: number;  // lampo rosso sopra le barre (0..1 opacità)
};
export const FiveStackLogo: React.FC<{ width: number; s: LogoState }> = ({ width, s }) => {
  const xs = [9, 26.5, 44, 61.5];
  const wordX = 118 + (419.3 - 118) * s.word;
  return (
    <svg viewBox="0 0 419.3 100" width={width} style={{ overflow: "visible" }}>
      <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="var(--fg)" strokeWidth="3"
        strokeDasharray="390" strokeDashoffset={390 * (1 - s.frame)} />
      {xs.map((x, i) => (
        <rect key={x} x={x} y="9" width="12" height="82" fill="var(--fg)"
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${s.bars[i]})` }} />
      ))}
      {s.flash ? xs.map((x) => <rect key={"f" + x} x={x} y="9" width="12" height="82" fill="var(--red-hi)" opacity={s.flash} />) : null}
      <rect x="80" y="10" width="10" height="80" fill="var(--red-hi)"
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${s.fill5})` }} />
      <rect x="80" y="10" width="10" height="80" fill="none" stroke="var(--red-hi)" strokeWidth="2"
        strokeDasharray="180" strokeDashoffset={180 * (1 - s.slot5)} />
      <g style={{ clipPath: `inset(0 ${(1 - s.word) * 100}% 0 0)` }}>
        <path d={WORDMARK_PATH} fill="var(--fg)" />
      </g>
      {s.word > 0 && s.word < 1 ? <rect x={wordX} y="22" width="3" height="56" fill="var(--red-hi)" /> : null}
    </svg>
  );
};
export const LOGO_FULL: LogoState = { frame: 1, bars: [1, 1, 1, 1], slot5: 1, fill5: 1, word: 1 };

/* Riga del pannello lobby */
export type RowKind = "you" | "mate" | "empty" | "joined";
export const SquadRow: React.FC<{ kind: RowKind; label?: string; style?: React.CSSProperties }> = ({ kind, label, style }) => {
  const cls = kind === "you" || kind === "joined" ? "squad-row sel" : kind === "empty" ? "squad-row empty" : "squad-row";
  const text = label ?? (kind === "you" ? "You" : kind === "empty" ? "Empty slot" : "Teammate");
  return (
    <div className={cls} style={style}>
      {kind === "you" ? <div className="avatar question">?</div> : kind === "empty" ? <div className="avatar" /> : <div className="avatar"><UserIcon /></div>}
      <span className="row-name">{text}</span>
    </div>
  );
};

/* Pannello "Your lobby" */
export const LobbyPanel: React.FC<{
  rows: RowKind[]; count: string; title?: string; rowStyles?: (React.CSSProperties | undefined)[]; children?: React.ReactNode; style?: React.CSSProperties;
}> = ({ rows, count, title = "Your lobby", rowStyles = [], children, style }) => (
  <aside className="squad-panel" style={style}>
    <div className="squad-title">
      <h2>{title}</h2>
      <span className="group-count"><GroupIcon />{count}</span>
    </div>
    {rows.map((r, i) => <SquadRow key={i} kind={r} style={rowStyles[i]} />)}
    {children}
  </aside>
);

export const Notice: React.FC<{ kind?: "info" | "error" | "warn"; children: React.ReactNode; style?: React.CSSProperties }> = ({ kind = "info", children, style }) => (
  <div className={`notice ${kind === "warn" ? "" : kind}`} style={style}>
    {kind === "info" ? <InfoIcon /> : <AlertIcon />}<span>{children}</span>
  </div>
);

export const Button: React.FC<{ kind?: "main" | "secondary"; off?: boolean; arrow?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ kind = "main", off, arrow, children, style }) => (
  <div className={`btn btn-${kind} ${off ? "btn-off" : ""}`} style={style}>
    {arrow ? <span aria-hidden>→</span> : null}{children}
  </div>
);

/* Barra a 5 slot con linea rossa di scansione. scan 0..1 = posizione; cells = stato di ogni slot */
export type CellState = "empty" | "on" | "red";
export const SearchSlots: React.FC<{ scan?: number; cells?: CellState[]; showScan?: boolean }> = ({ scan = 0, cells = ["empty", "empty", "empty", "empty", "empty"], showScan = true }) => (
  <div className="search-slots">
    {cells.map((c, i) => <span key={i} className={c === "empty" ? "" : c} />)}
    {showScan ? <i className="search-scan" style={{ transform: `translateX(${-70 + 364 * scan}px)` }} /> : null}
  </div>
);

export const SearchStatus: React.FC<{ label?: string; time: string }> = ({ label = "Searching", time }) => (
  <div className="search-status"><span>{label}</span><strong>{time}</strong></div>
);

export const NavBar: React.FC<{ active?: "board" | "post"; width?: number }> = ({ active = "post", width = 1080 }) => (
  <div className="fs-nav" style={{ width }}>
    <div className="brand"><BrandSymbol size={30} />Five Stack</div>
    <div className={`tab ${active === "board" ? "on" : ""}`}>Board</div>
    <div className={`tab ${active === "post" ? "on" : ""}`}>Post</div>
  </div>
);

/* Cursore generico */
export const Cursor: React.FC<{ size?: number; pressed?: boolean }> = ({ size = 34, pressed }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${pressed ? 0.85 : 1})`, filter: "drop-shadow(0 2px 3px #0008)" }}>
    <path d="M4 2 L4 19 L8.5 14.8 L11.6 21.5 L14.6 20.2 L11.6 13.6 L17.6 13.4 Z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
