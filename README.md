# Inside the Model

A free, open-source web tool that lets product managers and designers take apart a small AI
language model in their laptop browser.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

- `npm test` runs the checks.
- `npm run build` makes the files that go on the web.

## Where to edit the words

All stage text is in `src/content/stages.json`. The guesses, stage checks and cause-and-effect
links are in `src/content/quiz.json`. Go-deeper links and sources are in `src/content/links.json`
and `src/content/advanced.json`; check they still open with `npm run check-links`. Progress is saved in your browser only.

## The live model

The model runs inside your browser, in a background worker (`src/model/worker.ts`). Your text
never leaves your computer. The first load downloads about 120 MB (graphics chip) or 140 MB
(processor) from Hugging Face. Add `?engine=wasm` to the address to try the processor version.

## Licence

The code is under the MIT licence (see `LICENSE`). The model, SmolLM2-135M-Instruct, is made by
Hugging Face and is under Apache-2.0. Linked courses and articles belong to their authors.
