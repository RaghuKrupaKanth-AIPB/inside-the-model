import { Slider, Tile } from '@carbon/react';
import { useMemo } from 'react';
import { model } from '../content/stages';
import { spoken, visible } from '../model/pieces';
import type { Prediction } from '../model/protocol';
import { distribution, formatPercent, type Settings } from '../model/sampling';
import { SourceLabel } from './SourceLabel';

interface Props {
  prediction: Prediction;
  settings: Settings;
  onChange: (settings: Settings) => void;
}

function tokenName(text: string, id: number) {
  if (id === model.endTokenId) return { shown: 'end of reply', said: 'end of reply' };
  return { shown: visible(text) || '(empty)', said: spoken(text) || 'empty' };
}

export function NextTokenPanel({ prediction, settings, onChange }: Props) {
  const chances = useMemo(
    () => distribution(prediction.sortedScores, settings),
    [prediction, settings],
  );
  const rows = prediction.top.map((token, rank) => ({
    ...tokenName(token.text, token.id),
    cut: rank >= chances.kept,
    chance: chances.final[rank],
    before: chances.shaped[rank],
  }));
  const rest = Math.max(0, 1 - rows.reduce((sum, row) => sum + row.chance, 0));
  const restCount = model.vocabSize - rows.length;
  const set = (change: Partial<Settings>) => onChange({ ...settings, ...change });

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stage 6</p>
      <h2>Which token comes next?</h2>
      <p>
        The model scores all {model.vocabSize.toLocaleString('en')} tokens. These are the top{' '}
        {rows.length}.
      </p>

      <div className="controls">
        <Slider
          labelText="Temperature"
          min={0}
          max={2}
          step={0.1}
          value={settings.temperature}
          onChange={({ value }) => set({ temperature: value })}
        />
        <Slider
          labelText="Top-k (0 is off)"
          min={0}
          max={100}
          step={1}
          value={settings.topK}
          onChange={({ value }) => set({ topK: value })}
        />
        <Slider
          labelText="Top-p (1 is off)"
          min={0.05}
          max={1}
          step={0.05}
          value={settings.topP}
          onChange={({ value }) => set({ topP: value })}
        />
      </div>

      <table className="bars">
        <caption className="cds--visually-hidden">
          The {rows.length} highest scoring next tokens and their chance of being picked
        </caption>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Chance of being picked</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rank) => (
            <tr key={rank} className={row.cut ? 'bars__cut' : undefined}>
              <th scope="row">
                <span aria-hidden="true">{row.shown}</span>
                <span className="cds--visually-hidden">{row.said}</span>
              </th>
              <td>
                <span
                  className="bars__bar"
                  aria-hidden="true"
                  style={{ width: `${(row.cut ? row.before : row.chance) * 70}%` }}
                />
                {!row.cut
                  ? formatPercent(row.chance)
                  : row.before > 0
                    ? `cut (was ${formatPercent(row.before)})`
                    : 'cut'}
              </td>
            </tr>
          ))}
          <tr>
            <th scope="row">+ the other {restCount.toLocaleString('en')}</th>
            <td>
              <span className="bars__bar" aria-hidden="true" style={{ width: `${rest * 70}%` }} />
              {formatPercent(rest)}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="cds--visually-hidden" aria-live="polite">
        Top prediction: {rows[0].said}, {formatPercent(rows[0].chance)}.
      </p>
      <SourceLabel kind="LIVE" />
    </Tile>
  );
}
