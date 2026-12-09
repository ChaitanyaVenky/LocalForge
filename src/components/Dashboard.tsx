import { Search, Star, ArrowRight, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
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
  const quickTools = QUICK_TOOL_IDS.map((id) => TOOL_MAP[id]).filter(Boolean);
  const recentTools = recentIds.map((id) => TOOL_MAP[id]).filter(Boolean).slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-7 pb-28 md:pb-12">
      {/* Mobile Search Bar */}
      <button
        onClick={onOpenSearch}
        className="sm:hidden w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl recessed-input text-sm text-slate-400"
      >
        <span className="flex items-center gap-2.5">
          <Search className="w-4 h-4 text-sky-400" />
          <span>Search {TOOLS.length} local tools...</span>
        </span>
        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/[0.06]">⌘K</kbd>
      </button>

      {/* Hero Section (Desktop prominent, compact on mobile) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-4xl tracking-tight leading-tight">
            Forge anything.{' '}
            <span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              Right on your device.
            </span>
          </h1>
          <p className="text-sm md:text-base text-slate-400 mt-1.5">
            Zero-latency, privacy-first utilities for Web, Windows & Android. No uploads, no API keys, no tracking.
          </p>
        </div>
        <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card font-mono text-xs text-slate-300 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          {TOOLS.length} LOCAL TOOLS READY
        </div>
      </div>

      {/* Smart Universal Dropzone */}
      <UniversalDropzone
        externalInputRef={dropInputRef}
        onOpenToolWithPayload={(tool, payload) => onSelectTool(tool, payload)}
        onOpenQrScanner={() => onSelectTool(TOOL_MAP['qr-scanner'])}
      />

      {/* Quick Action Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {quickTools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onSelectTool(tool)}
            className="glass-card glass-card-interactive shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer"
          >
            <CategoryIcon category={tool.category} className="w-3.5 h-3.5 text-sky-400" />
            <span>{tool.name}</span>
          </button>
        ))}
      </div>

      {/* Recent Tools (if any) */}
      {recentTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base md:text-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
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
                <div className="font-mono text-[10px] text-slate-400 uppercase mt-1">{tool.category}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 12-Category Bento Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-lg md:text-xl">Tool Categories</h2>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            12 MODULES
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
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cat.bgTint} ${cat.borderTint} ${cat.accent}`}
                  >
                    <CategoryIcon category={cat.id} className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-slate-400">
                    {count} {count === 1 ? 'tool' : 'tools'}
                  </span>
                </div>
                <div>
                  <div className="font-display font-semibold text-base flex items-center justify-between">
                    <span>{cat.name}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="hidden md:block text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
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
          <h2 className="font-display font-semibold text-lg md:text-xl">Popular Local Tools</h2>
          <span className="font-mono text-[11px] text-emerald-400">ZERO API KEYS</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TOOLS.filter((t) => t.featured).map((tool) => {
            const isFav = favorites.includes(tool.id);
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="glass-card glass-card-interactive rounded-xl p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-sm truncate">{tool.name}</span>
                    {isFav && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tool.description}</p>
                </div>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-white/[0.04] text-slate-400 shrink-0">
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
