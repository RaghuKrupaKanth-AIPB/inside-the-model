import { Button } from '@carbon/react';
import type { Live } from '../app/useLive';
import { AdvancedCards } from '../components/AdvancedCards';
import { CauseLinks } from '../components/CauseLinks';
import { Loader, SentenceBox } from '../components/LiveInput';
import { TeardownBoard } from '../components/TeardownBoard';
import { stages } from '../content/stages';
import { checksDone, isComplete } from '../progress/progress';
import type { ProgressStore } from '../progress/useProgress';

export function Home({ live, store }: { live: Live; store: ProgressStore }) {
  const ids = stages.map((s) => s.id);
  const done = checksDone(store.progress, ids);
  const complete = isComplete(store.progress, ids);
  const next = ids.findIndex((id) => !store.progress.stages[id]?.check);
  const href = complete ? '#/done' : next < 0 ? '#/final' : `#/stage/${next + 1}`;
  const label = complete ? 'See my scores' : done === 0 ? 'Take it apart' : `Continue (${done} of 7 done)`;

  return (
    <main className="home">
      <header className="home__hero">
        <p className="home__name">Inside the Model</p>
        <h1 tabIndex={-1}>What's inside the model?</h1>
        <SentenceBox live={live} />
      </header>
      <div className="lab">
        <Loader live={live} />
        <div className="home__start">
          <Button href={href}>{label}</Button>
        </div>
      </div>
      <TeardownBoard progress={store.progress} />
      <CauseLinks />
      <AdvancedCards />
    </main>
  );
}
