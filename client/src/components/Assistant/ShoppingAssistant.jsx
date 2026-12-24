import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowUp,
  AudioLines,
  ChevronUp,
  ChevronDown,
  Mic,
  Minus,
  Settings2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/axios";
import { clean, isWakePhrase, money } from "./commands";
import { useShopping, starters } from "./useShopping";
import WakeControl from "./WakeControl";
import { useVoice } from "./useVoice";
import { usePreference } from "../../hooks/usePreference";
import "./assistant.css";

const hello = {
  text: "Hi, I’m Easy! What are you looking for today?",
  actions: starters,
};

export default function ShoppingAssistant() {
  const { pathname } = useLocation();
  if (/^\/(admin|login|signup|forgot-password|settings)(\/|$)/.test(pathname)) return null;
  return <Easy home={pathname === "/"} checkout={pathname === "/checkout" || pathname === "/cart"} />;
}

function Easy({ home, checkout }) {
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [handsFree, setHandsFree] = usePreference("wake", false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([hello]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [ai, setAi] = useState(false);
  const { isLoggedIn } = useAuth();
  const { run, review, address, clearReview, resetGifts, openProduct } = useShopping();
  const request = useRef(null);
  const log = useRef(null);
  const voice = useVoice(send, home && !open && handsFree && !paused);
  const last = messages.at(-1);
  const canFold =
    !review &&
    !busy &&
    !last?.login &&
    (last?.picks?.length || last?.actions?.includes("Add it to cart") || (checkout && messages.length > 1));
  const folded = Boolean(canFold && !expanded);
  const actions = last?.actions?.[0] === "Cancel" && !review ? ["Review order"] : last?.actions;

  useEffect(() => {
    if (!open || !isLoggedIn) return;
    const controller = new AbortController();
    API.get("/assistant/status", { signal: controller.signal })
      .then(({ data }) => setAiAvailable(data.enabled === true))
      .catch(() => {});
    return () => controller.abort();
  }, [open, isLoggedIn]);

  useEffect(() => {
    const panel = log.current;
    if (!panel) return;
    const latest = () => {
      panel.scrollTop = panel.scrollHeight;
    };
    latest();
    const observer = new ResizeObserver(latest);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [messages, open, busy, review, folded]);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    function startVoiceSearch() {
      voice.joinChat();
      setOpen(true);
      if (!voice.active && !busy) voice.toggle();
    }
    window.addEventListener("easy-voice-search", startVoiceSearch);
    return () => window.removeEventListener("easy-voice-search", startVoiceSearch);
  }, [voice, busy]);

  function disableHandsFree() {
    voice.stop();
    setHandsFree(false);
  }

  function openChat() {
    voice.joinChat();
    setOpen(true);
  }

  function close() {
    request.current?.abort();
    request.current = null;
    voice.stop();
    clearReview();
    setBusy(false);
    setPaused(true);
    setOpen(false);
    setInput("");
    resetGifts();
    setMessages([hello]);
    setAi(false);
  }

  function reply(answer) {
    setExpanded(false);
    setMessages((old) => [...old.slice(-19), answer]);
    voice.say(answer.text);
  }

  async function send(value) {
    const question = value.trim();
    if (!question || request.current) return;
    setOpen(true);
    const text = clean(question);
    if (text === "stop listening") disableHandsFree();
    else if (/^(stop|cancel|goodbye|bye)$/.test(text)) voice.stop();
    else voice.pause();
    setInput("");
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setMessages((old) => [...old, { user: true, text: question }]);
    try {
      const answerYes = /^(yes|yes please|sure|okay|ok)$/.test(text);
      const offer = last?.picks?.length === 1 && last.openSlug === last.picks[0].slug;
      const result = await run(question, ai, controller.signal, answerYes && offer ? last.openSlug : null);
      if (!controller.signal.aborted && result) {
        if (isWakePhrase(question) && text && !result.text.startsWith("Hi")) result.text = "Hi! " + result.text;
        reply(result);
      }
    } catch (err) {
      if (!controller.signal.aborted)
        reply({
          text: err.response?.data?.message || "I couldn’t reach EasyKart. Check the server and try again.",
          actions: starters,
        });
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  const position = checkout ? "left-4" : "right-4";
  if (!open)
    return (
      <div className={"easy-launcher fixed bottom-5 z-[60] " + position}>
        {home && (
          <WakeControl
            voice={voice}
            enabled={handsFree}
            paused={paused}
            enable={() => {
              setHandsFree(true);
              setPaused(false);
              voice.start("home");
            }}
            disable={disableHandsFree}
            talk={() => {
              openChat();
              voice.say(hello.text);
            }}
          />
        )}
        <button className="easy-launch" aria-label="Ask Easy" onClick={openChat}>
          <AudioLines size={21} aria-hidden /> Ask Easy
        </button>
      </div>
    );

  return (
    <aside
      className={"easy fixed bottom-4 z-[70] " + position + (folded ? " easy-folded" : "")}
      aria-label="Easy shopping assistant"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <header className="easy-head">
        <Link to="/settings" className="easy-avatar" aria-label="Easy voice settings" title="Voice settings" onClick={close}>
          <Settings2 size={21} />
        </Link>
        <div className="flex-1">
          <h2 className="text-[17px] font-bold leading-tight">Easy</h2>
          <p className="text-xs text-indigo-100">
            {voice.stage ||
              (voice.listening
                ? "Listening…"
                : busy
                  ? "Working…"
                  : voice.active
                    ? "Voice on"
                    : "EasyKart shopping assistant")}
          </p>
        </div>
        {Boolean(canFold) && (
          <button
            className="easy-expand"
            aria-label={folded ? "Expand chat" : checkout ? "Show page" : "Show products"}
            aria-expanded={!folded}
            onClick={() => setExpanded(folded)}
          >
            {folded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        )}
        {voice.canSpeak && (
          <button aria-label={voice.sound ? "Mute replies" : "Speak replies"} onClick={voice.toggleSound}>
            {voice.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        )}
        <button
          aria-label="Minimize and pause voice"
          onClick={() => {
            voice.stop();
            clearReview();
            setPaused(true);
            setOpen(false);
          }}
          disabled={busy}
        >
          <Minus size={19} />
        </button>
        <button aria-label="Close and clear chat" onClick={close}>
          <X size={19} />
        </button>
      </header>
      {folded && (
        <button className="easy-summary" onClick={() => setExpanded(true)}>
          {last.text}
        </button>
      )}
      <div ref={log} className="easy-log" role="log" aria-live="polite">
        {messages.map((message, index) => (
          <div
            key={index}
            className={message.user ? "easy-question" : "easy-answer"}
          >
            {message.text}
            {message.login && (
              <Link className="block font-bold text-blue-700" to="/login" state={{ returnTo: message.login }}>
                Sign in →
              </Link>
            )}
            {message.picks?.map((p) => (
              <button
                key={p.slug}
                className="easy-product"
                disabled={busy}
                onClick={() => {
                  clearReview();
                  reply(openProduct(p));
                }}
              >
                <img src={p.images[0]} alt="" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="text-xs text-indigo-700">{money(p.price)}</span>
                </span>
              </button>
            ))}
          </div>
        ))}
        {busy && (
          <span className="text-xs text-slate-500" role="status">
            One moment…
          </span>
        )}
        {review && (
          <div className="easy-review">
            <small>
              Delivery ·{" "}
              {[address.houseNo, address.area, address.city, address.pincode].filter(Boolean).join(", ")}
            </small>
            <span>
              Confirm order <strong className="tracking-widest">{review.code}</strong>
            </span>
            <small>Valid for 90 seconds. Only confirm after reviewing checkout.</small>
          </div>
        )}
      </div>
      <div className="easy-footer">
        <div className="easy-actions flex flex-wrap gap-1.5">
          {actions?.map((action) => (
            <button key={action} disabled={busy} className="easy-chip" onClick={() => send(action)}>
              {action}
            </button>
          ))}
        </div>
        {aiAvailable && (
          <label className="flex items-center gap-1.5 text-xs text-indigo-800">
            <input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} />
            <Sparkles size={13} /> AI advice · send product questions to OpenAI
          </label>
        )}
        {voice.notice.startsWith("Audio unavailable") && voice.sound && !busy && !last.user && (
          <button className="easy-chip" onClick={() => voice.say(last.text)}>
            Play reply
          </button>
        )}
        <form
          className="easy-composer"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <button
            className={voice.listening ? "mic-on" : ""}
            type="button"
            aria-pressed={voice.active}
            aria-label={voice.active ? "Stop microphone" : "Start microphone"}
            title={voice.active ? "Stop microphone" : "Start microphone"}
            onClick={voice.toggle}
            disabled={busy && !voice.active}
          >
            <Mic size={19} />
          </button>
          <input
            value={input}
            onFocus={() => {
              if (voice.active) voice.stop();
            }}
            onChange={(e) => setInput(e.target.value)}
            placeholder={voice.preview || voice.stage || (voice.listening ? "Listening…" : "Ask Easy…")}
            aria-label="Message Easy"
            maxLength={350}
            autoComplete="off"
          />
          <button className="easy-send" aria-label="Send message" disabled={busy || !input.trim()}>
            <ArrowUp size={19} />
          </button>
        </form>
        <p
          className={"text-xs leading-4 text-slate-600 " + (voice.notice || voice.canSwitch ? "" : "easy-hint")}
          role="status"
        >
          {voice.notice ||
            (voice.active
              ? "Mic on between replies. Say “stop listening” to pause."
              : "Speak in English or type. Your browser may process voice online. Backup mic uses about 65 MB.")}
          {voice.canSwitch && (
            <button className="ml-1 font-semibold text-indigo-700 underline" onClick={voice.tryBackup}>
              Try backup mic
            </button>
          )}
        </p>
      </div>
    </aside>
  );
}
