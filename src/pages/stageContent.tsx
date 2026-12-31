// For each stage: what the right guess is, and what gets shown afterwards.
import { useEffect, useState, type ReactNode } from 'react';
import type { Live } from '../app/useLive';
import { AnswerPanel } from '../components/AnswerPanel';
import { NextTokenPanel } from '../components/NextTokenPanel';
import { AttentionPanel } from '../components/recorded/AttentionPanel';
import { EmbeddingPanel } from '../components/recorded/EmbeddingPanel';
import { LayersPanel } from '../components/recorded/LayersPanel';
import { RecordedPicker } from '../components/recorded/RecordedPicker';
import { TokenPanel } from '../components/TokenPanel';
import quiz from '../content/quiz.json';
import { spoken, visible } from '../model/pieces';
import { countSentence, countWords, tokenOptions } from './questions';

export interface Question {
  question: string;
  options: string[];
  answer: number;
}

interface StageContent {
  /** Stages 1, 2, 6 and 7 need the model running; 3 to 5 use recordings. */
  needsModel: boolean;
  /** Null until there is enough to ask about. */
  question: Question | null;
  reveal: ReactNode;
}

const fixed = (id: 'token-ids' | 'embeddings' | 'attention' | 'layers' | 'next-token'): Question =>
  quiz.predictions[id];

export function useStageContent(id: string, live: Live): StageContent {
  const { run, ready, text, settings, setSettings } = live;
  const [dogIds, setDogIds] = useState<number[]>([]);

  useEffect(() => {
    if (id !== 'token-ids' || !ready) return;
    const client = live.model.client.current!;
    Promise.all([client.encode(' dog'), client.encode('dog')]).then(([a, b]) => setDogIds([a.ids[0], b.ids[0]]));
  }, [id, ready, live.model.client]);

  // Stage 6 asks about your sentence, so drop any answer left over from stage 7.
  const leftover = run.answerIds.length > 0;
  useEffect(() => {
    if (id === 'probabilities' && leftover) run.generate(0, []);
  }, [id, leftover, run.generate]);

  const recorded = (start: string, show: Parameters<typeof RecordedPicker>[0]['children']) => (
    <RecordedPicker start={start} typed={text}>{show}</RecordedPicker>
  );

  switch (id) {
    case 'tokens': {
      const base = quiz.predictions.tokens;
      const count = run.prompt?.ids.length ?? 0;
      return {
        needsModel: true,
        question: count ? { ...base, answer: tokenOptions(count, countWords(text)) } : null,
        reveal: run.prompt && (
          <>
            <p className="lab__note">{countSentence(countWords(text), count)}</p>
            <TokenPanel prompt={run.prompt} />
          </>
        ),
      };
    }
    case 'token-ids':
      return {
        needsModel: true,
        question: ready ? fixed('token-ids') : null,
        reveal: (
          <>
            {dogIds.length === 2 && (
              <p className="lab__note">“·dog” is ID {dogIds[0]}. “dog” is ID {dogIds[1]}.</p>
            )}
            {run.prompt && <TokenPanel prompt={run.prompt} />}
          </>
        ),
      };
    case 'embeddings':
      return {
        needsModel: false,
        question: fixed('embeddings'),
        reveal: recorded('bank-money', (recording) => (
          <>
            <p className="lab__note">
              Now choose the river sentence and compare the last row, “bank”. The strip is identical.
            </p>
            <EmbeddingPanel recording={recording} />
          </>
        )),
      };
    case 'attention':
      return {
        needsModel: false,
        question: fixed('attention'),
        reveal: recorded('dog-tired', (recording) => <AttentionPanel recording={recording} />),
      };
    case 'layers':
      return {
        needsModel: false,
        question: fixed('layers'),
        reveal: recorded('capital', (recording) => <LayersPanel recording={recording} />),
      };
    case 'probabilities': {
      const top = run.prediction?.top.slice(0, 4) ?? [];
      // Shown in ID order, so the position of an option gives nothing away.
      const shuffled = [...top].sort((a, b) => a.id - b.id);
      return {
        needsModel: true,
        question: top.length
          ? {
              question: quiz.predictions.probabilities.question,
              options: shuffled.map((t) => `${visible(t.text)}  (${spoken(t.text)})`),
              answer: shuffled.findIndex((t) => t.id === top[0].id),
            }
          : null,
        reveal: run.prediction && (
          <NextTokenPanel prediction={run.prediction} settings={settings} onChange={setSettings} />
        ),
      };
    }
    default:
      return {
        needsModel: true,
        question: run.prediction ? fixed('next-token') : null,
        reveal: run.prediction && (
            <AnswerPanel
              text={text}
              settings={settings}
              onSettings={setSettings}
              promptTokens={run.prompt!.ids.length}
              answerIds={run.answerIds}
              answerText={run.prediction.answerText}
              busy={run.busy}
              onGenerate={run.generate}
              onStop={run.stop}
            />
          ),
      };
  }
}
