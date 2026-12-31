import { Button, Slider, Tile } from '@carbon/react';
import type { Settings } from '../model/sampling';
import { useRef } from 'react';
import { model } from '../content/stages';
import { MAX_ANSWER_TOKENS } from '../model/limits';
import { SourceLabel } from './SourceLabel';

interface Props {
  text: string;
  settings: Settings;
  onSettings: (settings: Settings) => void;
  promptTokens: number;
  answerIds: number[];
  answerText: string;
  busy: boolean;
  onGenerate: (count: number, from?: number[]) => void;
  onStop: () => void;
}

export function AnswerPanel(props: Props) {
  const { text, settings, onSettings, promptTokens, answerIds, answerText, busy, onGenerate, onStop } = props;
  const count = answerIds.length;
  const ended = answerIds.at(-1) === model.endTokenId;
  const full = count >= MAX_ANSWER_TOKENS;
  const shown = answerText.replace('<|im_end|>', '');
  const buttons = useRef<HTMLDivElement>(null);

  // A truly disabled button drops keyboard focus, so these only say they are unavailable.
  const press = (off: boolean, run: () => void) => ({
    'aria-disabled': off,
    onClick: () => {
      if (!off) run();
    },
  });

  return (
    <Tile className="lab__panel">
      <h2>Pick one, add it, go again</h2>
      <Slider
        labelText="Temperature"
        min={0}
        max={2}
        step={0.1}
        value={settings.temperature}
        onChange={({ value }) => onSettings({ ...settings, temperature: value })}
      />
      <p className="answer">
        {text}
        <mark>{shown}</mark>
      </p>
      {ended && <p className="lab__note">The model picked its end-of-reply token, so it stopped.</p>}
      {full && <p className="lab__note">This page stops at {MAX_ANSWER_TOKENS} answer tokens.</p>}

      <div className="answer__buttons" ref={buttons}>
        <Button size="md" {...press(busy || ended || full, () => onGenerate(1))}>
          Add one token
        </Button>
        <Button size="md" kind="secondary" {...press(busy || ended || full, () => onGenerate(20))}>
          Add up to 20
        </Button>
        <Button size="md" kind="tertiary" {...press(busy || count === 0, () => onGenerate(count, []))}>
          Re-roll
        </Button>
        <Button size="md" kind="ghost" {...press(busy || count === 0, () => onGenerate(0, []))}>
          Clear
        </Button>
        {busy && (
          <Button
            size="md"
            kind="danger--ghost"
            onClick={() => {
              onStop();
              buttons.current?.querySelector('button')?.focus();
            }}
          >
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
