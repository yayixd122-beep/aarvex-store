import { useSyncExternalStore } from "react";

export function localState<T>(key: string, initial: T, decode: (value: unknown) => T, legacyKey?: string) {
  let cached: string | null | undefined;
  let volatile = false;
  const server = { value: initial, ready: false };
  let snapshot = { value: initial, ready: true };
  const listeners = new Set<() => void>();

  function read() {
    if (volatile) return snapshot;
    try {
      const raw = localStorage.getItem(key) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
      if (raw !== cached) {
        cached = raw;
        let value = initial;
        try {
          if (raw !== null) value = decode(JSON.parse(raw));
        } catch {
          // Malformed storage starts with the default value.
        }
        snapshot = { value, ready: true };
      }
    } catch {
      // Keep the current session usable when storage is unavailable.
    }
    return snapshot;
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === key || event.key === legacyKey) emit();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  }

  return {
    read,
    useValue: () => useSyncExternalStore(subscribe, read, () => server),
    save(value: T) {
      snapshot = { value, ready: true };
      try {
        const raw = JSON.stringify(value);
        localStorage.setItem(key, raw);
        cached = raw;
        volatile = false;
      } catch {
        volatile = true;
      }
      emit();
    },
  };
}
