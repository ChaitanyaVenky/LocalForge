import { Compass, Search, Plus, Star, Settings } from 'lucide-react';

interface MobileBottomDockProps {
  activeView: 'home' | 'favorites' | 'recent' | 'category' | 'tool';
  onSelectHome: () => void;
  onOpenSearch: () => void;
  onTriggerDrop: () => void;
  onSelectFavorites: () => void;
  onOpenSettings: () => void;
}

export function MobileBottomDock({
  activeView,
  onSelectHome,
  onOpenSearch,
  onTriggerDrop,
  onSelectFavorites,
  onOpenSettings,
}: MobileBottomDockProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-safe pt-6 pointer-events-none bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)]/80 to-transparent">
      <nav className="max-w-sm mx-auto mobile-dock-glass rounded-full p-1.5 grid grid-cols-5 gap-1 pointer-events-auto">
        <DockBtn
          icon={<Compass className="w-5 h-5" />}
          label="Explore"
          active={activeView === 'home' || activeView === 'category'}
          onClick={onSelectHome}
        />
        <DockBtn
          icon={<Search className="w-5 h-5" />}
          label="Find"
          active={false}
          onClick={onOpenSearch}
        />
        <button
          onClick={onTriggerDrop}
          aria-label="Pick file"
          className="btn-prism rounded-full flex items-center justify-center h-11 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
        <DockBtn
          icon={<Star className="w-5 h-5" />}
          label="Saved"
          active={activeView === 'favorites'}
          onClick={onSelectFavorites}
        />
        <DockBtn
          icon={<Settings className="w-5 h-5" />}
          label="More"
          active={false}
          onClick={onOpenSettings}
        />
      </nav>
    </div>
  );
}

function DockBtn({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
        active ? 'bg-indigo-500/20 text-indigo-400' : 'text-muted hover:text-[var(--text-primary)]'
      }`}
    >
      {icon}
      <span className="mt-0.5 leading-none">{label}</span>
    </button>
  );
}
