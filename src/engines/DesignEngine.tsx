import { useState } from 'react';
import DOMPurify from 'dompurify';

interface DesignEngineProps {
  mode: string;
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(c1: string, c2: string) {
  const l1 = luminance(c1);
  const l2 = luminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function DesignEngine({ mode }: DesignEngineProps) {
  const [fg, setFg] = useState('#38bdf8');
  const [bg, setBg] = useState('#090b10');
  const [gradA, setGradA] = useState('#38bdf8');
  const [gradB, setGradB] = useState('#818cf8');
  const [angle, setAngle] = useState(135);
  const [blur, setBlur] = useState(16);
  const [pxVal, setPxVal] = useState(16);
  const [rootPx, setRootPx] = useState(16);
  const [minFont, setMinFont] = useState(16);
  const [maxFont, setMaxFont] = useState(36);
  const [ogTitle, setOgTitle] = useState('LocalForge — Everything Local.');
  const [ogSub, setOgSub] = useState('83+ offline privacy-first tools for Web, Windows & Android.');
  const [ogBadge, setOgBadge] = useState('100% OFFLINE · ZERO CLOUD');
  const [svgCode, setSvgCode] = useState(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">\n  <rect width="120" height="120" rx="24" fill="#111622"/>\n  <circle cx="60" cy="60" r="34" stroke="#38bdf8" stroke-width="6" fill="none"/>\n  <circle cx="60" cy="60" r="10" fill="#34d399"/>\n</svg>',
  );

  if (mode === 'color' || mode === 'palette') {
    const ratio = contrastRatio(fg, bg);
    const rgb = hexToRgb(fg);
    const shades = [0.15, 0.3, 0.5, 0.75, 1, 1.2, 1.4].map((m) => {
      const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
      const r = clamp(rgb.r * m);
      const g = clamp(rgb.g * m);
      const b = clamp(rgb.b * m);
      return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
    });
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Foreground / Primary</span>
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Background</span>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
            </div>
            <div className="font-mono text-xs text-slate-300 space-y-1 pt-2">
              <div>HEX: {fg.toUpperCase()}</div>
              <div>RGB: rgb({rgb.r}, {rgb.g}, {rgb.b})</div>
            </div>
          </div>

          <div
            className="rounded-2xl p-6 border border-white/10 flex flex-col justify-between"
            style={{ backgroundColor: bg, color: fg }}
          >
            <div className="font-display font-bold text-2xl">WCAG Contrast Preview</div>
            <div className="flex items-center gap-3 mt-4 font-mono text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-black/30">Ratio {ratio.toFixed(2)}:1</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/30">{ratio >= 4.5 ? 'AA PASS' : 'AA FAIL'}</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/30">{ratio >= 7 ? 'AAA PASS' : 'AAA FAIL'}</span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="text-xs font-mono text-slate-400 uppercase">Generated Tonal Scale (click to copy)</div>
          <div className="grid grid-cols-7 gap-2">
            {shades.map((hex, i) => (
              <button
                key={i}
                onClick={() => navigator.clipboard.writeText(hex)}
                className="h-16 rounded-xl border border-white/10 flex items-end p-1.5 font-mono text-[10px] cursor-pointer"
                style={{ backgroundColor: hex, color: luminance(hex) > 0.4 ? '#090b10' : '#f8fafc' }}
              >
                {hex}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'gradient') {
    const css = `background: linear-gradient(${angle}deg, ${gradA}, ${gradB});\nbackdrop-filter: blur(${blur}px);`;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex gap-4">
            <label className="text-xs text-slate-400 flex items-center gap-2">
              Start <input type="color" value={gradA} onChange={(e) => setGradA(e.target.value)} />
            </label>
            <label className="text-xs text-slate-400 flex items-center gap-2">
              End <input type="color" value={gradB} onChange={(e) => setGradB(e.target.value)} />
            </label>
          </div>
          <div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>Angle</span>
              <span className="font-mono text-sky-400">{angle}°</span>
            </div>
            <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-sky-400" />
          </div>
          <div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>Glass Blur</span>
              <span className="font-mono text-sky-400">{blur}px</span>
            </div>
            <input type="range" min={0} max={40} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-sky-400" />
          </div>
          <pre className="p-3.5 rounded-xl recessed-input font-mono text-xs overflow-x-auto">{css}</pre>
        </div>

        <div
          className="rounded-2xl min-h-[260px] flex items-center justify-center p-8"
          style={{ background: `linear-gradient(${angle}deg, ${gradA}, ${gradB})` }}
        >
          <div
            className="px-6 py-5 rounded-2xl border border-white/25 text-white font-display font-semibold"
            style={{ background: 'rgba(15, 23, 42, 0.35)', backdropFilter: `blur(${blur}px)` }}
          >
            Obsidian Glass Preview
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'units') {
    const rem = (pxVal / rootPx).toFixed(4);
    const clampCss = `font-size: clamp(${(minFont / 16).toFixed(2)}rem, 2.5vw + 0.5rem, ${(maxFont / 16).toFixed(2)}rem);`;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="font-display font-semibold text-sm">px ⇄ rem Converter</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Pixels</label>
              <input type="number" value={pxVal} onChange={(e) => setPxVal(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400">Root Font (px)</label>
              <input type="number" value={rootPx} onChange={(e) => setRootPx(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono text-sm" />
            </div>
          </div>
          <div className="font-mono text-lg text-sky-400">{pxVal}px = {rem}rem</div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="font-display font-semibold text-sm">Fluid CSS clamp()</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Min (px)</label>
              <input type="number" value={minFont} onChange={(e) => setMinFont(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400">Max (px)</label>
              <input type="number" value={maxFont} onChange={(e) => setMaxFont(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono text-sm" />
            </div>
          </div>
          <pre className="p-3 rounded-xl recessed-input font-mono text-xs text-emerald-300 overflow-x-auto">{clampCss}</pre>
        </div>
      </div>
    );
  }

  if (mode === 'og-maker') {
    const downloadOg = () => {
      const c = document.createElement('canvas');
      c.width = 1200;
      c.height = 630;
      const ctx = c.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, 1200, 630);
      g.addColorStop(0, '#07070c');
      g.addColorStop(0.55, gradA);
      g.addColorStop(1, gradB);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1200, 630);
      ctx.fillStyle = 'rgba(5,5,10,0.72)';
      ctx.fillRect(56, 56, 1088, 518);
      ctx.fillStyle = '#10d9a0';
      ctx.font = '600 22px monospace';
      ctx.fillText(ogBadge, 110, 155);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 64px sans-serif';
      ctx.fillText(ogTitle.slice(0, 34), 110, 275);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '400 30px sans-serif';
      ctx.fillText(ogSub.slice(0, 64), 110, 355);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'localforge-og-1200x630.png';
      a.click();
    };
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={ogBadge} onChange={(e) => setOgBadge(e.target.value)} placeholder="Badge" className="px-3.5 py-2.5 rounded-xl recessed-input font-mono text-xs" />
          <input value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} placeholder="Title" className="px-3.5 py-2.5 rounded-xl recessed-input text-sm" />
          <input value={ogSub} onChange={(e) => setOgSub(e.target.value)} placeholder="Subtitle" className="px-3.5 py-2.5 rounded-xl recessed-input text-sm" />
        </div>
        <div
          className="rounded-2xl p-8 md:p-12 border border-white/10"
          style={{ background: `linear-gradient(135deg, #07070c 0%, ${gradA} 55%, ${gradB} 100%)` }}
        >
          <div className="rounded-2xl bg-black/65 backdrop-blur-md p-8 space-y-3 border border-white/10">
            <div className="font-mono text-xs text-emerald-400 tracking-wider">{ogBadge}</div>
            <div className="font-display font-extrabold text-2xl md:text-4xl text-white">{ogTitle}</div>
            <div className="text-sm md:text-base text-slate-300">{ogSub}</div>
          </div>
        </div>
        <button onClick={downloadOg} className="btn-prism px-5 py-2.5 rounded-xl text-xs cursor-pointer">
          Export 1200×630 OG PNG
        </button>
      </div>
    );
  }

  // SVG Viewer / Minifier / PNG
  const safeSvg = DOMPurify.sanitize(svgCode, { USE_PROFILES: { svg: true } });
  const minifySvg = () => setSvgCode((s) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim());
  const exportSvgPng = () => {
    const img = new Image();
    const blob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      c.getContext('2d')!.drawImage(img, 0, 0, 512, 512);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'localforge-svg.png';
      a.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={minifySvg} className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">Minify SVG</button>
        <button onClick={exportSvgPng} className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold cursor-pointer">Export 512px PNG</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea value={svgCode} onChange={(e) => setSvgCode(e.target.value)} rows={10} className="w-full p-4 rounded-2xl recessed-input font-mono text-xs" />
        <div
          className="glass-card rounded-2xl p-6 flex items-center justify-center min-h-[240px]"
          dangerouslySetInnerHTML={{ __html: safeSvg }}
        />
      </div>
    </div>
  );
}
