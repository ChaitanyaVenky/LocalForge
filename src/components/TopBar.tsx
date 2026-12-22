import { Search, Sun, Moon, Settings, Sparkles, Star, History, Compass } from 'lucide-react';

interface TopBarProps {
  theme: 'dark' | 'light';
  activeView: 'home' | 'favorites' | 'recent' | 'category' | 'tool';
  favoritesCount: number;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  onSelectFavorites: () => void;
  onSelectRecent: () => void;
}

export function TopBar({
  theme,
  activeView,
  favoritesCount,
  onToggleTheme,
  onOpenSearch,
  onOpenSettings,
  onGoHome,
  onSelectFavorites,
  onSelectRecent,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full px-4 pt-safe pb-2 pointer-events-none">
      <div className="max-w-5xl mx-auto liquid-glass rounded-full px-3 sm:px-4 h-14 flex items-center justify-between gap-2 pointer-events-auto">
        {/* Brand */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <span className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-white/15 flex items-center justify-center shrink-0">
            <img src="./favicon.svg" alt="PrismKit" className="w-8 h-8 object-cover" />
          </span>
          <span className="font-display font-bold text-[15px] tracking-tight">PrismKit</span>
        </button>

        {/* Center Segmented Nav (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full surface-chip">
          <NavPill
            active={activeView === 'home' || activeView === 'category'}
            onClick={onGoHome}
            icon={<Compass className="w-3.5 h-3.5" />}
            label="Explore"
          />
          <NavPill
            active={activeView === 'favorites'}
            onClick={onSelectFavorites}
            icon={<Star className="w-3.5 h-3.5" />}
            label={favoritesCount > 0 ? `Saved (${favoritesCount})` : 'Saved'}
          />
          <NavPill
            active={activeView === 'recent'}
            onClick={onSelectRecent}
            icon={<History className="w-3.5 h-3.5" />}
            label="History"
          />
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenSearch}
            title="Open Command Palette (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full surface-chip hover:border-indigo-400/50 text-xs transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-mono text-[11px]">Ctrl+K</span>
          </button>

          <div
            title="100% offline — zero uploads, zero API keys"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/25 text-emerald-400 font-mono text-[11px] font-medium"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">Offline</span>
          </div>

          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Porcelain Light' : 'Switch to Void Silk Dark'}
            className="w-9 h-9 rounded-full surface-chip hover:border-indigo-400/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          <button
            onClick={onOpenSettings}
            title="Settings & Privacy"
            className="hidden md:flex w-9 h-9 rounded-full surface-chip hover:border-indigo-400/50 items-center justify-center transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-muted" />
          </button>
        </div>
      </div>
    </header>
  );
}

function NavPill({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
        active
          ? 'btn-prism'
          : 'text-muted hover:text-[var(--text-primary)]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
