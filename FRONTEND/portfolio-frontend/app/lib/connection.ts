"use client";
import { useSyncExternalStore } from 'react';

/**
 * Estado de conexión compartido por toda la página.
 *
 * `navigator.onLine` no basta: puede seguir en `true` cuando la red se cae a medias.
 * Por eso, cuando algo falla por red (una imagen, el formulario) se llama a
 * `reportNetworkError()`, que comprueba de verdad contra el propio servidor y,
 * si no responde, marca la página como sin conexión y sigue probando sola
 * hasta que vuelva. Al volver se emite `CONNECTION_RESTORED`.
 */

export const CONNECTION_RESTORED = 'connection-restored';

type State = { offline: boolean; checking: boolean };

const POLL_MS = 5000;
const PING_TIMEOUT_MS = 5000;

let state: State = { offline: false, checking: false };
const listeners = new Set<() => void>();
let pollTimer: ReturnType<typeof setTimeout> | null = null;
let inFlight: Promise<boolean> | null = null;
let started = false;

function setState(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

async function ping(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), PING_TIMEOUT_MS);
  try {
    // HEAD al propio sitio: liviano y permitido por la CSP (connect-src 'self')
    const res = await fetch(`/?ping=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: ctrl.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function schedulePoll() {
  if (pollTimer) clearTimeout(pollTimer);
  pollTimer = setTimeout(() => void checkConnection(), POLL_MS);
}

/** Comprueba la conexión ahora. Devuelve `true` si hay conexión. */
export function checkConnection(): Promise<boolean> {
  if (inFlight) return inFlight;
  setState({ checking: true });
  inFlight = ping().then((ok) => {
    inFlight = null;
    const wasOffline = state.offline;
    setState({ checking: false, offline: !ok });
    if (ok) {
      if (pollTimer) clearTimeout(pollTimer);
      pollTimer = null;
      if (wasOffline) window.dispatchEvent(new Event(CONNECTION_RESTORED));
    } else {
      schedulePoll();
    }
    return ok;
  });
  return inFlight;
}

/** Algo falló por red: verificar y, si de verdad no hay conexión, avisar y reintentar solo. */
export function reportNetworkError() {
  if (!state.offline) void checkConnection();
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener('offline', () => {
    setState({ offline: true });
    schedulePoll();
  });
  window.addEventListener('online', () => void checkConnection());
  if (!navigator.onLine) {
    setState({ offline: true });
    schedulePoll();
  }
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const serverState: State = { offline: false, checking: false };

export function useConnection(): State {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}

/** Ejecuta `fn` cada vez que vuelve la conexión. */
export function onConnectionRestored(fn: () => void) {
  window.addEventListener(CONNECTION_RESTORED, fn);
  return () => window.removeEventListener(CONNECTION_RESTORED, fn);
}
