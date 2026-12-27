// Turns a lesson from the project chat into something the app can add to the learner's progress.
// Usage: node tools/chat-lesson.js lesson.json   prints the data, and a link that opens the phone app and adds it.
// lesson.json: { "date": "2026-12-27", "minutes": 8, "summary": "Greetings by voice",
//   "words": [["à bientôt", "see you soon"]], "mistakes": [{ "wrong": "Tu et prêt ?", "right": "Tu es prêt ?", "rule": "tu es" }] }
// Use one date and summary for one lesson: the same lesson added twice counts once. Never commit a real lesson: this repository is public.
const fs = require('fs'), zlib = require('zlib');
const list = [].concat(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))), out = { talk: {}, err: {} };
const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '_').slice(0, 60);
for (const l of list) {
  const day = Date.parse(l.date + 'T00:00:00Z') / 864e5, t = Date.now(); if (!Number.isInteger(day) || !(l.minutes >= 0)) throw Error('A lesson needs a date and minutes.');
  out.talk[l.date + '-' + slug(l.summary || 'chat')] = { d: day, m: l.minutes, s: l.summary || '', w: l.words || [], t };
  for (const m of l.mistakes || []) out.err[slug(m.right)] = { wrong: m.wrong, right: m.right, rule: m.rule || '', t };
}
console.log(JSON.stringify(out, null, 1));
console.log('\nhttps://alih999.github.io/French-Trainer/#sync=z.' + zlib.gzipSync(JSON.stringify(out)).toString('base64url'));
