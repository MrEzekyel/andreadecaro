/* Pezzi dell'interfaccia di fivestack.eu ricostruiti con lo stesso markup dei bundle del sito
   (board-*.js, pubblica-*.js, shared-*.js) e stilizzati dal CSS originale isolato in .fs-site.
   Viewport simulato: telefono largo 540px, scalato 2x nel video 1080x1920. */
import React from "react";
import { Img, staticFile } from "remotion";

/* ---------------- icone (lucide, come nel sito) ---------------- */
type IP = { size?: number; sw?: number };
const Svg: React.FC<IP & { children: React.ReactNode }> = ({ size = 24, sw = 2, children }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);
export const IUser: React.FC<IP> = (p) => <Svg {...p}><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></Svg>;
export const IMonitor: React.FC<IP> = (p) => <Svg {...p}><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></Svg>;
export const IGamepad: React.FC<IP> = (p) => <Svg {...p}><line x1="6" x2="10" y1="11" y2="11" /><line x1="8" x2="8" y1="9" y2="13" /><line x1="15" x2="15.01" y1="12" y2="12" /><line x1="18" x2="18.01" y1="10" y2="10" /><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z" /></Svg>;
export const ISwap: React.FC<IP> = (p) => <Svg {...p}><path d="M8 3 4 7l4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" /></Svg>;
export const IShuffle: React.FC<IP> = (p) => <Svg {...p}><path d="m18 14 4 4-4 4" /><path d="m18 2 4 4-4 4" /><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" /><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" /><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" /></Svg>;
export const ILock: React.FC<IP> = (p) => <Svg {...p}><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Svg>;
export const ILockOpen: React.FC<IP> = (p) => <Svg {...p}><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></Svg>;
export const IChevLeft: React.FC<IP> = (p) => <Svg {...p}><path d="m15 18-6-6 6-6" /></Svg>;
export const IChevUp: React.FC<IP> = (p) => <Svg {...p}><path d="m18 15-6-6-6 6" /></Svg>;
export const IInfo: React.FC<IP> = (p) => <Svg {...p}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></Svg>;
const IGroup = () => (
  <svg viewBox="0 0 30 20" fill="currentColor" aria-hidden><circle cx="15" cy="5" r="4" /><path d="M8 19c0-4 3-7 7-7s7 3 7 7z" /><circle cx="6" cy="7" r="3" /><path d="M0 19c0-3 2-5 5-5 1.2 0 2.3.3 3 1-1.2 1.2-2 2.6-2 4z" /><circle cx="24" cy="7" r="3" /><path d="M30 19c0-3-2-5-5-5-1.2 0-2.3.3-3 1 1.2 1.2 2 2.6 2 4z" /></svg>
);

/* ---------------- dati ---------------- */
export const RANKS = ["rame", "bronzo", "argento", "oro", "platino", "smeraldo", "diamante", "campione"] as const;
export type Rank = (typeof RANKS)[number];
export const RANK_EN: Record<Rank, string> = { rame: "Copper", bronzo: "Bronze", argento: "Silver", oro: "Gold", platino: "Platinum", smeraldo: "Emerald", diamante: "Diamond", campione: "Champion" };
export type Platform = "pc" | "ps5" | "xbox" | "console" | "crossplay";
export const PLAT_EN: Record<Platform, string> = { pc: "PC only", ps5: "PS5 only", xbox: "Xbox only", console: "Console only", crossplay: "Crossplay" };
export type Lobby = {
  id: string; name: string; access: "aperta" | "invito"; platform: Platform; needed: number;
  style: "Competitive" | "Relaxed"; lang: string; mic: boolean; ranks: Rank[]; secondsLeft: number; code: string;
};

/* Icona del grado: le stesse immagini del sito (/ranks/*.png), con lo stesso markup di lI in shared-*.js */
export const RankIcon: React.FC<{ rank: Rank; size?: number }> = ({ rank, size = 22 }) => (
  <Img className="rank-icon" src={staticFile(`ranks/${rank}.png`)} alt={RANK_EN[rank]} width={size} height={size}
    style={{ color: `var(--rank-${rank})`, objectFit: "contain" }} />
);

