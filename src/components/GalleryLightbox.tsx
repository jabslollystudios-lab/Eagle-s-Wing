import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { isSafeMediaUrl } from '../firebase';

interface GalleryLightboxProps {
  images: string[];
  title: string;
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function GalleryLightbox({
  images,
  title,
  activeIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const safeImages = images.filter(isSafeMediaUrl);
  const safeIdx = safeImages.length > 0 ? Math.min(Math.max(activeIndex, 0), safeImages.length - 1) : 0;

  useEffect(() => {
    if (!safeImages.length) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((safeIdx - 1 + safeImages.length) % safeImages.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((safeIdx + 1) % safeImages.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [safeIdx, safeImages.length, onChangeIndex, onClose]);

  if (!safeImages.length) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
      className="fixed inset-0 z-50 bg-[#181A18]/90 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
    >
      <div className="flex items-center justify-between text-white max-w-[1100px] w-full mx-auto">
        <div>
          <p className="font-serif text-lg font-medium">{title}</p>
          <p className="text-xs text-white/70 font-mono tabular-nums">
            Photo {safeIdx + 1} of {safeImages.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="w-11 h-11 rounded-md border border-white/20 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center my-4 max-w-[1100px] w-full mx-auto relative">
        {safeImages.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIdx - 1 + safeImages.length) % safeImages.length)}
            aria-label="Previous photo"
            className="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-md bg-black/60 border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <img
          src={safeImages[safeIdx]}
          alt={`${title} — photograph ${safeIdx + 1}`}
          referrerPolicy="no-referrer"
          className="max-h-[72vh] max-w-full object-contain rounded-sm border border-white/15 bg-black/40"
        />

        {safeImages.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIdx + 1) % safeImages.length)}
            aria-label="Next photo"
            className="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-md bg-black/60 border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`Select photo ${idx + 1}`}
              className={`w-14 h-14 rounded-sm overflow-hidden border transition-opacity shrink-0 cursor-pointer ${
                idx === safeIdx
                  ? 'border-white opacity-100'
                  : 'border-white/20 opacity-55 hover:opacity-85'
              }`}
            >
              <img
                src={img}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
