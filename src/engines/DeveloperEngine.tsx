import { useEffect, useMemo, useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import yaml from 'js-yaml';
import { format as formatSql } from 'sql-formatter';
import { diffLines } from 'diff';
import type { DroppedPayload } from '../types/tool';

interface DeveloperEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', ' ': '/',
};

function generateUuidV7(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const ts = BigInt(Date.now());
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function DeveloperEngine({ mode, initialPayload }: DeveloperEngineProps) {
  const [input, setInput] = useState(
    mode === 'json'
      ? '{\n  "app": "LocalForge",\n  "offline": true,\n  "apiKeysRequired": 0,\n  "platforms": ["Web", "Windows", "Android"]\n}'
      : mode === 'yaml'
        ? 'app: LocalForge\noffline: true\nplatforms:\n  - Web\n  - Windows\n  - Android'
        : mode === 'sql'
          ? 'select id, name, email from users where active = 1 order by created_at desc limit 25;'
          : mode === 'jwt'
            ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkxvY2FsRm9yZ2UiLCJpYXQiOjE3OTY4MDgwMDB9.signature'
            : mode === 'url'
              ? 'https://localforge.app/tools?utm_source=twitter&utm_medium=social&ref=home&q=hello%20world'
              : 'Hello LocalForge!',
  );
  const [inputB, setInputB] = useState('Hello LocalForge v2!\nRuns 100% locally.');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Regex state
  const [pattern, setPattern] = useState('([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState('gi');
  const [regexText, setRegexText] = useState('Contact team@localforge.app or security@example.org for details.');

  // Timestamp / Cron / Network / Playground
  const [epoch, setEpoch] = useState(String(Math.floor(Date.now() / 1000)));
  const [cron, setCron] = useState('*/15 * * * 1-5');
  const [cidr, setCidr] = useState('192.168.1.0/24');
  const [chmod, setChmod] = useState(0o755);
  const [uuids, setUuids] = useState<string[]>([]);
  const [htmlCode, setHtmlCode] = useState(
    '<style>body{font-family:sans-serif;background:#0f172a;color:#38bdf8;display:grid;place-items:center;height:90vh;margin:0}button{padding:10px 18px;border-radius:10px;border:0;background:#38bdf8;color:#090b10;font-weight:700;cursor:pointer}</style>\n<h2>LocalForge Sandbox</h2>\n<button onclick="this.textContent=\'Executed locally!\'">Click Me</button>',
  );

  useEffect(() => {
    if (initialPayload?.text) setInput(initialPayload.text);
    else if (initialPayload?.files?.[0]) {
      initialPayload.files[0].text().then(setInput).catch(() => {});
    }
  }, [initialPayload]);

  const copyOut = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  // JSON helpers
  const runJson = (action: 'format' | 'minify' | 'sort' | 'ts') => {
    setError('');
    try {
      const parsed = JSON.parse(input);
      if (action === 'format') setOutput(JSON.stringify(parsed, null, 2));
      if (action === 'minify') setOutput(JSON.stringify(parsed));
      if (action === 'sort') {
        const sortObj = (v: unknown): unknown =>
          Array.isArray(v)
            ? v.map(sortObj)
            : v && typeof v === 'object'
              ? Object.fromEntries(Object.keys(v as Record<string, unknown>).sort().map((k) => [k, sortObj((v as Record<string, unknown>)[k])]))
              : v;
        setOutput(JSON.stringify(sortObj(parsed), null, 2));
      }
      if (action === 'ts') {
        const infer = (v: unknown): string => {
          if (v === null) return 'null';
          if (Array.isArray(v)) return `${v.length ? infer(v[0]) : 'unknown'}[]`;
          if (typeof v === 'object') {
            return `{\n${Object.entries(v as Record<string, unknown>)
              .map(([k, val]) => `  ${k}: ${infer(val)};`)
              .join('\n')}\n}`;
          }
          return typeof v;
        };
        setOutput(`export interface RootObject ${infer(parsed)}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  // Regex matches
  const regexMatches = useMemo(() => {
    if (mode !== 'regex') return [];
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
      return [...regexText.matchAll(re)].map((m) => ({ match: m[0], index: m.index ?? 0, groups: m.slice(1) }));
    } catch {
      return [];
    }
  }, [mode, pattern, flags, regexText]);

  // Diff
  const diffResult = useMemo(() => (mode === 'diff' ? diffLines(input, inputB) : []), [mode, input, inputB]);

  // CIDR calc
  const cidrInfo = useMemo(() => {
    const [ipStr, prefixStr] = cidr.split('/');
    const prefix = Number(prefixStr);
    const parts = (ipStr || '').split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => isNaN(n) || n < 0 || n > 255) || isNaN(prefix) || prefix < 0 || prefix > 32) {
      return null;
    }
    const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const net = (ipInt & mask) >>> 0;
    const bcast = (net | ~mask) >>> 0;
    const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const hosts = prefix >= 31 ? Math.pow(2, 32 - prefix) : Math.pow(2, 32 - prefix) - 2;
    return { network: toIp(net), broadcast: toIp(bcast), mask: toIp(mask), hosts };
  }, [cidr]);

  if (mode === 'regex') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Regular expression"
            className="md:col-span-3 px-3.5 py-2.5 rounded-xl recessed-input font-mono text-sm"
          />
          <input
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            placeholder="Flags (gi)"
            className="px-3.5 py-2.5 rounded-xl recessed-input font-mono text-sm"
          />
        </div>
        <textarea
          value={regexText}
          onChange={(e) => setRegexText(e.target.value)}
          rows={6}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-sm"
        />
        <div className="glass-card rounded-2xl p-4 space-y-2">
          <div className="font-mono text-xs text-sky-400">{regexMatches.length} match(es) found</div>
          {regexMatches.map((m, i) => (
            <div key={i} className="px-3 py-2 rounded-lg bg-white/[0.03] font-mono text-xs flex justify-between">
              <span className="text-emerald-300">{m.match}</span>
              <span className="text-slate-500">index {m.index}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'diff') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="Original text"
            className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
          />
          <textarea
            value={inputB}
            onChange={(e) => setInputB(e.target.value)}
            rows={8}
            placeholder="Modified text"
            className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
          />
        </div>
        <div className="glass-card rounded-2xl p-4 font-mono text-xs space-y-0.5 overflow-x-auto">
          {diffResult.map((part, idx) => (
            <pre
              key={idx}
              className={`px-2 py-0.5 rounded whitespace-pre-wrap ${
                part.added ? 'bg-emerald-500/15 text-emerald-300' : part.removed ? 'bg-rose-500/15 text-rose-300' : 'text-slate-400'
              }`}
            >
              {part.added ? '+ ' : part.removed ? '- ' : '  '}
              {part.value}
            </pre>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'uuid') {
    const gen = (type: 'v4' | 'v7' | 'nano') => {
      const list = Array.from({ length: 10 }, () => {
        if (type === 'v4') return crypto.randomUUID();
        if (type === 'v7') return generateUuidV7();
        const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
        const b = new Uint8Array(21);
        crypto.getRandomValues(b);
        return [...b].map((x) => chars[x % chars.length]).join('');
      });
      setUuids(list);
    };
    return (
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => gen('v4')} className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">
            Generate 10 UUID v4
          </button>
          <button onClick={() => gen('v7')} className="px-4 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-medium cursor-pointer">
            Generate 10 UUID v7 (Time-Sorted)
          </button>
          <button onClick={() => gen('nano')} className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-medium cursor-pointer">
            Generate 10 NanoIDs
          </button>
        </div>
        {uuids.length > 0 && (
          <textarea
            readOnly
            value={uuids.join('\n')}
            rows={10}
            className="w-full p-4 rounded-xl recessed-input font-mono text-xs"
          />
        )}
      </div>
    );
  }

  if (mode === 'timestamp') {
    const n = Number(epoch);
    const ms = Math.abs(n) > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    return (
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex gap-2">
          <input
            value={epoch}
            onChange={(e) => setEpoch(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl recessed-input font-mono text-sm"
          />
          <button
            onClick={() => setEpoch(String(Math.floor(Date.now() / 1000)))}
            className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Now
          </button>
        </div>
        {!isNaN(d.getTime()) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-white/[0.03]">ISO 8601: {d.toISOString()}</div>
            <div className="p-3 rounded-xl bg-white/[0.03]">Local: {d.toLocaleString()}</div>
            <div className="p-3 rounded-xl bg-white/[0.03]">UTC: {d.toUTCString()}</div>
            <div className="p-3 rounded-xl bg-white/[0.03]">Milliseconds: {d.getTime()}</div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'cron') {
    const parts = cron.trim().split(/\s+/);
    return (
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <input
          value={cron}
          onChange={(e) => setCron(e.target.value)}
          className="w-full px-4 py-3 rounded-xl recessed-input font-mono text-lg text-sky-300"
        />
        <div className="grid grid-cols-5 gap-2 text-center font-mono text-xs">
          {['Minute', 'Hour', 'Day (M)', 'Month', 'Day (W)'].map((lbl, i) => (
            <div key={lbl} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              <div className="text-sky-400 text-sm font-bold">{parts[i] || '—'}</div>
              <div className="text-[10px] text-slate-400 mt-1">{lbl}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'network') {
    const octal = chmod.toString(8).padStart(3, '0');
    const sym = [6, 3, 0]
      .map((s) => `${chmod & (4 << s) ? 'r' : '-'}${chmod & (2 << s) ? 'w' : '-'}${chmod & (1 << s) ? 'x' : '-'}`)
      .join('');
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="font-display font-semibold text-sm">IPv4 Subnet / CIDR Calculator</div>
          <input
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            className="w-full px-3 py-2 rounded-xl recessed-input font-mono text-sm"
          />
          {cidrInfo && (
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-white/[0.03]">Network: {cidrInfo.network}</div>
              <div className="p-2.5 rounded-lg bg-white/[0.03]">Broadcast: {cidrInfo.broadcast}</div>
              <div className="p-2.5 rounded-lg bg-white/[0.03]">Netmask: {cidrInfo.mask}</div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-300">Usable Hosts: {cidrInfo.hosts.toLocaleString()}</div>
            </div>
          )}
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="font-display font-semibold text-sm">Unix chmod Calculator</div>
          <div className="font-mono text-lg text-sky-400">
            chmod {octal} <span className="text-slate-400 text-sm">({sym})</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { name: 'Owner', shift: 6 },
              { name: 'Group', shift: 3 },
              { name: 'Public', shift: 0 },
            ].map((g) => (
              <div key={g.name} className="p-2.5 rounded-xl bg-white/[0.03] space-y-1.5">
                <div className="font-semibold text-slate-300">{g.name}</div>
                {[
                  { l: 'Read (4)', b: 4 },
                  { l: 'Write (2)', b: 2 },
                  { l: 'Exec (1)', b: 1 },
                ].map((p) => (
                  <label key={p.l} className="flex items-center gap-1.5 cursor-pointer text-slate-400">
                    <input
                      type="checkbox"
                      checked={Boolean(chmod & (p.b << g.shift))}
                      onChange={() => setChmod((c) => c ^ (p.b << g.shift))}
                    />
                    {p.l}
                  </label>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'playground') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          value={htmlCode}
          onChange={(e) => setHtmlCode(e.target.value)}
          rows={15}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
        />
        <iframe
          title="LocalForge Sandbox"
          sandbox="allow-scripts"
          srcDoc={htmlCode}
          className="w-full min-h-[340px] rounded-2xl border border-white/10 bg-[#0f172a]"
        />
      </div>
    );
  }

  // Default Transform UI (JSON, YAML, SQL, JWT, Base64, URL, Encoders)
  const runTransform = (action: string) => {
    setError('');
    try {
      if (mode === 'yaml') {
        if (action === 'to-json') setOutput(JSON.stringify(yaml.load(input), null, 2));
        else setOutput(yaml.dump(JSON.parse(input)));
      } else if (mode === 'sql') {
        if (action === 'format') setOutput(formatSql(input));
        else setOutput(input.replace(/\s+/g, ' ').trim());
      } else if (mode === 'jwt') {
        const [h, p] = input.trim().split('.');
        const dec = (s: string) => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
        setOutput(JSON.stringify({ header: dec(h), payload: dec(p) }, null, 2));
      } else if (mode === 'base64') {
        if (action === 'encode') setOutput(btoa(unescape(encodeURIComponent(input))));
        else setOutput(decodeURIComponent(escape(atob(input.trim()))));
      } else if (mode === 'url') {
        if (action === 'encode') setOutput(encodeURIComponent(input));
        else if (action === 'decode') setOutput(decodeURIComponent(input));
        else if (action === 'clean') {
          const u = new URL(input.trim());
          [...u.searchParams.keys()].forEach((k) => {
            if (/^(utm_|fbclid|gclid|mc_cid|mc_eid|ref)/i.test(k)) u.searchParams.delete(k);
          });
          setOutput(u.toString());
        }
      } else if (mode === 'encoders') {
        if (action === 'hex') setOutput([...new TextEncoder().encode(input)].map((b) => b.toString(16).padStart(2, '0')).join(' '));
        else if (action === 'bin') setOutput([...new TextEncoder().encode(input)].map((b) => b.toString(2).padStart(8, '0')).join(' '));
        else if (action === 'rot13') setOutput(input.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c.charCodeAt(0) + 13) ? c.charCodeAt(0) + 13 : c.charCodeAt(0) - 13)));
        else if (action === 'morse') setOutput(input.toUpperCase().split('').map((c) => MORSE[c] || c).join(' '));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {mode === 'json' && (
          <>
            <Btn primary onClick={() => runJson('format')}>Format / Beautify</Btn>
            <Btn onClick={() => runJson('minify')}>Minify</Btn>
            <Btn onClick={() => runJson('sort')}>Sort Keys</Btn>
            <Btn onClick={() => runJson('ts')}>To TypeScript</Btn>
          </>
        )}
        {mode === 'yaml' && (
          <>
            <Btn primary onClick={() => runTransform('to-json')}>YAML → JSON</Btn>
            <Btn onClick={() => runTransform('to-yaml')}>JSON → YAML</Btn>
          </>
        )}
        {mode === 'sql' && (
          <>
            <Btn primary onClick={() => runTransform('format')}>Format SQL</Btn>
            <Btn onClick={() => runTransform('minify')}>Minify SQL</Btn>
          </>
        )}
        {mode === 'jwt' && <Btn primary onClick={() => runTransform('decode')}>Decode JWT</Btn>}
        {mode === 'base64' && (
          <>
            <Btn primary onClick={() => runTransform('encode')}>Encode Base64</Btn>
            <Btn onClick={() => runTransform('decode')}>Decode Base64</Btn>
          </>
        )}
        {mode === 'url' && (
          <>
            <Btn primary onClick={() => runTransform('clean')}>Strip UTM / Trackers</Btn>
            <Btn onClick={() => runTransform('encode')}>URL Encode</Btn>
            <Btn onClick={() => runTransform('decode')}>URL Decode</Btn>
          </>
        )}
        {mode === 'encoders' && (
          <>
            <Btn primary onClick={() => runTransform('hex')}>To Hex</Btn>
            <Btn onClick={() => runTransform('bin')}>To Binary</Btn>
            <Btn onClick={() => runTransform('rot13')}>ROT13</Btn>
            <Btn onClick={() => runTransform('morse')}>To Morse</Btn>
          </>
        )}
      </div>

      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 font-mono text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={13}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
        />
        <div className="relative">
          <textarea
            readOnly
            value={output}
            rows={13}
            placeholder="Output appears here..."
            className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
          />
          {output && (
            <button
              onClick={() => copyOut(output)}
              className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-xs flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Btn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
        primary
          ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
          : 'glass-card hover:border-sky-400/40 text-slate-200'
      }`}
    >
      {children}
    </button>
  );
}
