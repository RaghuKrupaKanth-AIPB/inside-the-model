import { Button, Tile } from '@carbon/react';
import { model } from '../content/stages';
import { MAX_ANSWER_TOKENS } from '../model/limits';
import { SourceLabel } from './SourceLabel';

interface Props {
  text: string;
  promptTokens: number;
  answerIds: number[];
  answerText: string;
  busy: boolean;
  onGenerate: (count: number, from?: number[]) => void;
  onStop: () => void;
}

export function AnswerPanel(props: Props) {
  const { text, promptTokens, answerIds, answerText, busy, onGenerate, onStop } = props;
  const count = answerIds.length;
  const ended = answerIds.at(-1) === model.endTokenId;
  const full = count >= MAX_ANSWER_TOKENS;
  const shown = answerText.replace('<|im_end|>', '');

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stage 7</p>
      <h2>Pick one, add it, go again</h2>
      <p className="answer">
        {text}
        <mark>{shown}</mark>
      </p>
      {ended && <p className="lab__note">The model picked its end-of-reply token, so it stopped.</p>}
      {full && <p className="lab__note">This page stops at {MAX_ANSWER_TOKENS} answer tokens.</p>}

      <div className="answer__buttons">
        <Button size="md" disabled={busy || ended || full} onClick={() => onGenerate(1)}>
          Add one token
        </Button>
        <Button size="md" kind="secondary" disabled={busy || ended || full} onClick={() => onGenerate(20)}>
          Add up to 20
        </Button>
        <Button size="md" kind="tertiary" disabled={busy || count === 0} onClick={() => onGenerate(count, [])}>
          Re-roll
        </Button>
        <Button size="md" kind="ghost" disabled={busy || count === 0} onClick={() => onGenerate(0, [])}>
          Clear
        </Button>
        {busy && (
          <Button size="md" kind="danger--ghost" onClick={onStop}>
            Stop
          </Button>
        )}
      </div>

      <dl className="counter">
        <div><dt>Prompt tokens</dt><dd>{promptTokens}</dd></div>
        <div><dt>Answer tokens</dt><dd>{count}</dd></div>
        <div><dt>Total</dt><dd>{promptTokens + count}</dd></div>
      </dl>
      <SourceLabel kind="LIVE" />
    </Tile>
  );
}
