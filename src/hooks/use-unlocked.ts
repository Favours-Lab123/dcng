import { useCallback, useEffect, useState } from "react";

const KEY = "dcng-unlocked-properties";

/** Properties this tenant session has paid to unlock. Read after hydration to keep SSR stable. */
export function useUnlocked() {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setIds(JSON.parse(raw) as string[]);
    } catch {
      // ignore unreadable storage
    }
    setReady(true);
  }, []);

  const markUnlocked = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return { ready, isUnlocked: (id: string) => ids.includes(id), markUnlocked };
}
