import { env, pipeline } from "/vendor/transformers/transformers.web.min.js";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = "/models/";
env.backends.onnx.wasm.wasmPaths = "/vendor/transformers/";

let extractorPromise = null;

async function getExtractor() {
  if (extractorPromise === null) {
    extractorPromise = pipeline("feature-extraction", "bge-micro-v2", {
      dtype: "q8",
      device: "wasm",
      local_files_only: true,
    });
  }
  return extractorPromise;
}

self.addEventListener("message", async (event) => {
  const { id, type, text } = event.data ?? {};
  try {
    if (type === "init") {
      await getExtractor();
      self.postMessage({ id, type: "ready" });
      return;
    }
    if (type === "embed") {
      const extractor = await getExtractor();
      const output = await extractor(String(text ?? ""), { pooling: "mean", normalize: true });
      self.postMessage({ id, type: "embedding", vector: Array.from(output.data) });
      return;
    }
    self.postMessage({ id, type: "error", error: `Unknown worker message type: ${String(type)}` });
  } catch (err) {
    self.postMessage({
      id,
      type: "error",
      error: err instanceof Error ? err.message : String(err),
    });
  }
});
