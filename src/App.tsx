import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { CATEGORY_MAP } from './data/categories';
import { TOOLS, TOOL_MAP } from './data/tools';
import type { CategoryId, DroppedPayload, ToolDefinition } from './types/tool';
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
  const [view, setView] = useState<'home' | 'favorites' | 'recent' | 'category' | 'tool'>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);
  const [pendingPayload, setPendingPayload] = useState<DroppedPayload | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => loadList('lf_favorites'));
  const [recentIds, setRecentIds] = useState<string[]>(() => loadList('lf_recent'));
  const [globalDragging, setGlobalDragging] = useState(false);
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
    <div
      className="min-h-screen spatial-canvas flex flex-col relative"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setGlobalDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setGlobalDragging(false);
      }}
      onDrop={(e) => {
        if (globalDragging) {
          e.preventDefault();
          setGlobalDragging(false);
        }
      }}
    >
      {/* Floating Liquid-Glass Navigation Pill */}
      <TopBar
        theme={theme}
        activeView={view}
        favoritesCount={favorites.length}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onGoHome={() => setView('home')}
        onSelectFavorites={() => setView('favorites')}
        onSelectRecent={() => setView('recent')}
      />

      <main className="flex-1 w-full">
        {view === 'home' && (
          <Dashboard
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setView('category');
            }}
            onSelectTool={openTool}
            onToggleFavorite={toggleFavorite}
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
            title="Saved Tools"
            subtitle="Your pinned local utilities stored privately on this device."
            tools={favorites.map((id) => TOOL_MAP[id]).filter(Boolean)}
            favorites={favorites}
            onSelectTool={(t) => openTool(t)}
            onBackHome={() => setView('home')}
          />
        )}

        {view === 'recent' && (
          <CategoryView
            title="Recent Activity"
            subtitle="Tools you recently ran locally — zero cloud sync."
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
            onBack={() => setView('home')}
          />
        )}
      </main>

      {/* Global Drag Overlay */}
      {globalDragging && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setGlobalDragging(false);
            if (e.dataTransfer.files?.length) {
              const f = e.dataTransfer.files[0];
              const name = f.name.toLowerCase();
              const files = Array.from(e.dataTransfer.files);
              if (f.type.startsWith('image/')) {
                openTool(TOOL_MAP['image-compress'], { files, detectedType: 'image' });
              } else if (name.endsWith('.pdf')) {
                openTool(TOOL_MAP['pdf-merge'], { files, detectedType: 'pdf' });
              } else if (name.endsWith('.json')) {
                openTool(TOOL_MAP['json-studio'], { files, detectedType: 'json' });
              } else if (name.endsWith('.csv')) {
                openTool(TOOL_MAP['csv-studio'], { files, detectedType: 'csv' });
              } else if (name.endsWith('.zip')) {
                openTool(TOOL_MAP['zip-create'], { files, detectedType: 'zip' });
              } else {
                openTool(TOOL_MAP['encrypt-file'], { files, detectedType: 'unknown' });
              }
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl p-6"
        >
          <div className="liquid-glass rounded-3xl px-10 py-12 text-center max-w-md space-y-3 border-indigo-400/50">
            <div className="w-14 h-14 mx-auto rounded-2xl btn-prism flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </div>
            <div className="font-display font-bold text-2xl">Drop anywhere to launch</div>
            <p className="text-sm text-muted">
              LocalForge will auto-detect your file and open the right offline studio instantly.
            </p>
          </div>
        </div>
      )}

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
