import { useEffect, useRef, useState } from 'react';
import { Lock, Unlock, RefreshCw, Copy, Check, Upload, EyeOff, KeyRound } from 'lucide-react';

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

function base32ToBytes(input: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

async function computeTotp(secretBase32: string): Promise<string> {
  const keyBytes = base32ToBytes(secretBase32);
  if (keyBytes.length === 0) return '------';
  const counter = Math.floor(Date.now() / 1000 / 30);
  const msg = new ArrayBuffer(8);
  const view = new DataView(msg);
  view.setUint32(0, Math.floor(counter / 0x100000000), false);
  view.setUint32(4, counter >>> 0, false);
  const key = await crypto.subtle.importKey('raw', keyBytes as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    1_000_000;
  return String(code).padStart(6, '0');
}

export function SecurityEngine({ mode }: SecurityEngineProps) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // Text AES-256 state
  const [plainText, setPlainText] = useState('Top secret note — encrypted 100% offline with AES-256-GCM.');
  const [cipherText, setCipherText] = useState('');

  // PII / Secret Redactor state
  const [redactInput, setRedactInput] = useState(
    'User alice@example.com (phone +1-415-555-0199) logged in from 192.168.1.42 with token sk_live_1234567890abcdef123456.',
  );

  // TOTP state
  const [totpSecret, setTotpSecret] = useState('JBSWY3DPEHPK3PXP');
  const [totpCode, setTotpCode] = useState('------');
  const [totpRem, setTotpRem] = useState(30);

  // Hash state
  const [hashInput, setHashInput] = useState('LocalForge — Zero Upload Privacy');
  const [hashes, setHashes] = useState<Record<string, string>>({});

  // Password gen state
  const [pwLen, setPwLen] = useState(20);
  const [pw, setPw] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode !== 'totp-generator') return;
    let active = true;
    const tick = async () => {
      try {
        const c = await computeTotp(totpSecret);
        if (active) {
          setTotpCode(c);
          setTotpRem(30 - (Math.floor(Date.now() / 1000) % 30));
        }
      } catch {
        if (active) setTotpCode('------');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [mode, totpSecret]);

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

  const encryptText = async () => {
    if (!plainText || !password) return;
    setBusy(true);
    setStatus('');
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt);
      const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plainText)));
      const out = new Uint8Array(salt.length + iv.length + cipher.length);
      out.set(salt, 0);
      out.set(iv, 16);
      out.set(cipher, 28);
      setCipherText(btoa(String.fromCharCode(...out)));
      setStatus('Encrypted text locally with AES-256-GCM.');
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const decryptText = async () => {
    if (!cipherText || !password) return;
    setBusy(true);
    setStatus('');
    try {
      const raw = Uint8Array.from(atob(cipherText.trim()), (c) => c.charCodeAt(0));
      const salt = raw.slice(0, 16);
      const iv = raw.slice(16, 28);
      const cipher = raw.slice(28);
      const key = await deriveKey(password, salt);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
      setPlainText(new TextDecoder().decode(plain));
      setStatus('Decrypted text locally.');
    } catch {
      setStatus('Decryption failed — wrong passphrase or invalid Base64 payload.');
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

  if (mode === 'encrypt-text') {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Shared passphrase (never leaves your device)"
          className="w-full px-4 py-3 rounded-xl recessed-input text-sm"
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-mono uppercase">Plaintext</label>
            <textarea
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              rows={7}
              className="w-full p-3.5 rounded-xl recessed-input text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-mono uppercase">AES-256-GCM Ciphertext (Base64)</label>
            <textarea
              value={cipherText}
              onChange={(e) => setCipherText(e.target.value)}
              rows={7}
              placeholder="Encrypted output appears here..."
              className="w-full p-3.5 rounded-xl recessed-input font-mono text-xs"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={encryptText}
            disabled={busy || !password || !plainText}
            className="btn-prism px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4" /> Encrypt Text
          </button>
          <button
            onClick={decryptText}
            disabled={busy || !password || !cipherText}
            className="px-5 py-2.5 rounded-xl glass-card text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Unlock className="w-4 h-4 text-emerald-400" /> Decrypt Text
          </button>
        </div>
        {status && <div className="font-mono text-xs text-emerald-400">{status}</div>}
      </div>
    );
  }

  if (mode === 'text-redactor') {
    const redacted = redactInput
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
      .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED_IP]')
      .replace(/\b(?:sk|pk|ghp|gho|AIza)[A-Za-z0-9_-]{12,}\b/g, '[REDACTED_KEY]')
      .replace(/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED_JWT]')
      .replace(/\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?){2}\d{4}\b/g, '[REDACTED_PHONE]')
      .replace(/\b(?:\d[ -]*?){13,16}\b/g, '[REDACTED_CARD]');
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-mono uppercase">Original Logs / Text</label>
            <textarea
              value={redactInput}
              onChange={(e) => setRedactInput(e.target.value)}
              rows={9}
              className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-emerald-400 font-mono uppercase flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5" /> Sanitized Output
            </label>
            <textarea
              readOnly
              value={redacted}
              rows={9}
              className="w-full p-4 rounded-2xl recessed-input font-mono text-xs text-emerald-300"
            />
          </div>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(redacted);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="btn-prism px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied Redacted Text' : 'Copy Redacted Output'}
        </button>
      </div>
    );
  }

  if (mode === 'totp-generator') {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-5 max-w-xl">
        <div className="space-y-1.5">
          <label className="text-xs text-muted font-mono uppercase">Base32 2FA Secret Key</label>
          <input
            value={totpSecret}
            onChange={(e) => setTotpSecret(e.target.value)}
            placeholder="e.g. JBSWY3DPEHPK3PXP"
            className="w-full px-4 py-3 rounded-xl recessed-input font-mono text-sm uppercase"
          />
        </div>
        <div className="p-6 rounded-2xl recessed-input flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-muted uppercase flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-400" /> Live 6-Digit TOTP
            </div>
            <div className="font-mono text-4xl font-bold tracking-[0.22em] text-emerald-400 mt-1">
              {totpCode.slice(0, 3)} {totpCode.slice(3)}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold text-indigo-400">{totpRem}s</div>
            <div className="text-[11px] text-muted">refreshes</div>
          </div>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(totpCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="btn-prism px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied Code' : 'Copy 6-Digit Code'}
        </button>
      </div>
    );
  }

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
            className="px-5 py-2.5 rounded-xl glass-card hover:border-indigo-400/40 text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Unlock className="w-4 h-4 text-indigo-400" /> Decrypt (.lfenc)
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
          <span className="text-muted">Password Length</span>
          <span className="font-mono text-indigo-400">{pwLen} chars (~{Math.round(pwLen * 6.1)} bits entropy)</span>
        </div>
        <input type="range" min={8} max={64} value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="w-full" />
        <div className="flex gap-2">
          <button onClick={genPassword} className="btn-prism px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer">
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
          className="btn-prism px-4 py-2 rounded-xl text-xs cursor-pointer"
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
              <div className="text-indigo-400 font-semibold">{algo}</div>
              <div className="break-all text-muted mt-1">{val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
