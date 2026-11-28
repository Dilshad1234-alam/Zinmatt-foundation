import React, { useState, useEffect } from 'react';

/**
 * SmoothImage Component
 * Eliminates image flicker, flash, and layout shift during load, refresh, and tab switching.
 * Features:
 * - Fixed container aspect ratio / dimensions with subtle warm skeleton placeholder (bg-[#FFF9F5])
 * - Smooth opacity transition without re-triggering entrance animations on re-renders
 * - Immediate display if already cached in browser (img.complete)
 * - Safe fallback handling with infinite loop guard
 * - decoding="async" for off-thread paint
 */
export default function SmoothImage({
  src,
  alt = '',
  className = '',
  containerClassName = '',
  fallbackSrc,
  aspectRatio = '',
  priority = false,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [displaySrc, setDisplaySrc] = useState(src);

  useEffect(() => {
    setDisplaySrc(src);
    setHasError(false);

    if (src) {
      // Check if image is already cached/complete in memory
      const testImg = new Image();
      testImg.src = src;
      if (testImg.complete && testImg.naturalWidth > 0) {
        setIsLoaded(true);
      } else {
        setIsLoaded(false);
      }
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const handleError = () => {
    if (!hasError && fallbackSrc && displaySrc !== fallbackSrc) {
      setHasError(true);
      setDisplaySrc(fallbackSrc);
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#FFF9F5] ${aspectRatio} ${containerClassName}`}
    >
      {/* Warm subtle skeleton while image is resolving */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF9F5] via-[#FFF0E8] to-[#FFF9F5] animate-pulse pointer-events-none z-0" />
      )}

      {displaySrc && (
        <img
          src={displaySrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          {...props}
        />
      )}
    </div>
  );
}
