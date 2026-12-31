import type { Piece } from './pieces';

export type Engine = 'webgpu' | 'wasm';

export interface Encoded {
  ids: number[];
  /** Only the first few hundred, to keep the page quick. */
  pieces: Piece[];
}

export interface Prediction {
  /** Every token in the vocabulary, highest score first. */
  sortedIds: Int32Array;
  sortedScores: Float32Array;
  top: { id: number; text: string }[];
  answerText: string;
}

export type Request =
  | { type: 'load'; engine: Engine }
  | { type: 'encode'; text: string }
  | { type: 'predict'; promptIds: number[]; answerIds: number[] };

export type Reply =
  | { type: 'progress'; loaded: number; total: number }
  | { type: 'result'; requestId: number; value: unknown }
  | { type: 'failed'; requestId: number; message: string };
