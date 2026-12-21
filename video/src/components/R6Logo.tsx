import React from "react";
import { Img, staticFile } from "remotion";

/* Loghi di Rainbow Six (marchio Ubisoft; fonti e regole in public/brand/SOURCES.md).
   Servono a far capire al primo sguardo che si parla di R6. Niente più "Siege X": dall'anno 11 (2026) il gioco
   si chiama di nuovo Rainbow Six Siege. Varianti, da alternare:
     rainbow6 = scritta "RAINBOW 6" con il 6 con la pistola a fianco (pronta);
     siege    = scritta ufficiale "Rainbow Six Siege" 2026 (file da aggiungere: r6-siege-light.svg);
     emblem   = solo l'emblema del 6 con la pistola (file da aggiungere: r6-emblem-light.svg).
   Una variante senza file usa "rainbow6". Per aggiungerne una: metti il file in public/brand e scrivilo in READY. */
export type R6Variant = "rainbow6" | "siege" | "emblem";
const FILE: Record<R6Variant, string> = { rainbow6: "r6-rainbow6", siege: "r6-siege", emblem: "r6-emblem" };
const RATIO: Record<R6Variant, number> = { rainbow6: 622 / 106, siege: 3.4, emblem: 1 };
const READY: R6Variant[] = ["rainbow6"];

export const r6Variant = (v?: string): R6Variant => (READY.includes(v as R6Variant) ? (v as R6Variant) : "rainbow6");

export const R6Logo: React.FC<{ height: number; variant?: string; tone?: "light" | "dark"; style?: React.CSSProperties }> = ({ height, variant, tone = "light", style }) => {
  const v = r6Variant(variant);
  return <Img src={staticFile(`brand/${FILE[v]}-${tone}.svg`)} style={{ height, width: height * RATIO[v], display: "block", ...style }} />;
};
