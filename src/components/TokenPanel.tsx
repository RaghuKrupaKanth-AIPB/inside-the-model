import { Tile } from '@carbon/react';
import { MAX_CHIPS } from '../model/limits';
import { spoken, visible } from '../model/pieces';
import type { Encoded } from '../model/protocol';
import { SourceLabel } from './SourceLabel';

export function TokenPanel({ prompt }: { prompt: Encoded }) {
  const count = prompt.ids.length;
  const hidden = count - prompt.pieces.length;

  return (
    <Tile className="lab__panel">
      <p className="lab__stage">Stages 1 and 2</p>
      <h2>Your text as tokens and IDs</h2>
      <p>
        {count.toLocaleString('en')} {count === 1 ? 'token' : 'tokens'}. A dot (·) is a space. The
        number under each token is its ID.
      </p>
      <ol className="chips">
        {prompt.pieces.map((piece, index) => (
          <li key={index} className="chip">
            <span className="chip__text" aria-hidden="true">{visible(piece.text)}</span>
            <span className="cds--visually-hidden">{spoken(piece.text)}, ID </span>
            <span className="chip__id">{piece.id}</span>
            {piece.part && (
              <span className="chip__part">part {piece.part.index} of {piece.part.of}</span>
            )}
          </li>
        ))}
      </ol>
      {prompt.pieces.some((piece) => piece.part) && (
        <p className="lab__note">
          Some characters need more than one token. Each of those tokens holds only part of the
          character.
        </p>
      )}
      {hidden > 0 && (
        <p className="lab__note">
          Showing the first {MAX_CHIPS}. {hidden.toLocaleString('en')} more are not drawn.
        </p>
      )}
      <SourceLabel kind="LIVE" />
    </Tile>
  );
}
