import { useCurrentFrame, useVideoConfig } from "remotion";
import { MUSIC } from "../music";

/* Tempo corrente in secondi del video */
export const useTime = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

export const B = MUSIC.beats; // battiti in secondi
export const A = MUSIC.accents;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/* progresso 0..1 tra a e a+d */
export const prog = (t: number, a: number, d: number) => clamp01((t - a) / d);
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

/* Curve. siteEase approssima cubic-bezier(.2,.8,.2,1) del sito (--ease-out) */
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const siteEase = (x: number) => 1 - Math.pow(1 - x, 4);
export const backOut = (x: number, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);

/* Impulso che vale 1 nell'istante a e decade a 0 in d secondi */
export const hit = (t: number, a: number, d = 0.3) => (t < a ? 0 : Math.max(0, 1 - (t - a) / d) ** 2);

/* Somma di impulsi su più istanti */
export const hits = (t: number, at: readonly number[], d = 0.3) => at.reduce((m, a) => Math.max(m, hit(t, a, d)), 0);

/* Ultimo istante della lista già passato (o -1) e il suo indice */
export const lastOf = (t: number, at: readonly number[]) => {
  let i = -1;
  for (let k = 0; k < at.length; k++) if (t >= at[k]) i = k;
  return i;
};

/* Tremolio deterministico */
export const shake = (t: number, amp: number) => ({
  x: Math.sin(t * 97.3) * amp + Math.sin(t * 41.1) * amp * 0.5,
  y: Math.cos(t * 83.7) * amp + Math.sin(t * 57.9) * amp * 0.5,
});

/* Finestra: 1 dentro [a,b], con dissolvenze in/out */
export const win = (t: number, a: number, b: number, fin = 0.08, fout = 0.08) =>
  Math.min(prog(t, a, fin), 1 - prog(t, b - fout, fout));
