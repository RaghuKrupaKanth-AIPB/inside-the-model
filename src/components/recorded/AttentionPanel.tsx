import { Button, Select, SelectItem, Tile, Toggletip, ToggletipButton, ToggletipContent } from '@carbon/react';
import { Information } from '@carbon/icons-react';
import { interpolateViridis } from 'd3-scale-chromatic';
import { useState } from 'react';
import notes from '../../content/recordedNotes.json';
import { spoken, visible } from '../../model/pieces';
import { formatPercent } from '../../model/sampling';
import { attentionRow, type Choice } from '../../recorded/attention';
import { index, type Recording } from '../../recorded/data';
import { RecordedLabel } from './RecordedLabel';

interface Note {
  note: string;
  spotlight?: { layer: number; head: number; why: string };
  compare?: string;
}

// Square root, so small shares can still be told apart. Brighter is always more.
const colour = (share: number) => interpolateViridis(Math.sqrt(share));

export function AttentionPanel({ recording }: { recording: Recording }) {
  const { tokens } = recording;
  const it = tokens.findIndex((token) => token.text === ' it');
  const [selected, setSelected] = useState(it >= 0 ? it : tokens.length - 1);
  const [layer, setLayer] = useState<Choice>('all');
  const [head, setHead] = useState<Choice>('all');
  const note = (notes as Record<string, Note>)[recording.id];

  const rows = tokens.map((_, row) => attentionRow(recording.attention, row, layer, head));
  const ranked = rows[selected]
    .map((share, column) => ({ share, column }))
    .sort((a, b) => b.share - a.share);
  const choose = (value: string): Choice => (value === 'all' ? 'all' : Number(value));
  const name = (position: number) => visible(tokens[position].text);
  const said = (position: number) => spoken(tokens[position].text);

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stage 4</p>
      <h2>Attention: where each token pulls information from</h2>
      <div className="coming">
        <span>Recorded example. Live attention is coming.</span>
        <Toggletip align="bottom">
          <ToggletipButton label="Why is this recorded?">
            <Information />
          </ToggletipButton>
          <ToggletipContent>
            <p>
              The browser copy of this model does not hand out its attention weights, so we worked
              them out beforehand in Python.
            </p>
          </ToggletipContent>
        </Toggletip>
      </div>
      <p>
        This is one partial view of where information was pulled from. It does not explain why the
        model wrote what it wrote.
      </p>

      <div className="tokens-row" role="group" aria-label="Pick a token">
        {tokens.map((_, position) => (
          <button
            key={position}
            type="button"
            aria-pressed={position === selected}
            aria-label={said(position)}
            onClick={() => setSelected(position)}
          >
            {name(position)}
          </button>
        ))}
      </div>

      <div className="selects">
        <Select id="layer" labelText="Layer" value={String(layer)} onChange={(e) => setLayer(choose(e.target.value))}>
          <SelectItem value="all" text="All layers (average)" />
          {Array.from({ length: index.layers }, (_, i) => (
            <SelectItem key={i} value={String(i)} text={`Layer ${i + 1}`} />
          ))}
        </Select>
        <Select id="head" labelText="Head" value={String(head)} onChange={(e) => setHead(choose(e.target.value))}>
          <SelectItem value="all" text="All heads (average)" />
          {Array.from({ length: index.heads }, (_, i) => (
            <SelectItem key={i} value={String(i)} text={`Head ${i + 1}`} />
          ))}
        </Select>
      </div>

      {note && (
        <div className="hint">
          <p>{note.note}</p>
          {note.spotlight && (
            <>
              <p>{note.spotlight.why}</p>
              <Button
                size="sm"
                kind="tertiary"
                onClick={() => {
                  setSelected(it);
                  setLayer(note.spotlight!.layer - 1);
                  setHead(note.spotlight!.head - 1);
                }}
              >
                Show layer {note.spotlight.layer}, head {note.spotlight.head}
              </Button>
            </>
          )}
          {note.compare && <p>{note.compare}</p>}
        </div>
      )}

      <h3>From “{name(selected)}”, strongest first</h3>
      <ol className="ranked" aria-live="polite">
        {ranked.map(({ share, column }) => (
          <li key={column}>
            <span className="ranked__token">
              <span aria-hidden="true">{name(column)}</span>
              <span className="cds--visually-hidden">{said(column)}</span>
            </span>
            <span className="ranked__bar" aria-hidden="true" style={{ width: `${share * 60}%`, background: colour(share) }} />
            {formatPercent(share)}
          </li>
        ))}
      </ol>
      {selected < tokens.length - 1 && (
        <p className="lab__aside">
          Blocked, because they come later: {tokens.slice(selected + 1).map((_, i) => name(selected + 1 + i)).join('  ')}
        </p>
      )}
      <p className="lab__aside">
        The first token often takes a large share whatever the sentence says. It is a known habit of
        models like this.
      </p>

      <h3>The whole map</h3>
      <p className="lab__aside">
        Each row is a token looking back. Brighter means a bigger share. Empty squares are later
        tokens. Point at or Tab to a square for its number.
      </p>
      <div className="map__scroll">
        <table className="map">
          <caption className="cds--visually-hidden">
            Attention shares. Rows are the token looking; columns are the token looked at.
          </caption>
          <thead>
            <tr>
              <td />
              {tokens.map((_, column) => (
                <th key={column} scope="col">{name(column)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((shares, row) => (
              <tr key={row} className={row === selected ? 'map__on' : undefined}>
                <th scope="row">{name(row)}</th>
                {tokens.map((_, column) => {
                  if (column > row) return <td key={column}><span className="cds--visually-hidden">blocked</span></td>;
                  const label = `${name(row)} to ${name(column)}: ${formatPercent(shares[column])}`;
                  return (
                    <td
                      key={column}
                      className="map__cell"
                      tabIndex={row === selected ? 0 : -1}
                      title={label}
                      data-value={formatPercent(shares[column])}
                      style={{ background: colour(shares[column]) }}
                    >
                      <span className="cds--visually-hidden">{formatPercent(shares[column])}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <RecordedLabel />
    </Tile>
  );
}
