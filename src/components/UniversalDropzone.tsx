import { useRef, useState } from 'react';
import { Upload, QrCode, Clipboard, Sparkles, ArrowRight, X } from 'lucide-react';
import type { DroppedPayload, ToolDefinition } from '../types/tool';
import { TOOL_MAP } from '../data/tools';

interface UniversalDropzoneProps {
  onOpenToolWithPayload: (tool: ToolDefinition, payload: DroppedPayload) => void;
  onOpenQrScanner: () => void;
  externalInputRef?: React.RefObject<HTMLInputElement | null>;
}

function detectPayloadType(files: File[], text?: string): DroppedPayload['detectedType'] {
  if (files.length > 0) {
    const f = files[0];
    const name = f.name.toLowerCase();
    if (f.type === 'image/svg+xml' || name.endsWith('.svg')) return 'svg';
    if (f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif)$/.test(name)) return 'image';
    if (f.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (name.endsWith('.csv') || name.endsWith('.tsv')) return 'csv';
    if (name.endsWith('.json')) return 'json';
    if (name.endsWith('.zip')) return 'zip';
    if (f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac)$/.test(name)) return 'audio';
    if (f.type.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/.test(name)) return 'video';
    return 'unknown';
  }
  if (text) {
    const trimmed = text.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      return 'json';
    }
    if (trimmed.includes(',') && trimmed.includes('\n')) return 'csv';
    return 'text';
  }
  return 'unknown';
}

function getSuggestedToolIds(type: DroppedPayload['detectedType']): string[] {
  switch (type) {
    case 'image':
      return ['image-compress', 'image-convert', 'image-resize', 'image-filters', 'remove-background', 'images-to-pdf', 'qr-scanner'];
    case 'pdf':
      return ['pdf-merge', 'pdf-split', 'pdf-compress', 'pdf-to-images', 'pdf-to-text', 'pdf-watermark'];
    case 'csv':
      return ['csv-studio', 'csv-to-json', 'csv-to-sql', 'csv-delimiter'];
    case 'json':
      return ['json-studio', 'csv-to-json', 'yaml-json', 'diff-checker'];
    case 'zip':
      return ['zip-create', 'file-inspector'];
    case 'audio':
      return ['audio-studio', 'file-inspector'];
    case 'video':
      return ['video-frames', 'file-inspector'];
    case 'svg':
      return ['svg-tools', 'image-convert'];
    case 'text':
      return ['markdown-editor', 'text-analyzer', 'case-converter', 'hash-generator', 'base64-tool'];
    default:
      return ['encrypt-file', 'file-inspector', 'hash-generator', 'zip-create'];
  }
}

export function UniversalDropzone({
  onOpenToolWithPayload,
  onOpenQrScanner,
  externalInputRef,
}: UniversalDropzoneProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalInputRef ?? internalRef;
  const [dragActive, setDragActive] = useState(false);
  const [pending, setPending] = useState<DroppedPayload | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const detectedType = detectPayloadType(files);
    setPending({ files, detectedType });
  };

  const handlePasteClick = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setPending({ files: [], text, detectedType: detectPayloadType([], text) });
      }
    } catch {
      // Fallback: prompt user to press Ctrl+V
    }
  };

  const suggestedTools = pending
    ? getSuggestedToolIds(pending.detectedType)
        .map((id) => TOOL_MAP[id])
        .filter(Boolean)
    : [];

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`dropzone-glow rounded-2xl p-5 md:p-8 transition-all ${dragActive ? 'drag-active scale-[1.005]' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {!pending ? (
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mb-3.5 text-amber-400">
            <Upload className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-lg md:text-2xl tracking-tight">
            <span className="hidden md:inline">Drop any file here or press </span>
            <kbd className="hidden md:inline font-mono text-xs px-2 py-0.5 rounded-md surface-chip text-amber-400 align-middle">
              Ctrl+V
            </kbd>
            <span className="md:hidden">Tap to pick a file or scan QR — 100% offline</span>
          </h2>
          <p className="text-xs md:text-sm text-muted mt-1.5 max-w-lg">
            Smart Auto-Router detects Image, PDF, CSV, JSON, ZIP, Audio, Video &amp; SVG and opens the right local studio immediately.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={() => inputRef.current?.click()}
              className="btn-forge px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Pick File
            </button>
            <button
              onClick={onOpenQrScanner}
              className="px-4 py-2.5 rounded-xl glass-card hover:border-amber-400/50 text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-teal-400" />
              Camera QR
            </button>
            <button
              onClick={handlePasteClick}
              className="px-4 py-2.5 rounded-xl glass-card hover:border-amber-400/50 text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              <Clipboard className="w-4 h-4 text-rose-400" />
              Paste
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">
                  {pending.files.length > 0
                    ? `${pending.files.length} file${pending.files.length > 1 ? 's' : ''} ready: ${pending.files[0].name}`
                    : `Clipboard text detected (${pending.text?.length ?? 0} chars)`}
                </div>
                <div className="font-mono text-[11px] text-teal-400 uppercase">
                  Detected: {pending.detectedType} · Choose a local tool
                </div>
              </div>
            </div>
            <button
              onClick={() => setPending(null)}
              className="p-1.5 rounded-lg text-muted hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestedTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => {
                  onOpenToolWithPayload(tool, pending);
                  setPending(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{tool.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
