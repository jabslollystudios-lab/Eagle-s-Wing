import { useMemo, useState } from 'react';
import { Check, Link2, Search, X } from 'lucide-react';
import { BUILTIN_MEDIA_ASSETS } from '../../context/CmsContext';
import { isSafeMediaUrl } from '../../firebase';

interface MediaPickerModalProps {
  open: boolean;
  title?: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}

export function MediaPickerModal({
  open,
  title = 'Select Media Asset',
  onSelect,
  onClose,
}: MediaPickerModalProps) {
  const [queryText, setQueryText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return BUILTIN_MEDIA_ASSETS;
    return BUILTIN_MEDIA_ASSETS.filter((path) => path.toLowerCase().includes(q));
  }, [queryText]);

  if (!open) return null;

  const handleUseExternal = () => {
    setUrlError(null);
    const trimmed = externalUrl.trim();
    if (!isSafeMediaUrl(trimmed)) {
      setUrlError('Enter a valid https:// image URL or /media/... path.');
      return;
    }
    onSelect(trimmed);
    setExternalUrl('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#181A18]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FBF9F5] border border-[#E4DFD3] w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E4DFD3] bg-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
              Media Library
            </p>
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#181A18]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media library"
            className="w-10 h-10 rounded-md border border-[#E4DFD3] flex items-center justify-center text-[#181A18] hover:bg-[#F2EFE7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* External URL & Search Bar */}
        <div className="p-4 border-b border-[#E4DFD3] bg-[#F2EFE7]/60 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Link2
                className="w-4 h-4 text-[#565B55] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => {
                  setExternalUrl(e.target.value);
                  if (urlError) setUrlError(null);
                }}
                placeholder="Or paste an external image URL (https://...)"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white focus:outline-2 focus:outline-[#145233]"
              />
            </div>
            <button
              type="button"
              onClick={handleUseExternal}
              className="px-4 py-2 bg-[#145233] hover:bg-[#0E3D25] text-white text-xs sm:text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              Use URL
            </button>
          </div>
          {urlError && <p className="text-xs text-red-700 font-medium">{urlError}</p>}

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#565B55] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter built-in Eagles Wings Network media (e.g., riverdale, nigeria, board, nicaragua)..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white focus:outline-2 focus:outline-[#145233]"
            />
          </div>
        </div>

        {/* Built-in Asset Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-xs text-[#565B55] mb-3 font-mono tabular-nums">
            Showing {filtered.length} of {BUILTIN_MEDIA_ASSETS.length} verified site assets
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {filtered.map((assetPath) => (
              <button
                key={assetPath}
                type="button"
                onClick={() => {
                  onSelect(assetPath);
                  onClose();
                }}
                className="group relative border border-[#E4DFD3] bg-white hover:border-[#145233] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#145233]"
              >
                <img
                  src={assetPath}
                  alt={assetPath.split('/').pop() || 'Media asset'}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square object-cover object-top"
                />
                <div className="px-2 py-1.5 bg-white border-t border-[#E4DFD3]">
                  <p className="text-[11px] font-mono text-[#3F433E] truncate">
                    {assetPath.split('/').pop()}
                  </p>
                </div>
                <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#145233] text-white hidden group-hover:flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
