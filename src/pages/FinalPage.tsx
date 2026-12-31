import { Button } from '@carbon/react';
import { useState } from 'react';
import { Quiz } from '../components/Quiz';
import quiz from '../content/quiz.json';
import { stages } from '../content/stages';
import { checksDone } from '../progress/progress';
import type { ProgressStore } from '../progress/useProgress';
import { buildChain } from './questions';

export function FinalPage({ store }: { store: ProgressStore }) {
  const titles = stages.map((s) => s.title);
  const [chain] = useState(() => buildChain(titles, quiz.final.distractors, Math.random));
  const [chosen, setChosen] = useState<number>();
  const missing = chain.options[chain.answer];
  const left = stages.length - checksDone(store.progress, stages.map((s) => s.id));

  return (
    <main className="stage">
      <p><a className="stage__back" href="#/">← Teardown board</a></p>
      <header>
        <h1 tabIndex={-1}>Rebuild the chain</h1>
      </header>
      <section className="lab__panel stage__box" aria-label="Final check">
        <ol className="chain">
          {chain.links.map((link, i) => (
            <li key={i} className={link ? undefined : 'chain__gap'}>{link ?? 'Missing link'}</li>
          ))}
        </ol>
        <Quiz
          name="final"
          question={quiz.final.question}
          options={chain.options}
          button="Check my answer"
          chosen={chosen}
          onAnswer={(choice) => {
            setChosen(choice);
            store.saveFinal(choice === chain.answer);
          }}
        >
          <p className="stage__verdict">{chosen === chain.answer ? 'Right.' : 'Not quite.'}</p>
          <p>The missing link is “{missing}”. It sits between its neighbours in the order the model runs.</p>
        </Quiz>
      </section>
      {left > 0 && (
        <p className="lab__note">
          {left} stage {left === 1 ? 'check is' : 'checks are'} still open. Finish them to see your completion screen.
        </p>
      )}
      <nav className="stage__nav" aria-label="Finish">
        <Button kind="ghost" href="#/stage/7">Previous</Button>
        <Button href="#/done" disabled={!store.progress.final}>See my scores</Button>
      </nav>
    </main>
  );
}
