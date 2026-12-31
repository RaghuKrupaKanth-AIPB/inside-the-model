// Runs the model away from the page, so the page never freezes.
import { AutoModelForCausalLM, AutoTokenizer, Tensor } from '@huggingface/transformers';
import model from '../content/model.json';
import { MAX_CHIPS, TOP_BARS } from './limits';
import { toPieces } from './pieces';
import type { Encoded, Engine, Prediction, Reply, Request } from './protocol';

type Tokenizer = Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>;
type Model = Awaited<ReturnType<typeof AutoModelForCausalLM.from_pretrained>>;

let tokenizer: Tokenizer;
let network: Model;

const send = (reply: Reply, transfer: Transferable[] = []) =>
  (self as unknown as Worker).postMessage(reply, transfer);

const decode = (ids: number[]) =>
  tokenizer.decode(ids, { skip_special_tokens: false, clean_up_tokenization_spaces: false });

async function load(engine: Engine) {
  const revision = model.revision;
  tokenizer = await AutoTokenizer.from_pretrained(model.id, { revision });
  network = await AutoModelForCausalLM.from_pretrained(model.id, {
    revision,
    device: engine,
    dtype: model.downloads[engine].dtype as 'q4f16' | 'q8',
    progress_callback: (event) => {
      if (event.status === 'progress_total') {
        send({ type: 'progress', loaded: event.loaded, total: event.total });
      }
    },
  });
  // One throwaway run: if this machine cannot run the model, find out now.
  await predict([1], []);
}

function encode(text: string): Encoded {
  const ids = text ? tokenizer.encode(text) : [];
  return { ids, pieces: toPieces(ids.slice(0, MAX_CHIPS), decode) };
}

async function predict(promptIds: number[], answerIds: number[]): Promise<Prediction> {
  const ids = [...promptIds, ...answerIds];
  const shape = [1, ids.length];
  const outputs = await network({
    input_ids: new Tensor('int64', BigInt64Array.from(ids, (id) => BigInt(id)), shape),
    attention_mask: new Tensor('int64', new BigInt64Array(ids.length).fill(1n), shape),
  });

  // The model scores a next token at every position. We want the last one.
  const logits = outputs.logits as Tensor;
  const vocab = logits.dims[2];
  const all = (logits.type === 'float32' ? logits : logits.to('float32')).data as Float32Array;
  const last = all.slice((ids.length - 1) * vocab, ids.length * vocab);
  for (const output of Object.values(outputs)) (output as Tensor).dispose?.();

  const sortedIds = new Int32Array(vocab);
  for (let i = 0; i < vocab; i++) sortedIds[i] = i;
  sortedIds.sort((a, b) => last[b] - last[a]);
  const sortedScores = new Float32Array(vocab);
  for (let i = 0; i < vocab; i++) sortedScores[i] = last[sortedIds[i]];

  return {
    sortedIds,
    sortedScores,
    top: Array.from(sortedIds.slice(0, TOP_BARS), (id) => ({ id, text: decode([id]) })),
    answerText: answerIds.length ? decode(answerIds) : '',
  };
}

async function handle(requestId: number, request: Request) {
  try {
    if (request.type === 'load') {
      await load(request.engine);
      send({ type: 'result', requestId, value: null });
    } else if (request.type === 'encode') {
      send({ type: 'result', requestId, value: encode(request.text) });
    } else {
      const value = await predict(request.promptIds, request.answerIds);
      send({ type: 'result', requestId, value }, [value.sortedIds.buffer, value.sortedScores.buffer]);
    }
  } catch (error) {
    send({ type: 'failed', requestId, message: error instanceof Error ? error.message : String(error) });
  }
}

// One job at a time: the model cannot run two at once.
let queue = Promise.resolve();
self.onmessage = (event: MessageEvent<{ requestId: number; request: Request }>) => {
  const { requestId, request } = event.data;
  queue = queue.then(() => handle(requestId, request));
};
