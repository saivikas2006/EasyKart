import { env, pipeline } from "@huggingface/transformers";
import { loadRecognizer, transcribe } from "../../../backend/utils/recognition.js";

// Run away from the UI thread and use the runtime packaged with this site.
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = undefined;
let model;

self.onmessage = async ({ data }) => {
  try {
    if (!model) {
      model = await loadRecognizer(pipeline, { device: "wasm" }, (progress) => {
        self.postMessage({ progress });
      });
    }
    if (!data) return self.postMessage({ ready: true });
    const samples = Float32Array.from(data, (n) => n / 32768);
    self.postMessage(await transcribe(model, samples));
  } catch {
    self.postMessage({ error: true });
  }
};
