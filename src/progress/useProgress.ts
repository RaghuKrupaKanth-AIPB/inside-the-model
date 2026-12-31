import { useCallback, useState } from 'react';
import { EMPTY_PROGRESS, parse, record, STORAGE_KEY, type Progress, type StageProgress } from './progress';

// Some browsers block storage. The page still works; progress just is not kept.
function read(): Progress {
  try {
    return parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY_PROGRESS;
  }
}

function write(progress: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* nothing to do */
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(read);

  const change = useCallback((next: (old: Progress) => Progress) => {
    setProgress((old) => {
      const value = next(old);
      write(value);
      return value;
    });
  }, []);

  return {
    progress,
    saveStage: useCallback((id: string, result: StageProgress) => change((p) => record(p, id, result)), [change]),
    saveFinal: useCallback((correct: boolean) => change((p) => ({ ...p, final: p.final ?? { correct } })), [change]),
    reset: useCallback(() => change(() => EMPTY_PROGRESS), [change]),
  };
}

export type ProgressStore = ReturnType<typeof useProgress>;
