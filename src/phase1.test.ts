import { describe, expect, it } from 'vitest';
import { isLaptop } from './gate/isLaptop';
import { stages } from './content/stages';

describe('laptop-only gate', () => {
  it('shows the app on a laptop window', () => {
    expect(isLaptop({ innerWidth: 1440, outerWidth: 1440, touchOnly: false })).toBe(true);
  });
  it('blocks phones and tablets', () => {
    expect(isLaptop({ innerWidth: 390, outerWidth: 390, touchOnly: true })).toBe(false);
    expect(isLaptop({ innerWidth: 1180, outerWidth: 1180, touchOnly: true })).toBe(false);
  });
  it('blocks a very narrow window', () => {
    expect(isLaptop({ innerWidth: 800, outerWidth: 800, touchOnly: false })).toBe(false);
  });
  it('does not lock out a zoomed-in laptop user', () => {
    expect(isLaptop({ innerWidth: 720, outerWidth: 1440, touchOnly: false })).toBe(true);
  });
});

describe('stage content', () => {
  it('has 7 stages with every field filled', () => {
    expect(stages).toHaveLength(7);
    for (const stage of stages) {
      for (const value of Object.values(stage)) expect(value.trim()).not.toBe('');
    }
  });
  it('never says the model thinks, understands or knows', () => {
    expect(JSON.stringify(stages)).not.toMatch(/\b(thinks?|understands?|knows?)\b/i);
  });
});
