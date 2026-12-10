/*
 * Language samples: the word sorting and counting behind the "Language Sample Analysis Log/Tracker"
 * from the RDSPD Language Acquisition training. Pure functions, no screen code, so they can be tested.
 *
 * The app makes a first guess. The teacher can move any word to a different box and change any
 * sentence type. Those choices are saved with the sample and always win over the guess.
 */

// Boxes in the same order as the tracker form (right-hand column).
export const POS = [
  ['noun', 'Nouns'], ['pronoun', 'Pronouns'], ['adjective', 'Adjectives'], ['article', 'Articles'],
  ['verb', 'Verbs'], ['conjunction', 'Conjunctions'], ['adverb', 'Adverbs'], ['preposition', 'Prepositions'],
  ['interjection', 'Interjections'],
];
// Sentence types in the same order as the tracker form (left-hand column).
export const TYPES = [['simple', 'Simple'], ['compound', 'Compound'], ['complex', 'Complex'], ['compoundComplex', 'Compound-Complex'], ['fragment', 'Fragment']];
// How it was said. Same three as the form: Voiced, Signed & voiced, Signed only (include gestures).
export const MODES = [['S', 'Signed only (include gestures)'], ['SV', 'Signed & voiced'], ['V', 'Voiced']];
// Who said it: C = the child, E = examiner / adult, P = peer.
export const WHO = [['C', 'Child'], ['E', 'Adult'], ['P', 'Peer']];

const list = (s) => s.split(/\s+/).filter(Boolean);
const LEX = {
  article: list('a an the this that these those some any every each all another'),
  pronoun: list("i me my mine you your yours he him his she her hers it its we us our ours they them their theirs myself yourself himself herself itself ourselves themselves who whom whose what which something anything nothing everything someone somebody anyone anybody everyone everybody nobody one i'm you're he's she's it's we're they're i'll you'll i've let's there's that's what's"),
  conjunction: list('and but or so because if then after before while since until although though unless whether nor'),
  preposition: list('in on at to from with without for of by under over behind between into onto out off about around through near across along inside outside like during against toward towards past beside above below upon'),
  interjection: list('oh uh um umm hmm yay wow ok okay yes yeah yep no nope hi hello hey bye goodbye aah ah ahh aaah ahhh oops ouch please thanks alright yum woo woohoo woo-hoo sure huh whoa shh wait'),
  adverb: list("not never always very really too also now here there again away back together alone soon later today tonight tomorrow yesterday still just only almost maybe even down up where when why how more most less ever already once twice first next last fast slow well n't"),
  adjective: list('big little small tiny good bad happy sad mad angry scared hot cold warm cool dirty clean tall short long new old young red blue green yellow orange purple pink black white brown gray grey favorite different same other pretty funny nice silly hungry tired sick fun great best better worse worst high low loud quiet hard soft wet dry full empty right wrong sorry ready busy cute two three four five six seven eight nine ten many few lots'),
  verb: list("is am are was were be been being do does did don't doesn't didn't have has had go goes going went gone gonna come comes came want wants wanted wanna like likes love loves see sees saw seen look looks eat eats ate play plays run runs ran walk walks sit sits sat stand stands help helps make makes made take takes took give gives gave get gets got put puts read reads write writes wrote say says said tell tells told know knows knew think thinks thought wash swim swam drive drove work works find found show shows wait waits need needs can can't could will won't would should must may might finish finished open close fell fall falls jump ride rode color sleep slept wake woke try tried push pull move cry laugh sign signs signed talk talks live die born bring brought buy bought catch caught draw drew drink drank feel felt hear heard hold held keep kept leave left let lose lost meet met pay sing sang sleep stop teach taught understand win won ask asked call learn listen watch"),
};
const PAST_IRREGULAR = new Set(list('was were did had went came ate ran sat made took gave got said told knew thought swam drove found fell rode slept woke brought bought caught drew drank felt heard held kept left lost met paid sang taught won saw wrote'));
const MODALS = new Set(list("will won't would can can't could should must may might gonna"));
const SUBORD = new Set(list('because if when after before while since until although though unless whether'));
const COORD = new Set(list('and but or so'));

