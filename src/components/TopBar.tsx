import { Search, ShieldCheck, Sun, Moon, Settings, Hexagon } from 'lucide-react';
import { TOOLS } from '../data/tools';

interface TopBarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
}

export function TopBar({
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenSettings,
  onGoHome,
}: TopBarProps) {
  return (
    <header
      className="sticky top-0 z-20 h-16 px-4 md:px-6 flex items-center justify-between gap-3 border-b backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Mobile Brand / Desktop Version Tag */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onGoHome}
          className="flex md:hidden items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
            <Hexagon className="w-4 h-4 text-sky-400" />
          </div>
          <span className="font-display font-bold text-base tracking-tight">LocalForge</span>
        </button>
        <span className="hidden md:inline-flex font-mono text-xs text-slate-400 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          v1.0.0-local
        </span>
      </div>

      {/* Centered Command Palette Trigger (Desktop) */}
      <button
        onClick={onOpenSearch}
        className="hidden sm:flex flex-1 max-w-md items-center justify-between gap-3 px-3.5 py-2 rounded-xl recessed-input text-sm text-slate-400 hover:border-sky-400/40 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 truncate">
          <Search className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="truncate">Search {TOOLS.length} local tools...</span>
        </span>
        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-slate-300 shrink-0">
          Ctrl+K
        </kbd>
      </button>

      {/* Right Status & Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          title="Every tool executes 100% offline on your device. Zero uploads, zero API keys."
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-400 font-mono text-[11px] font-medium"
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden lg:inline">100% Local · Zero Upload</span>
          <span className="lg:hidden">100% Local</span>
        </div>

        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Frost Light Mode' : 'Switch to Obsidian Dark Mode'}
          className="p-2 rounded-xl border hover:border-sky-400/40 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-500" />
          )}
        </button>

        <button
          onClick={onOpenSettings}
          title="Settings & Privacy"
          className="hidden md:inline-flex p-2 rounded-xl border hover:border-sky-400/40 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Settings className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </header>
  );
}
