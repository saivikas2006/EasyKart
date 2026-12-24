import { Router, raw } from "express";
import { homedir } from "node:os";
import { join } from "node:path";

import { loadRecognizer, transcribe } from "../utils/recognition.js";

const router = Router();
let model,
  loading,
  progress = 0,
  busy = false;

async function loadModel() {
  const { pipeline } = await import("@huggingface/transformers");
  model = await loadRecognizer(pipeline, {
    cache_dir: process.env.EASYKART_SPEECH_CACHE || join(homedir(), ".easykart", "speech"),
    device: "cpu",
    session_options: { intraOpNumThreads: 3, interOpNumThreads: 1 },
  }, (percent) => { progress = percent; });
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
