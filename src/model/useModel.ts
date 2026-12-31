import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseEngine, ModelClient } from './client';
import type { Engine } from './protocol';

export type Status = 'idle' | 'loading' | 'ready' | 'error';

export function useModel() {
  const [status, setStatus] = useState<Status>('idle');
  const [engine, setEngine] = useState<Engine | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const client = useRef<ModelClient | null>(null);

  useEffect(() => {
    chooseEngine().then(setEngine);
    return () => client.current?.close();
  }, []);

  const load = useCallback(async () => {
    if (!engine) return;
    setStatus('loading');
    setError('');

    const attempt = async (using: Engine) => {
      client.current?.close();
      setProgress(0);
      client.current = new ModelClient((loaded, total) => setProgress(total ? loaded / total : 0));
      await client.current.load(using);
    };

    try {
      try {
        await attempt(engine);
      } catch (first) {
        if (engine !== 'webgpu') throw first;
        // The graphics chip failed: try again on the processor.
        setEngine('wasm');
        await attempt('wasm');
      }
      setStatus('ready');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
      setStatus('error');
    }
  }, [engine]);

  return { status, engine, progress, error, load, client };
}
