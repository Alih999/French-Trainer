// Pronunciation to read: the phonetic alphabet, and an English-style spelling made from it (bonsoir: bɔ̃swaʁ, boⁿ-swar).
{
const { E, key, plain } = FT;
const V = { 'ɔ̃': 'oⁿ', 'ɑ̃': 'ahⁿ', 'ɛ̃': 'aⁿ', 'œ̃': 'uhⁿ', i: 'ee', e: 'ay', 'ɛ': 'eh', a: 'ah', 'ɑ': 'ah', o: 'oh', 'ɔ': 'o', u: 'oo', y: 'ü', 'ø': 'uh', 'œ': 'uh', 'ə': 'uh' };
const C = { 'ʁ': 'r', 'ʃ': 'sh', 'ʒ': 'zh', 'ɲ': 'ny', 'ɡ': 'g', j: 'y', 'ɥ': 'w' };
// Consonants that can start a syllable together: tr, pl, by, trw...
const starts = c => /^(?:[bcdfɡkpstvzmnlʁʃʒɲwjɥ]?[jwɥ]?|[bdfɡkptv][ʁl][jwɥ]?|tʃ)$/.test(c);
const syllable = (on, v, off) => {
  if (off === 'ɲ') return syllable(on, v, 'n') + '-yuh';
  if (v === 'i' && off === 'j') return syllable(on, v, '') + '-y';
  let o = [...on].map(c => C[c] || c).join(''), n = V[v];
  if (v === 'a') { if (off === 'j') return o ? o + 'ie' : 'eye'; if (/[wɥ]$/.test(on)) n = 'a'; if (off[0] === 'ʁ') n = 'a'; }
  if (v === 'ɛ') { if (off === 'j') return o + 'ay'; if (off[0] === 'ʁ') return o + 'air' + [...off.slice(1)].map(c => C[c] || c).join(''); if (off) n = 'e'; }
  if (v === 'ɔ' && !off) n = 'o'; if (/[ie]/.test(v)) o = o.replace(/g$/, 'gh');
  return o + n + (off === 's' ? 'ss' : [...off].map(c => C[c] || c).join(''));
};
const word = w => {
  const t = w.match(/[ɔɑɛœ]̃|./gu) || [], at = []; // each vowel with the consonants before it
  let run = ''; for (const x of t) if (V[x]) { at.push([run, x]); run = ''; } else run += x;
  if (!at.length) return [...run].map(c => C[c] || c).join('');
  const syl = at.map(([c, v]) => [c, v, '']); syl.at(-1)[2] = run;
  for (let i = 1; i < syl.length; i++) { let c = syl[i][0], k = 0; while (!starts(c.slice(k))) k++; syl[i - 1][2] = c.slice(0, k); syl[i][0] = c.slice(k); }
  return syl.map(s => syllable(...s)).join('-');
};
// Liaison: the linking sound moves to the next word, as it does in speech (un ami: uhⁿ nah-mee).
const spell = ipa => ipa.replace(/(^| )(œ̃n|lez|dez|vuz|døz) /g, (_, a, w) => a + w.slice(0, -1) + ' ' + w.at(-1)).split(' ').map(word).join(' ');
// All the ways to say an item: "un ami, une amie" gives two. Null when a part is unknown.
const sounds = t => { const out = plain(t).split(',').map(p => { p = p.trim(); const k = p.replace(/[\s?!….]+$/, ''), w = key(k); return SAY[k] || IPA[w] || (w && w.split(' ').every(x => IPA[x]) ? w.split(' ').map(x => IPA[x]).join(' ') : ''); }); return out.every(Boolean) ? [...new Set(out)] : null; };
const TIPS = [[/ⁿ/, '<b>ⁿ</b> goes through the nose. Do not say an n.'], [/ü/, '<b>ü</b> is ee with your lips round.'], [/zh/, '<b>zh</b> is the s in “measure”.']];
// The line under a new word, and the help for the signs that English does not have.
const pron = t => { const s = sounds(t); return s ? `<p class="pron"><b>${E(s.map(spell).join(', ')).split(' ').map(w => `<i>${w}</i>`).join(' ')}</b> <span class="ipa">/${E(s.join(', '))}/</span></p>` : ''; };
const pronTips = t => { const r = pronText(t), l = TIPS.filter(x => x[0].test(r)); return l.length ? `<p class="sub ptip">${l.map(x => `<span>${x[1]}</span>`).join('')}</p>` : ''; };
const pronText = t => (sounds(t) || []).map(spell).join(', ');
FT.add({ spellIpa: spell, sounds, pron, pronText, pronTips });
}
