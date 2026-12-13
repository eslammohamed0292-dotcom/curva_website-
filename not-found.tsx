import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="container-x grid min-h-[70vh] place-items-center text-center">
      <div>
        <h1 className="h-display text-6xl">Page not found</h1>
        <p className="mt-4 text-graphite">That page does not exist or has been removed.</p>
        <Link href="/" className="btn mt-8">Back to home</Link>
      </div>
    </main>
  );
}
