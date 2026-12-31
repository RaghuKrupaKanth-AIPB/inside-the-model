import { Slider, Tile } from '@carbon/react';
import { useState } from 'react';
import { spoken, visible } from '../../model/pieces';
import { formatPercent } from '../../model/sampling';
import { index, type Recording } from '../../recorded/data';
import { RecordedLabel } from './RecordedLabel';

const sentenceText = (id: string) => index.sentences.find((s) => s.id === id)!.text;

function SameWord() {
  const { similarity, word, a, b } = index.sameWord;
  const low = Math.min(...similarity);
  const x = (layer: number) => 40 + (layer / (similarity.length - 1)) * 540;
  const y = (value: number) => 10 + ((1 - value) / (1 - low)) * 110;
  const lowest = similarity.indexOf(low);
  const summary = `Identical at layer 0 (${similarity[0].toFixed(2)}), lowest at layer ${lowest} (${low.toFixed(2)}).`;

  return (
    <>
      <h3>The same word in two sentences</h3>
      <p>
        “{word.trim()}” in “{sentenceText(a)}” and in “{sentenceText(b)}”. The line shows how alike
        its two lists of numbers are after each layer (1 means identical in direction).
      </p>
      <svg className="line" viewBox="0 0 600 145" role="img" aria-label={summary}>
        <line x1={40} x2={580} y1={120} y2={120} className="line__axis" />
        <polyline points={similarity.map((v, i) => `${x(i)},${y(v)}`).join(' ')} className="line__path" />
        <text x={32} y={14} textAnchor="end">1.0</text>
        <text x={32} y={124} textAnchor="end">{low.toFixed(1)}</text>
        <text x={40} y={140}>layer 0</text>
        <text x={580} y={140} textAnchor="end">layer {similarity.length - 1}</text>
      </svg>
      <p className="lab__aside">{summary}</p>
    </>
  );
}

export function LayersPanel({ recording }: { recording: Recording }) {
  const [layer, setLayer] = useState(index.layers);
  const top = recording.byLayer[layer - 1];

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stage 5</p>
      <h2>Layer by layer</h2>
      <p>
        If the model stopped after this layer, these would be its top three next tokens. It shows
        what can be read out at that point, not what the model goes on to use.
      </p>
      <Slider
        labelText="Stop after layer"
        min={1}
        max={index.layers}
        step={1}
        value={layer}
        onChange={({ value }) => setLayer(value)}
      />
      <ol className="ranked" aria-live="polite">
        {top.map((token, rank) => (
          <li key={rank}>
            <span className="ranked__token">
              <span aria-hidden="true">{visible(token.text)}</span>
              <span className="cds--visually-hidden">{spoken(token.text)}</span>
            </span>
            <span className="ranked__bar ranked__bar--plain" aria-hidden="true" style={{ width: `${token.share * 60}%` }} />
            {formatPercent(token.share)}
          </li>
        ))}
      </ol>
      <SameWord />
      <RecordedLabel />
    </Tile>
  );
}
