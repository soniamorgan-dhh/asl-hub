import { describe, it, expect } from 'vitest';
import { words, utterances, guessBox, analyze, compareText, hasXXX, chronAge, upgradeSample, BOXES, STRUCTURES, INFORMAL } from '../../src/langsample.js';

// Lines are the made-up practice examples from the RDSPD training slides (no real student data).
describe('language samples (Picture-Elicited tracker form)', () => {
  it('counts words, leaving out notes in brackets, repeats and XXX', () => {
    expect(words('mom dad going(2x) to wash(3x) dirty (gestures rolling down) all done clean')).toEqual(['mom', 'dad', 'going', 'to', 'wash', 'dirty', 'all', 'done', 'clean']);
    expect(words('What they doing XXX?')).toEqual(['what', 'they', 'doing']);
    expect(hasXXX('What they doing XXX?')).toBe(true);
  });

  it('splits a row into utterances', () => {
    expect(utterances('Ok look my favorite. You want this one? (points.) No that one')).toEqual(['Ok look my favorite', 'You want this one', '(points ) No that one']);
  });

  it('puts words in the boxes of the form', () => {
    const b = (w) => guessBox(w);
    expect(b('walking')).toBe('verb.progressive');
    expect(b('walks')).toBe('verb.third');
    expect(b('will')).toBe('verb.future');
    expect(b('walked')).toBe('verb.regPast');
    expect(b('ran')).toBe('verb.irrPast');
    expect(b('walk')).toBe('verb.action');
    expect(b('is')).toBe('verb.aux');
    expect(b('she')).toBe('pronoun.subjective');
    expect(b('him')).toBe('pronoun.objective');
    expect(b('mine')).toBe('pronoun.possessive');
    expect(b('everything')).toBe('pronoun.indefinite');
    expect(b('these')).toBe('pronoun.demonstrative');
    expect(b('herself')).toBe('pronoun.reflexive');
    expect(b('what')).toBe('pronoun.interrogative');
    expect(b('the')).toBe('article.list');
    expect(b('two')).toBe('adjective.number');
    expect(b('biggest')).toBe('adjective.comparative');
    expect(b('dirty')).toBe('adjective.descriptive');
    expect(b('where')).toBe('adverb.relative');
    expect(b('tomorrow')).toBe('adverb.time');
    expect(b('here')).toBe('adverb.place');
    expect(b('quietly')).toBe('adverb.manner');
    expect(b('always')).toBe('adverb.frequency');
    expect(b('almost')).toBe('adverb.degree');
    expect(b('under')).toBe('preposition.location');
    expect(b('hello')).toBe('social.greeting');
    expect(b('please')).toBe('social.polite');
    expect(b('and')).toBe('joining.list');
    expect(b('giraffe')).toBe('noun.list');
    expect(guessBox('giraffe', { giraffe: 'verb.action' })).toBe('verb.action');
    expect(BOXES.length).toBe(1 + 7 + 9 + 1 + 4 + 8 + 4 + 3 + 1);
  });

  it('has every checklist line from the form', () => {
    expect(STRUCTURES.map((s) => s.items.length)).toEqual([7, 5, 8, 10, 8]);
    expect(INFORMAL).toHaveLength(16);
  });

  it('fills in the totals', () => {
    const s = { kind: 'elicited', rows: [
      { text: 'Ok look my favorite. You want this one?', mode: 'SV' },
      { text: 'What they doing XXX?', mode: 'S' },
      { text: 'girl sad', mode: 'G' },
      { text: '', mode: 'V' },
      { text: 'mom wash car', mode: 'V' },
    ] };
    const a = analyze(s);
    expect(a.rowsUsed).toBe(4);
    expect(a.utterances).toBe(5);
    expect(a.intelligible).toBe(4);
    expect(a.totalWords).toBe(16);
    expect(a.avgLength).toBe(3.3);
    expect(a.modes).toEqual({ S: 5, SV: 8, V: 3 });
    expect(a.boxes['pronoun.possessive']).toEqual([['my', 1]]);
  });

  it('works out chronological age', () => {
    expect(chronAge('2018-08-20', '2026-12-10')).toBe('8 years, 3 months');
    expect(chronAge('', '2026-12-10')).toBe('');
  });

  it('keeps samples saved by the first draft', () => {
    const old = { kind: 'elicited', overrides: { girl: 'adjective' }, lines: [{ who: 'C', mode: 'SV', text: 'fish water', pic: 1 }, { who: 'E', text: 'What else?', pic: 1 }, { who: 'C', mode: 'S', text: 'beach walking', pic: 2 }] };
    const x = upgradeSample(old);
    expect(x.rows).toHaveLength(15);
    expect(x.rows[0]).toMatchObject({ text: 'fish water', mode: 'SV', comment: 'Examiner: What else?' });
    expect(x.rows[1].text).toBe('beach walking');
    expect(x.overrides.girl).toBe('adjective.descriptive');
    expect(x.lines).toHaveLength(3);
  });

  it('drafts the comparison paragraph', () => {
    const sp = { rows: [{ mode: 'V', text: 'yay ok' }], partner: 'A peer' };
    const el = { at: 'Dec 1', rows: [{ mode: 'S', text: 'mom dad going to wash the car' }] };
    const t = compareText(sp, el);
    expect(t).toContain('with a peer');
    expect(t).toContain('average of 2 words');
    expect(t).toContain('less language when not prompted');
  });
});
