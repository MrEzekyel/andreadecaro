// Stessi file font del sito (fontsource): Figtree 500-800, Barlow Condensed 600-700
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "@fontsource/figtree/800.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import { continueRender, delayRender } from "remotion";

const h = delayRender("fonts");
Promise.all([
  document.fonts.load('700 40px "Barlow Condensed"'),
  document.fonts.load('600 40px "Barlow Condensed"'),
  document.fonts.load('600 20px "Figtree"'),
  document.fonts.load('700 20px "Figtree"'),
]).then(() => document.fonts.ready).then(() => continueRender(h));
