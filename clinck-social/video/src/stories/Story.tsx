import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BrandSymbol, FacilityBg } from "../components/ui";
import { R6Logo } from "../components/R6Logo";

/* Storie Instagram di Five Stack: un fotogramma 1080×1920 (JPG), testi in italiano.
   Un solo componente con 5 modelli, scelti da `template`; i testi arrivano come props dal JSON della storia
   (social/stories/<id>.json → campo `props`). Stile dei tre funnel:
     consiglio  = MOFU «Stack School» (facility + barre gialle di avviso)
     situazione = TOFU «LFG Struggles» (feed di telecamera, bianco e azzurro)
     bacheca    = BOFU «Squad Drop» (sito: facility, rosso, scheda di una richiesta)
     video      = anteprima del Reel del giorno (fotogramma del video + "Nuovo video")
     countdown  = prossimo video (giorno e ora)
   Zone sicure delle storie: niente testo importante nei 250 px in alto (nome del profilo) e nei 340 px in basso
   (barra delle risposte). Instagram non permette sticker via API: il richiamo al sito è testo ("link in bio"). */

export type StoryProps = {
  template: "consiglio" | "situazione" | "bacheca" | "video" | "countdown";
  tag?: string;          // etichetta in alto (es. "Stack School"); ogni modello ha la sua predefinita
  title: string;         // titolo grande; *parola* = parola evidenziata nel colore del modello
  lines?: string[];      // consiglio: 2-4 punti · situazione: 2-4 messaggi della chat · bacheca: ignorato
  punch?: string;        // riga finale (situazione: battuta; countdown: giorno e ora; video: invito)
  cta?: string;          // riga in fondo; predefinita "Link in bio · fivestack.eu"
  card?: { ranks: string[]; platform: string; lang: string; mic: boolean; style: string; slots: number }; // bacheca
  frame?: string;        // video: file in public/ (es. "stories/S261213B/frame.jpg")
  chat?: "discord";      // situazione: la chat è disegnata come Discord mobile (tema scuro), dentro la cornice della telecamera
  channel?: string;      // situazione + discord: nome del canale (predefinito "lfg-ranked")
  times?: string[];      // situazione + discord: orari dei messaggi ("21:04"); predefiniti a partire dalle 21:04
};

export const STORY_DEFAULT: StoryProps = {
  template: "consiglio",
  title: "Il tuo annuncio LFG deve dire *4 cose*",
  lines: ["Grado e piattaforma", "Ruolo che ti manca", "Microfono sì o no", "Quando giochi"],
};

const W = 1080;
const PAD = 80;
const TOP = 270;      // sotto la zona del nome del profilo
const BOTTOM = 360;   // sopra la barra delle risposte

const ACCENT: Record<StoryProps["template"], string> = {
  consiglio: "var(--yellow)", situazione: "var(--info)", bacheca: "var(--red-hi)", video: "var(--red-hi)", countdown: "var(--red-hi)",
};
const TAG: Record<StoryProps["template"], string> = {
  consiglio: "Stack School", situazione: "LFG Struggles", bacheca: "Squad Drop", video: "Nuovo video", countdown: "Prossimo video",
};

