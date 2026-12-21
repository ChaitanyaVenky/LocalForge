import { useMemo, useState } from 'react';
import { Search, Star, ArrowRight, Sparkles, X, Flame } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { TOOLS, TOOL_MAP } from '../data/tools';
import type { CategoryId, DroppedPayload, ToolDefinition } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';
import { UniversalDropzone } from './UniversalDropzone';

interface DashboardProps {
  onSelectCategory: (cat: CategoryId) => void;
  onSelectTool: (tool: ToolDefinition, payload?: DroppedPayload) => void;
  onOpenSearch: () => void;
  favorites: string[];
  recentIds: string[];
  dropInputRef: React.RefObject<HTMLInputElement | null>;
}

const QUICK_TOOL_IDS = [
  'image-compress',
  'pdf-merge',
  'json-studio',
  'encrypt-file',
  'qr-scanner',
  'regex-tester',
];

export function Dashboard({
  onSelectCategory,
  onSelectTool,
  onOpenSearch,
  favorites,
  recentIds,
  dropInputRef,
}: DashboardProps) {
  const [locatorQuery, setLocatorQuery] = useState('');
  const quickTools = QUICK_TOOL_IDS.map((id) => TOOL_MAP[id]).filter(Boolean);
  const recentTools = recentIds.map((id) => TOOL_MAP[id]).filter(Boolean).slice(0, 6);

  const locatorMatches = useMemo(() => {
    const q = locatorQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 12);
  }, [locatorQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-9 space-y-7 pb-28 md:pb-14">
      {/* Hero Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-chip font-mono text-[11px] tracking-wide uppercase">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Atelier Offline Utility Suite · Zero Cloud</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight leading-[1.08]">
            Forge anything.{' '}
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-teal-400 bg-clip-text text-transparent">
              Right on your device.
            </span>
          </h1>
          <p className="text-sm md:text-base text-muted max-w-2xl leading-relaxed">
            {TOOLS.length} instant, privacy-first tools for Web, Windows &amp; Android. No uploads, no AI API keys, no accounts — everything runs in your local memory.
          </p>
        </div>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl glass-card font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="font-semibold">{TOOLS.length}</span>
            <span className="text-muted">LOCAL TOOLS</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl glass-card font-mono text-xs">
            <span className="font-semibold text-amber-400">12</span>
            <span className="text-muted">STUDIOS</span>
          </div>
        </div>
      </div>

      {/* Instant Smart Locator */}
      <section className="space-y-3">
        <div className="glass-card rounded-2xl p-2 flex items-center gap-2.5 shadow-lg shadow-amber-500/5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0 text-amber-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={locatorQuery}
            onChange={(e) => setLocatorQuery(e.target.value)}
            placeholder={`Instant Tool Locator — type "pdf", "compress", "aes", "qr", "json", "audio"...`}
            className="flex-1 bg-transparent text-sm md:text-base outline-none placeholder:text-[var(--text-muted)]"
          />
          {locatorQuery ? (
            <button
              onClick={() => setLocatorQuery('')}
              aria-label="Clear search"
              className="p-2 rounded-xl surface-chip hover:border-amber-400/40 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onOpenSearch}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl surface-chip font-mono text-[11px] hover:border-amber-400/40 cursor-pointer"
            >
              <span>Ctrl+K</span>
            </button>
          )}
        </div>

        {/* Live Locator Results */}
        {locatorQuery.trim().length > 0 && (
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-muted">
              <span>
                MATCHES FOR &ldquo;{locatorQuery.trim().toUpperCase()}&rdquo; ({locatorMatches.length})
              </span>
              <button
                onClick={() => setLocatorQuery('')}
                className="text-amber-400 hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>
            {locatorMatches.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted">
                No local tool matched &ldquo;{locatorQuery}&rdquo;. Try keywords like <span className="font-mono text-amber-400">pdf</span>, <span className="font-mono text-amber-400">image</span>, <span className="font-mono text-amber-400">zip</span>, or <span className="font-mono text-amber-400">hash</span>.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {locatorMatches.map((tool) => {
                  const cat = CATEGORY_MAP[tool.category];
                  return (
                    <button
                      key={tool.id}
                      onClick={() => onSelectTool(tool)}
                      className="glass-card glass-card-interactive rounded-xl p-3.5 text-left flex items-start gap-3 cursor-pointer"
                    >
                      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${cat.bgTint} ${cat.borderTint} ${cat.accent}`}>
                        <CategoryIcon category={tool.category} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-sm truncate">{tool.name}</div>
                        <div className="text-xs text-muted line-clamp-1 mt-0.5">{tool.description}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Quick Action Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {quickTools.map((tool) => {
            const cat = CATEGORY_MAP[tool.category];
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="glass-card glass-card-interactive shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <CategoryIcon category={tool.category} className={`w-3.5 h-3.5 ${cat.accent}`} />
                <span>{tool.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Smart Universal Dropzone */}
      <UniversalDropzone
        externalInputRef={dropInputRef}
        onOpenToolWithPayload={(tool, payload) => onSelectTool(tool, payload)}
        onOpenQrScanner={() => onSelectTool(TOOL_MAP['qr-scanner'])}
      />

      {/* Recent Tools (if any) */}
      {recentTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Recently Used
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {recentTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="glass-card glass-card-interactive p-3 rounded-xl text-left cursor-pointer"
              >
                <div className="text-xs font-semibold truncate">{tool.name}</div>
                <div className="font-mono text-[10px] text-amber-400 uppercase mt-1">{tool.category}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 12-Category Bento Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl md:text-2xl tracking-tight">Explore 12 Studios</h2>
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            100% OFFLINE MODULES
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className="glass-card glass-card-interactive rounded-2xl p-4 md:p-5 text-left flex flex-col justify-between gap-4 group cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center ${cat.bgTint} ${cat.borderTint} ${cat.accent}`}
                  >
                    <CategoryIcon category={cat.id} className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full surface-chip">
                    {count} {count === 1 ? 'tool' : 'tools'}
                  </span>
                </div>
                <div>
                  <div className="font-display font-bold text-base md:text-lg flex items-center justify-between">
                    <span>{cat.name}</span>
                    <ArrowRight className="w-4 h-4 text-muted group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="hidden md:block text-xs text-muted mt-1 line-clamp-2 leading-relaxed">
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Tools Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl md:text-2xl tracking-tight">Popular Local Tools</h2>
          <span className="font-mono text-[11px] text-teal-400">ZERO API KEYS</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TOOLS.filter((t) => t.featured).map((tool) => {
            const isFav = favorites.includes(tool.id);
            const cat = CATEGORY_MAP[tool.category];
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="glass-card glass-card-interactive rounded-xl p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm truncate">{tool.name}</span>
                    {isFav && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-muted mt-1 line-clamp-2">{tool.description}</p>
                </div>
                <span className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded-md shrink-0 ${cat.bgTint} ${cat.accent}`}>
                  {tool.category}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
