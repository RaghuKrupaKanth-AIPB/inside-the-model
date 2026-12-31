import { InlineNotification } from '@carbon/react';
import { useState } from 'react';
import { MAX_CHARACTERS, MAX_PROMPT_TOKENS } from '../model/limits';
import { DEFAULT_SETTINGS } from '../model/sampling';
import { useGeneration } from '../model/useGeneration';
import { useModel } from '../model/useModel';
import { AnswerPanel } from './AnswerPanel';
import { LoadPanel } from './LoadPanel';
import { NextTokenPanel } from './NextTokenPanel';
import { RecordedLab } from './recorded/RecordedLab';
import { TokenPanel } from './TokenPanel';

export function LiveLab({ text }: { text: string }) {
  const { status, engine, progress, error, load, client } = useModel();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const ready = status === 'ready';
  const run = useGeneration(client, ready, text, settings);
  const tokens = run.prompt?.ids.length ?? 0;

  return (
    <section className="lab" aria-label="The model, stage by stage">
      <LoadPanel status={status} engine={engine} progress={progress} error={error} onLoad={load} />

      {ready && !text && <p className="lab__note">Type something above to see its tokens.</p>}
      {ready && run.tooManyCharacters && (
        <InlineNotification
          kind="warning"
          hideCloseButton
          title="That text is very long."
          subtitle={`Please keep it under ${MAX_CHARACTERS.toLocaleString('en')} characters.`}
        />
      )}
      {run.error && (
        <InlineNotification
          kind="error"
          hideCloseButton
          title="The model could not run on that text."
          subtitle={`Change the text to try again. Details: ${run.error}`}
        />
      )}
      {ready && run.busy && !run.prediction && <p className="lab__note" role="status">Working…</p>}

      {run.prompt && <TokenPanel prompt={run.prompt} />}
      {tokens > MAX_PROMPT_TOKENS && (
        <InlineNotification
          kind="warning"
          hideCloseButton
          title={`That is ${tokens.toLocaleString('en')} tokens.`}
          subtitle={`To stay quick, this page predicts for up to ${MAX_PROMPT_TOKENS}. Shorten the text to see next tokens.`}
        />
      )}
      <RecordedLab typed={text} />
      {run.prediction && (
        <>
          <NextTokenPanel prediction={run.prediction} settings={settings} onChange={setSettings} />
          <AnswerPanel
            text={text}
            promptTokens={tokens}
            answerIds={run.answerIds}
            answerText={run.prediction.answerText}
            busy={run.busy}
            onGenerate={run.generate}
            onStop={run.stop}
          />
        </>
      )}
    </section>
  );
}
