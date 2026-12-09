import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { TOOLS, TOOL_MAP } from './data/tools';
import type { CategoryId, DroppedPayload, ToolDefinition } from './types/tool';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileBottomDock } from './components/MobileBottomDock';
import { CommandPalette } from './components/CommandPalette';
import { Dashboard } from './components/Dashboard';
import { CategoryView } from './components/CategoryView';
import { ToolWorkspace } from './components/ToolWorkspace';
import { SettingsModal } from './components/SettingsModal';

function loadList(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('lf_theme') === 'light' ? 'light' : 'dark',
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [view, setView] = useState<'home' | 'favorites' | 'recent' | 'category' | 'tool'>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);
  const [pendingPayload, setPendingPayload] = useState<DroppedPayload | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => loadList('lf_favorites'));
  const [recentIds, setRecentIds] = useState<string[]>(() => loadList('lf_recent'));
  const dropInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'light') {
      html.classList.add('light');
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
      html.classList.remove('light');
    }
    localStorage.setItem('lf_theme', theme);
  }, [theme]);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openTool = (tool: ToolDefinition, payload?: DroppedPayload) => {
    setActiveTool(tool);
    setActiveCategory(tool.category);
    setPendingPayload(payload || null);
    setView('tool');
    setRecentIds((prev) => {
      const next = [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 12);
      localStorage.setItem('lf_recent', JSON.stringify(next));
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
      localStorage.setItem('lf_favorites', JSON.stringify(next));
      return next;
    });
  };

  const clearAllLocalData = () => {
    setFavorites([]);
    setRecentIds([]);
    localStorage.removeItem('lf_favorites');
    localStorage.removeItem('lf_recent');
  };

  const triggerMobileDrop = () => {
    if (view !== 'home') setView('home');
    setTimeout(() => dropInputRef.current?.click(), 80);
  };

  return (
    <div className="min-h-screen obsidian-bg flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        activeView={view}
        activeCategory={activeCategory}
        onSelectHome={() => setView('home')}
        onSelectFavorites={() => setView('favorites')}
        onSelectRecent={() => setView('recent')}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setView('category');
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        favoritesCount={favorites.length}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onGoHome={() => setView('home')}
        />

        <main className="flex-1">
          {view === 'home' && (
            <Dashboard
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setView('category');
              }}
              onSelectTool={openTool}
              onOpenSearch={() => setSearchOpen(true)}
              favorites={favorites}
              recentIds={recentIds}
              dropInputRef={dropInputRef}
            />
          )}

          {view === 'category' && activeCategory && (
            <CategoryView
              title={CATEGORY_MAP[activeCategory].name}
              subtitle={CATEGORY_MAP[activeCategory].shortDesc}
              category={activeCategory}
              tools={TOOLS.filter((t) => t.category === activeCategory)}
              favorites={favorites}
              onSelectTool={(t) => openTool(t)}
              onBackHome={() => setView('home')}
            />
          )}

          {view === 'favorites' && (
            <CategoryView
              title="Saved Favorites"
              subtitle="Your pinned local tools stored privately on this device."
              tools={favorites.map((id) => TOOL_MAP[id]).filter(Boolean)}
              favorites={favorites}
              onSelectTool={(t) => openTool(t)}
              onBackHome={() => setView('home')}
            />
          )}

          {view === 'recent' && (
            <CategoryView
              title="Recent History"
              subtitle="Tools you recently ran locally — stored only in your device."
              tools={recentIds.map((id) => TOOL_MAP[id]).filter(Boolean)}
              favorites={favorites}
              onSelectTool={(t) => openTool(t)}
              onBackHome={() => setView('home')}
            />
          )}

          {view === 'tool' && activeTool && (
            <ToolWorkspace
              tool={activeTool}
              initialPayload={pendingPayload}
              isFavorite={favorites.includes(activeTool.id)}
              onToggleFavorite={() => toggleFavorite(activeTool.id)}
              onBack={() => {
                setActiveCategory(activeTool.category);
                setView('category');
              }}
            />
          )}
        </main>
      </div>

      <MobileBottomDock
        activeView={view}
        onSelectHome={() => setView('home')}
        onOpenSearch={() => setSearchOpen(true)}
        onTriggerDrop={triggerMobileDrop}
        onSelectFavorites={() => setView('favorites')}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectTool={(t) => openTool(t)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onSetTheme={setTheme}
        onClearAllData={clearAllLocalData}
      />
    </div>
  );
}

// Keep CATEGORIES referenced for static completeness
void CATEGORIES;
