export interface SandeshEmbedderHandle {
  available: boolean;
  embeddingsI8: Int8Array | null;
  dim: number;
  embed: (text: string) => Promise<Float32Array>;
}

interface WorkerResponse {
  id: number;
  type: "ready" | "embedding" | "error";
  vector?: number[];
  error?: string;
}

const DIM = 384;
let cachedHandle: Promise<SandeshEmbedderHandle> | null = null;

function initWebEmbedder(): Promise<SandeshEmbedderHandle> {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return Promise.resolve({
      available: false,
      embeddingsI8: null,
      dim: DIM,
      embed: async () => new Float32Array(0),
    });
  }

  return Promise.all([
    fetch("/data/sandesh-embeddings.i8").then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load Sandesh embeddings (HTTP ${res.status})`);
      }
      return res.arrayBuffer();
    }),
    new Promise<Worker>((resolve, reject) => {
      const worker = new Worker("/sandesh-worker.mjs", { type: "module" });
      const onInit = (ev: MessageEvent<WorkerResponse>): void => {
        if (ev.data.type === "ready") {
          worker.removeEventListener("message", onInit);
          resolve(worker);
        } else if (ev.data.type === "error") {
          worker.removeEventListener("message", onInit);
          worker.terminate();
          reject(new Error(ev.data.error ?? "Sandesh worker failed to initialize."));
        }
      };
      worker.addEventListener("message", onInit);
      worker.addEventListener("error", (err) => {
        worker.terminate();
        reject(new Error(err.message || "Sandesh worker error."));
      });
      worker.postMessage({ id: 0, type: "init" });
    }),
  ]).then(([buffer, worker]) => {
    const embeddingsI8 = new Int8Array(buffer);
    let nextId = 1;
    const embed = (text: string): Promise<Float32Array> =>
      new Promise<Float32Array>((resolve, reject) => {
        const reqId = nextId++;
        const onMsg = (ev: MessageEvent<WorkerResponse>): void => {
          if (ev.data.id !== reqId) return;
          worker.removeEventListener("message", onMsg);
          if (ev.data.type === "embedding" && ev.data.vector) {
            resolve(new Float32Array(ev.data.vector));
          } else {
            reject(new Error(ev.data.error ?? "Embedding failed."));
          }
        };
        worker.addEventListener("message", onMsg);
        worker.postMessage({ id: reqId, type: "embed", text });
      });

    return {
      available: true,
      embeddingsI8,
      dim: DIM,
      embed,
    };
  });
}

export function loadSandeshEmbedder(): Promise<SandeshEmbedderHandle> {
  if (cachedHandle === null) {
    cachedHandle = initWebEmbedder().catch((err: unknown) => {
      cachedHandle = null;
      throw err;
    });
  }
  return cachedHandle;
}
