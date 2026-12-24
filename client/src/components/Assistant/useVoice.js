import { useCallback, useEffect, useRef, useState } from "react";
import { rememberHandsFree, speechResult } from "./speech";
import { canRecord, recordSpeech } from "./microphone";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speech = window.speechSynthesis;

export function useVoice(onCommand, autoListen) {
  const [listening, setListening] = useState(false);
  const [active, setActive] = useState(false);
  const [sound, setSound] = useState(Boolean(speech));
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState("");
  const [stage, setStage] = useState("");
  const fallback = useRef(false);
  const latest = useRef(onCommand);
  const mic = useRef(null);
  const session = useRef(null);
  const timer = useRef();
  const utterance = useRef(null);

  useEffect(() => {
    latest.current = onCommand;
  }, [onCommand]);

  const pause = useCallback(() => {
    clearTimeout(timer.current);
    const previous = mic.current;
    mic.current = null;
    previous?.abort();
    setListening(false);
    setPreview("");
    setStage("");
    if (utterance.current) {
      utterance.current = null;
      speech.cancel();
    }
  }, []);

  const stop = useCallback(
    (message = "") => {
      session.current = null;
      pause();
      setActive(false);
      setNotice(message);
    },
    [pause],
  );

  const listen = useCallback(
    function listen() {
      if (!session.current || document.hidden || mic.current) return;
      function submit(text, lang) {
        if (session.current === "home") session.current = "conversation";
        pause();
        latest.current(text, lang);
      }
      function ready() {
        if (session.current === "home") rememberHandsFree(true);
        setStage("");
        setListening(true);
      }
      if (canRecord && !fallback.current) {
        mic.current = recordSpeech({
          ready,
          status(message) {
            setStage(message);
            setListening(false);
          },
          result(text, lang) {
            if (text && !/^(\[.*\]|\(.*\)|\*.*\*)$/.test(text)) submit(text, lang);
            else {
              pause();
              timer.current = setTimeout(listen, 350);
            }
          },
          failed(error) {
            if (error === "NotAllowedError")
              return stop("Allow microphone access for this site in your browser.");
            if (error === "NotFoundError") return stop("No microphone found. Check your input device.");
            if (error === "busy") return stop("Easy couldn’t process that. Please try again.");
            if (!Recognition)
              return stop("Speech is unavailable. Type your request in any supported language.");
            pause();
            fallback.current = true;
            setNotice("Voice model unavailable. Using browser speech. You can also type in all six languages.");
            listen();
          },
        });
        return;
      }
      const recognition = new Recognition();
      mic.current = recognition;
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      function idle() {
        if (mic.current !== recognition) return;
        if (session.current === "manual") return stop("Voice paused. Tap the mic to speak again.");
        // Silence ends a browser recording, but hands-free mode stays on.
        pause();
        timer.current = setTimeout(listen, 350);
      }

      recognition.onstart = () => {
        if (mic.current !== recognition) return;
        ready();
      };
      recognition.onresult = (event) => {
        if (mic.current !== recognition || document.hidden) return;
        const { text, final } = speechResult(event.results);
        if (!text) return;
        if (!final) return setPreview(text);
        submit(text);
      };
      recognition.onerror = ({ error }) => {
        if (mic.current !== recognition) return;
        if (error === "no-speech") return idle();
        const messages = {
          "not-allowed": "Allow microphone access for this site in your browser, then try again.",
          "audio-capture": "No microphone found. Check your browser’s input device.",
          network: "Voice recognition couldn’t connect. Check your internet connection and try again.",
        };
        stop(messages[error] || "Voice paused. Try the microphone again or type your request.");
      };
      recognition.onend = idle;
      try {
        timer.current = setTimeout(idle, 30000);
        recognition.start();
      } catch {
        stop("Couldn’t start the microphone. Try again or type your request.");
      }
    },
    [pause, stop],
  );

  const start = useCallback(
    (mode) => {
      if (!Recognition && !canRecord)
        return setNotice("Voice input isn’t available here. Try Chrome or type below.");
      if (session.current || document.hidden) return;
      pause();
      fallback.current = false;
      session.current = mode;
      setActive(true);
      setNotice("");
      listen();
    },
    [listen, pause],
  );

  useEffect(() => {
    function visibility() {
      if (document.hidden) stop();
      else if (autoListen) start("home");
    }
    document.addEventListener("visibilitychange", visibility);
    const initial = autoListen && setTimeout(visibility, 0);
    return () => {
      clearTimeout(initial);
      document.removeEventListener("visibilitychange", visibility);
      // Opening chat after a spoken request keeps the same conversation alive.
      if (autoListen && session.current === "home") stop();
    };
  }, [autoListen, start, stop]);

  useEffect(() => () => stop(), [stop]);

  function toggle() {
    if (session.current) stop();
    else start("manual");
  }

  function joinChat() {
    if (session.current === "home") session.current = "conversation";
  }

  function say(text, language = "en", englishText = text) {
    pause();
    const resume = () => {
      if (session.current) timer.current = setTimeout(listen, 400);
    };
    if (!sound || !speech || !window.SpeechSynthesisUtterance) return resume();
    const voices = speech.getVoices?.() || [];
    const voiceFor = (code) =>
      voices.find((v) => v.lang === code + "-IN") || voices.find((v) => v.lang.split(/[-_]/)[0] === code);
    const matching = voiceFor(language);
    const useEnglish = !matching && voices.length > 0;
    const spoken = (useEnglish ? englishText : text)
      .replace(/₹([\d,]+)/g, (_, price) => price.replaceAll(",", "") + " rupees")
      .replaceAll("×", "times");
    const line = new SpeechSynthesisUtterance(spoken);
    const selected = matching || voiceFor("en");
    if (selected) line.voice = selected;
    line.lang = selected?.lang || (useEnglish ? "en" : language) + "-IN";
    line.onstart = () => {
      if (utterance.current !== line) return;
      clearTimeout(timer.current);
      setNotice("");
    };
    line.onend = () => {
      if (utterance.current !== line) return;
      clearTimeout(timer.current);
      utterance.current = null;
      resume();
    };
    line.onerror = () => {
      if (utterance.current !== line) return;
      setNotice("Audio unavailable. You can read my reply and continue by voice or text.");
      line.onend();
    };
    utterance.current = line;
    // Some browsers silently block playback until the shopper clicks.
    timer.current = setTimeout(() => {
      if (utterance.current !== line) return;
      line.onerror();
      speech.cancel();
    }, 4000);
    try {
      speech.speak(line);
    } catch {
      line.onerror();
    }
  }

  function toggleSound() {
    if (sound && utterance.current) {
      pause();
      listen();
    }
    setSound(!sound);
  }

  return {
    active,
    listening,
    sound,
    notice,
    preview,
    stage,
    start,
    joinChat,
    canListen: Boolean(Recognition || canRecord),
    toggle,
    toggleSound,
    pause,
    stop,
    say,
    canSpeak: Boolean(speech),
  };
}
