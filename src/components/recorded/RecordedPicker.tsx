import { Select, SelectItem } from '@carbon/react';
import { useEffect, useState, type ReactNode } from 'react';
import { index, loadRecording, type Recording } from '../../recorded/data';

interface Props {
  /** The sentence the stage's question is about. */
  start: string;
  typed: string;
  children: (recording: Recording) => ReactNode;
}

/** Lets the learner choose a recorded sentence, then shows it. */
export function RecordedPicker({ start, typed, children }: Props) {
  const match = index.sentences.find((sentence) => sentence.text === typed.trim());
  const [id, setId] = useState(start);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [failed, setFailed] = useState(false);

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
      <Select
        id="recorded"
        labelText="Recorded sentence"
        helperText={
          match && match.id !== id
            ? 'Your own sentence is also recorded. You can choose it here.'
            : 'These were recorded in advance.'
        }
        value={id}
        onChange={(event) => setId(event.target.value)}
      >
        {index.sentences.map((sentence) => (
          <SelectItem key={sentence.id} value={sentence.id} text={sentence.text} />
        ))}
      </Select>
      {failed && <p className="lab__note">That recording did not load. Reload the page to try again.</p>}
      {recording && <div key={recording.id}>{children(recording)}</div>}
    </>
  );
}
