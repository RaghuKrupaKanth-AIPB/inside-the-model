import { Tile } from '@carbon/react';
import advanced from '../content/advanced.json';
import { GoDeeper } from './GoDeeper';
import { SourceLabel } from './SourceLabel';

export function AdvancedCards() {
  return (
    <section className="advanced" aria-labelledby="advanced-title">
      <h2 id="advanced-title">Advanced</h2>
      <p className="board__intro">Optional. None of these count towards your score.</p>
      <ul className="links__grid">
        {advanced.map((card) => (
          <li key={card.id}>
            <Tile className="stage-card">
              <p className="stage-card__status">Advanced · optional</p>
              <h3 className="stage-card__title">{card.title}</h3>
              <p className="stage-card__does">{card.does}</p>
              <dl className="stage-card__facts">
                <dt>Like</dt>
                <dd>{card.like}</dd>
                <dt>What this means for your product</dt>
                <dd>{card.product}</dd>
              </dl>
              <details className="stage-card__myth">
                <summary>Common misconception</summary>
                <p>{card.misconception}</p>
              </details>
              <details className="stage-card__myth">
                <summary>Go deeper</summary>
                <GoDeeper resources={card.goDeeper} />
              </details>
              <SourceLabel kind="ILLUSTRATION" />
            </Tile>
          </li>
        ))}
      </ul>
    </section>
  );
}
