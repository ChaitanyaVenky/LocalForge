import { useEffect, useRef, useState } from 'react';
import { Upload, Download, FolderArchive } from 'lucide-react';
import JSZip from 'jszip';
import type { DroppedPayload } from '../types/tool';

interface FileEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

function detectMagic(bytes: Uint8Array): string {
  const hex = [...bytes.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
  if (hex.startsWith('89 50 4E 47')) return 'PNG Image';
  if (hex.startsWith('FF D8 FF')) return 'JPEG Image';
  if (hex.startsWith('25 50 44 46')) return 'PDF Document';
  if (hex.startsWith('50 4B 03 04')) return 'ZIP / Office Archive';
  if (hex.startsWith('47 49 46 38')) return 'GIF Image';
  if (hex.startsWith('52 49 46 46')) return 'RIFF (WebP / WAV / AVI)';
  if (hex.startsWith('4C 46 52 47')) return 'LocalForge Encrypted (.lfenc)';
  return 'Binary / Plain Text';
}

export function FileEngine({ mode, initialPayload }: FileEngineProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [zipEntries, setZipEntries] = useState<{ name: string; dir: boolean }[]>([]);
  const [hexDump, setHexDump] = useState('');
  const [magicInfo, setMagicInfo] = useState('');
  const [dupes, setDupes] = useState<{ hash: string; names: string[] }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPayload?.files?.length) handleFiles(initialPayload.files);
  }, [initialPayload]);

  const handleFiles = async (list: File[]) => {
    setFiles(list);
    if (mode === 'inspector' && list[0]) {
      const buf = new Uint8Array(await list[0].slice(0, 512).arrayBuffer());
      setMagicInfo(`${detectMagic(buf)} · ${list[0].size.toLocaleString()} bytes`);
      const rows: string[] = [];
      for (let i = 0; i < buf.length; i += 16) {
        const chunk = buf.slice(i, i + 16);
        const hex = [...chunk].map((b) => b.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
        const ascii = [...chunk].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('');
        rows.push(`${i.toString(16).padStart(4, '0')}  ${hex}  ${ascii}`);
      }
      setHexDump(rows.join('\n'));
    } else if (mode === 'zip' && list[0]?.name.toLowerCase().endsWith('.zip')) {
      const z = await JSZip.loadAsync(list[0]);
      setZipEntries(Object.values(z.files).map((f) => ({ name: f.name, dir: f.dir })));
    } else if (mode === 'duplicates') {
      const map = new Map<string, string[]>();
      for (const f of list) {
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()));
        const h = [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
        map.set(h, [...(map.get(h) || []), f.name]);
      }
      setDupes([...map.entries()].map(([hash, names]) => ({ hash: hash.slice(0, 16), names })));
    }
  };

  const createZip = async () => {
    const zip = new JSZip();
    for (const f of files) zip.file(f.name, f);
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'localforge-archive.zip';
    a.click();
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        multiple={mode !== 'inspector'}
        className="hidden"
        onChange={(e) => handleFiles(Array.from(e.target.files || []))}
      />
      <div onClick={() => inputRef.current?.click()} className="dropzone-glow rounded-2xl p-9 text-center cursor-pointer">
        <Upload className="w-7 h-7 text-teal-400 mx-auto mb-2" />
        <div className="font-display font-semibold text-sm">
          {mode === 'zip' ? 'Select files to ZIP or drop a .zip to inspect' : 'Select local file(s)'}
        </div>
      </div>

      {mode === 'zip' && files.length > 0 && !files[0].name.toLowerCase().endsWith('.zip') && (
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div className="text-xs font-mono text-slate-300">{files.length} file(s) staged</div>
          <button
            onClick={createZip}
            className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Create & Download .zip
          </button>
        </div>
      )}

      {zipEntries.length > 0 && (
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <div className="font-mono text-xs text-teal-400 flex items-center gap-2">
            <FolderArchive className="w-4 h-4" /> {zipEntries.length} Archive Entries
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1 font-mono text-xs text-slate-300">
            {zipEntries.map((e) => (
              <div key={e.name} className="px-2.5 py-1.5 rounded bg-white/[0.03]">{e.name}</div>
            ))}
          </div>
        </div>
      )}

      {mode === 'inspector' && hexDump && (
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="font-mono text-xs text-emerald-400">Magic Signature: {magicInfo}</div>
          <pre className="p-4 rounded-xl recessed-input font-mono text-[11px] overflow-x-auto">{hexDump}</pre>
        </div>
      )}

      {mode === 'duplicates' && dupes.length > 0 && (
        <div className="space-y-2">
          {dupes.map((d) => (
            <div
              key={d.hash}
              className={`glass-card rounded-xl p-4 font-mono text-xs ${
                d.names.length > 1 ? 'border-amber-400/40 bg-amber-500/10' : ''
              }`}
            >
              <div className="text-sky-400">SHA-256: {d.hash}… {d.names.length > 1 ? '(DUPLICATE)' : '(UNIQUE)'}</div>
              <div className="text-slate-300 mt-1">{d.names.join(', ')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
