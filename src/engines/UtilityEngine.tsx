import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Printer } from 'lucide-react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import type { DroppedPayload } from '../types/tool';

interface UtilityEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

export function UtilityEngine({ mode, initialPayload }: UtilityEngineProps) {
  // QR Gen
  const [qrText, setQrText] = useState('https://localforge.app');
  const [qrUrl, setQrUrl] = useState('');
  const [qrDark, setQrDark] = useState('#090b10');
  const [qrLight, setQrLight] = useState('#ffffff');

  // QR Scan
  const [scanResult, setScanResult] = useState('');
  const [camActive, setCamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Unit Converter
  const [unitVal, setUnitVal] = useState(100);
  const [unitGroup, setUnitGroup] = useState<'length' | 'weight' | 'temp' | 'bytes'>('length');

  // Calc & Aspect
  const [expr, setExpr] = useState('(1920 / 1080) * 720');
  const [calcOut, setCalcOut] = useState('1280');

  // Invoice
  const [client, setClient] = useState('Acme Studio');
  const [items, setItems] = useState([{ desc: 'LocalForge Custom Setup', qty: 1, price: 450 }]);
  const [taxPct, setTaxPct] = useState(10);

  // Finance
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(8.5);
  const [months, setMonths] = useState(24);

  // Barcode (Code 39)
  const [barcodeText, setBarcodeText] = useState('LOCALFORGE-2026');

  // Pomodoro / Stopwatch Timer
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Date & Age Calculator
  const [dateA, setDateA] = useState('2000-01-01');
  const [dateB, setDateB] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (mode !== 'timer' || !timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [mode, timerRunning]);

  useEffect(() => {
    if (mode === 'qr-gen') {
      QRCode.toDataURL(qrText || ' ', { width: 320, margin: 2, color: { dark: qrDark, light: qrLight } })
        .then(setQrUrl)
        .catch(() => {});
    }
  }, [mode, qrText, qrDark, qrLight]);

  const decodeQrImage = (f: File) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const code = jsQR(data.data, data.width, data.height);
      setScanResult(code ? code.data : 'No QR code detected in image.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  useEffect(() => {
    if (mode === 'qr-scan' && initialPayload?.files?.[0]) {
      decodeQrImage(initialPayload.files[0]);
    }
  }, [mode, initialPayload]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCamActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          const tick = () => {
            if (!videoRef.current || videoRef.current.readyState !== 4) {
              requestAnimationFrame(tick);
              return;
            }
            const c = document.createElement('canvas');
            c.width = videoRef.current.videoWidth;
            c.height = videoRef.current.videoHeight;
            const ctx = c.getContext('2d')!;
            ctx.drawImage(videoRef.current, 0, 0);
            const code = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
            if (code) {
              setScanResult(code.data);
              stream.getTracks().forEach((t) => t.stop());
              setCamActive(false);
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      }, 100);
    } catch {
      setScanResult('Camera permission denied or unavailable.');
    }
  };

  if (mode === 'qr-gen') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <textarea
            value={qrText}
            onChange={(e) => setQrText(e.target.value)}
            rows={4}
            placeholder="URL, Wi-Fi string, or text..."
            className="w-full p-3.5 rounded-xl recessed-input text-sm"
          />
          <div className="flex gap-4 text-xs text-slate-400">
            <label className="flex items-center gap-2">Foreground <input type="color" value={qrDark} onChange={(e) => setQrDark(e.target.value)} /></label>
            <label className="flex items-center gap-2">Background <input type="color" value={qrLight} onChange={(e) => setQrLight(e.target.value)} /></label>
          </div>
          {qrUrl && (
            <a href={qrUrl} download="localforge-qr.png" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs">
              <Download className="w-4 h-4" /> Download PNG
            </a>
          )}
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center justify-center">
          {qrUrl && <img src={qrUrl} alt="QR Code" className="w-56 h-56 rounded-xl" />}
        </div>
      </div>
    );
  }

  if (mode === 'qr-scan') {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          <button onClick={startCamera} className="px-4 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer">
            <Camera className="w-4 h-4" /> Use Device Camera
          </button>
          <label className="px-4 py-2.5 rounded-xl glass-card text-xs font-semibold cursor-pointer">
            Upload QR Image
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && decodeQrImage(e.target.files[0])} />
          </label>
        </div>
        {camActive && <video ref={videoRef} className="w-full max-w-md rounded-xl border border-sky-400/30" playsInline muted />}
        {scanResult && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 font-mono text-sm text-emerald-300 break-all">
            {scanResult}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'units') {
    const conversions: Record<string, [string, string][]> = {
      length: [
        ['Meters', `${unitVal} m`],
        ['Kilometers', `${(unitVal / 1000).toFixed(4)} km`],
        ['Feet', `${(unitVal * 3.28084).toFixed(3)} ft`],
        ['Miles', `${(unitVal * 0.000621371).toFixed(5)} mi`],
      ],
      weight: [
        ['Kilograms', `${unitVal} kg`],
        ['Grams', `${(unitVal * 1000).toFixed(1)} g`],
        ['Pounds', `${(unitVal * 2.20462).toFixed(3)} lb`],
        ['Ounces', `${(unitVal * 35.274).toFixed(2)} oz`],
      ],
      temp: [
        ['Celsius', `${unitVal} °C`],
        ['Fahrenheit', `${((unitVal * 9) / 5 + 32).toFixed(2)} °F`],
        ['Kelvin', `${(unitVal + 273.15).toFixed(2)} K`],
      ],
      bytes: [
        ['Megabytes (MB)', `${unitVal} MB`],
        ['Kilobytes (KB)', `${(unitVal * 1024).toLocaleString()} KB`],
        ['Gigabytes (GB)', `${(unitVal / 1024).toFixed(4)} GB`],
        ['Bits', `${(unitVal * 1024 * 1024 * 8).toLocaleString()} bits`],
      ],
    };
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(['length', 'weight', 'temp', 'bytes'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setUnitGroup(g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs capitalize cursor-pointer ${unitGroup === g ? 'bg-sky-400 text-slate-950 font-semibold' : 'recessed-input text-slate-300'}`}
            >
              {g}
            </button>
          ))}
        </div>
        <input type="number" value={unitVal} onChange={(e) => setUnitVal(Number(e.target.value))} className="w-full max-w-xs px-4 py-2.5 rounded-xl recessed-input font-mono text-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
          {conversions[unitGroup].map(([label, val]) => (
            <div key={label} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="text-slate-400 text-[10px] uppercase">{label}</div>
              <div className="text-sky-400 text-base font-bold mt-1">{val}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'invoice') {
    const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
    const total = subtotal * (1 + taxPct / 100);
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <input value={client} onChange={(e) => setClient(e.target.value)} className="px-3 py-2 rounded-xl recessed-input text-sm font-semibold" />
          <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>
        {items.map((it, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input
              value={it.desc}
              onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))}
              className="col-span-6 px-3 py-2 rounded-xl recessed-input text-xs"
            />
            <input
              type="number"
              value={it.qty}
              onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) } : x)))}
              className="col-span-2 px-3 py-2 rounded-xl recessed-input text-xs font-mono"
            />
            <input
              type="number"
              value={it.price}
              onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) } : x)))}
              className="col-span-4 px-3 py-2 rounded-xl recessed-input text-xs font-mono"
            />
          </div>
        ))}
        <button
          onClick={() => setItems((arr) => [...arr, { desc: 'New Line Item', qty: 1, price: 100 }])}
          className="text-xs text-sky-400 hover:underline cursor-pointer"
        >
          + Add Line Item
        </button>
        <div className="pt-3 border-t border-white/10 flex justify-between items-center font-mono text-sm">
          <label className="text-xs text-slate-400 flex items-center gap-2">
            Tax % <input type="number" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-16 px-2 py-1 rounded recessed-input" />
          </label>
          <div className="text-emerald-400 font-bold text-lg">Total: ${total.toFixed(2)}</div>
        </div>
      </div>
    );
  }

  if (mode === 'finance') {
    const r = rate / 12 / 100;
    const emi = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
    const totalPay = emi * months;
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-400">Loan Principal</label>
            <input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono" />
          </div>
          <div>
            <label className="text-xs text-slate-400">Annual Interest (%)</label>
            <input type="number" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono" />
          </div>
          <div>
            <label className="text-xs text-slate-400">Tenure (Months)</label>
            <input type="number" value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 font-mono">
          <div className="p-4 rounded-xl bg-sky-500/10 text-sky-300">
            <div className="text-[10px] uppercase">Monthly EMI</div>
            <div className="text-xl font-bold mt-1">{emi.toFixed(2)}</div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03]">
            <div className="text-[10px] uppercase text-slate-400">Total Interest</div>
            <div className="text-xl font-bold mt-1">{(totalPay - principal).toFixed(2)}</div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-300">
            <div className="text-[10px] uppercase">Total Payment</div>
            <div className="text-xl font-bold mt-1">{totalPay.toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'barcode') {
    const CODE39: Record<string, string> = {
      '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
      '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
      A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn',
      F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
      K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn',
      P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
      U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn',
      Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
    };
    const encoded = `*${barcodeText.toUpperCase().replace(/[^0-9A-Z.\- ]/g, '')}*`;
    const bars: { x: number; w: number }[] = [];
    let x = 16;
    for (const ch of encoded) {
      const pat = CODE39[ch] || CODE39[' '];
      for (let i = 0; i < pat.length; i++) {
        const w = pat[i] === 'w' ? 4 : 2;
        if (i % 2 === 0) bars.push({ x, w });
        x += w;
      }
      x += 2;
    }
    const totalW = x + 16;
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="110" viewBox="0 0 ${totalW} 110"><rect width="100%" height="100%" fill="#ffffff"/>${bars.map((b) => `<rect x="${b.x}" y="12" width="${b.w}" height="70" fill="#0b0c10"/>`).join('')}<text x="${totalW / 2}" y="100" text-anchor="middle" font-family="monospace" font-size="14" fill="#0b0c10">${barcodeText.toUpperCase()}</text></svg>`;
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <input
          value={barcodeText}
          onChange={(e) => setBarcodeText(e.target.value)}
          placeholder="Enter letters, numbers, or hyphens..."
          className="w-full px-4 py-3 rounded-xl recessed-input font-mono text-sm uppercase"
        />
        <div className="bg-white rounded-2xl p-4 overflow-x-auto flex justify-center">
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svgStr)}`} alt="Code 39 Barcode" />
        </div>
        <a
          href={`data:image/svg+xml;utf8,${encodeURIComponent(svgStr)}`}
          download={`barcode-${barcodeText || 'code'}.svg`}
          className="btn-prism inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
        >
          <Download className="w-4 h-4" /> Download Vector Barcode (SVG)
        </a>
      </div>
    );
  }

  if (mode === 'timer') {
    const mm = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const ss = String(timerSec % 60).padStart(2, '0');
    return (
      <div className="glass-card rounded-2xl p-8 text-center space-y-6 max-w-lg mx-auto">
        <div className="flex justify-center gap-2">
          {[
            ['Focus 25m', 25 * 60],
            ['Short 5m', 5 * 60],
            ['Long 15m', 15 * 60],
          ].map(([label, secs]) => (
            <button
              key={label as string}
              onClick={() => {
                setTimerRunning(false);
                setTimerSec(secs as number);
              }}
              className="px-3 py-1.5 rounded-full surface-chip text-xs font-medium cursor-pointer"
            >
              {label as string}
            </button>
          ))}
        </div>
        <div className="font-mono text-6xl font-bold tracking-wider">{mm}:{ss}</div>
        <div className="flex justify-center gap-3">
          <button onClick={() => setTimerRunning((r) => !r)} className="btn-prism px-6 py-2.5 rounded-full text-sm cursor-pointer">
            {timerRunning ? 'Pause' : 'Start Timer'}
          </button>
          <button
            onClick={() => {
              setTimerRunning(false);
              setTimerSec(25 * 60);
            }}
            className="px-5 py-2.5 rounded-full surface-chip text-sm font-medium cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'date-calc') {
    const d1 = new Date(dateA);
    const d2 = new Date(dateB);
    const diffMs = Math.abs(d2.getTime() - d1.getTime());
    const days = Math.floor(diffMs / 86400000);
    const years = (days / 365.25).toFixed(2);
    const weeks = (days / 7).toFixed(1);
    return (
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted">Start / Birth Date</label>
            <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="w-full mt-1 px-3.5 py-2.5 rounded-xl recessed-input font-mono text-sm" />
          </div>
          <div>
            <label className="text-xs text-muted">End / Target Date</label>
            <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="w-full mt-1 px-3.5 py-2.5 rounded-xl recessed-input font-mono text-sm" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 font-mono">
          <div className="p-4 rounded-xl surface-chip">
            <div className="text-[10px] uppercase text-muted">Total Days</div>
            <div className="text-xl font-bold text-indigo-400 mt-1">{isNaN(days) ? '—' : days.toLocaleString()}</div>
          </div>
          <div className="p-4 rounded-xl surface-chip">
            <div className="text-[10px] uppercase text-muted">Weeks</div>
            <div className="text-xl font-bold mt-1">{isNaN(days) ? '—' : weeks}</div>
          </div>
          <div className="p-4 rounded-xl surface-chip">
            <div className="text-[10px] uppercase text-muted">Years / Age</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{isNaN(days) ? '—' : years}</div>
          </div>
        </div>
      </div>
    );
  }

  // Scientific Calc
  const evalExpr = () => {
    try {
      const safe = expr.replace(/[^0-9+\-*/().%\s]/g, '');
      const val = Function(`"use strict"; return (${safe});`)();
      setCalcOut(String(val));
    } catch {
      setCalcOut('Invalid expression');
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex gap-2">
        <input value={expr} onChange={(e) => setExpr(e.target.value)} className="flex-1 px-4 py-3 rounded-xl recessed-input font-mono text-base" />
        <button onClick={evalExpr} className="px-5 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer">=</button>
      </div>
      <div className="font-mono text-2xl text-emerald-400 font-bold">{calcOut}</div>
    </div>
  );
}
