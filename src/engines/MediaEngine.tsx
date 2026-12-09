import { useEffect, useRef, useState } from 'react';
import { Upload, Download, Camera } from 'lucide-react';
import type { DroppedPayload } from '../types/tool';

interface MediaEngineProps {
  mode: string;
  initialPayload?: DroppedPayload | null;
}

function encodeWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const len = buffer.length * numCh * 2 + 44;
  const view = new DataView(new ArrayBuffer(len));
  const writeStr = (off: number, s: string) => [...s].forEach((c, i) => view.setUint8(off + i, c.charCodeAt(0)));
  writeStr(0, 'RIFF');
  view.setUint32(4, len - 8, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, buffer.length * numCh * 2, true);
  let pos = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      pos += 2;
    }
  }
  return new Blob([view], { type: 'audio/wav' });
}

export function MediaEngine({ mode, initialPayload }: MediaEngineProps) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [reverse, setReverse] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [status, setStatus] = useState('');
  const [capturedFrame, setCapturedFrame] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadFile = (f: File) => {
    setFile(f);
    setUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
  };

  useEffect(() => {
    if (initialPayload?.files?.[0]) loadFile(initialPayload.files[0]);
  }, [initialPayload]);

  const processAudio = async () => {
    if (!file) return;
    setStatus('Decoding audio locally via Web Audio API...');
    try {
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
      const newLen = Math.max(1, Math.floor(decoded.length / speed));
      const out = ctx.createBuffer(decoded.numberOfChannels, newLen, decoded.sampleRate);
      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        const src = decoded.getChannelData(ch);
        const dst = out.getChannelData(ch);
        for (let i = 0; i < newLen; i++) {
          const srcIdx = Math.min(src.length - 1, Math.floor(i * speed));
          dst[i] = src[reverse ? src.length - 1 - srcIdx : srcIdx];
        }
      }
      const wav = encodeWav(out);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(wav);
      a.download = `localforge-${file.name.replace(/\.[^.]+$/, '')}.wav`;
      a.click();
      setStatus(`Exported processed WAV (${(wav.size / 1024).toFixed(1)} KB) locally.`);
      ctx.close();
    } catch (e) {
      setStatus(`Audio decode error: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    setCapturedFrame(c.toDataURL('image/png'));
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept={mode === 'audio' ? 'audio/*' : 'video/*'}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
      />
      <div onClick={() => fileRef.current?.click()} className="dropzone-glow rounded-2xl p-9 text-center cursor-pointer">
        <Upload className="w-7 h-7 text-sky-400 mx-auto mb-2" />
        <div className="font-display font-semibold text-sm">
          {file ? file.name : mode === 'audio' ? 'Select an audio file (MP3, WAV, M4A, OGG)' : 'Select a local video (MP4, WebM, MOV)'}
        </div>
      </div>

      {mode === 'audio' && url && (
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <audio controls src={url} className="w-full" />
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-slate-300">
              Speed / Pitch ({speed.toFixed(2)}x)
              <input type="range" min={0.5} max={2} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-sky-400" />
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} />
              Reverse Audio
            </label>
          </div>
          <button onClick={processAudio} className="px-4 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer">
            <Download className="w-4 h-4" /> Process & Export WAV
          </button>
          {status && <div className="font-mono text-xs text-emerald-300">{status}</div>}
        </div>
      )}

      {mode === 'video' && url && (
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <video ref={videoRef} controls src={url} className="w-full max-h-[400px] rounded-xl bg-black" />
          <button onClick={captureFrame} className="px-4 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer">
            <Camera className="w-4 h-4" /> Capture Current Frame (PNG)
          </button>
          {capturedFrame && (
            <div className="space-y-2">
              <img src={capturedFrame} alt="Captured frame" className="max-h-72 rounded-xl border border-white/10" />
              <a href={capturedFrame} download="localforge-frame.png" className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline">
                <Download className="w-3.5 h-3.5" /> Download Frame PNG
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
