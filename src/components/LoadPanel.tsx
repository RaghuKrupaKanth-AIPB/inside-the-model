import { Button, InlineNotification, ProgressBar, Tile } from '@carbon/react';
import { useRef } from 'react';
import { model } from '../content/stages';
import type { Engine } from '../model/protocol';
import type { Status } from '../model/useModel';

const ENGINE_NAMES: Record<Engine, string> = {
  webgpu: 'your graphics chip (WebGPU)',
  wasm: 'your processor (WASM, slower)',
};

interface Props {
  status: Status;
  engine: Engine | null;
  progress: number;
  error: string;
  onLoad: () => void;
}

function Panel({ status, engine, progress, error, onLoad }: Props) {
  if (status === 'ready' && engine) {
    return (
      <p className="lab__running" role="status">
        {model.name} is running on {ENGINE_NAMES[engine]}, using a compressed copy (
        {model.downloads[engine].dtype}). Other copies can give different numbers. Nothing you type
        leaves this computer.
      </p>
    );
  }

  const size = engine ? Math.round(model.downloads[engine].bytes / 1_000_000) : null;

  return (
    <Tile className="lab__panel">
      <h2>Run the real model on your laptop</h2>
      <p>
        {model.name} ({model.licence}) downloads once from Hugging Face, then your browser keeps it.
        {engine && ` It will run on ${ENGINE_NAMES[engine]}.`}
      </p>
      {status === 'loading' ? (
        <ProgressBar
          label={progress < 1 ? `Downloading ${size} MB` : 'Starting the model'}
          value={Math.round(progress * 100)}
          helperText={`${Math.round(progress * 100)}%`}
        />
      ) : (
        <Button onClick={onLoad} disabled={!engine}>
          {size ? `Load the model (${size} MB)` : 'Checking your browser'}
        </Button>
      )}
      {status === 'error' && (
        <InlineNotification
          kind="error"
          hideCloseButton
          title="The model did not load."
          subtitle={`Check your internet connection and press the button again. Details: ${error}`}
        />
      )}
    </Tile>
  );
}

export function LoadPanel(props: Props) {
  const box = useRef<HTMLDivElement>(null);
  // The load button disappears once pressed, so keep the keyboard's place here.
  const onLoad = () => {
    props.onLoad();
    box.current?.focus();
  };
  return (
    <div ref={box} tabIndex={-1}>
      <Panel {...props} onLoad={onLoad} />
    </div>
  );
}
