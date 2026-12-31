/** A layer or head number, or "all" for the average. */
export type Choice = number | 'all';

/**
 * How much the token at `row` draws on itself and each earlier token, as shares of 1.
 * Later tokens are not listed: the model cannot look ahead.
 */
export function attentionRow(
  attention: number[][][],
  row: number,
  layer: Choice,
  head: Choice,
): number[] {
  const layers = layer === 'all' ? attention : [attention[layer]];
  const start = (row * (row + 1)) / 2;
  const sum = new Array<number>(row + 1).fill(0);
  let count = 0;
  for (const heads of layers) {
    for (const values of head === 'all' ? heads : [heads[head]]) {
      for (let column = 0; column <= row; column++) sum[column] += values[start + column];
      count++;
    }
  }
  return sum.map((value) => value / count / 1000);
}
