const languages = ["en", "hi", "te", "ta", "ml", "kn"];

export function loadRecognizer(pipeline, options, report) {
  const files = new Map();
  return pipeline("automatic-speech-recognition", "onnx-community/whisper-small", {
    revision: "36050c46d777d46dc4b5f43f6d90574fc38f8732",
    dtype: "q8",
    ...options,
    progress_callback(info) {
      if (info.status !== "progress" || !info.file.endsWith(".onnx")) return;
      files.set(info.file, info.loaded);
      const bytes = [...files.values()].reduce((a, b) => a + b, 0);
      report(Math.min(99, Math.floor((bytes * 100) / 249077005)));
    },
  });
}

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
