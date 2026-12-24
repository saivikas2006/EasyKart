import { Router, raw } from "express";
import { homedir } from "node:os";
import { join } from "node:path";

const router = Router();
const languages = ["en", "hi", "te", "ta", "ml", "kn"];
let model,
  loading,
  progress = 0,
  busy = false;

async function loadModel() {
  const { pipeline } = await import("@huggingface/transformers");
  const files = new Map();
  model = await pipeline("automatic-speech-recognition", "onnx-community/whisper-small", {
    revision: "36050c46d777d46dc4b5f43f6d90574fc38f8732",
    cache_dir: process.env.EASYKART_SPEECH_CACHE || join(homedir(), ".easykart", "speech"),
    dtype: "q8",
    device: "cpu",
    session_options: { intraOpNumThreads: 3, interOpNumThreads: 1 },
    progress_callback(info) {
      if (info.status !== "progress" || !info.file.endsWith(".onnx")) return;
      files.set(info.file, info.loaded);
      const bytes = [...files.values()].reduce((a, b) => a + b, 0);
      progress = Math.min(99, Math.floor((bytes * 100) / 249077005));
    },
  });
  progress = 100;
}

router.post("/prepare", (_req, res) => {
  if (!loading) {
    loading = loadModel().catch((error) => {
      console.error("Voice model unavailable:", error.message);
      progress = -1;
    });
  }
  if (progress === -1) {
    loading = null;
    progress = 0;
    return res.status(503).json({ message: "Could not load automatic speech recognition." });
  }
  res.json({ ready: Boolean(model), progress });
});

export async function transcribe(recognizer, samples) {
  const config = recognizer.model.generation_config;
  const tokens = languages.map((code) => config.lang_to_id["<|" + code + "|>"]);
  let lang;
  // Whisper predicts the spoken language as its first token. Detect it anew every turn.
  function chooseLanguage([prefix], logits) {
    const scores = logits.data;
    if (prefix.length > 3) return logits;
    let token;
    if (prefix.length === 1) {
      token = tokens.reduce((best, next) => (scores[next] > scores[best] ? next : best));
      lang = languages[tokens.indexOf(token)];
    } else {
      // Keep the spoken language for the reply even when using English search terms.
      const task = ["te", "ml", "kn"].includes(lang) ? "translate" : "transcribe";
      token = prefix.length === 2 ? config.task_to_id[task] : config.no_timestamps_token_id;
    }
    scores.fill(-Infinity);
    scores[token] = 0;
    return logits;
  }
  const { text } = await recognizer(samples, {
    decoder_input_ids: [config.decoder_start_token_id],
    logits_processor: [chooseLanguage],
    max_new_tokens: 72,
    do_sample: false,
  });
  return { lang, text: text.trim().slice(0, 350) };
}

// Process a single clip in memory without audio files or transcript logs.
router.post("/", raw({ type: "application/octet-stream", limit: 384000 }), async (req, res) => {
  const pcm = req.body;
  if (!Buffer.isBuffer(pcm) || pcm.length < 6400 || pcm.length % 2)
    return res.status(400).json({ message: "Send 16 kHz mono audio." });
  if (!model || busy) return res.status(503).json({ message: "Voice is busy. Please try again." });
  busy = true;
  try {
    const samples = new Float32Array(pcm.length / 2);
    for (let i = 0; i < samples.length; i++) samples[i] = pcm.readInt16LE(i * 2) / 32768;
    const result = await transcribe(model, samples);
    res.set("Cache-Control", "no-store").json(result);
  } catch {
    res.status(503).json({ message: "Couldn’t understand this recording." });
  } finally {
    busy = false;
  }
});
export default router;
