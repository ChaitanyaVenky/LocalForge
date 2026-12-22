import { useMemo, useRef, useState } from 'react';
import {
  Search,
  Upload,
  QrCode,
  Clipboard,
  ArrowUpRight,
  Star,
  X,
  Sparkles,
  ShieldCheck,
  Terminal,
  FileText,
  Image as ImageIcon,
  Monitor,
  Smartphone,
  Download,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { TOOLS, TOOL_MAP } from '../data/tools';
import type { CategoryId, DroppedPayload, ToolDefinition } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';

interface DashboardProps {
  onSelectCategory: (cat: CategoryId) => void;
  onSelectTool: (tool: ToolDefinition, payload?: DroppedPayload) => void;
  onToggleFavorite: (toolId: string) => void;
  onOpenSearch: () => void;
  favorites: string[];
  recentIds: string[];
  dropInputRef: React.RefObject<HTMLInputElement | null>;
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
      return ['image-compress', 'image-convert', 'image-resize', 'remove-background', 'images-to-pdf'];
    case 'pdf':
      return ['pdf-merge', 'pdf-split', 'pdf-compress', 'pdf-to-images', 'pdf-to-text'];
    case 'csv':
      return ['csv-studio', 'csv-to-json', 'csv-to-sql'];
    case 'json':
      return ['json-studio', 'csv-to-json', 'yaml-json'];
    case 'zip':
      return ['zip-create', 'file-inspector'];
    case 'audio':
      return ['audio-studio', 'file-inspector'];
    case 'video':
      return ['video-frames', 'file-inspector'];
    case 'svg':
      return ['svg-tools', 'image-convert'];
    case 'text':
      return ['markdown-editor', 'text-analyzer', 'case-converter', 'hash-generator'];
    default:
      return ['encrypt-file', 'file-inspector', 'hash-generator', 'zip-create'];
  }
}

