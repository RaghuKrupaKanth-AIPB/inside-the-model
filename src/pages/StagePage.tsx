import { Button } from '@carbon/react';
import type { Live } from '../app/useLive';
import { GoDeeper } from '../components/GoDeeper';
import { LiveInput } from '../components/LiveInput';
import { Quiz } from '../components/Quiz';
import links from '../content/links.json';
import quiz from '../content/quiz.json';
import { stages } from '../content/stages';
import type { ProgressStore } from '../progress/useProgress';
import { useStageContent } from './stageContent';

export function StagePage({ number, live, store }: { number: number; live: Live; store: ProgressStore }) {
  const stage = stages[number - 1];
  const done = store.progress.stages[stage.id];
  const { needsModel, question, reveal } = useStageContent(stage.id, live);
  const check = quiz.checks[stage.id as keyof typeof quiz.checks];
  const guessed = done?.guess !== undefined;
  const last = number === stages.length;

  return (
    <main className="stage">
      <p><a className="stage__back" href="#/">← Teardown board</a></p>
      <header>
        <p className="stage__count">Stage {number} of {stages.length}</p>
        <h1 tabIndex={-1}>{stage.title}</h1>
        <p className="stage__does">{stage.does}</p>
        <p className="stage__like"><span>Like</span> {stage.like}</p>
      </header>

      {needsModel && <LiveInput live={live} />}

      <section className="lab__panel stage__box" aria-label="Guess first">
        <h2>Guess first</h2>
        {guessed ? (
          <p id="verdict" className="stage__verdict" role="status" tabIndex={-1}>
            {done.guess ? 'You just thought like a model.' : 'Not this time. Look at what happens below.'}
          </p>
        ) : question ? (
          <Quiz
            name="predict"
            question={question.question}
            options={question.options}
            button="Lock in my guess"
            onAnswer={(choice) => {
              store.saveStage(stage.id, { guess: choice === question.answer });
              requestAnimationFrame(() => document.getElementById('verdict')?.focus());
            }}
          />
        ) : (
          <p>Load the model and give it a sentence, then make your guess.</p>
        )}
      </section>

      {guessed && reveal}

      <section className="lab__panel stage__box" aria-label="Takeaways">
        <h2>Common misconception</h2>
        <p>{stage.misconception}</p>
        <h2>What this means for your product</h2>
        <p>{stage.product}</p>
      </section>

      <section className="lab__panel stage__box" aria-label="Stage check">
        <h2>Stage check</h2>
        <Quiz
          name="check"
          question={check.question}
          options={check.options}
          button="Check my answer"
          chosen={done?.check?.choice}
          onAnswer={(choice) =>
            store.saveStage(stage.id, { check: { choice, correct: choice === check.answer } })
          }
        >
          <p className="stage__verdict">{done?.check?.correct ? 'Right.' : 'Not quite.'}</p>
          <p>The right answer is “{check.options[check.answer]}”. {check.why}</p>
        </Quiz>
      </section>

      <section className="lab__panel stage__box" aria-label="Go deeper">
        <h2>Go deeper</h2>
        <GoDeeper resources={links.goDeeper[stage.id as keyof typeof links.goDeeper]} />
        <p><a href="#/methods">Sources for this stage</a></p>
      </section>

      <nav className="stage__nav" aria-label="Stages">
        {number > 1 ? <Button kind="ghost" href={`#/stage/${number - 1}`}>Previous</Button> : <span />}
        <Button href={last ? '#/final' : `#/stage/${number + 1}`}>
          {last ? 'Final check' : `Next: ${stages[number].title}`}
        </Button>
      </nav>
    </main>
  );
}
