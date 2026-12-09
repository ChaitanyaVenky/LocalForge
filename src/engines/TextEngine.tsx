import { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { DroppedPayload } from '../types/tool';

interface TextEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

const SAMPLE_MD = `# LocalForge Markdown Studio

Write **Markdown** with a live, *sanitized* HTML preview — 100% offline.

- Zero uploads
- Zero tracking
- Safe XSS-sanitized rendering`;

function toFancy(text: string, offsetUpper: number, offsetLower: number): string {
  return [...text]
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(offsetUpper + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(offsetLower + (code - 97));
      return ch;
    })
    .join('');
}

export function TextEngine({ mode, initialPayload }: TextEngineProps) {
  const [text, setText] = useState(
    mode === 'markdown'
      ? SAMPLE_MD
      : mode === 'extract'
        ? 'Reach us at hello@localforge.app or https://github.com/localforge #offline @builder 2026'
        : 'LocalForge runs every tool locally on Windows, Android, and Web.',
  );

  useEffect(() => {
    if (initialPayload?.text) setText(initialPayload.text);
  }, [initialPayload]);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const lines = text ? text.split('\n').length : 0;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
    const bytes = new TextEncoder().encode(text).length;
    return { words, chars, charsNoSpace, lines, sentences, bytes, readMin: Math.max(1, Math.ceil(words / 200)) };
  }, [text]);

  if (mode === 'markdown') {
    const html = DOMPurify.sanitize(marked.parse(text) as string);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={16}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
        />
        <div
          className="glass-card rounded-2xl p-5 prose prose-invert prose-sm max-w-none overflow-y-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  }

  if (mode === 'case') {
    const words = text.trim().split(/[\s_-]+/).filter(Boolean);
    const items = [
      ['UPPERCASE', text.toUpperCase()],
      ['lowercase', text.toLowerCase()],
      ['Title Case', words.map((w) => w[0]?.toUpperCase() + w.slice(1).toLowerCase()).join(' ')],
      ['camelCase', words.map((w, i) => (i === 0 ? w.toLowerCase() : w[0]?.toUpperCase() + w.slice(1).toLowerCase())).join('')],
      ['PascalCase', words.map((w) => w[0]?.toUpperCase() + w.slice(1).toLowerCase()).join('')],
      ['snake_case', words.map((w) => w.toLowerCase()).join('_')],
      ['kebab-case', words.map((w) => w.toLowerCase()).join('-')],
      ['CONSTANT_CASE', words.map((w) => w.toUpperCase()).join('_')],
      ['URL Slug', text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')],
    ];
    return (
      <div className="space-y-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="w-full p-4 rounded-2xl recessed-input text-sm" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {items.map(([label, val]) => (
            <button
              key={label}
              onClick={() => navigator.clipboard.writeText(val)}
              className="glass-card glass-card-interactive rounded-xl p-3.5 text-left cursor-pointer"
            >
              <div className="font-mono text-[10px] text-sky-400 uppercase">{label}</div>
              <div className="text-xs mt-1 truncate font-mono">{val || '—'}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'fancy') {
    const styles = [
      ['Mathematical Bold', toFancy(text, 0x1d400, 0x1d41a)],
      ['Mathematical Italic', toFancy(text, 0x1d434, 0x1d44e)],
      ['Bold Script', toFancy(text, 0x1d4d0, 0x1d4ea)],
      ['Monospace Unicode', toFancy(text, 0x1d670, 0x1d68a)],
      ['Double-Struck', toFancy(text, 0x1d538, 0x1d552)],
      ['Reversed', [...text].reverse().join('')],
    ];
    return (
      <div className="space-y-4">
        <input value={text} onChange={(e) => setText(e.target.value)} className="w-full px-4 py-3 rounded-xl recessed-input text-sm" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {styles.map(([name, val]) => (
            <button
              key={name}
              onClick={() => navigator.clipboard.writeText(val)}
              className="glass-card glass-card-interactive p-4 rounded-xl text-left cursor-pointer"
            >
              <div className="font-mono text-[10px] text-sky-400">{name} (click to copy)</div>
              <div className="text-base mt-1">{val}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'lorem') {
    const block =
      'LocalForge crafts private, instant local utilities directly on your hardware without cloud uploads or latency. Every byte stays encrypted and isolated inside your device memory.';
    return (
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex gap-2">
          {[1, 3, 5].map((n) => (
            <button
              key={n}
              onClick={() => setText(Array.from({ length: n }, () => block).join('\n\n'))}
              className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
            >
              {n} Paragraph{n > 1 ? 's' : ''}
            </button>
          ))}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} className="w-full p-4 rounded-xl recessed-input text-sm" />
      </div>
    );
  }

  if (mode === 'extract') {
    const emails = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const urls = text.match(/https?:\/\/[^\s]+/g) || [];
    const hashtags = text.match(/#[a-zA-Z0-9_]+/g) || [];
    const numbers = text.match(/\b\d+(\.\d+)?\b/g) || [];
    return (
      <div className="space-y-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className="w-full p-4 rounded-2xl recessed-input text-sm" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
          {[
            ['Emails', emails],
            ['URLs', urls],
            ['Hashtags', hashtags],
            ['Numbers', numbers],
          ].map(([label, list]) => (
            <div key={String(label)} className="glass-card rounded-xl p-4 space-y-1.5">
              <div className="text-sky-400 font-semibold">{label as string} ({(list as string[]).length})</div>
              {(list as string[]).map((v, i) => (
                <div key={i} className="truncate text-slate-300">{v}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Analyzer & Line Cleaner
  const lineOp = (op: 'dedupe' | 'sort' | 'reverse' | 'trim' | 'no-empty') => {
    let lines = text.split('\n');
    if (op === 'dedupe') lines = [...new Set(lines)];
    if (op === 'sort') lines = [...lines].sort((a, b) => a.localeCompare(b));
    if (op === 'reverse') lines = [...lines].reverse();
    if (op === 'trim') lines = lines.map((l) => l.trim());
    if (op === 'no-empty') lines = lines.filter((l) => l.trim().length > 0);
    setText(lines.join('\n'));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 font-mono text-xs">
        {[
          ['Words', stats.words],
          ['Chars', stats.chars],
          ['No Spaces', stats.charsNoSpace],
          ['Lines', stats.lines],
          ['Bytes', stats.bytes],
          ['Read Time', `${stats.readMin}m`],
        ].map(([k, v]) => (
          <div key={String(k)} className="glass-card rounded-xl p-3">
            <div className="text-[10px] text-slate-400 uppercase">{k}</div>
            <div className="text-base font-bold text-sky-400 mt-0.5">{v}</div>
          </div>
        ))}
      </div>
      {mode === 'lines' && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => lineOp('dedupe')} className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">Deduplicate</button>
          <button onClick={() => lineOp('sort')} className="px-3 py-1.5 rounded-xl glass-card text-xs cursor-pointer">Sort A→Z</button>
          <button onClick={() => lineOp('reverse')} className="px-3 py-1.5 rounded-xl glass-card text-xs cursor-pointer">Reverse</button>
          <button onClick={() => lineOp('trim')} className="px-3 py-1.5 rounded-xl glass-card text-xs cursor-pointer">Trim Spaces</button>
          <button onClick={() => lineOp('no-empty')} className="px-3 py-1.5 rounded-xl glass-card text-xs cursor-pointer">Remove Empty</button>
        </div>
      )}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        className="w-full p-4 rounded-2xl recessed-input font-mono text-sm"
      />
    </div>
  );
}
