import { ExternalLink } from '../components/ExternalLink';
import advanced from '../content/advanced.json';
import links from '../content/links.json';
import model from '../content/model.json';
import { stages } from '../content/stages';
import { index } from '../recorded/data';

const REPO = 'https://github.com/growthstoryadmin-ctrl/inside-the-model';

type Source = { title: string; url: string; supports: string };

function Sources({ title, items }: { title: string; items: Source[] }) {
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((s) => (
          <li key={s.url + s.supports}>
            {s.supports}: <ExternalLink href={s.url}>{s.title}</ExternalLink>
          </li>
        ))}
      </ul>
    </>
  );
}

export function MethodsPage() {
  return (
    <main className="stage prose">
      <p><a className="stage__back" href="#/">← Teardown board</a></p>
      <header>
        <h1 tabIndex={-1}>Methods and sources</h1>
        <p className="stage__does">Where every number and every explanation comes from.</p>
      </header>

      <section>
        <h2>The model</h2>
        <p>
          {model.name}, version {model.revision.slice(0, 7)}, licence {model.licence}. It has about 135 million
          parameters, 30 layers and {model.vocabSize.toLocaleString('en')} tokens. It is far smaller than the
          models behind popular chat products. The parts are similar; the quality of the answers is not.
        </p>
      </section>

      <section>
        <h2>What the labels mean</h2>
        <h3>LIVE</h3>
        <p>
          Worked out in your browser, from your text, with Transformers.js. It runs a compressed copy of the
          model ({model.downloads.webgpu.dtype} on a graphics chip, {model.downloads.wasm.dtype} otherwise), and
          the two copies can give noticeably different percentages.
        </p>
        <h3>RECORDED</h3>
        <p>
          Real output from the same model, saved in advance from {index.sentences.length} sentences on{' '}
          {index.recordedOn} in full precision ({index.precision}), using Python. The script is{' '}
          <ExternalLink href={`${REPO}/blob/main/scripts/record.py`}>scripts/record.py</ExternalLink>.
        </p>
        <h3>ILLUSTRATION</h3>
        <p>A drawing or made-up numbers that show an idea. It is not model output.</p>
      </section>

      <section>
        <h2>The code</h2>
        <p>
          Everything on this site is open source under the MIT licence:{' '}
          <ExternalLink href={REPO}>the code on GitHub</ExternalLink>. If you find a mistake, please{' '}
          <ExternalLink href={`${REPO}/issues`}>report it there</ExternalLink>.
        </p>
      </section>

      <section>
        <h2>Things to read with care</h2>
        <ul>
          <li>Attention is one partial view of where information was pulled from. Researchers still argue about how much it explains.</li>
          <li>The attention head highlighted for “it” was picked by hand because it shows a clear pattern. Many heads do not.</li>
          <li>The number strips show only the first 32 of {index.hiddenSize} numbers for each token.</li>
          <li>The layer-by-layer view reads a guess from the middle of the model. It shows what can be read off there, not what the model goes on to use.</li>
          <li>The guesses and stage checks were written for this site and have not yet had an outside expert review.</li>
        </ul>
      </section>

      <section>
        <h2>Your data</h2>
        <p>
          What you type stays on this computer. Your progress is saved in this browser only. Loading the model
          downloads its files from Hugging Face, and the code that runs it from jsDelivr, so those services can
          see that your computer asked for them.
        </p>
      </section>

      <section>
        <h2>Sources by stage</h2>
        <p>Links checked on {links.checkedOn}. Documentation from one company is used as an example of how products behave.</p>
        {stages.map((stage, i) => (
          <Sources key={stage.id} title={`${i + 1}. ${stage.title}`}
            items={links.sources[stage.id as keyof typeof links.sources]} />
        ))}
        {advanced.map((card) => (
          <Sources key={card.id} title={`Advanced: ${card.title}`} items={card.sources} />
        ))}
      </section>
    </main>
  );
}
