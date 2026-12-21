/* Schermate intere del sito, stesso markup di pubblica-*.js e board-*.js */
import React from "react";
import {
  CodePlate, IChevLeft, IChevUp, IGamepad, IInfo, ILock, ILockOpen, IMonitor, IShuffle, LobbyCard, Lobby, MainButton,
  Platform, PLAT_EN, RANKS, RANK_EN, Rank, RankIcon, Ranks, Slots, Spec, Timer, TimeBar,
} from "./Site";

const STEPS = ["slots", "platform", "ranks", "how", "access", "code"] as const;
const STEP_SHORT = ["Slots", "Platform", "Ranks", "Style", "Lobby", "Code"];
const STEP_TITLE = ["How many do you need", "Platform", "Allowed ranks", "How you play", "Lobby type", "Squad code"];
const STEP_HINT = [
  "How many players are you missing to complete the squad?", "Choose who you want to play with.",
  "Pick the Flex ranks you accept. Ranks are self-declared, not verified.", "Find teammates who play like you.",
  "Decide who can see the squad code.", "6 characters, letters and numbers only. Capitals are added automatically.",
];

const Tile: React.FC<{ sel?: boolean; title: string; icon?: React.ReactNode; desc?: string; className?: string; style?: React.CSSProperties }> = ({ sel, title, icon, desc, className = "", style }) => (
  <button className={`button-base choice-tile ${sel ? "sel" : ""} ${className}`} style={style}>
    {icon && <span className="tile-icon">{icon}</span>}
    {sel && <span className="tile-selected"><span className="arrow">→</span> Selected</span>}
    <span className="tile-title">{title}</span>
    {sel && desc && <span className="tile-desc" style={{ overflow: "hidden", display: "block" }}><span className="tile-desc-inner">{desc}</span></span>}
  </button>
);
const Radio: React.FC<{ sel?: boolean; children: React.ReactNode }> = ({ sel, children }) => (
  <button className={`button-base radio-row ${sel ? "sel" : ""}`}><span className="radio-circle" />{children}</button>
);

export type WizardState = {
  step: number; slots: number; platform?: Platform; ranks: Rank[]; how: number; access?: "aperta" | "invito"; code: string;
  contentX?: number; contentOpacity?: number; pressNext?: number;
  mic?: "required" | "optional"; // facoltativo: senza, "Required" come prima
};

export const Wizard: React.FC<{ s: WizardState }> = ({ s }) => {
  const h = s.step;
  return (
    <main className="page-shell">
      <div className="wizard-layout publish-wizard">
        <div className="wizard-content">
          <div className="stepper">
            {STEPS.map((k, n) => <button key={k} className={`button-base button-plain step-button ${n < h ? "done" : n === h ? "current" : ""}`} disabled={n > h}>{STEP_SHORT[n]}</button>)}
          </div>
          <div className="page-title">
            <button className="button-base button-plain back-button" disabled={h === 0}><IChevLeft size={28} /></button>
            <div><div className="over">Step {h + 1} of 6</div><h1>{STEP_TITLE[h]}</h1></div>
          </div>
          <p className="lead"><span className="info-icon" aria-hidden>i</span><span>{STEP_HINT[h]}</span></p>
          <div style={{ transform: `translateX(${s.contentX ?? 0}px)`, opacity: s.contentOpacity ?? 1 }}>
            {h === 0 && (
              <div className="tiles">
                {[1, 2, 3, 4].map((n) => <Tile key={n} sel={s.slots === n} title={n === 1 ? "1 player" : `${n} players`} icon={<div className="tile-slots"><Slots needed={n} /></div>} />)}
              </div>
            )}
            {h === 1 && (
              <div className="tiles">
                {(["pc", "ps5", "xbox", "console", "crossplay"] as Platform[]).map((p) => (
                  <Tile key={p} sel={s.platform === p} title={PLAT_EN[p]} icon={p === "pc" ? <IMonitor /> : p === "crossplay" ? <IShuffle /> : <IGamepad />} />
                ))}
              </div>
            )}
            {h === 2 && (
              <>
                <div className="actions mb-4 mt-0"><button className="button-base button-small">All</button><button className="button-base button-small">None</button></div>
                <div className="rank-tiles">
                  {RANKS.map((r) => (
                    <button key={r} className={`button-base choice-tile rank-tile ${s.ranks.includes(r) ? "sel" : ""}`}><RankIcon rank={r} size={56} /><span className="tile-title">{RANK_EN[r]}</span></button>
                  ))}
                </div>
              </>
            )}
            {h === 3 && (
              <>
                <div className="radio-group"><h2>Lobby language</h2><Radio sel={s.how >= 1}>English</Radio><Radio>Other</Radio></div>
                <div className="radio-group"><h2>Microphone</h2><Radio sel={s.how >= 2 && s.mic !== "optional"}>Required</Radio><Radio sel={s.how >= 2 && s.mic === "optional"}>Optional</Radio></div>
                <div className="radio-group"><h2>Play style</h2><Radio>Relaxed</Radio><Radio sel={s.how >= 3}>Competitive</Radio></div>
              </>
            )}
            {h === 4 && (
              <div className="tiles tiles-single">
                <Tile sel={s.access === "aperta"} title="Open" icon={<ILockOpen />} desc="The code is visible to everyone. Anyone can join the game lobby. If they are not a fit, you kick them." />
                <Tile sel={s.access === "invito"} title="Invite only" icon={<ILock />} desc="The code stays hidden. People who want in send you their ID, you check their profile and accept or decline." />
              </div>
            )}
            {h === 5 && (
              <div>
                <div className="form-fields">
                  <div className="field">
                    <label className="code-label"><span>Squad code (generated in the Social Hub)</span><span className={`code-count${s.code.length === 6 ? " done" : ""}`}>{s.code.length}/6</span></label>
                    <input className="squad-code-input" readOnly value={s.code} placeholder="ABC123" />
                    <small>6 characters, letters and numbers only. Capitals are added automatically.</small>
                  </div>
                </div>
                <div className="summary">
                  {[["Looking for", s.slots === 1 ? "1 player" : `${s.slots} players`], ["Platform", s.platform ? PLAT_EN[s.platform] : ""], ["Lobby type", s.access === "invito" ? "Invite only" : "Open"], ["Duration", "10 minutes from posting"]].map(([a, b]) => (
                    <div key={a} className="summary-row"><span>{a}</span><span>{b}</span></div>
                  ))}
                  <div className="summary-row"><span>Ranks</span><span className="summary-ranks">{s.ranks.map((r) => <span key={r} className="rank-label"><RankIcon rank={r} size={22} /><span>{RANK_EN[r]}</span></span>)}</span></div>
                </div>
              </div>
            )}
          </div>
          <div className="actions wizard-actions">
            <button className="button-base button-secondary" disabled={h === 0}><span className="key-chip">Esc</span>Back</button>
            <MainButton arrow style={{ transform: `scale(${1 - 0.06 * (s.pressNext ?? 0)})` }}>{h < 5 ? "Next" : "Post request"}</MainButton>
          </div>
        </div>
      </div>
    </main>
  );
};

