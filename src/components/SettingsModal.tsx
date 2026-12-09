import { X, ShieldCheck, Trash2, Sun, Moon, Monitor, Smartphone, Globe } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onSetTheme: (theme: 'dark' | 'light') => void;
  onClearAllData: () => void;
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onSetTheme,
  onClearAllData,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border p-6 space-y-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface-solid)',
          borderColor: 'var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">Settings & Privacy Audit</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Privacy Guarantee */}
        <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-400/25 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
            <ShieldCheck className="w-4 h-4" />
            100% Local Execution Verified
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            LocalForge requires zero API keys, zero accounts, and zero external servers. All PDF, Image,
            Audio, Video, Data, and AES-256 Crypto operations execute directly in your device&apos;s local memory.
          </p>
        </div>

        {/* Appearance */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400">Theme</div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onSetTheme('dark')}
              className={`p-3 rounded-xl border flex items-center gap-2.5 text-sm font-medium cursor-pointer ${
                theme === 'dark'
                  ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                  : 'border-white/10 text-slate-400'
              }`}
            >
              <Moon className="w-4 h-4" />
              Obsidian Dark
            </button>
            <button
              onClick={() => onSetTheme('light')}
              className={`p-3 rounded-xl border flex items-center gap-2.5 text-sm font-medium cursor-pointer ${
                theme === 'light'
                  ? 'bg-sky-500/15 border-sky-400/50 text-sky-600'
                  : 'border-white/10 text-slate-400'
              }`}
            >
              <Sun className="w-4 h-4" />
              Frost Light
            </button>
          </div>
        </div>

        {/* Deployment Targets */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Single-Codebase Targets
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col items-center gap-1 text-center">
              <Globe className="w-4 h-4 text-sky-400" />
              <span>Web / PWA</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col items-center gap-1 text-center">
              <Monitor className="w-4 h-4 text-indigo-400" />
              <span>Windows App</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col items-center gap-1 text-center">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>Android APK</span>
            </div>
          </div>
        </div>

        {/* Local Data Control */}
        <div className="pt-2 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs text-slate-400">Erase saved favorites & recent history</span>
          <button
            onClick={() => {
              onClearAllData();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Local Data
          </button>
        </div>
      </div>
    </div>
  );
}
