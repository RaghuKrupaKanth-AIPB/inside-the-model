import { Button } from '@carbon/react';
import { stages } from '../content/stages';
import { isComplete, score } from '../progress/progress';
import type { ProgressStore } from '../progress/useProgress';

export function DonePage({ store }: { store: ProgressStore }) {
  const { progress, reset } = store;
  const ids = stages.map((s) => s.id);
  const complete = isComplete(progress, ids);

  return (
    <main className="stage">
      <p><a className="stage__back" href="#/">← Teardown board</a></p>
      <header>
        <h1 tabIndex={-1}>{complete ? 'You took the whole model apart' : 'Not finished yet'}</h1>
        <p className="stage__does">
          Stage checks: {score(progress, ids)} of {ids.length} right on the first try.
          {progress.final && ` Final chain: ${progress.final.correct ? 'right' : 'not quite'}.`}
        </p>
      </header>
      <section className="lab__panel stage__box" aria-label="Scores">
        <table className="scores">
          <thead>
            <tr><th scope="col">Stage</th><th scope="col">Check</th><th scope="col">Your guess</th></tr>
          </thead>
          <tbody>
            {stages.map((stage, i) => {
              const done = progress.stages[stage.id];
              return (
                <tr key={stage.id}>
                  <th scope="row"><a href={`#/stage/${i + 1}`}>{i + 1}. {stage.title}</a></th>
                  <td>{done?.check ? (done.check.correct ? '1 of 1' : '0 of 1') : 'Not answered'}</td>
                  <td>{done?.guess === undefined ? '–' : done.guess ? 'Right' : 'Surprised'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <nav className="stage__nav" aria-label="Finish">
        <Button kind="ghost" onClick={() => { reset(); location.hash = '/'; }}>Clear my progress</Button>
        <Button href="#/">Back to the board</Button>
      </nav>
    </main>
  );
}
