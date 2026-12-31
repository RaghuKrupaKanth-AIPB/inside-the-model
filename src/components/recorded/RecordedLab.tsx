import { Select, SelectItem } from '@carbon/react';
import { useEffect, useState } from 'react';
import { index, loadRecording, type Recording } from '../../recorded/data';
import { AttentionPanel } from './AttentionPanel';
import { EmbeddingPanel } from './EmbeddingPanel';
import { LayersPanel } from './LayersPanel';

/** Stages 3 to 5, for sentences recorded in advance. */
export function RecordedLab({ typed }: { typed: string }) {
  const [id, setId] = useState(index.sentences[0].id);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [failed, setFailed] = useState(false);
  const match = index.sentences.find((sentence) => sentence.text === typed.trim());

  // If someone types one of the recorded sentences, show that one.
  useEffect(() => {
    if (match) setId(match.id);
  }, [match]);

  useEffect(() => {
    let current = true;
    setFailed(false);
    loadRecording(id).then(
      (loaded) => current && setRecording(loaded),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [id]);

  return (
    <>
      <div className="recorded-picker">
        <Select
          id="recorded"
          labelText="Stages 3 to 5: choose a recorded sentence"
          helperText={
            typed && !match
              ? 'Your own sentence is not recorded, so these stages show the one chosen here.'
              : 'These stages were recorded in advance.'
          }
          value={id}
          onChange={(event) => setId(event.target.value)}
        >
          {index.sentences.map((sentence) => (
            <SelectItem key={sentence.id} value={sentence.id} text={sentence.text} />
          ))}
        </Select>
      </div>
      {failed && <p className="lab__note">That recording did not load. Reload the page to try again.</p>}
      {recording && (
        <>
          <EmbeddingPanel key={`e-${recording.id}`} recording={recording} />
          <AttentionPanel key={`a-${recording.id}`} recording={recording} />
          <LayersPanel key={`l-${recording.id}`} recording={recording} />
        </>
      )}
    </>
  );
}
