import { describe, expect, it } from 'vitest';
import advanced from './content/advanced.json';
import links from './content/links.json';
import { stages } from './content/stages';

const ids = stages.map((s) => s.id);
const resources = [...Object.values(links.goDeeper), ...advanced.map((card) => card.goDeeper)];
const sources = [...Object.values(links.sources), ...advanced.map((card) => card.sources)];

describe('go deeper and sources', () => {
  it('covers every stage', () => {
    expect(Object.keys(links.goDeeper)).toEqual(ids);
    expect(Object.keys(links.sources)).toEqual(ids);
  });
  it('gives 2 or 3 tagged links per card', () => {
    for (const list of resources) {
      expect(list.length).toBeGreaterThanOrEqual(2);
      expect(list.length).toBeLessThanOrEqual(3);
      for (const item of list) expect(['Free', 'Paid']).toContain(item.price);
    }
  });
  it('uses secure links, and sources say what they support', () => {
    for (const item of [...resources.flat(), ...sources.flat()]) expect(item.url).toMatch(/^https:/);
    for (const source of sources.flat()) expect(source.supports).toBeTruthy();
  });
  it('keeps the advanced text free of human-mind words', () => {
    const text = advanced.map((c) => [c.does, c.like, c.misconception, c.product].join(' ')).join(' ');
    expect(text).not.toMatch(/\b(thinks?|understands?|knows?)\b/i);
  });
});
