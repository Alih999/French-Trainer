// Builds js/data/pics.js from OpenMoji. Needs: npm i openmoji svgo (anywhere), then
// NODE_PATH=<that folder>/node_modules node tools/build-pics.js
// A word gets its picture from the emoji in its lesson, or from tools/pics.json.
const fs = require('fs'), path = require('path'), { optimize } = require('svgo');
const D = path.join(__dirname, '../js/data/'), dir = path.join(path.dirname(require.resolve('openmoji/package.json')), 'color/svg/');
// Numbers get their digits: "#20".
const COL = ['#1f6feb', '#0e8743', '#f4661b', '#ffc400', '#1557c4', '#b84407'];
const digits = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect x="5" y="10" width="62" height="52" rx="14" fill="${COL[n / 10 % 6]}"/><text x="36" y="48" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${n > 99 ? 29 : 34}" fill="#fff" stroke="#16213a" stroke-width="3" paint-order="stroke">${n}</text></svg>`;
const { LESSONS } = new Function(['lessons-1', 'lessons-2'].map(f => fs.readFileSync(D + f + '.js', 'utf8')).join('\n') + ';return{LESSONS}')();
const map = { ...require('./pics.json') };
for (const l of LESSONS) for (const v of l.vocab) if (v[2] && !map[v[0]]) map[v[0]] = v[2];
const file = e => { const h = [...e].map(c => c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')); for (const n of [h.join('-'), h.filter(x => x !== 'FE0F').join('-')]) if (fs.existsSync(dir + n + '.svg')) return n; };
const PIC = {}, SVG = {}, miss = [];
for (const [w, e] of Object.entries(map)) { if (e[0] === '#') { PIC[w] = e; SVG[e] = digits(+e.slice(1)); continue; } const h = /^[0-9A-F-]{4,}$/.test(e) ? e : file(e); if (!h) { miss.push(w + ' ' + e); continue; } PIC[w] = h; SVG[h] ||= optimize(fs.readFileSync(dir + h + '.svg', 'utf8'), { multipass: true, floatPrecision: 1 }).data; }
fs.writeFileSync(D + 'pics.js', '// Pictures: OpenMoji (openmoji.org), CC BY-SA 4.0. Built by tools/build-pics.js, do not edit by hand.\nconst SVG = ' + JSON.stringify(SVG, null, 0).replace(/","/g, '",\n"') + ';\nconst PIC = ' + JSON.stringify(PIC, null, 1) + ';\n');
console.log(Object.keys(PIC).length, 'words,', Object.keys(SVG).length, 'pictures; missing:', miss);
const no = LESSONS.flatMap(l => l.vocab).filter(v => !PIC[v[0]]).map(v => v[0]); if (no.length) console.log('no picture:', no);
