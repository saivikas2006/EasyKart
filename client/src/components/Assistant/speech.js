// Keep the setting from earlier EasyKart releases on the same site.
const key = "easykart-wake";

export function handsFreeEnabled() {
  try {
    return localStorage.getItem(key) === "yes";
  } catch {
    return false;
  }
}

export function rememberHandsFree(enabled) {
  try {
    if (enabled) localStorage.setItem(key, "yes");
    else localStorage.removeItem(key);
  } catch {
    // Voice still works for the current visit without browser storage.
  }
}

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
