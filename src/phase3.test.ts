import { describe, expect, it } from 'vitest';
import tired from './data/recorded/dog-tired.json';
import wide from './data/recorded/dog-wide.json';
import index from './data/recorded/index.json';
import model from './content/model.json';
import { attentionRow } from './recorded/attention';

const position = (word: string) => tired.tokens.findIndex((t) => t.text === word);
const fromIt = (recording: typeof tired) =>
  attentionRow(recording.attention, position(' it'), 'all', 'all');

describe('recorded examples', () => {
  it('were made from the same model version the page runs', () => {
    expect(index.revision).toBe(model.revision);
    expect(index.sentences).toHaveLength(10);
  });
  it('shows "it" drawing on "dog" more than on "road" (by a little)', () => {
    const shares = fromIt(tired);
    expect(shares[position(' dog')]).toBeGreaterThan(shares[position(' road')]);
  });
  it('gives shares that add up to about 100%', () => {
    expect(fromIt(tired).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
  });
  it('gives "it" the same numbers whether the later word is "tired" or "wide"', () => {
    expect(fromIt(wide)).toEqual(fromIt(tired));
  });
  it('backs up the hand-picked head mentioned on screen', () => {
    const shares = attentionRow(tired.attention, position(' it'), 13, 8);
    expect(shares[position(' dog')]).toBeGreaterThan(0.5);
  });
});
