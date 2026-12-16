import React, { useEffect, useState } from 'react';
import { getCachedImageUrl, isIdbImageRef, resolveImageUrl } from '../utils/imageStore';

// IndexedDB (idb://) va oddiy rasm havolalarini birdek ko'rsatuvchi rasm komponenti
export default function StoredImage({ src, fallback = '', alt = '', onError, ...rest }) {
  const [resolvedSrc, setResolvedSrc] = useState(() => {
    if (!src) return fallback;
    return isIdbImageRef(src) ? getCachedImageUrl(src) || fallback : src;
  });

  useEffect(() => {
    let active = true;

    if (!src) {
      setResolvedSrc(fallback);
      return undefined;
    }

    if (!isIdbImageRef(src)) {
      setResolvedSrc(src);
      return undefined;
    }

    const cached = getCachedImageUrl(src);
    if (cached) {
      setResolvedSrc(cached);
      return undefined;
    }

    setResolvedSrc(fallback);
    resolveImageUrl(src).then((url) => {
      if (!active) return;
      setResolvedSrc(url || fallback);
    });

    return () => {
      active = false;
    };
  }, [src, fallback]);

  if (!resolvedSrc) return null;

  return (
    <img
      {...rest}
      src={resolvedSrc}
      alt={alt}
      onError={(e) => {
        if (fallback && e.currentTarget.src !== fallback) {
          e.currentTarget.src = fallback;
        }
        if (onError) onError(e);
      }}
    />
  );
}