/* "*parola*" → parola nel colore del modello */
const Hl: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <>{text.split(/(\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("*") && p.endsWith("*") ? <span key={i} style={{ color }}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}</>
);

const Grain: React.FC<{ o?: number }> = ({ o = 0.45 }) => (
  <AbsoluteFill style={{ background: "var(--grain)", opacity: o, mixBlendMode: "overlay", pointerEvents: "none" }} />
);

const Tag: React.FC<{ label: string; tpl: StoryProps["template"] }> = ({ label, tpl }) => {
  const yellow = tpl === "consiglio", white = tpl === "situazione";
  const bg = yellow ? "var(--yellow)" : white ? "var(--fg)" : "var(--grain), var(--sel-grad)";
  const line = yellow ? "var(--warn)" : white ? "var(--info)" : "var(--red-hi)";
  const ink = yellow || white ? "var(--notice-fg)" : "var(--fg)";
  return (
    <div style={{ position: "absolute", left: PAD, top: TOP, display: "flex", height: 84 }}>
      <div style={{ background: bg, borderBottom: `6px solid ${line}`, display: "flex", alignItems: "center", padding: "0 28px" }}>
        <span className="fs-head" style={{ fontSize: 50, color: ink }}>{label}</span>
      </div>
    </div>
  );
};

const Foot: React.FC<{ cta?: string; color: string }> = ({ cta, color }) => (
  <div style={{ position: "absolute", left: PAD, right: PAD, bottom: BOTTOM, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <BrandSymbol size={54} fill5={0.45} />
      <span className="fs-head" style={{ fontSize: 50 }}>Five Stack</span>
    </span>
    <span className="fs-head" style={{ fontSize: 44, color }}>{cta ?? "Link in bio · fivestack.eu"}</span>
  </div>
);

/* Titolo: la dimensione scende con la lunghezza, così i testi lunghi restano su 2-3 righe */
/* "[R6]" (o "[R6:siege]", "[R6:emblem]") in fondo al titolo → logo di Rainbow Six su una riga sua, in grande, sotto la frase.
   Es. "3 modi per trovare il *quinto* su [R6]" → "3 MODI PER TROVARE IL QUINTO SU" e sotto il logo. */
const R6_TOKEN = /\s*\[R6(?::(\w+))?\]\s*/;
const Title: React.FC<{ text: string; color: string; size?: number }> = ({ text, color, size = 130 }) => {
  const m = text.match(R6_TOKEN);
  const words = text.replace(R6_TOKEN, " ").trim();
  const n = words.replace(/\*/g, "").length;
  const fs = n > 44 ? size * 0.72 : n > 30 ? size * 0.85 : size;
  return (
    <div>
      <div className="fs-head" style={{ fontSize: fs, lineHeight: 0.95 }}><Hl text={words} color={color} /></div>
      {m ? <R6Logo height={m[1] === "emblem" ? 230 : 150} variant={m[1]} style={{ marginTop: 34 }} /> : null}
    </div>
  );
};

/* Colonna dei contenuti fra etichetta e piede: i blocchi si impilano e non si sovrappongono mai. */
const Col: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 70 }) => (
  <div style={{ position: "absolute", left: PAD, right: PAD, top: TOP + 150, bottom: BOTTOM + 110, display: "flex", flexDirection: "column", gap }}>
    {children}
  </div>
);
const Punch: React.FC<{ text?: string }> = ({ text }) =>
  text ? <div style={{ marginTop: "auto", font: "700 48px/1.25 var(--ui)", color: "var(--text-soft)" }}>{text}</div> : null;

/* ------------------------------------------------------------------ consiglio (MOFU) */
const AlertGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
  </svg>
);

const Consiglio: React.FC<StoryProps> = (p) => (
  <AbsoluteFill>
    <FacilityBg />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10cc, #0a0c1066 40%, #0a0c10dd)" }} />
    <Col gap={56}>
    <Title text={p.title} color="var(--yellow)" />
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {(p.lines ?? []).slice(0, 4).map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, background: "var(--yellow)", color: "var(--notice-fg)",
          padding: "18px 26px", borderBottom: "8px solid var(--warn)" }}>
          <span className="fs-head" style={{ fontSize: 60, color: "var(--notice-fg)", width: 46 }}>{i + 1}</span>
          <AlertGlyph size={46} />
          <span className="fs-head" style={{ fontSize: 54, color: "var(--notice-fg)" }}>{l}</span>
        </div>
      ))}
    </div>
    <Punch text={p.punch} />
    </Col>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ situazione: chat di Discord (prop chat: "discord")
   Ricostruzione di Discord mobile, tema scuro (stessa di E01/E02: colori ufficiali, avatar Clyde, gg sans → Figtree).
   Come in Discord, i messaggi consecutivi dello stesso autore a meno di 7 minuti si raggruppano senza nome. */
