import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import type { DroppedPayload } from '../types/tool';

interface DataEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

const SAMPLE_CSV = `name,role,score,country
Ava,Engineer,94,US
Liam,Designer,88,UK
Maya,Founder,97,IN
Ava,Engineer,94,US
Noah,Analyst,82,DE`;

export function DataEngine({ mode, initialPayload }: DataEngineProps) {
  const [raw, setRaw] = useState(mode === 'stats' ? '12, 18, 22, 25, 25, 31, 40, 44, 52, 91' : SAMPLE_CSV);
  const [output, setOutput] = useState('');
  const [tableName, setTableName] = useState('records');
  const [targetDelim, setTargetDelim] = useState('\t');

  useEffect(() => {
    if (initialPayload?.text) setRaw(initialPayload.text);
    else if (initialPayload?.files?.[0]) {
      initialPayload.files[0].text().then(setRaw).catch(() => {});
    }
  }, [initialPayload]);

  const parsedCsv = useMemo(() => {
    if (mode === 'stats') return { headers: [], rows: [] as Record<string, string>[] };
    const res = Papa.parse<Record<string, string>>(raw.trim(), { header: true, skipEmptyLines: true });
    return { headers: res.meta.fields || [], rows: res.data || [] };
  }, [raw, mode]);

  const stats = useMemo(() => {
    if (mode !== 'stats') return null;
    const nums = raw
      .split(/[\s,;]+/)
      .map(Number)
      .filter((n) => !isNaN(n))
      .sort((a, b) => a - b);
    if (nums.length === 0) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(nums.length / 2);
    const median = nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
    const variance = nums.reduce((a, n) => a + (n - mean) ** 2, 0) / nums.length;
    const pct = (p: number) => nums[Math.min(nums.length - 1, Math.floor((p / 100) * nums.length))];
    return {
      count: nums.length,
      sum,
      mean,
      median,
      min: nums[0],
      max: nums[nums.length - 1],
      stdDev: Math.sqrt(variance),
      p90: pct(90),
    };
  }, [raw, mode]);

  if (mode === 'stats') {
    return (
      <div className="space-y-4">
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={4}
          placeholder="Paste numbers separated by commas, spaces, or newlines..."
          className="w-full p-4 rounded-2xl recessed-input font-mono text-sm"
        />
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
            {[
              ['Count', stats.count],
              ['Sum', stats.sum.toFixed(2)],
              ['Mean', stats.mean.toFixed(3)],
              ['Median', stats.median.toFixed(3)],
              ['Std Dev', stats.stdDev.toFixed(3)],
              ['Min', stats.min],
              ['Max', stats.max],
              ['P90', stats.p90],
            ].map(([label, val]) => (
              <div key={String(label)} className="glass-card rounded-xl p-4">
                <div className="text-[11px] text-slate-400 uppercase">{label}</div>
                <div className="text-lg font-bold text-sky-400 mt-1">{val}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const dedupeCsv = () => {
    const seen = new Set<string>();
    const unique = parsedCsv.rows.filter((r) => {
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    setRaw(Papa.unparse(unique));
  };

  const csvToJson = () => setOutput(JSON.stringify(parsedCsv.rows, null, 2));
  const jsonToCsv = () => {
    try {
      setOutput(Papa.unparse(JSON.parse(raw)));
    } catch {
      setOutput('Invalid JSON array');
    }
  };
  const toDelim = () => setOutput(Papa.unparse(parsedCsv.rows, { delimiter: targetDelim }));
  const toSql = () => {
    const sql = parsedCsv.rows
      .map((row) => {
        const cols = parsedCsv.headers.join(', ');
        const vals = parsedCsv.headers
          .map((h) => `'${String(row[h] ?? '').replace(/'/g, "''")}'`)
          .join(', ');
        return `INSERT INTO ${tableName} (${cols}) VALUES (${vals});`;
      })
      .join('\n');
    setOutput(sql);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {mode === 'csv-studio' && (
          <button onClick={dedupeCsv} className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">
            Remove Duplicate Rows
          </button>
        )}
        {mode === 'csv-json' && (
          <>
            <button onClick={csvToJson} className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">
              CSV → JSON
            </button>
            <button onClick={jsonToCsv} className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold cursor-pointer">
              JSON → CSV
            </button>
          </>
        )}
        {mode === 'delimiter' && (
          <>
            <select
              value={targetDelim}
              onChange={(e) => setTargetDelim(e.target.value)}
              className="px-3 py-2 rounded-xl recessed-input text-xs"
            >
              <option value={'\t'}>Tab (TSV)</option>
              <option value=";">Semicolon (;)</option>
              <option value="|">Pipe (|)</option>
              <option value=",">Comma (,)</option>
            </select>
            <button onClick={toDelim} className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">
              Convert Delimiter
            </button>
          </>
        )}
        {mode === 'to-sql' && (
          <>
            <input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="px-3 py-2 rounded-xl recessed-input font-mono text-xs"
              placeholder="Table name"
            />
            <button onClick={toSql} className="px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer">
              Generate SQL INSERTs
            </button>
          </>
        )}
        <span className="font-mono text-xs text-slate-400 ml-auto">
          {parsedCsv.rows.length} rows · {parsedCsv.headers.length} columns
        </span>
      </div>

      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={8}
        className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
      />

      {output && (
        <textarea
          readOnly
          value={output}
          rows={10}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
        />
      )}

      {mode === 'csv-studio' && parsedCsv.headers.length > 0 && (
        <div className="glass-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 font-mono text-sky-400">
              <tr>
                {parsedCsv.headers.map((h) => (
                  <th key={h} className="px-3.5 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {parsedCsv.rows.slice(0, 50).map((row, idx) => (
                <tr key={idx}>
                  {parsedCsv.headers.map((h) => (
                    <td key={h} className="px-3.5 py-2 text-slate-300">{row[h]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
