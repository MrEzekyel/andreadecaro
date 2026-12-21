// Racchiude il CSS di fivestack.eu sotto .fs-site e simula un viewport mobile di 540px.
const fs = require("fs"); const postcss = require("postcss");
const VW = 540;
const css = fs.readFileSync(process.argv[2], "utf8");
const root = postcss.parse(css);
const remPx = (v) => (v.endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v));
function mediaTrue(params) {
  const p = params.replace(/\s/g, "");
  let m;
  if ((m = p.match(/^\(width<=([\d.]+(?:px|rem))\)$/))) return VW <= remPx(m[1]);
  if ((m = p.match(/^\(width>=([\d.]+(?:px|rem))\)$/))) return VW >= remPx(m[1]);
  if ((m = p.match(/^\(max-width:([\d.]+(?:px|rem))\)$/))) return VW <= remPx(m[1]);
  if ((m = p.match(/^\(min-width:([\d.]+(?:px|rem))\)$/))) return VW >= remPx(m[1]);
  return false; // hover, pointer, reduced-motion, forced-colors, print: esclusi
}
root.walkAtRules((at) => {
  if (at.name === "media") { if (mediaTrue(at.params)) at.replaceWith(at.nodes); else at.remove(); }
  else if (at.name === "supports") at.replaceWith(at.nodes);
  else if (at.name === "font-face" || at.name === "import") at.remove();
});
root.walkAtRules("layer", (at) => { if (at.nodes) at.replaceWith(at.nodes); else at.remove(); });
const scopeSel = (s) => {
  s = s.trim();
  if (/^(:root|html|body|:host)$/.test(s)) return ".fs-site";
  if (/^(html|body|:root)\s/.test(s)) return s.replace(/^(html|body|:root)/, ".fs-site");
  if (/^\*/.test(s) || /^::/.test(s)) return `.fs-site ${s}`;
  return `.fs-site ${s}`;
};
root.walkRules((rule) => {
  if (rule.parent && rule.parent.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
  rule.selectors = rule.selectors.map(scopeSel);
});
let out = root.toString().replace(/url\(\/images\/bg-facility\.webp\)/g, "url(./assets/bg-facility.webp)");
// le animazioni CSS del sito non sono sincronizzate coi frame: le spegniamo, le guida Remotion
out += "\n.fs-site *, .fs-site *::before, .fs-site *::after { animation: none !important; transition: none !important; }\n";
out += ".fs-site { position: relative; overflow: hidden; font-size: 16px; }\n";
fs.writeFileSync(process.argv[3], out);
console.log("ok", out.length);
