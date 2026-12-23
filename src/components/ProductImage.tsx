import {useState} from 'react';
import {Leaf} from 'lucide-react';
import {IMAGE_MAP} from '../data/images';
import {ImageKey} from '../types';

interface ProductImageProps {
  imageKey: ImageKey;
  imageUrl?: string;
  focus?: string;
  zoom?: number;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export default function ProductImage({
  imageKey,
  imageUrl,
  focus = '50% 50%',
  zoom = 1,
  alt,
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const src = imageUrl && imageUrl.trim().length > 0 ? imageUrl : IMAGE_MAP[imageKey] ?? IMAGE_MAP.hero;

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF3EE] to-[#F7F4EC] text-[#1B6B44] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 opacity-70 mb-1.5" strokeWidth={1.6} />
        <span className="text-xs font-medium text-[#58695E] line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F4F2EC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        style={{
          objectPosition: focus,
          transform: zoom > 1 ? `scale(${zoom})` : undefined,
          transformOrigin: focus,
        }}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
