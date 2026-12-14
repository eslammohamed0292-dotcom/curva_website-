'use client';
import { useEffect } from 'react';

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-graphite">{hint}</p>}
    </div>
  );
}
export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-ink' : 'bg-stone'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
      <span className="text-[15px]">{label}{hint && <span className="block text-sm text-graphite">{hint}</span>}</span>
    </label>
  );
}
export function Notice({ kind, children }: { kind: 'error' | 'ok'; children: React.ReactNode }) {
  return <p role={kind === 'error' ? 'alert' : 'status'} className={`border p-3 text-[15px] ${kind === 'error' ? 'border-danger text-danger' : 'border-ink'}`}>{children}</p>;
}
export function Toast({ msg, clear }: { msg: string; clear: () => void }) {
  useEffect(() => { if (!msg) return; const t = setTimeout(clear, 3200); return () => clearTimeout(t); }, [msg, clear]);
  if (!msg) return null;
  return <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 bg-ink px-5 py-3 text-[15px] text-paper">{msg}</div>;
}
export function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return <section className="border border-stone bg-paper p-5 md:p-6">{title && <h2 className="h-display mb-5 text-2xl">{title}</h2>}{children}</section>;
}
