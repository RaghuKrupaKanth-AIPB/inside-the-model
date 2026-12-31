import { describe, expect, it } from 'vitest';
import { spoken, toPieces, visible } from './model/pieces';
import { DEFAULT_SETTINGS, distribution, formatPercent, pickRank } from './model/sampling';

const scores = Float32Array.from([5, 3, 2, 1, 0]);
const at = (change: Partial<typeof DEFAULT_SETTINGS>) =>
  distribution(scores, { ...DEFAULT_SETTINGS, ...change });
const total = (values: Float64Array) => values.reduce((a, b) => a + b, 0);

describe('sampling', () => {
  it('gives shares that add up to 100%', () => {
    expect(total(at({}).final)).toBeCloseTo(1);
  });
  it('at temperature 0 always picks the top token', () => {
    const chances = at({ temperature: 0 });
    for (const random of [0, 0.5, 0.999999]) expect(pickRank(chances, random)).toBe(0);
  });
  it('flattens the bars as temperature rises', () => {
    expect(at({ temperature: 2 }).final[0]).toBeLessThan(at({ temperature: 1 }).final[0]);
    expect(at({ temperature: 1 }).final[0]).toBeLessThan(at({ temperature: 0.5 }).final[0]);
  });
  it('top-k keeps only k tokens', () => {
    const chances = at({ topK: 2 });
    expect(chances.kept).toBe(2);
    expect(chances.final[2]).toBe(0);
    expect(total(chances.final)).toBeCloseTo(1);
  });
  it('top-p keeps the smallest set that reaches p', () => {
    // Shares are roughly 82%, 11%, 4%, 2%, 1%.
    expect(at({ topP: 0.8 }).kept).toBe(1);
    expect(at({ topP: 0.9 }).kept).toBe(2);
  });
  it('never picks a cut token', () => {
    expect(pickRank(at({ topK: 2 }), 0.999999)).toBe(1);
  });
  it('writes tiny shares honestly', () => {
    expect(formatPercent(0.00001)).toBe('<0.1%');
    expect(formatPercent(0)).toBe('0%');
  });
});

describe('token pieces', () => {
  it('groups tokens that are parts of one character', () => {
    const decode = (ids: number[]) => (ids.join() === '1,2' ? '🙂' : ids[0] === 3 ? 'a' : '\uFFFD');
    expect(toPieces([1, 2, 3], decode)).toEqual([
      { id: 1, text: '🙂', part: { index: 1, of: 2 } },
      { id: 2, text: '🙂', part: { index: 2, of: 2 } },
      { id: 3, text: 'a' },
    ]);
  });
  it('shows and names spaces', () => {
    expect(visible(' dog')).toBe('·dog');
    expect(spoken(' dog')).toBe('space, dog');
  });
});
