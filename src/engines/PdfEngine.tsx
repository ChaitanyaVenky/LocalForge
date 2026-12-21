import { useEffect, useRef, useState } from 'react';
import { Upload, Download, FileText, Trash2, Loader2 } from 'lucide-react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { DroppedPayload } from '../types/tool';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

function downloadBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

export function PdfEngine({ mode, initialPayload }: PdfEngineProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [rangeStr, setRangeStr] = useState('1-2');
  const [rotateDeg, setRotateDeg] = useState(90);
  const [reverseOrder, setReverseOrder] = useState(false);
  const [watermark, setWatermark] = useState('CONFIDENTIAL — LOCALFORGE');
  const [plainText, setPlainText] = useState('LocalForge\n\nThis PDF was generated 100% locally on your device with zero uploads.');
  const [extractedText, setExtractedText] = useState('');
  const [renderedImages, setRenderedImages] = useState<string[]>([]);
  const [meta, setMeta] = useState({ title: '', author: '', subject: '', pages: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (initialPayload?.files?.length) {
      setFiles(initialPayload.files);
    }
  }, [initialPayload]);

  const parseRanges = (str: string, max: number): number[] => {
    const out = new Set<number>();
    str.split(',').forEach((part) => {
      const p = part.trim();
      if (p.includes('-')) {
        const [a, b] = p.split('-').map((n) => parseInt(n.trim(), 10));
        if (!isNaN(a) && !isNaN(b)) {
          for (let i = Math.max(1, a); i <= Math.min(max, b); i++) out.add(i - 1);
        }
      } else {
        const n = parseInt(p, 10);
        if (!isNaN(n) && n >= 1 && n <= max) out.add(n - 1);
      }
    });
    return [...out];
  };

  const runAction = async () => {
    setBusy(true);
    setStatus('');
    try {
      if (mode === 'text-to-pdf') {
        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        let page = pdf.addPage([595, 842]);
        let y = 790;
        for (const line of plainText.split('\n')) {
          if (y < 50) {
            page = pdf.addPage([595, 842]);
            y = 790;
          }
          page.drawText(line.slice(0, 95), { x: 48, y, size: 11, font, color: rgb(0.1, 0.1, 0.12) });
          y -= 18;
        }
        downloadBytes(await pdf.save(), 'localforge-text.pdf');
        setStatus('Generated PDF locally.');
        return;
      }

      if (files.length === 0) {
        setStatus('Please select at least one file first.');
        return;
      }

      if (mode === 'merge') {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        downloadBytes(await merged.save(), 'localforge-merged.pdf');
        setStatus(`Merged ${files.length} PDFs (${merged.getPageCount()} total pages).`);
      } else if (mode === 'split') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const indices = parseRanges(rangeStr, src.getPageCount());
        if (indices.length === 0) throw new Error('No valid pages in range.');
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, indices);
        pages.forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), 'localforge-extracted.pdf');
        setStatus(`Extracted ${indices.length} page(s).`);
      } else if (mode === 'rotate') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const pages = doc.getPages();
        pages.forEach((p) => p.setRotation(degrees((p.getRotation().angle + rotateDeg) % 360)));
        if (reverseOrder) {
          const rev = await PDFDocument.create();
          const copied = await rev.copyPages(doc, doc.getPageIndices().reverse());
          copied.forEach((p) => rev.addPage(p));
          downloadBytes(await rev.save(), 'localforge-rotated-reversed.pdf');
        } else {
          downloadBytes(await doc.save(), 'localforge-rotated.pdf');
        }
        setStatus('Updated PDF page orientation locally.');
      } else if (mode === 'watermark') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        for (const page of doc.getPages()) {
          const { width, height } = page.getSize();
          page.drawText(watermark, {
            x: width * 0.12,
            y: height * 0.45,
            size: Math.min(44, width / 14),
            font,
            color: rgb(0.55, 0.6, 0.7),
            opacity: 0.28,
            rotate: degrees(35),
          });
        }
        downloadBytes(await doc.save(), 'localforge-watermarked.pdf');
        setStatus('Added diagonal watermark to all pages.');
      } else if (mode === 'page-numbers') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const total = doc.getPageCount();
        doc.getPages().forEach((page, i) => {
          const { width } = page.getSize();
          page.drawText(`Page ${i + 1} of ${total}`, {
            x: width / 2 - 28,
            y: 22,
            size: 10,
            font,
            color: rgb(0.35, 0.35, 0.4),
          });
        });
        downloadBytes(await doc.save(), 'localforge-numbered.pdf');
        setStatus(`Added page numbers to ${total} pages.`);
      } else if (mode === 'compress') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const bytes = await doc.save({ useObjectStreams: true });
        downloadBytes(bytes, 'localforge-optimized.pdf');
        const saved = Math.max(0, files[0].size - bytes.byteLength);
        setStatus(`Optimized PDF (${(bytes.byteLength / 1024).toFixed(1)} KB, saved ${(saved / 1024).toFixed(1)} KB).`);
      } else if (mode === 'metadata') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        doc.setTitle(meta.title);
        doc.setAuthor(meta.author);
        doc.setSubject(meta.subject);
        doc.setProducer('LocalForge');
        doc.setCreator('LocalForge');
        downloadBytes(await doc.save(), 'localforge-metadata.pdf');
        setStatus('Saved updated PDF metadata locally.');
      } else if (mode === 'images-to-pdf') {
        const pdf = await PDFDocument.create();
        for (const f of files) {
          const bytes = await f.arrayBuffer();
          const img = f.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        downloadBytes(await pdf.save(), 'localforge-images.pdf');
        setStatus(`Created PDF from ${files.length} image(s).`);
      } else if (mode === 'pdf-sign') {
        const sigCanvas = sigCanvasRef.current;
        if (!sigCanvas) throw new Error('Draw your signature first.');
        const sigDataUrl = sigCanvas.toDataURL('image/png');
        const sigBytes = await fetch(sigDataUrl).then((r) => r.arrayBuffer());
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const sigImg = await doc.embedPng(sigBytes);
        const pages = doc.getPages();
        const lastPage = pages[pages.length - 1];
        const { width } = lastPage.getSize();
        lastPage.drawImage(sigImg, { x: width - 210, y: 42, width: 170, height: 68 });
        downloadBytes(await doc.save(), 'localforge-signed.pdf');
        setStatus('Stamped handwritten signature onto final page locally.');
      } else if (mode === 'pdf-to-text') {
        const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
        let full = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const line = content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
          full += `--- Page ${i} ---\n${line}\n\n`;
        }
        setExtractedText(full.trim());
        setStatus(`Extracted text from ${pdf.numPages} page(s).`);
      } else if (mode === 'pdf-to-images') {
        const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const urls: string[] = [];
        for (let i = 1; i <= Math.min(pdf.numPages, 20); i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
          urls.push(canvas.toDataURL('image/png'));
        }
        setRenderedImages(urls);
        setStatus(`Rendered ${urls.length} page(s) as PNG locally.`);
      }
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const inspectMeta = async (f: File) => {
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setMeta({
        title: doc.getTitle() || '',
        author: doc.getAuthor() || '',
        subject: doc.getSubject() || '',
        pages: doc.getPageCount(),
      });
    } catch {
      // ignore
    }
  };

  const accept = mode === 'images-to-pdf' ? 'image/png,image/jpeg' : 'application/pdf';

  return (
    <div className="space-y-5">
      {mode === 'text-to-pdf' ? (
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <textarea
            value={plainText}
            onChange={(e) => setPlainText(e.target.value)}
            rows={10}
            className="w-full p-4 rounded-xl recessed-input font-mono text-sm"
          />
          <button
            onClick={runAction}
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Generate PDF
          </button>
        </div>
      ) : (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={mode === 'merge' || mode === 'images-to-pdf'}
            className="hidden"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              setFiles((prev) => (mode === 'merge' || mode === 'images-to-pdf' ? [...prev, ...list] : list));
              if (mode === 'metadata' && list[0]) inspectMeta(list[0]);
            }}
          />

          <div
            onClick={() => inputRef.current?.click()}
            className="dropzone-glow rounded-2xl p-8 text-center cursor-pointer"
          >
            <Upload className="w-7 h-7 text-rose-400 mx-auto mb-2" />
            <div className="font-display font-semibold text-base">
              {mode === 'images-to-pdf' ? 'Select PNG / JPEG images' : 'Select PDF file(s)'}
            </div>
            <p className="text-xs text-slate-400 mt-1">Processed locally with pdf-lib & pdf.js — never uploaded</p>
          </div>

          {files.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="space-y-2">
                {files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                      <span className="truncate">{f.name}</span>
                      <span className="font-mono text-slate-500">({(f.size / 1024).toFixed(1)} KB)</span>
                    </span>
                    <button
                      onClick={() => setFiles((arr) => arr.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {mode === 'split' && (
                <div>
                  <label className="text-xs text-slate-400">Page ranges (e.g. 1-3, 5)</label>
                  <input
                    value={rangeStr}
                    onChange={(e) => setRangeStr(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl recessed-input font-mono text-sm"
                  />
                </div>
              )}

              {mode === 'rotate' && (
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={rotateDeg}
                    onChange={(e) => setRotateDeg(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl recessed-input text-sm"
                  >
                    <option value={90}>Rotate 90° CW</option>
                    <option value={180}>Rotate 180°</option>
                    <option value={270}>Rotate 270° CW</option>
                    <option value={0}>0° (No rotation)</option>
                  </select>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reverseOrder}
                      onChange={(e) => setReverseOrder(e.target.checked)}
                    />
                    Reverse page order
                  </label>
                </div>
              )}

              {mode === 'watermark' && (
                <input
                  value={watermark}
                  onChange={(e) => setWatermark(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl recessed-input text-sm"
                  placeholder="Watermark text"
                />
              )}

              {mode === 'pdf-sign' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Draw your signature below (stamps bottom-right of last page)</span>
                    <button
                      type="button"
                      onClick={() => {
                        const c = sigCanvasRef.current;
                        c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                      }}
                      className="text-indigo-400 hover:underline cursor-pointer"
                    >
                      Clear Pad
                    </button>
                  </div>
                  <canvas
                    ref={sigCanvasRef}
                    width={420}
                    height={150}
                    onPointerDown={(e) => {
                      drawingRef.current = true;
                      const c = sigCanvasRef.current;
                      if (!c) return;
                      const r = c.getBoundingClientRect();
                      const ctx = c.getContext('2d')!;
                      ctx.strokeStyle = '#0f172a';
                      ctx.lineWidth = 3;
                      ctx.lineCap = 'round';
                      ctx.beginPath();
                      ctx.moveTo(((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height);
                    }}
                    onPointerMove={(e) => {
                      if (!drawingRef.current || !sigCanvasRef.current) return;
                      const c = sigCanvasRef.current;
                      const r = c.getBoundingClientRect();
                      const ctx = c.getContext('2d')!;
                      ctx.lineTo(((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height);
                      ctx.stroke();
                    }}
                    onPointerUp={() => {
                      drawingRef.current = false;
                    }}
                    className="w-full max-w-md h-36 rounded-xl bg-white border border-white/20 touch-none cursor-crosshair"
                  />
                </div>
              )}

              {mode === 'metadata' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    value={meta.title}
                    onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                    placeholder="Title (leave blank to strip)"
                    className="px-3 py-2 rounded-xl recessed-input text-sm"
                  />
                  <input
                    value={meta.author}
                    onChange={(e) => setMeta({ ...meta, author: e.target.value })}
                    placeholder="Author (leave blank to strip)"
                    className="px-3 py-2 rounded-xl recessed-input text-sm"
                  />
                  <input
                    value={meta.subject}
                    onChange={(e) => setMeta({ ...meta, subject: e.target.value })}
                    placeholder="Subject"
                    className="px-3 py-2 rounded-xl recessed-input text-sm"
                  />
                </div>
              )}

              <button
                onClick={runAction}
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {busy ? 'Processing locally...' : 'Run Local PDF Engine'}
              </button>
            </div>
          )}
        </>
      )}

      {status && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs font-mono">
          {status}
        </div>
      )}

      {extractedText && (
        <textarea
          readOnly
          value={extractedText}
          rows={12}
          className="w-full p-4 rounded-2xl recessed-input font-mono text-xs"
        />
      )}

      {renderedImages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderedImages.map((src, i) => (
            <div key={i} className="glass-card rounded-xl p-3 space-y-2">
              <img src={src} alt={`Page ${i + 1}`} className="w-full rounded-lg border border-white/10" />
              <a
                href={src}
                download={`page-${i + 1}.png`}
                className="block text-center py-1.5 rounded-lg bg-sky-500/20 text-sky-300 text-xs font-medium"
              >
                Download Page {i + 1} PNG
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
