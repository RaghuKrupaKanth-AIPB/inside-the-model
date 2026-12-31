import { describe, expect, it } from 'vitest';
import quiz from './content/quiz.json';
import { stages } from './content/stages';
import index from './data/recorded/index.json';
import capital from './data/recorded/capital.json';
import { buildChain, countSentence, tokenOptions } from './pages/questions';
import { EMPTY_PROGRESS, isComplete, parse, record, score } from './progress/progress';

const ids = stages.map((s) => s.id);

describe('questions', () => {
  it('has a guess and a check for every stage', () => {
    expect(Object.keys(quiz.predictions)).toEqual(ids);
    expect(Object.keys(quiz.checks)).toEqual(ids);
    for (const check of Object.values(quiz.checks)) {
      expect(check.options[check.answer]).toBeTruthy();
      expect(check.why).toBeTruthy();
    }
  });
  it('asks about things the recordings actually show', () => {
    const topIsParis = capital.byLayer.map((layer) => layer[0].text === ' Paris');
    expect(topIsParis.indexOf(true)).toBe(topIsParis.length - 1);
    expect(index.sameWord.similarity[0]).toBe(1);
    const [english, telugu] = index.tokenCounts;
    expect(telugu.tokens).toBeGreaterThan(english.tokens);
  });
  it('never says the model thinks, understands or knows', () => {
    // "You just thought like a model" is about the learner, and lives in the page code.
    expect(JSON.stringify(quiz)).not.toMatch(/\b(thinks?|understands?|knows?)\b/i);
  });
  it('words the count correctly for one, many and none', () => {
    expect(countSentence(1, 1)).toBe('1 word became 1 token.');
    expect(countSentence(10, 11)).toBe('10 words became 11 tokens.');
    expect(countSentence(0, 1)).toContain('only spaces');
  });
  it('compares tokens with words', () => {
    expect([tokenOptions(9, 10), tokenOptions(10, 10), tokenOptions(11, 10)]).toEqual([0, 1, 2]);
  });
  it('builds a chain with exactly one gap and the right option', () => {
    const titles = stages.map((s) => s.title);
    for (const r of [0, 0.5, 0.999]) {
      const chain = buildChain(titles, quiz.final.distractors, () => r);
      expect(chain.links.filter((l) => l === null)).toHaveLength(1);
      expect(titles.indexOf(chain.options[chain.answer])).toBe(chain.links.indexOf(null));
    }
  });
});

describe('progress', () => {
  const right = { check: { choice: 1, correct: true } };
  it('keeps the first answer as the score', () => {
    let p = record(EMPTY_PROGRESS, 'tokens', right);
    p = record(p, 'tokens', { check: { choice: 0, correct: false } });
    expect(score(p, ids)).toBe(1);
  });
  it('is complete only after all checks and the final chain', () => {
    const all = ids.reduce((p, id) => record(p, id, right), EMPTY_PROGRESS);
    expect(isComplete(all, ids)).toBe(false);
    expect(isComplete({ ...all, final: { correct: false } }, ids)).toBe(true);
  });
  it('survives broken saved data', () => {
    for (const bad of [null, '', 'nope', '{"stages":null}', '5']) expect(parse(bad)).toEqual(EMPTY_PROGRESS);
  });
});
