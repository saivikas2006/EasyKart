import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export function useList(load, id, enabled = true) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const request = useRef(null);

  // Only the newest response can replace the list, including after checkout.
  const reload = useCallback(() => {
    if (!enabled) return;
    const current = load(id);
    request.current = current;
    return current.then(
      (data) => {
        if (current !== request.current) return;
        setItems(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        if (current !== request.current) return;
        const message = err.response?.data?.message || "Could not load data. Please try again.";
        setError(message);
        setLoading(false);
        toast.error(message, { id: "load-error" });
      },
    );
  }, [load, id, enabled]);

  useEffect(() => {
    reload();
    return () => {
      request.current = null;
    };
  }, [reload]);

  function clear() {
    request.current = null;
    setItems([]);
    setLoading(false);
  }

  return { items, loading, error, reload, clear };
}
