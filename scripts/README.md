# Recorded examples

`record.py` produces every file in `src/data/recorded/`. Anyone can run it and check the numbers.

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/record.py
```

Python 3.9 or newer. The first run downloads the model (about 270 MB) from Hugging Face.

## What is in each file

- `tokens`: the token IDs and their text.
- `embeddings`: the first 32 of 576 numbers looked up for each token.
- `attention`: for each of 30 layers and 9 heads, each token's share over itself and the tokens
  before it, in thousandths.
- `byLayer`: the top 3 next tokens if the model stopped after each layer. This shows what can be
  read out at that point, not what the model goes on to use.

The sentences are listed in `sentences.json`. Numbers come from the full-precision model, so they
differ somewhat from the compressed copies that run in the browser.
