// Both the homepage and chat use one utterance at a time. A greeting is optional.
export function speechResult(results) {
  const parts = Array.from(results);
  const text = parts
    .map((part) =>
      Array.from(part)
        .find((option) => option.transcript.trim())
        ?.transcript.trim(),
    )
    .filter(Boolean)
    .join(" ");
  return { text, final: parts.every((part) => part.isFinal !== false) };
}

export function englishVoice(voices) {
  const english = voices.filter((voice) => /^en(?:[-_]|$)/i.test(voice.lang));
  return english.find((voice) => /^en[-_]IN$/i.test(voice.lang)) ||
    english.find((voice) => voice.localService) || english[0];
}

export function spokenText(text) {
  return text
    .replace(/₹([\d,]+)/g, (_, price) => price.replaceAll(",", "") + " rupees")
    .replace(/\b(\d+) × /g, "$1 ");
}
