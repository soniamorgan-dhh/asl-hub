/*
 * Language samples, laid out like the RDSPD "Elicited Language Sample (Pictures)" Language Analysis Tracker.
 * Pure functions, no screen code, so they can be tested.
 *
 * The app makes a first guess at where each word goes in the Content table. The teacher can move any
 * word to a different box. Those choices are saved with the sample and always win over the guess.
 */

// Key, as on the form. G = gestured counts with "signed only" in the totals (the training says
// "Signed only (include gestures)").
export const MODES = [['S', 'Signed'], ['G', 'Gestured'], ['V', 'Voiced'], ['SV', 'Signed & Voiced']];

// Content table, rows and boxes in the same order as the form.
export const CONTENT = [
  { k: 'noun', label: 'Nouns', boxes: [['list', 'List']] },
  { k: 'verb', label: 'Verb Forms', boxes: [['progressive', 'Progressive (walking)'], ['third', 'Third person singular (walks)'], ['future', 'Future tense (will walk)'], ['regPast', 'Regular past tense (walked)'], ['irrPast', 'Irregular past tense (ran)'], ['action', 'Action (walk)'], ['aux', 'Auxiliary (is, have)']] },
  { k: 'pronoun', label: 'Pronouns', boxes: [['subjective', 'Subjective (he, she)'], ['objective', 'Objective (her, him)'], ['possessive', 'Possessive (mine, his, hers)'], ['indefinite', 'Indefinite (all, any, none, few, everything)'], ['demonstrative', 'Demonstrative (that, this, these)'], ['reflexive', 'Reflexive (himself, herself)'], ['relative', 'Relative (that, which, who, whom, whose)'], ['reciprocal', 'Reciprocal (each other, one another)'], ['interrogative', 'Interrogative (who, whom, whoever, what, which)']] },
  { k: 'article', label: 'Articles', boxes: [['list', 'List']] },
  { k: 'adjective', label: 'Adjectives', boxes: [['descriptive', 'Descriptive'], ['number', 'Number Concepts'], ['comparative', 'Comparative/Superlative'], ['other', 'Other']] },
  { k: 'adverb', label: 'Adverbs', boxes: [['relative', 'Relative (where, when, why)'], ['time', 'Time (tomorrow, soon)'], ['place', 'Place (there, here)'], ['conjunction', 'Conjunction (however, moreover)'], ['manner', 'Manner (quietly, joyfully, fast)'], ['frequency', 'Frequency (every, yearly)'], ['comment', 'Comment (luckily, unfortunately)'], ['degree', 'Degree (almost, completely)']] },
  { k: 'preposition', label: 'Prepositions', boxes: [['location', 'Location'], ['time', 'Time'], ['position', 'Position'], ['other', 'Other']] },
  { k: 'social', label: 'Social Words', boxes: [['greeting', 'Greeting words'], ['polite', 'Please/Thank you'], ['other', 'Other']] },
  // Not a row on the form: joining words like "and", "but", "because". Kept so every word has a home.
  { k: 'joining', label: 'Joining words (not on the form)', boxes: [['list', 'and, but, or, because…']] },
];
export const BOXES = CONTENT.flatMap((r) => r.boxes.map(([b, lab]) => ({ key: `${r.k}.${b}`, row: r.k, rowLabel: r.label, label: lab })));

