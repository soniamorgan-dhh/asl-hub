import { describe, it, expect } from 'vitest';
import { words, guessPOS, guessType, parseLog, analyze, compareText, hasXXX } from '../../src/langsample.js';

// Lines are the made-up practice examples from the RDSPD training slides (no real student data).
describe('language samples', () => {
  it('counts words, leaving out notes in brackets, repeats and XXX', () => {
    expect(words('mom dad going(2x) to wash(3x) dirty (gestures rolling down) all done clean')).toEqual(['mom', 'dad', 'going', 'to', 'wash', 'dirty', 'all', 'done', 'clean']);
    expect(words('What they doing XXX?')).toEqual(['what', 'they', 'doing']);
    expect(hasXXX('What they doing XXX?')).toBe(true);
    expect(words('Wait *name of peer* let me show you.')).toEqual(['wait', 'name', 'let', 'me', 'show', 'you']);
  });

  it('guesses parts of speech in the tracker boxes', () => {
    expect(guessPOS('the')).toBe('article');
    expect(guessPOS('she')).toBe('pronoun');
    expect(guessPOS('walking')).toBe('verb');
    expect(guessPOS('and')).toBe('conjunction');
    expect(guessPOS('in')).toBe('preposition');
    expect(guessPOS('yay')).toBe('interjection');
    expect(guessPOS('slowly')).toBe('adverb');
    expect(guessPOS('dirty')).toBe('adjective');
    expect(guessPOS('giraffe')).toBe('noun');
    expect(guessPOS('giraffe', { giraffe: 'verb' })).toBe('verb');
  });

  it('guesses sentence types', () => {
    expect(guessType('girl sad')).toBe('fragment');
    expect(guessType('You want this one?')).toBe('simple');
    expect(guessType('I want the toy and she wants the book')).toBe('compound');
    expect(guessType('I cried because I fell')).toBe('complex');
  });

  it('reads a pasted log', () => {
    const l = parseLog('1. C: Ok look my favorite. [SV]\n(peer asks a question)\nP: now my turn\n2. Yes, sure.', { who: 'C', mode: 'S' });
    expect(l).toHaveLength(4);
    expect(l[0]).toMatchObject({ who: 'C', mode: 'SV', pic: 1, text: 'Ok look my favorite.' });
    expect(l[1].who).toBe('P');
    expect(l[2]).toMatchObject({ who: 'P', text: 'now my turn' });
    expect(l[3]).toMatchObject({ who: 'C', mode: 'S', pic: 2 });
  });

  it('fills in the tracker numbers', () => {
    const s = { kind: 'spontaneous', lines: [
      { who: 'C', mode: 'SV', text: 'Ok look my favorite.' },
      { who: 'P', mode: 'V', text: 'now my turn' },
      { who: 'C', mode: 'S', text: 'What they doing XXX?' },
      { who: 'C', mode: 'S', text: 'Girl sad', type: 'simple' },
    ] };
    const a = analyze(s);
    expect(a.utterances).toBe(3);
    expect(a.intelligible).toBe(2);
    expect(a.totalWords).toBe(9);
    expect(a.avgLength).toBe(3);
    expect(a.types.simple).toBe(3);
    expect(a.modes).toEqual({ S: 5, SV: 4, V: 0 });
    expect(a.ranked[0].k).toBe('pronoun');
  });

  it('drafts the comparison paragraph', () => {
    const sp = { lines: [{ who: 'C', mode: 'V', text: 'yay ok' }], partner: 'A peer' };
    const el = { at: 'Dec 1', lines: [{ who: 'C', mode: 'S', text: 'mom dad going to wash the car' }] };
    const t = compareText(sp, el);
    expect(t).toContain('with a peer');
    expect(t).toContain('average of 2 words');
    expect(t).toContain('taken on Dec 1');
    expect(t).toContain('less language when not prompted');
  });
});
