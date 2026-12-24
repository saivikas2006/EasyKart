import { useCallback, useEffect, useRef, useState } from "react";
import { englishVoice, speechResult, spokenText } from "./speech";
import { canRecord, recordSpeech } from "./microphone";
import { usePreference } from "../../hooks/usePreference";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speech = window.SpeechSynthesisUtterance && window.speechSynthesis;
const denied = "Allow microphone access for EasyKart in your browser’s site settings, then try again.";
const missing = "No microphone found. Check your input device.";
const retry = "I didn’t catch that. Speak again when you see Listening…";

export function useVoice(onCommand, autoListen) {
  const [listening, setListening] = useState(false);
  const [active, setActive] = useState(false);
  const [sound, setSound] = usePreference("sound", true);
  const [rate] = usePreference("voice-rate", 1);
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState("");
  const [stage, setStage] = useState("");
  const backup = useRef(false);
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
      if (!session.current || document.hidden || mic.current || utterance.current) return;

      function ready() {
        setStage("");
        setListening(backup.current ? "backup" : "browser");
      }

      function submit(text) {
        if (document.hidden || !session.current) return;
        if (session.current === "home") session.current = "conversation";
        pause();
        setNotice("");
        latest.current(text);
      }

      function idle(message) {
        pause();
        if (message) setNotice(message);
        timer.current = setTimeout(listen, 350);
      }

      if (backup.current) {
        mic.current = recordSpeech({
          ready,
          status(message) {
            setStage(message);
            if (message === "Understanding…") setListening(false);
          },
          result(text) {
            if (text && !/^(\[.*\]|\(.*\)|\*.*\*)$/.test(text)) submit(text);
            else idle(retry);
          },
          failed(error) {
            if (error === "NotAllowedError") return stop(denied);
            if (error === "NotFoundError") return stop(missing);
            if (error === "Blocked") return stop("Tap to restart the microphone on this device.");
            if (error === "busy") return stop("I couldn’t process that. Please try again.");
            stop("The backup mic couldn’t start. Check your connection or type your request.");
          },
        });
        return;
      }

      function switchToBackup() {
        pause();
        if (!canRecord) return stop("Speech recognition is unavailable. Try Chrome or type your request.");
        backup.current = true;
        listen();
      }

      setStage("Starting mic…");
      let recognition;
      try {
        recognition = new Recognition();
      } catch {
        return switchToBackup();
      }
      mic.current = recognition;
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      // Ignore late results and end events after aborting a previous turn.
      const current = () => mic.current === recognition;
      let started = false;
      let heard = false;
      recognition.onstart = () => {
        if (!current()) return;
        started = true;
        ready();
        clearTimeout(timer.current);
        timer.current = setTimeout(() => idle(heard && retry), 30000);
      };
      recognition.onspeechstart = () => {
        if (!current()) return;
        heard = true;
        setStage("Hearing you…");
      };
      recognition.onresult = (event) => {
        if (!current() || document.hidden) return;
        const { text, final } = speechResult(event.results);
        if (!text) return;
        heard = true;
        if (!final) return setPreview(text);
        submit(text);
      };
      recognition.onerror = ({ error }) => {
        if (!current()) return;
        if (error === "not-allowed") return stop(denied);
        if (error === "audio-capture") return stop(missing);
        if (error === "no-speech") return idle(session.current === "manual" && retry);
        switchToBackup();
      };
      recognition.onend = () => {
        if (!current()) return;
        if (!started) return switchToBackup();
        idle(heard && retry);
      };
      try {
        timer.current = setTimeout(() => stop("Microphone didn’t start. Check permission and try again."), 15000);
        recognition.start();
      } catch (error) {
        if (error.name === "NotAllowedError") return stop(denied);
        switchToBackup();
      }
    },
    [pause, stop],
  );

  const start = useCallback(
    (mode, useLocalMic = false) => {
      if (!Recognition && !canRecord)
        return setNotice("Voice input isn’t available here. Try Chrome or type below.");
      if (session.current || document.hidden) return;
      pause();
      backup.current = useLocalMic || !Recognition;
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

  function tryBackup() {
    stop();
    start("manual", true);
  }

  function joinChat() {
    if (session.current === "home") session.current = "conversation";
  }

  function say(text) {
    pause();
    const resume = () => {
      setStage("");
      if (session.current) timer.current = setTimeout(listen, 400);
    };
    if (!sound || !speech || document.hidden) return resume();
    const line = new SpeechSynthesisUtterance(spokenText(text));
    const voice = englishVoice(speech.getVoices?.() || []);
    if (voice) line.voice = voice;
    line.lang = voice?.lang || "en-IN";
    line.rate = rate;
    function finish(failed) {
      if (utterance.current !== line) return;
      clearTimeout(timer.current);
      utterance.current = null;
      if (failed) {
        speech.cancel();
        setNotice("Audio unavailable. Tap Play reply or continue by voice or text.");
      }
      resume();
    }
    line.onstart = () => {
      if (utterance.current !== line) return;
      setNotice("");
      setStage("Speaking…");
      // Some speech engines start but never deliver the end event.
      clearTimeout(timer.current);
      timer.current = setTimeout(() => finish(true), 6000 + line.text.length * 110);
    };
    line.onend = () => finish(false);
    line.onerror = () => finish(true);
    utterance.current = line;
    timer.current = setTimeout(() => finish(true), 5000);
    try {
      if (speech.paused) speech.resume();
      speech.speak(line);
    } catch {
      finish(true);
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
    active, listening: Boolean(listening), sound, notice, preview, stage, start, joinChat,
    canSwitch: canRecord && listening === "browser",
    tryBackup,
    canListen: Boolean(Recognition || canRecord),
    toggle, toggleSound, pause, stop, say,
    canSpeak: Boolean(speech),
  };
}