// Sentence Structures Observed + Informal Observations, word for word from the form.
export const STRUCTURES = [
  { k: 'combo', label: 'Word combinations', items: ['noun+verb (frog jump)', 'verb+noun (eat cake)', 'noun+noun (car baby)', 'adjective+noun (big man)', 'interrogative (where book?)', 'expression/interjection (uh oh!, Stop!)', 'common phrases/idiomatic phrase (Come here!)'] },
  { k: 'decl', label: 'Declarative forms', items: ['subject+verb+object (I like milk.)', 'subject+verb+adjective (The cake tastes good.)', 'subject+verb+prepositional phrase (The bear sleeps in the cave.)', 'subject+verb+object+prepositional phrase (I smell food in the store.)', 'one clause+infinitive (I want to put cheese on top.)'] },
  { k: 'neg', label: 'Negation/Contractions', items: ['Single words only (no, all gone)', 'Negative (not/no) + X (No pizza.)', "Don't or can't (I don't like pizza.)", 'Negative element between subject and predicate (red not green)', 'Negatives with auxiliary verbs (subj+aux+neg+verb) (The boy is not running.)', "Isn't, aren't, doesn't, didn't, won't", "Wasn't, wouldn't, couldn't, and shouldn't", 'Indefinite forms like nobody, no one, none, and nothing'] },
  { k: 'quest', label: 'Question Forms', items: ['Declarative sentences with rising intonation (You are leaving?)', 'Yes/no questions', 'what and where questions (What fell off the table?)', 'That + X (That hot?)', 'What + noun phrase + (doing)?', 'Where + noun phrase + (going)?', 'What/where + subject + predicate', 'Questions containing auxiliary verbs do, can, and will', 'When and how', 'Negative interrogatives.'] },
  { k: 'complex', label: 'Complex Sentences', items: ['Joined two clauses with and (She ate a cookie and I ate pizza.)', 'Joined clauses using but, so, or, and if (She was late, but we were ready.)', 'Joined clauses using because, when, but, so (Tim is grounded because he got in trouble.)', 'Direct discourse (The girl is saying, "I am hungry.")', 'Indirect discourse (Tommy told me that it is hot.)', 'One clause+ infinitive phrases (to follow, to eat, to run) (I need to follow the directions.)', 'Gerunds -noun form of a verb ending with -ing (dancing, playing, eating)', 'Three-clauses joined by two conjunctions'] },
];
export const INFORMAL = ['Greeted people', 'Pointed at objects of interest', 'Reciprocated social smile', 'Used appropriate conversational turn-taking', 'Protested appropriately', 'Responded to "no"', 'Helped clean up', 'Followed two-step directions', 'Followed three-step directions', 'Asked questions for information', 'Announced topic shifts', 'Shrugged shoulders', 'Shook head for no', 'Nodded head for yes', 'Responded "I don\'t know"', 'Refused task (pushed away, closed eyes, turned body, etc)'];

const list = (s) => s.split(/\s+/).filter(Boolean);
const L = {};
const put = (key, words) => { for (const w of list(words)) if (!L[w]) L[w] = key; };
// Order matters: the first box a word is put in wins.
put('article.list', 'a an the');
put('pronoun.demonstrative', 'this that these those');
put('pronoun.reflexive', 'myself yourself himself herself itself ourselves yourselves themselves');
put('pronoun.interrogative', 'what which who whom whoever whatever');
put('pronoun.relative', 'whose');
put('pronoun.subjective', "i you he she we they it i'm you're he's she's it's we're they're i'll you'll he'll she'll we'll they'll i've we've they've i'd let's");
put('pronoun.objective', 'me him us them');
put('pronoun.possessive', 'my mine your yours his her hers its our ours their theirs');
put('pronoun.indefinite', 'all any none few everything something anything nothing someone somebody anyone anybody everyone everybody nobody no-one some many much each both several another');
put('verb.future', "will won't gonna wanna'll shall");
put('verb.aux', "is am are was were be been being do does did don't doesn't didn't isn't aren't wasn't weren't have has had haven't hasn't can can't could couldn't would wouldn't should shouldn't may might must");
put('verb.irrPast', 'went came ate ran sat made took gave got said told knew thought swam drove found fell rode slept woke brought bought caught drew drank felt heard held kept left lost met paid sang taught won saw wrote broke chose flew forgot froze hid hit hurt sent shut spent stood stole threw understood wore');
put('verb.third', 'goes wants likes loves sees looks eats plays runs walks sits stands helps makes takes gives gets puts reads writes says tells knows thinks washes swims drives works finds shows waits needs signs talks lives falls jumps rides colors sleeps cries laughs tries pushes pulls moves opens closes');
put('verb.action', "go come want like love see look eat play run walk sit stand help make take give get put read write say tell know think wash swim drive work find show wait need finish open close fall jump ride color sleep wake try push pull move cry laugh sign talk live die bring buy catch draw drink feel hear hold keep leave let lose meet pay sing stop teach understand win ask call learn listen watch dance build climb throw kick hug kiss cook clean cut fly hide hit hurt sing smell taste touch turn use wear born");
put('social.greeting', 'hi hello hey bye goodbye morning night');
put('social.polite', 'please thanks thank sorry welcome excuse');
put('social.other', 'yes yeah yep no nope ok okay oh uh um umm hmm yay wow aah ah ahh aaah ahhh oops ouch alright yum woo woohoo woo-hoo sure huh whoa shh uh-oh');
put('adverb.relative', 'where when why how');
put('adverb.time', 'now today tonight tomorrow yesterday soon later already still yet before after then first next last early late');
put('adverb.place', 'here there away back home outside inside upstairs downstairs everywhere somewhere');
put('adverb.conjunction', 'however moreover therefore also besides instead otherwise');
put('adverb.manner', 'fast slow quickly slowly quietly loudly carefully well hard together alone');
put('adverb.frequency', 'always never sometimes often usually again once twice every daily weekly yearly');
put('adverb.comment', 'luckily unfortunately maybe hopefully probably actually really');
put('adverb.degree', 'very too so almost completely just only even quite more most less');
put('adverb.degree', 'not');
put('preposition.location', 'in on at under behind between next near by beside inside outside');
put('preposition.time', 'during until since');
put('preposition.position', 'up down over above below across through around into onto off out along toward towards');
put('preposition.other', 'to from with without for of about like against');
put('joining.list', 'and but or nor because if though although unless while whether');
put('adjective.number', 'one two three four five six seven eight nine ten eleven twelve hundred second third half zero');
put('adjective.comparative', 'bigger biggest smaller smallest better best worse worst taller tallest faster fastest older oldest younger youngest happier happiest longer longest');
put('adjective.descriptive', 'big little small tiny good bad happy sad mad angry scared hot cold warm cool dirty clean tall short long new old young red blue green yellow orange purple pink black white brown gray grey favorite different same other pretty funny nice silly hungry tired sick fun great high low loud quiet soft wet dry full empty right wrong ready busy cute fast slow');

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

