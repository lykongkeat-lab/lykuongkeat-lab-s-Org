import React, { useState, useEffect } from 'react';

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'LK';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AuthorAvatar({
  src,
  alt = 'Author',
  loading = false,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  priority = false,
  referrerPolicy = 'no-referrer',
  fallback = null,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const normalizedSrc = typeof src === 'string' && src.trim() ? src.trim() : '';
  const hasError = Boolean(normalizedSrc && failedSrc === normalizedSrc);
  const isLoaded = Boolean(normalizedSrc && loadedSrc === normalizedSrc);

  useEffect(() => {
    if (!normalizedSrc) {
      setFailedSrc(null);
      setLoadedSrc(null);
    }
  }, [normalizedSrc]);

  // If we have a valid avatar URL and it hasn't errored, render the image cleanly.
  if (normalizedSrc && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-slate-200/70 dark:bg-neutral-800 ${className}`}>
        {!isLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse bg-slate-200 dark:bg-neutral-800"
          />
        )}
        <img
          src={normalizedSrc}
          alt={alt}
          referrerPolicy={referrerPolicy}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoadedSrc(normalizedSrc)}
          onError={() => setFailedSrc(normalizedSrc)}
          className={`${imgClassName} transition-opacity duration-200 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  // While settings are still loading for the very first time (no cached URL yet),
  // show a neutral skeleton block instead of flashing a third-party placeholder photo.
  if (loading && !fallback) {
    return (
      <div
        aria-label={alt}
        className={`animate-pulse bg-slate-200 dark:bg-neutral-800 ${className}`}
      />
    );
  }

  if (fallback) {
    return fallback;
  }

  // Fallback when no avatar URL is configured or the image failed to load.
  return (
    <div
      aria-label={alt}
      className={`flex items-center justify-center bg-gradient-to-br from-[#061946] via-[#0d47e1] to-[#2bb8d6] font-bold text-white select-none ${className}`}
    >
      <span className="text-sm sm:text-base tracking-wide">{getInitials(alt)}</span>
    </div>
  );
}
