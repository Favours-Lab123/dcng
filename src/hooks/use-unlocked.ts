import { useCallback, useEffect, useState } from "react";
import type { OwnerContact } from "@/lib/dcng-data";
import { toast } from "sonner";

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
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
          throw new Error("Saved unlocked contacts are invalid.");
        }
        setContacts(parsed as Record<string, OwnerContact>);
      }
    } catch (error) {
      console.error("Could not read saved unlocked contacts.", error);
      toast.error("Saved owner contacts could not be loaded from this device.");
    }
    setReady(true);
  }, []);

  const markUnlocked = useCallback((id: string, contact: OwnerContact) => {
    setContacts((prev) => {
      const next = { ...prev, [id]: contact };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch (error) {
        console.error("Could not save unlocked contact.", error);
        toast.error("The owner is unlocked, but this device could not save the contact.");
      }
      return next;
    });
  }, []);

  return { ready, contactFor: (id: string) => contacts[id], markUnlocked };
}
