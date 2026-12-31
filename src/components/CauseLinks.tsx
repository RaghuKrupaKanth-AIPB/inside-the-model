import { useState } from 'react';
import quiz from '../content/quiz.json';
import { distribution, formatPercent } from '../model/sampling';
import { index } from '../recorded/data';
import { RecordedLabel } from './recorded/RecordedLabel';
import { Quiz } from './Quiz';
import { SourceLabel } from './SourceLabel';

// Made-up scores, only to show the shape of the change.
const SCORES = Float32Array.from([4, 2.6, 1.8, 1]);

function Bars({ temperature }: { temperature: number }) {
  const { final } = distribution(SCORES, { temperature, topK: 0, topP: 1 });
  return (
    <div>
      <p className="lab__aside">Temperature {temperature}</p>
      <ol className="ranked">
        {Array.from(final, (share, i) => (
          <li key={i}>
            <span className="ranked__token">token {'ABCD'[i]}</span>
            <span className="ranked__bar ranked__bar--plain" aria-hidden="true" style={{ width: `${share * 40}%` }} />
            {formatPercent(share)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Evidence({ id }: { id: string }) {
  if (id === 'temperature') {
    return (
      <>
        <Bars temperature={0.5} />
        <Bars temperature={2} />
        <SourceLabel kind="ILLUSTRATION" />
      </>
    );
  }
  if (id === 'language') {
    return (
      <>
        <ul className="ranked">
          {index.tokenCounts.map((row) => (
            <li key={row.language}>“{row.text}” ({row.language}): {row.tokens} tokens</li>
          ))}
        </ul>
        <RecordedLabel />
      </>
    );
  }
  if (id === 'window') {
    return (
      <>
        <p className="window" role="img" aria-label="Ten pieces of chat. The window holds the latest six; the first four are outside it.">
          {Array.from({ length: 10 }, (_, i) => <span key={i} className={i < 4 ? 'window__out' : undefined}>{i + 1}</span>)}
        </p>
        <p className="lab__aside">
          A small window of six pieces, to show the idea. Real windows hold thousands of tokens, and
          products choose what to drop or summarise.
        </p>
        <SourceLabel kind="ILLUSTRATION" />
      </>
    );
  }
  return (
    <>
      <p>
        In the recordings, the attention from “it” is the same number for number in the “tired” and
        “wide” sentences.
      </p>
      <RecordedLabel />
    </>
  );
}

function Link({ link }: { link: (typeof quiz.links)[number] }) {
  const [chosen, setChosen] = useState<number>();
  const fired = chosen !== undefined;

  return (
    <li className="lab__panel link">
      <ol className={fired ? 'link__chain link__chain--fired' : 'link__chain'}>
        {link.chain.map((node, i) => <li key={node}>{i === 0 || fired ? node : '?'}</li>)}
      </ol>
      <Quiz name={`link-${link.id}`} question={link.question} options={link.options}
        button="Fire the link" chosen={chosen} onAnswer={setChosen}>
        <p className="stage__verdict">
          {chosen === link.answer ? 'You just thought like a model.' : `Not this time: ${link.options[link.answer]}.`}
        </p>
        <Evidence id={link.id} />
      </Quiz>
    </li>
  );
}

export function CauseLinks() {
  return (
    <section className="links" aria-labelledby="links-title">
      <h2 id="links-title">What causes what</h2>
      <p className="board__intro">Guess the effect, then fire the link and watch the chain fill in.</p>
      <ul className="links__grid">
        {quiz.links.map((link) => <Link key={link.id} link={link} />)}
      </ul>
    </section>
  );
}
