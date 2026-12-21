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
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/35 flex items-center justify-center">
            <Hexagon className="w-4 h-4 text-amber-400" />
          </div>
          <span className="font-display font-extrabold text-base tracking-tight">LocalForge</span>
        </button>
        <span className="hidden md:inline-flex font-mono text-xs px-2.5 py-1 rounded-lg surface-chip">
          v2.0 · Atelier Edition
        </span>
      </div>

      {/* Centered Command Palette Trigger (Desktop) */}
      <button
        onClick={onOpenSearch}
        className="hidden sm:flex flex-1 max-w-md items-center justify-between gap-3 px-3.5 py-2 rounded-xl recessed-input text-sm text-muted hover:border-amber-400/45 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 truncate">
          <Search className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">Quick locate {TOOLS.length} local tools...</span>
        </span>
        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded surface-chip shrink-0">
          Ctrl+K
        </kbd>
      </button>

      {/* Right Status & Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          title="Every tool executes 100% offline on your device. Zero uploads, zero API keys."
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-teal-500/12 border border-teal-400/30 text-teal-400 font-mono text-[11px] font-medium"
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden lg:inline">100% Local · Zero Upload</span>
          <span className="lg:hidden">100% Local</span>
        </div>

        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Warm Parchment Light Mode' : 'Switch to Ember Obsidian Dark Mode'}
          className="p-2 rounded-xl border hover:border-amber-400/50 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-amber-700" />
          )}
        </button>

        <button
          onClick={onOpenSettings}
          title="Settings & Privacy"
          className="hidden md:inline-flex p-2 rounded-xl border hover:border-amber-400/50 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Settings className="w-4 h-4 text-muted" />
        </button>
      </div>
    </header>
  );
}
