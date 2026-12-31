import { Button, InlineNotification, TextArea } from '@carbon/react';
import { MAX_CHARACTERS, MAX_PROMPT_TOKENS } from '../model/limits';
import type { Live } from '../app/useLive';
import { LoadPanel } from './LoadPanel';

export const EXAMPLE = "The dog didn't cross the road because it was tired";

export function SentenceBox({ live }: { live: Live }) {
  return (
    <TextArea
      id="sentence"
      labelText="Type your own sentence"
      placeholder={EXAMPLE}
      helperText="Your text stays on this computer."
      rows={2}
      value={live.text}
      onChange={(event) => live.setText(event.target.value)}
    />
  );
}

export function Loader({ live }: { live: Live }) {
  const { status, engine, progress, error, load } = live.model;
  return <LoadPanel status={status} engine={engine} progress={progress} error={error} onLoad={load} />;
}

/** The box, the load button and any message the stages that use the live model need. */
export function LiveInput({ live }: { live: Live }) {
  const { ready, text, run } = live;
  const tokens = run.prompt?.ids.length ?? 0;

  return (
    <>
      <SentenceBox live={live} />
      <Loader live={live} />
      {ready && !text && (
        <p className="lab__note">
          The box is empty. Type something, or{' '}
          <Button size="sm" kind="ghost" onClick={() => {
              live.setText(EXAMPLE);
              document.getElementById('sentence')?.focus();
            }}>use the example sentence</Button>
        </p>
      )}
      {ready && run.tooManyCharacters && (
        <InlineNotification kind="warning" hideCloseButton title="That text is very long."
          subtitle={`Please keep it under ${MAX_CHARACTERS.toLocaleString('en')} characters.`} />
      )}
      {run.error && (
        <InlineNotification kind="error" hideCloseButton title="The model could not run on that text."
          subtitle={`Change the text to try again. Details: ${run.error}`} />
      )}
      {tokens > MAX_PROMPT_TOKENS && (
        <InlineNotification kind="warning" hideCloseButton title={`That is ${tokens.toLocaleString('en')} tokens.`}
          subtitle={`To stay quick, this page predicts for up to ${MAX_PROMPT_TOKENS}. Shorten the text to see next tokens.`} />
      )}
      {ready && run.busy && !run.prediction && <p className="lab__note" role="status">Working…</p>}
    </>
  );
}
