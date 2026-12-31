// What the learner has done, kept in this browser only.
export interface StageProgress {
  /** Was the guess before the reveal right? Not scored. */
  guess?: boolean;
  /** The first answer to the stage check. It is the score. */
  check?: { choice: number; correct: boolean };
}

export interface Progress {
  stages: Record<string, StageProgress>;
  final?: { correct: boolean };
}

export const STORAGE_KEY = 'inside-the-model.progress.v1';
export const EMPTY_PROGRESS: Progress = { stages: {} };

/** Adds results without ever overwriting an earlier first answer. */
export function record(progress: Progress, id: string, result: StageProgress): Progress {
  return { ...progress, stages: { ...progress.stages, [id]: { ...result, ...progress.stages[id] } } };
}

export const checksDone = (progress: Progress, ids: string[]) =>
  ids.filter((id) => progress.stages[id]?.check).length;

export const score = (progress: Progress, ids: string[]) =>
  ids.filter((id) => progress.stages[id]?.check?.correct).length;

export const isComplete = (progress: Progress, ids: string[]) =>
  checksDone(progress, ids) === ids.length && Boolean(progress.final);

export function parse(saved: string | null): Progress {
  try {
    const value = JSON.parse(saved ?? '');
    return value && typeof value.stages === 'object' && value.stages ? value : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}
