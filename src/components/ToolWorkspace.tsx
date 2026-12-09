import { Suspense, lazy } from 'react';
import { ArrowLeft, Star, ShieldCheck, Loader2 } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import type { DroppedPayload, ToolDefinition } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';

const ImageEngine = lazy(() => import('../engines/ImageEngine').then((m) => ({ default: m.ImageEngine })));
const PdfEngine = lazy(() => import('../engines/PdfEngine').then((m) => ({ default: m.PdfEngine })));
const DeveloperEngine = lazy(() => import('../engines/DeveloperEngine').then((m) => ({ default: m.DeveloperEngine })));
const DataEngine = lazy(() => import('../engines/DataEngine').then((m) => ({ default: m.DataEngine })));
const TextEngine = lazy(() => import('../engines/TextEngine').then((m) => ({ default: m.TextEngine })));
const DesignEngine = lazy(() => import('../engines/DesignEngine').then((m) => ({ default: m.DesignEngine })));
const SecurityEngine = lazy(() => import('../engines/SecurityEngine').then((m) => ({ default: m.SecurityEngine })));
const FileEngine = lazy(() => import('../engines/FileEngine').then((m) => ({ default: m.FileEngine })));
const UtilityEngine = lazy(() => import('../engines/UtilityEngine').then((m) => ({ default: m.UtilityEngine })));
const MediaEngine = lazy(() => import('../engines/MediaEngine').then((m) => ({ default: m.MediaEngine })));

interface ToolWorkspaceProps {
  tool: ToolDefinition;
  initialPayload: DroppedPayload | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
}

export function ToolWorkspace({
  tool,
  initialPayload,
  isFavorite,
  onToggleFavorite,
  onBack,
}: ToolWorkspaceProps) {
  const cat = CATEGORY_MAP[tool.category];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 pb-28 md:pb-12 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {cat.name}
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cat.bgTint} ${cat.borderTint} ${cat.accent}`}>
              <CategoryIcon category={tool.category} className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl md:text-2xl tracking-tight">{tool.name}</h1>
              <p className="text-xs md:text-sm text-slate-400">{tool.description}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleFavorite}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
              isFavorite
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                : 'glass-card text-slate-300 hover:border-sky-400/40'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            {isFavorite ? 'Saved' : 'Favorite'}
          </button>
        </div>
      </div>

      {/* Engine Workspace */}
      <Suspense
        fallback={
          <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
            Loading local engine...
          </div>
        }
      >
        {tool.engine === 'image' && <ImageEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'pdf' && <PdfEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'developer' && <DeveloperEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'data' && <DataEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'text' && <TextEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'design' && <DesignEngine mode={tool.mode} />}
        {tool.engine === 'security' && <SecurityEngine mode={tool.mode} />}
        {tool.engine === 'file' && <FileEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'utility' && <UtilityEngine mode={tool.mode} initialPayload={initialPayload} />}
        {tool.engine === 'media' && <MediaEngine mode={tool.mode} initialPayload={initialPayload} />}
      </Suspense>

      {/* Bottom Privacy Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] font-mono text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          Runs 100% locally in memory · Nothing uploaded
        </span>
        <span className="hidden sm:inline">Zero API Keys · Offline Ready</span>
      </div>
    </div>
  );
}