export function Dashboard({
  onSelectCategory,
  onSelectTool,
  onToggleFavorite,
  favorites,
  recentIds,
  dropInputRef,
}: DashboardProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [pending, setPending] = useState<DroppedPayload | null>(null);
  const internalRef = useRef<HTMLInputElement>(null);
  const fileRef = dropInputRef ?? internalRef;

  const recentTools = recentIds.map((id) => TOOL_MAP[id]).filter(Boolean).slice(0, 5);

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 12);
  }, [query]);

  const deckTools = useMemo(() => {
    if (selectedCategory === 'all') return TOOLS;
    return TOOLS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setPending({ files, detectedType: detectPayloadType(files) });
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setPending({ files: [], text, detectedType: detectPayloadType([], text) });
    } catch {
      // Clipboard blocked
    }
  };

  const suggestedTools = pending
    ? getSuggestedToolIds(pending.detectedType)
        .map((id) => TOOL_MAP[id])
        .filter(Boolean)
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 md:pt-12 pb-32 md:pb-20 space-y-10 md:space-y-12">
      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Editorial Hero + Integrated Raycast-Style Spotlight Hub */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full surface-chip text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{TOOLS.length} Offline Tools · Zero Uploads · Zero API Keys</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-tight leading-[1.08]">
          Everything local.{' '}
          <span className="font-editorial italic font-normal whitespace-nowrap bg-gradient-to-r from-indigo-400 via-emerald-300 to-rose-300 bg-clip-text text-transparent pr-1">
            Zero cloud.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-muted max-w-xl mx-auto leading-relaxed">
          One spatial workspace for Images, PDFs, Code, Data, Audio, Video, and AES-256 encryption — running strictly in your device memory.
        </p>

        {/* Spotlight Command & File Hub */}
        <div className="spotlight-shell rounded-3xl p-2.5 text-left">
          <div className="flex items-center gap-3 px-3 py-2">
            <Search className="w-5 h-5 text-indigo-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchMatches[0]) {
                  onSelectTool(searchMatches[0]);
                }
              }}
              placeholder="Search any tool — compress image, merge pdf, format json, aes, qr..."
              className="flex-1 bg-transparent text-sm sm:text-base outline-none placeholder:text-[var(--text-muted)]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1.5 rounded-full surface-chip hover:border-indigo-400/50 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Instant Live Matches */}
          {query.trim().length > 0 && (
            <div className="border-t pt-2.5 mt-1 px-1.5 pb-1.5 space-y-1" style={{ borderColor: 'var(--border-subtle)' }}>
              {searchMatches.length === 0 ? (
                <div className="py-5 text-center text-xs text-muted">
                  No tool matched &ldquo;{query}&rdquo;. Try <span className="font-mono text-indigo-400">pdf</span>, <span className="font-mono text-indigo-400">image</span>, or <span className="font-mono text-indigo-400">zip</span>.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto">
                  {searchMatches.map((tool) => {
                    const cat = CATEGORY_MAP[tool.category];
                    return (
                      <button
                        key={tool.id}
                        onClick={() => onSelectTool(tool)}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl hover:bg-indigo-500/12 text-left transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${cat.bgTint} ${cat.accent}`}>
                            <CategoryIcon category={tool.category} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{tool.name}</div>
                            <div className="text-[11px] text-muted truncate">{tool.description}</div>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-indigo-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Pending Dropped File Smart Suggestions */}
          {pending && (
            <div className="border-t pt-3 mt-1 px-3 pb-2 space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold">
                    {pending.files.length > 0 ? pending.files[0].name : 'Clipboard text ready'}
                  </span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                    {pending.detectedType}
                  </span>
                </div>
                <button onClick={() => setPending(null)} className="text-muted hover:text-[var(--text-primary)] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestedTools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      onSelectTool(tool, pending);
                      setPending(null);
                    }}
                    className="btn-prism px-3 py-1.5 rounded-full text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>{tool.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Integrated Action Dock Strip */}
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 mt-1 px-1.5 sm:px-2 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => fileRef.current?.click()}
                className="btn-prism px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Pick File</span>
              </button>
              <button
                onClick={() => onSelectTool(TOOL_MAP['qr-scanner'])}
                className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-full surface-chip hover:border-indigo-400/50 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Scan QR</span>
              </button>
              <button
                onClick={handlePaste}
                className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-full surface-chip hover:border-indigo-400/50 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Clipboard className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate">Paste</span>
              </button>
            </div>
            <span className="hidden sm:inline font-mono text-[11px] text-muted pr-1">
              Drag any file onto window
            </span>
          </div>
        </div>
      </section>

      {/* Asymmetric 2026 Bento Showcase */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Large Feature Bento: Image & Media Studio (7 cols) */}
        <div className="md:col-span-7 liquid-glass rounded-3xl p-6 flex flex-col justify-between gap-6 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4 relative">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-indigo-400">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Visual &amp; Media Forge</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                Images, Audio &amp; Video — instant in RAM
              </h2>
              <p className="text-xs sm:text-sm text-muted max-w-md">
                Compress, strip EXIF, remove backgrounds, frame screenshots, trim audio, or extract 4K video frames without uploading a single byte.
              </p>
            </div>
            <button
              onClick={() => onSelectCategory('images')}
              className="w-10 h-10 rounded-full surface-chip hover:border-indigo-400/50 flex items-center justify-center shrink-0 cursor-pointer"
              title="Open Images Studio"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 relative">
            {['image-compress', 'image-convert', 'remove-background', 'screenshot-studio', 'audio-studio', 'video-frames'].map((id) => {
              const t = TOOL_MAP[id];
              if (!t) return null;
              return (
                <button
                  key={id}
                  onClick={() => onSelectTool(t)}
                  className="px-3.5 py-2 rounded-2xl surface-chip hover:border-indigo-400/60 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>{t.name}</span>
                  <ArrowUpRight className="w-3 h-3 text-indigo-400" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Stack: PDF Vault + Dev/Crypto Console (5 cols) */}
        <div className="md:col-span-5 grid grid-rows-2 gap-4">
          {/* PDF Vault */}
          <div className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-rose-500/15 blur-2xl pointer-events-none" />
            <div className="flex items-start justify-between gap-3 relative">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-rose-400">
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF Vault · 11 Tools</span>
                </div>
                <h3 className="font-display font-bold text-xl mt-1">Private Document Suite</h3>
              </div>
              <button
                onClick={() => onSelectCategory('pdf')}
                className="w-9 h-9 rounded-full surface-chip hover:border-rose-400/50 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 relative">
              {['pdf-merge', 'pdf-split', 'pdf-compress', 'images-to-pdf'].map((id) => {
                const t = TOOL_MAP[id];
                if (!t) return null;
                return (
                  <button
                    key={id}
                    onClick={() => onSelectTool(t)}
                    className="px-3 py-1.5 rounded-full surface-chip hover:border-rose-400/50 text-xs font-medium cursor-pointer"
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dev & Security Console */}
          <div className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />
            <div className="flex items-start justify-between gap-3 relative">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Dev &amp; AES-256 Crypto</span>
                </div>
                <h3 className="font-display font-bold text-xl mt-1">Zero-Trust Workbench</h3>
              </div>
              <button
                onClick={() => onSelectCategory('developer')}
                className="w-9 h-9 rounded-full surface-chip hover:border-emerald-400/50 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 relative">
              {['json-studio', 'regex-tester', 'encrypt-file', 'hash-generator'].map((id) => {
                const t = TOOL_MAP[id];
                if (!t) return null;
                return (
                  <button
                    key={id}
                    onClick={() => onSelectTool(t)}
                    className="px-3 py-1.5 rounded-full surface-chip hover:border-emerald-400/50 font-mono text-[11px] font-medium cursor-pointer"
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Recently Used Strip */}
      {recentTools.length > 0 && (
        <section className="space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Jump Back In
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {recentTools.map((tool) => {
              const cat = CATEGORY_MAP[tool.category];
              return (
                <button
                  key={tool.id}
                  onClick={() => onSelectTool(tool)}
                  className="liquid-glass glass-card-interactive shrink-0 px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <CategoryIcon category={tool.category} className={`w-3.5 h-3.5 ${cat.accent}`} />
                  <span>{tool.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Category Ribbon + Full Tool Deck */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
              All Local Studios
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Filter by category or launch any of the {TOOLS.length} built-in utilities directly.
            </p>
          </div>
          <span className="font-mono text-xs text-muted">
            Showing {deckTools.length} of {TOOLS.length}
          </span>
        </div>

        {/* Category Pill Ribbon */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === 'all' ? 'btn-prism' : 'surface-chip hover:border-indigo-400/40'
            }`}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  active ? 'btn-prism' : 'surface-chip hover:border-indigo-400/40'
                }`}
              >
                <CategoryIcon category={cat.id} className={`w-3.5 h-3.5 ${active ? 'text-white' : cat.accent}`} />
                <span>{cat.name}</span>
                <span className={`font-mono text-[10px] ${active ? 'text-white/80' : 'text-muted'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {/* High-Craft Tool Deck */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {deckTools.map((tool) => {
            const cat = CATEGORY_MAP[tool.category];
            const isFav = favorites.includes(tool.id);
            return (
              <div
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTool(tool);
                  }
                }}
                className="liquid-glass glass-card-interactive rounded-2xl p-4 text-left flex flex-col justify-between gap-3.5 cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.bgTint} ${cat.accent}`}>
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-[15px] truncate group-hover:text-indigo-400 transition-colors">
                        {tool.name}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        {cat.name}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(tool.id);
                    }}
                    aria-label={isFav ? 'Remove from saved' : 'Save tool'}
                    className="p-1.5 rounded-full hover:bg-white/10 text-muted hover:text-amber-400 transition-colors cursor-pointer shrink-0"
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>

                <p className="text-xs text-muted leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
      {/* Download Native Apps Section (Windows EXE & Android APK) */}
      <section className="liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="space-y-2 relative max-w-xl">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            <Download className="w-3.5 h-3.5" />
            <span>Native Offline Apps · Free &amp; Open</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
            Take PrismKit offline on Windows &amp; Android
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Install the native Windows desktop app (with built-in network firewall) or Android APK to run all {TOOLS.length} tools anywhere with zero internet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative shrink-0 w-full lg:w-auto">
          <a
            href="https://github.com/ChaitanyaVenky/LocalForge/releases/download/v2.2.0/PrismKit-Setup-2.2.0.exe"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-prism flex-1 sm:flex-none px-5 py-3 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2.5"
          >
            <Monitor className="w-4 h-4 shrink-0" />
            <span>Download Windows (.exe)</span>
          </a>
          <a
            href="https://github.com/ChaitanyaVenky/LocalForge/releases/download/v2.2.0/PrismKit-v2.2.0-Android.apk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-5 py-3 rounded-2xl surface-chip hover:border-emerald-400/50 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
          >
            <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Download Android (.apk)</span>
          </a>
        </div>
      </section>
    </div>
  );
}
