import { AppIcon } from "./brand/AppIcon";
import React from "react";
import { Composition } from "remotion";
import "./fonts";
import "./video.css";
import "./site-scoped.css";
import { ComponentSheet } from "./ComponentSheet";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { SiteTest } from "./SiteTest";
import { VariantC } from "./VariantC";
import { makeLandscape } from "./Landscape";
import { IdTofu, IdMofu, IdBofu } from "./identity/Identity";
import { E01, E01_SECONDS } from "./episodes/E01";
import { E02, E02_SECONDS } from "./episodes/E02";
import { E03, E03_SECONDS } from "./episodes/E03";
import { E04, E04_SECONDS, T as E04T } from "./episodes/E04";
import { E05, E05_SECONDS, T as E05T } from "./episodes/E05";
import { E06, E06_SECONDS, T as E06T } from "./episodes/E06";
import { ET01, ET01_SECONDS, T as ET01T } from "./episodes/ET01";
import { ET02, ET02_SECONDS, T as ET02T } from "./episodes/ET02";
import { EV01, EV01_SECONDS, T as EV01T } from "./episodes/EV01";
import { R6Quinto, R6Q, R6Q_SECONDS } from "./ads/R6Quinto";
import { V2, V2_SECONDS } from "./ads/V2";
import { V3, V3_SECONDS } from "./ads/V3";
import { FUNNEL_MUSIC } from "./funnelMusic";
import { Story, STORY_DEFAULT } from "./stories/Story";
import { Banner } from "./brand/Banner";
import { BrandSheet } from "./brand/BrandSheet";
import { YouTubeBanner } from "./brand/YouTubeBanner";

const E01L = makeLandscape(E01, { fillAt: FUNNEL_MUSIC.tofu.beats[24], dur: E01_SECONDS });
const E02L = makeLandscape(E02, { fillAt: FUNNEL_MUSIC.mofu.beats[49], dur: E02_SECONDS });
const E03L = makeLandscape(E03, { fillAt: FUNNEL_MUSIC.bofu.beats[55], dur: E03_SECONDS });
const E04L = makeLandscape(E04, { fillAt: E04T.fill, dur: E04_SECONDS });
const E05L = makeLandscape(E05, { fillAt: E05T.fill, dur: E05_SECONDS });
const E06L = makeLandscape(E06, { fillAt: E06T.fillLandscape, dur: E06_SECONDS });
const ET01L = makeLandscape(ET01, { fillAt: ET01T.fill, dur: ET01_SECONDS });
const ET02L = makeLandscape(ET02, { fillAt: ET02T.fill, dur: ET02_SECONDS });
const EV01L = makeLandscape(EV01, { fillAt: EV01T.drop, dur: EV01_SECONDS });
const R6QL = makeLandscape(R6Quinto, { fillAt: R6Q.logo5, dur: R6Q_SECONDS });
const AL = makeLandscape(VariantA), BL = makeLandscape(VariantB), CL = makeLandscape(VariantC);

export const FPS = 30;
const D = 15 * FPS;
export const Root: React.FC = () => (
  <>
    <Composition id="A-Interface" component={VariantA} width={1080} height={1920} fps={FPS} durationInFrames={D} />
    <Composition id="B-Kinetic" component={VariantB} width={1080} height={1920} fps={FPS} durationInFrames={D} />
    <Composition id="C-Process" component={VariantC} width={1080} height={1920} fps={FPS} durationInFrames={D} />
    <Composition id="A-Interface-16x9" component={AL} width={1920} height={1080} fps={FPS} durationInFrames={D} />
    <Composition id="B-Kinetic-16x9" component={BL} width={1920} height={1080} fps={FPS} durationInFrames={D} />
    <Composition id="C-Process-16x9" component={CL} width={1920} height={1080} fps={FPS} durationInFrames={D} />
    <Composition id="Id-TOFU" component={IdTofu} width={1080} height={1920} fps={FPS} durationInFrames={5 * FPS} />
    <Composition id="Id-MOFU" component={IdMofu} width={1080} height={1920} fps={FPS} durationInFrames={5 * FPS} />
    <Composition id="Id-BOFU" component={IdBofu} width={1080} height={1920} fps={FPS} durationInFrames={5 * FPS} />
    <Composition id="E01" component={E01} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E01_SECONDS * FPS)} />
    <Composition id="E01-16x9" component={E01L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E01_SECONDS * FPS)} />
    <Composition id="E02" component={E02} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E02_SECONDS * FPS)} />
    <Composition id="E02-16x9" component={E02L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E02_SECONDS * FPS)} />
    <Composition id="E03" component={E03} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E03_SECONDS * FPS)} />
    <Composition id="E03-16x9" component={E03L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E03_SECONDS * FPS)} />
    <Composition id="E04" component={E04} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E04_SECONDS * FPS)} />
    <Composition id="E04-16x9" component={E04L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E04_SECONDS * FPS)} />
    <Composition id="E05" component={E05} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E05_SECONDS * FPS)} />
    <Composition id="E05-16x9" component={E05L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E05_SECONDS * FPS)} />
    <Composition id="E06" component={E06} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(E06_SECONDS * FPS)} />
    <Composition id="E06-16x9" component={E06L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(E06_SECONDS * FPS)} />
    <Composition id="ET01" component={ET01} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(ET01_SECONDS * FPS)} />
    <Composition id="ET01-16x9" component={ET01L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(ET01_SECONDS * FPS)} />
    <Composition id="ET02" component={ET02} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(ET02_SECONDS * FPS)} />
    <Composition id="ET02-16x9" component={ET02L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(ET02_SECONDS * FPS)} />
    <Composition id="EV01" component={EV01} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EV01_SECONDS * FPS)} />
    <Composition id="EV01-16x9" component={EV01L} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(EV01_SECONDS * FPS)} />
    <Composition id="R6-Quinto" component={R6Quinto} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(R6Q_SECONDS * FPS)} />
    <Composition id="R6-Quinto-16x9" component={R6QL} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(R6Q_SECONDS * FPS)} />
    <Composition id="ADS-V2" component={V2} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(V2_SECONDS * FPS)} />
    <Composition id="ADS-V3" component={V3} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(V3_SECONDS * FPS)} />
    <Composition id="Story" component={Story} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={STORY_DEFAULT} />
    <Composition id="RedditBanner" component={Banner} width={2000} height={600} fps={FPS} durationInFrames={1} />
    <Composition id="YouTubeBanner" component={YouTubeBanner} width={2560} height={1440} fps={FPS} durationInFrames={1} defaultProps={{ lang: "en" as const }} />
    <Composition id="AppIcon" component={AppIcon} width={1024} height={1024} fps={FPS} durationInFrames={1} />
    <Composition id="BrandSheet" component={BrandSheet} width={1600} height={900} fps={FPS} durationInFrames={1} />
    <Composition id="SiteTest" component={SiteTest} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="ComponentSheet" component={ComponentSheet} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  </>
);
