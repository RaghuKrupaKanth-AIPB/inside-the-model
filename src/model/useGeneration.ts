import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import model from '../content/model.json';
import type { ModelClient } from './client';
import { MAX_ANSWER_TOKENS, MAX_CHARACTERS, MAX_PROMPT_TOKENS } from './limits';
import type { Encoded, Prediction } from './protocol';
import { distribution, pickRank, type Settings } from './sampling';

interface State {
  prompt: Encoded | null;
  answerIds: number[];
  prediction: Prediction | null;
}

const EMPTY: State = { prompt: null, answerIds: [], prediction: null };

/** Everything that depends on the typed text: its tokens, the scores and the answer so far. */
export function useGeneration(
  client: RefObject<ModelClient | null>,
  ready: boolean,
  text: string,
  settings: Settings,
) {
  const [state, setState] = useState<State>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const latest = useRef(state);
  const settingsRef = useRef(settings);
  /** Goes up whenever the text changes or Stop is pressed, so old work is ignored. */
  const run = useRef(0);
  settingsRef.current = settings;

  const commit = useCallback((next: State) => {
    latest.current = next;
    setState(next);
  }, []);

  const tooManyCharacters = text.length > MAX_CHARACTERS;

  useEffect(() => {
    const mine = ++run.current;
    commit(EMPTY);
    setError('');
    setBusy(false);
    if (!ready || !text || tooManyCharacters) return;

    // Wait for a pause in typing before asking the model.
    const timer = setTimeout(async () => {
      try {
        setBusy(true);
        const prompt = await client.current!.encode(text);
        if (mine !== run.current) return;
        commit({ prompt, answerIds: [], prediction: null });
        if (prompt.ids.length > 0 && prompt.ids.length <= MAX_PROMPT_TOKENS) {
          const prediction = await client.current!.predict(prompt.ids, []);
          if (mine !== run.current) return;
          commit({ prompt, answerIds: [], prediction });
        }
        setBusy(false);
      } catch (failure) {
        if (mine !== run.current) return;
        setError(failure instanceof Error ? failure.message : String(failure));
        setBusy(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [client, ready, text, tooManyCharacters, commit]);

  /** Picks `count` tokens one after another, starting from the answer in `from`. */
  const generate = useCallback(
    async (count: number, from?: number[]) => {
      const mine = ++run.current;
      const { prompt } = latest.current;
      if (!prompt || !latest.current.prediction) return;
      setBusy(true);
      setError('');
      try {
        let answerIds = from ?? latest.current.answerIds;
        let prediction = from
          ? await client.current!.predict(prompt.ids, from)
          : latest.current.prediction;
        if (mine !== run.current) return;
        commit({ prompt, answerIds, prediction });

        for (let i = 0; i < count && answerIds.length < MAX_ANSWER_TOKENS; i++) {
          if (answerIds.at(-1) === model.endTokenId) break;
          const chances = distribution(prediction.sortedScores, settingsRef.current);
          const id = prediction.sortedIds[pickRank(chances, Math.random())];
          answerIds = [...answerIds, id];
          prediction = await client.current!.predict(prompt.ids, answerIds);
          if (mine !== run.current) return;
          commit({ prompt, answerIds, prediction });
        }
        setBusy(false);
      } catch (failure) {
        if (mine !== run.current) return;
        setError(failure instanceof Error ? failure.message : String(failure));
        setBusy(false);
      }
    },
    [client, commit],
  );

  const stop = useCallback(() => {
    run.current++;
    setBusy(false);
  }, []);

  return { ...state, busy, error, tooManyCharacters, generate, stop };
}
