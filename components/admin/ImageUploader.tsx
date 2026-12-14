'use client';
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';

const BUCKET = 'product-images';

async function shrink(file: File, max = 1800): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not process the image'))), 'image/webp', 0.86));
}

export default function ImageUploader({ value, onChange, single = false, folder = 'products' }: { value: string[]; onChange: (v: string[]) => void; single?: boolean; folder?: string }) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) { setError('Choose image files (JPG, PNG or WebP).'); return; }
    setError(''); setBusy(list.length);
    const db = browserDb(); const added: string[] = [];
    for (const f of single ? list.slice(0, 1) : list) {
      try {
        const blob = await shrink(f);
        const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
        const path = `${folder}/${crypto.randomUUID()}.${ext}`;
        const { error: e } = await db.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
        if (e) throw e;
        added.push(db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
      } catch (e) {
        setError(`${f.name}: ${e instanceof Error ? e.message : 'upload failed'}. Check that you are signed in as an admin.`);
      }
      setBusy((b) => b - 1);
    }
    setBusy(0);
    if (added.length) onChange(single ? added : [...value, ...added]);
  }
  const move = (i: number, d: number) => { const a = [...value]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };

  return (
    <div>
      {value.length > 0 && (
        <ul className={`mb-4 grid gap-3 ${single ? 'grid-cols-1 sm:max-w-xs' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
          {value.map((src, i) => (
            <li key={src} className="border border-stone">
              <div className="aspect-[4/5] bg-fog"><img src={src} alt="" className="h-full w-full object-cover" /></div>
              <div className="flex items-center justify-between p-1.5 text-sm">
                <span className="px-1 text-graphite">{!single && (i === 0 ? 'Main' : i + 1)}</span>
                <span className="flex">
                  {!single && <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className="h-9 w-9 disabled:opacity-30">←</button>}
                  {!single && <button type="button" aria-label="Move later" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="h-9 w-9 disabled:opacity-30">→</button>}
                  <button type="button" aria-label="Remove image" onClick={() => onChange(value.filter((_, k) => k !== i))} className="h-9 px-2 text-danger">Remove</button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
        className={`flex h-32 w-full flex-col items-center justify-center border border-dashed text-[15px] transition-colors ${drag ? 'border-ink bg-fog' : 'border-graphite hover:border-ink'}`}>
        {busy ? `Uploading ${busy} ${busy === 1 ? 'image' : 'images'}…` : <><span>{single ? 'Choose or drop an image' : 'Choose or drop images'}</span><span className="text-sm text-graphite">Photos are resized automatically</span></>}
      </button>
      <input ref={input} type="file" accept="image/*" multiple={!single} className="sr-only" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ''; }} />
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
