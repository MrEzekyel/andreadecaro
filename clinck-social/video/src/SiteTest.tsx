import React from "react";
import { AbsoluteFill } from "remotion";
import { BoardBar, SiteScreen, WizardBar } from "./site/Site";
import { Board, Published, Wizard } from "./site/Views";
import { LOBBIES, MY_LOBBY } from "./site/data";
const pos = (i: number): React.CSSProperties => ({ left: (i % 2) * 540, top: Math.floor(i / 2) * 960 });
export const SiteTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <SiteScreen page="post" k={1} style={pos(0)} bottom={<WizardBar slots={1} />}><Wizard s={{ step: 3, slots: 1, ranks: [], how: 3, code: "" }} /></SiteScreen>
    <SiteScreen page="post" k={1} style={pos(1)} bottom={<WizardBar slots={1} />}><Wizard s={{ step: 4, slots: 1, platform: "pc", ranks: [], how: 0, access: "aperta", code: "" }} /></SiteScreen>
    <SiteScreen page="post" k={1} style={pos(2)}><Published l={MY_LOBBY} secondsLeft={599} /></SiteScreen>
    <SiteScreen page="board" k={1} style={pos(3)} scroll={0} bottom={<BoardBar free={14} />}><Board lobbies={[MY_LOBBY, ...LOBBIES]} /></SiteScreen>
  </AbsoluteFill>
);
