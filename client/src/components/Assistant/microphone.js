import API from "../../api/axios";

export const canRecord = Boolean(
  window.AudioContext && window.AudioWorkletNode && navigator.mediaDevices?.getUserMedia,
);

let worker, cleanup;

// Only one mic is active. Release model memory after the conversation ends.
function recognize(clip, signal, status) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    clearTimeout(cleanup);
    worker ??= new Worker(new URL("./recognize.worker.js", import.meta.url), { type: "module" });
    const stop = () => {
      worker?.terminate();
      worker = null;
    };
    function failed() {
      signal.removeEventListener("abort", failed);
      stop();
      reject(new Error("Speech unavailable"));
    }
    signal.addEventListener("abort", failed, { once: true });
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      if (data.error) return failed();
      if (data.progress !== undefined) return status("Loading languages · " + data.progress + "%");
      signal.removeEventListener("abort", failed);
      if (data.ready) {
        signal.addEventListener("abort", () => { cleanup = setTimeout(stop, 60000); }, { once: true });
      }
      resolve(data);
    };
    worker.postMessage(clip, clip ? [clip.buffer] : []);
  });
}

async function prepare(signal, status) {
  if (import.meta.env.PROD) {
    status("Preparing languages…");
    return recognize(null, signal, status);
  }
  for (let i = 0; i < 360; i++) {
    const { data } = await API.post("/assistant/speech/prepare", null, { signal });
    if (data.ready) return;
    status(data.progress ? "Loading languages · " + data.progress + "%" : "Preparing languages…");
    await new Promise((resolve) => setTimeout(resolve, 1000));
    signal.throwIfAborted();
  }
  throw new Error("Speech setup timed out");
}

export function recordSpeech({ ready, status, result, failed }) {
  const controller = new AbortController();
  const { signal } = controller;
  let stream, context;

  function release() {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    context?.close().catch(() => {});
    context = null;
  }

  async function send(clip) {
    if (!context) return;
    release();
    if (signal.aborted) return;
    status("Understanding…");
    try {
      const data = import.meta.env.PROD
        ? await recognize(clip, signal, status)
        : (await API.post("/assistant/speech", clip.buffer, {
            headers: { "Content-Type": "application/octet-stream" }, signal,
          })).data;
      if (!signal.aborted) result(data.text, data.lang);
    } catch {
      if (!signal.aborted) failed("busy");
    }
  }

  async function start() {
    try {
      status("Starting mic…");
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      if (signal.aborted) return release();
      context = new AudioContext({ sampleRate: 16000 });
      await context.audioWorklet.addModule("/easy-mic.js");
      await context.resume();
      await prepare(signal, status);
      if (signal.aborted) return;
      const node = new AudioWorkletNode(context, "easy-mic");
      node.port.onmessage = (event) => send(event.data);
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
