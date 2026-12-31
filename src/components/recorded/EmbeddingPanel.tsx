import { Tile } from '@carbon/react';
import { interpolateViridis } from 'd3-scale-chromatic';
import { visible } from '../../model/pieces';
import { index, type Recording } from '../../recorded/data';
import { RecordedLabel } from './RecordedLabel';

export function EmbeddingPanel({ recording }: { recording: Recording }) {
  const shown = recording.embeddings[0].length;
  const largest = Math.max(...recording.embeddings.flat().map(Math.abs));

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stage 3</p>
      <h2>Each token becomes a list of numbers</h2>
      <p>
        Every ID looks up {index.hiddenSize} numbers. Here are the first {shown}, one row per token.
        Brighter is higher.
      </p>
      <ul className="strips">
        {recording.tokens.map((token, row) => (
          <li key={row}>
            <span className="strips__token">{visible(token.text)}</span>
            <svg viewBox={`0 0 ${shown} 1`} preserveAspectRatio="none" aria-hidden="true">
              {recording.embeddings[row].map((value, column) => (
                <rect
                  key={column}
                  x={column}
                  width={1.02}
                  height={1}
                  fill={interpolateViridis((value / largest + 1) / 2)}
                />
              ))}
            </svg>
          </li>
        ))}
      </ul>
      <details className="more">
        <summary>Show the numbers</summary>
        <ul className="more__numbers">
          {recording.tokens.map((token, row) => (
            <li key={row}>
              <strong>{visible(token.text)}</strong>: {recording.embeddings[row].join(', ')}
            </li>
          ))}
        </ul>
      </details>
      <p className="lab__aside">
        Position is not in these numbers. This model brings in each token's position later, inside
        attention (a method called rotary position embedding).
      </p>
      <RecordedLabel />
    </Tile>
  );
}