/* ---------------- shell ---------------- */
export const BrandSymbol: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="brand-symbol">
    <rect x="2.5" y="2.5" width="95" height="95" fill="none" stroke="#FFFFFF" strokeWidth="5" />
    <g fill="#FFFFFF"><rect x="11" y="11" width="12" height="78" /><rect x="27.5" y="11" width="12" height="78" /><rect x="44" y="11" width="12" height="78" /><rect x="60.5" y="11" width="12" height="78" /></g>
    <rect x="79" y="13" width="8" height="74" fill="none" stroke="#FF4432" strokeWidth="4" />
  </svg>
);

export const SiteScreen: React.FC<{ page: "board" | "post"; scroll?: number; k?: number; children: React.ReactNode; bottom?: React.ReactNode; style?: React.CSSProperties }> = ({ page, scroll = 0, k = 2, children, style, bottom }) => (
  <div className="fs-site" style={{ width: 540, height: 960, transform: `scale(${k})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0, ...style }}>
    <div className={`app-screen ${page === "post" ? "is-publish" : ""}`} style={{ height: 960, minHeight: 0, overflow: "hidden", position: "relative" }}>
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

/* ---------------- card della bacheca (le() in board-*.js) ---------------- */
export const Slots: React.FC<{ needed: number }> = ({ needed }) => (
  <div className="slots">
    {Array.from({ length: 5 }, (_, n) => (
      <div key={n} className={`slot-cell ${n < 5 - needed ? "full" : ""}`}><span className="slot-avatar">{n < 5 - needed && <IUser sw={2.5} />}</span></div>
    ))}
  </div>
);
export const Timer: React.FC<{ s: number; big?: boolean }> = ({ s, big }) => {
  const v = Math.max(0, Math.ceil(s));
  return <div className={`timer ${v < 60 ? "low" : ""} ${big ? "online-timer" : ""}`}>{Math.floor(v / 60)}:{String(v % 60).padStart(2, "0")}</div>;
};
export const TimeBar: React.FC<{ s: number }> = ({ s }) => (
  <div className="time-bar"><div className={`time-bar-fill ${s < 60 ? "low" : ""}`} style={{ width: `${Math.max(0, Math.min(100, (s / 600) * 100))}%` }} /></div>
);
export const PlatIcon: React.FC<{ p: Platform }> = ({ p }) => (p === "pc" ? <IMonitor size={14} /> : p === "crossplay" ? <ISwap size={14} /> : <IGamepad size={14} />);
export const Ranks: React.FC<{ ranks: Rank[] }> = ({ ranks }) => (
  <div className="ranks">
    {ranks.length === 8
      ? <span className="rank-label"><RankIcon rank="argento" size={26} />All ranks</span>
      : ranks.map((r) => <span key={r} className="rank-label"><RankIcon rank={r} size={26} />{RANK_EN[r]}</span>)}
  </div>
);
export const Spec: React.FC<{ l: Pick<Lobby, "style" | "lang" | "mic"> }> = ({ l }) => (
  <div className="spec"><span>{l.style}</span><span>{l.lang}</span><span>{l.mic ? "Mic required" : "Mic optional"}</span></div>
);
export const CodePlate: React.FC<{ code: string; copied?: boolean; style?: React.CSSProperties }> = ({ code, copied, style }) => (
  <div style={style}>
    <div className="code-plate">
      <b>{code}</b>
      <button className={`button-base button-copy ${copied ? "copied" : ""}`}><span className="fade-swap">{copied ? "Copied" : "Copy"}</span></button>
    </div>
  </div>
);
export const MainButton: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; arrow?: boolean; disabled?: boolean; className?: string }> = ({ children, style, arrow = true, disabled, className = "" }) => (
  <button className={`button-base button-main ${className}`} style={style} disabled={disabled}>{arrow && <span className="arrow" aria-hidden>→</span>}{children}</button>
);

export const LobbyCard: React.FC<{
  l: Lobby; isNew?: boolean; secondsLeft?: number; reveal?: "button" | "code"; copied?: boolean; pressed?: number;
  style?: React.CSSProperties; codeStyle?: React.CSSProperties;
}> = ({ l, isNew, secondsLeft, reveal = "button", copied, pressed = 0, style, codeStyle }) => {
  const locked = l.access === "invito";
  const s = secondsLeft ?? l.secondsLeft;
  return (
    <article className={`lobby-card ${locked ? "locked" : ""} ${isNew ? "is-new" : ""}`} style={style}>
      <div className="card-top">
        <div>
          <h3 className="card-name">{l.name}</h3>
          <div className="card-sub">
            {locked ? <ILock size={14} /> : <i className="open-dot" />}
            <span>{locked ? "Invite only" : "Open"}</span><span aria-hidden>|</span>
            <PlatIcon p={l.platform} /><span>{PLAT_EN[l.platform]}</span>
          </div>
        </div>
        <div className="card-top-right">
          {isNew && <span className="new-label">New</span>}
          <span className="group-count"><IGroup />{5 - l.needed}/5</span>
        </div>
      </div>
      <div className="card-body">
        <Slots needed={l.needed} />
        <Spec l={l} />
        <Ranks ranks={l.ranks} />
        <button className="button-base button-plain report-link">Report</button>
      </div>
      <TimeBar s={s} />
      <div className="card-foot">
        <Timer s={s} />
        {locked
          ? <button className="button-base button-secondary">Ask to join</button>
          : reveal === "code"
            ? <div className="code-reveal"><CodePlate code={l.code} copied={copied} style={codeStyle} /></div>
            : <MainButton style={{ transform: `scale(${1 - 0.06 * pressed})` }}>Show code</MainButton>}
      </div>
    </article>
  );
};

/* ---------------- pannello lobby (OI in shared-*.js) ---------------- */
export const SquadPanel: React.FC<{ needed: number; joined?: number; style?: React.CSSProperties }> = ({ needed, joined = 0, style }) => {
  const filled = 5 - needed;
  return (
    <aside className="squad-panel" style={style}>
      <div className="squad-title"><h2>Your lobby</h2><span className="group-count"><IGroup />{Math.min(5, filled + joined)}/5</span></div>
      {Array.from({ length: 5 }, (_, i) => {
        const isJoined = i >= filled && i < filled + joined;
        const empty = i >= filled && !isJoined;
        return (
          <div key={i} className={`squad-row ${i === 0 || isJoined ? "sel" : ""} ${empty ? "empty" : ""}`}>
            <div className={`avatar ${i === 0 ? "question" : ""}`}>{i === 0 ? "?" : empty ? null : <IUser size={23} />}</div>
            <span className="row-name">{i === 0 ? "You" : isJoined ? "Player found" : empty ? "Empty slot" : "Teammate"}</span>
          </div>
        );
      })}
      <div className="notice info"><IInfo size={22} /><span>{needed - joined <= 0 ? "Squad complete." : needed - joined === 1 ? "Looking for 1 player." : `Looking for ${needed - joined} players.`}</span></div>
    </aside>
  );
};

/* Barre in basso del layout mobile */
export const WizardBar: React.FC<{ slots: number; last?: boolean; press?: number }> = ({ slots, last, press = 0 }) => (
  <div className="wizard-mobile-bar">
    <div className="wizard-mini-lobby">
      <div className="wizard-mini-slots">{Array.from({ length: 5 }, (_, n) => <span key={n} className={`wizard-mini-slot ${n === 0 ? "self" : n < 5 - slots ? "full" : "empty"}`} />)}</div>
      <div className="wizard-mini-caption"><strong>{5 - slots}/5</strong><span>{slots === 1 ? "Looking for 1 player." : `Looking for ${slots} players.`}</span></div>
    </div>
    <MainButton style={{ transform: `scale(${1 - 0.05 * press})` }}>{last ? "Post" : "Next"}</MainButton>
  </div>
);
export const BoardBar: React.FC<{ free: number }> = ({ free }) => (
  <div className="mobile-publish-bar">
    <div className="mobile-free"><strong>{free}</strong><span>Open slots</span></div>
    <MainButton className="mobile-publish-button">Post</MainButton>
  </div>
);
