import { useState } from "react";
import { Mic } from "lucide-react";

export default function WakeControl({ voice, enabled, paused, enable, disable, talk }) {
  const [asking, setAsking] = useState(false);
  if (!voice.canListen && !enabled) return null;

  const ready = enabled && !paused;
  const problem = ready && !voice.active && voice.notice;
  if (asking || problem)
    return (
      <div className="easy-permission" role="dialog" aria-label="Hands-free shopping">
        <strong>{problem ? "Microphone paused" : "Shop hands-free?"}</strong>
        <p>
          {problem ||
            "Speak in English when you see Listening… Easy can listen on this homepage on future visits. " +
            "Your browser may process speech online. The backup mic downloads about 65 MB if needed. Choose Off to stop."}
        </p>
        <div className="flex gap-2">
          <button
            className="easy-chip"
            onClick={() => {
              setAsking(false);
              enable();
            }}
          >
            {problem ? "Try again" : "Enable voice"}
          </button>
          <button
            className="easy-chip"
            onClick={() => {
              setAsking(false);
              disable();
            }}
          >
            {problem ? "Turn off" : "Not now"}
          </button>
        </div>
      </div>
    );

  return (
    <div className="easy-wake">
      {(voice.preview || voice.stage || (voice.active && voice.notice)) && (
        <div className="easy-permission easy-heard" role="status">
          {voice.preview.slice(0, 100) || voice.stage || voice.notice}
        </div>
      )}
      {ready ? (
        <button onClick={talk} aria-label="Talk to Easy" title="Speak directly, no greeting needed">
          <Mic size={17} />
          <span role="status">
            {voice.listening ? "Listening…" : voice.stage ? "Voice on" : "Starting mic…"}
          </span>
        </button>
      ) : (
        <button onClick={enabled ? enable : () => setAsking(true)}>
          <Mic size={16} />
          {enabled ? "Resume mic" : "Hands-free"}
        </button>
      )}
      {enabled && (
        <button className="easy-off" onClick={disable} aria-label="Turn off hands-free mode">
          Off
        </button>
      )}
    </div>
  );
}
