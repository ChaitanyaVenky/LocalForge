import { Home, LayoutGrid, PlusCircle, Star, Settings } from 'lucide-react';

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
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pt-2 pb-safe border-t backdrop-blur-2xl"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
        <DockButton
          icon={<Home className="w-5 h-5" />}
          label="Home"
          active={activeView === 'home'}
          onClick={onSelectHome}
        />
        <DockButton
          icon={<LayoutGrid className="w-5 h-5" />}
          label="Tools"
          active={activeView === 'category'}
          onClick={onOpenSearch}
        />
        <DockButton
          icon={<PlusCircle className="w-5 h-5" />}
          label="Drop"
          highlight
          active={false}
          onClick={onTriggerDrop}
        />
        <DockButton
          icon={<Star className="w-5 h-5" />}
          label="Saved"
          active={activeView === 'favorites'}
          onClick={onSelectFavorites}
        />
        <DockButton
          icon={<Settings className="w-5 h-5" />}
          label="Settings"
          active={false}
          onClick={onOpenSettings}
        />
      </div>
    </nav>
  );
}

function DockButton({
  icon,
  label,
  active,
  highlight,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  highlight?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
        active
          ? 'bg-sky-400 text-slate-950 font-semibold shadow-lg shadow-sky-500/20'
          : highlight
            ? 'text-sky-400 hover:bg-sky-500/10'
            : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {icon}
      <span className="mt-0.5 leading-none">{label}</span>
    </button>
  );
}
