import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FacilityBg, Scaled, LobbyPanel, Notice, Button, SearchSlots, SearchStatus, NavBar, FiveStackLogo, LOGO_FULL, BrandSymbol, Cursor,
} from "./components/ui";

/* Tavola di verifica: tutti i componenti del concept 1, in inglese, con l'identità del sito */
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ font: "700 20px var(--ui)", color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>{children}</div>
);

export const ComponentSheet: React.FC = () => (
  <AbsoluteFill>
    <FacilityBg />
    <NavBar active="post" />
    <div style={{ position: "absolute", top: 100, left: 60, right: 60 }}>
      <Label>01 · Headline (Barlow Condensed 700)</Label>
      <h1 className="fs-head" style={{ fontSize: 132 }}>4 is not<br /><span className="fs-red">enough.</span></h1>
    </div>

    <div style={{ position: "absolute", top: 450, left: 60 }}>
      <Label>02 · Your lobby 4/5</Label>
      <Scaled k={1.15} origin="top left">
        <LobbyPanel rows={["you", "mate", "mate", "mate", "empty"]} count="4/5">
          <Notice kind="info">Looking for 1 player.</Notice>
        </LobbyPanel>
      </Scaled>
    </div>

    <div style={{ position: "absolute", top: 450, left: 600 }}>
      <Label>03 · Lobby 5/5</Label>
      <Scaled k={0.9} origin="top left">
        <LobbyPanel rows={["you", "mate", "mate", "mate", "joined"]} count="5/5">
          <Notice kind="info">Squad complete.</Notice>
        </LobbyPanel>
      </Scaled>
    </div>

    <div style={{ position: "absolute", top: 1030, left: 60, right: 60 }}>
      <Label>04 · Notice error / Buttons</Label>
      <Scaled k={1.6} origin="top left" style={{ width: 600 }}>
        <Notice kind="error">Ranked Flex needs 5 players.</Notice>
        <div style={{ display: "flex", gap: 14, marginTop: 16, alignItems: "center" }}>
          <Button kind="secondary" off>Start Ranked Flex</Button>
          <Button kind="main" arrow>Post a request</Button>
        </div>
      </Scaled>
      <div style={{ position: "absolute", left: 770, top: 220 }}><Cursor size={56} /></div>
    </div>

    <div style={{ position: "absolute", top: 1380, left: 60, display: "flex", gap: 80, alignItems: "center" }}>
      <div>
        <Label>05 · Search slots</Label>
        <Scaled k={1.6} origin="top left">
          <SearchStatus time="0:06" />
          <div style={{ height: 12 }} />
          <SearchSlots scan={0.72} cells={["on", "on", "on", "on", "empty"]} />
        </Scaled>
      </div>
      <div style={{ marginTop: 40, marginLeft: 260 }}><Label>07 · Simbolo</Label><BrandSymbol size={150} fill5={0.6} /></div>
    </div>

    <div style={{ position: "absolute", top: 1700, left: 60 }}>
      <Label>06 · Logo (intro del sito)</Label>
      <FiveStackLogo width={760} s={LOGO_FULL} />
    </div>
  </AbsoluteFill>
);
