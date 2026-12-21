/* ET02 · TOFU del martedì «LFG Struggles» · "Level 5 to post." (15 s, taglio "Game Over").
   Script T-B in social/SCRIPT-MARTEDI.md. In stile E01/ET01: problema nel primo fotogramma, tre colpi sul drop, fivestack.eu in chiusura.
   Cornice: feed di telecamera dell'identità TOFU (scanline, mirini, REC, bianco e azzurro) che inquadra lo schermo del telefono.
   Dentro, l'app mobile di Discord in tema scuro ricostruita in HTML/CSS:
   - schermata d'invito ("You've been invited to join", sigla del server senza icona, "Accept Invite");
   - canale #rules con l'embed del bot (muro di regole che scorre) e la reazione ✅ per verificarsi;
   - schermata di onboarding "Channels & Roles" con le domande regione, grado (icone dei gradi del sito) e piattaforma;
   - canale #lfg-ranked: il messaggio si scrive, il bot risponde "Only you can see this" e la barra reale
     "You do not have permission to send messages in this channel.".
   Sopra, la didascalia dei passaggi "Step 1/5 … 5/5" con 5 barre che si riempiono (eco delle 5 barre di Five Stack).
   Emoji Twemoji (CC-BY 4.0) e logo Clyde (Simple Icons, CC0) in public/episodes/ET02, fonti in SOURCES.md.
   Server, bot, utenti e numeri sono inventati. Colpi sui battiti di FUNNEL_MUSIC.tofu (drop a 10.0 s). */
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { BrandSymbol, FiveStackLogo } from "../components/ui";
import { R6Logo } from "../components/R6Logo";
import { backOut, clamp01, easeOut, hit, hits, lerp, prog, shake, siteEase, useTime } from "../lib/anim";
import { FUNNEL_MUSIC } from "../funnelMusic";

const MUS = FUNNEL_MUSIC.tofu;
const BT = MUS.beats;
export const ET02_SECONDS = MUS.dur; // 15 s

/* ------------------------------------------------------------------ tempi (sui battiti) */
export const T = {
  join: BT[2],      // 1.18  tocco su "Accept Invite"
  rules: BT[3],     // 1.70  #rules, il muro di testo scorre (step 1)
  check1: BT[5],    // 2.69  step 1 fatto → step 2
  react: BT[6],     // 3.18  tocco sulla reazione ✅ (step 2 fatto)
  onboard: BT[7],   // 3.69  onboarding, step 3 regione
  eu: BT[8],        // 4.18  EU
  s4: BT[9],        // 4.69  step 4 grado
  plat: BT[10],     // 5.18  Platinum
  s5: BT[11],       // 5.69  step 5 piattaforma
  pc: BT[12],       // 6.18  PC
  lfg: BT[13],      // 6.69  finalmente #lfg-ranked
  type: BT[14],     // 7.20  si scrive l'annuncio
  send: BT[16],     // 8.27  invio
  denied: BT[17],   // 8.80  bloccato: permesso negato + "Reach Level 5"
  drop: MUS.drop,   // 10.0
  w1: BT[20],       // 10.36 "Rules."
  w2: BT[21],       // 10.84 "Roles."
  w3: BT[22],       // 11.40 "Level 5."
  outro: BT[23],    // 11.98
  fill: BT[24],     // 12.52 la 5a barra si riempie
  line: BT[25],     // 13.00 "You just wanted a 5th."
  url: BT[26],      // 13.51 fivestack.eu
};

/* ------------------------------------------------------------------ palette Discord (tema scuro, come E01/ET01) */
const DC = {
  chat: "#313338", side: "#2b2d31", dark: "#1e1f22", embed: "#2b2d31", text: "#dbdee1", name: "#f2f3f5", sub: "#b5bac1",
  time: "#949ba4", muted: "#80848e", blurple: "#5865f2", blurpleDk: "#4752c4", input: "#383a40", green: "#23a55a", link: "#00a8fc", line: "#1f2023",
};
const LINE = "LF1 ranked · plat · EU · mic";

/* Clyde da Simple Icons (CC0), file in public/episodes/ET02/discord.svg */
const CLYDE = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";

/* Orologio della scena: 23:41:00 a t=0, scorre a 6x */
const clock = (t: number) => {
  const s = 23 * 3600 + 41 * 60 + Math.max(0, t) * 6;
  const hh = Math.floor(s / 3600) % 24, mm = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
};

