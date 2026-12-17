import { useState } from 'react';
import { Factory } from 'lucide-react';
import { sanitizeSafeUrl } from '../services/firestoreService';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeSafeUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#123324] to-[#1A4732] text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Factory className="w-8 h-8 mb-2 text-[#4ADE80]" />
        <span className="text-xs font-medium tracking-wide text-white/80">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
