// The page's side of the conversation with the worker.
import type { Encoded, Engine, Prediction, Reply, Request } from './protocol';

export class ModelClient {
  private worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  private waiting = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  private nextId = 1;

  constructor(onProgress: (loaded: number, total: number) => void) {
    this.worker.onmessage = (event: MessageEvent<Reply>) => {
      const reply = event.data;
      if (reply.type === 'progress') return onProgress(reply.loaded, reply.total);
      const job = this.waiting.get(reply.requestId);
      this.waiting.delete(reply.requestId);
      if (reply.type === 'result') job?.resolve(reply.value);
      else job?.reject(new Error(reply.message));
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || 'The model stopped unexpectedly.');
      this.waiting.forEach((job) => job.reject(error));
      this.waiting.clear();
    };
  }

  private call<T>(request: Request): Promise<T> {
    const requestId = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.waiting.set(requestId, { resolve: resolve as (v: unknown) => void, reject });
      this.worker.postMessage({ requestId, request });
    });
  }

  load = (engine: Engine) => this.call<null>({ type: 'load', engine });
  encode = (text: string) => this.call<Encoded>({ type: 'encode', text });
  predict = (promptIds: number[], answerIds: number[]) =>
    this.call<Prediction>({ type: 'predict', promptIds, answerIds });
  close = () => this.worker.terminate();
}

/** WebGPU (the graphics chip) if this browser can, otherwise WASM (the processor). */
export async function chooseEngine(): Promise<Engine> {
  if (new URLSearchParams(location.search).get('engine') === 'wasm') return 'wasm';
  const gpu = (navigator as { gpu?: { requestAdapter(): Promise<{ features: Set<string> } | null> } }).gpu;
  try {
    const adapter = await gpu?.requestAdapter();
    return adapter?.features.has('shader-f16') ? 'webgpu' : 'wasm';
  } catch {
    return 'wasm';
  }
}
