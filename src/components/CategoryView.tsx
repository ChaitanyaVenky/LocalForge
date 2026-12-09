import { ArrowLeft, Star } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import type { CategoryId, ToolDefinition } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';

interface CategoryViewProps {
  title: string;
  subtitle: string;
  category?: CategoryId;
  tools: ToolDefinition[];
  favorites: string[];
  onSelectTool: (tool: ToolDefinition) => void;
  onBackHome: () => void;
}

export function CategoryView({
  title,
  subtitle,
  category,
  tools,
  favorites,
  onSelectTool,
  onBackHome,
}: CategoryViewProps) {
  const cat = category ? CATEGORY_MAP[category] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 pb-28 md:pb-12 space-y-6">
      <div className="space-y-2">
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
        </button>
        <div className="flex items-center gap-3">
          {cat && (
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${cat.bgTint} ${cat.borderTint} ${cat.accent}`}>
              <CategoryIcon category={cat.id} className="w-5 h-5" />
            </div>
          )}
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight">{title}</h1>
            <p className="text-xs md:text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>
      </div>

      {tools.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-sm text-slate-400">
          No tools here yet. Star any tool to save it to your favorites.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {tools.map((tool) => {
            const isFav = favorites.includes(tool.id);
            const tCat = CATEGORY_MAP[tool.category];
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool)}
                className="glass-card glass-card-interactive rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display font-semibold text-base">{tool.name}</div>
                  {isFav && <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded ${tCat.bgTint} ${tCat.accent}`}>
                    {tCat.name}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">LOCAL</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