// Utterances in one row: split at . ? ! and new lines. A row with words but no end mark is one utterance.
export function utterances(text) {
  return String(text || '').replace(/\([^)]*\)/g, (m) => m.replace(/[.?!]/g, ' ')).split(/[.?!\n]+/).map((s) => s.trim()).filter((s) => words(s).length || hasXXX(s));
}

// First guess for one word, as "row.box". Teacher choices (overrides) always win.
export function guessBox(word, overrides = {}) {
  const w = String(word).toLowerCase();
  if (overrides[w]) return overrides[w];
  if (L[w]) return L[w];
  if (/^[a-z]+n't$/.test(w)) return 'verb.aux';
  if (/self$|selves$/.test(w)) return 'pronoun.reflexive';
  if (/ing$/.test(w) && w.length > 4 && !NOT_ING.has(w) && !/thing$/.test(w)) return 'verb.progressive';
  if (/ed$/.test(w) && w.length > 3 && !/(bed|red|sled|shed|need|seed|weed|feed)$/.test(w)) return 'verb.regPast';
  if (/ly$/.test(w) && w.length > 4 && !/(family|fly|belly|jelly|lily|holly|ally|bully|silly|ugly|curly|early)$/.test(w)) return 'adverb.manner';
  if (/(est|er)$/.test(w) && w.length > 4 && L[w.replace(/(est|er)$/, '')] === 'adjective.descriptive') return 'adjective.comparative';
  if (/(ful|less|ous|ish|ive|able)$/.test(w) && w.length > 5) return 'adjective.descriptive';
  return 'noun.list';
}

const NOT_ING = new Set(list('king ring wing spring string swing morning evening ceiling building birthday ping pong sling sting'));
const MODE_TOTAL = { S: 'S', G: 'S', SV: 'SV', V: 'V' };

/* Everything the tracker form asks for, for one sample.
 * sample = { kind, rows: [{ ctx, text, mode, comment }], overrides: { word: 'row.box' } }
 */
export function analyze(sample) {
  const ov = (sample && sample.overrides) || {};
  const rows = ((sample && sample.rows) || []).filter((r) => String(r.text || '').trim());
  const boxes = Object.fromEntries(BOXES.map((b) => [b.key, new Map()]));
  const modes = { S: 0, SV: 0, V: 0 };
  let total = 0, uttN = 0, clearN = 0, clearWords = 0;
  for (const r of rows) {
    const ws = words(r.text);
    total += ws.length;
    modes[MODE_TOTAL[r.mode] || 'S'] += ws.length;
    for (const w of ws) { const key = boxes[guessBox(w, ov)] ? guessBox(w, ov) : 'noun.list'; boxes[key].set(w, (boxes[key].get(w) || 0) + 1); }
    for (const u of utterances(r.text)) { uttN++; if (!hasXXX(u)) { clearN++; clearWords += words(u).length; } }
  }
  const round = (n) => Math.round(n * 10) / 10;
  const rowCounts = Object.fromEntries(CONTENT.map((c) => [c.k, c.boxes.reduce((a, [b]) => a + [...boxes[`${c.k}.${b}`].values()].reduce((x, y) => x + y, 0), 0)]));
  const mainMode = Object.entries(modes).sort((a, b) => b[1] - a[1])[0];
  return {
    rowsUsed: rows.length,
    utterances: uttN,
    intelligible: clearN,
    totalWords: total,
    avgLength: clearN ? round(clearWords / clearN) : 0,
    perRow: rows.length ? round(total / rows.length) : 0,
    modes, mainMode: total ? mainMode[0] : null,
    rowCounts,
    ranked: CONTENT.map((c) => ({ k: c.k, label: c.label, n: rowCounts[c.k] })).filter((x) => x.n).sort((a, b) => b.n - a.n),
    boxes: Object.fromEntries(BOXES.map((b) => [b.key, [...boxes[b.key].entries()].sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0]))])),
  };
}