/* ------------------------------------------------------------------ piccoli pezzi */
const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 54, color = DC.sub, sw = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const IC = {
  hash: "M10 3 8 21M16 3l-2 18M4 8.5h17M3 15.5h17",
  menu: "M4 6h16M4 12h16M4 18h16",
  people: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.9 3 5.6",
  plus: "M12 5v14M5 12h14",
  send: "M4 12l16-8-6 16-3-7z",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  back: "M15 5l-7 7 7 7",
  lock: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
};
const Tw: React.FC<{ c: string; size: number; style?: React.CSSProperties }> = ({ c, size, style }) => (
  <Img src={staticFile(`episodes/ET02/tw-${c}.svg`)} style={{ width: size, height: size, display: "inline-block", verticalAlign: "middle", ...style }} />
);
const Avatar: React.FC<{ size: number; bg: string }> = ({ size, bg }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={CLYDE} fill="#fff" /></svg>
  </div>
);
const AppBadge: React.FC = () => (
  <span style={{ background: DC.blurple, color: "#fff", font: "700 22px var(--ui)", borderRadius: 6, padding: "2px 9px", letterSpacing: 0.5 }}>APP</span>
);
const Msg: React.FC<{ av: string; name: string; color?: string; time: string; bot?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ av, name, color = DC.name, time, bot, children, style }) => (
  <div style={{ display: "flex", gap: 26, padding: "18px 34px", ...style }}>
    <Avatar size={84} bg={av} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ font: "700 36px var(--ui)", color }}>{name}</span>
        {bot ? <AppBadge /> : null}
        <span style={{ font: "500 26px var(--ui)", color: DC.time }}>{time}</span>
      </div>
      <div style={{ font: "500 36px/1.35 var(--ui)", color: DC.text, marginTop: 4 }}>{children}</div>
    </div>
  </div>
);
const ChannelHeader: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ height: 112, display: "flex", alignItems: "center", gap: 16, padding: "0 30px", background: DC.chat, borderBottom: `2px solid ${DC.line}`, flexShrink: 0 }}>
    <Icon d={IC.menu} size={52} color={DC.sub} />
    <Icon d={IC.hash} size={50} color={DC.muted} />
    <span style={{ font: "700 44px var(--ui)", color: DC.name }}>{name}</span>
    <span style={{ flex: 1 }} />
    <Icon d={IC.people} size={54} color={DC.sub} />
  </div>
);
const TapRing: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const d = t - at;
  if (d < -0.12 || d > 0.35) return null;
  const r = d < 0 ? 34 : 34 + 60 * easeOut(clamp01(d / 0.35));
  const o = d < 0 ? 1 - Math.abs(d) / 0.12 : 1 - clamp01(d / 0.35);
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", zIndex: 16,
    border: "6px solid #fff", background: "#ffffff33", opacity: o * 0.95, boxShadow: "0 0 30px #0008" }} />;
};

/* ------------------------------------------------------------------ scena 1: invito al server (hook) */
const InviteScene: React.FC<{ t: number; h: number }> = ({ t, h }) => {
  const press = hit(t, T.join, 0.35);
  const pressed = t >= T.join - 0.05;
  const pulse = 0.5 + 0.5 * Math.sin(t * 9); // il bottone "respira" finché non si preme
  return (
    <AbsoluteFill style={{ background: DC.dark }}>
      <AbsoluteFill style={{ opacity: 0.06 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <svg key={i} viewBox="0 0 24 24" width={150} height={150} style={{ position: "absolute", left: (i % 4) * 270 - 30 + ((Math.floor(i / 4) % 2) * 130), top: Math.floor(i / 4) * 260 + 20 - t * 18, transform: `rotate(${(i * 37) % 40 - 20}deg)` }}>
            <path d={CLYDE} fill="#fff" />
          </svg>
        ))}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 50, right: 50, top: Math.max(40, (h - 640) / 2), background: DC.chat, borderRadius: 18, padding: "50px 50px 46px", textAlign: "center", boxShadow: "0 12px 50px #000a" }}>
        {/* server senza icona: Discord mostra la sigla */}
        <div style={{ width: 150, height: 150, borderRadius: 44, background: DC.blurple, margin: "0 auto 28px", display: "grid", placeItems: "center", font: "600 56px var(--ui)", color: "#fff" }}>RSF</div>
        <div style={{ font: "500 34px var(--ui)", color: DC.sub }}>You've been invited to join</div>
        <div style={{ font: "800 64px var(--ui)", color: DC.name, marginTop: 8 }}>Rainbow Six Fanbase</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 36, marginTop: 18, font: "500 32px var(--ui)", color: DC.sub }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 20, height: 20, borderRadius: "50%", background: DC.green }} />2,431 Online</span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 20, height: 20, borderRadius: "50%", background: DC.muted }} />48,902 Members</span>
        </div>
        <div style={{ marginTop: 44, height: 104, borderRadius: 12, background: pressed ? DC.blurpleDk : DC.blurple, display: "grid", placeItems: "center",
          font: "700 40px var(--ui)", color: "#fff", transform: `scale(${1 - 0.05 * press + (pressed ? 0 : 0.015 * pulse)})`,
          boxShadow: pressed ? undefined : `0 0 ${20 + 20 * pulse}px #5865f288` }}>
          {pressed ? "Joining…" : "Accept Invite"}
        </div>
      </div>
      <TapRing t={t} at={T.join} x={500} y={Math.max(40, (h - 640) / 2) + 590} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 2: #rules + reazione ✅ */
