import { useState } from 'react';
import { Beef } from 'lucide-react';

interface MeatCardImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function MeatCardImage({ src, alt, className = '' }: MeatCardImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-stone-900 via-red-950 to-stone-900 flex flex-col items-center justify-center p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Beef className="w-10 h-10 text-red-400 mb-2" />
        <span className="text-xs font-semibold text-stone-200 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