const DC = { chat: "#313338", top: "#2b2d31", input: "#383a40", text: "#dbdee1", name: "#f2f3f5", time: "#949ba4", icon: "#b5bac1", muted: "#80848e" };
const D_AV = ["#5865f2", "#3ba55c", "#faa61a", "#ed4245", "#eb459e", "#757e8a"];
const D_ROLE = ["#f2f3f5", "#3498db", "#2ecc71", "#e91e63", "#f1c40f", "#9b59b6"];
// Clyde, dal logo ufficiale (Simple Icons, public/episodes/E01/discord.svg)
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
const DIc: React.FC<{ d: string; size: number; color?: string }> = ({ d, size, color = DC.icon }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>
);
const D_IC = {
  menu: "M4 6h16M4 12h16M4 18h16", hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17", chev: "M9 6l6 6-6 6",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4.2-4.2",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  plus: "M12 5v14M5 12h14", gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7c2.5 0 5 0 5-1.2C17 3.5 13.5 4 12 7",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
};
const toMin = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + (m || 0); };

const DiscordChat: React.FC<{ lines: string[]; channel: string; times?: string[] }> = ({ lines, channel, times }) => {
  const msgs = lines.map((m, i) => {
    const [name, ...rest] = m.includes(":") ? m.split(":") : ["player", m];
    const t = times?.[i] ?? `21:${String(4 + i).padStart(2, "0")}`;
    return { name: name.trim(), text: rest.join(":").trim(), t };
  });
  const authors = [...new Set(msgs.map((m) => m.name))];
  const AVSZ = 68;
  return (
    <div style={{ flexShrink: 0, background: DC.chat, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 80px #000c, 0 0 0 2px #ffffff14" }}>
      {/* intestazione del canale */}
      <div style={{ height: 86, background: DC.top, borderBottom: "2px solid #1f2023", display: "flex", alignItems: "center", gap: 16, padding: "0 30px" }}>
        <DIc d={D_IC.menu} size={44} />
        <DIc d={D_IC.hash} size={40} color={DC.muted} />
        <span style={{ font: "700 36px var(--ui)", color: DC.name, marginLeft: -4 }}>{channel}</span>
        <DIc d={D_IC.chev} size={30} color={DC.muted} />
        <span style={{ flex: 1 }} />
        <DIc d={D_IC.search} size={42} />
        <span style={{ width: 8 }} />
        <DIc d={D_IC.people} size={44} />
      </div>
      {/* messaggi */}
      <div style={{ padding: "8px 0 16px" }}>
        {msgs.map((m, i) => {
          const prev = msgs[i - 1];
          const grouped = !!prev && prev.name === m.name && Math.abs(toMin(m.t) - toMin(prev.t)) < 7;
          const k = authors.indexOf(m.name);
          return (
            <div key={i} style={{ display: "flex", gap: 22, padding: grouped ? "0 30px 4px" : "16px 30px 4px" }}>
              <div style={{ width: AVSZ, flexShrink: 0 }}>
                {grouped ? null : (
                  <div style={{ width: AVSZ, height: AVSZ, borderRadius: "50%", background: D_AV[k % D_AV.length], display: "grid", placeItems: "center" }}>
                    <svg viewBox="0 0 24 24" width={AVSZ * 0.6} height={AVSZ * 0.6}><path d={CLYDE} fill="#fff" /></svg>
                  </div>
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                {grouped ? null : (
                  <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: -4 }}>
                    <span style={{ font: "600 33px var(--ui)", color: D_ROLE[(k + 1) % D_ROLE.length] }}>{m.name}</span>
                    <span style={{ font: "500 23px var(--ui)", color: DC.time }}>Oggi alle {m.t}</span>
                  </div>
                )}
                <div style={{ font: "500 33px/42px var(--ui)", color: DC.text }}>{m.text}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* barra per scrivere */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 22px 20px" }}>
        <div style={{ width: 66, height: 66, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center", flexShrink: 0 }}><DIc d={D_IC.plus} size={38} /></div>
        <div style={{ width: 66, height: 66, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center", flexShrink: 0 }}><DIc d={D_IC.gift} size={34} /></div>
        <div style={{ flex: 1, minWidth: 0, height: 66, borderRadius: 33, background: DC.input, display: "flex", alignItems: "center", padding: "0 20px 0 26px" }}>
          <span style={{ font: "500 27px var(--ui)", color: DC.time, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Scrivi in #{channel}</span>
          <DIc d={D_IC.smile} size={36} />
        </div>
        <div style={{ width: 66, height: 66, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center", flexShrink: 0 }}><DIc d={D_IC.mic} size={34} /></div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ situazione (TOFU) */
const Situazione: React.FC<StoryProps> = (p) => {
  const msgs = (p.lines ?? []).slice(0, 4);
  const discord = p.chat === "discord";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, #1a2230 0%, #0b0e14 70%, #050608 100%)" }} />
      <Col gap={discord ? 40 : 60}>
      <Title text={p.title} color="var(--info)" size={discord ? 100 : 120} />
      {discord ? <DiscordChat lines={msgs} channel={p.channel ?? "lfg-ranked"} times={p.times} /> : (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {msgs.map((m, i) => {
          const [name, ...rest] = m.includes(":") ? m.split(":") : ["player", m];
          const text = rest.join(":").trim();
          const me = /^(tu|io|you)$/i.test(name.trim()); // i messaggi di "Tu" in bianco, come nel TOFU
          const ink = me ? "var(--plate-fg)" : "var(--fg)";
          return (
            <div key={i} style={{ display: "flex", gap: 24, alignItems: "center", padding: "20px 26px", background: me ? "var(--fg)" : "#ffffff08",
              border: `2px solid ${me ? "var(--fg)" : "#ffffff2e"}`, borderLeft: me ? "12px solid var(--info)" : "2px solid #ffffff2e" }}>
              <div style={{ width: 84, height: 84, flexShrink: 0, border: `3px solid ${me ? "var(--plate-fg)" : "#ffffff55"}`, display: "grid", placeItems: "center" }}>
                <span className="fs-head" style={{ fontSize: 48, color: ink }}>{name.trim()[0]}</span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="fs-head" style={{ fontSize: 38, color: me ? "var(--plate-fg)" : "var(--muted)" }}>{name.trim()}</div>
                <div style={{ font: "700 42px/1.2 var(--ui)", color: ink }}>{text}</div>
              </div>
            </div>
          );
        })}
      </div>
      )}
      {p.punch ? (
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "center", paddingBottom: 20 }}>
          <div style={{ transform: "rotate(-4deg)", border: "8px solid var(--info)", padding: "12px 36px" }}>
            <span className="fs-head" style={{ fontSize: discord ? 72 : 84, color: "var(--info)" }}>{p.punch}</span>
          </div>
        </div>
      ) : null}
      </Col>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", opacity: 0.5 }} />
      <div style={{ position: "absolute", right: PAD, top: TOP + 18, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--red-hi)" }} />
        <span className="fs-head" style={{ fontSize: 42 }}>Rec · Cam 04</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ bacheca (BOFU) */
const RANK = ["rame", "bronzo", "argento", "oro", "platino", "smeraldo", "diamante", "campione"];
const PLAT: Record<string, string> = { pc: "PC", ps5: "PS5", xbox: "Xbox", console: "Console", crossplay: "Crossplay" };

/* Scheda di una richiesta della bacheca. `note` (facoltativa) = testo dell'annuncio, mostrato fra virgolette in cima. */
const LfgCard: React.FC<{ card?: StoryProps["card"]; note?: string }> = ({ card, note }) => {
  const c = card ?? { ranks: ["oro", "platino"], platform: "pc", lang: "it", mic: true, style: "competitivo", slots: 1 };
  const ranks = c.ranks.filter((r) => RANK.includes(r));
  const chip = (t: string) => (
    <span style={{ background: "var(--row)", border: "2px solid var(--line-2)", padding: "10px 20px" }}>
      <span className="fs-head" style={{ fontSize: 40 }}>{t}</span>
    </span>
  );
  return (
      <div style={{ background: "#0d1016f0", border: "2px solid var(--line-2)",
        borderBottom: "10px solid var(--red-hi)", padding: "40px 44px", display: "flex", flexDirection: "column", gap: 30, boxShadow: "0 30px 80px #000c" }}>
        {note ? <div style={{ font: "italic 700 46px/1.25 var(--ui)", color: "var(--text-soft)" }}>“{note}”</div> : null}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="fs-head" style={{ fontSize: 60 }}>Cerca <span style={{ color: "var(--red-hi)" }}>{c.slots}</span> {c.slots === 1 ? "giocatore" : "giocatori"}</span>
          <span style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{ width: 26, height: 64, background: i < 5 - c.slots ? "var(--fg)" : "transparent", border: `3px solid ${i < 5 - c.slots ? "var(--fg)" : "var(--red-hi)"}` }} />
            ))}
          </span>
        </div>
        <div style={{ display: "flex", gap: 18 }}>
          {ranks.map((r) => <Img key={r} src={staticFile(`ranks/${r}.png`)} style={{ width: 150, height: 150, objectFit: "contain" }} />)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {chip(PLAT[c.platform] ?? c.platform)}{chip(c.lang.toUpperCase())}{chip(c.mic ? "Microfono" : "Senza microfono")}{chip(c.style)}
        </div>
      </div>
  );
};

const Bacheca: React.FC<StoryProps> = (p) => {
  return (
    <AbsoluteFill>
      <FacilityBg />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10cc, #0a0c1055 45%, #0a0c10e6)" }} />
      <Col>
      <Title text={p.title} color="var(--red-hi)" />
      <LfgCard card={p.card} />
      <Punch text={p.punch} />
      </Col>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ video (anteprima del Reel) */
/* Il fotogramma del Reel ha già i suoi testi: a tutto schermo resta solo sfocato e scuro, e nitido sta dentro una
   scheda 9:16 fra titolo e bottone, così i testi della storia non si sovrappongono mai a quelli del video. */
const Video: React.FC<StoryProps> = (p) => (
  <AbsoluteFill>
    {p.frame ? <Img src={staticFile(p.frame)} style={{ width: W, height: 1920, objectFit: "cover", filter: "blur(36px) brightness(0.45)", transform: "scale(1.1)" }} /> : <FacilityBg />}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10ee 0%, #0a0c1099 35%, #0a0c1099 60%, #0a0c10f2 100%)" }} />
    <Col gap={50}>
    <Title text={p.title} color="var(--red-hi)" size={120} />
    {p.frame ? (
      <div style={{ flex: 1, minHeight: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ height: "100%", aspectRatio: "9 / 16", position: "relative", overflow: "hidden", borderBottom: "8px solid var(--red-hi)",
          boxShadow: "0 30px 80px #000c", outline: "2px solid #ffffff22" }}>
          <Img src={staticFile(p.frame)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
    ) : p.card ? (
      /* senza fotogramma: la scena del Reel ricostruita con la scheda della bacheca (lines[0] = testo dell'annuncio) */
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <LfgCard card={p.card} note={p.lines?.[0]} />
      </div>
    ) : null}
    <div style={{ marginTop: p.frame || p.card ? 0 : "auto", display: "flex", justifyContent: "center", paddingBottom: 30 }}>
      <div style={{ background: "var(--grain), var(--sel-grad)", borderBottom: "8px solid var(--red-hi)", padding: "20px 46px", display: "flex", alignItems: "center", gap: 22 }}>
        <svg width="56" height="56" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
        <span className="fs-head" style={{ fontSize: 70 }}>{p.punch ?? "Guardalo sul profilo"}</span>
      </div>
    </div>
    </Col>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ countdown */
const Countdown: React.FC<StoryProps> = (p) => (
  <AbsoluteFill>
    <FacilityBg />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c10dd, #0a0c1077 45%, #0a0c10e6)" }} />
    <Col gap={110}>
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <span className="fs-head" style={{ fontSize: 66, color: "var(--muted)" }}>Esce</span>
      <span className="fs-head" style={{ fontSize: 200, color: "var(--red-hi)", lineHeight: 0.9 }}>{p.punch ?? "Domani 18:00"}</span>
    </div>
    <Title text={p.title} color="var(--fg)" size={110} />
    </Col>
  </AbsoluteFill>
);

const BODY = { consiglio: Consiglio, situazione: Situazione, bacheca: Bacheca, video: Video, countdown: Countdown };

export const Story: React.FC<StoryProps> = (props) => {
  const p = { ...STORY_DEFAULT, ...props };
  const Body = BODY[p.template] ?? Consiglio;
  const accent = ACCENT[p.template];
  return (
    <AbsoluteFill style={{ background: "#0a0c10", overflow: "hidden" }}>
      <Body {...p} />
      <Tag label={p.tag ?? TAG[p.template]} tpl={p.template} />
      <Foot cta={p.cta} color={accent} />
      <Grain />
    </AbsoluteFill>
  );
};
