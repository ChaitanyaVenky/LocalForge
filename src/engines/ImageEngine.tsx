import { useEffect, useRef, useState } from 'react';
import { Upload, Download, Copy, Check, RotateCw, FlipHorizontal, FlipVertical, Sparkles } from 'lucide-react';
import JSZip from 'jszip';
import type { DroppedPayload } from '../types/tool';

interface ImageEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

export function ImageEngine({ mode, initialPayload }: ImageEngineProps) {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>(
    mode === 'convert-png' || mode === 'remove-bg' || mode === 'crop' || mode === 'mockup'
      ? 'image/png'
      : mode === 'convert-webp'
        ? 'image/webp'
        : 'image/webp',
  );
  const [quality, setQuality] = useState(0.82);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filterPreset, setFilterPreset] = useState('none');
  const [watermarkText, setWatermarkText] = useState('LOCALFORGE');
  const [topText, setTopText] = useState('WHEN IT RUNS 100% LOCAL');
  const [bottomText, setBottomText] = useState('ZERO UPLOADS REQUIRED');
  const [bgHex, setBgHex] = useState('#ffffff');
  const [bgTolerance, setBgTolerance] = useState(40);
  const [cropShape, setCropShape] = useState<'none' | 'rounded' | 'circle' | '1:1' | '16:9'>(
    mode === 'crop' ? 'circle' : 'none',
  );
  const [outputInfo, setOutputInfo] = useState<{ size: number; url: string; dataUri: string } | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPayload?.files?.[0] && initialPayload.files[0].type.startsWith('image/')) {
      loadFile(initialPayload.files[0]);
    }
  }, [initialPayload]);

  const loadFile = (f: File) => {
    setFile(f);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let targetW = Math.max(1, width || imgEl.naturalWidth);
    let targetH = Math.max(1, height || imgEl.naturalHeight);

    if (mode === 'crop' && cropShape === '1:1') {
      const s = Math.min(targetW, targetH);
      targetW = s;
      targetH = s;
    } else if (mode === 'crop' && cropShape === '16:9') {
      targetH = Math.round((targetW * 9) / 16);
    } else if (mode === 'crop' && cropShape === 'circle') {
      const s = Math.min(targetW, targetH);
      targetW = s;
      targetH = s;
    }

    const pad = mode === 'mockup' ? Math.round(Math.min(targetW, targetH) * 0.1) : 0;
    const is90 = Math.abs(rotation) % 180 === 90;
    canvas.width = (is90 ? targetH : targetW) + pad * 2;
    canvas.height = (is90 ? targetW : targetH) + pad * 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === 'mockup') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(0.5, '#6366f1');
      grad.addColorStop(1, '#10b981');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    if (mode === 'crop' && cropShape === 'circle') {
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) / 2, 0, Math.PI * 2);
      ctx.clip();
    } else if (mode === 'crop' && cropShape === 'rounded') {
      const r = Math.min(canvas.width, canvas.height) * 0.12;
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, r);
      ctx.clip();
    }

    const filterMap: Record<string, string> = {
      none: 'none',
      grayscale: 'grayscale(100%)',
      sepia: 'sepia(100%)',
      invert: 'invert(100%)',
      blur: 'blur(4px)',
      contrast: 'contrast(150%) saturate(120%)',
      vintage: 'sepia(45%) contrast(115%) brightness(95%)',
      noir: 'grayscale(100%) contrast(160%) brightness(90%)',
    };
    ctx.filter = filterMap[filterPreset] || 'none';

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    if (mode === 'mockup') {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
    }

    ctx.drawImage(imgEl, -targetW / 2, -targetH / 2, targetW, targetH);
    ctx.restore();

    // Remove Solid Background pixel pass
    if (mode === 'remove-bg') {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const tr = parseInt(bgHex.slice(1, 3), 16);
      const tg = parseInt(bgHex.slice(3, 5), 16);
      const tb = parseInt(bgHex.slice(5, 7), 16);
      const tol = bgTolerance * 2.5;
      for (let i = 0; i < data.length; i += 4) {
        const dist = Math.hypot(data[i] - tr, data[i + 1] - tg, data[i + 2] - tb);
        if (dist < tol) data[i + 3] = 0;
      }
      ctx.putImageData(imgData, 0, 0);
    }

    // Watermark
    if (mode === 'watermark' && watermarkText.trim()) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 6);
      ctx.font = `700 ${Math.max(20, Math.round(canvas.width / 14))}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.textAlign = 'center';
      ctx.fillText(watermarkText, 0, 0);
      ctx.restore();
    }

    // Meme text
    if (mode === 'meme') {
      const fontSize = Math.max(24, Math.round(canvas.width / 13));
      ctx.font = `900 ${fontSize}px Impact, "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(3, fontSize / 12);
      if (topText.trim()) {
        ctx.strokeText(topText.toUpperCase(), canvas.width / 2, fontSize + 16);
        ctx.fillText(topText.toUpperCase(), canvas.width / 2, fontSize + 16);
      }
      if (bottomText.trim()) {
        ctx.strokeText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 20);
        ctx.fillText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 20);
      }
    }

    // Color Palette Extraction
    if (mode === 'palette') {
      const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const buckets = new Map<string, number>();
      const step = Math.max(4, Math.floor(sample.length / 4 / 2000)) * 4;
      for (let i = 0; i < sample.length; i += step) {
        if (sample[i + 3] < 128) continue;
        const r = Math.round(sample[i] / 24) * 24;
        const g = Math.round(sample[i + 1] / 24) * 24;
        const b = Math.round(sample[i + 2] / 24) * 24;
        const hex = `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
        buckets.set(hex, (buckets.get(hex) || 0) + 1);
      }
      const top = [...buckets.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([hex]) => hex);
      setPalette(top);
    }

    const mime = mode === 'remove-bg' || cropShape === 'circle' || cropShape === 'rounded' ? 'image/png' : format;
    const dataUri = canvas.toDataURL(mime, quality);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setOutputInfo((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url);
          return { size: blob.size, url, dataUri };
        });
      },
      mime,
      quality,
    );
  }, [imgEl, width, height, format, quality, rotation, flipH, flipV, filterPreset, watermarkText, topText, bottomText, bgHex, bgTolerance, cropShape, mode]);

  const handleDownloadFavicons = async () => {
    if (!imgEl) return;
    const sizes = [16, 32, 48, 180, 192, 512];
    const zip = new JSZip();
    for (const s of sizes) {
      const c = document.createElement('canvas');
      c.width = s;
      c.height = s;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(imgEl, 0, 0, s, s);
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
      if (blob) zip.file(`icon-${s}x${s}.png`, blob);
    }
    const content = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content);
    a.download = 'localforge-icons.zip';
    a.click();
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';

  return (
    <div className="space-y-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
      />

      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="dropzone-glow rounded-2xl p-12 text-center cursor-pointer"
        >
          <Upload className="w-8 h-8 text-sky-400 mx-auto mb-3" />
          <div className="font-display font-semibold text-base">Select or drop an image</div>
          <p className="text-xs text-slate-400 mt-1">PNG, JPEG, WebP, GIF, BMP — processed locally in Canvas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-4 glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-sky-400 truncate">{file.name}</span>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-slate-400 hover:text-sky-400 cursor-pointer"
              >
                Change
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-slate-400 text-[10px]">ORIGINAL</div>
                <div>{(file.size / 1024).toFixed(1)} KB</div>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-emerald-300">
                <div className="text-[10px] opacity-80">OUTPUT</div>
                <div>{outputInfo ? `${(outputInfo.size / 1024).toFixed(1)} KB` : '—'}</div>
              </div>
            </div>

            {/* Format & Quality */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400">Output Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-full px-3 py-2 rounded-xl recessed-input text-sm"
              >
                <option value="image/webp">WebP (Smallest)</option>
                <option value="image/jpeg">JPEG (Universal)</option>
                <option value="image/png">PNG (Lossless / Alpha)</option>
              </select>
            </div>

            {format !== 'image/png' && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Quality</span>
                  <span className="font-mono text-sky-400">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>
            )}

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400">Width (px)</label>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => {
                    const w = Number(e.target.value);
                    setWidth(w);
                    if (lockAspect && imgEl) setHeight(Math.round((w * imgEl.naturalHeight) / imgEl.naturalWidth));
                  }}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-lg recessed-input text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Height (px)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => {
                    const h = Number(e.target.value);
                    setHeight(h);
                    if (lockAspect && imgEl) setWidth(Math.round((h * imgEl.naturalWidth) / imgEl.naturalHeight));
                  }}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-lg recessed-input text-xs font-mono"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
              Lock aspect ratio
            </label>

            {/* Transform buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="flex-1 py-2 rounded-xl recessed-input text-xs flex items-center justify-center gap-1.5 hover:border-sky-400/40 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" /> 90°
              </button>
              <button
                onClick={() => setFlipH((v) => !v)}
                className="flex-1 py-2 rounded-xl recessed-input text-xs flex items-center justify-center gap-1.5 hover:border-sky-400/40 cursor-pointer"
              >
                <FlipHorizontal className="w-3.5 h-3.5" /> Flip H
              </button>
              <button
                onClick={() => setFlipV((v) => !v)}
                className="flex-1 py-2 rounded-xl recessed-input text-xs flex items-center justify-center gap-1.5 hover:border-sky-400/40 cursor-pointer"
              >
                <FlipVertical className="w-3.5 h-3.5" /> Flip V
              </button>
            </div>

            {/* Mode-specific controls */}
            {mode === 'filters' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">Filter Preset</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['none', 'grayscale', 'sepia', 'invert', 'blur', 'contrast', 'vintage', 'noir'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilterPreset(f)}
                      className={`py-1.5 rounded-lg text-xs capitalize border cursor-pointer ${
                        filterPreset === f ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'border-white/10 text-slate-400'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'crop' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">Crop Shape</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['none', 'circle', 'rounded', '1:1', '16:9'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setCropShape(s)}
                      className={`py-1.5 rounded-lg text-xs border cursor-pointer ${
                        cropShape === s ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'border-white/10 text-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'remove-bg' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Target Color</span>
                  <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Tolerance</span>
                  <span className="font-mono text-sky-400">{bgTolerance}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={bgTolerance}
                  onChange={(e) => setBgTolerance(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>
            )}

            {mode === 'watermark' && (
              <input
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="Watermark text"
                className="w-full px-3 py-2 rounded-xl recessed-input text-sm"
              />
            )}

            {mode === 'meme' && (
              <div className="space-y-2">
                <input
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  placeholder="Top text"
                  className="w-full px-3 py-2 rounded-xl recessed-input text-sm"
                />
                <input
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  placeholder="Bottom text"
                  className="w-full px-3 py-2 rounded-xl recessed-input text-sm"
                />
              </div>
            )}

            {mode === 'favicon' ? (
              <button
                onClick={handleDownloadFavicons}
                className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Download Icon Pack (.zip)
              </button>
            ) : outputInfo ? (
              <a
                href={outputInfo.url}
                download={`localforge-${file.name.replace(/\.[^.]+$/, '')}.${ext}`}
                className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Download .{ext}
              </a>
            ) : null}
          </div>

          {/* Live Canvas Preview */}
          <div className="lg:col-span-8 glass-card rounded-2xl p-5 flex flex-col items-center justify-center gap-4 min-h-[340px]">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[460px] rounded-xl object-contain border border-white/10"
            />

            {mode === 'palette' && palette.length > 0 && (
              <div className="w-full flex flex-wrap gap-2 justify-center">
                {palette.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => navigator.clipboard.writeText(hex)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg recessed-input text-xs font-mono cursor-pointer hover:border-sky-400"
                  >
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: hex }} />
                    {hex}
                  </button>
                ))}
              </div>
            )}

            {mode === 'base64' && outputInfo && (
              <div className="w-full space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono text-slate-400">
                    Data URI ({outputInfo.dataUri.length.toLocaleString()} chars)
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(outputInfo.dataUri);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="px-3 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Base64'}
                  </button>
                </div>
                <textarea
                  readOnly
                  value={outputInfo.dataUri}
                  rows={4}
                  className="w-full p-3 rounded-xl recessed-input font-mono text-[11px]"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