export const rowWordCount = (text) => words(text).length;

// Years and months between a birthdate and the date of evaluation, like "7 years, 4 months".
export function chronAge(birth, on) {
  if (!birth || !on) return '';
  const b = new Date(birth + 'T12:00:00'), d = new Date(String(on).slice(0, 10) + 'T12:00:00');
  if (isNaN(b) || isNaN(d) || d < b) return '';
  let m = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth());
  if (d.getDate() < b.getDate()) m--;
  const y = Math.floor(m / 12); m %= 12;
  return `${y} year${y === 1 ? '' : 's'}, ${m} month${m === 1 ? '' : 's'}`;
}

// Samples saved by the first draft kept a list of lines. Turn them into form rows; nothing is lost.
export function upgradeSample(x) {
  if (!x || x.rows) return x;
  const lines = x.lines || [];
  let rows;
  if (x.kind === 'elicited') {
    rows = Array.from({ length: 15 }, () => ({ ctx: '', text: '', mode: 'S', comment: '' }));
    for (const l of lines) {
      const i = Math.min(Math.max((+l.pic || 1) - 1, 0), 14);
      if (l.who === 'C') { rows[i].text = (rows[i].text ? rows[i].text + ' ' : '') + l.text; rows[i].mode = l.mode || rows[i].mode; }
      else rows[i].comment = (rows[i].comment ? rows[i].comment + ' ' : '') + `${l.who === 'P' ? 'Peer' : l.who === 'E' ? 'Examiner' : 'Note'}: ${l.text}`;
    }
  } else {
    rows = [];
    for (const l of lines) {
      if (l.who === 'C') rows.push({ ctx: '', text: l.text, mode: l.mode || 'S', comment: '' });
      else if (rows.length) rows[rows.length - 1].comment = (rows[rows.length - 1].comment ? rows[rows.length - 1].comment + ' ' : '') + `${l.who === 'P' ? 'Peer' : l.who === 'E' ? 'Examiner' : 'Note'}: ${l.text}`;
      else rows.push({ ctx: l.text, text: '', mode: 'S', comment: '' });
    }
  }
  // Old box names → form boxes.
  const map = { noun: 'noun.list', pronoun: 'pronoun.subjective', adjective: 'adjective.descriptive', article: 'article.list', verb: 'verb.action', conjunction: 'joining.list', adverb: 'adverb.manner', preposition: 'preposition.other', interjection: 'social.other' };
  const overrides = {};
  for (const [w, k] of Object.entries(x.overrides || {})) overrides[w] = map[k] || k;
  return Object.assign({}, x, { rows, overrides, checks: x.checks || {}, examples: x.examples || {}, informal: x.informal || {} });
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
