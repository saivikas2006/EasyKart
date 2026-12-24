import { env, pipeline } from "@huggingface/transformers";

// Loaded only if the browser's English speech service is unavailable.
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = undefined;
let model;

self.onmessage = async ({ data }) => {
  try {
    if (!model) {
      const files = new Map();
      model = await pipeline("automatic-speech-recognition", "onnx-community/whisper-tiny.en", {
        revision: "794207fec2761281fe63a23a94b7e9f53a4efbc1",
        device: "wasm",
        dtype: "q8",
        progress_callback(info) {
          if (info.status !== "progress" || !info.file.endsWith(".onnx")) return;
          files.set(info.file, info.loaded);
          const bytes = [...files.values()].reduce((a, b) => a + b, 0);
          self.postMessage({ progress: Math.min(99, Math.floor((bytes * 100) / 40843851)) });
        },
      });
    }
    if (!data) return self.postMessage({ ready: true });
    const samples = Float32Array.from(data, (n) => n / 32768);
    const { text } = await model(samples, { max_new_tokens: 72, do_sample: false });
    self.postMessage({ text: text.trim().slice(0, 350) });
  } catch {
    self.postMessage({ error: true });
  }
};
