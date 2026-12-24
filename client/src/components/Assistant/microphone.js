export const canRecord = Boolean(
  window.AudioContext && window.AudioWorkletNode && window.Worker && navigator.mediaDevices?.getUserMedia,
);

let worker, cleanup;

// Keep the English model warm between replies. Terminate stalled work on cancel.
function recognize(clip, signal, status) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    clearTimeout(cleanup);
    worker ??= new Worker(new URL("./recognize.worker.js", import.meta.url), { type: "module" });
    const stop = () => {
      worker?.terminate();
      worker = null;
    };
    const timeout = setTimeout(failed, clip ? 45000 : 120000);
    function failed() {
      clearTimeout(timeout);
      signal.removeEventListener("abort", failed);
      stop();
      reject(new Error("Speech unavailable"));
    }
    signal.addEventListener("abort", failed, { once: true });
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      if (data.error) return failed();
      if (data.progress !== undefined) return status("Loading English mic · " + data.progress + "%");
      clearTimeout(timeout);
      signal.removeEventListener("abort", failed);
      if (data.ready) {
        signal.addEventListener("abort", () => { cleanup = setTimeout(stop, 60000); }, { once: true });
      }
      resolve(data);
    };
    worker.postMessage(clip, clip ? [clip.buffer] : []);
  });
}

export function recordSpeech({ ready, status, result, failed }) {
  const controller = new AbortController();
  const { signal } = controller;
  let stream, context, resumeTimeout;

  function release() {
    clearTimeout(resumeTimeout);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    context?.close().catch(() => {});
    context = null;
  }

  async function send(clip) {
    if (!context || signal.aborted) return;
    if (clip === "speech") return status("Hearing you…");
    release();
    status("Understanding…");
    try {
      const { text } = await recognize(clip, signal, status);
      if (!signal.aborted) result(text);
    } catch {
      if (!signal.aborted) failed("busy");
    }
  }

  async function start() {
    try {
      status("Starting backup mic…");
      context = new AudioContext({ sampleRate: 16000 });
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      if (signal.aborted) return release();
      resumeTimeout = setTimeout(() => failed("Blocked"), 5000);
      await context.resume();
      clearTimeout(resumeTimeout);
      if (signal.aborted) return;
      await context.audioWorklet.addModule("/easy-mic.js");
      if (signal.aborted) return;
      status("Preparing English mic…");
      await recognize(null, signal, status);
      if (signal.aborted) return;
      const node = new AudioWorkletNode(context, "easy-mic");
      node.port.onmessage = (event) => send(event.data);
      node.onprocessorerror = () => { if (context) failed("busy"); };
      context.createMediaStreamSource(stream).connect(node).connect(context.destination);
      ready();
    } catch (error) {
      release();
      if (!signal.aborted) failed(error.name);
    }
  }
  start();
  return {
    abort() {
      controller.abort();
      release();
    },
  };
}
