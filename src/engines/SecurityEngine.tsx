import { useRef, useState } from 'react';
import { Lock, Unlock, RefreshCw, Copy, Check, Upload } from 'lucide-react';

interface SecurityEngineProps {
  mode: string;
}

const MAGIC = new TextEncoder().encode('LFRG');

async function deriveKey(password: string, salt: Uint8Array) {
  const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 600_000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function SecurityEngine({ mode }: SecurityEngineProps) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // Hash state
  const [hashInput, setHashInput] = useState('LocalForge — Zero Upload Privacy');
  const [hashes, setHashes] = useState<Record<string, string>>({});

  // Password gen state
  const [pwLen, setPwLen] = useState(20);
  const [pw, setPw] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const encryptFile = async () => {
    if (!file || !password) return;
    setBusy(true);
    setStatus('');
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt);
      const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await file.arrayBuffer()));
      const out = new Uint8Array(MAGIC.length + salt.length + iv.length + cipher.length);
      out.set(MAGIC, 0);
      out.set(salt, 4);
      out.set(iv, 20);
      out.set(cipher, 32);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([out], { type: 'application/octet-stream' }));
      a.download = `${file.name}.lfenc`;
      a.click();
      setStatus('Encrypted with PBKDF2-SHA-256 (600,000 iterations) + AES-256-GCM.');
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const decryptFile = async () => {
    if (!file || !password) return;
    setBusy(true);
    setStatus('');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const salt = buf.slice(4, 20);
      const iv = buf.slice(20, 32);
      const cipher = buf.slice(32);
      const key = await deriveKey(password, salt);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([plain]));
      a.download = file.name.replace(/\.lfenc$/, '') || 'decrypted-file';
      a.click();
      setStatus('Decrypted successfully on your local device.');
    } catch {
      setStatus('Decryption failed — wrong password or corrupted file.');
    } finally {
      setBusy(false);
    }
  };

  const computeHashes = async (data: BufferSource) => {
    const out: Record<string, string> = {};
    for (const algo of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) {
      const digest = new Uint8Array(await crypto.subtle.digest(algo, data));
      out[algo] = [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    setHashes(out);
  };

  const genPassword = () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+';
    const bytes = new Uint8Array(pwLen);
    crypto.getRandomValues(bytes);
    setPw([...bytes].map((b) => alphabet[b % alphabet.length]).join(''));
  };

  if (mode === 'encrypt-file') {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <div onClick={() => fileRef.current?.click()} className="dropzone-glow rounded-xl p-8 text-center cursor-pointer">
          <Upload className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
          <div className="font-display font-semibold text-sm">{file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : 'Select any file to encrypt or .lfenc file to decrypt'}</div>
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter strong passphrase (never leaves your device)"
          className="w-full px-4 py-3 rounded-xl recessed-input text-sm"
        />
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={encryptFile}
            disabled={busy || !file || !password}
            className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4" /> Encrypt (AES-256-GCM)
          </button>
          <button
            onClick={decryptFile}
            disabled={busy || !file || !password}
            className="px-5 py-2.5 rounded-xl glass-card hover:border-sky-400/40 text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Unlock className="w-4 h-4 text-sky-400" /> Decrypt (.lfenc)
          </button>
        </div>
        {status && <div className="font-mono text-xs text-emerald-300">{status}</div>}
      </div>
    );
  }

  if (mode === 'password') {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Password Length</span>
          <span className="font-mono text-sky-400">{pwLen} chars (~{Math.round(pwLen * 6.1)} bits entropy)</span>
        </div>
        <input type="range" min={8} max={64} value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="w-full accent-sky-400" />
        <div className="flex gap-2">
          <button onClick={genPassword} className="px-4 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer">
            <RefreshCw className="w-4 h-4" /> Generate CSPRNG Password
          </button>
          {pw && (
            <button
              onClick={() => {
                navigator.clipboard.writeText(pw);
                setCopied(true);
                setTimeout(() => setCopied(false), 1400);
              }}
              className="px-4 py-2.5 rounded-xl glass-card text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
        {pw && <div className="p-4 rounded-xl recessed-input font-mono text-base break-all text-emerald-300">{pw}</div>}
      </div>
    );
  }

  // Hash generator
  return (
    <div className="space-y-4">
      <textarea
        value={hashInput}
        onChange={(e) => setHashInput(e.target.value)}
        rows={5}
        className="w-full p-4 rounded-2xl recessed-input font-mono text-sm"
      />
      <div className="flex gap-2">
        <button
          onClick={() => computeHashes(new TextEncoder().encode(hashInput))}
          className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
        >
          Compute SHA Hashes (Text)
        </button>
        <label className="px-4 py-2 rounded-xl glass-card text-xs font-semibold cursor-pointer">
          Hash Local File
          <input
            type="file"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) computeHashes(await f.arrayBuffer());
            }}
          />
        </label>
      </div>
      {Object.keys(hashes).length > 0 && (
        <div className="space-y-2">
          {Object.entries(hashes).map(([algo, val]) => (
            <div key={algo} className="glass-card rounded-xl p-3.5 font-mono text-xs">
              <div className="text-sky-400 font-semibold">{algo}</div>
              <div className="break-all text-slate-300 mt-1">{val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
