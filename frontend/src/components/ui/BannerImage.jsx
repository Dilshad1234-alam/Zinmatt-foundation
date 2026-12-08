import React, { useState, useEffect, useRef } from 'react';

/**
 * Eager-loaded hero/banner image component that prevents layout shift,
 * avoids stock fallback image flashes while CMS data loads, and fades in smoothly.
 */
export default function BannerImage({
  src,
  alt = '',
  fallbackSrc = '',
  isLoading = false,
  skeletonClassName = 'bg-[#FFF0E8]',
  className = 'w-full h-full object-cover object-center',
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(() => (isLoading ? '' : src || fallbackSrc || ''));
  const imgRef = useRef(null);

  useEffect(() => {
    if (isLoading) {
      setIsLoaded(false);
      return;
    }
    const nextSrc = src || fallbackSrc || '';
    setImgSrc((prev) => {
      if (prev !== nextSrc) {
        setIsLoaded(false);
      }
      return nextSrc;
    });
  }, [src, fallbackSrc, isLoading]);

  useEffect(() => {
    const el = imgRef.current;
    if (!isLoading && el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [imgSrc, isLoading]);

  return (
    <>
      {(isLoading || !isLoaded) && (
        <div
          className={`absolute inset-0 animate-pulse pointer-events-none ${skeletonClassName}`}
          aria-hidden="true"
        />
      )}
      {!isLoading && imgSrc && (
        <img
          ref={imgRef}
          src={imgSrc}
          alt={alt}
          loading="eager"
          decoding="sync"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            if (fallbackSrc && imgSrc !== fallbackSrc) {
              setImgSrc(fallbackSrc);
            } else {
              setIsLoaded(true);
            }
          }}
          className={`${className} transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </>
  );
}
