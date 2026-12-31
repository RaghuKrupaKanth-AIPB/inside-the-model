import { Button, Tile } from '@carbon/react';
import type { StageProgress } from '../progress/progress';
import type { Stage } from '../content/stages';
import { SourceLabel } from './SourceLabel';

export function StageCard({ stage, number, done }: { stage: Stage; number: number; done?: StageProgress }) {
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

      <p className="stage-card__status">
        {done?.check ? `Done · ${done.check.correct ? 1 : 0} of 1` : done ? 'Started' : 'Not started'}
      </p>
      <Button size="sm" kind="tertiary" href={`#/stage/${number}`}>Open stage {number}</Button>
      <SourceLabel kind="ILLUSTRATION" />
    </Tile>
  );
}