const LOOKUP = new Map();
for (const [cat, words] of Object.entries(LEX)) for (const w of words) if (!LOOKUP.has(w)) LOOKUP.set(w, cat);

// Words only: drop notes in (brackets) like gestures or "(2x)", drop *name of peer* and XXX.
export function words(text) {
  const clean = String(text || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*[^*]*\*/g, ' name ')
    .replace(/[“”"]/g, ' ');
  return (clean.toLowerCase().match(/[a-z][a-z'’-]*/g) || [])
    .map((w) => w.replace(/’/g, "'").replace(/^'+|'+$/g, ''))
    .filter((w) => w && w !== 'xxx');
}
export const hasXXX = (text) => /\bxxx\b/i.test(String(text || ''));

// First guess for one word. Teacher choices (overrides) always win.
export function guessPOS(word, overrides = {}) {
  const w = String(word).toLowerCase();
  if (overrides[w]) return overrides[w];
  if (LOOKUP.has(w)) return LOOKUP.get(w);
  if (/^[a-z]+n't$/.test(w)) return 'verb';
  if (/ing$/.test(w) && w.length > 4) return 'verb';
  if (/ed$/.test(w) && w.length > 3) return 'verb';
  if (/ly$/.test(w) && w.length > 3) return 'adverb';
  if (/(ful|less|ous|ish|y)$/.test(w) && w.length > 4 && !/(ly|day|boy|toy|key|way|guy|baby|lady|daddy|mommy|puppy|kitty|party|story|family|sky)$/.test(w)) return 'adjective';
  return 'noun';
}

// First guess at the sentence type of one child line.
export function guessType(text, overrides = {}) {
  const ws = words(text);
  if (!ws.length) return 'fragment';
  const tags = ws.map((w) => guessPOS(w, overrides));
  const verbs = tags.filter((t) => t === 'verb').length;
  if (!verbs) return 'fragment';
  const sub = ws.some((w) => SUBORD.has(w));
  const coord = ws.some((w, i) => i > 0 && COORD.has(w));
  if (sub && coord && verbs >= 3) return 'compoundComplex';
  if (sub && verbs >= 2) return 'complex';
  if (coord && verbs >= 2) return 'compound';
  return 'simple';
}

function tenseOf(ws, overrides) {
  const out = { past: 0, present: 0, progressive: 0, future: 0 };
  ws.forEach((w, i) => {
    if (guessPOS(w, overrides) !== 'verb') return;
    const prev = ws[i - 1];
    if (w === 'will' || w === 'gonna' || (w === 'going' && ws[i + 1] === 'to')) { out.future++; return; }
    if (MODALS.has(w)) return;
    if (/ing$/.test(w)) { if (w !== 'going' || ws[i + 1] !== 'to') out.progressive++; return; }
    if (PAST_IRREGULAR.has(w) || (/ed$/.test(w) && w.length > 3)) { out.past++; return; }
    if (prev === 'will' || prev === 'gonna' || prev === 'to') return;
    out.present++;
  });
  return out;
}

/* Turn a typed or pasted log into lines.
 * Understands: numbers at the start ("12."), who at the start ("C:", "E:", "P:", "*peer*"),
 * how it was said in brackets ("[S]", "[SV]", "[V]"), and a whole line in (brackets) as a note.
 */
export function parseLog(text, defaults = { who: 'C', mode: 'S', pic: null }) {
  const out = [];
  for (let raw of String(text || '').split(/\r?\n/)) {
    let t = raw.trim().replace(/^[•\-–]\s*/, '');
    if (!t) continue;
    let pic = defaults.pic || null;
    const num = t.match(/^(\d{1,2})[.)]\s+/);
    if (num) { pic = +num[1]; t = t.slice(num[0].length); }
    let who = defaults.who || 'C';
    const w = t.match(/^(C|E|P|child|adult|peer|teacher)\s*[:\-–]\s*/i);
    if (w) { const k = w[1].toLowerCase(); who = k === 'e' || k === 'adult' || k === 'teacher' ? 'E' : k === 'p' || k === 'peer' ? 'P' : 'C'; t = t.slice(w[0].length); }
    else if (/^\*?peer\*?\s*[-–:]/i.test(t)) { who = 'P'; t = t.replace(/^\*?peer\*?\s*[-–:]\s*/i, ''); }
    let mode = defaults.mode || 'S';
    const m = t.match(/\[(S|SV|V)\]/i);
    if (m) { mode = m[1].toUpperCase(); t = t.replace(m[0], '').trim(); }
    if (/^\([^)]*\)$/.test(t) && !w) {
      // A line that is only a note, like "(peer asks a question)".
      out.push({ who: /peer/i.test(t) ? 'P' : 'N', mode, text: t, pic });
      continue;
    }
    out.push({ who, mode, text: t, pic });
  }
  return out;
}

/* Everything the tracker form asks for, for one sample.
 * sample = { kind: 'spontaneous' | 'elicited', lines: [{ who, mode, text, pic, type }], overrides: { word: pos } }
 */
export function analyze(sample) {
  const ov = (sample && sample.overrides) || {};
  const lines = ((sample && sample.lines) || []).filter((l) => l.who === 'C' && String(l.text || '').trim());
  const clear = lines.filter((l) => !hasXXX(l.text));
  const pos = Object.fromEntries(POS.map(([k]) => [k, new Map()]));
  const types = Object.fromEntries(TYPES.map(([k]) => [k, 0]));
  const modes = { S: 0, SV: 0, V: 0 };
  const tenses = { past: 0, present: 0, progressive: 0, future: 0 };
  let total = 0, clearWords = 0;
  for (const l of lines) {
    const ws = words(l.text);
    total += ws.length;
    if (!hasXXX(l.text)) clearWords += ws.length;
    modes[l.mode in modes ? l.mode : 'S'] += ws.length;
    for (const w of ws) { const m = pos[guessPOS(w, ov)]; m.set(w, (m.get(w) || 0) + 1); }
    const ty = l.type || guessType(l.text, ov); types[ty] = (types[ty] || 0) + 1;
    const t = tenseOf(ws, ov); for (const k in t) tenses[k] += t[k];
  }
  const counts = Object.fromEntries(POS.map(([k]) => [k, [...pos[k].values()].reduce((a, b) => a + b, 0)]));
  const ranked = POS.map(([k, label]) => ({ k, label, n: counts[k] })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const pics = new Set(lines.map((l) => l.pic).filter(Boolean));
  const round = (n) => Math.round(n * 10) / 10;
  const mainMode = Object.entries(modes).sort((a, b) => b[1] - a[1])[0];
  return {
    utterances: lines.length,
    intelligible: clear.length,
    totalWords: total,
    avgLength: clear.length ? round(clearWords / clear.length) : 0,
    perPicture: pics.size ? round(total / pics.size) : 0,
    pictures: pics.size,
    modes, mainMode: total ? mainMode[0] : null,
    types, tenses, counts, ranked,
    wordsBy: Object.fromEntries(POS.map(([k]) => [k, [...pos[k].entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))])),
  };
}

// "Comparing Language Samples" paragraph from the training, filled in from two samples. A draft to edit.
export function compareText(spont, elic, fmtDate = (d) => d) {
  if (!spont || !elic) return '';
  const a = analyze(spont), b = analyze(elic);
  const modeWord = { S: 'signed (with gestures)', SV: 'signed and voiced', V: 'used their voice' };
  const partner = spont.partner ? spont.partner.toLowerCase() : 'a communication partner';
  const more = a.avgLength > b.avgLength ? 'more' : a.avgLength < b.avgLength ? 'less' : 'about the same amount of';
  return `The student was not prompted to use language by the teacher and was placed in a casual setting to encourage natural language expression with ${partner}. ` +
    `The Spontaneous Language Sample indicated that the student responded using an average of ${a.avgLength} words per utterance and ${modeWord[a.mainMode] || 'communicated'} most of the time. ` +
    `Compared to the Elicited Language Sample taken on ${fmtDate(elic.at)}, the student primarily ${modeWord[b.mainMode] || 'communicated'} and used an average of ${b.avgLength} words per utterance when prompted by the teacher. ` +
    `The student is using ${more} language when not prompted.`;
}
