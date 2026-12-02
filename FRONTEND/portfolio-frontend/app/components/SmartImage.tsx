"use client";
import { useCallback, useEffect, useRef, useState, ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';
import { onConnectionRestored, reportNetworkError } from '../lib/connection';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
  /** Clases del contenedor (el esqueleto ocupa el mismo espacio) */
  wrapperClassName?: string;
  /** Clases del esqueleto, p. ej. para redondear igual que la imagen */
  skeletonClassName?: string;
};

type Status = 'loading' | 'loaded' | 'error';

/**
 * <img> con esqueleto mientras carga. Si falla (p. ej. se cayó internet),
 * muestra un ícono y vuelve a intentar sola cuando regresa la conexión.
 */
export function SmartImage({ src, wrapperClassName = '', skeletonClassName = '', className = '', alt = '', onLoad, onError, ...rest }: Props) {
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  // La imagen pudo terminar antes de que React se hidratara: revisar su estado real
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
  }, [attempt]);

  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  useEffect(
    () =>
      onConnectionRestored(() => {
        if (statusRef.current !== 'error') return;
        setStatus('loading');
        setAttempt((a) => a + 1);
      }),
    [],
  );

  const handleError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      setStatus('error');
      reportNetworkError();
      onError?.(e);
    },
    [onError],
  );

  const currentSrc = attempt ? `${src}${src.includes('?') ? '&' : '?'}r=${attempt}` : src;

  return (
    <div className={`relative ${wrapperClassName}`}>
      {status !== 'loaded' && (
        <div
          data-skeleton
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center ${
            status === 'loading' ? 'animate-pulse bg-gray-200 dark:bg-gray-700' : 'bg-gray-100 dark:bg-gray-800'
          } ${skeletonClassName}`}
        >
          {status === 'error' && <ImageOff className="w-8 h-8 text-gray-400" />}
        </div>
      )}
      <img
        key={attempt}
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        onLoad={(e) => {
          setStatus('loaded');
          onLoad?.(e);
        }}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
        {...rest}
      />
    </div>
  );
}
