// The maths between the model's raw scores and the token that gets picked.
// Plain functions with no model needed, so they are easy to test.

export interface Settings {
  temperature: number;
  /** Keep only the k highest. 0 means off. */
  topK: number;
  /** Keep the smallest set of top tokens adding up to this share. 1 means off. */
  topP: number;
}

export const DEFAULT_SETTINGS: Settings = { temperature: 1, topK: 0, topP: 1 };

export interface Distribution {
  /** Share for every token after temperature only, highest first. */
  shaped: Float64Array;
  /** Chance of being picked after top-k and top-p as well. */
  final: Float64Array;
  /** How many tokens are still allowed: always the first `kept` ones. */
  kept: number;
}

/** `sortedScores` must be ordered from highest to lowest. */
export function distribution(sortedScores: Float32Array, settings: Settings): Distribution {
  const n = sortedScores.length;
  const shaped = new Float64Array(n);
  const final = new Float64Array(n);

  if (settings.temperature <= 0) {
    // Temperature 0: always take the top token.
    shaped[0] = 1;
    final[0] = 1;
    return { shaped, final, kept: 1 };
  }

  const best = sortedScores[0];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    shaped[i] = Math.exp((sortedScores[i] - best) / settings.temperature);
    sum += shaped[i];
  }
  for (let i = 0; i < n; i++) shaped[i] /= sum;

  let kept = settings.topK > 0 ? Math.min(settings.topK, n) : n;
  let keptSum = 0;
  for (let i = 0; i < kept; i++) keptSum += shaped[i];

  if (settings.topP < 1) {
    let running = 0;
    for (let i = 0; i < kept; i++) {
      running += shaped[i] / keptSum;
      if (running >= settings.topP) {
        kept = i + 1;
        break;
      }
    }
    keptSum = 0;
    for (let i = 0; i < kept; i++) keptSum += shaped[i];
  }

  for (let i = 0; i < kept; i++) final[i] = shaped[i] / keptSum;
  return { shaped, final, kept };
}

/** Draws one position, given a random number from 0 up to (not including) 1. */
export function pickRank({ final, kept }: Distribution, random: number): number {
  let running = 0;
  for (let i = 0; i < kept; i++) {
    running += final[i];
    if (random < running) return i;
  }
  return kept - 1;
}

export function formatPercent(share: number): string {
  if (share === 0) return '0%';
  if (share < 0.001) return '<0.1%';
  if (share > 0.999 && share < 1) return '>99.9%';
  return `${(share * 100).toFixed(1)}%`;
}
