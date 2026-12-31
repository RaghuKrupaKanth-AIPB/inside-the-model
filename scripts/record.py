"""Records what happens inside SmolLM2 for a fixed set of sentences.

Run from the project folder:  .venv/bin/python scripts/record.py
It writes the JSON files in src/data/recorded/. See scripts/README.md.
"""

import json
from datetime import date
from pathlib import Path

import torch
import transformers
from transformers import AutoModelForCausalLM, AutoTokenizer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "recorded"
MODEL = json.loads((ROOT / "src" / "content" / "model.json").read_text())

EMBEDDING_PREVIEW = 32  # how many of the 576 numbers to keep for the picture
TOP_PER_LAYER = 3
# The same word in two sentences, to show how layers pull its numbers apart.
COMPARE = {"word": " bank", "a": "bank-money", "b": "bank-river"}


def main():
    tokenizer = AutoTokenizer.from_pretrained(MODEL["id"], revision=MODEL["revision"])
    model = AutoModelForCausalLM.from_pretrained(
        MODEL["id"],
        revision=MODEL["revision"],
        torch_dtype=torch.float32,
        attn_implementation="eager",  # the only setting that returns attention weights
    )
    model.eval()
    torch.manual_seed(0)

    def decode(token_id):
        return tokenizer.decode([token_id], clean_up_tokenization_spaces=False)

    sentences = json.loads((ROOT / "scripts" / "sentences.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    word_vectors = {}

    for sentence in sentences:
        ids = tokenizer.encode(sentence["text"])
        with torch.no_grad():
            out = model(torch.tensor([ids]), output_attentions=True, output_hidden_states=True)

        n = len(ids)
        layers = len(out.attentions)

        # attention[layer][head]: row by row, each token's share over itself and earlier
        # tokens only (later ones are blocked), in thousandths.
        attention = []
        for layer in out.attentions:
            heads = []
            for head in layer[0]:
                assert torch.allclose(head.sum(-1), torch.ones(n), atol=1e-4)
                heads.append(
                    [round(head[row, col].item() * 1000) for row in range(n) for col in range(row + 1)]
                )
            attention.append(heads)

        # "If the model stopped after this layer, what would come next?"
        # The last hidden state has already had the final normalising step.
        by_layer = []
        for index in range(1, layers + 1):
            vector = out.hidden_states[index][0, -1]
            if index < layers:
                vector = model.model.norm(vector)
            with torch.no_grad():
                logits = model.lm_head(vector)
            if index == layers:
                assert torch.allclose(logits, out.logits[0, -1], atol=1e-3)
            share, best = torch.softmax(logits, -1).topk(TOP_PER_LAYER)
            by_layer.append(
                [{"text": decode(t), "share": round(p, 4)} for p, t in zip(share.tolist(), best.tolist())]
            )

        if sentence["id"] in (COMPARE["a"], COMPARE["b"]):
            position = [decode(t) for t in ids].index(COMPARE["word"])
            word_vectors[sentence["id"]] = [h[0, position] for h in out.hidden_states]

        record = {
            "id": sentence["id"],
            "text": sentence["text"],
            "tokens": [{"id": t, "text": decode(t)} for t in ids],
            "embeddings": [
                [round(v, 4) for v in row[:EMBEDDING_PREVIEW]] for row in out.hidden_states[0][0].tolist()
            ],
            "attention": attention,
            "byLayer": by_layer,
        }
        (OUT / f"{sentence['id']}.json").write_text(json.dumps(record, separators=(",", ":")) + "\n")
        print("recorded", sentence["id"], n, "tokens")

    # How many tokens the same short sentence takes in two languages ("I like tea").
    counts = [
        {"text": text, "language": language, "tokens": len(tokenizer.encode(text))}
        for language, text in [("English", "I like tea"), ("Telugu", "నాకు టీ ఇష్టం")]
    ]

    similarity = [
        round(torch.cosine_similarity(a, b, dim=0).item(), 4)
        for a, b in zip(word_vectors[COMPARE["a"]], word_vectors[COMPARE["b"]])
    ]
    index = {
        "model": MODEL["id"],
        "revision": MODEL["revision"],
        "recordedOn": date.today().isoformat(),
        "precision": "float32",
        "torch": torch.__version__,
        "transformers": transformers.__version__,
        "layers": model.config.num_hidden_layers,
        "heads": model.config.num_attention_heads,
        "hiddenSize": model.config.hidden_size,
        "sentences": [{"id": s["id"], "text": s["text"]} for s in sentences],
        "sameWord": {**COMPARE, "similarity": similarity},
        "tokenCounts": counts,
    }
    (OUT / "index.json").write_text(json.dumps(index, indent=2) + "\n")


if __name__ == "__main__":
    main()
