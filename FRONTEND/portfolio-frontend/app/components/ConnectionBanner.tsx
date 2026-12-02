"use client";
import { useEffect, useState } from 'react';
import { WifiOff, Wifi, RotateCw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { checkConnection, onConnectionRestored, useConnection } from '../lib/connection';

/** Aviso fijo cuando se cae la conexión; se oculta solo cuando vuelve. */
export function ConnectionBanner() {
  const { t } = useLanguage();
  const { offline, checking } = useConnection();
  const [restored, setRestored] = useState(false);

  useEffect(
    () =>
      onConnectionRestored(() => {
        setRestored(true);
        setTimeout(() => setRestored(false), 3000);
      }),
    [],
  );

  if (!offline && !restored) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md"
    >
      {offline ? (
        <div className="flex items-center gap-3 p-4 rounded-xl shadow-2xl bg-gray-900 text-white border border-amber-500/60 dark:bg-gray-800">
          <WifiOff className="w-5 h-5 shrink-0 text-amber-400" />
          <div className="flex-1 text-sm">
            <p className="font-medium">{t('connection.lost')}</p>
            <p className="text-gray-300">{t('connection.auto')}</p>
          </div>
          <button
            type="button"
            onClick={() => void checkConnection()}
            disabled={checking}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white text-gray-900 text-sm font-medium hover:bg-gray-200 transition disabled:opacity-60"
          >
            <RotateCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            {t('connection.retry')}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 p-4 rounded-xl shadow-2xl bg-green-600 text-white">
          <Wifi className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{t('connection.restored')}</p>
        </div>
      )}
    </div>
  );
}
