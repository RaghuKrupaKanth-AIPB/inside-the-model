// Reads the files made by scripts/record.py.
import index from '../data/recorded/index.json';

export interface Recording {
  id: string;
  text: string;
  tokens: { id: number; text: string }[];
  embeddings: number[][];
  /** [layer][head]: shares in thousandths, row by row, only as far as the diagonal. */
  attention: number[][][];
  byLayer: { text: string; share: number }[][];
}

export { index };

const files = import.meta.glob<{ default: Recording }>([
  '../data/recorded/*.json',
  '!../data/recorded/index.json',
]);

export async function loadRecording(id: string): Promise<Recording> {
  return (await files[`../data/recorded/${id}.json`]()).default;
}
