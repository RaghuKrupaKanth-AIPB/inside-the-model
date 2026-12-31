import { ExternalLink } from '../components/ExternalLink';

export function AboutPage() {
  return (
    <main className="stage prose">
      <p><a className="stage__back" href="#/">← Teardown board</a></p>
      <header>
        <h1 tabIndex={-1}>About and credits</h1>
        <p className="stage__does">
          Inside the Model helps product managers and designers take a small language model apart, and see what
          each part means for the products they make. It is free.
        </p>
      </header>

      <section>
        <h2>Built on the work of others</h2>
        <ul>
          <li>
            <ExternalLink href="https://poloclub.github.io/transformer-explainer/">Transformer Explainer</ExternalLink>{' '}
            from Georgia Tech showed that a real model can run in the browser for people learning how it works.
            If you want to go further into the maths, start there.
          </li>
          <li>
            <ExternalLink href="https://bbycroft.net/llm">LLM Visualization</ExternalLink> by Brendan Bycroft
            walks through every step of a tiny model in 3D.
          </li>
          <li>
            <ExternalLink href="https://www.3blue1brown.com/lessons/gpt/">3Blue1Brown’s deep learning lessons</ExternalLink>{' '}
            make the ideas visual.
          </li>
        </ul>
        <p>This site is not connected to or endorsed by any of them.</p>
      </section>

      <section>
        <h2>Made with</h2>
        <ul>
          <li><ExternalLink href="https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct">SmolLM2-135M-Instruct</ExternalLink> (Apache-2.0)</li>
          <li>Transformers.js, React, Vite and the Carbon Design System</li>
          <li>IBM Plex Sans</li>
        </ul>
      </section>
    </main>
  );
}