/* Schermata dopo la pubblicazione (B() in pubblica-*.js) */
export const Published: React.FC<{ l: Lobby; secondsLeft: number }> = ({ l, secondsLeft }) => (
  <main className="page-shell">
    <div className="wizard-layout">
      <div>
        <div className="over">Post</div>
        <h1>Your request is live</h1>
        <div className="online-timer-block"><Timer s={secondsLeft} big /><TimeBar s={secondsLeft} /></div>
        <Spec l={l} />
        <div className="my-4"><Ranks ranks={l.ranks} /></div>
        <div className="over mb-3">Open</div>
        <CodePlate code={l.code} />
        <div className="actions">
          <MainButton>Squad complete</MainButton>
          <button className="button-base button-secondary">Cancel request</button>
        </div>
        <div className="notice info"><IInfo size={22} /><span>If someone is not a good fit, kick them from the game lobby. The post stays up until you close it or it expires.</span></div>
      </div>
    </div>
  </main>
);

/* Bacheca (de() in board-*.js) */
export const Board: React.FC<{
  lobbies: Lobby[]; renderCard?: (l: Lobby, i: number) => React.ReactNode; platform?: Platform | ""; myRank?: string;
}> = ({ lobbies, renderCard, platform = "", myRank = "All" }) => (
  <main className="page-shell">
    <div className="board-live-header"><div><div className="over">Board</div><h1>Missing someone?</h1></div></div>
    <p className="lead"><span className="info-icon" aria-hidden>i</span><span>Squads looking for one or more players. Pick a request and join the game lobby. Every request disappears after 10 minutes.</span></p>
    <div className="filters">
      <div className="filter-label"><span className="key-chip">F</span>Filter by</div>
      <div className="segment-strip">
        <button className={`button-base button-segment ${platform ? "" : "chosen"}`}>All</button>
        {(["pc", "ps5", "xbox", "console", "crossplay"] as Platform[]).map((p) => (
          <button key={p} className={`button-base button-segment ${platform === p ? "chosen" : ""}`}>{p === "pc" ? "PC" : p === "ps5" ? "PS5" : p === "xbox" ? "Xbox" : p === "console" ? "Console" : "Crossplay"}</button>
        ))}
      </div>
    </div>
    <div className="filters">
      {[["My rank", myRank], ["Lobby language", "All"], ["Style", "All"], ["Lobby type", "All"]].map(([a, b]) => (
        <label key={a} className="filter-drop"><span>{a}</span><select value={b} onChange={() => {}}><option>{b}</option></select></label>
      ))}
    </div>
    <button className="button-base button-plain section-bar"><span>Active lobbies <b>({lobbies.length})</b></span><IChevUp size={18} /></button>
    <div className="collapse open"><div className="collapse-inner">
      <div className="lobby-grid">{lobbies.map((l, i) => (renderCard ? renderCard(l, i) : <LobbyCard key={l.id} l={l} />))}</div>
    </div></div>
  </main>
);
