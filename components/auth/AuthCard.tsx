import Link from 'next/link';
import Logo from '@/components/site/Logo';

export default function AuthCard({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-fog p-5">
      <div className="flex w-full flex-col items-center gap-8">
        <Link href="/" aria-label="CURVA home"><Logo className="h-5 w-auto" /></Link>
        <section className="w-full max-w-sm border border-stone bg-paper p-8">
          <h1 className="h-display text-3xl">{title}</h1>
          {intro && <p className="mt-2 text-[15px] leading-relaxed text-graphite">{intro}</p>}
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </main>
  );
}
