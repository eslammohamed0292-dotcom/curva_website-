/* eslint-disable @next/next/no-img-element */
// Plain <img>: works for local sample files and any Supabase storage URL with no extra config.
export default function Img({ src, alt, className = '', eager = false }: { src?: string | null; alt: string; className?: string; eager?: boolean }) {
  if (!src) return <div className={`flex items-center justify-center bg-fog text-sm text-graphite ${className}`} role="img" aria-label={alt}>No image yet</div>;
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} />;
}
