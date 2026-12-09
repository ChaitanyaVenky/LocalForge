import { Home, Star, History, Settings, PanelLeftClose, PanelLeftOpen, Hexagon } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { TOOLS } from '../data/tools';
import type { CategoryId } from '../types/tool';
import { CategoryIcon } from './CategoryIcon';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeView: 'home' | 'favorites' | 'recent' | 'category' | 'tool';
  activeCategory: CategoryId | null;
  onSelectHome: () => void;
  onSelectFavorites: () => void;
  onSelectRecent: () => void;
  onSelectCategory: (cat: CategoryId) => void;
  onOpenSettings: () => void;
  favoritesCount: number;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  activeView,
  activeCategory,
  onSelectHome,
  onSelectFavorites,
  onSelectRecent,
  onSelectCategory,
  onOpenSettings,
  favoritesCount,
}: SidebarProps) {
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 h-screen sticky top-0 border-r border-white/[0.07] bg-[#0B0E16]/90 dark:bg-[#0B0E16]/90 html-light:bg-white/90 backdrop-blur-xl transition-all duration-200 z-30 ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
      style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
    >
      {/* Brand Header */}
      <div
        className="flex items-center justify-between px-4 h-16 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          onClick={onSelectHome}
          className="flex items-center gap-2.5 text-left group min-w-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0 group-hover:border-sky-400/60 transition-colors">
            <Hexagon className="w-5 h-5 text-sky-400" strokeWidth={2.2} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display font-bold text-[15px] tracking-tight truncate">
                LocalForge
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400 tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LOCAL_CORE: ON
              </div>
            </div>
          )}
        </button>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="p-2 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Workspace Nav */}
      <div className="px-2.5 py-3 space-y-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <NavItem
          icon={<Home className="w-4 h-4" />}
          label="Home"
          active={activeView === 'home'}
          collapsed={collapsed}
          onClick={onSelectHome}
        />
        <NavItem
          icon={<Star className="w-4 h-4" />}
          label="Favorites"
          badge={favoritesCount > 0 ? String(favoritesCount) : undefined}
          active={activeView === 'favorites'}
          collapsed={collapsed}
          onClick={onSelectFavorites}
        />
        <NavItem
          icon={<History className="w-4 h-4" />}
          label="History"
          active={activeView === 'recent'}
          collapsed={collapsed}
          onClick={onSelectRecent}
        />
      </div>

      {/* Categories List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {!collapsed && (
          <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Modules (12)
          </div>
        )}
        {CATEGORIES.map((cat) => {
          const count = TOOLS.filter((t) => t.category === cat.id).length;
          const isActive = activeView === 'category' && activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              title={collapsed ? `${cat.name} (${count})` : undefined}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-400/25'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <CategoryIcon category={cat.id} className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-400' : cat.accent}`} />
                {!collapsed && <span className="truncate">{cat.name}</span>}
              </span>
              {!collapsed && (
                <span className="font-mono text-[11px] text-slate-500">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Settings */}
      <div className="p-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <NavItem
          icon={<Settings className="w-4 h-4" />}
          label="Settings & Privacy"
          active={false}
          collapsed={collapsed}
          onClick={onOpenSettings}
        />
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  badge,
  active,
  collapsed,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: string;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
        active
          ? 'bg-sky-500/15 text-sky-400 border border-sky-400/25'
          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
      }`}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="shrink-0">{icon}</span>
        {!collapsed && <span className="truncate">{label}</span>}
      </span>
      {!collapsed && badge && (
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-sky-500/20 text-sky-300">
          {badge}
        </span>
      )}
    </button>
  );
}
