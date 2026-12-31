import { useState } from 'react';
import { DEFAULT_SETTINGS } from '../model/sampling';
import { useGeneration } from '../model/useGeneration';
import { useModel } from '../model/useModel';

/** The model, the typed sentence and the sliders, shared by every page. */
export function useLive() {
  const model = useModel();
  const [text, setText] = useState('');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const ready = model.status === 'ready';
  const run = useGeneration(model.client, ready, text, settings);
  return { model, ready, text, setText, settings, setSettings, run };
}

export type Live = ReturnType<typeof useLive>;