const RULES = [
  "Be respectful. No toxicity, slurs or harassment.",
  "English only in public channels.",
  "No spam, no self-promo, no DM advertising.",
  "Use the correct LFG channel for your rank.",
  "One LFG post every 30 minutes.",
  "No smurfs, boosting or account selling.",
  "Mic required for ranked LFG.",
  "Do not ping @everyone or staff.",
  "Nicknames must match your Ubisoft name.",
  "No NSFW content in any channel.",
  "Staff decisions are final.",
  "No politics or real-world drama.",
  "Keep clips and highlights in #clips.",
  "Read the pinned messages in every channel.",
  "No begging for roles or levels.",
  "Report problems with /ticket, not in chat.",
  "Breaking rules = warn → mute → ban.",
];
const RulesScene: React.FC<{ t: number; h: number }> = ({ t, h }) => {
  const scroll = easeOut(prog(t, T.rules + 0.08, T.check1 - T.rules - 0.12)); // il muro scorre fino in fondo prima della spunta
  const reacted = t >= T.react;
  const pop = backOut(prog(t, T.react, 0.25), 2.2);
  const bodyH = h - 112 - 104;
  return (
    <AbsoluteFill style={{ background: DC.chat, display: "flex", flexDirection: "column" }}>
      <ChannelHeader name="rules" />
      <div style={{ position: "relative", height: bodyH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, transform: `translateY(${(1 - scroll) * 700}px)` }}>
          <Msg av={DC.blurple} name="LFG Hub Bot" bot time="Today at 12:00 AM">
            <div style={{ marginTop: 10, background: DC.embed, borderLeft: `8px solid ${DC.blurple}`, borderRadius: 8, padding: "24px 28px 26px" }}>
              <div style={{ font: "800 38px var(--ui)", color: DC.name, display: "flex", alignItems: "center", gap: 14 }}><Tw c="1f4dc" size={44} /> SERVER RULES</div>
              {RULES.map((r, i) => (
                <div key={i} style={{ font: "500 33px/1.4 var(--ui)", color: DC.text, marginTop: 12 }}><b style={{ color: DC.name }}>{i + 1}.</b> {r}</div>
              ))}
            </div>
          </Msg>
          <Msg av={DC.blurple} name="LFG Hub Bot" bot time="Today at 12:00 AM">
            React with <Tw c="2705" size={40} /> below to verify and unlock the server.
            <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 18px", borderRadius: 14,
                background: reacted ? "#5865f24d" : DC.embed, border: `3px solid ${reacted ? DC.blurple : "transparent"}`, transform: `scale(${reacted ? pop : 1})` }}>
                <Tw c="2705" size={44} />
                <span style={{ font: "700 34px var(--ui)", color: reacted ? "#c9cdfb" : DC.sub }}>{reacted ? "12,848" : "12,847"}</span>
              </div>
            </div>
          </Msg>
        </div>
      </div>
      <div style={{ height: 104, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", background: DC.chat }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Icon d={IC.plus} size={40} color={DC.sub} sw={2.6} /></div>
        <div style={{ flex: 1, height: 76, borderRadius: 38, background: DC.input, display: "flex", alignItems: "center", padding: "0 30px", font: "500 32px var(--ui)", color: DC.time }}>
          <Icon d={IC.lock} size={34} color={DC.time} /><span style={{ marginLeft: 12 }}>You can't send messages here</span>
        </div>
      </div>
      <TapRing t={t} at={T.react} x={230} y={h - 104 - 66} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 3: onboarding "Channels & Roles" */
type Opt = { label: string; icon: React.ReactNode };
const RankIcon: React.FC<{ f: string }> = ({ f }) => <Img src={staticFile(`ranks/${f}.png`)} style={{ width: 52, height: 52, objectFit: "contain" }} />;
const QUESTIONS: { q: string; at: number; pick: number; tap: number; opts: Opt[] }[] = [
  { q: "What region do you play in?", at: T.onboard, tap: T.eu, pick: 0, opts: [
    { label: "EU", icon: <Tw c="1f1ea-1f1fa" size={50} /> }, { label: "NA", icon: <Tw c="1f1fa-1f1f8" size={50} /> }, { label: "APAC", icon: <Tw c="1f30f" size={50} /> }] },
  { q: "What's your rank?", at: T.s4, tap: T.plat, pick: 1, opts: [
    { label: "Gold", icon: <RankIcon f="oro" /> }, { label: "Plat", icon: <RankIcon f="platino" /> }, { label: "Emerald", icon: <RankIcon f="smeraldo" /> }, { label: "Diamond", icon: <RankIcon f="diamante" /> }] },
  { q: "Which platform?", at: T.s5, tap: T.pc, pick: 0, opts: [
    { label: "PC", icon: <Tw c="1f5a5" size={50} /> }, { label: "PS5", icon: <Tw c="1f3ae" size={50} /> }, { label: "Xbox", icon: <Tw c="1f3ae" size={50} /> }] },
];
const OnboardScene: React.FC<{ t: number; h: number }> = ({ t, h }) => {
  const done = t >= T.pc + 0.15;
  return (
    <AbsoluteFill style={{ background: DC.chat }}>
      <div style={{ height: 112, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", borderBottom: `2px solid ${DC.line}` }}>
        <Icon d={IC.back} size={50} color={DC.sub} sw={2.6} />
        <span style={{ font: "700 40px var(--ui)", color: DC.name }}>Channels &amp; Roles</span>
      </div>
      <div style={{ padding: "18px 36px 0" }}>
        {QUESTIONS.map((Q, qi) => {
          const active = t >= Q.at - 0.05;
          const picked = t >= Q.tap;
          const cols = Q.opts.length;
          return (
            <div key={qi} style={{ marginTop: 26, opacity: active ? 1 : 0.35 }}>
              <div style={{ font: "800 40px var(--ui)", color: DC.name, display: "flex", alignItems: "center", gap: 12 }}>
                {Q.q}<span style={{ font: "500 28px var(--ui)", color: DC.time }}>Required</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16, marginTop: 18 }}>
                {Q.opts.map((o, oi) => {
                  const on = picked && oi === Q.pick;
                  const k = on ? backOut(prog(t, Q.tap, 0.22), 2) : 1;
                  return (
                    <div key={oi} style={{ position: "relative", height: 116, borderRadius: 10, background: on ? "#5865f233" : DC.side, border: `3px solid ${on ? DC.blurple : "#3f4147"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${k})` }}>
                      {o.icon}
                      <span style={{ font: "700 34px var(--ui)", color: DC.name }}>{o.label}</span>
                      {on ? (
                        <div style={{ position: "absolute", right: -10, top: -10, width: 40, height: 40, borderRadius: "50%", background: DC.blurple, display: "grid", placeItems: "center" }}>
                          <Icon d={IC.check} size={28} color="#fff" sw={3.6} />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 36, right: 36, bottom: 34, height: 100, borderRadius: 12, background: done ? DC.blurple : "#4e5058",
        display: "grid", placeItems: "center", font: "700 38px var(--ui)", color: done ? "#fff" : "#a5a9b1" }}>Finish</div>
      {/* tocchi: coordinate nella cornice dello schermo */}
      <TapRing t={t} at={T.eu} x={36 + 0.5 * (1000 - 72 - 32) / 3} y={282} />
      <TapRing t={t} at={T.plat} x={36 + 1.5 * ((1000 - 72 - 48) / 4) + 16} y={490} />
      <TapRing t={t} at={T.pc} x={36 + 0.5 * (1000 - 72 - 32) / 3} y={698} />
      <div style={{ display: "none" }}>{h}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scena 4: #lfg-ranked, bloccato */
/* Messaggio di blocco del bot (effimero), usato nella chat e nel riquadro ingrandito con il contorno rosso */
const BlockMsg: React.FC = () => (
  <div style={{ background: "#5865f20f", borderLeft: `4px solid ${DC.blurple}` }}>
    <Msg av="#3ba55c" name="LvL Bot" bot time="Today at 11:42 PM" style={{ paddingBottom: 6 }}>
      <Tw c="1f512" size={40} /> You cannot write until you've followed all <b style={{ color: DC.name }}>5 other channels</b>.
    </Msg>
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 34px 18px 144px", font: "500 26px var(--ui)", color: DC.time }}>
      <Icon d={IC.eye} size={30} color={DC.time} /> Only you can see this · <span style={{ color: DC.link }}>Dismiss message</span>
    </div>
  </div>
);
/* Zoom sul messaggio di blocco: la stessa riga esce dalla chat, si ingrandisce e si accende il contorno rosso */
const BlockZoom: React.FC<{ t: number }> = ({ t }) => {
  const at = T.denied + 0.2;
  if (t < at) return null;
  const z = siteEase(prog(t, at, 0.3));
  const red = siteEase(prog(t, at + 0.12, 0.25));
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 8);
  const k = lerp(1, 1.1, z) + 0.025 * easeOut(prog(t, at, 1.2));
  return (
    <>
      <AbsoluteFill style={{ background: "#000", opacity: 0.45 * z, zIndex: 18 }} />
      <div style={{ position: "absolute", left: 85, width: 910, top: BLOCK_Y, zIndex: 19, transform: `translateY(${-90 * z}px) scale(${k})`, transformOrigin: "50% 50%",
        background: DC.chat, border: `8px solid rgba(242,63,67,${red})`, borderRadius: 14, overflow: "hidden",
        boxShadow: `0 20px 60px #000c, 0 0 ${(20 + 30 * pulse) * red}px rgba(242,63,67,${0.7 * red})` }}>
        <BlockMsg />
      </div>
    </>
  );
};
const LfgScene: React.FC<{ t: number; h: number }> = ({ t, h }) => {
  const n = Math.round(LINE.length * clamp01((t - T.type) / (T.send - T.type - 0.12)));
  const typed = t < T.type ? "" : LINE.slice(0, n);
  const sent = t >= T.send;
  const denied = t >= T.denied;
  const eph = siteEase(prog(t, T.denied, 0.25));
  const lockPulse = hit(t, T.denied, 0.5);
  return (
    <AbsoluteFill style={{ background: DC.chat, display: "flex", flexDirection: "column" }}>
      <ChannelHeader name="lfg-ranked" />
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 10 }}>
          <Msg av="#ed4245" name="kraken77" color="#e67e22" time="Today at 11:38 PM">LF2 champ · NA · no mic</Msg>
          <Msg av="#3ba55c" name="LvL Bot" bot time="Today at 11:39 PM">GG <span style={{ color: "#c9cdfb", background: "#5865f24d", borderRadius: 6, padding: "0 6px" }}>@m4rco</span>, you just advanced to <b>level 6</b>!</Msg>
          <Msg av="#faa61a" name="m4rco" color="#2ecc71" time="Today at 11:40 PM">anyone emerald EU? need 1</Msg>
          {denied ? (
            <div style={{ opacity: eph, transform: `translateY(${(1 - eph) * 40}px)` }}><BlockMsg /></div>
          ) : null}
        </div>
      </div>
      <div style={{ height: 116, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", background: DC.chat, flexShrink: 0 }}>
        {denied ? (
          <div style={{ flex: 1, height: 84, borderRadius: 42, background: "#2b2d31", border: `3px solid ${lockPulse > 0 ? `rgba(242,63,67,${0.3 + 0.7 * lockPulse})` : "transparent"}`,
            display: "flex", alignItems: "center", gap: 14, padding: "0 28px", font: "500 29px var(--ui)", color: DC.time, whiteSpace: "nowrap" }}>
            <Icon d={IC.lock} size={34} color={DC.time} />You do not have permission to send messages in this channel.
          </div>
        ) : (
          <>
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: DC.input, display: "grid", placeItems: "center" }}><Icon d={IC.plus} size={42} color={DC.sub} sw={2.6} /></div>
            <div style={{ flex: 1, height: 84, borderRadius: 42, background: DC.input, display: "flex", alignItems: "center", padding: "0 30px", font: "500 36px var(--ui)", color: typed ? DC.text : DC.time, whiteSpace: "nowrap", overflow: "hidden" }}>
              {typed || "Message #lfg-ranked"}
              {!sent && t >= T.type ? <span style={{ display: "inline-block", width: 3, height: 42, background: DC.text, marginLeft: 3, opacity: Math.floor(t * 4) % 2 ? 1 : 0.2 }} /> : null}
            </div>
            <div style={{ width: 84, height: 84, borderRadius: "50%", background: typed ? DC.blurple : DC.input, display: "grid", placeItems: "center", transform: `scale(${1 - 0.12 * hit(t, T.send, 0.3)})` }}>
              <Icon d={IC.send} size={40} color="#fff" sw={2.4} />
            </div>
          </>
        )}
      </div>
      <TapRing t={t} at={T.send} x={1000 - 24 - 42} y={h - 58} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ cornice TOFU */
const rgb = (amp: number) => `${-amp}px 0 #ff4432bb, ${amp}px 0 #5ad1ffbb`;
const SeriesTag: React.FC = () => (
  <div style={{ position: "absolute", left: 44, top: 230, display: "flex", alignItems: "stretch", height: 72, zIndex: 30 }}>
    <div style={{ background: "var(--fg)", borderBottom: "6px solid var(--info)", display: "flex", alignItems: "center", padding: "0 24px" }}>
      <span className="fs-head" style={{ fontSize: 44, color: "var(--notice-fg)" }}>LFG Struggles</span>
    </div>
  </div>
);
const HudCorners: React.FC = () => {
  const L = 70, W = 5, color = "#ffffff66", inset = 40;
  const c = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
      {c({ left: inset, top: inset, borderLeft: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ right: inset, top: inset, borderRight: `${W}px solid ${color}`, borderTop: `${W}px solid ${color}` })}
      {c({ left: inset, bottom: inset, borderLeft: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
      {c({ right: inset, bottom: inset, borderRight: `${W}px solid ${color}`, borderBottom: `${W}px solid ${color}` })}
    </AbsoluteFill>
  );
};
const CamHud: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1530, display: "flex", justifyContent: "space-between", zIndex: 30 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--red-hi)", opacity: Math.sin(t * 6) > 0 ? 1 : 0.2 }} />
      <span className="fs-head" style={{ fontSize: 44 }}>Rec · Cam 04</span>
    </span>
    <span className="fs-head" style={{ fontSize: 44, color: "var(--info)" }}>{clock(t)}</span>
  </div>
);
const CamBg: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, #1a2230 0%, #0b0e14 70%, #050608 100%)" }} />;
const FlashAt: React.FC<{ t: number; at: number; max: number; d?: number }> = ({ t, at, max, d = 0.22 }) => {
  const o = hit(t, at, d) * max;
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, zIndex: 45, mixBlendMode: "screen" }} /> : null;
};
const slide = (t: number, at: number) => (1 - siteEase(prog(t, at, 0.22))) * 1080;

/* Didascalia dei passaggi: "Step n/5" + 5 barre che si riempiono, una per battito */
const STEPS: { at: number; tag: string; text: React.ReactNode }[] = [
  { at: T.rules, tag: "Step 1/5", text: <>Read <span style={{ color: "var(--info)" }}>#rules</span></> },
  { at: T.check1, tag: "Step 2/5", text: <>React <Tw c="2705" size={78} style={{ verticalAlign: "-8px" }} /> to verify</> },
  { at: T.onboard, tag: "Step 3/5", text: <>Pick your <span style={{ color: "var(--info)" }}>region</span></> },
  { at: T.s4, tag: "Step 4/5", text: <>Pick your <span style={{ color: "var(--info)" }}>rank</span></> },
  { at: T.s5, tag: "Step 5/5", text: <>Pick your <span style={{ color: "var(--info)" }}>platform</span></> },
  { at: T.lfg, tag: "Finally", text: <>Post in <span style={{ color: "var(--info)" }}>#lfg</span></> },
  { at: T.denied, tag: "Step 6?!", text: <>Reach <span style={{ color: "var(--info)" }}>Level 5</span></> },
];
const DONE_AT = [T.check1, T.react, T.eu, T.plat, T.pc];
const StepCaption: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.rules - 0.05 || t >= T.drop) return null;
  const idx = STEPS.reduce((m, s, i) => (t >= s.at ? i : m), 0);
  const s = STEPS[idx];
  const inP = siteEase(prog(t, s.at, 0.2));
  const boxIn = siteEase(prog(t, T.rules - 0.05, 0.25));
  const warn = idx === STEPS.length - 1;
  return (
    <div style={{ position: "absolute", left: 44, right: 140, top: 326, zIndex: 22, background: "#0b0e14e0", borderLeft: `10px solid ${warn ? "var(--red-hi)" : "var(--info)"}`,
      padding: "18px 30px 22px", opacity: boxIn, transform: `translateX(${(1 - boxIn) * -60}px)`, boxShadow: "0 10px 40px #000a" }}>
      <div style={{ opacity: inP, transform: `translateX(${(1 - inP) * -40}px)` }}>
        <div className="fs-head" style={{ fontSize: 50, color: warn ? "var(--red-hi)" : "var(--info)" }}>{s.tag}</div>
        <div className="fs-head" style={{ fontSize: 96, lineHeight: 1, whiteSpace: "nowrap", textShadow: rgb(2 + 10 * hit(t, s.at, 0.35)) }}>{s.text}</div>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        {DONE_AT.map((at, i) => {
          const f = siteEase(prog(t, at, 0.18));
          return (
            <div key={i} style={{ flex: 1, height: 20, background: "#ffffff22", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, width: `${f * 100}%`, background: warn ? "var(--red-hi)" : "var(--fg)", boxShadow: `0 0 ${16 * hit(t, at, 0.4)}px #fff` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ composizione verticale */
const SCREEN = { x: 40, w: 1000, bottom: 1500 };
const BLOCK_Y = 1150; // dove sta il messaggio di blocco nella chat (coordinate della cornice)
export const ET02: React.FC = () => {
  const t = useTime();
  const inApps = t < T.outro;
  const dim = 1 - 0.65 * siteEase(prog(t, T.drop, 0.12));
  const shk = shake(t, 22 * hits(t, [T.denied, T.w1, T.w2, T.w3], 0.4) + 7 * hits(t, [T.join, T.check1, T.react, T.eu, T.plat, T.pc, T.send], 0.22));
  const r = siteEase(prog(t, T.rules - 0.08, 0.3));
  const top = lerp(800, 600, r);
  const h = SCREEN.bottom - top;
  const words = [{ at: T.w1, w: "Rules." }, { at: T.w2, w: "Roles." }, { at: T.w3, w: "Level 5." }];
  const hookO = 1 - prog(t, T.rules - 0.12, 0.15);
  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      <Audio src={staticFile(MUS.file)} />
      {inApps ? (
        <AbsoluteFill style={{ transform: `translate(${shk.x}px, ${shk.y}px)` }}>
          <CamBg />
          {/* lo schermo del telefono inquadrato dalla telecamera */}
          <div style={{ position: "absolute", left: SCREEN.x, width: SCREEN.w, top, height: h, overflow: "hidden", opacity: dim,
            border: "3px solid #ffffff26", boxShadow: "0 20px 80px #000c" }}>
            {t < T.rules + 0.25 ? <InviteScene t={t} h={h} /> : null}
            {t >= T.rules && t < T.onboard + 0.25 ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.rules)}px)` }}><RulesScene t={t} h={h} /></AbsoluteFill> : null}
            {t >= T.onboard && t < T.lfg + 0.25 ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.onboard)}px)` }}><OnboardScene t={t} h={h} /></AbsoluteFill> : null}
            {t >= T.lfg ? <AbsoluteFill style={{ transform: `translateX(${slide(t, T.lfg)}px)` }}><LfgScene t={t} h={h} /></AbsoluteFill> : null}
          </div>
          {t < T.drop ? <BlockZoom t={t} /> : null}

          {/* hook: frase grande già piena nel fotogramma 0 */}
          {hookO > 0 ? (
            <div style={{ position: "absolute", left: 60, right: 140, top: 330, zIndex: 20, opacity: hookO }}>
              <div className="fs-head" style={{ fontSize: 112, lineHeight: 0.95, whiteSpace: "nowrap", color: "var(--fg)", textShadow: `${rgb(3 + 6 * Math.abs(Math.sin(t * 7)))}, 0 8px 30px #000` }}>
                Joined an<br />LFG server.<br /><span style={{ color: "var(--info)" }}>Just to post<br />1 message.</span>
              </div>
            </div>
          ) : null}

          <StepCaption t={t} />

          {/* parole sul drop */}
          {t >= T.w1 ? (
            <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", paddingBottom: 160, paddingRight: 40, zIndex: 20 }}>
              {words.map(({ at, w }, i) => (
                <div key={w} className="fs-head" style={{ fontSize: 220, lineHeight: 0.98, color: i === 2 ? "var(--info)" : "var(--fg)", visibility: t >= at ? "visible" : "hidden",
                  transform: `scale(${lerp(1.7, 1, backOut(prog(t, at, 0.2), 1.2))})`, opacity: prog(t, at, 0.05),
                  textShadow: `${rgb(4 + 22 * hit(t, at, 0.4))}, 0 10px 40px #000c` }}>{w}</div>
              ))}
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {t >= T.outro ? <Outro t={t} /> : null}

      <FlashAt t={t} at={T.rules} max={0.25} />
      <FlashAt t={t} at={T.denied} max={0.35} />
      <FlashAt t={t} at={T.drop} max={0.5} />
      <FlashAt t={t} at={T.outro} max={0.6} d={0.3} />

      <SeriesTag />
      <HudCorners />
      <CamHud t={t} />
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 34, background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, #000a 100%)" }} />
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35, opacity: t < T.outro ? 0.4 : 0.4 * (1 - prog(t, T.outro, 0.6)),
        background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 6px)", backgroundPosition: `0 ${(t * 60) % 6}px` }} />
      <AbsoluteFill style={{ background: "var(--grain)", opacity: t < T.outro ? 0.5 : 0.35, mixBlendMode: "overlay", pointerEvents: "none", zIndex: 40 }} />
    </AbsoluteFill>
  );
};

/* Chiusa: logo dell'intro del sito, la 5a barra si riempie sul battito; sotto la frase il logo Rainbow 6 isolato */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const s = T.outro;
  const frame = siteEase(prog(t, s + 0.02, 0.36));
  const bars = [0.1, 0.18, 0.26, 0.34].map((d) => siteEase(prog(t, s + d, 0.26))) as [number, number, number, number];
  const slot5 = siteEase(prog(t, s + 0.3, 0.2));
  const fill5 = t < T.fill ? 0 : backOut(prog(t, T.fill, 0.2), 2);
  const word = siteEase(prog(t, T.fill, 0.45));
  const flash = hit(t, T.fill, 0.4) * 0.85;
  const k = 1 + 0.05 * hit(t, T.fill, 0.3);
  const lineP = siteEase(prog(t, T.line, 0.25));
  const r6P = siteEase(prog(t, T.line + 0.2, 0.3));
  const urlP = backOut(prog(t, T.url, 0.25), 1.4);
  return (
    <AbsoluteFill>
      <CamBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${k})` }}>
          <FiveStackLogo width={820} s={{ frame, bars, slot5, fill5, word, flash }} />
        </div>
      </div>
      <div className="fs-head" style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontSize: 128, lineHeight: 0.98,
        opacity: lineP, transform: `translateY(${(1 - lineP) * 50}px)`, textShadow: rgb(2 + 10 * hit(t, T.line, 0.35)) }}>
        You just wanted<br /><span style={{ color: "var(--info)" }}>a 5th.</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", opacity: r6P, transform: `translateY(${(1 - r6P) * 30}px)` }}>
        <R6Logo height={96} variant="rainbow6" />
      </div>
      {t >= T.url ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1310, display: "flex", justifyContent: "center", opacity: prog(t, T.url, 0.08) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, border: "3px solid #ffffff55", padding: "14px 30px", transform: `scale(${0.85 + 0.15 * urlP})` }}>
            <BrandSymbol size={44} fill5={1} />
            <span style={{ font: "700 54px var(--ui)", color: "var(--fg)" }}>fivestack.eu</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
