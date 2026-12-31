import { stages } from '../content/stages';
import { StageCard } from './StageCard';

export function TeardownBoard() {
  return (
    <section className="board" aria-labelledby="board-title">
      <h2 id="board-title">The teardown board</h2>
      <p className="board__intro">
        Seven stages, in order. Your text goes in at stage 1. One new token comes out at stage 7,
        and then it goes round again.
      </p>
      <ol className="board__grid">
        {stages.map((stage, index) => (
          <li key={stage.id}>
            <StageCard stage={stage} number={index + 1} />
          </li>
        ))}
      </ol>
    </section>
  );
}
