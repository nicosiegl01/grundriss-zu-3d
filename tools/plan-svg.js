// Erzeugt aus den Wanddaten in js/haus.js einen maßstäblichen 2D-Grundriss (docs/grundriss-digitalisiert.svg).
// Aufruf: node tools/plan-svg.js
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../js/haus.js', 'utf8');
const pick = re => src.match(re)[1];
const W = 51.98, D = 30, E = 0.65, I = 0.4;
const win = (a, b, lo = 3, hi = 7) => ({ a, b, lo, hi, glass: true }), door = (a, b, hi = 7) => ({ a, b, lo: 0, hi });
const walls = eval(pick(/const walls=(\[[\s\S]*?\n\]);/));
const rooms = eval(pick(/const rooms=(\[[\s\S]*?\n\]);/));
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const S = 20, P = 60, FT = 0.3048;
const X = v => P + v * S, Y = v => P + v * S;
let out = [];
for (const [x1, z1, x2, z2, t, ops] of walls) {
  const hz = z1 === z2, L1 = hz ? x1 : z1, L2 = hz ? x2 : z2;
  const seg = (a, b, cls) => {
    const aa = a === L1 ? a - t / 2 : a, bb = b === L2 ? b + t / 2 : b;
    out.push(hz ? `<rect class="${cls}" x="${X(aa)}" y="${Y(z1 - t / 2)}" width="${(bb - aa) * S}" height="${t * S}"/>`
                : `<rect class="${cls}" x="${X(x1 - t / 2)}" y="${Y(aa)}" width="${t * S}" height="${(bb - aa) * S}"/>`);
  };
  let cur = L1;
  for (const o of [...ops].sort((p, q) => p.a - q.a)) { seg(cur, o.a, 'w'); if (o.glass) seg(o.a, o.b, 'g'); cur = o.b; }
  seg(cur, L2, 'w');
}
for (const r of rooms) {
  out.push(`<text x="${X(r.x)}" y="${Y(r.z)}" class="n">${esc(r.n)}</text><text x="${X(r.x)}" y="${Y(r.z) + 18}" class="a">${(r.a * 0.092903).toFixed(1).replace('.', ',')} m²</text>`);
}
const w = W * S + 2 * P, h = D * S + 2 * P;
out.push(`<line x1="${X(0)}" y1="${h - 25}" x2="${X(W)}" y2="${h - 25}" class="d"/><text x="${w / 2}" y="${h - 32}" class="a">${(W * FT).toFixed(2).replace('.', ',')} m</text>`);
out.push(`<line x1="${w - 25}" y1="${Y(0)}" x2="${w - 25}" y2="${Y(D)}" class="d"/><text transform="translate(${w - 32} ${h / 2}) rotate(-90)" class="a">${(D * FT).toFixed(2).replace('.', ',')} m</text>`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<style>.w{fill:#3b3f3d}.g{fill:#8cc8e0}.n{font:600 15px sans-serif;text-anchor:middle;fill:#18201d}.a{font:13px sans-serif;text-anchor:middle;fill:#55605b}.d{stroke:#55605b;stroke-width:1}</style>
<rect width="100%" height="100%" fill="#ffffff"/>
${out.join('\n')}
</svg>\n`;
fs.writeFileSync(__dirname + '/../docs/grundriss-digitalisiert.svg', svg);
console.log('docs/grundriss-digitalisiert.svg geschrieben');
