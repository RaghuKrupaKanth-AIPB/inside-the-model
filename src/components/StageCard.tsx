import { Tile } from '@carbon/react';
import type { Stage } from '../content/stages';
import { SourceLabel } from './SourceLabel';

export function StageCard({ stage, number }: { stage: Stage; number: number }) {
  return (
    <Tile className="stage-card">
      <p className="stage-card__number">Stage {number}</p>
      <h3 className="stage-card__title">{stage.title}</h3>
      <p className="stage-card__does">{stage.does}</p>

      <dl className="stage-card__facts">
        <dt>Like</dt>
        <dd>{stage.like}</dd>
        <dt>What this means for your product</dt>
        <dd>{stage.product}</dd>
      </dl>

      <details className="stage-card__myth">
        <summary>Common misconception</summary>
        <p>{stage.misconception}</p>
      </details>

      <SourceLabel kind="ILLUSTRATION" />
    </Tile>
  );
}
