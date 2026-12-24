import { useSyncExternalStore } from "react";

const changed = "easykart:preference";
const session = new Map();
export const speechRates = [0.85, 1, 1.2];

function subscribe(refresh) {
  window.addEventListener(changed, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(changed, refresh);
    window.removeEventListener("storage", refresh);
  };
}

// Keep controls in sync with the storefront, even across browser tabs.
export function usePreference(name, initial) {
  const key = "easykart-" + name;
  const value = useSyncExternalStore(subscribe, () => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return initial;
      if (typeof initial === "boolean") return saved === "yes";
      return speechRates.includes(Number(saved)) ? Number(saved) : initial;
    } catch {
      return session.get(key) ?? initial;
    }
  });
  function save(next) {
    try {
      // Keep the existing "yes" opt-in used by hands-free mode.
      if (next === initial) localStorage.removeItem(key);
      else localStorage.setItem(key, typeof next === "boolean" ? (next ? "yes" : "no") : String(next));
    } catch {
      session.set(key, next);
    }
    window.dispatchEvent(new Event(changed));
  }
  return [value, save];
}
