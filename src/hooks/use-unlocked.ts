import { useCallback, useEffect, useState } from "react";
import type { OwnerContact } from "@/lib/dcng-data";

const KEY = "dcng-unlocked-contacts";

/**
 * Owner contacts this tenant session has paid to unlock, kept on this device.
 * Read after hydration to keep SSR stable.
 */
export function useUnlocked() {
  const [contacts, setContacts] = useState<Record<string, OwnerContact>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setContacts(JSON.parse(raw) as Record<string, OwnerContact>);
    } catch {
      // ignore unreadable storage
    }
    setReady(true);
  }, []);

  const markUnlocked = useCallback((id: string, contact: OwnerContact) => {
    setContacts((prev) => {
      const next = { ...prev, [id]: contact };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return { ready, contactFor: (id: string) => contacts[id], markUnlocked };
}
